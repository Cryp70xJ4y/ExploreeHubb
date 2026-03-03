import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Bell, BookOpen, Star, Info, AlertTriangle, Users } from 'lucide-react'
import { MarkAllReadButton } from '@/components/notifications/mark-all-read-button'

const typeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  booking:  { icon: BookOpen,      color: 'text-primary bg-primary/10' },
  review:   { icon: Star,          color: 'text-amber-600 bg-amber-100' },
  group:    { icon: Users,         color: 'text-chart-3 bg-chart-3/10' },
  alert:    { icon: AlertTriangle, color: 'text-destructive bg-destructive/10' },
  default:  { icon: Info,          color: 'text-muted-foreground bg-muted' },
}

function timeAgo(dateStr: string) {
  const s = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export default async function GuideNotificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const unreadCount = notifications?.filter(n => !n.is_read).length ?? 0

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && <MarkAllReadButton userId={user.id} />}
      </div>

      {notifications && notifications.length > 0 ? (
        <div className="flex flex-col gap-2">
          {notifications.map((notif) => {
            const cfg = typeConfig[notif.type] || typeConfig.default
            const Icon = cfg.icon
            return (
              <div
                key={notif.id}
                className={`flex gap-4 p-4 rounded-xl border transition-colors ${
                  notif.is_read ? 'border-border bg-card' : 'border-primary/20 bg-primary/5'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg ${cfg.color} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-foreground">{notif.title}</p>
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
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
            <Bell className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">No notifications yet</p>
          <p className="text-xs text-muted-foreground">Booking requests and alerts will appear here.</p>
        </div>
      )}
    </div>
  )
}
