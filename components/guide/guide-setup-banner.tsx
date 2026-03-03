'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle, Sparkles } from 'lucide-react'

export function GuideSetupBanner({ userId }: { userId: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({
    experience_years: 1,
    price_per_day: '',
    specializations: '',
  })

  function update(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()

    const specializations = form.specializations
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const { error: insertError } = await supabase.from('guide_profiles').insert({
      id: userId,
      experience_years: form.experience_years,
      price_per_day: form.price_per_day ? parseFloat(form.price_per_day) : null,
      specializations,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.refresh()
  }

  if (open) {
    return (
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-6">
        <h3 className="font-semibold text-foreground mb-1">Complete your guide profile</h3>
        <p className="text-sm text-muted-foreground mb-4">Add your details to start receiving booking requests from travelers.</p>
        <form onSubmit={handleSetup} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Experience (years)</Label>
            <Input
              type="number" min={0}
              value={form.experience_years}
              onChange={(e) => update('experience_years', parseInt(e.target.value))}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Price per day ($)</Label>
            <Input
              type="number" min={0} placeholder="e.g. 150"
              value={form.price_per_day}
              onChange={(e) => update('price_per_day', e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Specializations (comma-separated)</Label>
            <Input
              placeholder="e.g. Trekking, Cultural, Food"
              value={form.specializations}
              onChange={(e) => update('specializations', e.target.value)}
            />
          </div>
          {error && (
            <div className="sm:col-span-3 flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
          <div className="sm:col-span-3 flex gap-3">
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Profile'}</Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-amber-600" />
        </div>
        <div>
          <p className="font-medium text-amber-900 text-sm">Complete your guide profile</p>
          <p className="text-xs text-amber-700">Set your experience, pricing, and specializations to attract travelers.</p>
        </div>
      </div>
      <Button size="sm" onClick={() => setOpen(true)} className="shrink-0">
        Set up now
      </Button>
    </div>
  )
}
