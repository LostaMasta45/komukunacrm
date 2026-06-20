'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { Contact, ContactStatus } from '@/types/database';
import { logActivity } from '@/lib/utils/activity-logger';

const supabase = createClient();

interface ContactFilters {
  branchId?: string;
  status?: ContactStatus;
  search?: string;
  tagIds?: string[];
  page?: number;
  pageSize?: number;
}

export function useContacts(filters: ContactFilters = {}) {
  const { page = 1, pageSize = 20, branchId, status, search } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: async () => {
      let query = supabase
        .from('contacts')
        .select('*, branch:branches(*), contact_tags(*, tag:tags(*))', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (branchId) query = query.eq('branch_id', branchId);
      if (status) query = query.eq('status', status);
      if (search) {
        query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%`);
      }

      const { data, error, count } = await query;
      if (error) throw error;

      // Map contact_tags to tags
      const contacts = (data || []).map((c) => ({
        ...c,
        tags: c.contact_tags?.map((ct: { tag: unknown }) => ct.tag).filter(Boolean) || [],
      }));

      return { contacts: contacts as Contact[], total: count || 0 };
    },
  });
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ['contact', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*, branch:branches(*), contact_tags(*, tag:tags(*))')
        .eq('id', id)
        .single();

      if (error) throw error;
      return {
        ...data,
        tags: data.contact_tags?.map((ct: { tag: unknown }) => ct.tag).filter(Boolean) || [],
      } as Contact;
    },
    enabled: !!id,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contact: Partial<Contact>) => {
      const { data, error } = await supabase
        .from('contacts')
        .insert(contact)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'create_contact',
        module: 'contacts',
        contactId: data.id,
        metadata: { name: contact.full_name },
      });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Contact> & { id: string }) => {
      const { data, error } = await supabase
        .from('contacts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      await logActivity({
        action: 'edit_contact',
        module: 'contacts',
        contactId: id,
      });

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contact', data.id] });
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('contacts').delete().eq('id', id);
      if (error) throw error;

      await logActivity({
        action: 'delete_contact',
        module: 'contacts',
        contactId: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useImportContacts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      contacts,
      branchId,
      duplicateAction,
    }: {
      contacts: Array<{ full_name: string; phone: string }>;
      branchId: string;
      duplicateAction: 'skip' | 'update' | 'replace';
    }) => {
      let imported = 0;
      let skipped = 0;
      let updated = 0;

      for (const contact of contacts) {
        // Check for existing
        const { data: existing } = await supabase
          .from('contacts')
          .select('id')
          .eq('phone', contact.phone)
          .eq('branch_id', branchId)
          .single();

        if (existing) {
          if (duplicateAction === 'skip') {
            skipped++;
            continue;
          } else if (duplicateAction === 'update') {
            await supabase
              .from('contacts')
              .update({ full_name: contact.full_name })
              .eq('id', existing.id);
            updated++;
          } else if (duplicateAction === 'replace') {
            await supabase
              .from('contacts')
              .update({ full_name: contact.full_name, status: 'pending' })
              .eq('id', existing.id);
            updated++;
          }
        } else {
          await supabase.from('contacts').insert({
            full_name: contact.full_name,
            phone: contact.phone,
            branch_id: branchId,
            status: 'pending',
          });
          imported++;
        }
      }

      await logActivity({
        action: 'import_contacts',
        module: 'import',
        metadata: { total: contacts.length, imported, skipped, updated },
      });

      return { imported, skipped, updated, total: contacts.length };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useContactTimeline(contactId: string) {
  return useQuery({
    queryKey: ['contact-timeline', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_interactions')
        .select('*, campaign:campaigns(name), admin:users(full_name)')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!contactId,
  });
}
