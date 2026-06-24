'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Template, CampaignType } from '@/types/database';
import { logActivity } from '@/lib/utils/activity-logger';

const supabase = createClient();

interface TemplateFilters {
  branchId?: string;
  type?: CampaignType;
  search?: string;
}

export function useTemplates(filters: TemplateFilters = {}) {
  const { branchId, type, search } = filters;

  return useQuery({
    queryKey: ['templates', filters],
    queryFn: async () => {
      let query = supabase
        .from('templates')
        .select('*, creator:users(full_name)')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (branchId) query = query.or(`branch_id.eq.${branchId},branch_id.is.null`);
      if (type) query = query.eq('type', type);
      if (search) query = query.ilike('name', `%${search}%`);

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as Template[];
    },
  });
}

export function useTemplate(id: string) {
  return useQuery({
    queryKey: ['template', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('templates')
        .select('*, creator:users(full_name)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Template;
    },
    enabled: !!id,
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (template: Partial<Template>) => {
      const { data, error } = await supabase
        .from('templates')
        .insert(template)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'create_template',
        module: 'templates',
        metadata: { name: template.name, type: template.type },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Template> & { id: string }) => {
      const { data, error } = await supabase
        .from('templates')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'edit_template',
        module: 'templates',
        metadata: { name: updates.name },
      });

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
      queryClient.invalidateQueries({ queryKey: ['template', data.id] });
    },
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // Soft delete - set is_active to false
      const { error } = await supabase
        .from('templates')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;

      await logActivity({
        action: 'delete_template',
        module: 'templates',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
}
