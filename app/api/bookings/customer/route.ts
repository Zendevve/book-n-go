import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in' }, { status: 401 })
    }

    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        id,
        ref,
        name,
        contact,
        email,
        date,
        time_start,
        time_end,
        type,
        status,
        created_at,
        services(label),
        settings!bookings_admin_id_fkey(business_name)
      `)
      .eq('customer_id', user.id)
      .order('date', { ascending: false })
      .order('time_start', { ascending: false })

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
    }

    return NextResponse.json({ bookings: bookings ?? [] }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
