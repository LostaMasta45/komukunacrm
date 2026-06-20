'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

export interface ReminderData {
  notContactedCount: number;   // 90+ days
  vipNotContactedCount: number; // 60+ days
  bookingNoFollowUpCount: number; // 180+ days
}

export function useSmartReminders(branchId?: string) {
  return useQuery({
    queryKey: ['smart-reminders', branchId],
    queryFn: async (): Promise<ReminderData> => {
      const now = new Date();

      const days90Ago = new Date(now);
      days90Ago.setDate(days90Ago.getDate() - 90);

      const days60Ago = new Date(now);
      days60Ago.setDate(days60Ago.getDate() - 60);

      const days180Ago = new Date(now);
      days180Ago.setDate(days180Ago.getDate() - 180);

      // Contacts not contacted in 90+ days
      let notContactedQuery = supabase
        .from('contacts')
        .select('id', { count: 'exact', head: true })
        .neq('status', 'blacklist')
        .or(`last_contacted.is.null,last_contacted.lt.${days90Ago.toISOString()}`);

      // VIP contacts not contacted in 60+ days
      let vipQuery = supabase
        .from('contact_tags')
        .select('contact_id, tag:tags!inner(name), contact:contacts!inner(id, status, last_contacted)', { count: 'exact', head: true })
        .eq('tag.name', 'VIP')
        .neq('contact.status', 'blacklist')
        .or(`contact.last_contacted.is.null,contact.last_contacted.lt.${days60Ago.toISOString()}`);

      // Contacts who booked but no follow-up in 180+ days
      let bookingQuery = supabase
        .from('batch_contacts')
        .select('id', { count: 'exact', head: true })
        .eq('response', 'sudah_booking')
        .lt('completed_at', days180Ago.toISOString());

      if (branchId) {
        notContactedQuery = notContactedQuery.eq('branch_id', branchId);
      }

      const [notContacted, vipNotContacted, bookingNoFollowUp] = await Promise.all([
        notContactedQuery,
        vipQuery,
        bookingQuery,
      ]);

      return {
        notContactedCount: notContacted.count || 0,
        vipNotContactedCount: vipNotContacted.count || 0,
        bookingNoFollowUpCount: bookingNoFollowUp.count || 0,
      };
    },
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
}
