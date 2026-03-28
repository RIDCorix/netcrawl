import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: true, state: null, reason: 'not_authenticated' });
    }

    const { data, error } = await supabase
      .from('game_saves')
      .select('state')
      .eq('user_id', user.id)
      .single();

    if (error || !data) {
      return NextResponse.json({ ok: true, state: null });
    }

    return NextResponse.json({ ok: true, state: data.state });
  } catch {
    return NextResponse.json({ ok: true, state: null, reason: 'error' });
  }
}
