import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  buildInitialAuctionState,
  computeNextValidBid,
  getTeamStats,
  pickSimulatedRivalBid,
  validateBid,
} from '../services/auctionEngine';
import { PLAYER_PHOTOS } from '../data/playerPhotos';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const AUCTION_STORAGE_KEY = 'ipl_auction_pro_state_v2';

const AuctionContext = createContext(null);

function loadStoredState() {
  try {
    localStorage.removeItem('ipl_auction_pro_state_v1');
    const raw = localStorage.getItem(AUCTION_STORAGE_KEY);
    if (!raw) return buildInitialAuctionState();
    const parsed = JSON.parse(raw);
    if (!parsed?.teams || !parsed?.players) return buildInitialAuctionState();
    // Hydrate verified player photos into any existing stored session
    return {
      ...parsed,
      players: parsed.players.map((p) => ({
        ...p,
        image_url: p.image_url || PLAYER_PHOTOS[p.player_name] || null,
      })),
    };
  } catch {
    return buildInitialAuctionState();
  }
}

export function AuctionProvider({ children }) {
  const { user, updateUserTeam } = useAuth();
  const { toast } = useToast();
  const [state, setState] = useState(() => loadStoredState());
  const rivalTimeoutRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(AUCTION_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Sync selected team from logged-in user profile if set
  useEffect(() => {
    if (user?.selectedTeamId && user.selectedTeamId !== state.selectedTeamId) {
      setState((prev) => ({ ...prev, selectedTeamId: user.selectedTeamId }));
    }
  }, [user?.selectedTeamId]);

  const selectTeam = useCallback(
    (teamId) => {
      setState((prev) => ({ ...prev, selectedTeamId: teamId }));
      if (user) updateUserTeam(teamId);
    },
    [user, updateUserTeam]
  );

  const startAuction = useCallback(() => {
    setState((prev) => {
      let nextState = {
        ...prev,
        auctionStatus: 'active',
        startedAt: prev.startedAt || new Date().toISOString(),
        lastResult: null,
      };
      // Automatically bring out the first available player if none is on block
      if (!nextState.currentPlayerId) {
        const nextPlayer = nextState.players.find((p) => p.availability_status === 'available');
        if (nextPlayer) {
          nextState = {
            ...nextState,
            currentPlayerId: nextPlayer.id,
            currentBid: nextPlayer.base_price,
            highestBidderTeamId: null,
            remainingSeconds: nextState.rules.timerSeconds,
            players: nextState.players.map((p) =>
              p.id === nextPlayer.id ? { ...p, availability_status: 'on_block' } : p
            ),
          };
        }
      }
      return nextState;
    });
    toast.success('Auction is now LIVE!');
  }, [toast]);

  const pauseAuction = useCallback(() => {
    setState((prev) => ({
      ...prev,
      auctionStatus: prev.auctionStatus === 'active' ? 'paused' : 'active',
    }));
  }, []);

  const toggleAutoRivals = useCallback(() => {
    setState((prev) => ({ ...prev, autoRivals: !prev.autoRivals }));
  }, []);

  const loadNextPlayer = useCallback(
    (specificPlayerId = null) => {
      let loadedName = null;
      let errorMsg = null;

      setState((prev) => {
        if (prev.currentPlayerId) {
          const current = prev.players.find((p) => p.id === prev.currentPlayerId);
          if (current && current.availability_status === 'on_block') {
            errorMsg = `Finalize ${current.player_name} (Sell or Mark Unsold) before moving to the next player.`;
            return prev;
          }
        }

        const candidate = specificPlayerId
          ? prev.players.find(
              (p) => p.id === specificPlayerId && p.availability_status === 'available'
            )
          : prev.players.find((p) => p.availability_status === 'available');

        if (!candidate) {
          return {
            ...prev,
            auctionStatus: 'completed',
            currentPlayerId: null,
            currentBid: 0,
            highestBidderTeamId: null,
          };
        }

        loadedName = candidate.player_name;
        return {
          ...prev,
          auctionStatus: prev.auctionStatus === 'pending' ? 'active' : prev.auctionStatus,
          startedAt: prev.startedAt || new Date().toISOString(),
          currentPlayerId: candidate.id,
          currentBid: candidate.base_price,
          highestBidderTeamId: null,
          remainingSeconds: prev.rules.timerSeconds,
          lastResult: null,
          players: prev.players.map((p) =>
            p.id === candidate.id ? { ...p, availability_status: 'on_block' } : p
          ),
        };
      });

      if (errorMsg) {
        toast.warning(errorMsg);
        return false;
      }
      if (loadedName) {
        toast.info(`${loadedName} is now on the auction block!`);
        return true;
      }
      toast.success('All available players have been auctioned!');
      return false;
    },
    [toast]
  );

  const placeBid = useCallback(
    (teamId = null, customAmount = null, isAi = false) => {
      let outcome = { ok: false, error: null, message: null };

      setState((prev) => {
        const targetTeamId = teamId ?? prev.selectedTeamId;
        const check = validateBid(prev, targetTeamId, customAmount);
        if (!check.valid) {
          outcome = { ok: false, error: check.error };
          return prev;
        }

        const newBidEntry = {
          id: Date.now() + Math.floor(Math.random() * 1000),
          playerId: check.player.id,
          playerName: check.player.player_name,
          teamId: check.team.id,
          teamName: check.team.team_name,
          teamShortName: check.team.short_name,
          teamColor: check.team.primary_color,
          bidAmount: check.amount,
          bidTime: new Date().toISOString(),
          isAi,
        };

        outcome = {
          ok: true,
          message: `${check.team.short_name} bid ₹${check.amount.toFixed(2)} Cr for ${check.player.player_name}`,
        };

        return {
          ...prev,
          currentBid: check.amount,
          highestBidderTeamId: check.team.id,
          remainingSeconds: prev.rules.timerSeconds,
          bids: [newBidEntry, ...prev.bids],
        };
      });

      if (!outcome.ok && outcome.error && !isAi) {
        toast.error(outcome.error);
      }
      return outcome;
    },
    [toast]
  );

  const finalizeCurrentPlayer = useCallback(
    (forceUnsold = false) => {
      let toastPayload = null;

      setState((prev) => {
        if (!prev.currentPlayerId) return prev;
        const player = prev.players.find((p) => p.id === prev.currentPlayerId);
        if (!player || player.availability_status !== 'on_block') return prev;

        const winningTeam = !forceUnsold
          ? prev.teams.find((t) => t.id === prev.highestBidderTeamId)
          : null;

        if (winningTeam) {
          const finalPrice = Number(prev.currentBid.toFixed(2));
          // Safety double check against duplicate sale
          const alreadySold = prev.teams.some((t) =>
            t.squad.some((s) => s.playerId === player.id)
          );
          if (alreadySold || winningTeam.remaining_purse < finalPrice) {
            return prev;
          }

          const now = new Date().toISOString();
          const updatedTeams = prev.teams.map((t) =>
            t.id === winningTeam.id
              ? {
                  ...t,
                  remaining_purse: Number((t.remaining_purse - finalPrice).toFixed(2)),
                  squad: [
                    ...t.squad,
                    { playerId: player.id, purchasePrice: finalPrice, purchasedAt: now },
                  ],
                }
              : t
          );

          const updatedPlayers = prev.players.map((p) =>
            p.id === player.id
              ? {
                  ...p,
                  availability_status: 'sold',
                  purchase_price: finalPrice,
                  sold_to_team_id: winningTeam.id,
                }
              : p
          );

          const purchaseRecord = {
            id: Date.now(),
            playerId: player.id,
            playerName: player.player_name,
            role: player.role,
            nationality: player.nationality,
            isOverseas: player.is_overseas,
            teamId: winningTeam.id,
            teamName: winningTeam.team_name,
            teamShortName: winningTeam.short_name,
            teamColor: winningTeam.primary_color,
            purchasePrice: finalPrice,
            status: 'sold',
            createdAt: now,
          };

          toastPayload = {
            type: 'success',
            msg: `SOLD! ${player.player_name} to ${winningTeam.short_name} for ₹${finalPrice.toFixed(2)} Cr`,
          };

          return {
            ...prev,
            currentPlayerId: null,
            currentBid: 0,
            highestBidderTeamId: null,
            remainingSeconds: prev.rules.timerSeconds,
            teams: updatedTeams,
            players: updatedPlayers,
            purchases: [purchaseRecord, ...prev.purchases],
            lastResult: {
              type: 'sold',
              playerName: player.player_name,
              teamShortName: winningTeam.short_name,
              teamName: winningTeam.team_name,
              teamColor: winningTeam.primary_color,
              price: finalPrice,
              timestamp: now,
            },
          };
        }

        // Unsold
        const now = new Date().toISOString();
        const updatedPlayers = prev.players.map((p) =>
          p.id === player.id
            ? { ...p, availability_status: 'unsold', purchase_price: null, sold_to_team_id: null }
            : p
        );

        const unsoldRecord = {
          id: Date.now(),
          playerId: player.id,
          playerName: player.player_name,
          role: player.role,
          nationality: player.nationality,
          isOverseas: player.is_overseas,
          teamId: null,
          teamName: null,
          teamShortName: null,
          teamColor: null,
          purchasePrice: 0,
          status: 'unsold',
          createdAt: now,
        };

        toastPayload = {
          type: 'warning',
          msg: `UNSOLD: ${player.player_name} received no winning bid.`,
        };

        return {
          ...prev,
          currentPlayerId: null,
          currentBid: 0,
          highestBidderTeamId: null,
          remainingSeconds: prev.rules.timerSeconds,
          players: updatedPlayers,
          purchases: [unsoldRecord, ...prev.purchases],
          lastResult: {
            type: 'unsold',
            playerName: player.player_name,
            teamShortName: null,
            teamColor: '#EF4444',
            price: 0,
            timestamp: now,
          },
        };
      });

      if (toastPayload) {
        toast[toastPayload.type](toastPayload.msg);
      }
    },
    [toast]
  );

  // Live countdown ticker when auction is active and a player is on the block
  useEffect(() => {
    if (state.auctionStatus !== 'active' || !state.currentPlayerId) return undefined;

    const interval = setInterval(() => {
      setState((prev) => {
        if (prev.auctionStatus !== 'active' || !prev.currentPlayerId) return prev;
        if (prev.remainingSeconds <= 1) {
          return { ...prev, remainingSeconds: 0 };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.auctionStatus, state.currentPlayerId]);

  // Automatically hammer player when timer reaches 0
  useEffect(() => {
    if (
      state.auctionStatus === 'active' &&
      state.currentPlayerId &&
      state.remainingSeconds === 0
    ) {
      finalizeCurrentPlayer(false);
    }
  }, [
    state.auctionStatus,
    state.currentPlayerId,
    state.remainingSeconds,
    finalizeCurrentPlayer,
  ]);

  // Simulated Rival AI Bidding effect (solo demo mode)
  useEffect(() => {
    if (rivalTimeoutRef.current) clearTimeout(rivalTimeoutRef.current);

    if (
      !state.autoRivals ||
      state.auctionStatus !== 'active' ||
      !state.currentPlayerId ||
      state.remainingSeconds <= 2
    ) {
      return undefined;
    }

    // Rival considers bidding after a short realistic delay (1.8s - 3.6s)
    const delay = 1800 + Math.floor(Math.random() * 1800);
    rivalTimeoutRef.current = setTimeout(() => {
      const rival = pickSimulatedRivalBid(state);
      if (rival) {
        placeBid(rival.id, null, true);
      }
    }, delay);

    return () => {
      if (rivalTimeoutRef.current) clearTimeout(rivalTimeoutRef.current);
    };
  }, [
    state.autoRivals,
    state.auctionStatus,
    state.currentPlayerId,
    state.currentBid,
    state.highestBidderTeamId,
    placeBid,
  ]);

  const requeueUnsoldPlayers = useCallback(() => {
    let count = 0;
    setState((prev) => {
      const unsoldIds = new Set(
        prev.players
          .filter((p) => p.availability_status === 'unsold')
          .map((p) => p.id)
      );
      count = unsoldIds.size;
      if (count === 0) return prev;
      return {
        ...prev,
        auctionStatus: prev.auctionStatus === 'completed' ? 'active' : prev.auctionStatus,
        players: prev.players.map((p) =>
          unsoldIds.has(p.id) ? { ...p, availability_status: 'available' } : p
        ),
        purchases: prev.purchases.filter((pur) => pur.status !== 'unsold'),
      };
    });
    if (count > 0) {
      toast.info(`${count} unsold player(s) returned to the available pool.`);
    } else {
      toast.warning('No unsold players to re-queue.');
    }
  }, [toast]);

  const resetAuction = useCallback(
    (customRules = null) => {
      setState((prev) => {
        const next = buildInitialAuctionState(customRules || prev.rules);
        return { ...next, selectedTeamId: prev.selectedTeamId };
      });
      toast.success('Auction reset to fresh initial state.');
    },
    [toast]
  );

  const importPlayersData = useCallback(
    (normalizedRows, { sourceLabel = 'Imported Dataset' } = {}) => {
      let updatedCount = 0;
      let addedCount = 0;
      const cleanLabel = sourceLabel.trim() || 'Imported Dataset';

      setState((prev) => {
        let nextId = Math.max(200, ...prev.players.map((p) => p.id)) + 1;
        const playersCopy = prev.players.map((p) => ({ ...p }));

        normalizedRows.forEach((row) => {
          const matchIdx = playersCopy.findIndex(
            (p) =>
              (row.id !== undefined && p.id === row.id) ||
              p.player_name.toLowerCase() === row.player_name.toLowerCase()
          );

          if (matchIdx !== -1) {
            const existing = playersCopy[matchIdx];
            const nextNationality = row.nationality ?? existing.nationality;
            playersCopy[matchIdx] = {
              ...existing,
              player_name: row.player_name || existing.player_name,
              nationality: nextNationality,
              is_overseas: nextNationality !== 'India',
              age: row.age ?? existing.age,
              role: row.role ?? existing.role,
              batting_style: row.batting_style ?? existing.batting_style,
              bowling_style: row.bowling_style ?? existing.bowling_style,
              base_price: row.base_price ?? existing.base_price,
              image_url: row.image_url ?? existing.image_url ?? PLAYER_PHOTOS[row.player_name] ?? null,
              matches: row.matches ?? existing.matches,
              runs: row.runs ?? existing.runs,
              wickets: row.wickets ?? existing.wickets,
              strike_rate: row.strike_rate ?? existing.strike_rate,
              economy: row.economy ?? existing.economy,
              batting_avg: row.batting_avg ?? existing.batting_avg,
              rating: row.rating ?? existing.rating,
              set_name: row.set_name ?? existing.set_name,
              is_demo_data: false,
              data_source: cleanLabel,
            };
            updatedCount += 1;
          } else {
            const nationality = row.nationality || 'India';
            playersCopy.push({
              id: nextId++,
              player_name: row.player_name,
              nationality,
              is_overseas: nationality !== 'India',
              age: row.age ?? 25,
              role: row.role || 'Batsman',
              batting_style: row.batting_style || 'Right-hand bat',
              bowling_style: row.bowling_style || 'None',
              base_price: row.base_price ?? 1.0,
              image_url: row.image_url || PLAYER_PHOTOS[row.player_name] || null,
              jersey_number: ((nextId * 7) % 99) + 1,
              set_name: row.set_name || 'Imported Set',
              matches: row.matches ?? 0,
              runs: row.runs ?? 0,
              wickets: row.wickets ?? 0,
              strike_rate: row.strike_rate ?? 0,
              economy: row.economy ?? 0,
              batting_avg: row.batting_avg ?? 0,
              rating: row.rating ?? 82,
              availability_status: 'available',
              purchase_price: null,
              sold_to_team_id: null,
              is_demo_data: false,
              data_source: cleanLabel,
            });
            addedCount += 1;
          }
        });

        return {
          ...prev,
          players: playersCopy,
        };
      });

      toast.success(
        `Imported stats: ${updatedCount} updated, ${addedCount} added (${cleanLabel}).`
      );
      return { updatedCount, addedCount };
    },
    [toast]
  );

  const selectedTeam = useMemo(
    () => state.teams.find((t) => t.id === state.selectedTeamId) || state.teams[0],
    [state.teams, state.selectedTeamId]
  );

  const currentPlayer = useMemo(
    () => state.players.find((p) => p.id === state.currentPlayerId) || null,
    [state.players, state.currentPlayerId]
  );

  const highestBidderTeam = useMemo(
    () => state.teams.find((t) => t.id === state.highestBidderTeamId) || null,
    [state.teams, state.highestBidderTeamId]
  );

  const nextValidBid = useMemo(() => computeNextValidBid(state), [state]);

  const teamsWithStats = useMemo(
    () =>
      state.teams.map((t) => ({
        ...t,
        ...getTeamStats(t, state.players),
      })),
    [state.teams, state.players]
  );

  const value = {
    state,
    selectedTeam,
    currentPlayer,
    highestBidderTeam,
    nextValidBid,
    teamsWithStats,
    selectTeam,
    startAuction,
    pauseAuction,
    toggleAutoRivals,
    loadNextPlayer,
    placeBid,
    finalizeCurrentPlayer,
    requeueUnsoldPlayers,
    resetAuction,
    importPlayersData,
  };

  return <AuctionContext.Provider value={value}>{children}</AuctionContext.Provider>;
}

export function useAuction() {
  const ctx = useContext(AuctionContext);
  if (!ctx) throw new Error('useAuction must be used within AuctionProvider');
  return ctx;
}
