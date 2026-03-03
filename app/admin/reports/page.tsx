import { createClient } from '@/lib/supabase/server'
import { Shield, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ReportActionButtons } from '@/components/admin/report-action-buttons'

export default async function AdminReportsPage() {
  const supabase = await createClient()

  const { data: reports } = await supabase
    .from('fraud_reports')
    .select(`
      *,
      reporter:profiles!fraud_reports_reporter_id_fkey(full_name),
      reported:profiles!fraud_reports_reported_user_id_fkey(full_name, role)
    `)
    .order('created_at', { ascending: false })

  const open      = reports?.filter(r => r.status === 'open') ?? []
  const reviewing = reports?.filter(r => r.status === 'reviewing') ?? []
  const resolved  = reports?.filter(r => r.status === 'resolved') ?? []

  const statusConfig: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
    open:      { label: 'Open',       cls: 'bg-red-100 text-red-700 border-red-200',    icon: AlertTriangle },
    reviewing: { label: 'Reviewing',  cls: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
    resolved:  { label: 'Resolved',   cls: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2 },
  }

  function Section({ title, items }: { title: string; items: typeof reports }) {
    if (!items || items.length === 0) return null
    return (
      <section className="mb-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">{title}</h2>
        <div className="flex flex-col gap-3">
          {items.map((report) => {
            const reporter = report.reporter as { full_name: string } | null
            const reported = report.reported as { full_name: string; role: string } | null
            const sc = statusConfig[report.status] || statusConfig.open
            const StatusIcon = sc.icon
            return (
              <div key={report.id} className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${sc.cls}`}>
                    <StatusIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-1">
                      <p className="text-sm font-medium text-foreground">
                        <span className="text-muted-foreground">Reporter:</span>{' '}
                        {reporter?.full_name || 'Anonymous'}
                        <span className="mx-2 text-muted-foreground">→</span>
                        <span className="text-destructive">{reported?.full_name || 'Unknown user'}</span>
                        {reported?.role && (
                          <span className="ml-1.5 text-xs text-muted-foreground capitalize">({reported.role})</span>
                        )}
                      </p>
                      <Badge className={`text-xs shrink-0 ${sc.cls}`}>{sc.label}</Badge>
                    </div>
                    <p className="text-sm text-foreground font-medium mb-1">{report.reason}</p>
                    {report.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed">{report.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(report.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                    </p>
                  </div>
                </div>
                {report.status !== 'resolved' && (
                  <div className="mt-4 pt-3 border-t border-border">
                    <ReportActionButtons reportId={report.id} currentStatus={report.status} reportedUserId={report.reported_user_id} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Fraud Reports</h1>
        <p className="text-muted-foreground text-sm">
          {open.length} open · {reviewing.length} reviewing · {resolved.length} resolved
        </p>
      </div>

      {(!reports || reports.length === 0) ? (
        <div className="text-center py-20 bg-card border border-border rounded-xl">
          <Shield className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No fraud reports</p>
          <p className="text-xs text-muted-foreground mt-1">Reports submitted by users will appear here</p>
        </div>
      ) : (
        <>
          <Section title="Open" items={open} />
          <Section title="Under Review" items={reviewing} />
          <Section title="Resolved" items={resolved} />
        </>
      )}
    </div>
  )
}
