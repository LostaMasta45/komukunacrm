'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Campaign, CampaignType, CampaignStatus, ContactStatus } from '@/types/database';
import { logActivity } from '@/lib/utils/activity-logger';

const supabase = createClient();

interface CampaignFilters {
  branchId?: string;
  status?: CampaignStatus;
  type?: CampaignType;
  search?: string;
  page?: number;
  pageSize?: number;
}

export function useCampaigns(filters: CampaignFilters = {}) {
  const { page = 1, pageSize = 20, branchId, status, type, search } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery({
    queryKey: ['campaigns', filters],
    queryFn: async () => {
      let query = supabase
        .from('campaigns')
        .select('*, branch:branches(*), creator:users(full_name)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (branchId) query = query.eq('branch_id', branchId);
      if (status) query = query.eq('status', status);
      if (type) query = query.eq('type', type);
      if (search) query = query.ilike('name', `%${search}%`);

      const { data, error, count } = await query;
      if (error) throw error;
      return { campaigns: (data || []) as Campaign[], total: count || 0 };
    },
  });
}

export function useCampaign(id: string) {
  return useQuery({
    queryKey: ['campaign', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, branch:branches(*), creator:users(full_name), batches:campaign_batches(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      
      const campaign = data as Campaign;
      
      if (campaign.template_id) {
        const { data: template } = await supabase
          .from('templates')
          .select('*')
          .eq('id', campaign.template_id)
          .single();
          
        if (template) {
          campaign.template = template;
        }
      }
      
      return campaign;
    },
    enabled: !!id,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campaign: Partial<Campaign>) => {
      const { data, error } = await supabase
        .from('campaigns')
        .insert(campaign)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'create_campaign',
        module: 'campaigns',
        campaignId: data.id,
        metadata: { name: campaign.name, type: campaign.type },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Campaign> & { id: string }) => {
      const { data, error } = await supabase
        .from('campaigns')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'edit_campaign',
        module: 'campaigns',
        campaignId: id,
      });

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaign', data.id] });
    },
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await logActivity({
        action: 'delete_campaign',
        module: 'campaigns',
        campaignId: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}

export function useGenerateBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      campaignId,
      batchSize,
      sortBy = 'oldest_uncontacted',
      filters,
    }: {
      campaignId: string;
      batchSize: number;
      sortBy?: 'oldest_uncontacted' | 'newest' | 'random';
      filters?: {
        tags?: string[];
        status?: ContactStatus;
        neverContacted?: boolean;
      };
    }) => {
      // Get campaign for branch_id
      const { data: campaign } = await supabase
        .from('campaigns')
        .select('branch_id')
        .eq('id', campaignId)
        .single();

      if (!campaign) throw new Error('Campaign not found');

      // Get existing batch contacts for this campaign (to exclude)
      const { data: existingBatchContacts } = await supabase
        .from('batch_contacts')
        .select('contact_id, batch:campaign_batches!inner(campaign_id)')
        .eq('batch.campaign_id', campaignId);

      const excludeIds = (existingBatchContacts || []).map((bc) => bc.contact_id);

      // Query available contacts
      let contactQuery = supabase
        .from('contacts')
        .select('id')
        .eq('branch_id', campaign.branch_id)
        .neq('status', 'blacklist');

      if (sortBy === 'oldest_uncontacted') {
        contactQuery = contactQuery.order('last_contacted', { ascending: true, nullsFirst: true });
      } else if (sortBy === 'newest') {
        contactQuery = contactQuery.order('created_at', { ascending: false });
      }

      if (sortBy !== 'random') {
        contactQuery = contactQuery.limit(batchSize);
      }

      if (excludeIds.length > 0) {
        contactQuery = contactQuery.not('id', 'in', `(${excludeIds.join(',')})`);
      }

      if (filters?.status) {
        contactQuery = contactQuery.eq('status', filters.status);
      }

      if (filters?.neverContacted) {
        contactQuery = contactQuery.is('last_contacted', null);
      }

      const { data: fetchedContacts, error: contactError } = await contactQuery;
      if (contactError) throw contactError;
      if (!fetchedContacts || fetchedContacts.length === 0) throw new Error('Tidak ada kontak yang tersedia');

      let contacts = fetchedContacts;
      if (sortBy === 'random') {
        contacts = contacts.sort(() => 0.5 - Math.random()).slice(0, batchSize);
      }

      // Get next batch number
      const { count } = await supabase
        .from('campaign_batches')
        .select('id', { count: 'exact' })
        .eq('campaign_id', campaignId);

      const batchNumber = (count || 0) + 1;

      // Create batch
      const { data: batch, error: batchError } = await supabase
        .from('campaign_batches')
        .insert({
          campaign_id: campaignId,
          batch_number: batchNumber,
          size: contacts.length,
          status: 'pending',
        })
        .select()
        .single();

      if (batchError) throw batchError;

      // Create batch contacts
      const batchContacts = contacts.map((c) => ({
        batch_id: batch.id,
        contact_id: c.id,
        status: 'pending' as const,
      }));

      const { error: bcError } = await supabase
        .from('batch_contacts')
        .insert(batchContacts);

      if (bcError) throw bcError;

      // Update campaign target count
      const { data: currentCampaign } = await supabase
        .from('campaigns')
        .select('target_count')
        .eq('id', campaignId)
        .single();

      await supabase
        .from('campaigns')
        .update({
          target_count: (currentCampaign?.target_count || 0) + contacts.length,
          status: 'active',
        })
        .eq('id', campaignId);

      await logActivity({
        action: 'generate_batch',
        module: 'batches',
        campaignId,
        metadata: { batchNumber, size: contacts.length },
      });

      return batch;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
  });
}

