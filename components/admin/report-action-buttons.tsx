'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Eye, CheckCircle2 } from 'lucide-react'

interface Props {
  reportId: string
  currentStatus: string
  reportedUserId: string
}

export function ReportActionButtons({ reportId, currentStatus, reportedUserId }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)

  async function updateStatus(status: 'reviewing' | 'resolved') {
    setLoading(status)
    const supabase = createClient()
    await supabase.from('fraud_reports').update({ status }).eq('id', reportId)
    router.refresh()
    setLoading(null)
  }

  async function suspendUser() {
    setLoading('suspend')
    const supabase = createClient()
    await supabase.from('profiles').update({ is_suspended: true }).eq('id', reportedUserId)
    await supabase.from('fraud_reports').update({ status: 'resolved' }).eq('id', reportId)
    router.refresh()
    setLoading(null)
  }

  return (
    <div className="flex flex-wrap gap-2">
      {currentStatus === 'open' && (
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5"
          onClick={() => updateStatus('reviewing')}
          disabled={loading !== null}
        >
          <Eye className="w-3.5 h-3.5" />
          {loading === 'reviewing' ? 'Updating...' : 'Mark as Reviewing'}
        </Button>
      )}
      <Button
        size="sm"
        variant="outline"
        className="gap-1.5 text-green-600 border-green-200 hover:bg-green-50"
        onClick={() => updateStatus('resolved')}
        disabled={loading !== null}
      >
        <CheckCircle2 className="w-3.5 h-3.5" />
        {loading === 'resolved' ? 'Resolving...' : 'Mark Resolved'}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
        onClick={suspendUser}
        disabled={loading !== null}
      >
        {loading === 'suspend' ? 'Suspending...' : 'Suspend User'}
      </Button>
    </div>
  )
}
