import { createClient } from '@/lib/supabase/server'
import { MapPin, Shield, AlertTriangle, CheckCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import type { Destination } from '@/lib/types'

export default async function DestinationsPage() {
  const supabase = await createClient()
  const { data: destinations } = await supabase
    .from('destinations')
    .select('*')
    .eq('is_active', true)
    .order('name')

  const riskConfig = {
    LOW: { label: 'Low Risk', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle, dot: 'bg-green-500' },
    MODERATE: { label: 'Moderate Risk', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: AlertTriangle, dot: 'bg-amber-500' },
    HIGH: { label: 'High Risk', color: 'bg-red-100 text-red-700 border-red-200', icon: Shield, dot: 'bg-red-500' },
  }

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Destinations</h1>
        <p className="text-muted-foreground text-sm">Explore destinations with live safety data and risk assessments</p>
      </div>

      {/* Risk legend */}
      <div className="flex flex-wrap gap-3 mb-6">
        {Object.entries(riskConfig).map(([level, { label, dot }]) => (
          <div key={level} className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className={`w-2 h-2 rounded-full ${dot}`} />
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {(destinations as Destination[] | null)?.map((dest) => {
          const risk = riskConfig[dest.risk_level]
          const RiskIcon = risk.icon
          return (
            <div key={dest.id} className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
              <div className="relative h-52 overflow-hidden">
                {dest.image_url ? (
                  <img
                    src={dest.image_url}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-secondary flex items-center justify-center">
                    <MapPin className="w-10 h-10 text-muted-foreground/30" />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${risk.color} flex items-center gap-1`}>
                    <RiskIcon className="w-3 h-3" />
                    {risk.label}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1.5">
                  <MapPin className="w-3 h-3" />
                  <span>{dest.region ? `${dest.region}, ${dest.country}` : dest.country}</span>
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">{dest.name}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">{dest.description}</p>

                {dest.safety_tips && dest.safety_tips.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-foreground mb-1.5">Safety Tips</p>
                    <ul className="flex flex-col gap-1">
                      {dest.safety_tips.slice(0, 2).map((tip, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                          <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Button size="sm" className="flex-1" asChild>
                    <Link href={`/dashboard/bookings/new?destination=${dest.id}`}>Book Trip</Link>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/guides?destination=${dest.id}`}>Find Guide</Link>
                  </Button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {(!destinations || destinations.length === 0) && (
        <div className="text-center py-20">
          <MapPin className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No destinations available yet.</p>
        </div>
      )}
    </div>
  )
}
