'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { User, Branch, Tag } from '@/types/database';
import { logActivity } from '@/lib/utils/activity-logger';

const supabase = createClient();

// ---- Admin Users ----

import { createAdminUser, updateAdminPassword } from '@/app/actions/admin';
import type { UserRole } from '@/types/database';

export function useAdmins() {
  return useQuery({
    queryKey: ['admins'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('*, branch:branches(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as User[];
    },
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      email: string;
      password?: string;
      full_name: string;
      role: UserRole;
      branch_id?: string;
    }) => {
      const result = await createAdminUser(params);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<User> & { id: string }) => {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'edit_admin',
        module: 'settings',
        metadata: { adminId: id, updates },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
  });
}

export function useUpdateAdminPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, newPassword }: { userId: string; newPassword?: string }) => {
      const result = await updateAdminPassword(userId, newPassword);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
  });
}

export function useToggleAdminActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('users')
        .update({ is_active: isActive })
        .eq('id', id);

      if (error) throw error;

      await logActivity({
        action: isActive ? 'edit_admin' : 'delete_admin',
        module: 'settings',
        metadata: { adminId: id, action: isActive ? 'activate' : 'deactivate' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] });
    },
  });
}

// ---- Branches ----

export function useBranches() {
  return useQuery({
    queryKey: ['branches'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .order('name');

      if (error) throw error;
      return (data || []) as Branch[];
    },
  });
}

// ---- Tags ----

export function useTags(branchId?: string) {
  return useQuery({
    queryKey: ['tags', branchId],
    queryFn: async () => {
      let query = supabase
        .from('tags')
        .select('*')
        .order('name');

      if (branchId) query = query.eq('branch_id', branchId);

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as Tag[];
    },
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tag: { name: string; color: string; branch_id?: string }) => {
      const { data, error } = await supabase
        .from('tags')
        .insert(tag)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tags').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
  });
}
