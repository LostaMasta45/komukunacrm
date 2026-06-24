'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Search, Plus, Upload, Download, Filter,
  MoreHorizontal, Eye, Edit2, ShieldBan,
  ChevronLeft, ChevronRight, Users, ArrowUpDown
} from 'lucide-react';
import { useContacts } from '@/lib/hooks/use-contacts';
import { useAuth } from '@/lib/hooks/use-auth';
import { StatusBadge } from '@/components/common/status-badge';
import { TagList } from '@/components/common/tag-badge';
import { formatPhoneDisplay } from '@/lib/utils/phone';
import { exportToCSV } from '@/lib/utils/csv-parser';
import type { ContactStatus, Contact } from '@/types/database';

const statusOptions: Array<{ value: ContactStatus | ''; label: string }> = [
  { value: '', label: 'Semua Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'skip', label: 'Skip' },
  { value: 'blacklist', label: 'Blacklist' },
];

export default function ContactsPage() {
  const { branch, isSuperAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ContactStatus | ''>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>('newest');
  const [page, setPage] = useState(1);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const pageSize = 20;

  const { data, isLoading } = useContacts({
    branchId: isSuperAdmin ? undefined : branch?.id,
    status: statusFilter || undefined,
    search: search || undefined,
    sortBy,
    page,
    pageSize,
  });

  const totalPages = Math.ceil((data?.total || 0) / pageSize);

  const handleExport = () => {
    if (!data?.contacts) return;
    exportToCSV(data.contacts, `contacts_export_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Kontak</h1>
          <p className="text-sm text-muted-foreground">Kelola database pelanggan Anda</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/contacts/import"
            className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import
          </Link>
          {isSuperAdmin && (
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          )}
          <Link
            href="/dashboard/contacts/new"
            className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </Link>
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
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as ContactStatus | ''); setPage(1); }}
              className="pl-9 pr-8 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus min-w-[160px]"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value as any); setPage(1); }}
              className="pl-9 pr-8 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus min-w-[160px]"
            >
              <option value="newest">Terbaru Ditambahkan</option>
              <option value="oldest">Terlama Ditambahkan</option>
              <option value="name_asc">Nama (A-Z)</option>
              <option value="name_desc">Nama (Z-A)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nama</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nomor WA</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Tags</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Last Contact</th>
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
              ) : data?.contacts && data.contacts.length > 0 ? (
                data.contacts.map((contact: Contact) => (
                  <tr key={contact.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {contact.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{contact.full_name}</p>
                          {contact.branch && (
                            <p className="text-[11px] text-muted-foreground">{contact.branch.code}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-foreground font-mono text-xs">
                      {formatPhoneDisplay(contact.phone)}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      {contact.tags && contact.tags.length > 0 ? (
                        <TagList tags={contact.tags} maxDisplay={2} />
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={contact.status} />
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-xs text-muted-foreground">
                      {contact.last_contacted
                        ? new Date(contact.last_contacted).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Belum pernah'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="relative inline-block">
                        <button
                          onClick={() => setActiveMenu(activeMenu === contact.id ? null : contact.id)}
                          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                        >
                          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                        </button>
                        {activeMenu === contact.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)} />
                            <div className="absolute right-0 top-full mt-1 w-40 bg-popover border border-border rounded-xl shadow-lg z-20 py-1 animate-scale-in">
                              <Link
                                href={`/dashboard/contacts/${contact.id}`}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Lihat Detail
                              </Link>
                              <Link
                                href={`/dashboard/contacts/${contact.id}/edit`}
                                className="flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                Edit
                              </Link>
                              <button className="flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-muted transition-colors w-full text-left">
                                <ShieldBan className="w-3.5 h-3.5" />
                                Blacklist
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                    <p className="text-muted-foreground font-medium">Belum ada kontak</p>
                    <p className="text-xs text-muted-foreground mt-1">Import kontak atau tambah secara manual</p>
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
