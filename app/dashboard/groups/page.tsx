import { createClient } from '@/lib/supabase/server'
import { Users, MapPin, Calendar, DollarSign, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { CreateGroupDialog } from '@/components/groups/create-group-dialog'
import type { TravelGroup } from '@/lib/types'

export default async function GroupsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: groups }, { data: destinations }] = await Promise.all([
    supabase
      .from('travel_groups')
      .select('*, destinations(name, country, image_url), group_members(user_id, role)')
      .order('created_at', { ascending: false }),
    supabase.from('destinations').select('id, name, country').eq('is_active', true),
  ])

  const myGroups = groups?.filter(g =>
    g.group_members?.some((m: { user_id: string }) => m.user_id === user?.id)
  )
  const openGroups = groups?.filter(g =>
    g.status === 'open' && !g.group_members?.some((m: { user_id: string }) => m.user_id === user?.id)
  )

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Travel Groups</h1>
          <p className="text-muted-foreground text-sm">Find travel companions or create your own group</p>
        </div>
        <CreateGroupDialog destinations={destinations || []} userId={user!.id} />
      </div>

      {/* My Groups */}
      {myGroups && myGroups.length > 0 && (
        <section className="mb-10">
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            My Groups
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(myGroups as TravelGroup[]).map((group) => (
              <GroupCard key={group.id} group={group} isMember />
            ))}
          </div>
        </section>
      )}

      {/* Open Groups */}
      <section>
        <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-accent-foreground" />
          Open Groups
          {openGroups && <Badge variant="secondary">{openGroups.length}</Badge>}
        </h2>
        {openGroups && openGroups.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(openGroups as TravelGroup[]).map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-card border border-border rounded-xl">
            <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm mb-4">No open groups right now</p>
            <CreateGroupDialog destinations={destinations || []} userId={user!.id} />
          </div>
        )}
      </section>
    </div>
  )
}

function GroupCard({ group, isMember }: { group: TravelGroup & { destinations?: { name: string; country: string; image_url?: string }; group_members?: { user_id: string }[] }; isMember?: boolean }) {
  const memberCount = group.group_members?.length || 0
  const isFull = memberCount >= group.max_members

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-shadow">
      {group.destinations?.image_url && (
        <div className="h-32 overflow-hidden">
          <img src={group.destinations.image_url} alt={group.destinations.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-semibold text-foreground leading-tight text-sm">{group.name}</h3>
          <Badge
            className={`shrink-0 text-xs ${
              isMember ? 'bg-primary/10 text-primary border-primary/20' :
              isFull ? 'bg-muted text-muted-foreground' :
              'bg-green-100 text-green-700 border-green-200'
            }`}
          >
            {isMember ? 'Joined' : isFull ? 'Full' : 'Open'}
          </Badge>
        </div>

        <div className="flex flex-col gap-1.5 text-xs text-muted-foreground mb-4">
          {group.destinations && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3 h-3" />
              <span>{group.destinations.name}, {group.destinations.country}</span>
            </div>
          )}
          {group.start_date && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3 h-3" />
              <span>{group.start_date} — {group.end_date}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Users className="w-3 h-3" />
            <span>{memberCount} / {group.max_members} members</span>
          </div>
          {group.budget_per_person && (
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-3 h-3" />
              <span>${group.budget_per_person} / person</span>
            </div>
          )}
        </div>

        {group.interests && group.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {group.interests.slice(0, 3).map((interest) => (
              <span key={interest} className="text-[11px] bg-secondary px-2 py-0.5 rounded-full text-secondary-foreground">
                {interest}
              </span>
            ))}
          </div>
        )}

        {!isMember && !isFull && (
          <JoinGroupButton groupId={group.id} />
        )}
      </div>
    </div>
  )
}

function JoinGroupButton({ groupId }: { groupId: string }) {
  return (
    <form action={`/api/groups/${groupId}/join`} method="POST">
      <Button size="sm" className="w-full" type="submit">
        <Plus className="w-3.5 h-3.5 mr-1" />
        Join Group
      </Button>
    </form>
  )
}
