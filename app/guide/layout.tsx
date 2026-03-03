import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SideNav } from '@/components/nav/side-nav'

export default async function GuideLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/auth/login')
  if (profile.role === 'traveler') redirect('/dashboard')
  if (profile.role === 'admin' || profile.role === 'superadmin') redirect('/admin')

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <SideNav profile={profile} role="guide" />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
