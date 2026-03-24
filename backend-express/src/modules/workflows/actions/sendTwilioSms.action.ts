export async function sendTwilioSms(params: { to: string; message: string }) {
  // Mock SMS Action
  console.log(`[Twilio Mock] Sending SMS to ${params.to}: ${params.message}`);
  // Add a small delay to simulate network call
  await new Promise(resolve => setTimeout(resolve, 300));
  return {
    provider: "twilio",
    providerRef: `sm-${Math.random().toString(36).substr(2, 9)}`,
  };
}
