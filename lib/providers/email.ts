import { Recipient, ValidationResult, SendMessageRequest, SendMessageResult, MessageProvider } from '@/lib/types';
import { Resend } from 'resend';
import { env } from '@/lib/env';

export class EmailProvider implements MessageProvider {
  name = 'email';
  private resend: Resend | null = null;

  private getClient(): Resend | null {
    if (!env.EMAIL_PROVIDER_API_KEY) return null;
    if (!this.resend) {
      this.resend = new Resend(env.EMAIL_PROVIDER_API_KEY);
    }
    return this.resend;
  }

  async isConfigured(): Promise<boolean> {
    return !!env.EMAIL_PROVIDER_API_KEY;
  }

  async validateRecipient(recipient: Recipient): Promise<ValidationResult> {
    if (!recipient.email) {
      return { valid: false, error: 'Email address is required' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient.email)) {
      return { valid: false, error: 'Invalid email format' };
    }
    return { valid: true };
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    const client = this.getClient();
    if (!client) {
      return { success: false, error: 'Email provider is not configured' };
    }

    const validation = await this.validateRecipient(request.recipient);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    try {
      const { data, error } = await client.emails.send({
        from: env.EMAIL_FROM_ADDRESS,
        to: request.recipient.email!,
        subject: request.subject || `🎂 Birthday Wish for ${request.recipient.name}`,
        text: request.content,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, messageId: data?.id };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to send email';
      return { success: false, error: message };
    }
  }
}
