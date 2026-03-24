import { Inject, Injectable } from "@nestjs/common";
import type { WorkflowStepHandler, StepExecuteInput } from "../stepRegistry";
import { WorkflowStepType } from "@iw/shared";
import type { CRMClient } from "../../../integrations/crm/crmClient";
import { renderParams } from "../../../common/template/renderTemplate";

@Injectable()
export class UpdateCrmStep implements WorkflowStepHandler {
  readonly type: any = "updateCrm";

  constructor(@Inject("CRM_CLIENT") private readonly crmClient: CRMClient) {}

  async execute(input: StepExecuteInput): Promise<unknown> {
    const { lead, params } = input;
    const rendered = renderParams(params ?? {}, { lead, event: input.event });
    const crmField = rendered.crmField ?? "status";
    const crmValue = rendered.crmValue ?? lead.status;
    return this.crmClient.updateLead(lead.id, { [crmField]: crmValue });
  }
}

