import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  const { groupId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.redirect(new URL('/auth/login', _req.url))
  }

  // Check group exists and is open
  const { data: group } = await supabase
    .from('travel_groups')
    .select('*, group_members(user_id)')
    .eq('id', groupId)
    .single()

  if (!group || group.status !== 'open') {
    return NextResponse.redirect(new URL('/dashboard/groups?error=group_unavailable', _req.url))
  }

  const memberCount = group.group_members?.length ?? 0
  if (memberCount >= group.max_members) {
    return NextResponse.redirect(new URL('/dashboard/groups?error=group_full', _req.url))
  }

  // Already a member?
  const alreadyMember = group.group_members?.some((m: { user_id: string }) => m.user_id === user.id)
  if (alreadyMember) {
    return NextResponse.redirect(new URL('/dashboard/groups', _req.url))
  }

  await supabase.from('group_members').insert({
    group_id: groupId,
    user_id: user.id,
    role: 'member',
  })

  return NextResponse.redirect(new URL('/dashboard/groups', _req.url))
}
