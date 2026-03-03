'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NewDestinationPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    name: '',
    country: '',
    region: '',
    description: '',
    image_url: '',
    risk_level: 'LOW' as 'LOW' | 'MODERATE' | 'HIGH',
    climate_type: '',
    safety_tips: '',
    is_active: true,
  })

  function update(field: string, value: string | boolean) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.country) {
      setError('Name and country are required')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error: insertError } = await supabase.from('destinations').insert({
      name: form.name,
      country: form.country,
      region: form.region || null,
      description: form.description || null,
      image_url: form.image_url || null,
      risk_level: form.risk_level,
      climate_type: form.climate_type || null,
      safety_tips: form.safety_tips
        ? form.safety_tips.split('\n').map(s => s.trim()).filter(Boolean)
        : null,
      is_active: form.is_active,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setTimeout(() => router.push('/admin/destinations'), 1000)
  }

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Button variant="ghost" size="sm" asChild className="gap-1.5 text-muted-foreground">
          <Link href="/admin/destinations">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add Destination</h1>
          <p className="text-muted-foreground text-sm">Create a new destination on the platform</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
          <h2 className="font-semibold text-foreground text-sm">Basic Information</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Destination Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Bali"
                value={form.name}
                onChange={e => update('name', e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="country">Country *</Label>
              <Input
                id="country"
                placeholder="e.g. Indonesia"
                value={form.country}
                onChange={e => update('country', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="region">Region / State (optional)</Label>
            <Input
              id="region"
              placeholder="e.g. Southeast Asia"
              value={form.region}
              onChange={e => update('region', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe this destination..."
              value={form.description}
              onChange={e => update('description', e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="image_url">Image URL</Label>
            <Input
              id="image_url"
              type="url"
              placeholder="https://..."
              value={form.image_url}
              onChange={e => update('image_url', e.target.value)}
            />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 flex flex-col gap-5">
          <h2 className="font-semibold text-foreground text-sm">Safety & Climate</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="risk_level">Risk Level</Label>
              <select
                id="risk_level"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.risk_level}
                onChange={e => update('risk_level', e.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MODERATE">Moderate</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="climate_type">Climate Type</Label>
              <select
                id="climate_type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.climate_type}
                onChange={e => update('climate_type', e.target.value)}
              >
                <option value="">Select climate...</option>
                <option value="tropical">Tropical</option>
                <option value="dry">Dry / Desert</option>
                <option value="temperate">Temperate</option>
                <option value="continental">Continental</option>
                <option value="polar">Polar</option>
                <option value="mediterranean">Mediterranean</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="safety_tips">Safety Tips (one per line)</Label>
            <Textarea
              id="safety_tips"
              placeholder={"Stay hydrated\nCarry travel insurance\nRegister with your embassy"}
              value={form.safety_tips}
              onChange={e => update('safety_tips', e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              id="is_active"
              type="checkbox"
              checked={form.is_active}
              onChange={e => update('is_active', e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <Label htmlFor="is_active">Publish immediately (visible to travelers)</Label>
          </div>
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
            Destination created! Redirecting...
          </div>
        )}

        <div className="flex gap-3">
          <Button type="button" variant="outline" className="flex-1" onClick={() => router.push('/admin/destinations')}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={loading || success}>
            {loading ? 'Creating...' : 'Create Destination'}
          </Button>
        </div>
      </form>
    </div>
  )
}
