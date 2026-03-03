import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookOpen, DollarSign, Calendar, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const statusColor: Record<string, string> = {
  pending:   'border-amber-300 text-amber-700 bg-amber-50',
  confirmed: 'border-green-300 text-green-700 bg-green-50',
  cancelled: 'border-red-300 text-red-700 bg-red-50',
  completed: 'border-blue-300 text-blue-700 bg-blue-50',
  refunded:  'border-purple-300 text-purple-700 bg-purple-50',
}

export default async function AdminBookingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: bookings } = await supabase
    .from('bookings')
    .select(`
      *,
      destinations(name, country),
      profiles!bookings_traveler_id_fkey(full_name),
      guide_profiles!bookings_guide_id_fkey(profiles(full_name))
    `)
    .order('created_at', { ascending: false })

  const totalRevenue = (bookings || [])
    .filter((b: any) => b.status === 'completed')
    .reduce((sum: number, b: any) => sum + (b.total_amount || 0), 0)

  const statusCounts = ['pending', 'confirmed', 'completed', 'cancelled'].reduce((acc, s) => {
    acc[s] = (bookings || []).filter((b: any) => b.status === s).length
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">All Bookings</h1>
        <p className="text-muted-foreground mt-1">Monitor every booking across the platform.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className={`rounded-xl border px-4 py-3 ${statusColor[status] || 'border-border bg-card'}`}>
            <p className="text-2xl font-bold">{count}</p>
            <p className="text-xs font-medium capitalize mt-0.5">{status}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20 mb-6">
        <DollarSign className="w-5 h-5 text-primary shrink-0" />
        <div>
          <p className="text-xs text-muted-foreground">Total Completed Revenue</p>
          <p className="text-xl font-bold text-foreground">${totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      {!bookings || bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
            <BookOpen className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">No bookings yet.</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40">
                  {['Traveler', 'Guide', 'Destination', 'Dates', 'Amount', 'Status'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(bookings as any[]).map((b, i) => (
                  <tr key={b.id} className={`border-b border-border last:border-0 hover:bg-secondary/20 transition-colors ${i % 2 === 0 ? '' : 'bg-secondary/10'}`}>
                    <td className="px-5 py-3.5 font-medium text-foreground">
                      {b.profiles?.full_name || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {b.guide_profiles?.profiles?.full_name || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{b.destinations?.name || '—'}{b.destinations?.country ? `, ${b.destinations.country}` : ''}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <span className="text-xs">{b.start_date} → {b.end_date}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-foreground">
                      ${b.total_amount?.toLocaleString() || '0'}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="outline" className={`text-xs capitalize ${statusColor[b.status] || ''}`}>
                        {b.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
