import { AccountInfo, ChartDataPoint, MetricSummary, PlatformType } from '../types/social';
import { fetchYouTubeData } from './youtubeService';
import { fetchInstagramData } from './instagramService';
import { fetchTikTokData } from './tiktokService';

const STORAGE_KEY = 'sm_dashboard_connected_accounts_v1';

export const DEFAULT_ACCOUNTS: Record<PlatformType, AccountInfo> = {
  youtube: {
    id: 'yt_default',
    platform: 'youtube',
    username: '@TechPulse_YT',
    displayName: 'YouTube Creator',
    avatarUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=150',
    followers: 1200000,
    engagementRate: 6.8,
    totalPosts: 156,
    reach: 2100000,
    connected: false, // Default: not logged in until user connects
    isDemo: true
  },
  tiktok: {
    id: 'tt_default',
    platform: 'tiktok',
    username: '@trending_viral',
    displayName: 'TikTok Creator',
    avatarUrl: 'https://images.unsplash.com/photo-1596558450255-7c0b7be9d56a?w=150',
    followers: 850000,
    engagementRate: 12.4,
    totalPosts: 342,
    reach: 3500000,
    connected: false,
    isDemo: true
  },
  instagram: {
    id: 'ig_default',
    platform: 'instagram',
    username: '@creative_studio',
    displayName: 'Instagram Creator',
    avatarUrl: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?w=150',
    followers: 350000,
    engagementRate: 9.2,
    totalPosts: 428,
    reach: 1800000,
    connected: false,
    isDemo: true
  }
};

export function getStoredAccounts(): Record<PlatformType, AccountInfo> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        youtube: { ...DEFAULT_ACCOUNTS.youtube, ...parsed.youtube },
        tiktok: { ...DEFAULT_ACCOUNTS.tiktok, ...parsed.tiktok },
        instagram: { ...DEFAULT_ACCOUNTS.instagram, ...parsed.instagram }
      };
    }
  } catch (e) {
    console.error('Failed to load accounts from localStorage', e);
  }
  return DEFAULT_ACCOUNTS;
}

export function saveStoredAccounts(accounts: Record<PlatformType, AccountInfo>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.error('Failed to save accounts to localStorage', e);
  }
}

export async function connectSocialAccount(
  platform: PlatformType,
  tokenOrKey: string,
  handleOrUsername?: string
): Promise<AccountInfo> {
  let updatedAccount: AccountInfo;

  if (platform === 'youtube') {
    updatedAccount = await fetchYouTubeData(tokenOrKey, handleOrUsername);
  } else if (platform === 'instagram') {
    updatedAccount = await fetchInstagramData(tokenOrKey, handleOrUsername);
  } else {
    updatedAccount = await fetchTikTokData(tokenOrKey, handleOrUsername);
  }

  const currentAccounts = getStoredAccounts();
  currentAccounts[platform] = updatedAccount;
  saveStoredAccounts(currentAccounts);

  return updatedAccount;
}

export function disconnectSocialAccount(platform: PlatformType): Record<PlatformType, AccountInfo> {
  const currentAccounts = getStoredAccounts();
  currentAccounts[platform] = {
    ...DEFAULT_ACCOUNTS[platform],
    connected: false
  };
  saveStoredAccounts(currentAccounts);
  return currentAccounts;
}

export function computeOverallMetrics(accounts: Record<PlatformType, AccountInfo>): MetricSummary {
  const connectedPlatforms = (Object.keys(accounts) as PlatformType[]).filter(p => accounts[p].connected);
  
  if (connectedPlatforms.length === 0) {
    return {
      totalFollowers: 0,
      totalViews: 0,
      avgEngagementRate: 0,
      avgComments: 0,
      followersChange: 0,
      viewsChange: 0,
      engagementChange: 0,
      commentsChange: 0
    };
  }

  let totalFollowers = 0;
  let totalReachViews = 0;
  let engagementSum = 0;
  let totalPosts = 0;

  connectedPlatforms.forEach(p => {
    const acc = accounts[p];
    totalFollowers += acc.followers;
    totalReachViews += acc.reach;
    engagementSum += acc.engagementRate;
    totalPosts += acc.totalPosts;
  });

  const avgEngagementRate = Number((engagementSum / connectedPlatforms.length).toFixed(1));
  const estimatedComments = Math.round((totalFollowers * (avgEngagementRate / 100)) / 15);

  return {
    totalFollowers,
    totalViews: totalReachViews,
    avgEngagementRate,
    avgComments: estimatedComments,
    followersChange: 12.5,
    viewsChange: 18.2,
    engagementChange: 5.3,
    commentsChange: -2.1
  };
}

export function generateTimeSeriesData(accounts: Record<PlatformType, AccountInfo>, timeRange: string): { viewsData: ChartDataPoint[]; engagementData: ChartDataPoint[] } {
  const dates = timeRange === '7days' 
    ? ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today']
    : timeRange === '30days'
    ? ['Week 1', 'Week 2', 'Week 3', 'Week 4']
    : timeRange === '3months'
    ? ['Month 1', 'Month 2', 'Month 3']
    : ['Apr 1', 'Apr 8', 'Apr 15', 'Apr 22', 'Apr 29', 'May 6']; // 6weeks

  const multipliers = [0.65, 0.72, 0.81, 0.88, 0.94, 1.0];

  const viewsData: ChartDataPoint[] = dates.map((date, idx) => {
    const m = multipliers[idx % multipliers.length];
    return {
      date,
      youtube: accounts.youtube.connected ? Math.round(accounts.youtube.reach * 0.1 * m) : 0,
      tiktok: accounts.tiktok.connected ? Math.round(accounts.tiktok.reach * 0.12 * m) : 0,
      instagram: accounts.instagram.connected ? Math.round(accounts.instagram.reach * 0.08 * m) : 0
    };
  });

  const engagementData: ChartDataPoint[] = dates.map((date, idx) => {
    const m = multipliers[idx % multipliers.length];
    return {
      date,
      youtube: accounts.youtube.connected ? Math.round(accounts.youtube.followers * 0.006 * m) : 0,
      tiktok: accounts.tiktok.connected ? Math.round(accounts.tiktok.followers * 0.018 * m) : 0,
      instagram: accounts.instagram.connected ? Math.round(accounts.instagram.followers * 0.012 * m) : 0
    };
  });

  return { viewsData, engagementData };
}
