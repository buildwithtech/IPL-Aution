import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Award,
  Coins,
  PiggyBank,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { formatCurrency, formatTimeClock } from '../utils/formatters';
import StatCard from '../components/StatCard';
import TeamBadge from '../components/TeamBadge';
import EmptyState from '../components/EmptyState';

export default function BudgetManagementPage() {
  const { teamsWithStats, selectedTeam, selectTeam } = useAuction();

  const team = useMemo(
    () => teamsWithStats.find((t) => t.id === selectedTeam?.id) || teamsWithStats[0],
    [teamsWithStats, selectedTeam?.id]
  );

  const highestPurchase = useMemo(() => {
    if (!team || team.squadPlayers.length === 0) return null;
    return [...team.squadPlayers].sort(
      (a, b) => b.purchase_price - a.purchase_price
    )[0];
  }, [team]);

  if (!team) return null;

  const spentPercent = Math.min(
    100,
    Math.round((team.totalSpent / team.initial_purse) * 100)
  );
  const remainingSlots = Math.max(0, team.max_squad_size - team.squadCount);
  const avgPerRemainingSlot =
    remainingSlots > 0 ? team.remaining_purse / remainingSlots : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <TeamBadge team={team} size="lg" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
              Budget & Purse Management
            </h1>
            <p className="text-sm text-[#A0AEC0]">
              Live financial overview for {team.team_name} — updates automatically after every
              hammer
            </p>
          </div>
        </div>

        <select
          value={team.id}
          onChange={(e) => selectTeam(Number(e.target.value))}
          className="input-field w-auto text-sm"
          aria-label="Select franchise budget"
        >
          {teamsWithStats.map((t) => (
            <option key={t.id} value={t.id}>
              {t.team_name} ({formatCurrency(t.remaining_purse)} left)
            </option>
          ))}
        </select>
      </div>

      {/* 6 Required Budget KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <StatCard
          label="Initial Auction Purse"
          value={formatCurrency(team.initial_purse)}
          subtext="Configured franchise cap"
          icon={PiggyBank}
          accent="purple"
        />
        <StatCard
          label="Total Amount Spent"
          value={formatCurrency(team.totalSpent)}
          subtext={`${spentPercent}% of purse utilized`}
          icon={Coins}
          accent="danger"
        />
        <StatCard
          label="Remaining Purse"
          value={formatCurrency(team.remaining_purse)}
          subtext={`~${formatCurrency(avgPerRemainingSlot)} per open slot`}
          icon={Wallet}
          accent="success"
        />
        <StatCard
          label="Average Player Price"
          value={formatCurrency(team.avgPrice)}
          subtext="Across signed players"
          icon={TrendingUp}
          accent="gold"
        />
        <StatCard
          label="Highest Purchase"
          value={highestPurchase ? formatCurrency(highestPurchase.purchase_price) : '—'}
          subtext={highestPurchase ? highestPurchase.player_name : 'No signings yet'}
          icon={Award}
          accent="gold"
        />
        <StatCard
          label="Players Purchased"
          value={`${team.squadCount} / ${team.max_squad_size}`}
          subtext={`${remainingSlots} slots remaining`}
          icon={Users}
          accent="purple"
        />
      </div>

      {/* Purse Utilization Bar */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-display font-bold text-white">
              Purse Utilization Breakdown
            </h2>
            <p className="text-xs text-[#A0AEC0]">
              Track capital deployed vs liquid bidding capacity
            </p>
          </div>
          <span className="font-mono text-sm font-bold text-[#F5B942]">
            {spentPercent}% Committed
          </span>
        </div>

        <div className="w-full h-4 rounded-full bg-white/10 overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-[#7957FF] to-[#F5B942] transition-all duration-500"
            style={{ width: `${spentPercent}%` }}
          />
        </div>

        <div className="flex justify-between text-xs font-mono text-[#A0AEC0]">
          <span>Spent: {formatCurrency(team.totalSpent)}</span>
          <span>Available: {formatCurrency(team.remaining_purse)}</span>
        </div>
      </div>

      {/* Purchase Ledger */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-white">
            Franchise Acquisition Ledger
          </h2>
          <Link
            to="/auction"
            className="text-xs font-semibold text-[#7957FF] hover:text-[#A992FF] inline-flex items-center gap-1"
          >
            Auction Room <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {team.squadPlayers.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No Transactions Recorded"
            description="Once your franchise wins a bid in the auction room, every signing and purse deduction will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-[#A0AEC0]">
                  <th className="py-3 pr-4">Player</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Origin</th>
                  <th className="py-3 pr-4 text-right">Base Price</th>
                  <th className="py-3 pr-4 text-right">Final Price</th>
                  <th className="py-3 text-right">Purchased At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[...team.squadPlayers]
                  .sort((a, b) => b.purchase_price - a.purchase_price)
                  .map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 font-semibold text-white">{p.player_name}</td>
                      <td className="py-3 pr-4 text-[#A0AEC0]">{p.role}</td>
                      <td className="py-3 pr-4 text-[#A0AEC0]">
                        {p.nationality} {p.is_overseas ? '(OS)' : ''}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-[#A0AEC0]">
                        {formatCurrency(p.base_price)}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-bold text-[#10B981]">
                        {formatCurrency(p.purchase_price)}
                      </td>
                      <td className="py-3 text-right font-mono text-xs text-[#A0AEC0]">
                        {formatTimeClock(p.purchasedAt)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
