import { createClient } from '@/lib/supabase/server'
import {
  Users, BookOpen, Star, MapPin, Shield, TrendingUp,
  AlertTriangle, CheckCircle, Clock, DollarSign,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: totalUsers },
    { count: totalBookings },
    { count: pendingGuides },
    { count: openReports },
    { data: recentUsers },
    { data: recentBookings },
    { data: fraudReports },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('*', { count: 'exact', head: true }),
    supabase.from('guide_profiles').select('*', { count: 'exact', head: true }).is('approved_at', null),
    supabase.from('fraud_reports').select('*', { count: 'exact', head: true }).eq('status', 'open'),
    supabase
      .from('profiles')
      .select('id, full_name, role, is_verified, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('bookings')
      .select('*, destinations(name, country), profiles!bookings_traveler_id_fkey(full_name)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('fraud_reports')
      .select('*, profiles!fraud_reports_reporter_id_fkey(full_name), reported:profiles!fraud_reports_reported_user_id_fkey(full_name)')
      .eq('status', 'open')
      .limit(5),
  ])

  const stats = [
    { label: 'Total Users',       value: totalUsers ?? 0,    icon: Users,    color: 'text-primary bg-primary/10' },
    { label: 'Total Bookings',    value: totalBookings ?? 0, icon: BookOpen, color: 'text-accent-foreground bg-accent/20' },
    { label: 'Pending Guides',    value: pendingGuides ?? 0, icon: Star,     color: 'text-amber-600 bg-amber-100' },
    { label: 'Open Fraud Reports',value: openReports ?? 0,   icon: Shield,   color: 'text-destructive bg-destructive/10' },
  ]

  const roleColors: Record<string, string> = {
    traveler:   'bg-blue-100 text-blue-700 border-blue-200',
    guide:      'bg-green-100 text-green-700 border-green-200',
    admin:      'bg-purple-100 text-purple-700 border-purple-200',
    superadmin: 'bg-red-100 text-red-700 border-red-200',
  }

  const statusColors: Record<string, string> = {
    pending:   'bg-amber-100 text-amber-700 border-amber-200',
    confirmed: 'bg-green-100 text-green-700 border-green-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    refunded:  'bg-purple-100 text-purple-700 border-purple-200',
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Admin Overview</h1>
        <p className="text-muted-foreground text-sm">Platform health and activity at a glance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5">
            <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold text-foreground">{value.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Recent Users */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" /> Recent Users
          </h2>
          <div className="flex flex-col gap-2">
            {recentUsers?.map((user) => {
              const initials = user.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || '??'
              return (
                <div key={user.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <span className="text-xs font-semibold text-primary">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{user.full_name || 'Unnamed'}</p>
                    <p className="text-xs text-muted-foreground">{new Date(user.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {user.is_verified && <CheckCircle className="w-3.5 h-3.5 text-green-500" />}
                    <Badge className={`text-xs capitalize ${roleColors[user.role]}`}>{user.role}</Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-accent-foreground" /> Recent Bookings
          </h2>
          <div className="flex flex-col gap-2">
            {recentBookings?.map((booking) => {
              const traveler = booking.profiles as { full_name: string } | null
              const sc = statusColors[booking.status]
              return (
                <div key={booking.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {traveler?.full_name || 'Traveler'} → {booking.destinations?.name}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{booking.start_date}</span>
                      <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />${booking.total_amount}</span>
                    </div>
                  </div>
                  <Badge className={`text-xs shrink-0 ${sc}`}>{booking.status}</Badge>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Fraud Reports */}
      {fraudReports && fraudReports.length > 0 && (
        <div className="bg-card border border-destructive/20 rounded-xl p-6">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" /> Open Fraud Reports
            <Badge className="bg-destructive/10 text-destructive border-destructive/20">{fraudReports.length}</Badge>
          </h2>
          <div className="flex flex-col gap-3">
            {fraudReports.map((report) => {
              const reporter = report.profiles as { full_name: string } | null
              const reported = report.reported as { full_name: string } | null
              return (
                <div key={report.id} className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/10">
                  <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">
                      <span className="text-muted-foreground">Reported by:</span> {reporter?.full_name || 'Unknown'}
                      <span className="mx-2 text-muted-foreground">against</span>
                      <span className="text-destructive">{reported?.full_name || 'Unknown'}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{report.reason}</p>
                  </div>
                  <Badge className="bg-destructive/10 text-destructive border-destructive/20 shrink-0 text-xs">Open</Badge>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
