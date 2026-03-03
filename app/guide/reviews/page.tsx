import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Star, TrendingUp, MessageSquare } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function GuideReviewsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: guideProfile }, { data: reviews }] = await Promise.all([
    supabase.from('guide_profiles').select('rating, total_reviews').eq('id', user.id).single(),
    supabase
      .from('reviews')
      .select('*, profiles!reviews_reviewer_id_fkey(full_name, avatar_url, home_country)')
      .eq('reviewee_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: (reviews || []).filter((r: any) => r.rating === star).length,
  }))
  const total = reviews?.length || 0

  function timeAgo(dateStr: string) {
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">My Reviews</h1>
        <p className="text-muted-foreground mt-1">See what travelers say about your trips.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <Card className="border-border">
          <CardContent className="p-6 flex items-center gap-6">
            <div className="text-center">
              <p className="text-5xl font-bold text-foreground">{guideProfile?.rating?.toFixed(1) || '—'}</p>
              <div className="flex items-center justify-center gap-0.5 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(guideProfile?.rating || 0)
                        ? 'fill-accent text-accent'
                        : 'text-muted-foreground/30'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{total} review{total !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex-1 flex flex-col gap-1.5">
              {ratingDist.map(({ star, count }) => (
                <div key={star} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-3">{star}</span>
                  <Star className="w-3 h-3 fill-accent text-accent shrink-0" />
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-5 text-right">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-6 flex flex-col justify-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Total Reviews</p>
                <p className="text-2xl font-bold text-foreground">{total}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">With Comments</p>
                <p className="text-2xl font-bold text-foreground">
                  {(reviews || []).filter((r: any) => r.comment).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Review List */}
      {(!reviews || reviews.length === 0) ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
            <Star className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">No reviews yet</p>
          <p className="text-xs text-muted-foreground">Complete bookings to start receiving traveler reviews.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {(reviews as any[]).map((review) => {
            const initials = review.profiles?.full_name
              ?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'T'
            return (
              <Card key={review.id} className="border-border">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      {review.profiles?.avatar_url ? (
                        <img src={review.profiles.avatar_url} alt={review.profiles.full_name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-sm font-semibold text-primary">{initials}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{review.profiles?.full_name || 'Traveler'}</p>
                          {review.profiles?.home_country && (
                            <p className="text-xs text-muted-foreground">{review.profiles.home_country}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < review.rating ? 'fill-accent text-accent' : 'text-muted-foreground/30'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">{timeAgo(review.created_at)}</span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-muted-foreground leading-relaxed mt-2">{review.comment}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
