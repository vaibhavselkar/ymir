// Google OAuth session + token logic
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { setItem, getItem, removeItem } from '../utils/storage';
import { supabase } from '../utils/supabaseClient';
import {
  GOOGLE_OAUTH_CLIENT_ID_IOS,
  GOOGLE_OAUTH_CLIENT_ID_ANDROID,
  GOOGLE_OAUTH_CLIENT_ID_WEB,
} from '../utils/env';

WebBrowser.maybeCompleteAuthSession();

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

// Hook — call this once at the top of useGoogleAuth
export const useGoogleAuthRequest = () =>
  Google.useAuthRequest({
    clientId: GOOGLE_OAUTH_CLIENT_ID_WEB,
    iosClientId: GOOGLE_OAUTH_CLIENT_ID_IOS,
    androidClientId: GOOGLE_OAUTH_CLIENT_ID_ANDROID,
    scopes: [
      'openid',
      'profile',
      'email',
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/documents',
      'https://www.googleapis.com/auth/drive.readonly',
    ],
  });

// Called after a successful OAuth response
export const handleGoogleAuthResponse = async (
  authentication: { accessToken: string; refreshToken?: string } | null
): Promise<{ user: GoogleUser; accessToken: string }> => {
  if (!authentication?.accessToken) {
    throw new Error('No access token received');
  }

  const { accessToken, refreshToken } = authentication;

  await setItem('google_access_token', accessToken);
  if (refreshToken) {
    await setItem('google_refresh_token', refreshToken);
  }

  const userInfoResponse = await fetch(
    'https://www.googleapis.com/oauth2/v2/userinfo',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (!userInfoResponse.ok) {
    throw new Error('Failed to fetch user info');
  }

  const userInfo = await userInfoResponse.json();

  const googleUser: GoogleUser = {
    id: userInfo.id,
    email: userInfo.email,
    name: userInfo.name,
    picture: userInfo.picture,
  };

  const { error } = await supabase.from('profiles').upsert(
    {
      id: googleUser.id,
      email: googleUser.email,
      full_name: googleUser.name,
      avatar_url: googleUser.picture,
      google_access_token: accessToken,
      google_refresh_token: refreshToken ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Error upserting user profile:', error);
  }

  return { user: googleUser, accessToken };
};

export const signOutFromGoogle = async (): Promise<void> => {
  await removeItem('google_access_token');
  await removeItem('google_refresh_token');
  await supabase.auth.signOut();
};

export const getStoredTokens = async (): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> => {
  try {
    const accessToken = await getItem('google_access_token');
    const refreshToken = await getItem('google_refresh_token');
    return { accessToken, refreshToken };
  } catch (error) {
    console.error('Error retrieving stored tokens:', error);
    return { accessToken: null, refreshToken: null };
  }
};
