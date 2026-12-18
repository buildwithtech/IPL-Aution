import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { useAuction } from '../context/AuctionContext';
import { useToast } from '../context/ToastContext';
import {
  downloadTextFile,
  normalizePlayerRows,
  playersToCsv,
} from '../utils/playerImport';

export default function ImportStatsModal({ open, onClose }) {
  const { state, importPlayersData } = useAuction();
  const { toast } = useToast();

  const [rawText, setRawText] = useState('');
  const [sourceLabel, setSourceLabel] = useState('User Verified Dataset');
  const [fileName, setFileName] = useState('');

  const preview = useMemo(() => {
    if (!rawText.trim()) return null;
    try {
      const { normalized, errors } = normalizePlayerRows(rawText);
      const existingNames = new Set(
        state.players.map((p) => p.player_name.toLowerCase())
      );
      const existingIds = new Set(state.players.map((p) => p.id));

      let matchCount = 0;
      let newCount = 0;
      normalized.forEach((r) => {
        if (
          (r.id !== undefined && existingIds.has(r.id)) ||
          existingNames.has(r.player_name.toLowerCase())
        ) {
          matchCount += 1;
        } else {
          newCount += 1;
        }
      });

      return {
        ok: true,
        rows: normalized,
        errors,
        matchCount,
        newCount,
      };
    } catch (err) {
      return {
        ok: false,
        error: err.message,
      };
    }
  }, [rawText, state.players]);

  if (!open) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    try {
      const text = await file.text();
      setRawText(text);
    } catch {
      toast.error('Could not read the selected file.');
    }
  };

  const handleExportCsv = () => {
    const csv = playersToCsv(state.players);
    downloadTextFile('ipl_auction_pro_players.csv', csv, 'text/csv;charset=utf-8;');
    toast.info('Exported current 82-player template as CSV.');
  };

  const handleExportJson = () => {
    const payload = state.players.map((p) => ({
      id: p.id,
      player_name: p.player_name,
      nationality: p.nationality,
      age: p.age,
      role: p.role,
      batting_style: p.batting_style,
      bowling_style: p.bowling_style,
      base_price: p.base_price,
      matches: p.matches,
      runs: p.runs,
      wickets: p.wickets,
      strike_rate: p.strike_rate,
      economy: p.economy,
      batting_avg: p.batting_avg,
      rating: p.rating,
    }));
    downloadTextFile(
      'ipl_auction_pro_players.json',
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    toast.info('Exported current player roster as JSON.');
  };

  const handleApply = () => {
    if (!preview?.ok || preview.rows.length === 0) return;
    importPlayersData(preview.rows, { sourceLabel });
    setRawText('');
    setFileName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-card max-w-2xl w-full p-6 animate-slideUp border-white/15 space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#7957FF]/20 text-[#7957FF] border border-[#7957FF]/35">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-white">
                Import / Export Player Stats
              </h2>
              <p className="text-xs text-[#A0AEC0]">
                Upload verified CSV or JSON statistics to update existing players or add new
                ones.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#A0AEC0] hover:text-white"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Export template */}
        <div className="p-4 rounded-xl bg-[#0B1220]/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-white">1. Download Current Roster Template</p>
            <p className="text-[11px] text-[#A0AEC0]">
              Edit stats in Excel, Google Sheets, or JSON, then re-upload below.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={handleExportCsv} className="btn-secondary text-xs py-2">
              <Download className="w-3.5 h-3.5 text-[#10B981]" /> CSV
            </button>
            <button type="button" onClick={handleExportJson} className="btn-secondary text-xs py-2">
              <Download className="w-3.5 h-3.5 text-[#F5B942]" /> JSON
            </button>
          </div>
        </div>

        {/* Step 2: Source Label & File Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Dataset Source Label
            </label>
            <input
              type="text"
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              placeholder="e.g., Official BCCI Export"
              className="input-field text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
              Upload CSV or JSON File
            </label>
            <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1220]/90 border border-dashed border-[#7957FF]/50 hover:border-[#7957FF] cursor-pointer text-xs font-semibold text-[#C4B5FD] transition-colors">
              <Upload className="w-4 h-4" />
              <span className="truncate">{fileName || 'Choose .csv or .json file'}</span>
              <input
                type="file"
                accept=".csv,.json,text/csv,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Paste Area */}
        <div>
          <label className="block text-xs font-semibold text-[#A0AEC0] mb-1.5">
            Or Paste CSV / JSON Directly
          </label>
          <textarea
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`player_name,matches,runs,wickets,strike_rate,economy,batting_avg\nVirat Kohli,252,8004,4,131.97,8.20,38.67`}
            className="input-field text-xs font-mono leading-relaxed"
          />
        </div>

        {/* Live Validation Preview */}
        {preview && (
          <div
            className={`p-4 rounded-xl border text-xs space-y-2 ${
              preview.ok
                ? 'bg-[#10B981]/10 border-[#10B981]/35 text-white'
                : 'bg-[#EF4444]/10 border-[#EF4444]/35 text-[#FCA5A5]'
            }`}
          >
            {preview.ok ? (
              <>
                <div className="flex items-center gap-2 font-semibold text-[#10B981]">
                  <CheckCircle2 className="w-4 h-4" />
                  Ready to import {preview.rows.length} player record(s)
                </div>
                <p className="text-[#A0AEC0]">
                  • <strong className="text-white">{preview.matchCount}</strong> existing
                  player(s) will be updated •{' '}
                  <strong className="text-white">{preview.newCount}</strong> new player(s) will be
                  added
                </p>
                {preview.errors.length > 0 && (
                  <div className="pt-1 text-[#F5B942] flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Skipped {preview.errors.length} invalid row(s): {preview.errors[0]}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{preview.error}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">
            Cancel
          </button>
          <button
            type="button"
            disabled={!preview?.ok || preview.rows.length === 0}
            onClick={handleApply}
            className="btn-primary text-sm"
          >
            <Upload className="w-4 h-4" /> Apply Import
          </button>
        </div>
      </div>
    </div>
  );
}
