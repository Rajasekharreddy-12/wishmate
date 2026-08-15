import { NextResponse } from 'next/server';
import { createClient } from '@/lib/auth/supabase-server';
import { getDaysUntilBirthday } from '@/lib/birthdays/calculations';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');
    
    if (!month) {
      return NextResponse.json({ error: 'Month parameter is required' }, { status: 400 });
    }

    const { data: birthdays, error } = await supabase
      .from('birthdays')
      .select('*')
      .eq('user_id', user.id);

    if (error) throw error;

    const monthNum = parseInt(month);
    
    const monthBirthdays = (birthdays || []).filter(b => {
      const [, m] = b.birth_date.split('-').map(Number);
      return m === monthNum;
    }).map(b => ({
      ...b,
      daysUntil: getDaysUntilBirthday(b.birth_date)
    }));

    return NextResponse.json({ data: monthBirthdays });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
