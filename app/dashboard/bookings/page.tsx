import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MapPin, Calendar, DollarSign, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Booking } from '@/lib/types'

const statusColor: Record<string, string> = {
  pending: 'border-amber-400 text-amber-600 bg-amber-50',
  confirmed: 'border-green-400 text-green-600 bg-green-50',
  cancelled: 'border-red-400 text-red-600 bg-red-50',
  completed: 'border-blue-400 text-blue-600 bg-blue-50',
  refunded: 'border-purple-400 text-purple-600 bg-purple-50',
}

export default async function BookingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, destinations(*), guide_profiles(*, profiles(*))')
    .eq('traveler_id', user.id)
    .order('created_at', { ascending: false })

  const groups = {
    active: (bookings as Booking[] | null)?.filter(b => b.status === 'pending' || b.status === 'confirmed') || [],
    past: (bookings as Booking[] | null)?.filter(b => b.status === 'completed' || b.status === 'cancelled' || b.status === 'refunded') || [],
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">My Bookings</h1>
        <p className="text-muted-foreground mt-1">Track all your upcoming and past trips.</p>
      </div>

      {(!bookings || bookings.length === 0) ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
            <Calendar className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">No bookings yet</p>
          <p className="text-xs text-muted-foreground">Explore destinations and book your first adventure.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.active.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Upcoming</h2>
              <div className="flex flex-col gap-3">
                {groups.active.map((booking) => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            </section>
          )}
          {groups.past.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Past Trips</h2>
              <div className="flex flex-col gap-3">
                {groups.past.map((booking) => (
                  <BookingCard key={booking.id} booking={booking} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

function BookingCard({ booking }: { booking: Booking }) {
  const dest = booking.destinations
  const guide = booking.guide_profiles as (typeof booking.guide_profiles & { profiles: { full_name: string } }) | null

  const nights = dest && booking.start_date && booking.end_date
    ? Math.max(1, Math.ceil((new Date(booking.end_date).getTime() - new Date(booking.start_date).getTime()) / 86400000))
    : null

  return (
    <Card className="border-border hover:shadow-sm transition-shadow">
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          {dest?.image_url && (
            <div className="w-full sm:w-24 h-20 sm:h-16 rounded-lg overflow-hidden shrink-0">
              <img src={dest.image_url} alt={dest.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-foreground truncate">{dest?.name || 'Unknown'}, {dest?.country}</h3>
              <Badge className={`text-xs capitalize shrink-0 border ${statusColor[booking.status] || 'border-border'}`}>
                {booking.status}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {booking.start_date} — {booking.end_date}
                {nights && <span className="ml-1">({nights} night{nights > 1 ? 's' : ''})</span>}
              </span>
              {guide && (
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  Guide: {guide.profiles?.full_name || 'Assigned'}
                </span>
              )}
              <span className="flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                ${booking.total_amount.toLocaleString()}
              </span>
            </div>
            {booking.notes && (
              <p className="text-xs text-muted-foreground mt-2 line-clamp-1 italic">{booking.notes}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
