// ============================================
// Database TypeScript Types
// Maps to Supabase PostgreSQL schema
// ============================================

// ---- Enums ----

export type UserRole = 'super_admin' | 'admin';

export type ContactStatus = 'pending' | 'processing' | 'completed' | 'skip' | 'blacklist';

export type CampaignType =
  | 'promo_self_photo'
  | 'promo_graduation'
  | 'promo_family'
  | 'promo_couple'
  | 'promo_birthday'
  | 'promo_member'
  | 'promo_musiman'
  | 'custom';

export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled';

export type BatchStatus = 'pending' | 'in_progress' | 'completed';

export type BatchContactStatus = 'pending' | 'processing' | 'completed' | 'skip';

export type ContactResponse =
  | 'tertarik'
  | 'sudah_booking'
  | 'belum_respon'
  | 'nomor_tidak_aktif'
  | 'hubungi_lagi_nanti'
  | 'menolak_promo'
  | 'salah_nomor';

export type BlacklistReason =
  | 'menolak_promo'
  | 'salah_nomor'
  | 'tidak_aktif'
  | 'request_stop';

export type NotificationType = 'reminder' | 'alert' | 'info' | 'success';

// ---- Table Types ----

export interface Branch {
  id: string;
  name: string;
  code: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  branch_id: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  branch?: Branch;
}

export interface Contact {
  id: string;
  full_name: string;
  phone: string;
  branch_id: string;
  status: ContactStatus;
  last_contacted: string | null;
  last_response: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  branch?: Branch;
  tags?: Tag[];
  creator?: User;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  branch_id: string | null;
  created_at: string;
}

export interface ContactTag {
  id: string;
  contact_id: string;
  tag_id: string;
  created_at: string;
  // Joined
  tag?: Tag;
}

export interface Campaign {
  id: string;
  name: string;
  description: string | null;
  type: CampaignType;
  branch_id: string;
  start_date: string | null;
  end_date: string | null;
  status: CampaignStatus;
  target_count: number;
  completed_count: number;
  template_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  branch?: Branch;
  creator?: User;
  batches?: CampaignBatch[];
  template?: Template;
}

export interface CampaignBatch {
  id: string;
  campaign_id: string;
  batch_number: number;
  size: number;
  status: BatchStatus;
  created_at: string;
  completed_at: string | null;
  // Joined
  campaign?: Campaign;
  contacts?: BatchContact[];
}

export interface BatchContact {
  id: string;
  batch_id: string;
  contact_id: string;
  status: BatchContactStatus;
  response: ContactResponse | null;
  message_text: string | null;
  wa_link: string | null;
  copied_at: string | null;
  completed_at: string | null;
  created_at: string;
  // Joined
  contact?: Contact;
  batch?: CampaignBatch;
}

export interface ContactInteraction {
  id: string;
  contact_id: string;
  campaign_id: string | null;
  batch_id: string | null;
  action: string;
  response: string | null;
  admin_id: string | null;
  notes: string | null;
  created_at: string;
  // Joined
  contact?: Contact;
  campaign?: Campaign;
  admin?: User;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  module: string;
  contact_id: string | null;
  campaign_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  // Joined
  user?: User;
  contact?: Contact;
  campaign?: Campaign;
}

export interface Template {
  id: string;
  name: string;
  content: string;
  type: CampaignType;
  branch_id: string | null;
  created_by: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  creator?: User;
}

export interface Blacklist {
  id: string;
  contact_id: string;
  reason: BlacklistReason;
  notes: string | null;
  blacklisted_by: string | null;
  created_at: string;
  // Joined
  contact?: Contact;
  blacklister?: User;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
}

// ---- UI Helper Types ----

export interface DashboardStats {
  totalContacts: number;
  totalCampaigns: number;
  totalBatches: number;
  totalFollowUps: number;
  totalBlacklist: number;
}

export interface TodayStats {
  followUpsToday: number;
  campaignsToday: number;
  newContactsToday: number;
  completedToday: number;
}

export interface MonthlyStats {
  totalContacted: number;
  totalCampaigns: number;
  totalBookings: number;
  conversionRate: number;
}

export interface AdminPerformance {
  userId: string;
  fullName: string;
  totalFollowUp: number;
  totalCompleted: number;
  totalSkip: number;
  totalBlacklist: number;
  totalBooking: number;
  conversionRate: number;
}

// ---- Campaign Filter ----

export interface CampaignFilter {
  branchId?: string;
  tags?: string[];
  status?: ContactStatus;
  lastContactBefore?: string;
  neverContacted?: boolean;
  isVIP?: boolean;
  isMember?: boolean;
}

// ---- Label Mappings ----

export const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  promo_self_photo: 'Promo Self Photo',
  promo_graduation: 'Promo Graduation',
  promo_family: 'Promo Family',
  promo_couple: 'Promo Couple',
  promo_birthday: 'Promo Birthday',
  promo_member: 'Promo Member',
  promo_musiman: 'Promo Musiman',
  custom: 'Custom',
};

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  completed: 'Completed',
  skip: 'Skip',
  blacklist: 'Blacklist',
};

export const RESPONSE_LABELS: Record<ContactResponse, string> = {
  tertarik: 'Tertarik',
  sudah_booking: 'Sudah Booking',
  belum_respon: 'Belum Respon',
  nomor_tidak_aktif: 'Nomor Tidak Aktif',
  hubungi_lagi_nanti: 'Hubungi Lagi Nanti',
  menolak_promo: 'Menolak Promo',
  salah_nomor: 'Salah Nomor',
};

export const BLACKLIST_REASON_LABELS: Record<BlacklistReason, string> = {
  menolak_promo: 'Menolak Promo',
  salah_nomor: 'Salah Nomor',
  tidak_aktif: 'Tidak Aktif',
  request_stop: 'Request Stop',
};
