import { createClient } from '@/lib/supabase/server'
import { BookOpen, MapPin, Calendar, User, DollarSign } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { BookingActionButtons } from '@/components/guide/booking-action-buttons'

export default async function GuideBookingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, destinations(name, country, image_url), profiles!bookings_traveler_id_fkey(full_name, avatar_url)')
    .eq('guide_id', user!.id)
    .order('created_at', { ascending: false })

  const statusConfig: Record<string, { label: string; cls: string }> = {
    pending:   { label: 'Pending',   cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    confirmed: { label: 'Confirmed', cls: 'bg-green-100 text-green-700 border-green-200' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 border-red-200' },
    completed: { label: 'Completed', cls: 'bg-blue-100 text-blue-700 border-blue-200' },
    refunded:  { label: 'Refunded',  cls: 'bg-purple-100 text-purple-700 border-purple-200' },
  }

  const pending   = bookings?.filter(b => b.status === 'pending') ?? []
  const active    = bookings?.filter(b => b.status === 'confirmed') ?? []
  const completed = bookings?.filter(b => ['completed','cancelled','refunded'].includes(b.status)) ?? []

  function Section({ title, items }: { title: string; items: typeof bookings }) {
    if (!items || items.length === 0) return null
    return (
      <section className="mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">{title}</h2>
        <div className="flex flex-col gap-3">
          {items.map((booking) => {
            const traveler = booking.profiles as { full_name: string; avatar_url: string | null } | null
            const initials = traveler?.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0,2).toUpperCase() || '??'
            const sc = statusConfig[booking.status]
            return (
              <div key={booking.id} className="bg-card border border-border rounded-xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-primary shrink-0 flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary-foreground">{initials}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm truncate">{traveler?.full_name || 'Traveler'}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {booking.destinations?.name}, {booking.destinations?.country}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{booking.start_date} — {booking.end_date}</span>
                    <span className="flex items-center gap-1 font-semibold text-foreground"><DollarSign className="w-3.5 h-3.5" />${booking.total_amount}</span>
                    <Badge className={`text-xs ${sc.cls}`}>{sc.label}</Badge>
                  </div>
                </div>
                {booking.status === 'pending' && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <BookingActionButtons bookingId={booking.id} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Booking Requests</h1>
        <p className="text-muted-foreground text-sm">Manage incoming and active bookings</p>
      </div>

      {(!bookings || bookings.length === 0) ? (
        <div className="text-center py-20 bg-card border border-border rounded-xl">
          <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No bookings yet</p>
          <p className="text-xs text-muted-foreground mt-1">Booking requests will appear here</p>
        </div>
      ) : (
        <>
          <Section title="Pending Requests" items={pending} />
          <Section title="Active" items={active} />
          <Section title="History" items={completed} />
        </>
      )}
    </div>
  )
}
