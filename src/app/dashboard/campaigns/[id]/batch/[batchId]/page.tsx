'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Copy, Check, MessageCircle,
  SkipForward, CheckCircle2, Loader2
} from 'lucide-react';
import { useBatchContacts, useUpdateBatchContact } from '@/lib/hooks/use-campaigns';
import { StatusBadge } from '@/components/common/status-badge';
import { formatPhoneDisplay } from '@/lib/utils/phone';
import { generateWALink, copyToClipboard } from '@/lib/utils/wa-link';
import { generateMessage } from '@/lib/utils/spintax';
import { RESPONSE_LABELS } from '@/types/database';
import type { ContactResponse, BatchContactStatus } from '@/types/database';
import { toast } from 'sonner';

const DEFAULT_TEMPLATE = '{Halo|Hai|Selamat siang} Kak {nama} 👋\n\n{Ada promo spesial|Ada info menarik|Kabar baik} dari Komukuna Studio! 📸\n\n{Yuk cek promo terbaru kami|Langsung hubungi kami untuk info lebih lanjut}! ✨';

export default function BatchFollowUpPage({
  params,
}: {
  params: Promise<{ id: string; batchId: string }>;
}) {
  const { id: campaignId, batchId } = use(params);
  const { data: batchContacts, isLoading } = useBatchContacts(batchId);
  const updateBatchContact = useUpdateBatchContact();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showResponseModal, setShowResponseModal] = useState<string | null>(null);

  const handleCopyLink = async (bcId: string, contactName: string, phone: string) => {
    const message = generateMessage(DEFAULT_TEMPLATE, { nama: contactName });
    const link = generateWALink(phone, message);
    const success = await copyToClipboard(link);

    if (success) {
      setCopiedId(bcId);
      setTimeout(() => setCopiedId(null), 2000);

      await updateBatchContact.mutateAsync({
        id: bcId,
        status: 'processing',
        message_text: message,
        wa_link: link,
        copied_at: new Date().toISOString(),
      });

      toast.success('Link disalin!', { description: `WA link untuk ${contactName}` });
    }
  };

  const handleComplete = async (bcId: string, response: ContactResponse) => {
    try {
      await updateBatchContact.mutateAsync({
        id: bcId,
        status: 'completed',
        response,
        completed_at: new Date().toISOString(),
      });
      setShowResponseModal(null);
      toast.success('Follow-up selesai!');
    } catch {
      toast.error('Gagal update status');
    }
  };

  const handleSkip = async (bcId: string) => {
    await updateBatchContact.mutateAsync({
      id: bcId,
      status: 'skip' as BatchContactStatus,
    });
    toast.info('Kontak dilewati');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completed = batchContacts?.filter((bc) => bc.status === 'completed').length || 0;
  const total = batchContacts?.length || 0;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/campaigns/${campaignId}`} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Follow-Up Batch</h1>
          <p className="text-sm text-muted-foreground">{completed}/{total} selesai</p>
        </div>
      </div>

      {/* Progress */}
      <div className="glass-card rounded-xl p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Progress Batch</span>
          <span className="font-bold text-foreground">{progress}%</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full gradient-primary rounded-full transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Contact cards */}
      <div className="space-y-3">
        {batchContacts?.map((bc) => {
          const contact = bc.contact;
          if (!contact) return null;

          return (
            <div key={bc.id} className="glass-card rounded-xl p-4 animate-slide-up">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {contact.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{contact.full_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {formatPhoneDisplay(contact.phone)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={bc.status} />

                  {bc.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleCopyLink(bc.id, contact.full_name, contact.phone)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium hover:bg-emerald-600 transition-colors"
                      >
                        {copiedId === bc.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === bc.id ? 'Disalin!' : 'Salin Link'}
                      </button>
                      <button
                        onClick={() => handleSkip(bc.id)}
                        className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                        title="Skip"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {bc.status === 'processing' && (
                    <>
                      <a
                        href={bc.wa_link || generateWALink(contact.phone, bc.message_text || '')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium hover:bg-emerald-600 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Buka WA
                      </a>
                      <button
                        onClick={() => setShowResponseModal(bc.id)}
                        className="flex items-center gap-1.5 px-3 py-2 gradient-primary text-white rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selesai
                      </button>
                    </>
                  )}

                  {bc.status === 'completed' && bc.response && (
                    <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded-lg">
                      {RESPONSE_LABELS[bc.response as ContactResponse] || bc.response}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Response modal */}
      {showResponseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
          <div className="glass-card rounded-2xl p-6 w-full max-w-sm mx-4 animate-scale-in">
            <h3 className="text-lg font-semibold text-foreground mb-2">Hasil Follow-Up</h3>
            <p className="text-sm text-muted-foreground mb-4">Pilih respon customer:</p>
            <div className="space-y-2">
              {Object.entries(RESPONSE_LABELS).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => handleComplete(showResponseModal, value as ContactResponse)}
                  disabled={updateBatchContact.isPending}
                  className="w-full py-2.5 px-4 text-left text-sm font-medium rounded-xl border border-border hover:bg-muted hover:border-purple-500/30 transition-all flex items-center justify-between"
                >
                  {label}
                  {updateBatchContact.isPending && (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowResponseModal(null)}
              className="w-full mt-3 py-2.5 border border-border rounded-xl text-sm text-muted-foreground hover:bg-muted transition-colors"
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
