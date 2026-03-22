"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { IconArrowLeft, IconCalendarOff, IconX } from "@tabler/icons-react"
import { BookingReceipt, type BookingReceiptData } from "@/components/booking-receipt"
import { Button } from "@/components/ui/button"

export default function MyBookingPage() {
  const { slug, id } = useParams<{ slug: string; id: string }>()
  const router = useRouter()
  const [data, setData] = React.useState<BookingReceiptData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [notFound, setNotFound] = React.useState(false)

  React.useEffect(() => {
    async function fetchBooking() {
      try {
        const res = await fetch(`/api/bookings/${id}`)
        const result = await res.json()

        if (!res.ok) {
          setNotFound(true)
          return
        }

        const b = result.booking
        const issuedAt = new Date(b.created_at)

        const diff = TIME_SLOTS.indexOf(b.time_end) - TIME_SLOTS.indexOf(b.time_start)
        const duration = diff > 0 ? `${diff} hour${diff > 1 ? "s" : ""}` : null

        setData({
          bookingRef: b.ref,
          issuedAt,
          date: new Date(b.date),
          startTime: b.time_start,
          endTime: b.time_end,
          duration,
          location: "Main Branch",
          bookingType: b.type,
          service: b.services?.label ?? undefined,
          fullName: b.name,
          email: b.email,
          phone: b.contact,
        })
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    fetchBooking()
  }, [id])

  const handleCancel = async () => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Canceled' }),
      })

      if (!res.ok) {
        const result = await res.json()
        toast.error(result.error ?? 'Failed to cancel booking')
        return
      }

      toast.success('Booking canceled')
      router.push(`/${slug}/history`)
    } catch {
      toast.error('Something went wrong')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="size-8 animate-spin rounded-full border-2 border-[#3A79C3] border-t-transparent" />
          <p className="text-sm">Loading booking...</p>
        </div>
      </div>
    )
  }

  if (notFound || !data) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center text-muted-foreground">
          <IconCalendarOff className="size-10 opacity-40" />
          <p className="text-sm">Booking not found.</p>
          <Button variant="outline" onClick={() => router.push(`/${slug}/history`)}>
            View My Bookings
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-1 items-center justify-center p-6">
      <div className="flex w-full max-w-3xl flex-col gap-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="gap-1.5 text-muted-foreground"
            onClick={() => router.push(`/${slug}/history`)}
          >
            <IconArrowLeft className="size-4" />
            Back to My Bookings
          </Button>
          {data.bookingType === "Pending" || data.bookingType === "Confirmed" ? (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
              onClick={handleCancel}
            >
              <IconX className="size-4" />
              Cancel Booking
            </Button>
          ) : null}
        </div>
        <BookingReceipt data={data} />
      </div>
    </div>
  )
}

const TIME_SLOTS = [
  "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
]
