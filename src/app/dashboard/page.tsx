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
      <div className="relative overflow-hidden rounded-2xl gradient-primary p-6 md:p-8 text-white shadow-xl shadow-purple-500/10">
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-bold">Selamat Datang! 👋</h1>
          <p className="text-purple-100 mt-1 text-sm md:text-base">
            Pantau aktivitas CRM dan kelola campaign Anda di sini.
          </p>
        </div>
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
        <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-pink-500/10 rounded-full blur-xl" />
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
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <item.icon className={`w-5 h-5 ${item.color}`} />
                <div>
                  <p className="text-xl font-bold text-foreground">{item.value}</p>
                  <p className="text-[11px] text-muted-foreground">{item.label}</p>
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
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                <item.icon className={`w-5 h-5 ${item.color}`} />
                <div>
                  <p className="text-xl font-bold text-foreground">
                    {'isText' in item ? item.value : (item.value as number)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{item.label}</p>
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
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">#</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Admin</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Follow Up</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completed</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Booking</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard && leaderboard.length > 0 ? (
                leaderboard.map((admin, index) => (
                  <tr key={admin.userId} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-amber-500/10 text-amber-500' :
                        index === 1 ? 'bg-gray-400/10 text-gray-400' :
                        index === 2 ? 'bg-orange-500/10 text-orange-500' :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-foreground">{admin.fullName}</td>
                    <td className="py-3 px-4 text-center text-foreground">{admin.totalFollowUp}</td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status="completed" />
                      <span className="ml-1 text-foreground">{admin.totalCompleted}</span>
                    </td>
                    <td className="py-3 px-4 text-center text-foreground">{admin.totalBooking}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`font-semibold ${
                        admin.conversionRate >= 20 ? 'text-emerald-500' :
                        admin.conversionRate >= 10 ? 'text-amber-500' : 'text-muted-foreground'
                      }`}>
                        {admin.conversionRate}%
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
                    <p>Belum ada data admin</p>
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
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
              <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Customer belum dihubungi 90+ hari</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Ada <span className="font-semibold text-amber-500">{reminders?.notContactedCount}</span> customer yang perlu di-follow up.
                </p>
              </div>
            </div>
          )}
          {(reminders?.vipNotContactedCount ?? 0) > 0 && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-purple-500/5 border border-purple-500/10">
              <AlertCircle className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Customer VIP belum dihubungi 60+ hari</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <span className="font-semibold text-purple-500">{reminders?.vipNotContactedCount}</span> customer VIP perlu diprioritaskan.
                </p>
              </div>
            </div>
          )}
          {(reminders?.bookingNoFollowUpCount ?? 0) > 0 && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-pink-500/5 border border-pink-500/10">
              <AlertCircle className="w-5 h-5 text-pink-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Customer booking belum di-follow up 180+ hari</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <span className="font-semibold text-pink-500">{reminders?.bookingNoFollowUpCount}</span> customer pernah booking tapi belum ditindaklanjuti.
                </p>
              </div>
            </div>
          )}
          {(!reminders || (reminders.notContactedCount === 0 && reminders.vipNotContactedCount === 0 && reminders.bookingNoFollowUpCount === 0)) && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <p className="text-sm font-medium text-emerald-600">Semua customer sudah ter-follow up! 🎉</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
