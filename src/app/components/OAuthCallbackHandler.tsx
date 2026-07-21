import { useEffect } from 'react';
import { PlatformType } from '../types/social';
import { connectSocialAccount } from '../services/socialManager';
import { toast } from 'sonner';

interface OAuthCallbackHandlerProps {
  onSuccess: (platform: PlatformType) => void;
}

export function OAuthCallbackHandler({ onSuccess }: OAuthCallbackHandlerProps) {
  useEffect(() => {
    const handleOAuthReturn = async () => {
      const hash = window.location.hash;
      const search = window.location.search;

      let accessToken: string | null = null;
      let code: string | null = null;
      let platform: PlatformType | null = null;

      // 1. Check Implicit Grant Hash (e.g. Google OAuth returns #access_token=ya29...)
      if (hash && hash.includes('access_token')) {
        const hashParams = new URLSearchParams(hash.substring(1));
        accessToken = hashParams.get('access_token');
        const stateRaw = hashParams.get('state');

        if (stateRaw) {
          try {
            const parsed = JSON.parse(stateRaw);
            platform = parsed.platform;
          } catch (e) {
            // fallback check
          }
        }
        if (!platform) {
          platform = 'youtube'; // Default for implicit token
        }
      }

      // 2. Check Authorization Code Search Params (Instagram / TikTok return ?code=...)
      if (search && (search.includes('code=') || search.includes('state='))) {
        const searchParams = new URLSearchParams(search);
        code = searchParams.get('code');
        const stateRaw = searchParams.get('state');

        if (stateRaw) {
          try {
            const parsed = JSON.parse(stateRaw);
            platform = parsed.platform;
          } catch (e) {
            // fallback
          }
        }
      }

      const tokenOrCode = accessToken || code;

      if (tokenOrCode && platform) {
        try {
          toast.info(`Authenticating ${platform.toUpperCase()} OAuth response...`);
          const account = await connectSocialAccount(platform, tokenOrCode);
          toast.success(`Successfully logged in to ${platform.toUpperCase()} as ${account.username}!`);
          onSuccess(platform);
        } catch (err: any) {
          console.error('OAuth Callback processing error:', err);
          toast.error(err.message || `Failed to process ${platform} OAuth response`);
        } finally {
          // Clean URL parameter without reloading page
          if (window.history.replaceState) {
            window.history.replaceState(null, document.title, window.location.pathname);
          }
        }
      }
    };

    handleOAuthReturn();
  }, [onSuccess]);

  return null;
}
