import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Globe, Settings2, Shield, Sliders, Users } from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import TeamBadge from '../components/TeamBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function TeamSelectionPage() {
  const { state, teamsWithStats, selectedTeam, selectTeam, resetAuction } = useAuction();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [showRules, setShowRules] = useState(false);
  const [confirmApply, setConfirmApply] = useState(false);
  const [rulesForm, setRulesForm] = useState({
    initialPurse: state.rules.initialPurse,
    maxSquadSize: state.rules.maxSquadSize,
    maxOverseas: state.rules.maxOverseas,
    bidIncrement: state.rules.bidIncrement,
    timerSeconds: state.rules.timerSeconds,
  });

  const handleSelectTeam = (team) => {
    selectTeam(team.id);
    toast.success(`Selected ${team.team_name} (${team.short_name}) as your franchise!`);
    navigate('/auction');
  };

  const handleApplyRules = () => {
    resetAuction({
      ...state.rules,
      initialPurse: Number(rulesForm.initialPurse),
      maxSquadSize: Number(rulesForm.maxSquadSize),
      maxOverseas: Number(rulesForm.maxOverseas),
      bidIncrement: Number(rulesForm.bidIncrement),
      timerSeconds: Number(rulesForm.timerSeconds),
    });
    setConfirmApply(false);
    setShowRules(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5B942]/15 border border-[#F5B942]/30 text-xs font-semibold text-[#F5B942] mb-2">
            <Shield className="w-3.5 h-3.5" /> Configurable Franchise Demo Dataset
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white">
            Select Your IPL Franchise
          </h1>
          <p className="mt-1.5 text-sm text-[#A0AEC0] max-w-2xl">
            Pick a franchise to represent in the auction room. All teams start with a configurable
            demo purse and empty auction roster rather than assumed seasonal rosters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRules((s) => !s)}
          className="btn-secondary text-sm shrink-0"
        >
          <Sliders className="w-4 h-4 text-[#7957FF]" />
          {showRules ? 'Hide Auction Rules' : 'Configure Auction Rules'}
        </button>
      </div>

      {/* Configurable Auction Rules Drawer */}
      {showRules && (
        <div className="glass-card p-6 border-[#7957FF]/30 animate-slideUp">
          <div className="flex items-center gap-2 mb-4">
            <Settings2 className="w-5 h-5 text-[#7957FF]" />
            <h2 className="text-lg font-display font-bold text-white">
              Configurable Auction Rules
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1">
                Initial Purse (₹ Cr)
              </label>
              <input
                type="number"
                min={20}
                max={300}
                step={5}
                value={rulesForm.initialPurse}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, initialPurse: e.target.value }))
                }
                className="input-field text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1">
                Max Squad Size
              </label>
              <input
                type="number"
                min={10}
                max={35}
                value={rulesForm.maxSquadSize}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, maxSquadSize: e.target.value }))
                }
                className="input-field text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1">
                Max Overseas Players
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={rulesForm.maxOverseas}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, maxOverseas: e.target.value }))
                }
                className="input-field text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1">
                Bid Increment (₹ Cr)
              </label>
              <input
                type="number"
                min={0.1}
                max={2}
                step={0.05}
                value={rulesForm.bidIncrement}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, bidIncrement: e.target.value }))
                }
                className="input-field text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A0AEC0] mb-1">
                Countdown Timer (sec)
              </label>
              <input
                type="number"
                min={5}
                max={60}
                value={rulesForm.timerSeconds}
                onChange={(e) =>
                  setRulesForm((p) => ({ ...p, timerSeconds: e.target.value }))
                }
                className="input-field text-sm font-mono"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#A0AEC0]">
              Applying new rules resets current auction bids & squads to start cleanly with your
              updated parameters.
            </p>
            <button
              type="button"
              onClick={() => setConfirmApply(true)}
              className="btn-primary text-sm"
            >
              Apply Rules & Reset Auction
            </button>
          </div>
        </div>
      )}

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teamsWithStats.map((team) => {
          const isSelected = selectedTeam?.id === team.id;
          const pursePct = Math.round((team.remaining_purse / team.initial_purse) * 100);

          return (
            <div
              key={team.id}
              className={`glass-card-hover overflow-hidden flex flex-col justify-between ${
                isSelected ? 'border-[#7957FF] ring-2 ring-[#7957FF]/30' : ''
              }`}
            >
              {/* Team Color Top Accent Strip */}
              <div
                className="h-2 w-full"
                style={{
                  background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})`,
                }}
              />

              <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <TeamBadge team={team} size="lg" />
                      <div>
                        <h2 className="text-lg font-display font-bold text-white leading-tight">
                          {team.team_name}
                        </h2>
                        <p className="text-xs text-[#A0AEC0] mt-0.5">
                          {team.city} • {team.tagline}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="px-2.5 py-1 rounded-full bg-[#7957FF]/20 border border-[#7957FF]/40 text-[11px] font-semibold text-[#C4B5FD] inline-flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>

                  {/* Color swatches */}
                  <div className="mt-4 flex items-center gap-2 text-[11px] text-[#A0AEC0]">
                    <span>Colors:</span>
                    <span
                      className="w-4 h-4 rounded-full border border-white/20"
                      style={{ backgroundColor: team.primary_color }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-white/20"
                      style={{ backgroundColor: team.secondary_color }}
                    />
                    <span className="ml-auto px-2 py-0.5 rounded bg-white/5 text-[10px]">
                      Demo Data
                    </span>
                  </div>

                  {/* Purse bar */}
                  <div className="mt-4 p-3.5 rounded-xl bg-[#0B1220]/75 border border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#A0AEC0]">Remaining Purse</span>
                      <span className="font-mono font-bold text-[#F5B942]">
                        {formatCurrency(team.remaining_purse)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pursePct}%`,
                          backgroundColor: team.primary_color,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#A0AEC0]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Squad: {team.squadCount} /{' '}
                        {team.max_squad_size}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5" /> Overseas: {team.overseasCount} /{' '}
                        {team.max_overseas}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectTeam(team)}
                  className={isSelected ? 'btn-gold w-full text-sm' : 'btn-primary w-full text-sm'}
                >
                  {isSelected ? 'Enter Auction as Active Team' : 'Select Team'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={confirmApply}
        title="Apply New Auction Rules?"
        message="Updating auction rules will reset all current squads, bids, and team purses so every franchise begins under the new configuration."
        confirmLabel="Apply & Reset"
        variant="warning"
        onConfirm={handleApplyRules}
        onCancel={() => setConfirmApply(false)}
      />
    </div>
  );
}
