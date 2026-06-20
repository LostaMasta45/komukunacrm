'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Blacklist, BlacklistReason } from '@/types/database';
import { logActivity } from '@/lib/utils/activity-logger';

const supabase = createClient();

interface BlacklistFilters {
  branchId?: string;
  reason?: BlacklistReason;
  search?: string;
  page?: number;
  pageSize?: number;
}

export function useBlacklist(filters: BlacklistFilters = {}) {
  const { page = 1, pageSize = 20, branchId, reason, search } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery({
    queryKey: ['blacklist', filters],
    queryFn: async () => {
      let query = supabase
        .from('blacklists')
        .select('*, contact:contacts(*, branch:branches(*)), blacklister:users(full_name)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (reason) query = query.eq('reason', reason);

      if (branchId) {
        query = query.eq('contact.branch_id', branchId);
      }

      if (search) {
        // We need a different approach for searching through joined tables
        // Fetch all and filter client-side for search
      }

      const { data, error, count } = await query;
      if (error) throw error;

      let filtered = data || [];
      if (search) {
        const term = search.toLowerCase();
        filtered = filtered.filter(
          (b) =>
            b.contact?.full_name?.toLowerCase().includes(term) ||
            b.contact?.phone?.includes(term)
        );
      }

      if (branchId) {
        filtered = filtered.filter((b) => b.contact?.branch_id === branchId);
      }

      return { blacklists: filtered as Blacklist[], total: count || 0 };
    },
  });
}

export function useBlacklistContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      contactId,
      reason,
      notes,
    }: {
      contactId: string;
      reason: BlacklistReason;
      notes?: string;
    }) => {
      // Create blacklist entry
      const { data, error } = await supabase
        .from('blacklists')
        .insert({
          contact_id: contactId,
          reason,
          notes: notes || null,
        })
        .select()
        .single();

      if (error) throw error;

      // Update contact status
      await supabase
        .from('contacts')
        .update({ status: 'blacklist' })
        .eq('id', contactId);

      await logActivity({
        action: 'blacklist_customer',
        module: 'blacklist',
        contactId,
        metadata: { reason, notes },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blacklist'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });
}

export function useUnblacklistContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contactId: string) => {
      // Remove blacklist entry
      const { error } = await supabase
        .from('blacklists')
        .delete()
        .eq('contact_id', contactId);

      if (error) throw error;

      // Update contact status back to pending
      await supabase
        .from('contacts')
        .update({ status: 'pending' })
        .eq('id', contactId);

      await logActivity({
        action: 'unblacklist_customer',
        module: 'blacklist',
        contactId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blacklist'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });
}
