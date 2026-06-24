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
  sortBy?: 'newest' | 'oldest' | 'name_asc' | 'name_desc';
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
        .range(from, to);

      if (branchId) query = query.eq('branch_id', branchId);
      if (status) query = query.eq('status', status);
      if (search) {
        query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%`);
      }

      if (filters.sortBy === 'name_asc') {
        query = query.order('full_name', { ascending: true });
      } else if (filters.sortBy === 'name_desc') {
        query = query.order('full_name', { ascending: false });
      } else if (filters.sortBy === 'oldest') {
        query = query.order('created_at', { ascending: true });
      } else {
        query = query.order('created_at', { ascending: false });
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

      // Filter duplicate phones within the imported file itself
      const uniqueContactsMap = new Map<string, { full_name: string; phone: string }>();
      for (const c of contacts) {
        uniqueContactsMap.set(c.phone, c);
      }
      const uniqueContacts = Array.from(uniqueContactsMap.values());
      skipped += contacts.length - uniqueContacts.length; // Count intra-file duplicates as skipped

      const chunkSize = 1000;
      for (let i = 0; i < uniqueContacts.length; i += chunkSize) {
        const chunk = uniqueContacts.slice(i, i + chunkSize);

        // Find existing phones in this chunk
        const { data: existingData } = await supabase
          .from('contacts')
          .select('id, phone')
          .eq('branch_id', branchId)
          .in('phone', chunk.map((c) => c.phone));

        const existingPhones = new Set(existingData?.map((c) => c.phone) || []);
        
        const toInsert = [];
        const toUpdate = [];

        for (const c of chunk) {
          if (existingPhones.has(c.phone)) {
            if (duplicateAction === 'skip') {
              skipped++;
            } else {
              const existingRecord = existingData?.find((ed) => ed.phone === c.phone);
              if (existingRecord) {
                toUpdate.push({
                  id: existingRecord.id,
                  full_name: c.full_name,
                  ...(duplicateAction === 'replace' ? { status: 'pending' } : {}),
                });
              }
            }
          } else {
            toInsert.push({
              full_name: c.full_name,
              phone: c.phone,
              branch_id: branchId,
              status: 'pending',
            });
          }
        }

        // Batch insert new contacts
        if (toInsert.length > 0) {
          const { error } = await supabase.from('contacts').insert(toInsert);
          if (error) throw error;
          imported += toInsert.length;
        }

        // Process updates concurrently
        if (toUpdate.length > 0) {
          const updatePromises = toUpdate.map((u) => {
            const updatePayload = {
              full_name: u.full_name,
              ...(u.status ? { status: u.status } : {}),
            };
            return supabase.from('contacts').update(updatePayload).eq('id', u.id);
          });
          await Promise.all(updatePromises);
          updated += toUpdate.length;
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
