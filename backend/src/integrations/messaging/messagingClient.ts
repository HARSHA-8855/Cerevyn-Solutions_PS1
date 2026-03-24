export type EmailMessage = {
  to: string;
  subject: string;
  body: string;
};

export type SmsMessage = {
  to: string;
  body: string;
};

export interface MessagingClient {
  sendEmail(message: EmailMessage): Promise<{ messageId: string }>;
  sendSms(message: SmsMessage): Promise<{ messageId: string }>;
}

