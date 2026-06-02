import { useState } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Users, Eye, Heart, MessageCircle, Share2, Youtube, Instagram } from 'lucide-react';

// Mock data for charts
const engagementData = [
  { date: 'Apr 1', youtube: 4200, tiktok: 8500, instagram: 6300 },
  { date: 'Apr 8', youtube: 5100, tiktok: 9200, instagram: 7100 },
  { date: 'Apr 15', youtube: 4800, tiktok: 11500, instagram: 8200 },
  { date: 'Apr 22', youtube: 6200, tiktok: 13200, instagram: 9500 },
  { date: 'Apr 29', youtube: 7500, tiktok: 15800, instagram: 11200 },
  { date: 'May 6', youtube: 8200, tiktok: 17500, instagram: 12800 },
];

const viewsData = [
  { date: 'Apr 1', youtube: 125000, tiktok: 89000, instagram: 45000 },
  { date: 'Apr 8', youtube: 142000, tiktok: 105000, instagram: 52000 },
  { date: 'Apr 15', youtube: 138000, tiktok: 128000, instagram: 61000 },
  { date: 'Apr 22', youtube: 165000, tiktok: 152000, instagram: 68000 },
  { date: 'Apr 29', youtube: 182000, tiktok: 178000, instagram: 75000 },
  { date: 'May 6', youtube: 195000, tiktok: 205000, instagram: 82000 },
];

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  color: string;
}

function MetricCard({ title, value, change, icon, color }: MetricCardProps) {
  const isPositive = change >= 0;

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl mb-2">{value}</p>
          <div className="flex items-center gap-1">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-green-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-600" />
            )}
            <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{change}%
            </span>
            <span className="text-sm text-gray-500 ml-1">vs last week</span>
          </div>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface PlatformStatsProps {
  platform: string;
  followers: string;
  engagement: string;
  posts: number;
  reach: string;
  color: string;
  icon: React.ReactNode;
}

function PlatformStats({ platform, followers, engagement, posts, reach, color, icon }: PlatformStatsProps) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-lg ${color}`}>
          {icon}
        </div>
        <h3 className="text-xl">{platform}</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-600">Followers</p>
          <p className="text-2xl">{followers}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Engagement Rate</p>
          <p className="text-2xl">{engagement}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Total Posts</p>
          <p className="text-2xl">{posts}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Reach</p>
          <p className="text-2xl">{reach}</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [timeRange, setTimeRange] = useState('6weeks');

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-[1400px] mx-auto bg-white rounded-2xl shadow-lg p-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-4xl mb-2">Social Media Analytics</h1>
            <p className="text-gray-600">Track your performance across YouTube, TikTok, and Instagram</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 justify-end">
            <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50">
              <Instagram className="w-4 h-4 text-pink-600" />
              Instagram Login
            </button>
            <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50">
              <Youtube className="w-4 h-4 text-red-600" />
              YouTube Login
            </button>
            <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50">
              <svg className="w-4 h-4 text-black" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
              TikTok Login
            </button>
          </div>
        </div>

        {/* Time Range Selector */}
        <div className="mb-6 flex gap-2">
          {['7days', '30days', '6weeks', '3months'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {range === '7days' ? '7 Days' : range === '30days' ? '30 Days' : range === '6weeks' ? '6 Weeks' : '3 Months'}
            </button>
          ))}
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Followers"
            value="2.4M"
            change={12.5}
            icon={<Users className="w-6 h-6 text-blue-600" />}
            color="bg-blue-100"
          />
          <MetricCard
            title="Total Views"
            value="482K"
            change={18.2}
            icon={<Eye className="w-6 h-6 text-purple-600" />}
            color="bg-purple-100"
          />
          <MetricCard
            title="Engagement Rate"
            value="8.4%"
            change={5.3}
            icon={<Heart className="w-6 h-6 text-pink-600" />}
            color="bg-pink-100"
          />
          <MetricCard
            title="Avg. Comments"
            value="1,247"
            change={-2.1}
            icon={<MessageCircle className="w-6 h-6 text-green-600" />}
            color="bg-green-100"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          {/* Views Chart */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl mb-4">Total Views Over Time</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={viewsData}>
                <defs>
                  <linearGradient id="colorYoutube" x1="0" y1="0" x2="0" y2="1">
                    <stop key="youtube-start" offset="5%" stopColor="#FF0000" stopOpacity={0.3}/>
                    <stop key="youtube-end" offset="95%" stopColor="#FF0000" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTiktok" x1="0" y1="0" x2="0" y2="1">
                    <stop key="tiktok-start" offset="5%" stopColor="#000000" stopOpacity={0.3}/>
                    <stop key="tiktok-end" offset="95%" stopColor="#000000" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorInstagram" x1="0" y1="0" x2="0" y2="1">
                    <stop key="instagram-start" offset="5%" stopColor="#E4405F" stopOpacity={0.3}/>
                    <stop key="instagram-end" offset="95%" stopColor="#E4405F" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Legend />
                <Area key="area-youtube" type="monotone" dataKey="youtube" stroke="#FF0000" fillOpacity={1} fill="url(#colorYoutube)" name="YouTube" />
                <Area key="area-tiktok" type="monotone" dataKey="tiktok" stroke="#000000" fillOpacity={1} fill="url(#colorTiktok)" name="TikTok" />
                <Area key="area-instagram" type="monotone" dataKey="instagram" stroke="#E4405F" fillOpacity={1} fill="url(#colorInstagram)" name="Instagram" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement Chart */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="text-xl mb-4">Engagement Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Legend />
                <Line key="line-youtube" type="monotone" dataKey="youtube" stroke="#FF0000" strokeWidth={3} name="YouTube" />
                <Line key="line-tiktok" type="monotone" dataKey="tiktok" stroke="#000000" strokeWidth={3} name="TikTok" />
                <Line key="line-instagram" type="monotone" dataKey="instagram" stroke="#E4405F" strokeWidth={3} name="Instagram" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <PlatformStats
            platform="YouTube"
            followers="1.2M"
            engagement="6.8%"
            posts={156}
            reach="2.1M"
            color="bg-red-100"
            icon={<Youtube className="w-5 h-5 text-red-600" />}
          />
          <PlatformStats
            platform="TikTok"
            followers="850K"
            engagement="12.4%"
            posts={342}
            reach="3.5M"
            color="bg-gray-900"
            icon={
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            }
          />
          <PlatformStats
            platform="Instagram"
            followers="350K"
            engagement="9.2%"
            posts={428}
            reach="1.8M"
            color="bg-pink-100"
            icon={<Instagram className="w-5 h-5 text-pink-600" />}
          />
        </div>

        {/* Bottom Metrics */}
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg">Top Performing Content</h3>
              <Youtube className="w-5 h-5 text-red-600" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm">How to Build a SaaS App</span>
                <span className="text-sm">524K views</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm">UI Design Tutorial</span>
                <span className="text-sm">412K views</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm">React Best Practices</span>
                <span className="text-sm">385K views</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg">Audience Demographics</h3>
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">18-24 years</span>
                  <span className="text-sm">35%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '35%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">25-34 years</span>
                  <span className="text-sm">42%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '42%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">35-44 years</span>
                  <span className="text-sm">23%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-pink-600 h-2 rounded-full" style={{ width: '23%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg">Shares & Mentions</h3>
              <Share2 className="w-5 h-5 text-green-600" />
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Shares</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl">24.5K</p>
                  <span className="text-sm text-green-600">+15.2%</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Brand Mentions</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl">8.2K</p>
                  <span className="text-sm text-green-600">+22.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
