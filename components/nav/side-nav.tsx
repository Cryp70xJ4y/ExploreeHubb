'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  Compass,
  LayoutDashboard,
  MapPin,
  Users,
  BookOpen,
  MessageCircle,
  Bell,
  Settings,
  LogOut,
  Shield,
  Star,
  BarChart3,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Profile } from '@/lib/types'

const travelerLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/destinations', label: 'Destinations', icon: MapPin },
  { href: '/dashboard/groups', label: 'Travel Groups', icon: Users },
  { href: '/dashboard/bookings', label: 'My Bookings', icon: BookOpen },
  { href: '/dashboard/guides', label: 'Find Guides', icon: Star },
  { href: '/dashboard/assistant', label: 'AI Assistant', icon: MessageCircle },
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

const guideLinks = [
  { href: '/guide', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/guide/bookings', label: 'Bookings', icon: BookOpen },
  { href: '/guide/availability', label: 'Availability', icon: MapPin },
  { href: '/guide/reviews', label: 'Reviews', icon: Star },
  { href: '/guide/messages', label: 'Messages', icon: MessageCircle },
  { href: '/guide/notifications', label: 'Notifications', icon: Bell },
  { href: '/guide/settings', label: 'Settings', icon: Settings },
]

const adminLinks = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/guides', label: 'Guides', icon: Star },
  { href: '/admin/bookings', label: 'Bookings', icon: BookOpen },
  { href: '/admin/destinations', label: 'Destinations', icon: MapPin },
  { href: '/admin/reports', label: 'Reports', icon: Shield },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
]

const linksByRole = {
  traveler: travelerLinks,
  guide: guideLinks,
  admin: adminLinks,
  superadmin: adminLinks,
}

interface SideNavProps {
  profile: Profile
  role: 'traveler' | 'guide' | 'admin' | 'superadmin'
}

export function SideNav({ profile, role }: SideNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const links = linksByRole[role] || travelerLinks

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const initials = profile.full_name
    ? profile.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'EH'

  return (
    <aside className="w-60 flex flex-col bg-sidebar border-r border-sidebar-border shrink-0 h-full">
      {/* Logo */}
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
          <Compass className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-bold text-sidebar-foreground text-base tracking-tight">Explore Hub</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-0.5">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/dashboard' && href !== '/guide' && href !== '/admin' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="text-xs font-semibold text-primary-foreground">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{profile.full_name || 'Explorer'}</p>
            <p className="text-xs text-sidebar-foreground/50 capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
