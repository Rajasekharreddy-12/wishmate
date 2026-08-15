import { NextResponse } from 'next/server';
import { createClient } from '@/lib/auth/supabase-server';
import { getConfiguredProviders } from '@/lib/providers/registry';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const providers = getConfiguredProviders();

    return NextResponse.json({ data: providers });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
