import { Inject, Injectable } from "@nestjs/common";
import type { WorkflowStepHandler, StepExecuteInput } from "../stepRegistry";
import type { MessagingClient } from "../../../integrations/messaging/messagingClient";
import { renderParams } from "../../../common/template/renderTemplate";

@Injectable()
export class SendSmsStep implements WorkflowStepHandler {
  readonly type = "sendSms";

  constructor(@Inject("MESSAGING_CLIENT") private readonly messagingClient: MessagingClient) {}

  async execute(input: StepExecuteInput): Promise<unknown> {
    const { lead, params, event } = input;
    const rendered = renderParams(params ?? {}, { lead, event });
    const to = String(rendered.to ?? lead.phone);
    const body = String(rendered.body ?? "");

    return this.messagingClient.sendSms({ to, body });
  }
}

