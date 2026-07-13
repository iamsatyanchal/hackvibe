import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import NotificationBell from '../components/ui/notification-bell';
import UserMenu from '../components/auth/UserMenu';
import { NavLink } from 'react-router-dom';
import { ChartNoAxesCombined, Calendar, Lightbulb, FolderOpen, TrendingUp, Plus, BarChart3, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell } from 'recharts';


/*
const StatCard = ({ label, value, change, changeType, icon: Icon }) => {
  const badgeColor = changeType === 'positive' ? 'bg-green-100 text-green-700' : changeType === 'negative' ? 'bg-red-100 text-red-700' : 'bg-muted-foreground';
  return (
    <div className="flex flex-col justify-between bg-background border border-border rounded-lg px-5 py-4 min-w-[180px]">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-5 w-5 text-primary" />
        <span className="text-base font-medium text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-foreground leading-tight">{value}</span>
        {change && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>{change}</span>
        )}
      </div>
    </div>
  );
};
*/

const StatCard = ({ label, value, change, changeType, icon: Icon }) => {
  const badgeColor =
    changeType === 'positive'
      ? 'text-green-500'
      : changeType === 'negative'
      ? 'text-red-500'
      : 'text-muted-foreground';

  const arrow = changeType === 'positive' ? '▲' : changeType === 'negative' ? '▼' : '';

  return (
    <div className="flex flex-col justify-center bg-background border rounded-lg px-5 py-4 min-w-[180px] shadow-black/10">
      {/* Row 1: Icon + Label */}
      <div className="flex items-center gap-2 text-foreground mb-1">
        <Icon className="h-5 w-5 text-primary" />
        <span className="text-base font-medium tracking-wide">{label}</span>
      </div>

      {/* Row 2: Value + Change (Inline) */}
      <div className="space-x-3 pt-1 ml-1 flex items-center justify-start font-semibold leading-tight">
      {value !== 'Nahi Kuch' && (
  <span>{value}</span>
)}
        {change && (
          <span className={`text-sm font-medium flex items-center gap-1 ${badgeColor}`}>
            <span className="text-base">{arrow}</span>
            {change}
            <span className="text-muted-foreground text ml-1">vs last week</span>
          </span>
        )}
      </div>
    </div>
  );
};



