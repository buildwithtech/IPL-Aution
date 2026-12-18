import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Gavel, Globe, Shield, Users, Wallet } from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { formatCurrency, getCountryFlag } from '../utils/formatters';
import TeamBadge from '../components/TeamBadge';
import StatCard from '../components/StatCard';
import PlayerAvatar from '../components/PlayerAvatar';
import EmptyState from '../components/EmptyState';

const ROLE_GROUPS = [
  { role: 'Batsman', title: 'Batsmen', color: '#7957FF' },
  { role: 'Bowler', title: 'Bowlers', color: '#10B981' },
  { role: 'All-rounder', title: 'All-Rounders', color: '#F5B942' },
  { role: 'Wicketkeeper', title: 'Wicketkeepers', color: '#0EA5E9' },
];

export default function MySquadPage() {
  const { teamsWithStats, selectedTeam, selectTeam } = useAuction();

  const team = useMemo(
    () => teamsWithStats.find((t) => t.id === selectedTeam?.id) || teamsWithStats[0],
    [teamsWithStats, selectedTeam?.id]
  );

  const chartData = useMemo(() => {
    if (!team) return [];
    return ROLE_GROUPS.map((g) => ({
      name: g.title,
      value: team.roleCounts[g.role] || 0,
      color: g.color,
    })).filter((d) => d.value > 0);
  }, [team]);

  const squadStrength = useMemo(() => {
    if (!team || team.squadCount === 0) return { score: 0, label: 'Empty Roster' };
    const avgRating =
      team.squadPlayers.reduce((sum, p) => sum + (p.rating || 80), 0) / team.squadCount;
    const balanceBonus = Object.values(team.roleCounts).filter((c) => c > 0).length * 2.5;
    const score = Math.min(99, Math.round(avgRating * 0.9 + balanceBonus));
    const label =
      score >= 88
        ? 'Championship Contender'
        : score >= 78
        ? 'Balanced Core'
        : 'Building Phase';
    return { score, label };
  }, [team]);

  if (!team) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header + Team Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <TeamBadge team={team} size="lg" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
              {team.team_name} — Squad Hub
            </h1>
            <p className="text-sm text-[#A0AEC0]">
              {team.squadCount} of {team.max_squad_size} squad slots filled •{' '}
              {squadStrength.label}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={team.id}
            onChange={(e) => selectTeam(Number(e.target.value))}
            className="input-field w-auto text-sm"
            aria-label="Inspect franchise squad"
          >
            {teamsWithStats.map((t) => (
              <option key={t.id} value={t.id}>
                {t.team_name} ({t.squadCount})
              </option>
            ))}
          </select>
          <Link to="/auction" className="btn-primary text-sm">
            <Gavel className="w-4 h-4" /> Bid More Players
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Squad Cost"
          value={formatCurrency(team.totalSpent)}
          subtext={`Of ${formatCurrency(team.initial_purse)} purse`}
          icon={Wallet}
          accent="purple"
        />
        <StatCard
          label="Remaining Purse"
          value={formatCurrency(team.remaining_purse)}
          subtext="Available to bid"
          icon={Shield}
          accent="gold"
        />
        <StatCard
          label="Indian Players"
          value={team.indianCount}
          subtext="Domestic core"
          icon={Users}
          accent="success"
        />
        <StatCard
          label="Overseas Players"
          value={`${team.overseasCount} / ${team.max_overseas}`}
          subtext="Max cap enforced"
          icon={Globe}
          accent="purple"
        />
        <StatCard
          label="Squad Strength"
          value={`${squadStrength.score}/100`}
          subtext={squadStrength.label}
          icon={Shield}
          accent="gold"
        />
      </div>

      {team.squadCount === 0 ? (
        <EmptyState
          icon={Users}
          title={`${team.short_name} Has No Purchased Players Yet`}
          description="Enter the Auction Room and win bids to populate your Batsmen, Bowlers, All-rounders, and Wicketkeepers."
          action={
            <Link to="/auction" className="btn-primary text-sm">
              <Gavel className="w-4 h-4" /> Go to Auction Dashboard
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Role Breakdown Visualization */}
          <div className="lg:col-span-4 glass-card p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">
              Squad Composition
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1220',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#FFFFFF',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {ROLE_GROUPS.map((g) => (
                <div
                  key={g.role}
                  className="p-2.5 rounded-xl bg-[#0B1220]/80 border border-white/5 flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 text-[#A0AEC0]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: g.color }}
                    />
                    {g.title}
                  </span>
                  <span className="font-mono font-bold text-white">
                    {team.roleCounts[g.role] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Categorized Squad Lists */}
          <div className="lg:col-span-8 space-y-5">
            {ROLE_GROUPS.map((group) => {
              const members = team.squadPlayers.filter((p) => p.role === group.role);
              return (
                <div key={group.role} className="glass-card p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: group.color }}
                      />
                      {group.title}
                    </h3>
                    <span className="text-xs font-mono text-[#A0AEC0]">
                      {members.length} player{members.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {members.length === 0 ? (
                    <p className="text-xs text-[#A0AEC0] py-2">
                      No {group.title.toLowerCase()} signed yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {members.map((player) => (
                        <div
                          key={player.id}
                          className="p-3.5 rounded-xl bg-[#0B1220]/80 border border-white/10 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <PlayerAvatar
                              name={player.player_name}
                              role={player.role}
                              jerseyNumber={player.jersey_number}
                              imageUrl={player.image_url}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">
                                {player.player_name}
                              </p>
                              <p className="text-[11px] text-[#A0AEC0]">
                                {getCountryFlag(player.nationality)} {player.nationality}
                                {player.is_overseas ? ' (OS)' : ''}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono text-sm font-bold text-[#10B981]">
                              {formatCurrency(player.purchase_price)}
                            </p>
                            <p className="text-[10px] text-[#A0AEC0]">
                              Base {formatCurrency(player.base_price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
