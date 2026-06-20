'use server';

import { createClient } from '@supabase/supabase-js';
import { createClient as createServerClient } from '@/lib/supabase/server';
import type { UserRole } from '@/types/database';

interface CreateAdminParams {
  email: string;
  password?: string;
  full_name: string;
  role: UserRole;
  branch_id?: string;
}

export async function createAdminUser(data: CreateAdminParams) {
  // 1. Verify caller is super_admin
  const supabase = await createServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    return { success: false, error: 'Unauthorized' };
  }

  const { data: dbUser } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (dbUser?.role !== 'super_admin') {
    return { success: false, error: 'Access denied: Super Admin only' };
  }

  // 2. Initialize Supabase Admin Client
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return { 
      success: false, 
      error: 'SUPABASE_SERVICE_ROLE_KEY is missing in server environment variables. Please add it to your .env.local file.' 
    };
  }

  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  try {
    // 3. Create auth user
    // Generate a secure random password if not provided
    const password = data.password || Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

    const { data: newAuthUser, error: createUserError } = await adminClient.auth.admin.createUser({
      email: data.email,
      password: password,
      email_confirm: true,
    });

    if (createUserError) {
      return { success: false, error: createUserError.message };
    }

    if (!newAuthUser.user) {
      return { success: false, error: 'Failed to create user' };
    }

    // 4. Insert into public.users table
    const { error: insertError } = await adminClient
      .from('users')
      .insert({
        id: newAuthUser.user.id,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        branch_id: data.role === 'admin' ? data.branch_id : null,
        is_active: true,
      });

    if (insertError) {
      // Rollback user creation if insert fails
      await adminClient.auth.admin.deleteUser(newAuthUser.user.id);
      return { success: false, error: 'Gagal menambahkan profil admin: ' + insertError.message };
    }

    return { success: true, password };
  } catch (error: any) {
    return { success: false, error: error.message || 'Terjadi kesalahan sistem' };
  }
}

export async function updateAdminPassword(userId: string, newPassword?: string) {
  const supabase = await createServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !user) {
    return { success: false, error: 'Unauthorized' };
  }

  const { data: dbUser } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (dbUser?.role !== 'super_admin') {
    return { success: false, error: 'Access denied: Super Admin only' };
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return { 
      success: false, 
      error: 'SUPABASE_SERVICE_ROLE_KEY is missing' 
    };
  }

  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  try {
    const password = newPassword || Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

    const { error: updateError } = await adminClient.auth.admin.updateUserById(userId, {
      password: password,
    });

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    return { success: true, password };
  } catch (error: any) {
    return { success: false, error: error.message || 'Terjadi kesalahan sistem' };
  }
}
