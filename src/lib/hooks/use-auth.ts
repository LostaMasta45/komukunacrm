'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User, Branch } from '@/types/database';

interface AuthState {
  user: User | null;
  branch: Branch | null;
  isLoading: boolean;
  isSuperAdmin: boolean;
}

export function useAuth(): AuthState & {
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
} {
  const [state, setState] = useState<AuthState>({
    user: null,
    branch: null,
    isLoading: true,
    isSuperAdmin: false,
  });

  const supabase = createClient();

  const fetchUser = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (!authUser) {
        setState({ user: null, branch: null, isLoading: false, isSuperAdmin: false });
        return;
      }

      const { data: profile } = await supabase
        .from('users')
        .select('*, branch:branches(*)')
        .eq('id', authUser.id)
        .single();

      if (profile) {
        setState({
          user: profile as User,
          branch: profile.branch as Branch,
          isLoading: false,
          isSuperAdmin: profile.role === 'super_admin',
        });
      } else {
        setState({ user: null, branch: null, isLoading: false, isSuperAdmin: false });
      }
    } catch {
      setState({ user: null, branch: null, isLoading: false, isSuperAdmin: false });
    }
  };

  useEffect(() => {
    fetchUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchUser();
      } else {
        setState({ user: null, branch: null, isLoading: false, isSuperAdmin: false });
      }
    });

    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setState({ user: null, branch: null, isLoading: false, isSuperAdmin: false });
  };

  return {
    ...state,
    signOut,
    refreshUser: fetchUser,
  };
}
