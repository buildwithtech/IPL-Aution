import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Database,
  Gavel,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuction } from '../context/AuctionContext';

const FEATURES = [
  {
    icon: Gavel,
    title: 'Interactive Bidding Engine',
    desc: 'Live countdown timer, strict bid increment validation, hammer animations, and instant sold/unsold resolution.',
    accent: 'text-[#7957FF] bg-[#7957FF]/15 border-[#7957FF]/30',
  },
  {
    icon: Wallet,
    title: 'Smart Purse Management',
    desc: 'Real-time budget tracking, remaining purse guards, average player cost, and slot-wise spending breakdowns.',
    accent: 'text-[#F5B942] bg-[#F5B942]/15 border-[#F5B942]/30',
  },
  {
    icon: Shield,
    title: 'Configurable Franchise Rules',
    desc: 'Choose from 10 demo franchises and customize squad limits, overseas caps, purse size, and timer speed.',
    accent: 'text-[#10B981] bg-[#10B981]/15 border-[#10B981]/30',
  },
  {
    icon: Database,
    title: '40+ Player Scouting Directory',
    desc: 'Filter players by role, Indian vs overseas origin, base price tier, and auction availability status.',
    accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
  },
  {
    icon: Users,
    title: 'Balanced Squad Builder',
    desc: 'Organize purchased players into Batsmen, Bowlers, All-rounders, and Wicketkeepers with strength insights.',
    accent: 'text-pink-400 bg-pink-500/15 border-pink-500/30',
  },
  {
    icon: BarChart3,
    title: 'Live Recharts Analytics',
    desc: 'Compare franchise spending, purse utilization, role balance, and top buys from actual auction outcomes.',
    accent: 'text-[#7957FF] bg-[#7957FF]/15 border-[#7957FF]/30',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Select Your Franchise',
    desc: 'Pick your IPL franchise and review or customize the auction purse, overseas cap, and squad limits.',
  },
  {
    step: '02',
    title: 'Scout the Player Pool',
    desc: 'Explore batsmen, bowlers, all-rounders, and wicketkeepers with demo career metrics and base prices.',
  },
  {
    step: '03',
    title: 'Outbid Rival Teams',
    desc: 'Enter the live auction arena, place validated bids before the timer hits zero, and win marquee talent.',
  },
  {
    step: '04',
    title: 'Analyze & Optimize',
    desc: 'Inspect your squad balance, budget efficiency, and franchise-wide Recharts analytics after every hammer.',
  },
];

