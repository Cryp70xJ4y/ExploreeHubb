import { createClient } from '@/lib/supabase/server'
import { Users, CheckCircle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { UserActionButtons } from '@/components/admin/user-action-buttons'

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  const roleColors: Record<string, string> = {
    traveler:   'bg-blue-100 text-blue-700 border-blue-200',
    guide:      'bg-green-100 text-green-700 border-green-200',
    admin:      'bg-purple-100 text-purple-700 border-purple-200',
    superadmin: 'bg-red-100 text-red-700 border-red-200',
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Users</h1>
        <p className="text-muted-foreground text-sm">{users?.length ?? 0} total registered users</p>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Joined</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((user) => {
                const initials = user.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || '??'
                return (
                  <tr key={user.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                          <span className="text-xs font-semibold text-primary">{initials}</span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{user.full_name || 'Unnamed'}</p>
                          <p className="text-xs text-muted-foreground">{user.home_country || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`capitalize text-xs ${roleColors[user.role] || ''}`}>{user.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {user.is_verified ? (
                          <span className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle className="w-3.5 h-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <XCircle className="w-3.5 h-3.5" /> Unverified
                          </span>
                        )}
                        {user.is_suspended && (
                          <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Suspended</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <UserActionButtons userId={user.id} isVerified={user.is_verified} isSuspended={user.is_suspended} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {(!users || users.length === 0) && (
          <div className="text-center py-16">
            <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No users yet</p>
          </div>
        )}
      </div>
    </div>
  )
}
