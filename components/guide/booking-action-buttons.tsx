'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'

export function BookingActionButtons({ bookingId }: { bookingId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState<'confirm' | 'cancel' | null>(null)

  async function updateStatus(status: 'confirmed' | 'cancelled') {
    setLoading(status === 'confirmed' ? 'confirm' : 'cancel')
    const supabase = createClient()
    await supabase
      .from('bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', bookingId)
    router.refresh()
    setLoading(null)
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        className="gap-1.5"
        onClick={() => updateStatus('confirmed')}
        disabled={loading !== null}
      >
        <Check className="w-3.5 h-3.5" />
        {loading === 'confirm' ? 'Confirming...' : 'Confirm'}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="gap-1.5 text-destructive hover:text-destructive"
        onClick={() => updateStatus('cancelled')}
        disabled={loading !== null}
      >
        <X className="w-3.5 h-3.5" />
        {loading === 'cancel' ? 'Declining...' : 'Decline'}
      </Button>
    </div>
  )
}
