import { createClient } from '@/lib/supabase/server'
import { Star, MapPin, Clock, DollarSign, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

export default async function GuidesPage() {
  const supabase = await createClient()

  const { data: guides } = await supabase
    .from('guide_profiles')
    .select(`
      *,
      profiles(full_name, avatar_url, bio, home_country, is_verified)
    `)
    .eq('availability_status', 'available')
    .order('rating', { ascending: false })

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Find a Local Guide</h1>
        <p className="text-muted-foreground text-sm">Book verified local experts for a truly immersive experience</p>
      </div>

      {guides && guides.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {guides.map((guide) => {
            const profile = guide.profiles as {
              full_name: string
              avatar_url: string | null
              bio: string | null
              home_country: string | null
              is_verified: boolean
            }
            const initials = profile.full_name
              ?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'GD'

            return (
              <div key={guide.id} className="bg-card border border-border rounded-xl p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="relative">
                    {profile.avatar_url ? (
                      <img src={profile.avatar_url} alt={profile.full_name} className="w-14 h-14 rounded-full object-cover" />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-lg font-bold text-primary-foreground">{initials}</span>
                      </div>
                    )}
                    {profile.is_verified && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-primary rounded-full flex items-center justify-center border-2 border-card">
                        <CheckCircle className="w-3 h-3 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <h3 className="font-semibold text-foreground truncate">{profile.full_name}</h3>
                    </div>
                    {profile.home_country && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        <span>{profile.home_country}</span>
                      </div>
                    )}
                  </div>
                  <Badge
                    className={`shrink-0 text-xs ${
                      guide.availability_status === 'available' ? 'bg-green-100 text-green-700 border-green-200' :
                      guide.availability_status === 'busy' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                      'bg-muted text-muted-foreground'
                    }`}
                  >
                    {guide.availability_status}
                  </Badge>
                </div>

                {profile.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-4">{profile.bio}</p>
                )}

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {guide.specializations?.slice(0, 3).map((spec: string) => (
                    <span key={spec} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      {spec}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span className="font-medium text-foreground">{guide.rating?.toFixed(1) || 'New'}</span>
                    {guide.total_reviews > 0 && (
                      <span className="text-muted-foreground">({guide.total_reviews})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{guide.experience_years} yrs exp</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {guide.price_per_day ? (
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold text-foreground">${guide.price_per_day}</span>
                      <span className="text-xs text-muted-foreground">/day</span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Price on request</span>
                  )}
                  <Button size="sm" asChild>
                    <Link href={`/dashboard/bookings/new?guide=${guide.id}`}>Book</Link>
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-card border border-border rounded-xl">
          <Star className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No guides available right now.</p>
          <p className="text-muted-foreground text-sm mt-1">Check back soon!</p>
        </div>
      )}
    </div>
  )
}
