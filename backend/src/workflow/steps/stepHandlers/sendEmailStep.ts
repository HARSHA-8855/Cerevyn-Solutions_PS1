import { Inject, Injectable } from "@nestjs/common";
import type { WorkflowStepHandler, StepExecuteInput } from "../stepRegistry";
import { renderParams } from "../../../common/template/renderTemplate";
import type { MessagingClient } from "../../../integrations/messaging/messagingClient";

@Injectable()
export class SendEmailStep implements WorkflowStepHandler {
  readonly type = "sendEmail";

  constructor(@Inject("MESSAGING_CLIENT") private readonly messagingClient: MessagingClient) {}

  async execute(input: StepExecuteInput): Promise<unknown> {
    const { lead, params, event } = input;
    const rendered = renderParams(params ?? {}, { lead, event });
    const to = String(rendered.to ?? lead.phone);
    const subject = String(rendered.subject ?? `Update for ${lead.name}`);
    const body = String(rendered.body ?? "");

    return this.messagingClient.sendEmail({ to, subject, body });
  }
}

