import { PlatformType } from '../types/social';

const OAUTH_SETTINGS_KEY = 'sm_dashboard_oauth_credentials_v1';

export interface OAuthCredentials {
  youtubeClientId: string;
  instagramAppId: string;
  tiktokClientKey: string;
  redirectUri: string;
}

export const DEFAULT_OAUTH_CONFIG: OAuthCredentials = {
  youtubeClientId: (import.meta.env.VITE_YOUTUBE_CLIENT_ID as string) || '',
  instagramAppId: (import.meta.env.VITE_INSTAGRAM_APP_ID as string) || '',
  tiktokClientKey: (import.meta.env.VITE_TIKTOK_CLIENT_KEY as string) || '',
  redirectUri: typeof window !== 'undefined' ? `${window.location.origin}` : 'http://localhost:5173'
};

export function getOAuthCredentials(): OAuthCredentials {
  try {
    const stored = localStorage.getItem(OAUTH_SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        youtubeClientId: parsed.youtubeClientId || DEFAULT_OAUTH_CONFIG.youtubeClientId,
        instagramAppId: parsed.instagramAppId || DEFAULT_OAUTH_CONFIG.instagramAppId,
        tiktokClientKey: parsed.tiktokClientKey || DEFAULT_OAUTH_CONFIG.tiktokClientKey,
        redirectUri: parsed.redirectUri || DEFAULT_OAUTH_CONFIG.redirectUri
      };
    }
  } catch (e) {
    console.error('Failed to load OAuth credentials', e);
  }
  return DEFAULT_OAUTH_CONFIG;
}

export function saveOAuthCredentials(creds: Partial<OAuthCredentials>): OAuthCredentials {
  const current = getOAuthCredentials();
  const updated = { ...current, ...creds };
  try {
    localStorage.setItem(OAUTH_SETTINGS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save OAuth credentials', e);
  }
  return updated;
}

export function generateOAuthUrl(platform: PlatformType, customClientId?: string): string {
  const creds = getOAuthCredentials();
  const redirectUri = creds.redirectUri || window.location.origin;
  const state = JSON.stringify({ platform, timestamp: Date.now() });

  if (platform === 'youtube') {
    const clientId = customClientId || creds.youtubeClientId;
    if (!clientId) {
      throw new Error('YouTube Client ID is missing. Please configure your Google Client ID in settings.');
    }
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'token', // Implicit OAuth flow returns access_token directly in hash
      scope: 'https://www.googleapis.com/auth/youtube.readonly',
      include_granted_scopes: 'true',
      state: state,
      prompt: 'consent'
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (platform === 'instagram') {
    const appId = customClientId || creds.instagramAppId;
    if (!appId) {
      throw new Error('Instagram App ID is missing. Please configure your Instagram App ID in settings.');
    }
    // Use Meta Facebook Login dialog for Instagram Graph API
    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      scope: 'instagram_basic,instagram_manage_insights,pages_show_list,pages_read_engagement',
      response_type: 'token',
      state: state
    });
    return `https://www.facebook.com/v20.0/dialog/oauth?${params.toString()}`;
  }

  if (platform === 'tiktok') {
    const clientKey = customClientId || creds.tiktokClientKey;
    if (!clientKey) {
      throw new Error('TikTok Client Key is missing. Please configure your TikTok Client Key in settings.');
    }
    const params = new URLSearchParams({
      client_key: clientKey,
      scope: 'user.info.basic,user.info.stats',
      response_type: 'code',
      redirect_uri: redirectUri,
      state: state
    });
    return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;
  }

  throw new Error(`Unsupported platform ${platform}`);
}
