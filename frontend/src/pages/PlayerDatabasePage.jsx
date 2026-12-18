import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, FileSpreadsheet, Filter, Globe, Search, Sparkles } from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { formatCurrency, getCountryFlag, getRoleBadgeStyle } from '../utils/formatters';
import PlayerAvatar from '../components/PlayerAvatar';
import PlayerModal from '../components/PlayerModal';
import ImportStatsModal from '../components/ImportStatsModal';
import EmptyState from '../components/EmptyState';

export default function PlayerDatabasePage() {
  const { state, loadNextPlayer } = useAuction();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [originFilter, setOriginFilter] = useState('All');
  const [priceRange, setPriceRange] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const teamMap = useMemo(
    () => Object.fromEntries(state.teams.map((t) => [t.id, t])),
    [state.teams]
  );

  const filteredPlayers = useMemo(() => {
    return state.players.filter((p) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !p.player_name.toLowerCase().includes(q) &&
        !p.nationality.toLowerCase().includes(q) &&
        !p.role.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (roleFilter !== 'All' && p.role !== roleFilter) return false;
      if (originFilter === 'Indian' && p.is_overseas) return false;
      if (originFilter === 'Overseas' && !p.is_overseas) return false;
      if (statusFilter !== 'All' && p.availability_status !== statusFilter) return false;

      if (priceRange === 'budget' && p.base_price > 1.0) return false;
      if (priceRange === 'mid' && (p.base_price <= 1.0 || p.base_price > 1.5)) return false;
      if (priceRange === 'marquee' && p.base_price < 2.0) return false;

      return true;
    });
  }, [state.players, search, roleFilter, originFilter, priceRange, statusFilter]);

  const handleBringToBlock = (playerId) => {
    const ok = loadNextPlayer(playerId);
    if (ok) {
      setSelectedPlayer(null);
      navigate('/auction');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7957FF]/15 border border-[#7957FF]/30 text-xs font-semibold text-[#C4B5FD] mb-2">
            <Database className="w-3.5 h-3.5" /> Sample Player Pool ({state.players.length} Players)
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
            Player Directory
          </h1>
          <p className="mt-1 text-sm text-[#A0AEC0]">
            Search and filter batsmen, bowlers, all-rounders, and wicketkeepers. Import verified
            CSV/JSON stats anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setImportModalOpen(true)}
          className="btn-primary text-sm self-start shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4" /> Import / Export Stats
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-card p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#A0AEC0] absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player name, country, role..."
              className="input-field pl-10 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="input-field text-sm"
              aria-label="Filter by role"
            >
              <option value="All">All Roles</option>
              <option value="Batsman">Batsman</option>
              <option value="Bowler">Bowler</option>
              <option value="All-rounder">All-rounder</option>
              <option value="Wicketkeeper">Wicketkeeper</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={originFilter}
              onChange={(e) => setOriginFilter(e.target.value)}
              className="input-field text-sm"
              aria-label="Filter by nationality origin"
            >
              <option value="All">Indian & Overseas</option>
              <option value="Indian">Indian Only</option>
              <option value="Overseas">Overseas Only</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="input-field text-sm"
              aria-label="Filter by base price"
            >
              <option value="All">All Base Prices</option>
              <option value="budget">≤ ₹1.00 Cr</option>
              <option value="mid">₹1.25 – ₹1.50 Cr</option>
              <option value="marquee">₹2.00 Cr Marquee</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field text-sm"
              aria-label="Filter by availability"
            >
              <option value="All">All Statuses</option>
              <option value="available">Available</option>
              <option value="on_block">On Block</option>
              <option value="sold">Sold</option>
              <option value="unsold">Unsold</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A0AEC0]">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[#7957FF]" /> Showing {filteredPlayers.length} of{' '}
            {state.players.length} players
          </span>
          {(search ||
            roleFilter !== 'All' ||
            originFilter !== 'All' ||
            priceRange !== 'All' ||
            statusFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setRoleFilter('All');
                setOriginFilter('All');
                setPriceRange('All');
                setStatusFilter('All');
              }}
              className="text-[#F5B942] hover:underline font-semibold"
            >
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Player Cards Grid */}
      {filteredPlayers.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No Matching Players"
          description="Try adjusting your search query or role/price filters."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlayers.map((p) => {
            const soldTeam = p.sold_to_team_id ? teamMap[p.sold_to_team_id] : null;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedPlayer(p)}
                className="glass-card-hover p-5 cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <PlayerAvatar
                    name={p.player_name}
                    role={p.role}
                    jerseyNumber={p.jersey_number}
                    imageUrl={p.image_url}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${getRoleBadgeStyle(
                          p.role
                        )}`}
                      >
                        {p.role}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          p.availability_status === 'sold'
                            ? 'bg-[#10B981]/15 text-[#10B981]'
                            : p.availability_status === 'unsold'
                            ? 'bg-[#EF4444]/15 text-[#EF4444]'
                            : p.availability_status === 'on_block'
                            ? 'bg-[#F5B942]/15 text-[#F5B942]'
                            : 'bg-white/10 text-[#A0AEC0]'
                        }`}
                      >
                        {p.availability_status.replace('_', ' ')}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-display font-bold text-white truncate">
                      {p.player_name}
                    </h3>
                    <p className="text-xs text-[#A0AEC0] flex items-center gap-1.5">
                      <span>
                        {getCountryFlag(p.nationality)} {p.nationality}
                      </span>
                      <span>•</span>
                      <span>Age {p.age}</span>
                      {p.is_overseas && <Globe className="w-3 h-3 text-[#F5B942]" />}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#0B1220]/75 border border-white/5 text-center text-xs">
                  <div>
                    <p className="text-[10px] text-[#A0AEC0]">Base Price</p>
                    <p className="font-mono font-bold text-[#F5B942]">
                      {formatCurrency(p.base_price)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#A0AEC0]">
                      {p.role === 'Bowler' ? 'Wickets' : 'Runs'}
                    </p>
                    <p className="font-mono font-bold text-white">
                      {p.role === 'Bowler' ? p.wickets : p.runs}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#A0AEC0]">
                      {p.role === 'Bowler' ? 'Economy' : 'Strike Rate'}
                    </p>
                    <p className="font-mono font-bold text-[#10B981]">
                      {p.role === 'Bowler' ? p.economy : p.strike_rate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-[#A0AEC0] truncate">
                    {soldTeam
                      ? `Sold to ${soldTeam.short_name} (${formatCurrency(p.purchase_price)})`
                      : `${p.batting_style}`}
                  </span>
                  <span className="text-[#7957FF] font-semibold inline-flex items-center gap-1 shrink-0">
                    Details <Sparkles className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PlayerModal
        player={selectedPlayer}
        teamMap={teamMap}
        onClose={() => setSelectedPlayer(null)}
        onBringToBlock={handleBringToBlock}
      />

      <ImportStatsModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
      />
    </div>
  );
}
