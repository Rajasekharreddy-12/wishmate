import { NextResponse } from 'next/server';
import { createClient } from '@/lib/auth/supabase-server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [profileRes, birthdaysRes, templatesRes, logsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('birthdays').select('*').eq('user_id', user.id),
      supabase.from('templates').select('*').eq('user_id', user.id),
      supabase.from('delivery_logs').select('*').eq('user_id', user.id)
    ]);

    const exportData = {
      profile: profileRes.data || null,
      birthdays: birthdaysRes.data || [],
      templates: templatesRes.data || [],
      activity: logsRes.data || [],
      exportedAt: new Date().toISOString()
    };

    const response = new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="wishmate-data-export.json"'
      }
    });

    return response;
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
