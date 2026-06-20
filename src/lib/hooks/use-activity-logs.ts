'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { ActivityLog } from '@/types/database';

const supabase = createClient();

interface ActivityLogFilters {
  userId?: string;
  action?: string;
  module?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export function useActivityLogs(filters: ActivityLogFilters = {}) {
  const { page = 1, pageSize = 30, userId, action, module: mod, dateFrom, dateTo } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery({
    queryKey: ['activity-logs', filters],
    queryFn: async () => {
      let query = supabase
        .from('activity_logs')
        .select('*, user:users(full_name, email), contact:contacts(full_name), campaign:campaigns(name)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (userId) query = query.eq('user_id', userId);
      if (action) query = query.eq('action', action);
      if (mod) query = query.eq('module', mod);
      if (dateFrom) query = query.gte('created_at', dateFrom);
      if (dateTo) query = query.lte('created_at', dateTo);

      const { data, error, count } = await query;
      if (error) throw error;
      return { logs: (data || []) as ActivityLog[], total: count || 0 };
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, email')
        .order('full_name');

      if (error) throw error;
      return data || [];
    },
  });
}
