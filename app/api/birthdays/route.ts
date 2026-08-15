import { NextResponse } from 'next/server';
import { createClient } from '@/lib/auth/supabase-server';
import { birthdaySchema } from '@/lib/validation/schemas';
import { getDaysUntilBirthday } from '@/lib/birthdays/calculations';
import { Birthday } from '@/lib/types';
import { z } from 'zod';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const relationship = searchParams.get('relationship');
    const month = searchParams.get('month');
    const sort = searchParams.get('sort') || 'next_birthday';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    let query = supabase
      .from('birthdays')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id);

    if (search) {
      query = query.ilike('full_name', `%${search}%`);
    }
    if (relationship) {
      query = query.eq('relationship', relationship);
    }
    
    const { data: allBirthdays, error, count } = await query;

    if (error) throw error;

    let filtered: Birthday[] = allBirthdays || [];

    // Filter by birth month
    if (month) {
      const monthNum = parseInt(month);
      filtered = filtered.filter(b => {
        const [, m] = b.birth_date.split('-').map(Number);
        return m === monthNum;
      });
    }

    // Sort
    let sorted = [...filtered];
    if (sort === 'next_birthday') {
      sorted.sort((a, b) => {
        const daysA = getDaysUntilBirthday(a.birth_date);
        const daysB = getDaysUntilBirthday(b.birth_date);
        return daysA - daysB;
      });
    } else if (sort === 'name') {
      sorted.sort((a, b) => a.full_name.localeCompare(b.full_name));
    }

    // Paginate
    const offset = (page - 1) * limit;
    const paginated = sorted.slice(offset, offset + limit);

    // Enrich with days until
    const enriched = paginated.map(b => ({
      ...b,
      daysUntil: getDaysUntilBirthday(b.birth_date),
    }));

    return NextResponse.json({
      data: enriched,
      meta: {
        total: filtered.length,
        page,
        limit,
        totalPages: Math.ceil(filtered.length / limit),
      }
    });
  } catch (error) {
    console.error('[BIRTHDAYS API]', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = birthdaySchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ 
        error: 'Validation error', 
        details: parsed.error.issues.map((e: z.ZodIssue) => ({ path: e.path.join('.'), message: e.message }))
      }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('birthdays')
      .insert({ ...parsed.data, user_id: user.id })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    console.error('[BIRTHDAYS API]', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
