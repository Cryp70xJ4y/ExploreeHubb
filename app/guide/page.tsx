import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookOpen, Star, DollarSign, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function GuideDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [
    { data: profile },
    { data: guideProfile },
    { data: bookings },
    { data: reviews },
    { data: notifications },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('guide_profiles').select('*').eq('id', user.id).single(),
    supabase.from('bookings')
      .select('*, destinations(*), profiles!bookings_traveler_id_fkey(full_name)')
      .eq('guide_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('reviews')
      .select('*, profiles!reviews_reviewer_id_fkey(full_name)')
      .eq('reviewee_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase.from('notifications')
      .select('id').eq('user_id', user.id).eq('is_read', false),
  ])

  const firstName = profile?.full_name?.split(' ')[0] || 'Guide'
  const isApproved = !!guideProfile?.approved_at
  const totalEarnings = (bookings || [])
    .filter((b: any) => b.status === 'completed')
    .reduce((sum: number, b: any) => sum + (b.total_amount || 0), 0)

  const stats = [
    {
      label: 'Total Bookings',
      value: bookings?.length || 0,
      icon: BookOpen,
      color: 'text-primary bg-primary/10',
    },
    {
      label: 'Avg Rating',
      value: guideProfile?.rating ? guideProfile.rating.toFixed(1) : '—',
      icon: Star,
      color: 'text-accent-foreground bg-accent/20',
    },
    {
      label: 'Total Reviews',
      value: guideProfile?.total_reviews || 0,
      icon: TrendingUp,
      color: 'text-chart-3 bg-chart-3/10',
    },
    {
      label: 'Earnings',
      value: `$${totalEarnings.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-chart-4 bg-chart-4/10',
    },
  ]

  const statusColor: Record<string, string> = {
    pending: 'border-amber-400 text-amber-600',
    confirmed: 'border-green-400 text-green-600',
    cancelled: 'border-red-400 text-red-600',
    completed: 'border-blue-400 text-blue-600',
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back, {firstName}</h1>
          <p className="text-muted-foreground mt-1">Here is your guide activity overview.</p>
        </div>
        {!isApproved && (
          <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 px-4 py-2 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            Your guide profile is pending admin approval
          </div>
        )}
        {isApproved && (
          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-2 rounded-xl">
            <CheckCircle className="w-4 h-4 shrink-0" />
            Verified Guide
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <div className="lg:col-span-2">
          <Card className="border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold">Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {!bookings || bookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                    <BookOpen className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">No bookings yet</p>
                  <p className="text-xs text-muted-foreground">Once travelers book you, they will appear here.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {(bookings as any[]).map((b) => (
                    <div key={b.id} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {b.destinations?.name || 'Unknown'} — {b.profiles?.full_name || 'Traveler'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {b.start_date} → {b.end_date}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="outline" className={`text-xs capitalize ${statusColor[b.status] || ''}`}>
                          {b.status}
                        </Badge>
                        <span className="text-sm font-semibold text-foreground">${b.total_amount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Reviews + Status */}
        <div className="flex flex-col gap-6">
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Guide Status</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Availability</span>
                <Badge
                  variant="outline"
                  className={`text-xs capitalize ${
                    guideProfile?.availability_status === 'available' ? 'border-green-400 text-green-600' :
                    guideProfile?.availability_status === 'busy' ? 'border-amber-400 text-amber-600' :
                    'border-border text-muted-foreground'
                  }`}
                >
                  {guideProfile?.availability_status || 'offline'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Experience</span>
                <span className="text-sm font-medium text-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {guideProfile?.experience_years || 0} yrs
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Rate</span>
                <span className="text-sm font-medium text-foreground">
                  {guideProfile?.price_per_day ? `$${guideProfile.price_per_day}/day` : 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Approval</span>
                <span className={`text-sm font-medium flex items-center gap-1 ${isApproved ? 'text-green-600' : 'text-amber-600'}`}>
                  {isApproved ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                  {isApproved ? 'Approved' : 'Pending'}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border flex-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Recent Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              {!reviews || reviews.length === 0 ? (
                <div className="text-center py-6">
                  <Star className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No reviews yet</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {(reviews as any[]).map((r) => (
                    <div key={r.id} className="p-3 rounded-lg bg-secondary/40">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-foreground">{r.profiles?.full_name || 'Traveler'}</p>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-accent text-accent" />
                          ))}
                        </div>
                      </div>
                      {r.comment && (
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{r.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
