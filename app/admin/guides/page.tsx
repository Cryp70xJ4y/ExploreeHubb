import { createClient } from '@/lib/supabase/server'
import { Star, CheckCircle, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { GuideApproveButton } from '@/components/admin/guide-approve-button'

export default async function AdminGuidesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: guides } = await supabase
    .from('guide_profiles')
    .select('*, profiles(full_name, home_country, is_verified, is_suspended)')
    .order('created_at', { ascending: false })

  const pending   = guides?.filter(g => !g.approved_at) ?? []
  const approved  = guides?.filter(g => !!g.approved_at) ?? []

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Guide Management</h1>
        <p className="text-muted-foreground text-sm">
          {pending.length} pending approval · {approved.length} approved
        </p>
      </div>

      {pending.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" /> Pending Approval
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pending.map((guide) => (
              <GuideCard key={guide.id} guide={guide} adminId={user!.id} showApprove />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
          <CheckCircle className="w-3.5 h-3.5" /> Approved Guides
        </h2>
        {approved.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {approved.map((guide) => (
              <GuideCard key={guide.id} guide={guide} adminId={user!.id} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-card border border-border rounded-xl">
            <Star className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No approved guides yet</p>
          </div>
        )}
      </section>
    </div>
  )
}

function GuideCard({ guide, adminId, showApprove }: {
  guide: { id: string; rating: number; total_reviews: number; experience_years: number; price_per_day: number | null; specializations: string[] | null; approved_at: string | null; profiles: { full_name: string; home_country: string | null; is_verified: boolean; is_suspended: boolean } | null }
  adminId: string
  showApprove?: boolean
}) {
  const profile = guide.profiles
  const initials = profile?.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'GD'

  return (
    <div className={`bg-card border rounded-xl p-5 ${showApprove ? 'border-amber-200' : 'border-border'}`}>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
          <span className="text-sm font-bold text-primary-foreground">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground text-sm truncate">{profile?.full_name}</p>
          <p className="text-xs text-muted-foreground">{profile?.home_country || '—'}</p>
        </div>
        {!showApprove && guide.rating > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-3.5 h-3.5 fill-accent text-accent" />
            <span className="text-sm font-medium text-foreground">{guide.rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {guide.specializations?.slice(0, 3).map((s: string) => (
          <span key={s} className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{s}</span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-4">
        <span>{guide.experience_years} yrs exp</span>
        {guide.price_per_day && <span>${guide.price_per_day}/day</span>}
        <span>{guide.total_reviews} reviews</span>
        {guide.approved_at && <span className="text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Approved</span>}
      </div>

      {showApprove && <GuideApproveButton guideId={guide.id} adminId={adminId} />}
    </div>
  )
}
