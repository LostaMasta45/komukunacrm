'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useCampaign, useUpdateCampaign } from '@/lib/hooks/use-campaigns';
import { useAuth } from '@/lib/hooks/use-auth';
import { CAMPAIGN_TYPE_LABELS } from '@/types/database';
import type { CampaignType } from '@/types/database';
import { useTemplates } from '@/lib/hooks/use-templates';
import { toast } from 'sonner';

export default function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const { branch } = useAuth();
  const { data: campaign, isLoading: isLoadingCampaign } = useCampaign(id);
  const updateCampaign = useUpdateCampaign();

  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'custom' as CampaignType,
    template_id: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (campaign) {
      setForm({
        name: campaign.name,
        description: campaign.description || '',
        type: campaign.type,
        template_id: campaign.template_id || '',
        startDate: campaign.start_date || '',
        endDate: campaign.end_date || '',
      });
    }
  }, [campaign]);

  const { data: templates } = useTemplates({ branchId: branch?.id });
  const availableTemplates = templates?.filter(t => t.type === form.type) || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;

    try {
      await updateCampaign.mutateAsync({
        id,
        name: form.name,
        description: form.description || null,
        type: form.type,
        template_id: form.template_id || null,
        start_date: form.startDate || null,
        end_date: form.endDate || null,
      });

      toast.success('Campaign berhasil diperbarui!');
      router.push(`/dashboard/campaigns/${id}`);
    } catch (error) {
      toast.error('Gagal memperbarui campaign', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  };

  if (isLoadingCampaign) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!campaign) {
    return <div className="text-center py-12"><p className="text-muted-foreground">Campaign tidak ditemukan</p></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/campaigns/${id}`} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Campaign</h1>
          <p className="text-sm text-muted-foreground">Ubah detail campaign promosi</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card rounded-2xl p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Nama Campaign *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Promo Graduation Juni 2026"
              required
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Jenis Campaign *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.entries(CAMPAIGN_TYPE_LABELS).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, type: value as CampaignType, template_id: '' })}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    form.type === value
                      ? 'gradient-primary text-white shadow-md'
                      : 'bg-muted text-foreground hover:bg-muted/80 border border-border'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Template */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Template Pesan
            </label>
            <select
              value={form.template_id}
              onChange={(e) => setForm({ ...form, template_id: e.target.value })}
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus appearance-none"
            >
              <option value="">-- Pilih Template Pesan --</option>
              {availableTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
            {availableTemplates.length === 0 && (
              <p className="text-xs text-muted-foreground mt-1.5">
                Belum ada template untuk jenis campaign ini.
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Deskripsi
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Deskripsi singkat tentang campaign ini..."
              rows={3}
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus resize-none"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Tanggal Selesai
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <Link
            href={`/dashboard/campaigns/${id}`}
            className="flex-1 py-3 border border-border rounded-xl text-sm font-medium text-foreground text-center hover:bg-muted transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={updateCampaign.isPending || !form.name}
            className="flex-1 py-3 gradient-primary rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
          >
            {updateCampaign.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Simpan Perubahan'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
