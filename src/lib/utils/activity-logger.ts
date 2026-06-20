// ============================================
// Activity Logger
// Logs all admin actions to activity_logs table
// ============================================

import { createClient } from '@/lib/supabase/client';

export type LogModule =
  | 'auth'
  | 'contacts'
  | 'campaigns'
  | 'batches'
  | 'templates'
  | 'blacklist'
  | 'settings'
  | 'import'
  | 'export';

export type LogAction =
  | 'login'
  | 'logout'
  | 'import_contacts'
  | 'export_contacts'
  | 'create_contact'
  | 'edit_contact'
  | 'delete_contact'
  | 'create_campaign'
  | 'edit_campaign'
  | 'delete_campaign'
  | 'generate_batch'
  | 'copy_link'
  | 'complete_followup'
  | 'skip_contact'
  | 'blacklist_customer'
  | 'unblacklist_customer'
  | 'create_template'
  | 'edit_template'
  | 'delete_template'
  | 'add_admin'
  | 'edit_admin'
  | 'delete_admin';

interface LogEntry {
  action: LogAction;
  module: LogModule;
  contactId?: string;
  campaignId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Log an activity to the activity_logs table
 */
export async function logActivity(entry: LogEntry): Promise<void> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    await supabase.from('activity_logs').insert({
      user_id: user.id,
      action: entry.action,
      module: entry.module,
      contact_id: entry.contactId || null,
      campaign_id: entry.campaignId || null,
      metadata: entry.metadata || {},
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}

export const LOG_ACTION_LABELS: Record<LogAction, string> = {
  login: 'Login',
  logout: 'Logout',
  import_contacts: 'Import Kontak',
  export_contacts: 'Export Kontak',
  create_contact: 'Tambah Kontak',
  edit_contact: 'Edit Kontak',
  delete_contact: 'Hapus Kontak',
  create_campaign: 'Buat Campaign',
  edit_campaign: 'Edit Campaign',
  delete_campaign: 'Hapus Campaign',
  generate_batch: 'Generate Batch',
  copy_link: 'Salin Link WA',
  complete_followup: 'Selesai Follow Up',
  skip_contact: 'Skip Kontak',
  blacklist_customer: 'Blacklist Customer',
  unblacklist_customer: 'Unblacklist Customer',
  create_template: 'Buat Template',
  edit_template: 'Edit Template',
  delete_template: 'Hapus Template',
  add_admin: 'Tambah Admin',
  edit_admin: 'Edit Admin',
  delete_admin: 'Hapus Admin',
};
