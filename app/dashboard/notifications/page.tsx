import { createClient } from '@/lib/supabase/server'
import { Bell, CheckCheck, Info, AlertTriangle, Star, Users, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MarkAllReadButton } from '@/components/notifications/mark-all-read-button'

const typeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  booking: { icon: BookOpen, color: 'text-primary bg-primary/10' },
  group: { icon: Users, color: 'text-accent-foreground bg-accent/20' },
  review: { icon: Star, color: 'text-amber-600 bg-amber-100' },
  alert: { icon: AlertTriangle, color: 'text-destructive bg-destructive/10' },
  default: { icon: Info, color: 'text-muted-foreground bg-muted' },
}

function timeAgo(dateStr: string) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export default async function NotificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  const unreadCount = notifications?.filter((n) => !n.is_read).length ?? 0

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Notifications</h1>
          <p className="text-muted-foreground text-sm">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && <MarkAllReadButton userId={user!.id} />}
      </div>

      {notifications && notifications.length > 0 ? (
        <div className="flex flex-col gap-2">
          {notifications.map((notif) => {
            const config = typeConfig[notif.type] || typeConfig.default
            const Icon = config.icon
            return (
              <div
                key={notif.id}
                className={`flex gap-4 p-4 rounded-xl border transition-colors ${
                  notif.is_read
                    ? 'border-border bg-card'
                    : 'border-primary/20 bg-primary/5'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg ${config.color} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className={`text-sm font-medium ${notif.is_read ? 'text-foreground' : 'text-foreground'}`}>
                      {notif.title}
                    </p>
                    <span className="text-xs text-muted-foreground shrink-0">{timeAgo(notif.created_at)}</span>
                  </div>
                  {notif.body && (
                    <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{notif.body}</p>
                  )}
                </div>
                {!notif.is_read && (
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-card border border-border rounded-xl">
          <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No notifications yet</p>
          <p className="text-muted-foreground text-sm mt-1">We will notify you about bookings, groups, and updates</p>
        </div>
      )}
    </div>
  )
}
