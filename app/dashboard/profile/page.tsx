import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileSettingsForm } from '@/components/settings/profile-settings-form'
import { CheckCircle, MapPin, Star, BookOpen, Users, Shield } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [
    { data: profile },
    { data: bookings },
    { data: groupMemberships },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('bookings')
      .select('id, status')
      .eq('traveler_id', user.id),
    supabase
      .from('group_members')
      .select('id')
      .eq('user_id', user.id),
  ])

  if (!profile) redirect('/auth/login')

  const completedTrips = bookings?.filter(b => b.status === 'completed').length ?? 0
  const totalBookings  = bookings?.length ?? 0
  const groupCount     = groupMemberships?.length ?? 0

  const initials = profile.full_name
    ?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'EH'

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">My Profile</h1>
        <p className="text-muted-foreground text-sm">Manage your public profile and personal information</p>
      </div>

      {/* Profile hero */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center shrink-0">
            <span className="text-2xl font-bold text-primary-foreground">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-xl font-bold text-foreground">{profile.full_name || 'Explorer'}</h2>
              {profile.is_verified && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  <CheckCircle className="w-3 h-3" /> Verified
                </span>
              )}
              <Badge className="capitalize text-xs bg-primary/10 text-primary border-primary/20">
                {profile.role}
              </Badge>
            </div>
            {profile.bio && (
              <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-2">{profile.bio}</p>
            )}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {profile.home_country && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {profile.home_country}
                </span>
              )}
              {profile.travel_style && (
                <span className="flex items-center gap-1.5 capitalize">
                  <Star className="w-3.5 h-3.5" />
                  {profile.travel_style} traveler
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-border">
          {[
            { label: 'Bookings', value: totalBookings, icon: BookOpen },
            { label: 'Completed Trips', value: completedTrips, icon: CheckCircle },
            { label: 'Groups', value: groupCount, icon: Users },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Icon className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Edit form */}
      <ProfileSettingsForm profile={profile} />
    </div>
  )
}
