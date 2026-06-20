'use client';

import { useState } from 'react';
import {
  Activity, Search, Filter, User, Calendar,
  ChevronLeft, ChevronRight, Clock, Box
} from 'lucide-react';
import { useActivityLogs, useAdminUsers } from '@/lib/hooks/use-activity-logs';
import { LOG_ACTION_LABELS } from '@/lib/utils/activity-logger';
import type { LogAction, LogModule } from '@/lib/utils/activity-logger';

const MODULE_LABELS: Record<string, string> = {
  auth: 'Auth',
  contacts: 'Kontak',
  campaigns: 'Campaign',
  batches: 'Batch',
  templates: 'Template',
  blacklist: 'Blacklist',
  settings: 'Settings',
  import: 'Import',
  export: 'Export',
};

const MODULE_COLORS: Record<string, string> = {
  auth: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  contacts: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  campaigns: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  batches: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  templates: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  blacklist: 'bg-red-500/10 text-red-500 border-red-500/20',
  settings: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  import: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  export: 'bg-teal-500/10 text-teal-500 border-teal-500/20',
};

export default function ActivityLogsPage() {
  const [userId, setUserId] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 30;

  const { data, isLoading } = useActivityLogs({
    userId: userId || undefined,
    module: moduleFilter || undefined,
    dateFrom: dateFrom ? new Date(dateFrom).toISOString() : undefined,
    dateTo: dateTo ? new Date(dateTo + 'T23:59:59').toISOString() : undefined,
    page,
    pageSize,
  });

  const { data: adminUsers } = useAdminUsers();

  const totalPages = Math.ceil((data?.total || 0) / pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Activity Log</h1>
          <p className="text-sm text-muted-foreground">Riwayat seluruh aktivitas admin</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl">
          <Activity className="w-4 h-4 text-purple-500" />
          <span className="text-sm font-medium text-purple-500">{data?.total || 0} log</span>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={userId}
              onChange={(e) => { setUserId(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus"
            >
              <option value="">Semua Admin</option>
              {adminUsers?.map((u) => (
                <option key={u.id} value={u.id}>{u.full_name}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Box className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={moduleFilter}
              onChange={(e) => { setModuleFilter(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus"
            >
              <option value="">Semua Module</option>
              {Object.entries(MODULE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              placeholder="Dari tanggal"
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
            />
          </div>

          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              placeholder="Sampai tanggal"
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
            />
          </div>
        </div>
      </div>

      {/* Activity Log List */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4 animate-pulse">
                <div className="w-10 h-10 bg-muted rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : data?.logs && data.logs.length > 0 ? (
          <div className="divide-y divide-border/50">
            {data.logs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-muted/20 transition-colors">
                {/* Module badge icon */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  MODULE_COLORS[log.module] || 'bg-muted text-muted-foreground'
                }`}>
                  <Activity className="w-4.5 h-4.5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm text-foreground">
                      {LOG_ACTION_LABELS[log.action as LogAction] || log.action}
                    </p>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                      MODULE_COLORS[log.module] || 'bg-muted text-muted-foreground'
                    }`}>
                      {MODULE_LABELS[log.module] || log.module}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                    {log.user && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {(log.user as { full_name: string }).full_name}
                      </span>
                    )}
                    {log.contact && (
                      <span>
                        → {(log.contact as { full_name: string }).full_name}
                      </span>
                    )}
                    {log.campaign && (
                      <span>
                        📣 {(log.campaign as { name: string }).name}
                      </span>
                    )}
                  </div>

                  {/* Metadata */}
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="mt-1.5 text-[11px] text-muted-foreground bg-muted/30 rounded-lg px-2.5 py-1.5 inline-block">
                      {Object.entries(log.metadata).slice(0, 3).map(([key, value]) => (
                        <span key={key} className="mr-3">
                          <span className="text-muted-foreground/70">{key}:</span>{' '}
                          <span className="text-foreground/70">{String(value)}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Timestamp */}
                <div className="text-right shrink-0">
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(log.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'short',
                    })}
                  </p>
                  <p className="text-[11px] text-muted-foreground/70 flex items-center gap-1 justify-end">
                    <Clock className="w-3 h-3" />
                    {new Date(log.created_at).toLocaleTimeString('id-ID', {
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Activity className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">Belum ada activity log</p>
            <p className="text-xs text-muted-foreground mt-1">Aktivitas admin akan tercatat otomatis di sini</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Halaman {page} dari {totalPages} ({data?.total || 0} log)
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                      page === pageNum
                        ? 'gradient-primary text-white'
                        : 'hover:bg-muted text-muted-foreground'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
