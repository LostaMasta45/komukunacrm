'use client';

import {
  Users, Megaphone, Layers, UserCheck,
  ShieldBan, Calendar, UserPlus, CheckCircle2,
  TrendingUp, Target, BarChart3, Trophy,
  AlertCircle, Clock
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { useDashboardStats, useTodayStats, useMonthlyStats, useAdminLeaderboard } from '@/lib/hooks/use-analytics';
import { useAuth } from '@/lib/hooks/use-auth';
import { useSmartReminders } from '@/lib/hooks/use-reminders';
import { StatusBadge } from '@/components/common/status-badge';

export default function DashboardPage() {
  const { branch, isSuperAdmin } = useAuth();
  const branchId = isSuperAdmin ? undefined : branch?.id;

  const { data: stats } = useDashboardStats(branchId);
  const { data: todayStats } = useTodayStats(branchId);
  const { data: monthlyStats } = useMonthlyStats(branchId);
  const { data: leaderboard } = useAdminLeaderboard(branchId);
  const { data: reminders } = useSmartReminders(branchId);

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="relative overflow-hidden rounded-3xl gradient-primary p-8 md:p-10 text-white shadow-2xl shadow-purple-500/20">
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-10 mix-blend-overlay"></div>
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Selamat Datang! 👋</h1>
          <p className="text-purple-100 mt-2 text-base md:text-lg max-w-xl leading-relaxed opacity-90">
            Pantau aktivitas CRM dan kelola campaign Anda di sini. Semuanya terpusat untuk kemudahan tim.
          </p>
        </div>
        
        {/* Animated Gradient Mesh Elements */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-pink-400/30 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute -bottom-24 right-12 w-48 h-48 bg-purple-400/40 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      </div>

      {/* Summary stats */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Ringkasan
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard
            title="Total Kontak"
            value={stats?.totalContacts || 0}
            icon={Users}
            gradient="purple"
            delay={0}
          />
          <StatCard
            title="Total Campaign"
            value={stats?.totalCampaigns || 0}
            icon={Megaphone}
            gradient="pink"
            delay={100}
          />
          <StatCard
            title="Total Batch"
            value={stats?.totalBatches || 0}
            icon={Layers}
            gradient="blue"
            delay={200}
          />
          <StatCard
            title="Total Follow Up"
            value={stats?.totalFollowUps || 0}
            icon={UserCheck}
            gradient="green"
            delay={300}
          />
          <StatCard
            title="Total Blacklist"
            value={stats?.totalBlacklist || 0}
            icon={ShieldBan}
            gradient="amber"
            delay={400}
          />
        </div>
      </div>

      {/* Today stats & Monthly stats */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Today */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Calendar className="w-4 h-4 text-purple-500" />
            <h3 className="text-sm font-semibold text-foreground">Statistik Hari Ini</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Follow Up', value: todayStats?.followUpsToday || 0, icon: UserCheck, color: 'text-purple-500' },
              { label: 'Campaign', value: todayStats?.campaignsToday || 0, icon: Megaphone, color: 'text-pink-500' },
              { label: 'Kontak Baru', value: todayStats?.newContactsToday || 0, icon: UserPlus, color: 'text-blue-500' },
              { label: 'Selesai', value: todayStats?.completedToday || 0, icon: CheckCircle2, color: 'text-emerald-500' },
            ].map((item) => (
              <div key={item.label} className="group flex flex-col justify-between gap-2 sm:gap-3 p-3 sm:p-4 rounded-2xl bg-muted/30 border border-border/50 hover:bg-muted/80 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center shrink-0 rounded-xl bg-white dark:bg-black/20 shadow-sm transition-transform duration-300 group-hover:scale-110 ${item.color}`}>
                  <item.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xl sm:text-2xl font-bold text-foreground tracking-tight truncate">{item.value}</p>
                  <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1 truncate" title={item.label}>{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-4 h-4 text-pink-500" />
            <h3 className="text-sm font-semibold text-foreground">Statistik Bulan Ini</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Dihubungi', value: monthlyStats?.totalContacted || 0, icon: Users, color: 'text-purple-500' },
              { label: 'Campaign', value: monthlyStats?.totalCampaigns || 0, icon: Target, color: 'text-pink-500' },
              { label: 'Booking', value: monthlyStats?.totalBookings || 0, icon: CheckCircle2, color: 'text-emerald-500' },
              { label: 'Conversion', value: `${monthlyStats?.conversionRate || 0}%`, icon: BarChart3, color: 'text-amber-500', isText: true },
            ].map((item) => (
              <div key={item.label} className="group flex flex-col justify-between gap-2 sm:gap-3 p-3 sm:p-4 rounded-2xl bg-muted/30 border border-border/50 hover:bg-muted/80 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center shrink-0 rounded-xl bg-white dark:bg-black/20 shadow-sm transition-transform duration-300 group-hover:scale-110 ${item.color}`}>
                  <item.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xl sm:text-2xl font-bold text-foreground tracking-tight truncate">
                    {'isText' in item ? item.value : (item.value as number)}
                  </p>
                  <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1 truncate" title={item.label}>{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-foreground">Leaderboard Admin</h3>
        </div>
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-sm border-separate border-spacing-y-2">
            <thead>
              <tr>
                <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">#</th>
                <th className="text-left py-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Admin</th>
                <th className="text-center py-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Follow Up</th>
                <th className="text-center py-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed</th>
                <th className="text-center py-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Booking</th>
                <th className="text-center py-2 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard && leaderboard.length > 0 ? (
                leaderboard.map((admin, index) => (
                  <tr key={admin.userId} className="group bg-muted/20 hover:bg-muted/50 transition-colors rounded-xl">
                    <td className="py-3 px-4 rounded-l-xl">
                      <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shadow-sm ${
                        index === 0 ? 'gradient-primary text-white' :
                        index === 1 ? 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300' :
                        index === 2 ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                        'bg-muted-foreground/10 text-muted-foreground'
                      }`}>
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-foreground">{admin.fullName}</td>
                    <td className="py-3 px-4 text-center font-medium text-foreground">{admin.totalFollowUp}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <StatusBadge status="completed" />
                        <span className="font-medium text-foreground">{admin.totalCompleted}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-foreground">{admin.totalBooking}</td>
                    <td className="py-3 px-4 text-center rounded-r-xl">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        admin.conversionRate >= 20 ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' :
                        admin.conversionRate >= 10 ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-muted text-muted-foreground'
                      }`}>
                        {admin.conversionRate}%
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground bg-muted/10 rounded-2xl">
                    <AlertCircle className="w-8 h-8 mx-auto mb-3 text-muted-foreground/30" />
                    <p className="font-medium">Belum ada data admin</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Smart Reminders */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Clock className="w-4 h-4 text-orange-500" />
          <h3 className="text-sm font-semibold text-foreground">Smart Reminders</h3>
        </div>
        <div className="space-y-3">
          {(reminders?.notContactedCount ?? 0) > 0 && (
            <div className="group flex items-start gap-4 p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 hover:border-amber-500/40 transition-colors">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-base font-semibold text-foreground">Customer belum dihubungi 90+ hari</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Ada <span className="font-bold text-amber-600 dark:text-amber-400">{reminders?.notContactedCount}</span> customer yang perlu segera di-follow up.
                </p>
              </div>
            </div>
          )}
          {(reminders?.vipNotContactedCount ?? 0) > 0 && (
            <div className="group flex items-start gap-4 p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 to-transparent border border-purple-500/20 hover:border-purple-500/40 transition-colors">
              <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-600 dark:text-purple-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-base font-semibold text-foreground">Customer VIP belum dihubungi 60+ hari</p>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-bold text-purple-600 dark:text-purple-400">{reminders?.vipNotContactedCount}</span> customer VIP perlu diprioritaskan.
                </p>
              </div>
            </div>
          )}
          {(reminders?.bookingNoFollowUpCount ?? 0) > 0 && (
            <div className="group flex items-start gap-4 p-5 rounded-2xl bg-gradient-to-r from-pink-500/10 to-transparent border border-pink-500/20 hover:border-pink-500/40 transition-colors">
              <div className="p-2.5 rounded-xl bg-pink-500/20 text-pink-600 dark:text-pink-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-base font-semibold text-foreground">Customer booking belum di-follow up 180+ hari</p>
                <p className="text-sm text-muted-foreground mt-1">
                  <span className="font-bold text-pink-600 dark:text-pink-400">{reminders?.bookingNoFollowUpCount}</span> customer pernah booking tapi belum ditindaklanjuti.
                </p>
              </div>
            </div>
          )}
          {(!reminders || (reminders.notContactedCount === 0 && reminders.vipNotContactedCount === 0 && reminders.bookingNoFollowUpCount === 0)) && (
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-transparent border border-emerald-500/20">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              </div>
              <p className="text-base font-semibold text-emerald-700 dark:text-emerald-500">Semua customer sudah ter-follow up! 🎉</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
