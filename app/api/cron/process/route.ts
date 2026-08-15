import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/auth/supabase-server';
import { processNotificationJobs } from '@/lib/notifications/scheduler';
import { env } from '@/lib/env';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const adminClient = await createServiceClient();
    
    const summary = await processNotificationJobs(adminClient);

    return NextResponse.json({ success: true, summary }, { status: 200 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
