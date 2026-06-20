'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Plus, X } from 'lucide-react';
import { useCreateContact } from '@/lib/hooks/use-contacts';
import { useAuth } from '@/lib/hooks/use-auth';
import { useTags } from '@/lib/hooks/use-admin';
import { normalizePhoneNumber, isValidPhoneNumber } from '@/lib/utils/phone';
import { TagBadge } from '@/components/common/tag-badge';
import type { Tag } from '@/types/database';
import { toast } from 'sonner';

export default function NewContactPage() {
  const router = useRouter();
  const { branch } = useAuth();
  const createContact = useCreateContact();
  const { data: allTags } = useTags(branch?.id);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    notes: '',
  });
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;

    try {
      const normalizedPhone = normalizePhoneNumber(form.phone);
      if (!isValidPhoneNumber(form.phone)) {
        toast.error('Nomor WA tidak valid');
        return;
      }

      await createContact.mutateAsync({
        full_name: form.full_name,
        phone: normalizedPhone,
        branch_id: branch.id,
        notes: form.notes || null,
        status: 'pending',
      });

      toast.success('Kontak berhasil ditambahkan!');
      router.push('/dashboard/contacts');
    } catch (error) {
      toast.error('Gagal menambahkan kontak', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  };

  const toggleTag = (tag: Tag) => {
    setSelectedTags((prev) =>
      prev.find((t) => t.id === tag.id)
        ? prev.filter((t) => t.id !== tag.id)
        : [...prev, tag]
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/contacts" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tambah Kontak</h1>
          <p className="text-sm text-muted-foreground">Tambah kontak pelanggan baru</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-card rounded-2xl p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Nama Lengkap *
            </label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Contoh: Siti Rahmawati"
              required
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Nomor WhatsApp *
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Contoh: 08123456789 atau 628123456789"
              required
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus font-mono"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Nomor akan otomatis diformat ke 62xxx
            </p>
          </div>

          {/* Tags */}
          {allTags && allTags.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Tags
              </label>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => {
                  const isSelected = selectedTags.find((t) => t.id === tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                        isSelected
                          ? 'ring-2 ring-offset-1 ring-purple-500/50'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: `${tag.color}15`,
                        color: tag.color,
                        borderColor: `${tag.color}30`,
                      }}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
              {selectedTags.length > 0 && (
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-muted-foreground">Dipilih:</span>
                  {selectedTags.map((tag) => (
                    <TagBadge key={tag.id} tag={tag} onRemove={() => toggleTag(tag)} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Catatan
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Catatan tambahan tentang customer ini..."
              rows={3}
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus resize-none"
            />
          </div>
        </div>

        {/* Cabang info */}
        {branch && (
          <div className="glass-card rounded-xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold">
              {branch.code}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{branch.name}</p>
              <p className="text-[11px] text-muted-foreground">Kontak akan ditambahkan ke cabang ini</p>
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3">
          <Link
            href="/dashboard/contacts"
            className="flex-1 py-3 border border-border rounded-xl text-sm font-medium text-foreground text-center hover:bg-muted transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={createContact.isPending || !form.full_name || !form.phone}
            className="flex-1 py-3 gradient-primary rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
          >
            {createContact.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Tambah Kontak
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
