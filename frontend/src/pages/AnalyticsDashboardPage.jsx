import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Gavel } from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import EmptyState from '../components/EmptyState';

const TOOLTIP_STYLE = {
  backgroundColor: '#0B1220',
  borderColor: 'rgba(255,255,255,0.15)',
  borderRadius: '12px',
  color: '#FFFFFF',
  fontSize: '12px',
};

const ROLE_COLORS = {
  Batsman: '#7957FF',
  Bowler: '#10B981',
  'All-rounder': '#F5B942',
  Wicketkeeper: '#0EA5E9',
};

export default function AnalyticsDashboardPage() {
  const { state, teamsWithStats } = useAuction();

  const soldRecords = useMemo(
    () => state.purchases.filter((p) => p.status === 'sold'),
    [state.purchases]
  );

  // 1. Team Spending Comparison & 4. Team Purse Utilization
  const teamSpendingData = useMemo(
    () =>
      teamsWithStats.map((t) => ({
        name: t.short_name,
        spent: Number(t.totalSpent.toFixed(2)),
        remaining: Number(t.remaining_purse.toFixed(2)),
        players: t.squadCount,
        color: t.primary_color,
      })),
    [teamsWithStats]
  );

  // 2. Player Role Distribution (sold players)
  const roleDistributionData = useMemo(() => {
    const counts = { Batsman: 0, Bowler: 0, 'All-rounder': 0, Wicketkeeper: 0 };
    soldRecords.forEach((r) => {
      if (counts[r.role] !== undefined) counts[r.role] += 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value, color: ROLE_COLORS[name] }))
      .filter((d) => d.value > 0);
  }, [soldRecords]);

  // 3. Indian vs Overseas Distribution across teams
  const originDistributionData = useMemo(
    () =>
      teamsWithStats.map((t) => ({
        name: t.short_name,
        Indian: t.indianCount,
        Overseas: t.overseasCount,
      })),
    [teamsWithStats]
  );

  // 5. Most Expensive Players
  const expensivePlayersData = useMemo(
    () =>
      [...soldRecords]
        .sort((a, b) => b.purchasePrice - a.purchasePrice)
        .slice(0, 8)
        .map((r) => ({
          name: `${r.playerName.split(' ')[0]} (${r.teamShortName})`,
          price: r.purchasePrice,
        })),
    [soldRecords]
  );

  // 6. Squad Composition across teams
  const squadCompositionData = useMemo(
    () =>
      teamsWithStats.map((t) => ({
        name: t.short_name,
        Batsman: t.roleCounts.Batsman,
        Bowler: t.roleCounts.Bowler,
        'All-rounder': t.roleCounts['All-rounder'],
        Wicketkeeper: t.roleCounts.Wicketkeeper,
      })),
    [teamsWithStats]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7957FF]/15 border border-[#7957FF]/30 text-xs font-semibold text-[#C4B5FD] mb-2">
            <BarChart3 className="w-3.5 h-3.5" /> Powered by Stored Auction Data
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
            Auction Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#A0AEC0]">
            Real-time Recharts visualizations computed directly from completed auction bids and
            squad records
          </p>
        </div>

        <Link to="/auction" className="btn-primary text-sm self-start">
          <Gavel className="w-4 h-4" /> Back to Auction Room
        </Link>
      </div>

      {soldRecords.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Auction Sales Data Yet"
          description="Analytics charts populate automatically from actual stored auction data as soon as the first player is sold."
          action={
            <Link to="/auction" className="btn-primary text-sm">
              <Gavel className="w-4 h-4" /> Start Bidding in Auction Room
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Team Spending Comparison */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Team Spending Comparison (₹ Cr)
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamSpendingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#A0AEC0" fontSize={11} />
                  <YAxis stroke="#A0AEC0" fontSize={11} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="spent" name="Spent (₹ Cr)" radius={[6, 6, 0, 0]}>
                    {teamSpendingData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Team Purse Utilization */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Team Purse Utilization (Spent vs Remaining)
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamSpendingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#A0AEC0" fontSize={11} />
                  <YAxis stroke="#A0AEC0" fontSize={11} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="spent" stackId="a" name="Spent (₹ Cr)" fill="#7957FF" />
                  <Bar
                    dataKey="remaining"
                    stackId="a"
                    name="Remaining (₹ Cr)"
                    fill="#10B981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Player Role Distribution */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Sold Player Role Distribution
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleDistributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={4}
                    label
                  >
                    {roleDistributionData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Indian vs Overseas Distribution */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Indian vs Overseas Distribution by Franchise
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={originDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#A0AEC0" fontSize={11} />
                  <YAxis stroke="#A0AEC0" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="Indian" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Overseas" fill="#F5B942" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Most Expensive Players */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Most Expensive Signings (₹ Cr)
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expensivePlayersData} layout="vertical" margin={{ left: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis type="number" stroke="#A0AEC0" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="#A0AEC0" fontSize={11} width={110} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="price" name="Price (₹ Cr)" fill="#F5B942" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 6: Squad Composition Comparison */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Squad Composition Across Franchises
            </h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={squadCompositionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#A0AEC0" fontSize={11} />
                  <YAxis stroke="#A0AEC0" fontSize={11} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="Batsman" stackId="roles" fill="#7957FF" />
                  <Bar dataKey="Bowler" stackId="roles" fill="#10B981" />
                  <Bar dataKey="All-rounder" stackId="roles" fill="#F5B942" />
                  <Bar
                    dataKey="Wicketkeeper"
                    stackId="roles"
                    fill="#0EA5E9"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
