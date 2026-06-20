'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShieldBan, Search, ShieldCheck, AlertCircle,
  ChevronLeft, ChevronRight, Users, Eye
} from 'lucide-react';
import { useBlacklist, useUnblacklistContact } from '@/lib/hooks/use-blacklist';
import { useAuth } from '@/lib/hooks/use-auth';
import { BLACKLIST_REASON_LABELS } from '@/types/database';
import { formatPhoneDisplay } from '@/lib/utils/phone';
import type { BlacklistReason } from '@/types/database';
import { toast } from 'sonner';

export default function BlacklistPage() {
  const { branch, isSuperAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState<BlacklistReason | ''>('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { data, isLoading } = useBlacklist({
    branchId: isSuperAdmin ? undefined : branch?.id,
    reason: reasonFilter || undefined,
    search: search || undefined,
    page,
    pageSize,
  });

  const unblacklist = useUnblacklistContact();

  const handleUnblacklist = async (contactId: string, contactName: string) => {
    try {
      await unblacklist.mutateAsync(contactId);
      toast.success(`${contactName} dihapus dari blacklist`);
    } catch {
      toast.error('Gagal menghapus dari blacklist');
    }
  };

  const totalPages = Math.ceil((data?.total || 0) / pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Blacklist</h1>
          <p className="text-sm text-muted-foreground">Kelola customer yang di-blacklist</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl">
          <ShieldBan className="w-4 h-4 text-red-500" />
          <span className="text-sm font-medium text-red-500">{data?.total || 0} blacklisted</span>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari nama atau nomor..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground/60 input-focus"
            />
          </div>
          <select
            value={reasonFilter}
            onChange={(e) => { setReasonFilter(e.target.value as BlacklistReason | ''); setPage(1); }}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus min-w-[180px]"
          >
            <option value="">Semua Alasan</option>
            {Object.entries(BLACKLIST_REASON_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nomor WA</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Alasan</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Notes</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Tanggal</th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td colSpan={6} className="py-4 px-4">
                      <div className="h-4 bg-muted rounded-lg animate-pulse" style={{ width: `${60 + Math.random() * 30}%` }} />
                    </td>
                  </tr>
                ))
              ) : data?.blacklists && data.blacklists.length > 0 ? (
                data.blacklists.map((bl) => (
                  <tr key={bl.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 text-xs font-bold shrink-0">
                          {bl.contact?.full_name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{bl.contact?.full_name || 'Unknown'}</p>
                          {bl.contact?.branch && (
                            <p className="text-[11px] text-muted-foreground">{bl.contact.branch.code}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-foreground font-mono text-xs">
                      {bl.contact?.phone ? formatPhoneDisplay(bl.contact.phone) : '-'}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                        {BLACKLIST_REASON_LABELS[bl.reason]}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-xs text-muted-foreground max-w-[200px] truncate">
                      {bl.notes || '-'}
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-xs text-muted-foreground">
                      {new Date(bl.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/contacts/${bl.contact_id}`}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                          title="Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleUnblacklist(bl.contact_id, bl.contact?.full_name || '')}
                          disabled={unblacklist.isPending}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 transition-colors"
                          title="Hapus dari Blacklist"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Unblacklist
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <ShieldBan className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                    <p className="text-muted-foreground font-medium">Tidak ada customer di blacklist</p>
                    <p className="text-xs text-muted-foreground mt-1">Customer yang di-blacklist akan muncul di sini</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, data?.total || 0)} dari {data?.total || 0}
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
