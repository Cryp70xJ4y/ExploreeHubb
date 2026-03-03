'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CalendarDays, DollarSign, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type Status = 'available' | 'busy' | 'offline'

interface GuideProfile {
  availability_status: Status
  price_per_day: number | null
  experience_years: number
  specializations: string[] | null
  languages: string[] | null
}

const statusOptions: { value: Status; label: string; color: string }[] = [
  { value: 'available', label: 'Available', color: 'border-green-400 text-green-700 bg-green-50' },
  { value: 'busy', label: 'Busy', color: 'border-amber-400 text-amber-700 bg-amber-50' },
  { value: 'offline', label: 'Offline', color: 'border-border text-muted-foreground bg-secondary' },
]

export default function GuideAvailabilityPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [form, setForm] = useState({
    availability_status: 'available' as Status,
    price_per_day: '',
    experience_years: '',
    specializations: '',
    languages: '',
  })
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('guide_profiles').select('*').eq('id', user.id).single()
      if (data) {
        setForm({
          availability_status: data.availability_status || 'available',
          price_per_day: data.price_per_day?.toString() || '',
          experience_years: data.experience_years?.toString() || '',
          specializations: (data.specializations || []).join(', '),
          languages: (data.languages || []).join(', '),
        })
      }
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('guide_profiles').update({
      availability_status: form.availability_status,
      price_per_day: form.price_per_day ? parseFloat(form.price_per_day) : null,
      experience_years: form.experience_years ? parseInt(form.experience_years) : 0,
      specializations: form.specializations ? form.specializations.split(',').map(s => s.trim()).filter(Boolean) : null,
      languages: form.languages ? form.languages.split(',').map(l => l.trim()).filter(Boolean) : null,
      updated_at: new Date().toISOString(),
    }).eq('id', user.id)

    setMessage(error
      ? { type: 'error', text: error.message }
      : { type: 'success', text: 'Availability updated successfully!' }
    )
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="h-8 w-48 bg-secondary/60 animate-pulse rounded mb-6" />
        <div className="h-64 bg-secondary/40 animate-pulse rounded-xl" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Availability & Rates</h1>
        <p className="text-muted-foreground mt-1">Control when travelers can book you and what you charge.</p>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-6">
        {/* Status */}
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Current Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              {statusOptions.map(({ value, label, color }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, availability_status: value }))}
                  className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    form.availability_status === value
                      ? `${color} border-2`
                      : 'border-border text-muted-foreground bg-card hover:bg-secondary/40'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Setting yourself as <strong>Offline</strong> hides your profile from new traveler searches.
            </p>
          </CardContent>
        </Card>

        {/* Rates & Experience */}
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" />
              Rates & Experience
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="price">Daily Rate (USD)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="e.g. 150"
                  value={form.price_per_day}
                  onChange={e => setForm(p => ({ ...p, price_per_day: e.target.value }))}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="experience">Years of Experience</Label>
                <Input
                  id="experience"
                  type="number"
                  min="0"
                  max="50"
                  placeholder="e.g. 5"
                  value={form.experience_years}
                  onChange={e => setForm(p => ({ ...p, experience_years: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" />
              Skills & Languages
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="specializations">Specializations</Label>
              <Input
                id="specializations"
                placeholder="e.g. Hiking, Food Tours, History, Photography"
                value={form.specializations}
                onChange={e => setForm(p => ({ ...p, specializations: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">Separate with commas</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="languages">Languages</Label>
              <Input
                id="languages"
                placeholder="e.g. English, Spanish, French"
                value={form.languages}
                onChange={e => setForm(p => ({ ...p, languages: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">Separate with commas</p>
            </div>
          </CardContent>
        </Card>

        {message && (
          <div className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl border ${
            message.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-destructive/10 border-destructive/20 text-destructive'
          }`}>
            {message.type === 'success'
              ? <CheckCircle2 className="w-4 h-4 shrink-0" />
              : <AlertCircle className="w-4 h-4 shrink-0" />
            }
            {message.text}
          </div>
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}
