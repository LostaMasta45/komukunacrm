'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useContact, useUpdateContact } from '@/lib/hooks/use-contacts';
import { useAuth } from '@/lib/hooks/use-auth';
import { useTags } from '@/lib/hooks/use-admin';
import { TagBadge } from '@/components/common/tag-badge';
import { CONTACT_STATUS_LABELS } from '@/types/database';
import type { Tag, ContactStatus } from '@/types/database';
import { toast } from 'sonner';

export default function EditContactPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { branch } = useAuth();
  const { data: contact, isLoading: contactLoading } = useContact(id);
  const updateContact = useUpdateContact();
  const { data: allTags } = useTags(branch?.id);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    notes: '',
    status: 'pending' as ContactStatus,
  });
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  // Populate form when contact data loads
  useEffect(() => {
    if (contact) {
      setForm({
        full_name: contact.full_name,
        phone: contact.phone,
        notes: contact.notes || '',
        status: contact.status,
      });
      if (contact.tags) {
        setSelectedTags(contact.tags);
      }
    }
  }, [contact]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await updateContact.mutateAsync({
        id,
        full_name: form.full_name,
        notes: form.notes || null,
        status: form.status,
      });

      toast.success('Kontak berhasil diupdate!');
      router.push(`/dashboard/contacts/${id}`);
    } catch (error) {
      toast.error('Gagal mengupdate kontak', {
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

  if (contactLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Kontak tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/contacts/${id}`} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Kontak</h1>
          <p className="text-sm text-muted-foreground">{contact.full_name}</p>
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
              required
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
            />
          </div>

          {/* Phone (read-only) */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="text"
              value={form.phone}
              readOnly
              className="w-full px-4 py-2.5 bg-muted/30 border border-border rounded-xl text-sm font-mono text-muted-foreground cursor-not-allowed"
            />
            <p className="text-[11px] text-muted-foreground mt-1">
              Nomor WA tidak dapat diubah
            </p>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Status
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.entries(CONTACT_STATUS_LABELS) as [ContactStatus, string][]).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, status: value })}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    form.status === value
                      ? 'gradient-primary text-white shadow-md'
                      : 'bg-muted text-foreground hover:bg-muted/80 border border-border'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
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
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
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
              placeholder="Catatan tambahan..."
              rows={3}
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus resize-none"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <Link
            href={`/dashboard/contacts/${id}`}
            className="flex-1 py-3 border border-border rounded-xl text-sm font-medium text-foreground text-center hover:bg-muted transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={updateContact.isPending || !form.full_name}
            className="flex-1 py-3 gradient-primary rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
          >
            {updateContact.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
