'use client';

import { useState } from 'react';
import {
  BarChart3, TrendingUp, Users, Trophy,
  Target, CheckCircle2, ShieldBan, SkipForward,
  Calendar
} from 'lucide-react';
import { useAdminLeaderboard, useMonthlyStats } from '@/lib/hooks/use-analytics';
import { useAuth } from '@/lib/hooks/use-auth';
import { useBranches } from '@/lib/hooks/use-admin';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const PIE_COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

export default function AnalyticsPage() {
  const { branch, isSuperAdmin } = useAuth();
  const [selectedBranch, setSelectedBranch] = useState<string | undefined>(
    isSuperAdmin ? undefined : branch?.id
  );

  const { data: branches } = useBranches();
  const { data: leaderboard, isLoading: leaderboardLoading } = useAdminLeaderboard(selectedBranch);
  const { data: monthlyStats } = useMonthlyStats(selectedBranch);

  // Transform leaderboard data for charts
  const barData = (leaderboard || []).map((admin) => ({
    name: admin.fullName.split(' ')[0], // First name only for chart labels
    'Follow Up': admin.totalFollowUp,
    'Completed': admin.totalCompleted,
    'Booking': admin.totalBooking,
  }));

  const pieData = [
    { name: 'Completed', value: leaderboard?.reduce((sum, a) => sum + a.totalCompleted, 0) || 0 },
    { name: 'Skip', value: leaderboard?.reduce((sum, a) => sum + a.totalSkip, 0) || 0 },
    { name: 'Blacklist', value: leaderboard?.reduce((sum, a) => sum + a.totalBlacklist, 0) || 0 },
    { name: 'Booking', value: leaderboard?.reduce((sum, a) => sum + a.totalBooking, 0) || 0 },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-sm text-muted-foreground">Performa admin & statistik campaign</p>
        </div>
        {isSuperAdmin && (
          <select
            value={selectedBranch || ''}
            onChange={(e) => setSelectedBranch(e.target.value || undefined)}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus min-w-[180px]"
          >
            <option value="">Semua Cabang</option>
            {branches?.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Monthly Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4 stat-card">
          <Users className="w-5 h-5 text-purple-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{monthlyStats?.totalContacted || 0}</p>
          <p className="text-xs text-muted-foreground">Dihubungi Bulan Ini</p>
        </div>
        <div className="glass-card rounded-xl p-4 stat-card">
          <Target className="w-5 h-5 text-pink-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{monthlyStats?.totalCampaigns || 0}</p>
          <p className="text-xs text-muted-foreground">Campaign Bulan Ini</p>
        </div>
        <div className="glass-card rounded-xl p-4 stat-card">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{monthlyStats?.totalBookings || 0}</p>
          <p className="text-xs text-muted-foreground">Booking Bulan Ini</p>
        </div>
        <div className="glass-card rounded-xl p-4 stat-card">
          <TrendingUp className="w-5 h-5 text-amber-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{monthlyStats?.conversionRate || 0}%</p>
          <p className="text-xs text-muted-foreground">Conversion Rate</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Bar Chart - Follow Up per Admin */}
        <div className="md:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-4 h-4 text-purple-500" />
            <h3 className="text-sm font-semibold text-foreground">Performa Per Admin</h3>
          </div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Follow Up" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Booking" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
              Belum ada data performa
            </div>
          )}
        </div>

        {/* Pie Chart - Response Distribution */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <Target className="w-4 h-4 text-pink-500" />
            <h3 className="text-sm font-semibold text-foreground">Distribusi Hasil</h3>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--popover)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground text-sm">
              Belum ada data
            </div>
          )}
        </div>
      </div>

      {/* Detailed Leaderboard */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-foreground">Detail Performa Admin</h3>
        </div>

        {leaderboardLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : leaderboard && leaderboard.length > 0 ? (
          <div className="space-y-3">
            {leaderboard.map((admin, index) => {
              const totalActions = admin.totalFollowUp + admin.totalSkip + admin.totalBlacklist;
              const completedPercent = totalActions > 0
                ? Math.round((admin.totalCompleted / totalActions) * 100)
                : 0;

              return (
                <div key={admin.userId} className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                  {/* Rank */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                    index === 0 ? 'bg-amber-500/10 text-amber-500' :
                    index === 1 ? 'bg-gray-400/10 text-gray-400' :
                    index === 2 ? 'bg-orange-500/10 text-orange-500' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    #{index + 1}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{admin.fullName}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Users className="w-3 h-3" /> {admin.totalFollowUp} follow-up
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-emerald-500">
                        <CheckCircle2 className="w-3 h-3" /> {admin.totalCompleted} selesai
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <SkipForward className="w-3 h-3" /> {admin.totalSkip} skip
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-red-500">
                        <ShieldBan className="w-3 h-3" /> {admin.totalBlacklist}
                      </span>
                    </div>
                  </div>

                  {/* Progress & Conversion */}
                  <div className="text-right shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="hidden md:block w-32">
                        <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                          <span>Completion</span>
                          <span>{completedPercent}%</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full gradient-primary rounded-full transition-all duration-500"
                            style={{ width: `${completedPercent}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-bold ${
                          admin.conversionRate >= 20 ? 'text-emerald-500' :
                          admin.conversionRate >= 10 ? 'text-amber-500' : 'text-muted-foreground'
                        }`}>
                          {admin.conversionRate}%
                        </p>
                        <p className="text-[10px] text-muted-foreground">Conversion</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <BarChart3 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">Belum ada data performa admin</p>
          </div>
        )}
      </div>
    </div>
  );
}
