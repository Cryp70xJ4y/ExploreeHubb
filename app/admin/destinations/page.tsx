import { createClient } from '@/lib/supabase/server'
import { MapPin, Shield, Eye, EyeOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { DestinationToggle } from '@/components/admin/destination-toggle'

export default async function AdminDestinationsPage() {
  const supabase = await createClient()

  const { data: destinations } = await supabase
    .from('destinations')
    .select('*, safety_levels(label, color_hex)')
    .order('created_at', { ascending: false })

  const safetyColors: Record<string, string> = {
    safe:     'bg-green-100 text-green-700 border-green-200',
    low:      'bg-green-100 text-green-700 border-green-200',
    moderate: 'bg-amber-100 text-amber-700 border-amber-200',
    high:     'bg-orange-100 text-orange-700 border-orange-200',
    extreme:  'bg-red-100 text-red-700 border-red-200',
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Destinations</h1>
          <p className="text-muted-foreground text-sm">{destinations?.length ?? 0} total destinations</p>
        </div>
        <Button asChild>
          <Link href="/admin/destinations/new">+ Add Destination</Link>
        </Button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Destination</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Country</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Safety</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Climate</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {destinations?.map((dest) => {
                const safety = dest.safety_levels as { label: string; color_hex: string } | null
                const levelKey = safety?.label?.toLowerCase() ?? 'safe'
                return (
                  <tr key={dest.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="font-medium text-foreground">{dest.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{dest.country}</td>
                    <td className="px-4 py-3">
                      {safety ? (
                        <Badge className={`text-xs capitalize ${safetyColors[levelKey] || 'bg-muted text-muted-foreground border-border'}`}>
                          <Shield className="w-3 h-3 mr-1" />
                          {safety.label}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">{dest.climate_type || '—'}</td>
                    <td className="px-4 py-3">
                      {dest.is_active ? (
                        <span className="flex items-center gap-1 text-xs text-green-600">
                          <Eye className="w-3.5 h-3.5" /> Published
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <EyeOff className="w-3.5 h-3.5" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <DestinationToggle destId={dest.id} isActive={dest.is_active} />
                        <Button size="sm" variant="ghost" asChild>
                          <Link href={`/admin/destinations/${dest.id}`}>Edit</Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {(!destinations || destinations.length === 0) && (
          <div className="text-center py-16">
            <MapPin className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No destinations yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
