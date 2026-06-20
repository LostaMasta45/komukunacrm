'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Upload, FileText, FileSpreadsheet, AlertCircle,
  CheckCircle2, XCircle, ArrowLeft, Loader2
} from 'lucide-react';
import { parseCSV, generateCSVTemplate } from '@/lib/utils/csv-parser';
import { parseVCF } from '@/lib/utils/vcf-parser';
import { useImportContacts } from '@/lib/hooks/use-contacts';
import { useAuth } from '@/lib/hooks/use-auth';
import { toast } from 'sonner';
import Link from 'next/link';
import type { ParseResult } from '@/lib/utils/csv-parser';

export default function ImportContactsPage() {
  const router = useRouter();
  const { branch } = useAuth();
  const importMutation = useImportContacts();

  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [duplicateAction, setDuplicateAction] = useState<'skip' | 'update' | 'replace'>('skip');
  const [isImporting, setIsImporting] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    try {
      let result: ParseResult;

      if (file.name.endsWith('.csv')) {
        result = await parseCSV(file);
      } else if (file.name.endsWith('.vcf') || file.name.endsWith('.vcard')) {
        result = await parseVCF(file);
      } else {
        toast.error('Format tidak didukung', { description: 'Gunakan file CSV, VCF, atau vCard' });
        return;
      }

      setParseResult(result);
      toast.success(`${result.totalRows} kontak ditemukan`, {
        description: `${result.validCount} valid, ${result.invalidCount} invalid, ${result.duplicateCount} duplikat`,
      });
    } catch (error) {
      toast.error('Gagal membaca file', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleImport = async () => {
    if (!parseResult || !branch) return;

    setIsImporting(true);
    try {
      const validContacts = parseResult.contacts
        .filter((c) => c.isValid)
        .map((c) => ({
          full_name: c.name,
          phone: c.normalizedPhone,
        }));

      const result = await importMutation.mutateAsync({
        contacts: validContacts,
        branchId: branch.id,
        duplicateAction,
      });

      toast.success('Import berhasil!', {
        description: `${result.imported} ditambahkan, ${result.updated} diupdate, ${result.skipped} dilewati`,
      });

      router.push('/dashboard/contacts');
    } catch (error) {
      toast.error('Gagal import', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const downloadTemplate = () => {
    const csv = generateCSVTemplate();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'template_import_kontak.csv';
    link.click();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/contacts" className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Import Kontak</h1>
          <p className="text-sm text-muted-foreground">Upload file CSV atau VCF</p>
        </div>
      </div>

      {/* Upload zone */}
      <div
        className={`glass-card rounded-2xl p-8 border-2 border-dashed text-center transition-all ${
          dragActive
            ? 'border-purple-500 bg-purple-500/5'
            : 'border-border hover:border-purple-500/50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <Upload className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
        <p className="text-foreground font-medium mb-1">Drag & drop file di sini</p>
        <p className="text-xs text-muted-foreground mb-4">atau klik untuk memilih file</p>
        <div className="flex items-center justify-center gap-3">
          <label className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 cursor-pointer hover:opacity-90 transition-opacity">
            <FileSpreadsheet className="w-4 h-4" />
            Pilih File
            <input
              type="file"
              accept=".csv,.vcf,.vcard"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              className="hidden"
            />
          </label>
          <button
            onClick={downloadTemplate}
            className="flex items-center gap-2 px-4 py-2.5 border border-border rounded-xl text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <FileText className="w-4 h-4" />
            Template CSV
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground mt-3">
          Format: CSV (Nama,NomorWA) atau VCF (.vcf, .vcard)
        </p>
      </div>

      {/* Preview */}
      {parseResult && (
        <div className="space-y-4 animate-slide-up">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="glass-card rounded-xl p-4 text-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{parseResult.validCount}</p>
              <p className="text-[11px] text-muted-foreground">Valid</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <XCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{parseResult.invalidCount}</p>
              <p className="text-[11px] text-muted-foreground">Invalid</p>
            </div>
            <div className="glass-card rounded-xl p-4 text-center">
              <AlertCircle className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{parseResult.duplicateCount}</p>
              <p className="text-[11px] text-muted-foreground">Duplikat</p>
            </div>
          </div>

          {/* Duplicate action */}
          {parseResult.duplicateCount > 0 && (
            <div className="glass-card rounded-xl p-4">
              <p className="text-sm font-medium text-foreground mb-3">Aksi untuk duplikat:</p>
              <div className="flex gap-2">
                {(['skip', 'update', 'replace'] as const).map((action) => (
                  <button
                    key={action}
                    onClick={() => setDuplicateAction(action)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      duplicateAction === action
                        ? 'gradient-primary text-white shadow-md'
                        : 'bg-muted text-foreground hover:bg-muted/80'
                    }`}
                  >
                    {action === 'skip' ? 'Lewati' : action === 'update' ? 'Update' : 'Timpa'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Preview table */}
          <div className="glass-card rounded-xl overflow-hidden">
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground">Nama</th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground">Nomor</th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {parseResult.contacts.slice(0, 50).map((contact, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="py-2 px-3 text-foreground">{contact.name || '-'}</td>
                      <td className="py-2 px-3 text-foreground font-mono text-xs">{contact.normalizedPhone}</td>
                      <td className="py-2 px-3 text-center">
                        {contact.isValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 inline" />
                        ) : (
                          <span className="text-xs text-red-500">{contact.error}</span>
                        )}
                        {contact.isDuplicate && (
                          <span className="ml-1 text-xs text-amber-500">Duplikat</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Import button */}
          <button
            onClick={handleImport}
            disabled={isImporting || parseResult.validCount === 0}
            className="w-full py-3 gradient-primary rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
          >
            {isImporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Import {parseResult.validCount} Kontak
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
