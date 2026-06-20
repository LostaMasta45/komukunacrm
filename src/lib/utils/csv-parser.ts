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
      header: true,
      skipEmptyLines: true,
      transformHeader: (header: string) => header.trim().toLowerCase(),
      complete: (results) => {
        const contacts: ParsedContact[] = [];
        const errors: string[] = [];
        const phoneSet = new Set<string>();
        let duplicateCount = 0;

        for (let i = 0; i < results.data.length; i++) {
          const row = results.data[i] as Record<string, string>;
          const rawName = row['nama'] || row['name'] || row['nama lengkap'] || '';
          const rawPhone = row['nomorwa'] || row['phone'] || row['nomor'] || row['wa'] || row['telepon'] || '';

          if (!rawName && !rawPhone) continue;

          const name = rawName.trim();
          const normalizedPhone = normalizePhoneNumber(rawPhone);
          const isValid = isValidPhoneNumber(rawPhone);
          const isDuplicate = phoneSet.has(normalizedPhone);

          if (!name) {
            errors.push(`Baris ${i + 2}: Nama kosong`);
          }
          if (!isValid) {
            errors.push(`Baris ${i + 2}: Nomor "${rawPhone}" tidak valid`);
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
