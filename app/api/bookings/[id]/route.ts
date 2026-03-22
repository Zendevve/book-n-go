import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in' }, { status: 401 })
    }

    const { id } = await params

    const { data: booking, error } = await supabase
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
        service_id,
        services(label)
      `)
      .eq('id', id)
      .eq('customer_id', user.id)
      .single()

    if (error || !booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    return NextResponse.json({ booking }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { status } = body

    const VALID_STATUSES = ['Canceled']
    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Customer can only cancel a booking.` },
        { status: 400 }
      )
    }

    const { data: existing } = await supabase
      .from('bookings')
      .select('id, status, customer_id')
      .eq('id', id)
      .eq('customer_id', user.id)
      .single()

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    if (existing.status === 'Canceled') {
      return NextResponse.json({ error: 'Booking is already canceled' }, { status: 400 })
    }
    if (existing.status === 'Completed') {
      return NextResponse.json({ error: 'Cannot cancel a completed booking' }, { status: 400 })
    }

    const { data: updated, error: dbError } = await supabase
      .from('bookings')
      .update({ status: 'Canceled' })
      .eq('id', id)
      .eq('customer_id', user.id)
      .select('id, status')
      .single()

    if (dbError || !updated) {
      return NextResponse.json({ error: 'Failed to cancel booking' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Booking canceled successfully', booking: updated }, { status: 200 })
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
