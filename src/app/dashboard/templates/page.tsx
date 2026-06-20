'use client';

import { useState } from 'react';
import {
  FileText, Plus, Search, Edit2, Trash2,
  Eye, X, Loader2, Sparkles, Copy, Check
} from 'lucide-react';
import { useTemplates, useCreateTemplate, useUpdateTemplate, useDeleteTemplate } from '@/lib/hooks/use-templates';
import { useAuth } from '@/lib/hooks/use-auth';
import { CAMPAIGN_TYPE_LABELS } from '@/types/database';
import { getSpintaxVariants, countSpintaxCombinations } from '@/lib/utils/spintax';
import type { CampaignType, Template } from '@/types/database';
import { toast } from 'sonner';

export default function TemplatesPage() {
  const { branch, isSuperAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<CampaignType | ''>('');
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);

  const { data: templates, isLoading } = useTemplates({
    branchId: isSuperAdmin ? undefined : branch?.id,
    type: typeFilter || undefined,
    search: search || undefined,
  });

  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const deleteTemplate = useDeleteTemplate();

  const [form, setForm] = useState({
    name: '',
    content: '',
    type: 'custom' as CampaignType,
  });

  const openCreateModal = () => {
    setForm({ name: '', content: '', type: 'custom' });
    setEditingTemplate(null);
    setShowModal(true);
  };

  const openEditModal = (template: Template) => {
    setForm({
      name: template.name,
      content: template.content,
      type: template.type,
    });
    setEditingTemplate(template);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await updateTemplate.mutateAsync({
          id: editingTemplate.id,
          name: form.name,
          content: form.content,
          type: form.type,
        });
        toast.success('Template diperbarui!');
      } else {
        await createTemplate.mutateAsync({
          name: form.name,
          content: form.content,
          type: form.type,
          branch_id: branch?.id || null,
        });
        toast.success('Template dibuat!');
      }
      setShowModal(false);
    } catch (error) {
      toast.error('Gagal menyimpan template', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTemplate.mutateAsync(id);
      toast.success('Template dihapus');
    } catch {
      toast.error('Gagal menghapus template');
    }
  };

  const handleCopyContent = async (content: string) => {
    await navigator.clipboard.writeText(content);
    toast.success('Konten disalin!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Template Pesan</h1>
          <p className="text-sm text-muted-foreground">Kelola template pesan dengan spintax</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Buat Template
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Cari template..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm placeholder:text-muted-foreground/60 input-focus"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as CampaignType | '')}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm appearance-none cursor-pointer input-focus min-w-[160px]"
          >
            <option value="">Semua Jenis</option>
            {Object.entries(CAMPAIGN_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Template Cards */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
              <div className="h-5 bg-muted rounded w-3/4 mb-3" />
              <div className="h-4 bg-muted rounded w-1/2 mb-4" />
              <div className="h-24 bg-muted rounded mb-3" />
              <div className="h-4 bg-muted rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : templates && templates.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {templates.map((template) => (
            <div key={template.id} className="glass-card rounded-2xl p-5 group">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-purple-500/10">
                  <FileText className="w-5 h-5 text-purple-500" />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPreviewContent(template.content)}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleCopyContent(template.content)}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                    title="Salin"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEditModal(template)}
                    className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="p-1.5 rounded-lg hover:bg-muted text-red-500 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-semibold text-foreground mb-1">{template.name}</h3>
              <p className="text-xs text-muted-foreground mb-3">
                {CAMPAIGN_TYPE_LABELS[template.type]}
              </p>

              <div className="bg-muted/50 rounded-xl p-3 mb-3">
                <pre className="text-xs text-foreground whitespace-pre-wrap font-sans line-clamp-4">
                  {template.content}
                </pre>
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{countSpintaxCombinations(template.content)} variasi</span>
                </div>
                <span>
                  {new Date(template.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-12 text-center">
          <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">Belum ada template</p>
          <p className="text-xs text-muted-foreground mt-1">
            Buat template pesan dengan spintax untuk variasi pesan
          </p>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
          <div className="glass-card rounded-2xl p-6 w-full max-w-lg mx-4 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-foreground">
                {editingTemplate ? 'Edit Template' : 'Buat Template Baru'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-muted">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Nama Template *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Template Promo Graduation"
                  required
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Jenis *
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as CampaignType })}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus appearance-none"
                >
                  {Object.entries(CAMPAIGN_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Konten Pesan *
                </label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder={'{Halo|Hai|Selamat siang} Kak {nama} 👋\n\n{Ada promo spesial|Info menarik} dari Komukuna Studio! 📸\n\n{Yuk cek|Langsung hubungi kami}! ✨'}
                  required
                  rows={6}
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus resize-none font-mono"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Gunakan {'{'} opsi1|opsi2|opsi3 {'}'} untuk variasi pesan. {'{'} nama {'}'} akan diganti nama customer.
                </p>
              </div>

              {/* Spintax Preview */}
              {form.content && (
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                    Preview Variasi ({countSpintaxCombinations(form.content)} kemungkinan)
                  </label>
                  <div className="space-y-2">
                    {getSpintaxVariants(form.content, 3).map((variant, i) => (
                      <div key={i} className="bg-muted/50 rounded-lg p-3">
                        <pre className="text-xs text-foreground whitespace-pre-wrap font-sans">{variant}</pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createTemplate.isPending || updateTemplate.isPending}
                  className="flex-1 py-2.5 gradient-primary rounded-xl text-white font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {(createTemplate.isPending || updateTemplate.isPending) ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    editingTemplate ? 'Simpan Perubahan' : 'Buat Template'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewContent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
          <div className="glass-card rounded-2xl p-6 w-full max-w-md mx-4 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                Preview Variasi
              </h3>
              <button onClick={() => setPreviewContent(null)} className="p-1 rounded-lg hover:bg-muted">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              {getSpintaxVariants(previewContent, 5).map((variant, i) => (
                <div key={i} className="bg-muted/50 rounded-xl p-4 relative group">
                  <pre className="text-sm text-foreground whitespace-pre-wrap font-sans">{variant}</pre>
                  <button
                    onClick={() => handleCopyContent(variant)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Copy className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground text-center mt-3">
              {countSpintaxCombinations(previewContent)} total kemungkinan variasi
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
