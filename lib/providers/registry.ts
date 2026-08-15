import { MessageProvider } from '@/lib/types';
import { EmailProvider } from './email';
import { MockProvider } from './mock';

const providers: Record<string, MessageProvider> = {
  email: new EmailProvider(),
  mock: new MockProvider(),
};

export function getProvider(platform: string): MessageProvider {
  // In development without configured providers, use mock
  if (platform === 'manual' || platform === 'browser') {
    return providers.mock;
  }
  
  const provider = providers[platform];
  if (!provider) {
    return providers.mock;
  }
  return provider;
}

export async function getConfiguredProviders(): Promise<Array<{ name: string; configured: boolean }>> {
  const results = [];
  for (const [name, provider] of Object.entries(providers)) {
    if (name === 'mock') continue;
    results.push({
      name,
      configured: await provider.isConfigured(),
    });
  }
  return results;
}
