export type PlatformType = 'youtube' | 'instagram' | 'tiktok';

export interface AccountInfo {
  id: string;
  platform: PlatformType;
  username: string;
  displayName: string;
  avatarUrl: string;
  followers: number;
  engagementRate: number; // e.g. 8.4 for 8.4%
  totalPosts: number;
  reach: number;
  connected: boolean;
  connectedAt?: string;
  lastSyncedAt?: string;
  accessToken?: string;
  apiKey?: string;
  channelId?: string;
  isDemo?: boolean;
}

export interface MetricSummary {
  totalFollowers: number;
  totalViews: number;
  avgEngagementRate: number;
  avgComments: number;
  followersChange: number;
  viewsChange: number;
  engagementChange: number;
  commentsChange: number;
}

export interface ChartDataPoint {
  date: string;
  youtube: number;
  tiktok: number;
  instagram: number;
}

export interface TopContentItem {
  id: string;
  title: string;
  views: number;
  platform: PlatformType;
  likes?: number;
  comments?: number;
}
