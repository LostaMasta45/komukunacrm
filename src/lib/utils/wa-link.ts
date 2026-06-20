// ============================================
// WhatsApp Link Generator
// Generates wa.me links with encoded messages
// ============================================

import { formatPhoneForWA } from './phone';

/**
 * Generate a WhatsApp link with pre-filled message
 */
export function generateWALink(phone: string, message: string): string {
  const formattedPhone = formatPhoneForWA(phone);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Open WhatsApp link in new tab
 */
export function openWALink(phone: string, message: string): void {
  const link = generateWALink(phone, message);
  window.open(link, '_blank');
}
