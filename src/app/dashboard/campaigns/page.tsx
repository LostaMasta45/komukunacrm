'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus, Search, Filter, Megaphone,
  Calendar, Users, BarChart3, ChevronRight
} from 'lucide-react';
import { useCampaigns } from '@/lib/hooks/use-campaigns';
import { useAuth } from '@/lib/hooks/use-auth';
import { StatusBadge } from '@/components/common/status-badge';
import { CAMPAIGN_TYPE_LABELS } from '@/types/database';
import type { CampaignStatus, CampaignType } from '@/types/database';

export default function CampaignsPage() {
  const { branch, isSuperAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<CampaignType | ''>('');

  const { data, isLoading } = useCampaigns({
    branchId: isSuperAdmin ? undefined : branch?.id,
    status: statusFilter || undefined,
    type: typeFilter || undefined,
    search: search || undefined,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Campaign</h1>
          <p className="text-sm text-muted-foreground">Kelola campaign promosi WhatsApp</p>
        </div>
        <Link
          href="/dashboard/campaigns/create"
          className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Buat Campaign
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari campaign..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground/60 input-focus"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CampaignStatus | '')}
              className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus"
            >
              <option value="">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as CampaignType | '')}
              className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus"
            >
              <option value="">Semua Jenis</option>
              {Object.entries(CAMPAIGN_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Campaign cards */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
              <div className="h-5 bg-muted rounded w-3/4 mb-3" />
              <div className="h-4 bg-muted rounded w-1/2 mb-4" />
              <div className="h-16 bg-muted rounded mb-3" />
              <div className="h-4 bg-muted rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : data?.campaigns && data.campaigns.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.campaigns.map((campaign) => (
            <Link
              key={campaign.id}
              href={`/dashboard/campaigns/${campaign.id}`}
              className="glass-card rounded-2xl p-5 group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-purple-500/10">
                  <Megaphone className="w-5 h-5 text-purple-500" />
                </div>
                <StatusBadge status={campaign.status} />
              </div>

              <h3 className="font-semibold text-foreground mb-1 group-hover:text-purple-500 transition-colors">
                {campaign.name}
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                {CAMPAIGN_TYPE_LABELS[campaign.type]}
              </p>

              {campaign.description && (
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {campaign.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="w-3.5 h-3.5" />
                  <span>{campaign.target_count} target</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>{campaign.completed_count} selesai</span>
                </div>
              </div>

              {(campaign.start_date || campaign.end_date) && (
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  <span>
                    {campaign.start_date && new Date(campaign.start_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    {campaign.end_date && ` - ${new Date(campaign.end_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`}
                  </span>
                </div>
              )}

              {/* Progress bar */}
              {campaign.target_count > 0 && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                    <span>Progress</span>
                    <span>{Math.round((campaign.completed_count / campaign.target_count) * 100)}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full gradient-primary rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (campaign.completed_count / campaign.target_count) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center justify-end text-xs text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity">
                Detail <ChevronRight className="w-3 h-3" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Megaphone className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">Belum ada campaign</p>
          <p className="text-xs text-muted-foreground mt-1">Buat campaign baru untuk mulai promosi</p>
        </div>
      )}
    </div>
  );
}
