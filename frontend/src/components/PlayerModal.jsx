import { Award, Globe, ShieldCheck, Sparkles, X } from 'lucide-react';
import { formatCurrency, getCountryFlag, getRoleBadgeStyle } from '../utils/formatters';
import PlayerAvatar from './PlayerAvatar';

export default function PlayerModal({ player, teamMap = {}, onClose, onBringToBlock }) {
  if (!player) return null;

  const soldTeam = player.sold_to_team_id ? teamMap[player.sold_to_team_id] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-card max-w-xl w-full p-6 animate-slideUp border-white/15 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#A0AEC0] hover:text-white transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <PlayerAvatar
            name={player.player_name}
            role={player.role}
            jerseyNumber={player.jersey_number}
            imageUrl={player.image_url}
            size="lg"
          />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getRoleBadgeStyle(
                  player.role
                )}`}
              >
                {player.role}
              </span>
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-white/5 border border-white/10 text-[#A0AEC0]">
                {getCountryFlag(player.nationality)} {player.nationality}
              </span>
              {player.is_overseas && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#F5B942]/15 text-[#F5B942] border border-[#F5B942]/30 inline-flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Overseas
                </span>
              )}
            </div>

            <h2 className="mt-2 text-2xl font-display font-bold text-white">
              {player.player_name}
            </h2>
            <p className="text-sm text-[#A0AEC0]">
              Age {player.age} • {player.set_name}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-[#0B1220]/70 border border-white/5">
            <p className="text-[11px] text-[#A0AEC0] uppercase">Base Price</p>
            <p className="mt-1 font-mono font-bold text-[#F5B942]">
              {formatCurrency(player.base_price)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#0B1220]/70 border border-white/5">
            <p className="text-[11px] text-[#A0AEC0] uppercase">Status</p>
            <p className="mt-1 font-semibold capitalize text-white">
              {player.availability_status.replace('_', ' ')}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#0B1220]/70 border border-white/5">
            <p className="text-[11px] text-[#A0AEC0] uppercase">Batting</p>
            <p className="mt-1 text-xs font-medium text-white">{player.batting_style}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#0B1220]/70 border border-white/5">
            <p className="text-[11px] text-[#A0AEC0] uppercase">Bowling</p>
            <p className="mt-1 text-xs font-medium text-white">{player.bowling_style}</p>
          </div>
        </div>

        <div className="mt-5 p-4 rounded-xl bg-[#0B1220]/80 border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A0AEC0] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#7957FF]" />{' '}
              {player.data_source ? 'Verified Career Metrics' : 'Sample Simulation Career Metrics'}
            </h4>
            <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-[#A0AEC0]">
              {player.data_source || 'Demo Dataset'}
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 text-center">
            <div>
              <p className="text-[11px] text-[#A0AEC0]">Matches</p>
              <p className="font-mono font-bold text-white">{player.matches}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A0AEC0]">Runs</p>
              <p className="font-mono font-bold text-white">{player.runs}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A0AEC0]">Bat Avg</p>
              <p className="font-mono font-bold text-white">{player.batting_avg}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A0AEC0]">Strike Rate</p>
              <p className="font-mono font-bold text-[#10B981]">{player.strike_rate}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A0AEC0]">Wickets</p>
              <p className="font-mono font-bold text-white">{player.wickets}</p>
            </div>
            <div>
              <p className="text-[11px] text-[#A0AEC0]">Economy</p>
              <p className="font-mono font-bold text-[#F5B942]">
                {player.economy > 0 ? player.economy : '—'}
              </p>
            </div>
          </div>
        </div>

        {soldTeam && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-center justify-between">
            <span className="text-sm text-[#10B981] font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Sold to {soldTeam.team_name}
            </span>
            <span className="font-mono font-bold text-white">
              {formatCurrency(player.purchase_price)}
            </span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          {onBringToBlock && player.availability_status === 'available' && (
            <button
              type="button"
              onClick={() => onBringToBlock(player.id)}
              className="btn-primary text-sm"
            >
              <Sparkles className="w-4 h-4" /> Put On Auction Block
            </button>
          )}
          <button type="button" onClick={onClose} className="btn-secondary text-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
