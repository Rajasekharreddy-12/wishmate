import { NextResponse } from 'next/server';
import { createClient, createServiceClient } from '@/lib/auth/supabase-server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    
    if (body.confirmation !== 'DELETE MY ACCOUNT') {
      return NextResponse.json({ error: 'Invalid confirmation phrase' }, { status: 400 });
    }

    const adminClient = await createServiceClient();
    
    // Deleting the user via admin auth client will cascade to their data
    const { error } = await adminClient.auth.admin.deleteUser(user.id);

    if (error) throw error;

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