const Dashboard = () => {
  const { user } = useAuth();

  // Fetch tracking hackathons
  const { data: trackingHackathons = [], isLoading: loadingTracking } = useQuery({
    queryKey: ['tracking-hackathons', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const data = await apiRequest<Array<{ hackathon_id: string }>>('/registrations');
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch hackathons (user's registered)
  const { data: hackathons = [], isLoading: loadingHackathons } = useQuery({
    queryKey: ['user-hackathons', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const registrations = await apiRequest<Array<{ hackathon_id: string }>>('/registrations');
      if (!registrations?.length) return [];
      const hackathonIds = registrations.map(r => r.hackathon_id).join(',');
      const data = await apiRequest<any[]>(`/hackathons?ids=${encodeURIComponent(hackathonIds)}`);
      return (data || []).sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());
    },
    enabled: !!user,
  });

  // Fetch saved ideas
  const { data: savedIdeas = [], isLoading: loadingIdeas } = useQuery({
    queryKey: ['savedIdeas', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const data = await apiRequest<any[]>('/saved-ideas');
      return data || [];
    },
    enabled: !!user,
  });

  // Fetch notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const data = await apiRequest<any[]>('/notifications?limit=5');
      return data || [];
    },
    enabled: !!user,
  });

  // Stats
  const trackingCount = trackingHackathons.length;
  const generatedProjects = savedIdeas.length;
  const savedProjects = savedIdeas.length;
  const successRate = useMemo(() => {
    if (!savedIdeas.length) return '0%';
    const matches = savedIdeas.filter(i => (i.idea_data?.theme_match_percent || 0) > 80);
    return `${Math.round((matches.length / savedIdeas.length) * 100)}%`;
  }, [savedIdeas]);

  // Graph data: Languages and Project Levels
  const languageCounts = useMemo(() => {
    const langCount = {};
    savedIdeas.forEach(i => {
      (i.idea_data?.techStack || []).forEach(lang => {
        langCount[lang] = (langCount[lang] || 0) + 1;
      });
    });
    return Object.entries(langCount).map(([lang, count]) => ({ lang, count }));
  }, [savedIdeas]);

  const levelCounts = useMemo(() => {
    const levels = { Beginner: 0, Intermediate: 0, Advanced: 0, Expert: 0 };
    savedIdeas.forEach(i => {
      const lvl = i.idea_data?.difficulty || 'Intermediate';
      if (levels[lvl] !== undefined) levels[lvl]++;
    });
    return Object.entries(levels).map(([level, count]) => ({ level, count }));
  }, [savedIdeas]);

  // Recent
  const recentHackathons = hackathons.slice(0, 3);
  const recentIdeas = savedIdeas.slice(0, 3);

  return (
    <ProtectedRoute>
      <DashboardLayout>
      <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
        <div className="space-y-6 max-w-5xl mx-auto">
          {/* Welcome */}
          <div className="mb-2">
            <h1 className="text-xl text-foreground" style={{
              fontWeight: '500'
            }}>Welcome back, {user?.user_metadata?.name?.split(' ')[0] || 'Hacker'} {`:)`}</h1>
            <p className="pt-1 text-sm text-muted-foreground">Ready to turn your next hackathon into a winning masterpiece?</p>
          </div>

          {/* Stats Row 
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Tracking Hackathons" value={trackingCount} change={trackingCount > 0 ? `+${trackingCount}` : ''} changeType="positive" icon={Calendar} />
            <StatCard label="Generated Projects" value={generatedProjects} change={generatedProjects > 0 ? `+${generatedProjects}` : ''} changeType="positive" icon={Lightbulb} />
            <StatCard label="Saved Projects" value={savedProjects} change={savedProjects > 0 ? `+${savedProjects}` : ''} changeType="positive" icon={FolderOpen} />
            <StatCard label="Success Rate" value={successRate} change={successRate !== '0%' ? `+${successRate}` : ''} changeType="positive" icon={TrendingUp} />
          </div>
*/}
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
  <StatCard
    label="Tracking Hackathons"
    value={trackingCount}
    change={trackingCount > 0 ? `+${trackingCount}%` : ''}
    changeType="positive"
    icon={Calendar}
  />
  <StatCard
    label="Generated Projects"
    value={generatedProjects}
    change={generatedProjects > 0 ? `+${generatedProjects}%` : ''}
    changeType="positive"
    icon={Lightbulb}
  />
  <StatCard
    label="Saved Projects"
    value={savedProjects}
    change={savedProjects > 0 ? `+${savedProjects}%` : ''}
    changeType="positive"
    icon={FolderOpen}
  />
  <StatCard
    label="Success Rate"
    //value={successRate}
    value='Nahi Kuch'
    change={successRate !== '0%' ? `+${successRate}` : ''}
    changeType="positive"
    icon={ChartNoAxesCombined}
  />
</div>
          {/* Graphs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Languages Pie Chart */}
            <div className="bg-background border border-border rounded-lg px-5 py-4">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-primary" />
                <span className="text-base font-medium text-foreground">Most Used Tech Stacks – Saved Ideas</span>
              </div>
              
              <div className="flex h-[160px] items-center gap-2">
    {(() => {
                  const total = languageCounts.reduce((acc, curr) => acc + curr.count, 0);
                  const sortedLangs = [...languageCounts].sort((a, b) => b.count - a.count);
                  const topLangs = sortedLangs.slice(0, 11);
                  const otherLangs = sortedLangs.slice(11);
                  
                  const othersCount = otherLangs.reduce((acc, curr) => acc + curr.count, 0);
                  const processedLangs = othersCount > 0 
                    ? [...topLangs, { lang: 'Others', count: othersCount }]
                    : topLangs;

                  const chartData = processedLangs.map(item => ({
                    name: item.lang,
                    value: Number(((item.count / total) * 100).toFixed(1))
                  }));

                  const COLORS = [
  'hsl(261, 91%, 60%)',     // Vivid Purple
  'hsl(210, 100%, 56%)',    // Bright Blue
  'hsl(152, 100%, 40%)',    // Emerald Green
  'hsl(42, 100%, 50%)',     // Golden Yellow
  'hsl(350, 85%, 60%)',     // Rose Red
  'hsl(288, 60%, 65%)',     // Soft Lavender
  'hsl(16, 100%, 56%)',     // Vibrant Orange
  'hsl(196, 43%, 56%)',     // Cool Teal
  'hsl(330, 80%, 65%)',     // Hot Pink
  'hsl(122, 39%, 49%)',     // Muted Green
  'hsl(25, 78%, 55%)',      // Deep Peach
  'hsl(200, 15%, 55%)'      // Slate Gray (neutral but visible)
]
; return (
                    <>
  <div className="w-[140px] aspect-square">
    <ResponsiveContainer width="100%" height="100%">
      <RePieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={38}
          outerRadius={55}
          paddingAngle={2.5}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
        <Tooltip
          content={({ active, payload }) => {
            if (active && payload?.[0]) {
              return (
                <div className="bg-card border-border shadow-lg rounded-lg px-3 py-2 text-sm">
                  <p className="font-medium text-foreground">{payload[0].name}</p>
                  <p className="text-muted-foreground">{`${payload[0].value}%`}</p>
                </div>
              );
            }
            return null;
          }}
        />
      </RePieChart>
    </ResponsiveContainer>
  </div>

  {/* Legend */}
  <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-1.5 content-center max-w-[400px]">
    {[0, 1].map((colIndex) => (
      <div key={colIndex} className="space-y-1.5">
        {chartData
          .filter((_, i) => i % 2 === colIndex)
          .map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-2">
              <div
                className="w-2 h-2 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS[index * 2 + colIndex] }}
              />
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-xs text-foreground truncate">
                  {entry.name.replace(/\(.*$/, '').replace(/\bor\b.*$/, '').trim()}
                </span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {entry.value}%
                </span>
              </div>
            </div>
          ))}
      </div>
    ))}
  </div>
                    </>
                  );
                })()}
              </div>

            </div>

            {/* Project Levels Bar Chart */}
            <div className="bg-background border border-border rounded-lg px-5 py-4">
              <div className="flex items-center gap-2 mb-4">
                <PieChart className="h-5 w-5 text-primary" />
                <span className="text-base font-medium text-foreground">Project Levels – Saved Ideas </span>
              </div>
              <div className="h-[160px] w-full">
                <ResponsiveContainer width="108%" height="110%">
                  <BarChart
                    data={levelCounts}
                    style={{ marginLeft: '-2.5rem'}}
                  >
                    <XAxis 
                      dataKey="level"
                      interval={0}
                      tick={{ 
                        fill: 'darkgray',
                        fontSize: 12
                      }}
                      tickLine={false}
                    />
                    <YAxis 
                      tick={{ 
                        fill: 'darkgray',
                        fontSize: 12
                      }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload?.[0]) {
                          return (
                            <div className="bg-card border-border shadow-lg rounded-lg px-3 py-2 text-sm">
                              <p className="font-medium text-foreground">{label}</p>
                              <p className="text-muted-foreground">{`${payload[0].value} projects`}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar 
                      dataKey="count" 
                      radius={[4, 4, 0, 0]}
                      barSize={40}
                    >
                      {levelCounts.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={[
                       'var(--blue-500, #3B82F6)',
                    'var(--green-500, #22C55E)',
                    'var(--yellow-500, #EAB308)',
                    'var(--rose-500, #F43F5E)',
                          ][index]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>


          {/* Recent Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Recent Hackathons */}
            <div className="bg-background border border-border rounded-lg px-3 py-3">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-semibold text-foreground">Recent Hackathons</h2>
                <NavLink to="/hackathons" className="text-xs text-primary hover:underline">View all</NavLink>
              </div>
              <div className="divide-y divide-border">
                {recentHackathons.length === 0 && <div className="text-muted-foreground text-sm py-4">No hackathons yet</div>}
                {recentHackathons.map(hackathon => (
                  <NavLink
                    key={hackathon.id}
                    to={`/hackathon/${hackathon.id}`}
                    className="flex items-center justify-between py-2 hover:bg-accent/50 rounded transition-colors"
                  >
                    <div>
                      <h3 className="font-medium text-foreground text-sm">{hackathon.name}</h3>
                      <p className="text-xs text-muted-foreground">Ends {new Date(hackathon.end_date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${hackathon.status === 'active' ? 'bg-foreground text-background' : 'bg-muted-foreground text-background'}`}>{hackathon.status.charAt(0).toUpperCase() + hackathon.status.slice(1)}</span>
                      <p className="text-xs text-muted-foreground mt-1">{hackathon.participants || 0} participants</p>
                    </div>
                  </NavLink>
                ))}
              </div>
            </div>
            {/* Recent Projects */}
            <div className="bg-background border border-border rounded-lg px-3 py-3">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-base font-semibold text-foreground">Recent Projects</h2>
                <NavLink to="/projects" className="text-xs text-primary hover:underline">View all</NavLink>
              </div>
              <div className="divide-y divide-border">
                {recentIdeas.length === 0 && <div className="text-muted-foreground text-sm py-4">No projects yet</div>}
                {recentIdeas.map(idea => (
                  <NavLink
                    key={idea.id}
                    to={`/projects/${idea.id}`}
                    className="flex items-center justify-between py-2 hover:bg-accent/50 rounded transition-colors"
                  >
                    <div>
                      <h3 className="font-medium text-foreground text-sm">{idea.idea_data?.title}</h3>
                      <p className="text-xs text-muted-foreground">{new Date(idea.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-medium text-foreground">{idea.idea_data?.difficulty || 'Intermediate'}</span>
                    </div>
                  </NavLink>
                ))}
              </div>
            </div>
          </div>

  
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default Dashboard;
