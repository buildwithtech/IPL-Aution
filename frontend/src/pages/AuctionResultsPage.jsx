import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Award,
  CheckCircle2,
  Coins,
  Search,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { formatCurrency } from '../utils/formatters';
import StatCard from '../components/StatCard';
import TeamBadge from '../components/TeamBadge';
import EmptyState from '../components/EmptyState';

export default function AuctionResultsPage() {
  const { state, teamsWithStats } = useAuction();
  const [activeTab, setActiveTab] = useState('sold'); // sold | unsold | teams | top
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('price_desc');

  const soldList = useMemo(
    () => state.purchases.filter((p) => p.status === 'sold'),
    [state.purchases]
  );
  const unsoldList = useMemo(
    () => state.players.filter((p) => p.availability_status === 'unsold'),
    [state.players]
  );

  const totalAuctionSpending = useMemo(
    () => soldList.reduce((acc, item) => acc + item.purchasePrice, 0),
    [soldList]
  );

  const topBuys = useMemo(
    () => [...soldList].sort((a, b) => b.purchasePrice - a.purchasePrice).slice(0, 10),
    [soldList]
  );

  const filteredSold = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = soldList.filter(
      (item) =>
        !q ||
        item.playerName.toLowerCase().includes(q) ||
        (item.teamName || '').toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q)
    );
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.purchasePrice - a.purchasePrice);
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.purchasePrice - b.purchasePrice);
    return [...list].sort((a, b) => a.playerName.localeCompare(b.playerName));
  }, [soldList, search, sortBy]);

  const filteredUnsold = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = unsoldList.filter(
      (p) =>
        !q ||
        p.player_name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.nationality.toLowerCase().includes(q)
    );
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.base_price - a.base_price);
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.base_price - b.base_price);
    return [...list].sort((a, b) => a.player_name.localeCompare(b.player_name));
  }, [unsoldList, search, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
            Auction Results & Summary
          </h1>
          <p className="mt-1 text-sm text-[#A0AEC0]">
            Complete ledger of sold signings, unsold players, team-wise rosters, and top buys
          </p>
        </div>
        <Link to="/analytics" className="btn-primary text-sm self-start">
          View Visual Analytics →
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Total Auction Spending"
          value={formatCurrency(totalAuctionSpending)}
          subtext="Across all franchises"
          icon={Coins}
          accent="gold"
        />
        <StatCard
          label="Players Sold"
          value={soldList.length}
          subtext="Successfully hammered"
          icon={CheckCircle2}
          accent="success"
        />
        <StatCard
          label="Unsold Players"
          value={unsoldList.length}
          subtext="Available for re-auction"
          icon={XCircle}
          accent="danger"
        />
        <StatCard
          label="Highest Signing"
          value={topBuys[0] ? formatCurrency(topBuys[0].purchasePrice) : '—'}
          subtext={topBuys[0] ? `${topBuys[0].playerName} (${topBuys[0].teamShortName})` : 'None yet'}
          icon={Award}
          accent="purple"
        />
      </div>

      {/* Controls: Tabs + Search + Sort */}
      <div className="glass-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'sold', label: `Sold (${soldList.length})` },
            { id: 'unsold', label: `Unsold (${unsoldList.length})` },
            { id: 'teams', label: 'Team-Wise Purchases' },
            { id: 'top', label: 'Highest-Priced Players' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === t.id
                  ? 'bg-[#7957FF] text-white'
                  : 'bg-white/5 text-[#A0AEC0] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(activeTab === 'sold' || activeTab === 'unsold') && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player or team..."
                className="input-field pl-9 py-2 text-xs w-56"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#A0AEC0]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field py-2 text-xs w-auto"
                aria-label="Sort results"
              >
                <option value="price_desc">Price: High to Low</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Sold Players List */}
      {activeTab === 'sold' && (
        <div className="glass-card p-6">
          {filteredSold.length === 0 ? (
            <EmptyState
              icon={Trophy}
              title="No Sold Players Found"
              description="Start bidding in the auction room or clear your search filter."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase text-[#A0AEC0]">
                    <th className="py-3 pr-4">Player</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Nationality</th>
                    <th className="py-3 pr-4">Winning Franchise</th>
                    <th className="py-3 text-right">Winning Bid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredSold.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 font-semibold text-white">{item.playerName}</td>
                      <td className="py-3 pr-4 text-[#A0AEC0]">{item.role}</td>
                      <td className="py-3 pr-4 text-[#A0AEC0]">{item.nationality}</td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.teamColor }}
                          />
                          {item.teamName}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-[#10B981]">
                        {formatCurrency(item.purchasePrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Unsold Players List */}
      {activeTab === 'unsold' && (
        <div className="glass-card p-6">
          {filteredUnsold.length === 0 ? (
            <EmptyState
              icon={XCircle}
              title="No Unsold Players"
              description="Any player who passes without a bid will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUnsold.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-[#0B1220]/80 border border-[#EF4444]/25 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-white">{p.player_name}</p>
                    <p className="text-xs text-[#A0AEC0]">
                      {p.role} • {p.nationality}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs text-[#F5B942]">
                      Base {formatCurrency(p.base_price)}
                    </p>
                    <span className="text-[10px] font-bold text-[#EF4444]">UNSOLD</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Team-Wise Purchases */}
      {activeTab === 'teams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teamsWithStats.map((t) => (
            <div key={t.id} className="glass-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TeamBadge team={t} size="md" />
                  <div>
                    <h3 className="font-display font-bold text-white">{t.team_name}</h3>
                    <p className="text-xs text-[#A0AEC0]">
                      {t.squadCount} signed • Spent {formatCurrency(t.totalSpent)}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#F5B942]">
                  {formatCurrency(t.remaining_purse)} left
                </span>
              </div>

              {t.squadPlayers.length === 0 ? (
                <p className="text-xs text-[#A0AEC0] py-2">No purchases yet.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {t.squadPlayers.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#0B1220]/80 border border-white/5"
                    >
                      <span className="font-semibold text-white">
                        {p.player_name}{' '}
                        <span className="text-[#A0AEC0] font-normal">({p.role})</span>
                      </span>
                      <span className="font-mono font-bold text-[#10B981]">
                        {formatCurrency(p.purchase_price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Highest-Priced Leaderboard */}
      {activeTab === 'top' && (
        <div className="glass-card p-6 space-y-3">
          {topBuys.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No Top Buys Yet"
              description="Complete player sales in the auction room to populate the highest-priced signings leaderboard."
            />
          ) : (
            topBuys.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 rounded-xl bg-[#0B1220]/80 border border-white/10"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-sm ${
                      idx === 0
                        ? 'bg-[#F5B942]/20 text-[#F5B942]'
                        : 'bg-white/5 text-[#A0AEC0]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="font-display font-bold text-white">{item.playerName}</p>
                    <p className="text-xs text-[#A0AEC0]">
                      {item.role} • {item.teamName}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-lg font-extrabold text-[#10B981]">
                  {formatCurrency(item.purchasePrice)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
