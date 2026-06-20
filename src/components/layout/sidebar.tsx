'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, Megaphone, Layers, FileText,
  ShieldBan, BarChart3, Activity, Settings, LogOut,
  ChevronLeft, Sparkles
} from 'lucide-react';
import { useAuth } from '@/lib/hooks/use-auth';
import { cn } from '@/lib/utils';

const commonItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/contacts', label: 'Kontak', icon: Users },
  { href: '/dashboard/campaigns', label: 'Campaign', icon: Megaphone },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
];

const superAdminOnlyItems = [
  { href: '/dashboard/templates', label: 'Template', icon: FileText },
  { href: '/dashboard/blacklist', label: 'Blacklist', icon: ShieldBan },
  { href: '/dashboard/activity-logs', label: 'Activity Log', icon: Activity },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user, isSuperAdmin, signOut } = useAuth();

  const allItems = isSuperAdmin ? [...commonItems, ...superAdminOnlyItems] : commonItems;

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-64 bg-sidebar-bg border-r border-sidebar-border flex flex-col transition-transform duration-300 md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="p-5 flex items-center justify-between border-b border-sidebar-border">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight">Komukuna</h1>
              <p className="text-[10px] text-purple-300 font-medium -mt-0.5">Connect CRM</p>
            </div>
          </Link>
          <button
            onClick={onToggle}
            className="md:hidden p-1 rounded-lg hover:bg-sidebar-muted text-sidebar-fg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {allItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'sidebar-nav-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'active text-sidebar-fg bg-pink-500/15'
                    : 'text-sidebar-fg/70 hover:text-sidebar-fg hover:bg-sidebar-muted'
                )}
              >
                <item.icon className={cn('w-[18px] h-[18px]', isActive && 'text-pink-400')} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-fg truncate">
                {user?.full_name || 'User'}
              </p>
              <p className="text-[11px] text-sidebar-fg/50 truncate">
                {isSuperAdmin ? 'Super Admin' : 'Admin'}
              </p>
            </div>
            <button
              onClick={signOut}
              className="p-1.5 rounded-lg hover:bg-sidebar-muted text-sidebar-fg/50 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
