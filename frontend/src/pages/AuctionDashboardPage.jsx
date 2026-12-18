import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  CheckCircle2,
  Clock,
  Gavel,
  Hammer,
  History,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { validateBid } from '../services/auctionEngine';
import {
  formatCurrency,
  formatTimeClock,
  getCountryFlag,
  getRoleBadgeStyle,
} from '../utils/formatters';
import PlayerAvatar from '../components/PlayerAvatar';
import TeamBadge from '../components/TeamBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function AuctionDashboardPage() {
  const {
    state,
    selectedTeam,
    currentPlayer,
    highestBidderTeam,
    nextValidBid,
    teamsWithStats,
    startAuction,
    pauseAuction,
    toggleAutoRivals,
    loadNextPlayer,
    placeBid,
    finalizeCurrentPlayer,
    requeueUnsoldPlayers,
    resetAuction,
    selectTeam,
  } = useAuction();

  const [bottomTab, setBottomTab] = useState('history'); // history | upcoming | sold | unsold
  const [confirmReset, setConfirmReset] = useState(false);

  const availablePlayers = useMemo(
    () => state.players.filter((p) => p.availability_status === 'available'),
    [state.players]
  );
  const soldPlayers = useMemo(
    () => state.purchases.filter((p) => p.status === 'sold'),
    [state.purchases]
  );
  const unsoldPlayers = useMemo(
    () => state.players.filter((p) => p.availability_status === 'unsold'),
    [state.players]
  );

  const teamMap = useMemo(
    () => Object.fromEntries(state.teams.map((t) => [t.id, t])),
    [state.teams]
  );

  const bidCheck = useMemo(
    () => validateBid(state, selectedTeam?.id, nextValidBid),
    [state, selectedTeam?.id, nextValidBid]
  );

  const timerPercent = Math.max(
    0,
    Math.min(100, Math.round((state.remainingSeconds / state.rules.timerSeconds) * 100))
  );

  const isLowTime = state.remainingSeconds <= 5 && state.auctionStatus === 'active' && currentPlayer;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Control Bar */}
      <div className="glass-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-white/15">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                state.auctionStatus === 'active'
                  ? 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40'
                  : state.auctionStatus === 'paused'
                  ? 'bg-[#F5B942]/15 text-[#F5B942] border-[#F5B942]/40'
                  : state.auctionStatus === 'completed'
                  ? 'bg-[#7957FF]/15 text-[#C4B5FD] border-[#7957FF]/40'
                  : 'bg-white/10 text-[#A0AEC0] border-white/15'
              }`}
            >
              {state.auctionStatus === 'active' && '● '}
              {state.auctionStatus}
            </span>
            <h1 className="text-lg sm:text-xl font-display font-bold text-white">
              {state.auctionName}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#A0AEC0]">
            <span>Available: {availablePlayers.length}</span>
            <span>•</span>
            <span className="text-[#10B981]">Sold: {soldPlayers.length}</span>
            <span>•</span>
            <span className="text-[#EF4444]">Unsold: {unsoldPlayers.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active Team Quick Switcher */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B1220] border border-white/10">
            <span className="text-[11px] text-[#A0AEC0]">Bidding as:</span>
            <select
              value={selectedTeam?.id || 1}
              onChange={(e) => selectTeam(Number(e.target.value))}
              className="bg-transparent text-xs font-bold text-[#F5B942] focus:outline-none cursor-pointer"
              aria-label="Select bidding franchise"
            >
              {state.teams.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#0B1220] text-white">
                  {t.short_name} (₹{t.remaining_purse.toFixed(2)} Cr)
                </option>
              ))}
            </select>
          </div>

          {/* Simulated Rival AI Toggle */}
          <button
            type="button"
            onClick={toggleAutoRivals}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
              state.autoRivals
                ? 'bg-[#7957FF]/20 border-[#7957FF]/45 text-[#C4B5FD]'
                : 'bg-white/5 border-white/10 text-[#A0AEC0]'
            }`}
            title="Toggle simulated AI rival franchise bids for solo practice"
          >
            <Bot className="w-3.5 h-3.5" />
            Rival AI: {state.autoRivals ? 'ON' : 'OFF'}
          </button>

          {state.auctionStatus === 'pending' || state.auctionStatus === 'completed' ? (
            <button type="button" onClick={startAuction} className="btn-primary text-xs py-2">
              <Play className="w-3.5 h-3.5" /> Start Auction
            </button>
          ) : (
            <button type="button" onClick={pauseAuction} className="btn-secondary text-xs py-2">
              {state.auctionStatus === 'active' ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#F5B942]" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#10B981]" /> Resume
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => loadNextPlayer()}
            className="btn-gold text-xs py-2"
            disabled={availablePlayers.length === 0 || Boolean(currentPlayer)}
          >
            <SkipForward className="w-3.5 h-3.5" /> Next Player
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn-secondary text-xs py-2 text-[#EF4444] hover:bg-[#EF4444]/10"
            title="Reset auction"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Main 3-Column Auction Arena: LEFT | CENTER | RIGHT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SECTION: Current Player Profile & Stats */}
        <section className="lg:col-span-4 glass-card p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#A0AEC0]">
              Player On The Block
            </h2>
            {currentPlayer && (
              <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-[#A0AEC0]">
                {currentPlayer.set_name}
              </span>
            )}
          </div>

          {currentPlayer ? (
            <div className="space-y-5 animate-slideUp">
              <div className="flex items-center gap-4">
                <PlayerAvatar
                  name={currentPlayer.player_name}
                  role={currentPlayer.role}
                  jerseyNumber={currentPlayer.jersey_number}
                  imageUrl={currentPlayer.image_url}
                  size="lg"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${getRoleBadgeStyle(
                        currentPlayer.role
                      )}`}
                    >
                      {currentPlayer.role}
                    </span>
                    {currentPlayer.is_overseas && (
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#F5B942]/15 text-[#F5B942] border border-[#F5B942]/30">
                        OVERSEAS
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-xl font-display font-bold text-white leading-tight">
                    {currentPlayer.player_name}
                  </h3>
                  <p className="text-xs text-[#A0AEC0] mt-1">
                    {getCountryFlag(currentPlayer.nationality)} {currentPlayer.nationality} • Age{' '}
                    {currentPlayer.age}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#0B1220]/75 border border-white/5">
                  <p className="text-[#A0AEC0]">Base Price</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#F5B942]">
                    {formatCurrency(currentPlayer.base_price)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#0B1220]/75 border border-white/5">
                  <p className="text-[#A0AEC0]">Demo Rating</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#10B981]">
                    {currentPlayer.rating} / 100
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#0B1220]/75 border border-white/5">
                  <p className="text-[#A0AEC0]">Batting Style</p>
                  <p className="mt-1 font-medium text-white">{currentPlayer.batting_style}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#0B1220]/75 border border-white/5">
                  <p className="text-[#A0AEC0]">Bowling Style</p>
                  <p className="mt-1 font-medium text-white">{currentPlayer.bowling_style}</p>
                </div>
              </div>

              {/* Player Performance Stats */}
              <div className="p-4 rounded-xl bg-[#0B1220]/80 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A0AEC0]">
                    {currentPlayer.data_source ? 'Career Metrics' : 'Sample Career Metrics'}
                  </span>
                  <span className="text-[10px] text-[#A0AEC0]">
                    {currentPlayer.data_source || 'Demo Data'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-[11px] text-[#A0AEC0]">Matches</p>
                    <p className="font-mono font-bold text-white">{currentPlayer.matches}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#A0AEC0]">Runs</p>
                    <p className="font-mono font-bold text-white">{currentPlayer.runs}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#A0AEC0]">Strike Rate</p>
                    <p className="font-mono font-bold text-[#10B981]">
                      {currentPlayer.strike_rate}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#A0AEC0]">Bat Avg</p>
                    <p className="font-mono font-bold text-white">{currentPlayer.batting_avg}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#A0AEC0]">Wickets</p>
                    <p className="font-mono font-bold text-white">{currentPlayer.wickets}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#A0AEC0]">Economy</p>
                    <p className="font-mono font-bold text-[#F5B942]">
                      {currentPlayer.economy > 0 ? currentPlayer.economy : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#7957FF]/15 border border-[#7957FF]/30 flex items-center justify-center text-[#7957FF] mx-auto">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <p className="font-display font-bold text-white">No Active Player</p>
                <p className="text-xs text-[#A0AEC0] mt-1">
                  {availablePlayers.length > 0
                    ? 'Click "Next Player" or "Start Auction" to bring the next player to the podium.'
                    : 'All available players have been processed.'}
                </p>
              </div>
              {availablePlayers.length > 0 && (
                <button
                  type="button"
                  onClick={() => loadNextPlayer()}
                  className="btn-primary text-xs mx-auto"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Bring Next Player
                </button>
              )}
            </div>
          )}
        </section>

        {/* CENTER SECTION: Live Bidding Stage */}
        <section className="lg:col-span-4 glass-card p-6 border-[#7957FF]/30 shadow-glow space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#A0AEC0] flex items-center gap-1.5">
              <Gavel className="w-4 h-4 text-[#7957FF]" /> Bidding Arena
            </span>
            <span className="text-xs font-mono text-[#A0AEC0]">
              Increment: +{formatCurrency(state.rules.bidIncrement)}
            </span>
          </div>

          {/* Last Hammer Result Banner */}
          {!currentPlayer && state.lastResult && (
            <div
              className={`p-5 rounded-2xl border text-center animate-hammerStamp ${
                state.lastResult.type === 'sold'
                  ? 'bg-[#10B981]/15 border-[#10B981]/40'
                  : 'bg-[#EF4444]/15 border-[#EF4444]/40'
              }`}
            >
              <p
                className={`text-xs font-extrabold uppercase tracking-widest ${
                  state.lastResult.type === 'sold' ? 'text-[#10B981]' : 'text-[#EF4444]'
                }`}
              >
                {state.lastResult.type === 'sold' ? 'SOLD!' : 'UNSOLD'}
              </p>
              <p className="mt-1 text-xl font-display font-bold text-white">
                {state.lastResult.playerName}
              </p>
              {state.lastResult.type === 'sold' ? (
                <p className="mt-1 text-sm text-white/90">
                  Acquired by{' '}
                  <span className="font-bold text-[#F5B942]">
                    {state.lastResult.teamName}
                  </span>{' '}
                  for{' '}
                  <span className="font-mono font-bold text-[#10B981]">
                    {formatCurrency(state.lastResult.price)}
                  </span>
                </p>
              ) : (
                <p className="mt-1 text-xs text-[#FCA5A5]">No bids placed before hammer.</p>
              )}
            </div>
          )}

          {/* Current Highest Bid / Opening Base Price Display */}
          <div className="p-5 rounded-2xl bg-[#0B1220]/90 border border-white/10 text-center space-y-4">
            {currentPlayer && (
              <div className="flex flex-col items-center gap-2.5 pb-3 border-b border-white/10">
                <div className="p-1 rounded-2xl bg-gradient-to-br from-[#7957FF]/60 via-[#F5B942]/40 to-transparent shadow-glow">
                  <PlayerAvatar
                    name={currentPlayer.player_name}
                    role={currentPlayer.role}
                    jerseyNumber={currentPlayer.jersey_number}
                    imageUrl={currentPlayer.image_url}
                    size="lg"
                  />
                </div>
                <div>
                  <p className="text-base font-display font-bold text-white">
                    {currentPlayer.player_name}
                  </p>
                  <p className="text-[11px] text-[#A0AEC0]">
                    {getCountryFlag(currentPlayer.nationality)} {currentPlayer.nationality} •{' '}
                    {currentPlayer.role}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A0AEC0]">
                {highestBidderTeam ? 'Current Highest Bid' : 'Opening Base Price'}
              </p>
              <p
                key={state.currentBid}
                className="text-4xl sm:text-5xl font-mono font-extrabold text-[#F5B942] animate-pulseBid"
              >
                {currentPlayer ? formatCurrency(state.currentBid) : '—'}
              </p>
            </div>

            {/* Current Highest Bidder */}
            <div className="pt-2 flex items-center justify-center min-h-[44px]">
              {highestBidderTeam ? (
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#151F30] border border-white/15">
                  <TeamBadge team={highestBidderTeam} size="xs" />
                  <span className="text-sm font-bold text-white">
                    {highestBidderTeam.team_name}
                  </span>
                  {highestBidderTeam.id === selectedTeam?.id && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#10B981]/20 text-[#10B981]">
                      YOU
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs text-[#A0AEC0]">
                  {currentPlayer ? 'Awaiting opening bid...' : 'Load a player to open bidding'}
                </span>
              )}
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A0AEC0] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Hammer Countdown
              </span>
              <span
                className={`font-mono font-bold text-base ${
                  isLowTime ? 'text-[#EF4444] animate-pulse' : 'text-white'
                }`}
              >
                {currentPlayer ? `${state.remainingSeconds}s` : '--'}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isLowTime
                    ? 'bg-[#EF4444]'
                    : timerPercent > 50
                    ? 'bg-[#10B981]'
                    : 'bg-[#F5B942]'
                }`}
                style={{ width: `${currentPlayer ? timerPercent : 0}%` }}
              />
            </div>
          </div>

          {/* Bid Action Controls */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => placeBid(selectedTeam?.id, nextValidBid, false)}
              disabled={!bidCheck.valid}
              className="btn-primary w-full py-4 text-base shadow-glow"
            >
              <Gavel className="w-5 h-5" />
              {currentPlayer
                ? `Place Bid (${formatCurrency(nextValidBid)})`
                : 'Waiting for Player'}
            </button>

            {currentPlayer && !bidCheck.valid && (
              <p className="text-center text-xs text-[#F5B942]">{bidCheck.error}</p>
            )}

            {/* Quick Jump Bid & Auctioneer Hammer Controls */}
            {currentPlayer && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    placeBid(
                      selectedTeam?.id,
                      Number((nextValidBid + state.rules.bidIncrement * 3).toFixed(2)),
                      false
                    )
                  }
                  disabled={
                    !validateBid(
                      state,
                      selectedTeam?.id,
                      Number((nextValidBid + state.rules.bidIncrement * 3).toFixed(2))
                    ).valid
                  }
                  className="btn-secondary text-xs py-2"
                >
                  Jump +₹{(state.rules.bidIncrement * 4).toFixed(2)} Cr
                </button>

                {highestBidderTeam ? (
                  <button
                    type="button"
                    onClick={() => finalizeCurrentPlayer(false)}
                    className="btn-gold text-xs py-2"
                  >
                    <Hammer className="w-3.5 h-3.5" /> Hammer (Sell)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => finalizeCurrentPlayer(true)}
                    className="btn-danger text-xs py-2"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Mark Unsold
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT SECTION: Participating Franchises Purse & Squad Tracker */}
        <section className="lg:col-span-4 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#A0AEC0]">
              Franchise Standings & Purse
            </h2>
            <Link
              to="/squad"
              className="text-xs font-semibold text-[#7957FF] hover:text-[#A992FF]"
            >
              My Squad →
            </Link>
          </div>

          <div className="space-y-2.5 max-h-[470px] overflow-y-auto pr-1">
            {teamsWithStats.map((team) => {
              const isUserTeam = team.id === selectedTeam?.id;
              const isLeading = team.id === highestBidderTeam?.id;
              return (
                <div
                  key={team.id}
                  onClick={() => selectTeam(team.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    isLeading
                      ? 'bg-[#10B981]/10 border-[#10B981]/45'
                      : isUserTeam
                      ? 'bg-[#7957FF]/12 border-[#7957FF]/45'
                      : 'bg-[#0B1220]/70 border-white/5 hover:border-white/20'
                  }`}
                  title="Click to switch active franchise"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TeamBadge team={team} size="xs" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white truncate">
                            {team.short_name}
                          </span>
                          {isUserTeam && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#7957FF]/30 text-[#C4B5FD] font-semibold">
                              YOU
                            </span>
                          )}
                          {isLeading && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#10B981]/25 text-[#6EE7B7] font-semibold">
                              LEADING
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#A0AEC0]">
                          Squad {team.squadCount}/{team.max_squad_size} • OS {team.overseasCount}/
                          {team.max_overseas}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-mono font-bold text-[#F5B942]">
                        {formatCurrency(team.remaining_purse)}
                      </p>
                      <p className="text-[10px] font-mono text-[#A0AEC0]">
                        Spent {formatCurrency(team.totalSpent)}
                      </p>
                    </div>
                  </div>

                  {/* Mini Composition Pills */}
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#A0AEC0]">
                    <span className="px-1.5 py-0.5 rounded bg-white/5">
                      BAT {team.roleCounts.Batsman}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5">
                      BWL {team.roleCounts.Bowler}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5">
                      AR {team.roleCounts['All-rounder']}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5">
                      WK {team.roleCounts.Wicketkeeper}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* BOTTOM SECTION: Bidding History, Upcoming, Sold, Unsold */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'history', label: `Recent Bids (${state.bids.length})`, icon: History },
              {
                id: 'upcoming',
                label: `Upcoming Players (${availablePlayers.length})`,
                icon: Users,
              },
              { id: 'sold', label: `Sold Players (${soldPlayers.length})`, icon: CheckCircle2 },
              { id: 'unsold', label: `Unsold (${unsoldPlayers.length})`, icon: XCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBottomTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    bottomTab === tab.id
                      ? 'bg-[#7957FF] text-white shadow-md'
                      : 'bg-white/5 text-[#A0AEC0] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {bottomTab === 'unsold' && unsoldPlayers.length > 0 && (
            <button
              type="button"
              onClick={requeueUnsoldPlayers}
              className="btn-secondary text-xs py-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Re-queue Unsold Players
            </button>
          )}
        </div>

        {/* Tab Contents */}
        {bottomTab === 'history' && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {state.bids.length === 0 ? (
              <p className="text-sm text-[#A0AEC0] py-6 text-center">
                No bids placed yet. Start the auction and place the opening bid!
              </p>
            ) : (
              state.bids.slice(0, 30).map((bid) => (
                <div
                  key={bid.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B1220]/75 border border-white/5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: bid.teamColor }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        <span className="text-[#F5B942]">{bid.teamShortName}</span> bid for{' '}
                        {bid.playerName}
                      </p>
                      <p className="text-[11px] text-[#A0AEC0]">
                        {formatTimeClock(bid.bidTime)} •{' '}
                        {bid.isAi ? 'Simulated Rival AI' : 'Manager Bid'}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#10B981] text-sm shrink-0">
                    {formatCurrency(bid.bidAmount)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {bottomTab === 'upcoming' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-h-80 overflow-y-auto pr-1">
            {availablePlayers.length === 0 ? (
              <p className="col-span-full text-sm text-[#A0AEC0] py-6 text-center">
                No upcoming players remaining in the available pool.
              </p>
            ) : (
              availablePlayers.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-[#0B1220]/80 border border-white/10 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <PlayerAvatar
                      name={p.player_name}
                      role={p.role}
                      jerseyNumber={p.jersey_number}
                      imageUrl={p.image_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{p.player_name}</p>
                      <p className="text-[11px] text-[#A0AEC0]">
                        {p.role} • {p.nationality}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#F5B942]">
                      Base {formatCurrency(p.base_price)}
                    </span>
                    <button
                      type="button"
                      disabled={Boolean(currentPlayer)}
                      onClick={() => loadNextPlayer(p.id)}
                      className="px-2.5 py-1 rounded-lg bg-[#7957FF]/20 hover:bg-[#7957FF] text-[#C4B5FD] hover:text-white text-[11px] font-semibold transition-colors disabled:opacity-40"
                    >
                      Load
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {bottomTab === 'sold' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
            {soldPlayers.length === 0 ? (
              <p className="col-span-full text-sm text-[#A0AEC0] py-6 text-center">
                No players have been sold yet.
              </p>
            ) : (
              soldPlayers.map((pur) => (
                <div
                  key={pur.id}
                  className="p-3.5 rounded-xl bg-[#0B1220]/80 border border-[#10B981]/25 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{pur.playerName}</p>
                    <p className="text-[11px] text-[#A0AEC0]">
                      {pur.role} • Sold to{' '}
                      <span className="text-white font-semibold">{pur.teamShortName}</span>
                    </p>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#10B981] shrink-0">
                    {formatCurrency(pur.purchasePrice)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {bottomTab === 'unsold' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-h-80 overflow-y-auto pr-1">
            {unsoldPlayers.length === 0 ? (
              <p className="col-span-full text-sm text-[#A0AEC0] py-6 text-center">
                No unsold players so far.
              </p>
            ) : (
              unsoldPlayers.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-[#0B1220]/80 border border-[#EF4444]/25 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{p.player_name}</p>
                    <p className="text-[11px] text-[#A0AEC0]">
                      {p.role} • Base {formatCurrency(p.base_price)}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#EF4444]/15 text-[#FCA5A5]">
                    UNSOLD
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Reset Entire Auction?"
        message="This will clear all bids, sold/unsold statuses, and franchise squads back to their initial purses."
        confirmLabel="Reset Auction"
        variant="danger"
        onConfirm={() => {
          resetAuction();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
