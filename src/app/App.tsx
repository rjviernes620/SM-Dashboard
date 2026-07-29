import { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Users, Eye, Heart, MessageCircle, Share2, Youtube, Instagram, RefreshCw, LogOut, ChevronDown, Sparkles, Zap, ArrowUpRight, Activity, Flame } from 'lucide-react';
import { Toaster, toast } from 'sonner';
// @ts-ignore
import confetti from 'canvas-confetti';

import { PlatformType, AccountInfo } from './types/social';
import {
  getStoredAccounts,
  connectSocialAccount,
  disconnectSocialAccount,
  computeOverallMetrics,
  generateTimeSeriesData,
  DEFAULT_ACCOUNTS
} from './services/socialManager';
import { ConnectModal } from './components/ConnectModal';
import { LegalModal } from './components/LegalModal';
import { OAuthCallbackHandler } from './components/OAuthCallbackHandler';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from './components/ui/dropdown-menu';
import { Button } from './components/ui/button';
import { Switch } from './components/ui/switch';
import { Label } from './components/ui/label';
import { Badge } from './components/ui/badge';

function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toLocaleString();
}

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  accentColor: string;
  topBarColor: string;
  subtext?: string;
}

function MetricCard({ title, value, change, icon, accentColor, topBarColor, subtext = 'vs last period' }: MetricCardProps) {
  const isPositive = change >= 0;

  return (
    <div className="group bg-white rounded-3xl p-6 shadow-md hover:shadow-2xl border border-slate-200/80 transition-all duration-300 transform hover:-translate-y-1.5 relative overflow-hidden">
      {/* Solid Top Accent Bar */}
      <div className={`absolute top-0 left-0 right-0 h-2 ${topBarColor}`} />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">{title}</p>
          <p className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">{value}</p>
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full ${isPositive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {isPositive ? '+' : ''}{change}%
            </span>
            <span className="text-xs font-semibold text-slate-400 ml-1">{subtext}</span>
          </div>
        </div>
        <div className={`p-4 rounded-2xl text-white shadow-lg ${accentColor} transition-transform group-hover:scale-110 duration-300`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface PlatformStatsProps {
  platform: PlatformType;
  account: AccountInfo;
  icon: React.ReactNode;
  headerGradient: string;
  badgeBg: string;
  onConnectClick: () => void;
  onDisconnectClick: () => void;
  onRefreshClick: () => void;
}

function PlatformStatsCard({ platform, account, icon, headerGradient, badgeBg, onConnectClick, onDisconnectClick, onRefreshClick }: PlatformStatsProps) {
  const platformName = platform === 'youtube' ? 'YouTube' : platform === 'instagram' ? 'Instagram' : 'TikTok';

  return (
    <div className={`bg-white rounded-3xl shadow-md border-2 transition-all duration-300 transform hover:-translate-y-1 overflow-hidden ${account.connected ? 'border-slate-200 hover:shadow-xl' : 'border-dashed border-slate-300'
      }`}>
      {/* Solid Vibrant Platform Header Bar */}
      <div className={`p-4 text-white ${headerGradient} flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/20 rounded-2xl backdrop-none">
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black tracking-tight">{platformName}</h3>
              {account.connected && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-white text-slate-900 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  LIVE
                </span>
              )}
            </div>
            {account.connected ? (
              <p className="text-xs font-semibold text-white/90">{account.username}</p>
            ) : (
              <p className="text-xs font-medium text-white/75">Not Connected</p>
            )}
          </div>
        </div>

        {account.connected ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-xl text-white hover:bg-white/20">
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 rounded-2xl shadow-xl border-2 border-slate-100">
              <DropdownMenuItem onClick={onRefreshClick} className="cursor-pointer text-xs font-bold flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 text-blue-600" /> Sync Stats
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onDisconnectClick} className="cursor-pointer text-xs font-bold text-rose-600 flex items-center gap-2">
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button onClick={onConnectClick} size="sm" className="bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-extrabold px-4 shadow">
            Connect
          </Button>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-6">
        {account.connected ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Followers</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{formatNumber(account.followers)}</p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Engagement</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{account.engagementRate}%</p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Posts</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{formatNumber(account.totalPosts)}</p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reach</p>
              <p className="text-2xl font-black text-slate-900 mt-1">{formatNumber(account.reach)}</p>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center">
            <p className="text-xs font-semibold text-slate-500 mb-4">Click below to log in and sync live statistics.</p>
            <Button onClick={onConnectClick} className={`w-full text-white font-extrabold rounded-2xl py-3 text-xs shadow-md ${badgeBg}`}>
              Log in to {platformName}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [timeRange, setTimeRange] = useState('6weeks');
  const [accounts, setAccounts] = useState<Record<PlatformType, AccountInfo>>(DEFAULT_ACCOUNTS);
  const [modalPlatform, setModalPlatform] = useState<PlatformType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<'privacy' | 'terms'>('privacy');
  const [isSyncing, setIsSyncing] = useState(false);

  // Real-time Dashboard Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'realtime'>('overview');

  // Real-time Traffic Simulator States
  const [isLiveSyncing, setIsLiveSyncing] = useState(true);
  const [trafficRate, setTrafficRate] = useState(2000); // interval in ms
  const [realTimeMetrics, setRealTimeMetrics] = useState({
    activeSessionViews: 1420,
    followersGained: 24,
    engagementSpike: 8.4,
    sessionComments: 18
  });

  interface RealTimePoint {
    time: string;
    youtube: number;
    instagram: number;
    tiktok: number;
  }

  const [realTimeData, setRealTimeData] = useState<RealTimePoint[]>(() => {
    const data: RealTimePoint[] = [];
    const now = Date.now();
    for (let i = 11; i >= 0; i--) {
      const t = new Date(now - i * 2000);
      data.push({
        time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        youtube: 45 + Math.floor(Math.random() * 20),
        instagram: 30 + Math.floor(Math.random() * 15),
        tiktok: 60 + Math.floor(Math.random() * 30),
      });
    }
    return data;
  });

  interface SocialEvent {
    id: string;
    platform: PlatformType;
    type: 'follower' | 'view' | 'comment' | 'share' | 'viral';
    message: string;
    timestamp: string;
    value?: string | number;
  }

  const [activeEvents, setActiveEvents] = useState<SocialEvent[]>(() => [
    {
      id: 'init-1',
      platform: 'tiktok',
      type: 'follower',
      message: 'New follower @user_tiktok joined!',
      timestamp: new Date(Date.now() - 15000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    },
    {
      id: 'init-2',
      platform: 'youtube',
      type: 'comment',
      message: '@tech_guru commented: "This dashboard looks clean!"',
      timestamp: new Date(Date.now() - 10000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    },
    {
      id: 'init-3',
      platform: 'instagram',
      type: 'share',
      message: '@creative_hub shared your post',
      timestamp: new Date(Date.now() - 5000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }
  ]);

  useEffect(() => {
    if (!isLiveSyncing || activeTab !== 'realtime') return;

    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const ytActive = accounts.youtube.connected || accounts.youtube.isDemo;
      const igActive = accounts.instagram.connected || accounts.instagram.isDemo;
      const ttActive = accounts.tiktok.connected || accounts.tiktok.isDemo;

      const ytDelta = ytActive ? 40 + Math.floor(Math.random() * 30) : 0;
      const igDelta = igActive ? 25 + Math.floor(Math.random() * 20) : 0;
      const ttDelta = ttActive ? 70 + Math.floor(Math.random() * 45) : 0;

      setRealTimeData(prev => {
        const next = [...prev];
        if (next.length >= 12) {
          next.shift();
        }
        next.push({
          time: timeStr,
          youtube: ytDelta,
          instagram: igDelta,
          tiktok: ttDelta
        });
        return next;
      });

      setRealTimeMetrics(prev => {
        const newFollowers = prev.followersGained + (Math.random() > 0.6 ? 1 : 0);
        const newComments = prev.sessionComments + (Math.random() > 0.7 ? 1 : 0);
        const totalViewsDelta = Math.floor((ytDelta + igDelta + ttDelta) * (trafficRate / 1000));
        
        return {
          activeSessionViews: prev.activeSessionViews + totalViewsDelta,
          followersGained: newFollowers,
          engagementSpike: Number((8.0 + Math.random() * 1.5).toFixed(1)),
          sessionComments: newComments
        };
      });

      if (Math.random() > 0.5) {
        const platforms: PlatformType[] = [];
        if (ytActive) platforms.push('youtube');
        if (igActive) platforms.push('instagram');
        if (ttActive) platforms.push('tiktok');

        if (platforms.length > 0) {
          const selectedPlatform = platforms[Math.floor(Math.random() * platforms.length)];
          const eventTypes: ('follower' | 'comment' | 'share')[] = ['follower', 'comment', 'share'];
          const selectedType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
          
          let message = '';
          const randomUser = `user_${Math.floor(Math.random() * 1000)}`;

          if (selectedPlatform === 'youtube') {
            if (selectedType === 'follower') message = `New subscriber @${randomUser} joined the channel!`;
            else if (selectedType === 'comment') {
              const comments = ["Awesome update!", "Can you show the code?", "Love the charts!", "Clear explanation!"];
              message = `@${randomUser} commented: "${comments[Math.floor(Math.random() * comments.length)]}"`;
            }
            else message = `@${randomUser} shared your video.`;
          } else if (selectedPlatform === 'instagram') {
            if (selectedType === 'follower') message = `New follower @${randomUser} started following you!`;
            else if (selectedType === 'comment') {
              const comments = ["Stunning layout", "Beautiful palette!", "Awesome work!", "Insane aesthetic"];
              message = `@${randomUser} commented: "${comments[Math.floor(Math.random() * comments.length)]}"`;
            }
            else message = `@${randomUser} liked and shared your story.`;
          } else {
            if (selectedType === 'follower') message = `New follower @${randomUser} joined your community!`;
            else if (selectedType === 'comment') {
              const comments = ["This is going viral", "Obsessed!", "Found this on my FYP", "Mind blown!"];
              message = `@${randomUser} commented: "${comments[Math.floor(Math.random() * comments.length)]}"`;
            }
            else message = `@${randomUser} shared your video to their feed.`;
          }

          setActiveEvents(prev => [
            {
              id: `${Date.now()}-${Math.random()}`,
              platform: selectedPlatform,
              type: selectedType,
              message,
              timestamp: timeStr
            },
            ...prev.slice(0, 19)
          ]);
        }
      }

    }, trafficRate);

    return () => clearInterval(interval);
  }, [isLiveSyncing, trafficRate, activeTab, accounts]);

  const triggerViralSpike = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setRealTimeData(prev => {
      const next = [...prev];
      if (next.length >= 12) {
        next.shift();
      }
      next.push({
        time: timeStr,
        youtube: accounts.youtube.connected || accounts.youtube.isDemo ? 800 + Math.floor(Math.random() * 200) : 0,
        instagram: accounts.instagram.connected || accounts.instagram.isDemo ? 600 + Math.floor(Math.random() * 150) : 0,
        tiktok: accounts.tiktok.connected || accounts.tiktok.isDemo ? 1200 + Math.floor(Math.random() * 300) : 0
      });
      return next;
    });

    setRealTimeMetrics(prev => ({
      activeSessionViews: prev.activeSessionViews + 25000,
      followersGained: prev.followersGained + 350,
      engagementSpike: 45.8,
      sessionComments: prev.sessionComments + 84
    }));

    setActiveEvents(prev => [
      {
        id: `${Date.now()}-viral`,
        platform: accounts.tiktok.connected ? 'tiktok' : accounts.youtube.connected ? 'youtube' : 'instagram',
        type: 'viral',
        message: '⚡ VIRAL SPIKE TRIGGERED: Video trended on platform FYP (+25K views)!',
        timestamp: timeStr
      },
      ...prev.slice(0, 19)
    ]);

    toast.success('Viral traffic spike simulated successfully!', {
      icon: '🔥',
      duration: 3000
    });
  };

  const openLegalModal = (tab: 'privacy' | 'terms') => {
    setLegalTab(tab);
    setIsLegalOpen(true);
  };

  const loadAccountsFromStorage = useCallback(() => {
    const loaded = getStoredAccounts();
    setAccounts(loaded);
  }, []);

  useEffect(() => {
    loadAccountsFromStorage();
  }, [loadAccountsFromStorage]);

  const openConnectModal = (platform: PlatformType) => {
    setModalPlatform(platform);
    setIsModalOpen(true);
  };

  const handleConnect = async (platform: PlatformType, tokenOrKey: string, handle?: string) => {
    try {
      const updatedAccount = await connectSocialAccount(platform, tokenOrKey, handle);
      setAccounts((prev) => ({
        ...prev,
        [platform]: updatedAccount
      }));
      const pName = platform === 'youtube' ? 'YouTube' : platform === 'instagram' ? 'Instagram' : 'TikTok';
      toast.success(`Connected ${pName} account (${updatedAccount.username})!`);
    } catch (err: any) {
      toast.error(err.message || `Failed to connect ${platform}`);
      throw err;
    }
  };

  const handleDisconnect = (platform: PlatformType) => {
    const updated = disconnectSocialAccount(platform);
    setAccounts(updated);
    const pName = platform === 'youtube' ? 'YouTube' : platform === 'instagram' ? 'Instagram' : 'TikTok';
    toast.info(`Disconnected ${pName}`);
  };

  const handleRefreshAll = async () => {
    setIsSyncing(true);
    toast.info('Syncing statistics...');
    setTimeout(() => {
      loadAccountsFromStorage();
      setIsSyncing(false);
      toast.success('Metrics updated!');
    }, 600);
  };

  const handleOAuthSuccess = useCallback((_platform: PlatformType) => {
    loadAccountsFromStorage();
  }, [loadAccountsFromStorage]);

  const metrics = computeOverallMetrics(accounts);
  const { viewsData, engagementData } = generateTimeSeriesData(accounts, timeRange);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-900 p-4 sm:p-8 font-sans relative overflow-hidden">
      <Toaster position="top-right" richColors />
      <OAuthCallbackHandler onSuccess={handleOAuthSuccess} />

      {/* Decorative Solid Glow Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1400px] mx-auto bg-slate-100 rounded-[2.5rem] shadow-2xl p-6 sm:p-10 border-4 border-slate-800 relative z-10">

        {/* Top Header */}
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-b-2 border-slate-200 pb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow">
                Live Analytics
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">Social Dashboard</h1>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefreshAll}
                disabled={isSyncing}
                className="rounded-2xl h-10 w-10 p-0 text-slate-600 hover:bg-white shadow-sm border border-slate-200"
                title="Refresh Statistics"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
              </Button>
            </div>
            <p className="text-sm sm:text-base font-semibold text-slate-500">
              Track YouTube, Instagram, and TikTok statistics with instant OAuth login workflows
            </p>
          </div>

          {/* Solid Vibrant Header Login Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Instagram Login */}
            {accounts.instagram.connected ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-pink-600 to-purple-600 px-5 py-2.5 text-xs font-black text-white shadow-lg shadow-pink-600/25 transition-transform hover:scale-105">
                    <Instagram className="w-4 h-4 text-white" />
                    <span>{accounts.instagram.username}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 rounded-2xl shadow-xl border-2 border-slate-100">
                  <DropdownMenuItem onClick={() => openConnectModal('instagram')} className="cursor-pointer text-xs font-bold">
                    Re-authenticate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDisconnect('instagram')} className="cursor-pointer text-xs font-bold text-rose-600">
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                onClick={() => openConnectModal('instagram')}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-pink-600 via-rose-600 to-purple-600 px-5 py-2.5 text-xs font-black text-white shadow-lg shadow-pink-600/30 transition-transform hover:scale-105 active:scale-95"
              >
                <Instagram className="w-4 h-4" />
                Instagram Login
              </button>
            )}

            {/* YouTube Login */}
            {accounts.youtube.connected ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="inline-flex items-center gap-2.5 rounded-full bg-red-600 px-5 py-2.5 text-xs font-black text-white shadow-lg shadow-red-600/30 transition-transform hover:scale-105">
                    <Youtube className="w-4 h-4 text-white" />
                    <span>{accounts.youtube.username}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 rounded-2xl shadow-xl border-2 border-slate-100">
                  <DropdownMenuItem onClick={() => openConnectModal('youtube')} className="cursor-pointer text-xs font-bold">
                    Re-authenticate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDisconnect('youtube')} className="cursor-pointer text-xs font-bold text-rose-600">
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                onClick={() => openConnectModal('youtube')}
                className="inline-flex items-center gap-2.5 rounded-full bg-red-600 hover:bg-red-700 px-5 py-2.5 text-xs font-black text-white shadow-lg shadow-red-600/30 transition-transform hover:scale-105 active:scale-95"
              >
                <Youtube className="w-4 h-4" />
                YouTube Login
              </button>
            )}

            {/* TikTok Login */}
            {accounts.tiktok.connected ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="inline-flex items-center gap-2.5 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-black text-white border-2 border-cyan-400 shadow-lg shadow-cyan-500/20 transition-transform hover:scale-105">
                    <svg className="w-3.5 h-3.5 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    </svg>
                    <span>{accounts.tiktok.username}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44 rounded-2xl shadow-xl border-2 border-slate-100">
                  <DropdownMenuItem onClick={() => openConnectModal('tiktok')} className="cursor-pointer text-xs font-bold">
                    Re-authenticate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDisconnect('tiktok')} className="cursor-pointer text-xs font-bold text-rose-600">
                    Disconnect
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                onClick={() => openConnectModal('tiktok')}
                className="inline-flex items-center gap-2.5 rounded-full bg-slate-950 hover:bg-black px-5 py-2.5 text-xs font-black text-white border-2 border-cyan-400 shadow-lg shadow-cyan-500/20 transition-transform hover:scale-105 active:scale-95"
              >
                <svg className="w-4 h-4 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
                TikTok Login
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 flex border-b-2 border-slate-200 gap-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-4 text-sm font-extrabold tracking-wider uppercase border-b-4 transition-all duration-200 cursor-pointer ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Historical Insights
          </button>
          <button
            onClick={() => setActiveTab('realtime')}
            className={`pb-4 text-sm font-extrabold tracking-wider uppercase border-b-4 transition-all duration-200 cursor-pointer flex items-center gap-2 ${
              activeTab === 'realtime'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            Real-time Tracker
          </button>
        </div>

        {activeTab === 'overview' ? (
          <>
            {/* Time Range Filter Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 bg-white p-2.5 rounded-3xl border-2 border-slate-200 shadow-sm">
          <div className="flex gap-2">
            {[
              { id: '7days', label: '7 Days' },
              { id: '30days', label: '30 Days' },
              { id: '6weeks', label: '6 Weeks' },
              { id: '3months', label: '3 Months' }
            ].map((range) => (
              <button
                key={range.id}
                onClick={() => setTimeRange(range.id)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all duration-200 ${timeRange === range.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-transparent text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          <div className="text-xs font-black text-slate-500 px-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            {(Object.keys(accounts) as PlatformType[]).filter(p => accounts[p].connected).length} / 3 Connected
          </div>
        </div>

        {/* Solid Vivid Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Followers"
            value={formatNumber(metrics.totalFollowers)}
            change={metrics.followersChange}
            icon={<Users className="w-6 h-6 text-white" />}
            accentColor="bg-blue-600"
            topBarColor="bg-blue-600"
          />
          <MetricCard
            title="Total Views / Reach"
            value={formatNumber(metrics.totalViews)}
            change={metrics.viewsChange}
            icon={<Eye className="w-6 h-6 text-white" />}
            accentColor="bg-purple-600"
            topBarColor="bg-purple-600"
          />
          <MetricCard
            title="Avg. Engagement Rate"
            value={`${metrics.avgEngagementRate}%`}
            change={metrics.engagementChange}
            icon={<Heart className="w-6 h-6 text-white" />}
            accentColor="bg-pink-600"
            topBarColor="bg-pink-600"
          />
          <MetricCard
            title="Est. Comments"
            value={formatNumber(metrics.avgComments)}
            change={metrics.commentsChange}
            icon={<MessageCircle className="w-6 h-6 text-white" />}
            accentColor="bg-emerald-600"
            topBarColor="bg-emerald-600"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Views Area Chart */}
          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">Total Views Over Time</h3>
                <p className="text-xs font-semibold text-slate-400">Summed across active connected channels</p>
              </div>
              <Zap className="w-5 h-5 text-purple-600" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={viewsData}>
                <defs>
                  <linearGradient id="colorYoutube" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF0033" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FF0033" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorTiktok" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00F2FE" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00F2FE" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorInstagram" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E1306C" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#E1306C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} fontWeight={700} />
                <YAxis stroke="#64748b" fontSize={12} fontWeight={700} />
                <Tooltip formatter={(val: number) => formatNumber(val)} />
                <Legend />
                {accounts.youtube.connected && (
                  <Area type="monotone" dataKey="youtube" stroke="#FF0033" strokeWidth={3} fillOpacity={1} fill="url(#colorYoutube)" name="YouTube" />
                )}
                {accounts.tiktok.connected && (
                  <Area type="monotone" dataKey="tiktok" stroke="#00F2FE" strokeWidth={3} fillOpacity={1} fill="url(#colorTiktok)" name="TikTok" />
                )}
                {accounts.instagram.connected && (
                  <Area type="monotone" dataKey="instagram" stroke="#E1306C" strokeWidth={3} fillOpacity={1} fill="url(#colorInstagram)" name="Instagram" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement Line Chart */}
          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">Engagement Trends</h3>
                <p className="text-xs font-semibold text-slate-400">Total interactions breakdown</p>
              </div>
              <TrendingUp className="w-5 h-5 text-pink-600" />
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} fontWeight={700} />
                <YAxis stroke="#64748b" fontSize={12} fontWeight={700} />
                <Tooltip formatter={(val: number) => formatNumber(val)} />
                <Legend />
                {accounts.youtube.connected && (
                  <Line type="monotone" dataKey="youtube" stroke="#FF0033" strokeWidth={4} name="YouTube" />
                )}
                {accounts.tiktok.connected && (
                  <Line type="monotone" dataKey="tiktok" stroke="#00F2FE" strokeWidth={4} name="TikTok" />
                )}
                {accounts.instagram.connected && (
                  <Line type="monotone" dataKey="instagram" stroke="#E1306C" strokeWidth={4} name="Instagram" />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </>
    ) : (
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Real-time Controls Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border-2 border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 rounded-xl">
              <Activity className="w-5 h-5 text-red-600 animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900">Live Traffic Simulator</p>
              <p className="text-xs font-semibold text-slate-400">Fluctuates metrics based on active platform traffic</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <Label htmlFor="live-sync-switch" className="text-xs font-extrabold text-slate-600 cursor-pointer">
                Auto-Update Feed
              </Label>
              <Switch
                id="live-sync-switch"
                checked={isLiveSyncing}
                onCheckedChange={setIsLiveSyncing}
              />
            </div>

            <div className="h-6 w-px bg-slate-200 hidden md:block" />

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600">Sim Interval:</span>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                {[
                  { rate: 5000, label: '5s' },
                  { rate: 2000, label: '2s' },
                  { rate: 1000, label: '1s' }
                ].map((item) => (
                  <button
                    key={item.rate}
                    onClick={() => setTrafficRate(item.rate)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer ${
                      trafficRate === item.rate
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-6 w-px bg-slate-200 hidden md:block" />

            <Button
              onClick={triggerViralSpike}
              className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-extrabold rounded-xl text-xs py-2 px-4 flex items-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-95 transition-all cursor-pointer w-full sm:w-auto justify-center border-none text-white font-bold"
            >
              <Flame className="w-3.5 h-3.5 fill-current animate-bounce text-white" />
              Simulate Viral Spike
            </Button>
          </div>
        </div>

        {/* Real-time Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Active Session Views"
            value={formatNumber(realTimeMetrics.activeSessionViews)}
            change={14.8}
            icon={<Eye className="w-6 h-6 text-white" />}
            accentColor="bg-blue-600"
            topBarColor="bg-blue-600"
            subtext="accumulated this session"
          />
          <MetricCard
            title="Subscribers Gained"
            value={`+${realTimeMetrics.followersGained}`}
            change={25.0}
            icon={<Users className="w-6 h-6 text-white" />}
            accentColor="bg-emerald-600"
            topBarColor="bg-emerald-600"
            subtext="session conversion"
          />
          <MetricCard
            title="Live Engagement Spike"
            value={`${realTimeMetrics.engagementSpike}%`}
            change={8.2}
            icon={<Heart className="w-6 h-6 text-white" />}
            accentColor="bg-pink-600"
            topBarColor="bg-pink-600"
            subtext="current spike rate"
          />
          <MetricCard
            title="Session Comments"
            value={formatNumber(realTimeMetrics.sessionComments)}
            change={3.4}
            icon={<MessageCircle className="w-6 h-6 text-white" />}
            accentColor="bg-purple-600"
            topBarColor="bg-purple-600"
            subtext="feed comments logged"
          />
        </div>

        {/* Real-time Chart & Activity Log Feed Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rolling Area Chart */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200 flex flex-col justify-between">
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Real-time Traffic (Views/sec)</h3>
                  <p className="text-xs font-semibold text-slate-400">Live streaming performance across platforms</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  LIVE FEED
                </span>
              </div>
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={realTimeData}>
                  <defs>
                    <linearGradient id="colorRtYoutube" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF0033" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#FF0033" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRtTiktok" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00F2FE" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#00F2FE" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRtInstagram" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E1306C" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#E1306C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} fontWeight={700} />
                  <YAxis stroke="#64748b" fontSize={10} fontWeight={700} />
                  <Tooltip formatter={(val: number) => [`${val} views/s`, 'Traffic']} />
                  <Legend />
                  {(accounts.youtube.connected || accounts.youtube.isDemo) && (
                    <Area type="monotone" dataKey="youtube" stroke="#FF0033" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRtYoutube)" name="YouTube" />
                  )}
                  {(accounts.tiktok.connected || accounts.tiktok.isDemo) && (
                    <Area type="monotone" dataKey="tiktok" stroke="#00F2FE" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRtTiktok)" name="TikTok" />
                  )}
                  {(accounts.instagram.connected || accounts.instagram.isDemo) && (
                    <Area type="monotone" dataKey="instagram" stroke="#E1306C" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRtInstagram)" name="Instagram" />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Event Logger Feed */}
          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200 flex flex-col h-[400px] lg:h-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4 shrink-0">
              <div>
                <h3 className="text-base font-black text-slate-900">Live Activity Feed</h3>
                <p className="text-[10px] font-semibold text-slate-400">Streams active interactions and webhooks</p>
              </div>
              <Badge variant="outline" className="text-[9px] font-extrabold border-slate-200">
                Max 20 logs
              </Badge>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 scrollbar-thin select-none max-h-[310px]">
              {activeEvents.map((evt) => {
                const getPlatformColor = () => {
                  if (evt.platform === 'youtube') return 'bg-red-50 text-red-600 border-red-100';
                  if (evt.platform === 'instagram') return 'bg-pink-50 text-pink-600 border-pink-100';
                  return 'bg-slate-900 text-cyan-400 border-slate-800';
                };

                const getBadgeVariant = () => {
                  if (evt.type === 'viral') return 'bg-amber-100 text-amber-900 border-amber-300 font-black';
                  if (evt.type === 'follower') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  if (evt.type === 'comment') return 'bg-blue-50 text-blue-700 border-blue-200';
                  return 'bg-purple-50 text-purple-700 border-purple-200';
                };

                return (
                  <div
                    key={evt.id}
                    className={`flex flex-col gap-1.5 p-3 rounded-2xl border-2 transition-all duration-300 animate-in slide-in-from-top-3 fade-in ${
                      evt.type === 'viral'
                        ? 'bg-amber-50/70 border-amber-200 shadow-sm shadow-amber-500/10'
                        : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-lg border ${getPlatformColor()}`}>
                          {evt.platform}
                        </span>
                        <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-lg border ${getBadgeVariant()}`}>
                          {evt.type}
                        </span>
                      </div>
                      <span className="text-[9px] font-black text-slate-400">{evt.timestamp}</span>
                    </div>
                    <p className={`text-xs font-semibold leading-relaxed ${evt.type === 'viral' ? 'text-amber-950 font-extrabold' : 'text-slate-700'}`}>
                      {evt.message}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Platform Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <PlatformStatsCard
            platform="youtube"
            account={accounts.youtube}
            headerGradient="bg-gradient-to-r from-red-600 to-rose-600"
            badgeBg="bg-red-600 hover:bg-red-700"
            icon={<Youtube className="w-6 h-6 text-white" />}
            onConnectClick={() => openConnectModal('youtube')}
            onDisconnectClick={() => handleDisconnect('youtube')}
            onRefreshClick={() => handleConnect('youtube', accounts.youtube.accessToken || accounts.youtube.apiKey || 'demo_key', accounts.youtube.username)}
          />

          <PlatformStatsCard
            platform="tiktok"
            account={accounts.tiktok}
            headerGradient="bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-700 border-b border-cyan-400/30"
            badgeBg="bg-slate-950 hover:bg-black text-cyan-400 border border-cyan-400"
            icon={
              <svg className="w-6 h-6 text-cyan-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            }
            onConnectClick={() => openConnectModal('tiktok')}
            onDisconnectClick={() => handleDisconnect('tiktok')}
            onRefreshClick={() => handleConnect('tiktok', accounts.tiktok.accessToken || 'demo_key', accounts.tiktok.username)}
          />

          <PlatformStatsCard
            platform="instagram"
            account={accounts.instagram}
            headerGradient="bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500"
            badgeBg="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
            icon={<Instagram className="w-6 h-6 text-white" />}
            onConnectClick={() => openConnectModal('instagram')}
            onDisconnectClick={() => handleDisconnect('instagram')}
            onRefreshClick={() => handleConnect('instagram', accounts.instagram.accessToken || 'demo_key', accounts.instagram.username)}
          />
        </div>

        {/* Bottom Highlights Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Top Performing Content</h3>
              <Youtube className="w-5 h-5 text-red-600" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-700">How to Build a SaaS App</span>
                <span className="text-xs font-black text-slate-900 bg-red-50 text-red-700 px-2 py-1 rounded-lg">524K views</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-700">UI Design Tutorial</span>
                <span className="text-xs font-black text-slate-900 bg-red-50 text-red-700 px-2 py-1 rounded-lg">412K views</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs font-bold text-slate-700">React Best Practices</span>
                <span className="text-xs font-black text-slate-900 bg-red-50 text-red-700 px-2 py-1 rounded-lg">385K views</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Audience Demographics</h3>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600">18-24 years</span>
                  <span className="text-xs font-black text-slate-900">35%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className="bg-blue-600 h-3 rounded-full" style={{ width: '35%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600">25-34 years</span>
                  <span className="text-xs font-black text-slate-900">42%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className="bg-purple-600 h-3 rounded-full" style={{ width: '42%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-600">35-44 years</span>
                  <span className="text-xs font-black text-slate-900">23%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3">
                  <div className="bg-pink-600 h-3 rounded-full" style={{ width: '23%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-slate-200">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">Shares & Mentions</h3>
              <Share2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase">Total Shares</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <p className="text-2xl font-black text-slate-900">24.5K</p>
                  <span className="text-xs font-extrabold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">+15.2%</span>
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase">Brand Mentions</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <p className="text-2xl font-black text-slate-900">8.2K</p>
                  <span className="text-xs font-extrabold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">+22.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Footer */}
        <footer className="mt-12 pt-10 border-t-2 border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Column 1: Brand */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow-md">
                  <Zap className="w-5 h-5" />
                </div>
                <span className="text-lg font-black text-slate-900 tracking-tight">Social Dashboard</span>
              </div>
              <p className="text-xs font-semibold text-slate-500 leading-relaxed">
                Unified social media analytics and real-time statistics tracking for YouTube, Instagram, and TikTok creators.
              </p>
            </div>

            {/* Column 2: Connected APIs */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-3">Integrations</h4>
              <ul className="space-y-2 text-xs font-bold text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600"></span>
                  YouTube Data API v3
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-pink-600"></span>
                  Instagram Graph API
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  TikTok Display API
                </li>
              </ul>
            </div>

            {/* Column 3: Features */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-3">Features</h4>
              <ul className="space-y-2 text-xs font-bold text-slate-600">
                <li>OAuth 2.0 Direct Auth</li>
                <li>Real-Time Metric Sync</li>
                <li>Time-Series Visualizations</li>
                <li>Local State Persistence</li>
              </ul>
            </div>

            {/* Column 4: System Status */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-3">System Status</h4>
              <div className="bg-emerald-50 border-2 border-emerald-200 p-3.5 rounded-2xl">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-xs mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  All Systems Operational
                </div>
                <p className="text-[11px] font-semibold text-emerald-700">
                  APIs & OAuth endpoints connected and responding normally.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-slate-400">
            <p>© 2026 Social Analytics Dashboard. Built by <a href="https://rjviernes.tech" target="_blank" rel="noreferrer" className="hover:text-slate-900 cursor-pointer underline">Roel</a></p>
            <div className="flex items-center gap-4 text-slate-500">
              <span onClick={() => openLegalModal('privacy')} className="hover:text-slate-900 cursor-pointer">Privacy Policy</span>
              <span>•</span>
              <span onClick={() => openLegalModal('terms')} className="hover:text-slate-900 cursor-pointer">Terms of Service</span>
              <span>•</span>
              <span onClick={() => openLegalModal('privacy')} className="hover:text-slate-900 cursor-pointer">API Docs</span>
            </div>
          </div>
        </footer>

        {/* Connect Modal */}
        <ConnectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          platform={modalPlatform}
          onConnect={handleConnect}
        />

        {/* Legal Terms & Privacy Modal */}
        <LegalModal
          isOpen={isLegalOpen}
          onClose={() => setIsLegalOpen(false)}
          initialTab={legalTab}
        />
      </div>
    </div>
  );
}
