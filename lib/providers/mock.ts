import { Recipient, ValidationResult, SendMessageRequest, SendMessageResult, MessageProvider } from '@/lib/types';

export class MockProvider implements MessageProvider {
  name = 'mock';

  async isConfigured(): Promise<boolean> {
    return true;
  }

  async validateRecipient(recipient: Recipient): Promise<ValidationResult> {
    if (!recipient.name) {
      return { valid: false, error: 'Recipient name is required' };
    }
    return { valid: true };
  }

  async sendMessage(request: SendMessageRequest): Promise<SendMessageResult> {
    // Log in development only, never in production
    if (process.env.NODE_ENV === 'development') {
      console.log(`[MOCK PROVIDER] Would send to ${request.recipient.name}: ${request.content.substring(0, 100)}...`);
    }
    return {
      success: true,
      messageId: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    };
  }
}
