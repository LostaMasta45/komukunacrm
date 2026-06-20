'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Phone, Calendar, MessageCircle,
  Clock, Edit2, ShieldBan, Tag, MapPin, X, Loader2
} from 'lucide-react';
import { useContact, useContactTimeline } from '@/lib/hooks/use-contacts';
import { useBlacklistContact } from '@/lib/hooks/use-blacklist';
import { StatusBadge } from '@/components/common/status-badge';
import { TagList } from '@/components/common/tag-badge';
import { formatPhoneDisplay } from '@/lib/utils/phone';
import { generateWALink } from '@/lib/utils/wa-link';
import { BLACKLIST_REASON_LABELS } from '@/types/database';
import type { BlacklistReason } from '@/types/database';
import { toast } from 'sonner';

export default function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: contact, isLoading } = useContact(id);
  const { data: timeline } = useContactTimeline(id);
  const blacklistMutation = useBlacklistContact();
  const [showBlacklistModal, setShowBlacklistModal] = useState(false);
  const [blacklistReason, setBlacklistReason] = useState<BlacklistReason>('menolak_promo');
  const [blacklistNotes, setBlacklistNotes] = useState('');

  const handleBlacklist = async () => {
    try {
      await blacklistMutation.mutateAsync({
        contactId: id,
        reason: blacklistReason,
        notes: blacklistNotes || undefined,
      });
      toast.success(`${contact?.full_name} di-blacklist`);
      setShowBlacklistModal(false);
    } catch (error) {
      toast.error('Gagal blacklist customer', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  };

  if (isLoading) {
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/contacts" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Detail Kontak</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="md:col-span-1 space-y-4">
          <div className="glass-card rounded-2xl p-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-purple-500/20 mb-4">
              {contact.full_name.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-lg font-bold text-foreground">{contact.full_name}</h2>
            <p className="text-sm text-muted-foreground font-mono mt-1">
              {formatPhoneDisplay(contact.phone)}
            </p>
            <div className="mt-3">
              <StatusBadge status={contact.status} size="md" />
            </div>

            {/* Tags */}
            {contact.tags && contact.tags.length > 0 && (
              <div className="mt-4 flex justify-center">
                <TagList tags={contact.tags} maxDisplay={5} size="md" />
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 space-y-2">
              <a
                href={generateWALink(contact.phone, `Halo Kak ${contact.full_name}!`)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-medium hover:bg-emerald-600 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              <Link
                href={`/dashboard/contacts/${contact.id}/edit`}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </Link>
              {contact.status !== 'blacklist' && (
                <button
                  onClick={() => setShowBlacklistModal(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 border border-red-500/20 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/5 transition-colors"
                >
                  <ShieldBan className="w-4 h-4" />
                  Blacklist
                </button>
              )}
            </div>
          </div>

          {/* Info card */}
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Nomor:</span>
              <span className="text-foreground font-mono text-xs ml-auto">{contact.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Cabang:</span>
              <span className="text-foreground ml-auto">{contact.branch?.name || '-'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Terdaftar:</span>
              <span className="text-foreground ml-auto text-xs">
                {new Date(contact.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Last Contact:</span>
              <span className="text-foreground ml-auto text-xs">
                {contact.last_contacted
                  ? new Date(contact.last_contacted).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })
                  : 'Belum pernah'}
              </span>
            </div>
            {contact.last_response && (
              <div className="flex items-center gap-3 text-sm">
                <MessageCircle className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Response:</span>
                <span className="text-foreground ml-auto text-xs">{contact.last_response}</span>
              </div>
            )}
          </div>

          {/* Notes */}
          {contact.notes && (
            <div className="glass-card rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Notes
              </h3>
              <p className="text-sm text-muted-foreground">{contact.notes}</p>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="md:col-span-2">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-foreground mb-5 flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-500" />
              Timeline Aktivitas
            </h3>

            {timeline && timeline.length > 0 ? (
              <div className="relative">
                <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
                <div className="space-y-6">
                  {timeline.map((item, index) => (
                    <div key={item.id || index} className="relative flex gap-4 ml-1">
                      <div className="w-7 h-7 rounded-full bg-purple-500/10 border-2 border-purple-500/30 flex items-center justify-center shrink-0 z-10">
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                      </div>
                      <div className="flex-1 pb-1">
                        <p className="text-sm font-medium text-foreground">{item.action}</p>
                        {item.campaign && (
                          <p className="text-xs text-muted-foreground">
                            Campaign: {(item.campaign as { name: string }).name}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-xs text-muted-foreground mt-0.5">{item.notes}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-[11px] text-muted-foreground">
                            {new Date(item.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric', month: 'long', year: 'numeric',
                            })}
                          </p>
                          {item.admin && (
                            <p className="text-[11px] text-purple-400">
                              oleh {(item.admin as { full_name: string }).full_name}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">Belum ada aktivitas</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Blacklist Modal */}
      {showBlacklistModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm mx-4 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Blacklist Customer</h3>
              <button onClick={() => setShowBlacklistModal(false)} className="p-1 rounded-lg hover:bg-muted">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              <strong>{contact.full_name}</strong> tidak akan muncul di campaign selanjutnya.
            </p>

            <div className="space-y-3 mb-4">
              <label className="block text-sm font-medium text-foreground">Alasan:</label>
              <div className="space-y-2">
                {(Object.entries(BLACKLIST_REASON_LABELS) as [BlacklistReason, string][]).map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => setBlacklistReason(value)}
                    className={`w-full py-2.5 px-4 text-left text-sm font-medium rounded-xl border transition-all ${
                      blacklistReason === value
                        ? 'border-red-500/30 bg-red-500/5 text-red-500'
                        : 'border-border hover:bg-muted'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-1.5">Catatan (opsional):</label>
              <textarea
                value={blacklistNotes}
                onChange={(e) => setBlacklistNotes(e.target.value)}
                placeholder="Catatan tambahan..."
                rows={2}
                className="w-full px-3 py-2 bg-muted/50 border border-border rounded-xl text-sm input-focus resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowBlacklistModal(false)}
                className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleBlacklist}
                disabled={blacklistMutation.isPending}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {blacklistMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <ShieldBan className="w-4 h-4" />
                    Blacklist
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
