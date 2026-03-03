'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { CheckCircle, Ban } from 'lucide-react'

interface Props {
  userId: string
  isVerified: boolean
  isSuspended: boolean
}

export function UserActionButtons({ userId, isVerified, isSuspended }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggle(field: 'is_verified' | 'is_suspended', value: boolean) {
    setLoading(true)
    const supabase = createClient()
    await supabase.from('profiles').update({ [field]: value }).eq('id', userId)
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Button
        size="sm"
        variant="ghost"
        className={`h-7 text-xs gap-1 ${isVerified ? 'text-muted-foreground' : 'text-green-600 hover:text-green-700'}`}
        onClick={() => toggle('is_verified', !isVerified)}
        disabled={loading}
      >
        <CheckCircle className="w-3.5 h-3.5" />
        {isVerified ? 'Unverify' : 'Verify'}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className={`h-7 text-xs gap-1 ${isSuspended ? 'text-green-600 hover:text-green-700' : 'text-destructive hover:text-destructive'}`}
        onClick={() => toggle('is_suspended', !isSuspended)}
        disabled={loading}
      >
        <Ban className="w-3.5 h-3.5" />
        {isSuspended ? 'Unsuspend' : 'Suspend'}
      </Button>
    </div>
  )
}
