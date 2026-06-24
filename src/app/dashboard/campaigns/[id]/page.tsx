'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Layers, Plus, Users, CheckCircle2,
  Clock, BarChart3, Loader2, ChevronRight, Pencil, Trash2
} from 'lucide-react';
import { useCampaign, useGenerateBatch, useDeleteCampaign, useDeleteBatch } from '@/lib/hooks/use-campaigns';
import { StatusBadge } from '@/components/common/status-badge';
import { CAMPAIGN_TYPE_LABELS } from '@/types/database';
import { toast } from 'sonner';

const BATCH_SIZES = [10, 20, 50, 100];

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const { data: campaign, isLoading } = useCampaign(id);
  const generateBatch = useGenerateBatch();
  const deleteCampaign = useDeleteCampaign();
  const deleteBatch = useDeleteBatch();
  const [selectedBatchSize, setSelectedBatchSize] = useState(20);
  const [selectedSortBy, setSelectedSortBy] = useState<'oldest_uncontacted' | 'newest' | 'random'>('oldest_uncontacted');
  const [showBatchModal, setShowBatchModal] = useState(false);

  const handleGenerateBatch = async () => {
    try {
      await generateBatch.mutateAsync({
        campaignId: id,
        batchSize: selectedBatchSize,
        sortBy: selectedSortBy,
      });
      toast.success('Batch berhasil dibuat!');
      setShowBatchModal(false);
    } catch (error: any) {
      toast.error('Gagal membuat batch', {
        description: error instanceof Error ? error.message : error?.message || 'Terjadi kesalahan',
      });
      setShowBatchModal(false);
    }
  };

  const handleDeleteCampaign = async () => {
    if (confirm('Yakin ingin menghapus campaign ini? Semua batch dan progress akan terhapus juga.')) {
      try {
        await deleteCampaign.mutateAsync(id);
        toast.success('Campaign berhasil dihapus');
        router.push('/dashboard/campaigns');
      } catch (error) {
        toast.error('Gagal menghapus campaign');
      }
    }
  };

  const handleDeleteBatch = async (e: React.MouseEvent, batchId: string, size: number) => {
    e.preventDefault(); // Prevent link click
    if (confirm('Yakin ingin menghapus batch ini? Kontak di dalamnya akan kembali masuk antrean.')) {
      try {
        await deleteBatch.mutateAsync({ id: batchId, campaignId: id, size });
        toast.success('Batch berhasil dihapus');
      } catch (error) {
        toast.error('Gagal menghapus batch');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!campaign) {
    return <div className="text-center py-12"><p className="text-muted-foreground">Campaign tidak ditemukan</p></div>;
  }

  const progress = campaign.target_count > 0
    ? Math.round((campaign.completed_count / campaign.target_count) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/campaigns" className="p-2 rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{campaign.name}</h1>
            <p className="text-sm text-muted-foreground">{CAMPAIGN_TYPE_LABELS[campaign.type]}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={campaign.status} size="md" />
          <Link
            href={`/dashboard/campaigns/${id}/edit`}
            className="p-2 ml-2 rounded-lg border border-border text-muted-foreground hover:bg-muted transition-colors"
            title="Edit Campaign"
          >
            <Pencil className="w-4 h-4" />
          </Link>
          <button
            onClick={handleDeleteCampaign}
            disabled={deleteCampaign.isPending}
            className="p-2 rounded-lg border border-red-500/20 text-red-500 hover:bg-red-500/10 transition-colors"
            title="Hapus Campaign"
          >
            {deleteCampaign.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <Users className="w-5 h-5 text-purple-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{campaign.target_count}</p>
          <p className="text-xs text-muted-foreground">Target</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{campaign.completed_count}</p>
          <p className="text-xs text-muted-foreground">Selesai</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <Layers className="w-5 h-5 text-blue-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{campaign.batches?.length || 0}</p>
          <p className="text-xs text-muted-foreground">Batch</p>
        </div>
        <div className="glass-card rounded-xl p-4">
          <BarChart3 className="w-5 h-5 text-amber-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">{progress}%</p>
          <p className="text-xs text-muted-foreground">Progress</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Progress Campaign</span>
          <span className="font-medium text-foreground">{progress}%</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full gradient-primary rounded-full transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Generate batch button */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-500" />
          Batch List
        </h2>
        <button
          onClick={() => setShowBatchModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Generate Batch
        </button>
      </div>

      {/* Batch modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm mx-4 animate-scale-in">
            <h3 className="text-lg font-semibold text-foreground mb-4">Generate Batch Baru</h3>
            <p className="text-sm text-muted-foreground mb-4">Pilih jumlah kontak per batch:</p>
            <div className="grid grid-cols-4 gap-2 mb-6">
              {BATCH_SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedBatchSize(size)}
                  className={`py-3 rounded-xl text-sm font-bold transition-all ${
                    selectedBatchSize === size
                      ? 'gradient-primary text-white shadow-md'
                      : 'bg-muted text-foreground hover:bg-muted/80 border border-border'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            
            <p className="text-sm text-muted-foreground mb-4">Urutkan kontak berdasarkan:</p>
            <select
              value={selectedSortBy}
              onChange={(e) => setSelectedSortBy(e.target.value as any)}
              className="w-full px-4 py-3 mb-6 bg-muted/50 border border-border rounded-xl text-sm input-focus appearance-none"
            >
              <option value="oldest_uncontacted">Paling Lama Tidak Dihubungi (Prioritas)</option>
              <option value="newest">Kontak Terbaru Masuk</option>
              <option value="random">Acak (Random)</option>
            </select>
            <div className="flex gap-3">
              <button
                onClick={() => setShowBatchModal(false)}
                className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleGenerateBatch}
                disabled={generateBatch.isPending}
                className="flex-1 py-2.5 gradient-primary rounded-xl text-white font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generateBatch.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Batch list */}
      <div className="space-y-3">
        {campaign.batches && campaign.batches.length > 0 ? (
          campaign.batches.map((batch) => (
            <Link
              key={batch.id}
              href={`/dashboard/campaigns/${id}/batch/${batch.id}`}
              className="glass-card rounded-xl p-4 flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 font-bold text-sm">
                  #{batch.batch_number.toString().padStart(3, '0')}
                </div>
                <div>
                  <p className="font-medium text-foreground">Batch #{batch.batch_number.toString().padStart(3, '0')}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="w-3 h-3" />
                      {batch.size} kontak
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={batch.status} />
                <button
                  onClick={(e) => handleDeleteBatch(e, batch.id, batch.size)}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                  title="Hapus Batch"
                  disabled={deleteBatch.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-purple-500 transition-colors" />
              </div>
            </Link>
          ))
        ) : (
          <div className="glass-card rounded-xl p-8 text-center">
            <Layers className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Belum ada batch</p>
            <p className="text-xs text-muted-foreground mt-1">Generate batch untuk mulai follow-up</p>
          </div>
        )}
      </div>
    </div>
  );
}
