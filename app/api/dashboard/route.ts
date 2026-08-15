import { NextResponse } from 'next/server';
import { createClient } from '@/lib/auth/supabase-server';
import { isBirthdayToday, getDaysUntilBirthday, calculateAge, getUpcomingAge, getRelativeBirthdayText } from '@/lib/birthdays/calculations';
import { Birthday } from '@/lib/types';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Get user profile for leap day preference
    const { data: profile } = await supabase
      .from('profiles')
      .select('timezone, leap_day_preference')
      .eq('id', user.id)
      .single();

    const userTimezone = profile?.timezone || 'UTC';
    const leapDayPref = (profile?.leap_day_preference as 'feb_28' | 'mar_1') || 'feb_28';

    // Get all active birthdays
    const { data: birthdays, error } = await supabase
      .from('birthdays')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (error) throw error;

    const bdays: Birthday[] = birthdays || [];
    
    const todayBirthdays = bdays.filter(b => 
      isBirthdayToday(b.birth_date, b.timezone || userTimezone, leapDayPref)
    );
    
    const upcoming = bdays
      .filter(b => !isBirthdayToday(b.birth_date, b.timezone || userTimezone, leapDayPref))
      .map(b => ({
        ...b,
        daysUntil: getDaysUntilBirthday(b.birth_date, undefined, leapDayPref),
        daysUntilText: getRelativeBirthdayText(getDaysUntilBirthday(b.birth_date, undefined, leapDayPref)),
        currentAge: calculateAge(b.birth_date, b.birth_year_known),
        upcomingAge: getUpcomingAge(b.birth_date, b.birth_year_known),
      }))
      .sort((a, b) => a.daysUntil - b.daysUntil);

    const next30DaysCount = upcoming.filter(b => b.daysUntil <= 30).length;

    // Get recent activity
    const { data: logs } = await supabase
      .from('delivery_logs')
      .select(`*, birthdays (full_name, relationship)`)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    return NextResponse.json({
      data: {
        todayCount: todayBirthdays.length,
        next30DaysCount,
        totalBirthdays: bdays.length,
        autoWishesEnabled: bdays.filter(b => b.auto_send_enabled).length,
        todayBirthdays: todayBirthdays.map(b => ({
          ...b,
          currentAge: calculateAge(b.birth_date, b.birth_year_known),
        })),
        upcomingBirthdays: upcoming.slice(0, 8),
        recentActivity: logs || [],
      }
    });
  } catch (error) {
    console.error('[DASHBOARD API]', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
