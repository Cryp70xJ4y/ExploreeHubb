import { createClient } from '@/lib/supabase/server'
import { MapPin, BookOpen, Users, Star, ArrowRight, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import type { Destination, Booking, TravelGroup } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [
    { data: profile },
    { data: bookings },
    { data: groups },
    { data: destinations },
    { data: notifications },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase
      .from('bookings')
      .select('*, destinations(name, country, image_url, risk_level)')
      .eq('traveler_id', user!.id)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('travel_groups')
      .select('*, destinations(name, country), group_members(user_id)')
      .eq('status', 'open')
      .limit(4),
    supabase.from('destinations').select('*').eq('is_active', true).limit(6),
    supabase
      .from('notifications')
      .select('id')
      .eq('user_id', user!.id)
      .eq('is_read', false),
  ])

  const unreadCount = notifications?.length ?? 0
  const firstName = profile?.full_name?.split(' ')[0] || 'Explorer'

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    confirmed: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    refunded: 'bg-purple-100 text-purple-700 border-purple-200',
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">
            Welcome back, {firstName}
          </h1>
          <p className="text-muted-foreground text-sm">
            Ready for your next adventure?
          </p>
        </div>
        {unreadCount > 0 && (
          <Link href="/dashboard/notifications">
            <Badge className="bg-primary text-primary-foreground">{unreadCount} new</Badge>
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Bookings', value: bookings?.length ?? 0, icon: BookOpen, color: 'text-primary bg-primary/10' },
          { label: 'Groups Joined', value: 0, icon: Users, color: 'text-accent-foreground bg-accent/20' },
          { label: 'Destinations', value: destinations?.length ?? 0, icon: MapPin, color: 'text-chart-3 bg-chart-3/10' },
          { label: 'Alerts', value: unreadCount, icon: Shield, color: 'text-destructive bg-destructive/10' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-foreground">Recent Bookings</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/bookings">View all <ArrowRight className="ml-1 w-3 h-3" /></Link>
            </Button>
          </div>
          {bookings && bookings.length > 0 ? (
            <div className="flex flex-col gap-3">
              {(bookings as Booking[]).map((booking) => (
                <div key={booking.id} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/40 border border-border/50">
                  {booking.destinations?.image_url && (
                    <img
                      src={booking.destinations.image_url}
                      alt={booking.destinations.name}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{booking.destinations?.name}</p>
                    <p className="text-xs text-muted-foreground">{booking.start_date} → {booking.end_date}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusColors[booking.status]}`}>
                      {booking.status}
                    </span>
                    <span className="text-sm font-semibold text-foreground">${booking.total_amount}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No bookings yet</p>
              <Button size="sm" className="mt-4" asChild>
                <Link href="/dashboard/destinations">Explore destinations</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Open Groups */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-foreground">Open Groups</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/groups">All <ArrowRight className="ml-1 w-3 h-3" /></Link>
            </Button>
          </div>
          {groups && groups.length > 0 ? (
            <div className="flex flex-col gap-3">
              {(groups as TravelGroup[]).map((group) => (
                <div key={group.id} className="p-3 rounded-lg border border-border hover:bg-secondary/30 transition-colors cursor-pointer">
                  <p className="font-medium text-foreground text-sm truncate mb-1">{group.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span>{group.destinations?.name || 'TBD'}</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="w-3 h-3" />
                      <span>{group.group_members?.length || 0}/{group.max_members}</span>
                    </div>
                    {group.budget_per_person && (
                      <span className="text-xs font-medium text-primary">${group.budget_per_person}/person</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No open groups</p>
              <Button size="sm" variant="outline" className="mt-4" asChild>
                <Link href="/dashboard/groups">Create a group</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Top Destinations */}
      <div className="mt-6 bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-foreground">Top Destinations</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/destinations">All <ArrowRight className="ml-1 w-3 h-3" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(destinations as Destination[] | null)?.map((dest) => (
            <Link key={dest.id} href="/dashboard/destinations" className="group relative rounded-xl overflow-hidden aspect-square">
              {dest.image_url && (
                <img
                  src={dest.image_url}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-2">
                <p className="text-white text-xs font-medium truncate">{dest.name}</p>
              </div>
              <div className="absolute top-1.5 right-1.5">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                  dest.risk_level === 'LOW' ? 'bg-green-500 text-white' :
                  dest.risk_level === 'MODERATE' ? 'bg-amber-500 text-white' :
                  'bg-red-500 text-white'
                }`}>{dest.risk_level}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
