// ============================================
// VCF (vCard) Parser Utility
// Parses .vcf/.vcard files for contact import
// ============================================

import { normalizePhoneNumber, isValidPhoneNumber } from './phone';
import type { ParsedContact, ParseResult } from './csv-parser';

/**
 * Parse a VCF file and extract contacts
 */
export function parseVCF(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const contacts = extractContactsFromVCF(content);
        
        const phoneSet = new Set<string>();
        let duplicateCount = 0;

        const parsedContacts: ParsedContact[] = contacts.map((contact) => {
          const normalizedPhone = normalizePhoneNumber(contact.phone);
          const isValid = isValidPhoneNumber(contact.phone);
          const isDuplicate = phoneSet.has(normalizedPhone);

          if (isDuplicate) duplicateCount++;
          phoneSet.add(normalizedPhone);

          return {
            name: contact.name,
            phone: contact.phone,
            normalizedPhone,
            isValid: isValid && !!contact.name,
            isDuplicate,
            error: !contact.name ? 'Nama kosong' : !isValid ? 'Nomor tidak valid' : undefined,
          };
        });

        resolve({
          contacts: parsedContacts,
          totalRows: parsedContacts.length,
          validCount: parsedContacts.filter((c) => c.isValid && !c.isDuplicate).length,
          invalidCount: parsedContacts.filter((c) => !c.isValid).length,
          duplicateCount,
          errors: parsedContacts
            .filter((c) => c.error)
            .map((c, i) => `Kontak ${i + 1} (${c.name || 'unnamed'}): ${c.error}`),
        });
      } catch {
        reject(new Error('Gagal membaca file VCF'));
      }
    };

    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsText(file);
  });
}

interface RawContact {
  name: string;
  phone: string;
}

/**
 * Extract contacts from VCF content
 */
function extractContactsFromVCF(content: string): RawContact[] {
  const contacts: RawContact[] = [];
  const vcards = content.split('BEGIN:VCARD');

  for (const vcard of vcards) {
    if (!vcard.trim()) continue;

    let name = '';
    let phone = '';

    const lines = vcard.split(/\r?\n/);

    for (const line of lines) {
      // Extract name from FN (Full Name) field
      if (line.startsWith('FN:') || line.startsWith('FN;')) {
        name = line.replace(/^FN[;:]/, '').replace(/;/g, ' ').trim();
      }
      // Fallback to N (Name) field
      else if (line.startsWith('N:') || line.startsWith('N;')) {
        if (!name) {
          const parts = line.replace(/^N[;:]/, '').split(';');
          name = [parts[1], parts[0]].filter(Boolean).join(' ').trim();
        }
      }
      // Extract phone from TEL field
      else if (line.startsWith('TEL') && !phone) {
        phone = line.replace(/^TEL[^:]*:/, '').replace(/[^0-9+]/g, '').trim();
      }
    }

    if (name || phone) {
      contacts.push({ name: name || 'Unknown', phone });
    }
  }

  return contacts;
}
