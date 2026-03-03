import { createClient } from '@/lib/supabase/server'
import { BarChart3, TrendingUp, Users, DollarSign, MapPin, Star } from 'lucide-react'
import { BookingsChart } from '@/components/admin/bookings-chart'
import { TopDestinationsChart } from '@/components/admin/top-destinations-chart'

export default async function AdminAnalyticsPage() {
  const supabase = await createClient()

  const [
    { count: totalUsers },
    { count: totalBookings },
    { data: bookings },
    { data: topDestinations },
    { data: guideStats },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('total_amount, status, created_at').order('created_at'),
    supabase
      .from('bookings')
      .select('destination_id, destinations(name, country)')
      .not('destination_id', 'is', null),
    supabase
      .from('guide_profiles')
      .select('rating, total_reviews')
      .gt('total_reviews', 0),
  ])

  const completedBookings = bookings?.filter(b => b.status === 'completed') ?? []
  const totalRevenue = completedBookings.reduce((s, b) => s + (b.total_amount || 0), 0)
  const avgBookingValue = completedBookings.length > 0 ? totalRevenue / completedBookings.length : 0
  const avgRating = guideStats && guideStats.length > 0
    ? guideStats.reduce((s, g) => s + g.rating, 0) / guideStats.length
    : 0

  // Build monthly bookings data
  const monthlyData: Record<string, { month: string; bookings: number; revenue: number }> = {}
  bookings?.forEach(b => {
    const date = new Date(b.created_at)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    if (!monthlyData[key]) monthlyData[key] = { month: label, bookings: 0, revenue: 0 }
    monthlyData[key].bookings += 1
    if (b.status === 'completed') monthlyData[key].revenue += b.total_amount || 0
  })
  const chartData = Object.values(monthlyData).slice(-6)

  // Build top destinations
  const destCounts: Record<string, { name: string; country: string; count: number }> = {}
  topDestinations?.forEach((b: any) => {
    if (!b.destination_id || !b.destinations) return
    const key = b.destination_id
    if (!destCounts[key]) destCounts[key] = { name: b.destinations.name, country: b.destinations.country, count: 0 }
    destCounts[key].count += 1
  })
  const topDestData = Object.values(destCounts).sort((a, b) => b.count - a.count).slice(0, 6)

  const kpis = [
    { label: 'Total Users',      value: (totalUsers ?? 0).toLocaleString(), icon: Users,      color: 'text-primary bg-primary/10' },
    { label: 'Total Revenue',    value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600 bg-green-100' },
    { label: 'Total Bookings',   value: (totalBookings ?? 0).toLocaleString(), icon: BarChart3, color: 'text-accent-foreground bg-accent/20' },
    { label: 'Avg Booking Value', value: `$${avgBookingValue.toFixed(0)}`, icon: TrendingUp,   color: 'text-amber-600 bg-amber-100' },
    { label: 'Avg Guide Rating', value: avgRating > 0 ? avgRating.toFixed(1) : '—', icon: Star, color: 'text-chart-3 bg-chart-3/10' },
    { label: 'Top Destinations', value: topDestData.length, icon: MapPin,      color: 'text-destructive bg-destructive/10' },
  ]

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Analytics</h1>
        <p className="text-muted-foreground text-sm">Platform performance and key metrics</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {kpis.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BookingsChart data={chartData} />
        <TopDestinationsChart data={topDestData} />
      </div>
    </div>
  )
}
