import { createClient } from "../supabase/server";
import { Booking } from "../schemas";

type BookedSlotRow = {
  time_start: string
  time_end: string
}

type BookingRow = {
  id: string
  name: string
  contact: string
  date: string
  time_start: string
  time_end: string
  type: string
  status: string
  service_id: string | null
  profiles: { email: string | null }[]
}

export async function getBookedSlots(date: Date, adminId?: string): Promise<string[]> {
  const supabase = await createClient();
  const dateStr = date.toISOString().split('T')[0];

  let query = supabase
    .from('bookings')
    .select('time_start, time_end')
    .eq('date', dateStr)
    .in('status', ['Pending', 'Confirmed']);

  if (adminId) {
    query = query.eq('admin_id', adminId);
  }

  const { data } = await query;
  if (!data) return [];

  return (data as BookedSlotRow[]).map((b) => b.time_start);
}

export async function getFullyBookedDates(_adminId?: string): Promise<Date[]> {
  return [];
}

export async function getAllBookings(): Promise<Booking[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return [];

  const { data } = await supabase
    .from('bookings')
    .select(`
      id,
      name,
      contact,
      date,
      time_start,
      time_end,
      type,
      status,
      service_id,
      profiles!bookings_customer_id_fkey ( email )
    `)
    .eq('admin_id', user.id)
    .order('date', { ascending: false })
    .order('time_start', { ascending: false });

  if (!data) return [];

  return (data as BookingRow[]).map((b) => ({
    id: b.id,
    ref: b.id.substring(0, 8).toUpperCase(),
    name: b.name,
    email: b.profiles[0]?.email ?? '',
    contact: b.contact,
    date: new Date(b.date),
    timeStart: b.time_start,
    timeEnd: b.time_end,
    type: b.type as Booking['type'],
    service: b.service_id ? "Service" : "Service",
    status: b.status as Booking['status'],
    location: "Main Branch",
  }));
}
