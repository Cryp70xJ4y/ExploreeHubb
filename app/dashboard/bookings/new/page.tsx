import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { NewBookingForm } from '@/components/bookings/new-booking-form'

interface Props {
  searchParams: Promise<{ guide?: string; destination?: string }>
}

export default async function NewBookingPage({ searchParams }: Props) {
  const { guide: guideId, destination: destId } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: destinations }, { data: guide }] = await Promise.all([
    supabase.from('destinations').select('id, name, country').eq('is_active', true),
    guideId
      ? supabase
          .from('guide_profiles')
          .select('*, profiles(full_name, home_country)')
          .eq('id', guideId)
          .single()
      : Promise.resolve({ data: null }),
  ])

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Book a Trip</h1>
        <p className="text-muted-foreground text-sm">Fill in the details to request your booking</p>
      </div>
      <NewBookingForm
        userId={user.id}
        destinations={destinations ?? []}
        preselectedGuide={guide ?? null}
        preselectedDestId={destId}
      />
    </div>
  )
}
