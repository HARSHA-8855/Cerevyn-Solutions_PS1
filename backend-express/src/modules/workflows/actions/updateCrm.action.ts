import { crmService } from "../../crm/crm.service";

export async function updateCrmLead(params: { leadId: string; status?: string; interestLevel?: number }) {
  console.log(`[CRM Mock] Updating Lead ${params.leadId}`, params);
  
  if (params.status || typeof params.interestLevel === 'number') {
    const updatePayload: any = {};
    if (params.status) updatePayload.status = String(params.status);
    if (typeof params.interestLevel === 'number') updatePayload.interestLevel = Number(params.interestLevel);
    
    await crmService.updateLead(params.leadId, updatePayload);
  }
  
  return {
    provider: "crm-internal",
    providerRef: params.leadId,
  };
}
