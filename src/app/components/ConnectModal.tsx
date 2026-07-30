import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { PlatformType } from '../types/social';
import { generateOAuthUrl, getOAuthCredentials, saveOAuthCredentials } from '../services/oauthConfig';
import { Youtube, Instagram, Key, Sparkles, AlertCircle, Loader2, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface ConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  platform: PlatformType | null;
  onConnect: (platform: PlatformType, tokenOrKey: string, handle?: string) => Promise<void>;
}

export function ConnectModal({ isOpen, onClose, platform, onConnect }: ConnectModalProps) {
  const [activeTab, setActiveTab] = useState<'oauth' | 'demo' | 'api'>('oauth');
  const [handle, setHandle] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [clientIdInput, setClientIdInput] = useState('');
  const [channelId, setChannelId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && platform) {
      const currentCreds = getOAuthCredentials();
      const savedKey = platform === 'youtube' ? currentCreds.youtubeClientId : platform === 'instagram' ? currentCreds.instagramAppId : currentCreds.tiktokClientKey;
      setClientIdInput(savedKey || '');
    }
  }, [isOpen, platform]);

  if (!platform) return null;

  const platformNames: Record<PlatformType, string> = {
    youtube: 'YouTube',
    instagram: 'Instagram',
    tiktok: 'TikTok'
  };

  const getPlatformHeaderGradient = () => {
    switch (platform) {
      case 'youtube':
        return 'bg-gradient-to-r from-red-600 to-rose-600';
      case 'instagram':
        return 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500';
      case 'tiktok':
        return 'bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-700';
    }
  };

  const getPlatformIcon = () => {
    switch (platform) {
      case 'youtube':
        return <Youtube className="w-7 h-7 text-white" />;
      case 'instagram':
        return <Instagram className="w-7 h-7 text-white" />;
      case 'tiktok':
        return (
          <svg className="w-7 h-7 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
          </svg>
        );
    }
  };

  const handleOAuthRedirect = () => {
    setErrorMsg(null);
    try {
      const activeClientId = clientIdInput.trim();
      if (activeClientId) {
        if (platform === 'youtube') saveOAuthCredentials({ youtubeClientId: activeClientId });
        if (platform === 'instagram') saveOAuthCredentials({ instagramAppId: activeClientId });
        if (platform === 'tiktok') saveOAuthCredentials({ tiktokClientKey: activeClientId });
      }

      const authUrl = generateOAuthUrl(platform, activeClientId);
      window.location.href = authUrl;
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to initiate ${platformNames[platform]} OAuth login.`);
    }
  };

  const handleConnectDemo = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const demoToken = 'demo_key';
      const userHandle = handle.trim() || (platform === 'youtube' ? '@TechPulse_YT' : platform === 'instagram' ? '@creative_studio' : '@trending_viral');
      await onConnect(platform, demoToken, userHandle);
      onClose();
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to connect demo account.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectApi = async () => {
    if (!apiToken.trim()) {
      setErrorMsg(`Please enter a valid ${platformNames[platform]} Access Token or API Key.`);
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    try {
      await onConnect(platform, apiToken.trim(), channelId.trim() || handle.trim());
      onClose();
      resetForm();
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to authenticate with ${platformNames[platform]} API.`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setHandle('');
    setApiToken('');
    setChannelId('');
    setErrorMsg(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[520px] rounded-3xl bg-white p-0 border-4 border-slate-800 shadow-2xl overflow-hidden">
        {/* Header Band */}
        <div className={`p-6 text-white ${getPlatformHeaderGradient()} flex items-center gap-4`}>
          <div className="p-3 bg-white/20 rounded-2xl">
            {getPlatformIcon()}
          </div>
          <div>
            <DialogTitle className="text-2xl font-black tracking-tight text-white">
              Log in to {platformNames[platform]}
            </DialogTitle>
            <DialogDescription className="text-white/90 text-xs font-semibold mt-0.5">
              Authenticate your account to sync live dashboard metrics
            </DialogDescription>
          </div>
        </div>

        <div className="p-6">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} className="w-full">
            <TabsList className="grid grid-cols-3 mb-6 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              <TabsTrigger value="oauth" className="rounded-xl py-2 text-xs font-extrabold flex items-center justify-center gap-1.5 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <ExternalLink className="w-3.5 h-3.5" />
                OAuth Login
              </TabsTrigger>
              <TabsTrigger value="demo" className="rounded-xl py-2 text-xs font-extrabold flex items-center justify-center gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                <Sparkles className="w-3.5 h-3.5" />
                Quick Demo
              </TabsTrigger>
              <TabsTrigger value="api" className="rounded-xl py-2 text-xs font-extrabold flex items-center justify-center gap-1.5 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
                <Key className="w-3.5 h-3.5" />
                Token Entry
              </TabsTrigger>
            </TabsList>

            {errorMsg && (
              <div className="mb-4 p-3.5 bg-rose-50 border-2 border-rose-200 text-rose-800 text-xs font-bold rounded-2xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* TAB 1: Real OAuth */}
            <TabsContent value="oauth" className="space-y-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200/80 rounded-2xl p-4 text-xs text-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-950 font-black text-xs">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Automatic OAuth Login</span>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 bg-blue-600 text-white rounded-full">
                    Recommended
                  </span>
                </div>
                <p className="text-slate-600 text-[11px] font-medium leading-relaxed">
                  Sign in directly on {platformNames[platform]}'s official consent page. Your <strong>Access Token</strong> and <strong>Account ID</strong> are automatically fetched upon login—no manual key entry needed!
                </p>
                <div className="pt-2 border-t border-blue-200/60 grid grid-cols-2 gap-2 text-[11px] font-extrabold">
                  <div className="flex items-center gap-1.5 text-emerald-800 bg-emerald-100/80 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Auto Token Sync</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-purple-800 bg-purple-100/80 px-2.5 py-1.5 rounded-xl border border-purple-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                    <span>Auto Account ID</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="client-id" className="text-xs font-extrabold text-slate-700">
                    {platform === 'youtube' ? 'Google OAuth Client ID' : platform === 'instagram' ? 'Instagram App ID' : 'TikTok Client Key'}
                  </Label>
                  {clientIdInput && (
                    <span className="text-[10px] font-black px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md border border-emerald-300">
                      ✓ App ID Configured
                    </span>
                  )}
                </div>
                <Input
                  id="client-id"
                  placeholder={
                    platform === 'youtube'
                      ? '123456789-abc.apps.googleusercontent.com'
                      : platform === 'instagram'
                      ? '123456789012345'
                      : 'aw123456789'
                  }
                  value={clientIdInput}
                  onChange={(e) => setClientIdInput(e.target.value)}
                  className="rounded-2xl text-xs font-semibold border-2 border-slate-200 focus:border-blue-600 bg-slate-50/50"
                />
              </div>

              <Button
                onClick={handleOAuthRedirect}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl py-6 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02]"
              >
                <ExternalLink className="w-4 h-4" />
                Log in to {platformNames[platform]} via OAuth
              </Button>
            </TabsContent>

            {/* TAB 2: Quick Demo */}
            <TabsContent value="demo" className="space-y-4">
              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-4 text-xs font-bold text-purple-900 leading-relaxed">
                Instant Demo Connection: Connects a sample {platformNames[platform]} creator profile to populate live statistics and graphs instantly.
              </div>

              <div className="space-y-2">
                <Label htmlFor="demo-handle" className="text-xs font-extrabold text-slate-700">Account Handle / Username (Optional)</Label>
                <Input
                  id="demo-handle"
                  placeholder={platform === 'youtube' ? '@TechPulse_YT' : platform === 'instagram' ? '@creative_studio' : '@trending_viral'}
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="rounded-2xl text-xs font-semibold border-2 border-slate-200"
                />
              </div>

              <Button
                onClick={handleConnectDemo}
                disabled={isLoading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-2xl py-6 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all hover:scale-[1.02]"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Connect Demo {platformNames[platform]} Account
              </Button>
            </TabsContent>

            {/* TAB 3: Token Entry */}
            <TabsContent value="api" className="space-y-4">
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 text-xs font-bold text-emerald-900 leading-relaxed">
                Developer Manual Token Entry: Skip OAuth login and paste a pre-generated Bearer Token or API key directly (useful for testing CLI tokens).
              </div>

              <div className="space-y-2">
                <Label htmlFor="api-token" className="text-xs font-extrabold text-slate-700">
                  {platformNames[platform]} Access Token / Key
                </Label>
                <Input
                  id="api-token"
                  type="password"
                  placeholder="Bearer token or API key..."
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                  className="rounded-2xl text-xs font-semibold border-2 border-slate-200"
                />
              </div>

              {platform === 'youtube' && (
                <div className="space-y-2">
                  <Label htmlFor="yt-channel-id" className="text-xs font-extrabold text-slate-700">Channel ID (Optional)</Label>
                  <Input
                    id="yt-channel-id"
                    placeholder="UC_x5XG1OV2P6uZZ5FSM9Ttw"
                    value={channelId}
                    onChange={(e) => setChannelId(e.target.value)}
                    className="rounded-2xl text-xs font-semibold border-2 border-slate-200"
                  />
                </div>
              )}

              <Button
                onClick={handleConnectApi}
                disabled={isLoading || !apiToken}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl py-6 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Key className="w-4 h-4" />}
                Fetch Live {platformNames[platform]} Stats
              </Button>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center sm:justify-between">
            <span className="text-[11px] font-bold text-slate-400">OAuth 2.0 Solid Auth Modal</span>
            <Button variant="ghost" size="sm" onClick={onClose} className="rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100">
              Cancel
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
