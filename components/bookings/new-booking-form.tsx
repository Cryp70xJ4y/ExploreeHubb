'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AlertCircle, CheckCircle, Star, MapPin } from 'lucide-react'
import type { GuideProfile, Profile } from '@/lib/types'

interface Props {
  userId: string
  destinations: { id: string; name: string; country: string }[]
  preselectedGuide: (GuideProfile & { profiles: Profile }) | null
  preselectedDestId?: string
}

export function NewBookingForm({ userId, destinations, preselectedGuide, preselectedDestId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    destination_id: preselectedDestId || '',
    start_date: '',
    end_date: '',
    notes: '',
  })

  function update(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError(null)
  }

  function calcAmount() {
    if (!form.start_date || !form.end_date) return 0
    const days = Math.max(
      1,
      Math.ceil((new Date(form.end_date).getTime() - new Date(form.start_date).getTime()) / 86_400_000)
    )
    return days * (preselectedGuide?.price_per_day || 150)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.destination_id) { setError('Please select a destination'); return }
    if (!form.start_date || !form.end_date) { setError('Please select travel dates'); return }
    if (new Date(form.end_date) <= new Date(form.start_date)) {
      setError('End date must be after start date'); return
    }

    setLoading(true)
    const supabase = createClient()
    const { error: insertError } = await supabase.from('bookings').insert({
      traveler_id: userId,
      guide_id: preselectedGuide?.id || null,
      destination_id: form.destination_id,
      start_date: form.start_date,
      end_date: form.end_date,
      notes: form.notes || null,
      total_amount: calcAmount(),
      status: 'pending',
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setTimeout(() => router.push('/dashboard/bookings'), 1500)
  }

  const amount = calcAmount()

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Guide preview */}
      {preselectedGuide && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="text-lg font-bold text-primary-foreground">
              {preselectedGuide.profiles?.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-foreground">{preselectedGuide.profiles?.full_name}</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
              {preselectedGuide.profiles?.home_country && (
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{preselectedGuide.profiles.home_country}</span>
              )}
              {preselectedGuide.rating > 0 && (
                <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-accent text-accent" />{preselectedGuide.rating.toFixed(1)}</span>
              )}
              {preselectedGuide.price_per_day && (
                <span className="font-medium text-primary">${preselectedGuide.price_per_day}/day</span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
        {/* Destination */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="destination">Destination *</Label>
          <select
            id="destination"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={form.destination_id}
            onChange={e => update('destination_id', e.target.value)}
            required
          >
            <option value="">Select destination...</option>
            {destinations.map(d => (
              <option key={d.id} value={d.id}>{d.name}, {d.country}</option>
            ))}
          </select>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="start_date">Start Date *</Label>
            <Input
              id="start_date"
              type="date"
              value={form.start_date}
              onChange={e => update('start_date', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="end_date">End Date *</Label>
            <Input
              id="end_date"
              type="date"
              value={form.end_date}
              onChange={e => update('end_date', e.target.value)}
              min={form.start_date || new Date().toISOString().split('T')[0]}
              required
            />
          </div>
        </div>

        {/* Notes */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notes">Notes for guide</Label>
          <Textarea
            id="notes"
            placeholder="Any special requests, interests, or accessibility needs..."
            value={form.notes}
            onChange={e => update('notes', e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>

        {/* Amount preview */}
        {amount > 0 && (
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border">
            <span className="text-sm text-muted-foreground">Estimated total</span>
            <span className="text-xl font-bold text-foreground">${amount.toLocaleString()}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          Booking request sent! Redirecting...
        </div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={loading || success}>
          {loading ? 'Requesting...' : 'Request Booking'}
        </Button>
      </div>
    </form>
  )
}
