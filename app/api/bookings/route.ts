import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { z } from 'zod'

const createBookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  startTime: z.string().min(1, 'Please select a start time'),
  endTime: z.string().min(1, 'Please select an end time'),
  bookingType: z.enum(['Appointment', 'Reservation']),
  service: z.string().min(1, 'Please select a service'),
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'You must be logged in to book' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')
    if (!slug) {
      return NextResponse.json({ error: 'Business slug is required' }, { status: 400 })
    }

    const body = await request.json()
    const parsed = createBookingSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid booking data' },
        { status: 400 }
      )
    }

    const data = parsed.data
    const dateStr = data.date

    const { data: settings, error: settingsError } = await supabase
      .from('settings')
      .select('admin_id')
      .eq('slug', slug)
      .single()

    if (settingsError || !settings) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    let serviceId: string | null = null
    if (data.service) {
      const { data: svc } = await supabase
        .from('services')
        .select('id')
        .eq('admin_id', settings.admin_id)
        .eq('label', data.service)
        .single()
      serviceId = svc?.id ?? null
    }

    const { data: conflicts } = await supabase
      .from('bookings')
      .select('id')
      .eq('admin_id', settings.admin_id)
      .eq('date', dateStr)
      .eq('time_start', data.startTime)
      .in('status', ['Pending', 'Confirmed'])

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please choose another.' },
        { status: 409 }
      )
    }

    const ref = `BNG-${crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`

    const { data: booking, error: dbError } = await supabase
      .from('bookings')
      .insert({
        admin_id:    settings.admin_id,
        customer_id: user.id,
        name:        data.fullName,
        contact:     data.phone,
        email:       data.email,
        date:        dateStr,
        time_start:  data.startTime,
        time_end:    data.endTime,
        type:        data.bookingType,
        service_id:  serviceId,
        status:      'Pending',
        ref,
      })
      .select()
      .single()

    if (dbError) {
      return NextResponse.json(
        { error: dbError.message ?? 'Failed to create booking' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: 'Booking created successfully', booking },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
