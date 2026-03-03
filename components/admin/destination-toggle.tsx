'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Eye, EyeOff } from 'lucide-react'

export function DestinationToggle({ destId, isActive }: { destId: string; isActive: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    const supabase = createClient()
    await supabase.from('destinations').update({ is_active: !isActive }).eq('id', destId)
    router.refresh()
    setLoading(false)
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      className={`h-7 text-xs gap-1 ${isActive ? 'text-muted-foreground' : 'text-green-600 hover:text-green-700'}`}
      onClick={toggle}
      disabled={loading}
    >
      {isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      {isActive ? 'Unpublish' : 'Publish'}
    </Button>
  )
}
