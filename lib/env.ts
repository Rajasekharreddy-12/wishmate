// Environment variable validation
// Public vars are available on client, private vars are server-only

const publicEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '',
};

// Server-only environment variables - only access on server
function getServerEnv() {
  if (typeof window !== 'undefined') {
    return {
      SUPABASE_SERVICE_ROLE_KEY: '',
      CRON_SECRET: '',
      EMAIL_PROVIDER_API_KEY: '',
      EMAIL_FROM_ADDRESS: '',
      WHATSAPP_ACCESS_TOKEN: '',
      WHATSAPP_PHONE_NUMBER_ID: '',
      WHATSAPP_API_VERSION: 'v18.0',
      VAPID_PRIVATE_KEY: '',
    };
  }
  return {
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    CRON_SECRET: process.env.CRON_SECRET ?? '',
    EMAIL_PROVIDER_API_KEY: process.env.EMAIL_PROVIDER_API_KEY ?? '',
    EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS ?? 'noreply@wishmate.app',
    WHATSAPP_ACCESS_TOKEN: process.env.WHATSAPP_ACCESS_TOKEN ?? '',
    WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID ?? '',
    WHATSAPP_API_VERSION: process.env.WHATSAPP_API_VERSION ?? 'v18.0',
    VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY ?? '',
  };
}

export const env = {
  ...publicEnv,
  ...getServerEnv(),
};