export function useDeleteBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, campaignId, size }: { id: string; campaignId: string; size: number }) => {
      const { error } = await supabase
        .from('campaign_batches')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Update campaign target count
      const { data: currentCampaign } = await supabase
        .from('campaigns')
        .select('target_count')
        .eq('id', campaignId)
        .single();

      await supabase
        .from('campaigns')
        .update({
          target_count: Math.max(0, (currentCampaign?.target_count || 0) - size),
        })
        .eq('id', campaignId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['campaign', variables.campaignId] });
      queryClient.invalidateQueries({ queryKey: ['batches'] });
    },
  });
}

export function useBatchContacts(batchId: string) {
  return useQuery({
    queryKey: ['batch-contacts', batchId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('batch_contacts')
        .select('*, contact:contacts(*, contact_tags(*, tag:tags(*)))')
        .eq('batch_id', batchId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!batchId,
  });
}

export function useUpdateBatchContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string;
      status?: string;
      response?: string;
      wa_link?: string;
      message_text?: string;
      copied_at?: string;
      completed_at?: string;
    }) => {
      const { data, error } = await supabase
        .from('batch_contacts')
        .update(updates)
        .eq('id', id)
        .select('*, contact:contacts(*)')
        .single();

      if (error) throw error;

      // Also update contact status
      if (updates.status === 'completed' || updates.status === 'processing') {
        await supabase
          .from('contacts')
          .update({
            status: updates.status,
            last_contacted: new Date().toISOString(),
            last_response: updates.response || null,
          })
          .eq('id', data.contact_id);
      }

      // Log activity
      if (updates.status === 'completed') {
        await logActivity({
          action: 'complete_followup',
          module: 'batches',
          contactId: data.contact_id,
        });
      } else if (updates.copied_at) {
        await logActivity({
          action: 'copy_link',
          module: 'batches',
          contactId: data.contact_id,
        });
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}

export function useBulkUpdateBatchContacts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updatesList: {
      id: string;
      status?: string;
      response?: string;
      wa_link?: string;
      message_text?: string;
      copied_at?: string;
      completed_at?: string;
      contact_id: string;
    }[]) => {
      // Execute all updates in parallel
      const results = await Promise.all(
        updatesList.map(async (updates) => {
          const { id, contact_id, ...updateFields } = updates;
          const { data, error } = await supabase
            .from('batch_contacts')
            .update(updateFields)
            .eq('id', id)
            .select('*')
            .single();
            
          if (error) throw error;
          
          if (updateFields.status === 'completed' || updateFields.status === 'processing') {
            await supabase
              .from('contacts')
              .update({
                status: updateFields.status,
                last_contacted: new Date().toISOString(),
                last_response: updateFields.response || null,
              })
              .eq('id', contact_id);
          }
          return data;
        })
      );
      
      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batch-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}