export default function LandingPage() {
  const { state, selectedTeam } = useAuction();
  const soldCount = state.players.filter((p) => p.availability_status === 'sold').length;

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section with Cricket Stadium Atmosphere */}
      <section className="relative overflow-hidden border-b border-white/10">
        {/* Stadium floodlight & pitch SVG backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          <svg
            viewBox="0 0 1440 620"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full opacity-35"
          >
            <defs>
              <radialGradient id="stadiumGlowLeft" cx="20%" cy="15%" r="45%">
                <stop offset="0%" stopColor="#7957FF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0B1220" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="stadiumGlowRight" cx="82%" cy="18%" r="42%">
                <stop offset="0%" stopColor="#F5B942" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#0B1220" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1440" height="620" fill="url(#stadiumGlowLeft)" />
            <rect width="1440" height="620" fill="url(#stadiumGlowRight)" />
            {/* Stadium oval boundary rings */}
            <ellipse
              cx="720"
              cy="560"
              rx="640"
              ry="220"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.08"
              strokeWidth="2"
            />
            <ellipse
              cx="720"
              cy="560"
              rx="420"
              ry="145"
              fill="none"
              stroke="#7957FF"
              strokeOpacity="0.18"
              strokeWidth="1.5"
              strokeDasharray="8 8"
            />
            {/* Floodlight towers */}
            <g stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="2">
              <line x1="180" y1="90" x2="155" y2="260" />
              <rect x="150" y="72" width="60" height="18" rx="4" fill="#7957FF" fillOpacity="0.25" />
              <line x1="1260" y1="90" x2="1285" y2="260" />
              <rect x="1230" y="72" width="60" height="18" rx="4" fill="#F5B942" fillOpacity="0.25" />
            </g>
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#151F30] border border-[#7957FF]/40 text-xs font-semibold text-[#B8A5FF]">
                <Sparkles className="w-3.5 h-3.5 text-[#F5B942]" />
                IPL Auction Pro • Interactive Cricket Auction Simulator
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-white leading-[1.08]">
                Build Your Dream{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7957FF] via-[#A992FF] to-[#F5B942]">
                  IPL Squad
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#A0AEC0] max-w-2xl leading-relaxed">
                <span className="text-white font-semibold">
                  Build Your Dream Team. Bid Like a Champion.
                </span>{' '}
                Step into the franchise war room, manage a ₹{state.rules.initialPurse.toFixed(0)} Cr
                auction purse, outbid rival franchises on marquee talent, and craft a balanced
                championship squad with live analytics.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/auction" className="btn-primary px-6 py-3.5 text-sm sm:text-base">
                  <Gavel className="w-5 h-5" />
                  Start Auction
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/players" className="btn-secondary px-6 py-3.5 text-sm sm:text-base">
                  <Database className="w-5 h-5 text-[#F5B942]" />
                  Explore Players
                </Link>
                <Link
                  to="/teams"
                  className="text-sm font-semibold text-[#A0AEC0] hover:text-white px-3 py-2 transition-colors"
                >
                  Choose Franchise →
                </Link>
              </div>

              <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg">
                <div className="glass-card p-3.5">
                  <p className="text-xs text-[#A0AEC0]">Franchises</p>
                  <p className="text-xl font-display font-bold text-white font-mono">
                    {state.teams.length}
                  </p>
                </div>
                <div className="glass-card p-3.5">
                  <p className="text-xs text-[#A0AEC0]">Player Pool</p>
                  <p className="text-xl font-display font-bold text-[#F5B942] font-mono">
                    {state.players.length}
                  </p>
                </div>
                <div className="glass-card p-3.5">
                  <p className="text-xs text-[#A0AEC0]">Players Sold</p>
                  <p className="text-xl font-display font-bold text-[#10B981] font-mono">
                    {soldCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Showcase Card */}
            <div className="lg:col-span-5">
              <div className="glass-card p-6 border-[#7957FF]/30 shadow-glow space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#A0AEC0]">
                    War Room Snapshot
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                    {state.auctionStatus.toUpperCase()}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#0B1220]/90 border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#A0AEC0]">Your Active Franchise</span>
                    <span className="text-xs font-semibold text-[#F5B942]">
                      {selectedTeam?.short_name}
                    </span>
                  </div>
                  <p className="text-lg font-display font-bold text-white">
                    {selectedTeam?.team_name}
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <p className="text-[11px] text-[#A0AEC0]">Remaining Purse</p>
                      <p className="text-base font-mono font-bold text-[#10B981]">
                        ₹{selectedTeam?.remaining_purse.toFixed(2)} Cr
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#A0AEC0]">Squad Slots</p>
                      <p className="text-base font-mono font-bold text-white">
                        {selectedTeam?.squad.length || 0} / {state.rules.maxSquadSize}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#0B1220]/70 border border-white/5 flex items-center gap-2.5">
                    <Timer className="w-4 h-4 text-[#7957FF]" />
                    <div>
                      <p className="text-[#A0AEC0]">Bid Timer</p>
                      <p className="font-mono font-bold text-white">
                        {state.rules.timerSeconds}s / Bid
                      </p>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B1220]/70 border border-white/5 flex items-center gap-2.5">
                    <Trophy className="w-4 h-4 text-[#F5B942]" />
                    <div>
                      <p className="text-[#A0AEC0]">Overseas Cap</p>
                      <p className="font-mono font-bold text-white">
                        Max {state.rules.maxOverseas}
                      </p>
                    </div>
                  </div>
                </div>

                <Link to="/teams" className="btn-gold w-full text-sm">
                  Switch or Configure Franchise
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#7957FF]">
            Platform Capabilities
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-white">
            Engineered for Authentic Auction Strategy
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A0AEC0]">
            Every bid, purse deduction, overseas limit, and squad analytics chart works
            together seamlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass-card-hover p-6">
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${f.accent}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-display font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-[#A0AEC0] leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="glass-card p-8 sm:p-10 border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#F5B942]">
                How It Works
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-white">
                Four Steps from War Room to Championship Squad
              </h2>
            </div>
            <Link to="/auction" className="btn-primary text-sm shrink-0">
              Enter Auction Arena <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="p-5 rounded-2xl bg-[#0B1220]/80 border border-white/10 relative"
              >
                <span className="font-mono text-2xl font-extrabold text-[#7957FF]/80">
                  {s.step}
                </span>
                <h3 className="mt-3 text-base font-display font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-[#A0AEC0] leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
