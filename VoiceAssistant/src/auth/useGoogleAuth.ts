// Custom hook wrapping GoogleAuth
import { useState, useEffect } from 'react';
import {
  useGoogleAuthRequest,
  handleGoogleAuthResponse,
  signOutFromGoogle,
  getStoredTokens,
  GoogleUser,
} from './GoogleAuth';
import { useAppStore } from '../store/useAppStore';
import { supabase } from '../utils/supabaseClient';

export const useGoogleAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const setUser = useAppStore((state) => state.setUser);
  const clearUser = useAppStore((state) => state.clearUser);

  const [, response, promptAsync] = useGoogleAuthRequest();

  // Handle OAuth response
  useEffect(() => {
    if (response?.type === 'success') {
      setIsLoading(true);
      handleGoogleAuthResponse(response.authentication)
        .then(({ user, accessToken }) => {
          setUser(user, accessToken);
        })
        .catch((error) => {
          console.error('Auth handling failed:', error);
        })
        .finally(() => setIsLoading(false));
    }
  }, [response]);

  // Restore session from storage on mount
  useEffect(() => {
    getStoredTokens().then(async ({ accessToken }) => {
      if (!accessToken) return;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile) {
          setUser(
            {
              id: profile.id,
              email: profile.email,
              name: profile.full_name || profile.email,
              picture: profile.avatar_url || '',
            },
            accessToken
          );
        }
      } catch (error) {
        console.error('Session restore failed:', error);
      }
    });
  }, []);

  const signIn = async () => {
    setIsLoading(true);
    try {
      await promptAsync();
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await signOutFromGoogle();
      clearUser();
    } catch (error) {
      console.error('Sign out failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, signOut, isLoading };
};
