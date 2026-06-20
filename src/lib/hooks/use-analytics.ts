'use client';

import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { DashboardStats, TodayStats, MonthlyStats, AdminPerformance } from '@/types/database';

const supabase = createClient();

export function useDashboardStats(branchId?: string) {
  return useQuery({
    queryKey: ['dashboard-stats', branchId],
    queryFn: async (): Promise<DashboardStats> => {
      let contactQuery = supabase.from('contacts').select('id', { count: 'exact', head: true });
      let campaignQuery = supabase.from('campaigns').select('id', { count: 'exact', head: true });
      let batchQuery = supabase.from('campaign_batches').select('id', { count: 'exact', head: true });
      let followUpQuery = supabase.from('batch_contacts').select('id', { count: 'exact', head: true }).eq('status', 'completed');
      let blacklistQuery = supabase.from('blacklists').select('id', { count: 'exact', head: true });

      if (branchId) {
        contactQuery = contactQuery.eq('branch_id', branchId);
        campaignQuery = campaignQuery.eq('branch_id', branchId);
      }

      const [contacts, campaigns, batches, followUps, blacklists] = await Promise.all([
        contactQuery, campaignQuery, batchQuery, followUpQuery, blacklistQuery,
      ]);

      return {
        totalContacts: contacts.count || 0,
        totalCampaigns: campaigns.count || 0,
        totalBatches: batches.count || 0,
        totalFollowUps: followUps.count || 0,
        totalBlacklist: blacklists.count || 0,
      };
    },
  });
}

export function useTodayStats(branchId?: string) {
  return useQuery({
    queryKey: ['today-stats', branchId],
    queryFn: async (): Promise<TodayStats> => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();

      let followUpQuery = supabase
        .from('batch_contacts')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')
        .gte('completed_at', todayISO);

      let campaignQuery = supabase
        .from('campaigns')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', todayISO);

      let newContactQuery = supabase
        .from('contacts')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', todayISO);

      let completedQuery = supabase
        .from('contacts')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')
        .gte('updated_at', todayISO);

      if (branchId) {
        newContactQuery = newContactQuery.eq('branch_id', branchId);
        completedQuery = completedQuery.eq('branch_id', branchId);
        campaignQuery = campaignQuery.eq('branch_id', branchId);
      }

      const [followUps, campaigns, newContacts, completed] = await Promise.all([
        followUpQuery, campaignQuery, newContactQuery, completedQuery,
      ]);

      return {
        followUpsToday: followUps.count || 0,
        campaignsToday: campaigns.count || 0,
        newContactsToday: newContacts.count || 0,
        completedToday: completed.count || 0,
      };
    },
  });
}

export function useMonthlyStats(branchId?: string) {
  return useQuery({
    queryKey: ['monthly-stats', branchId],
    queryFn: async (): Promise<MonthlyStats> => {
      const firstDay = new Date();
      firstDay.setDate(1);
      firstDay.setHours(0, 0, 0, 0);
      const firstDayISO = firstDay.toISOString();

      let contactedQuery = supabase
        .from('batch_contacts')
        .select('id', { count: 'exact', head: true })
        .in('status', ['completed', 'processing'])
        .gte('created_at', firstDayISO);

      let campaignQuery = supabase
        .from('campaigns')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', firstDayISO);

      let bookingQuery = supabase
        .from('batch_contacts')
        .select('id', { count: 'exact', head: true })
        .eq('response', 'sudah_booking')
        .gte('completed_at', firstDayISO);

      if (branchId) {
        campaignQuery = campaignQuery.eq('branch_id', branchId);
      }

      const [contacted, campaigns, bookings] = await Promise.all([
        contactedQuery, campaignQuery, bookingQuery,
      ]);

      const totalContacted = contacted.count || 0;
      const totalBookings = bookings.count || 0;
      const conversionRate = totalContacted > 0
        ? Math.round((totalBookings / totalContacted) * 100)
        : 0;

      return {
        totalContacted,
        totalCampaigns: campaigns.count || 0,
        totalBookings,
        conversionRate,
      };
    },
  });
}

export function useAdminLeaderboard(branchId?: string) {
  return useQuery({
    queryKey: ['admin-leaderboard', branchId],
    queryFn: async (): Promise<AdminPerformance[]> => {
      let usersQuery = supabase.from('users').select('id, full_name').eq('is_active', true);
      if (branchId) usersQuery = usersQuery.eq('branch_id', branchId);

      const { data: users } = await usersQuery;
      if (!users || users.length === 0) return [];

      const performances: AdminPerformance[] = [];

      for (const user of users) {
        const [followUps, completed, skipped, blacklisted, bookings] = await Promise.all([
          supabase.from('activity_logs').select('id', { count: 'exact', head: true })
            .eq('user_id', user.id).in('action', ['complete_followup', 'copy_link']),
          supabase.from('activity_logs').select('id', { count: 'exact', head: true })
            .eq('user_id', user.id).eq('action', 'complete_followup'),
          supabase.from('activity_logs').select('id', { count: 'exact', head: true })
            .eq('user_id', user.id).eq('action', 'skip_contact'),
          supabase.from('activity_logs').select('id', { count: 'exact', head: true })
            .eq('user_id', user.id).eq('action', 'blacklist_customer'),
          supabase.from('batch_contacts').select('id', { count: 'exact', head: true })
            .eq('response', 'sudah_booking'),
        ]);

        const totalFollowUp = followUps.count || 0;
        const totalCompleted = completed.count || 0;
        const totalBooking = bookings.count || 0;

        performances.push({
          userId: user.id,
          fullName: user.full_name,
          totalFollowUp,
          totalCompleted,
          totalSkip: skipped.count || 0,
          totalBlacklist: blacklisted.count || 0,
          totalBooking,
          conversionRate: totalFollowUp > 0
            ? Math.round((totalBooking / totalFollowUp) * 100)
            : 0,
        });
      }

      return performances.sort((a, b) => b.totalFollowUp - a.totalFollowUp);
    },
  });
}
