'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { CheckCircle } from 'lucide-react'

export function GuideApproveButton({ guideId, adminId }: { guideId: string; adminId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function approve() {
    setLoading(true)
    const supabase = createClient()
    await supabase
      .from('guide_profiles')
      .update({ approved_at: new Date().toISOString(), approved_by: adminId })
      .eq('id', guideId)
    // Also verify the user
    await supabase.from('profiles').update({ is_verified: true }).eq('id', guideId)
    router.refresh()
    setLoading(false)
  }

  return (
    <Button size="sm" className="w-full gap-1.5" onClick={approve} disabled={loading}>
      <CheckCircle className="w-3.5 h-3.5" />
      {loading ? 'Approving...' : 'Approve Guide'}
    </Button>
  )
}
