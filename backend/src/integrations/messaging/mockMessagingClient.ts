import { Injectable } from "@nestjs/common";
import type { EmailMessage, MessagingClient, SmsMessage } from "./messagingClient";

type LogEntry =
  | { kind: "email"; message: EmailMessage; messageId: string; sentAt: string }
  | { kind: "sms"; message: SmsMessage; messageId: string; sentAt: string };

@Injectable()
export class MockMessagingClient implements MessagingClient {
  private readonly logs: LogEntry[] = [];

  async sendEmail(message: EmailMessage): Promise<{ messageId: string }> {
    const messageId = `email_${Math.random().toString(16).slice(2)}`;
    this.logs.push({ kind: "email", message, messageId, sentAt: new Date().toISOString() });
    return { messageId };
  }

  async sendSms(message: SmsMessage): Promise<{ messageId: string }> {
    const messageId = `sms_${Math.random().toString(16).slice(2)}`;
    this.logs.push({ kind: "sms", message, messageId, sentAt: new Date().toISOString() });
    return { messageId };
  }

  // For debugging/testing. Later persistence task can store these logs properly.
  getLogs(): LogEntry[] {
    return this.logs;
  }
}

