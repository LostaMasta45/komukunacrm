// ============================================
// CSV Parser Utility
// Parses CSV files for contact import
// ============================================

import Papa from 'papaparse';
import { normalizePhoneNumber, isValidPhoneNumber } from './phone';

export interface ParsedContact {
  name: string;
  phone: string;
  normalizedPhone: string;
  isValid: boolean;
  isDuplicate?: boolean;
  error?: string;
}

export interface ParseResult {
  contacts: ParsedContact[];
  totalRows: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  errors: string[];
}

/**
 * Parse CSV file content
 * Expected format: Nama,NomorWA
 */
export function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        const contacts: ParsedContact[] = [];
        const errors: string[] = [];
        const phoneSet = new Set<string>();
        let duplicateCount = 0;

        for (let i = 0; i < results.data.length; i++) {
          const row = results.data[i] as string[];
          
          if (!row || row.length === 0) continue;

          // Cek apakah baris pertama adalah header
          if (
            i === 0 &&
            (row[0]?.toLowerCase().includes('nama') ||
             row[0]?.toLowerCase().includes('name') ||
             row[1]?.toLowerCase().includes('nomor') ||
             row[1]?.toLowerCase().includes('phone') ||
             row[1]?.toLowerCase().includes('wa'))
          ) {
            continue;
          }

          let rawName = row[0] || '';
          const rawPhone = row[1] || '';

          // Jika kolom A kosong dan kolom B juga kosong
          if (!rawName.trim() && !rawPhone.trim()) continue;

          // Jika kolom A kosong tapi ada nomor WA, beri nama default
          if (!rawName.trim() && rawPhone.trim()) {
            rawName = 'Customer';
          }

          const name = rawName.trim();
          const normalizedPhone = normalizePhoneNumber(rawPhone);
          const isValid = isValidPhoneNumber(rawPhone);
          const isDuplicate = phoneSet.has(normalizedPhone);

          if (!name) {
            errors.push(`Baris ${i + 1}: Nama kosong`);
          }
          if (!isValid) {
            errors.push(`Baris ${i + 1}: Nomor "${rawPhone}" tidak valid`);
          }
          if (isDuplicate) {
            duplicateCount++;
          }

          phoneSet.add(normalizedPhone);
          contacts.push({
            name,
            phone: rawPhone.trim(),
            normalizedPhone,
            isValid: isValid && !!name,
            isDuplicate,
            error: !name ? 'Nama kosong' : !isValid ? 'Nomor tidak valid' : undefined,
          });
        }

        resolve({
          contacts,
          totalRows: results.data.length,
          validCount: contacts.filter((c) => c.isValid && !c.isDuplicate).length,
          invalidCount: contacts.filter((c) => !c.isValid).length,
          duplicateCount,
          errors,
        });
      },
      error: (error) => {
        reject(new Error(`Gagal membaca CSV: ${error.message}`));
      },
    });
  });
}

/**
 * Generate CSV template for download
 */
export function generateCSVTemplate(): string {
  return 'Nama,NomorWA\nSiti,628123456789\nBudi,628987654321';
}

/**
 * Export contacts to CSV
 */
export function exportToCSV(
  contacts: Array<{ full_name: string; phone: string; status: string }>,
  filename: string = 'contacts.csv'
): void {
  const csv = Papa.unparse(
    contacts.map((c) => ({
      Nama: c.full_name,
      NomorWA: c.phone,
      Status: c.status,
    }))
  );

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
