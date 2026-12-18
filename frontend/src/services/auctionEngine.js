import { DEFAULT_AUCTION_RULES, DEMO_PLAYERS, DEMO_TEAMS } from '../data/demoDataset.js';

export function buildInitialAuctionState(customRules = {}) {
  const rules = { ...DEFAULT_AUCTION_RULES, ...customRules };
  const teams = DEMO_TEAMS.map((t) => ({
    ...t,
    initial_purse: rules.initialPurse,
    remaining_purse: rules.initialPurse,
    max_squad_size: rules.maxSquadSize,
    max_overseas: rules.maxOverseas,
    squad: [], // Array of { playerId, purchasePrice, purchasedAt }
  }));

  const players = DEMO_PLAYERS.map((p) => ({
    ...p,
    availability_status: 'available', // available | on_block | sold | unsold
    purchase_price: null,
    sold_to_team_id: null,
  }));

  return {
    auctionId: 1,
    auctionName: rules.auctionName,
    auctionStatus: 'pending', // pending | active | paused | completed
    rules,
    selectedTeamId: 1,
    currentPlayerId: null,
    currentBid: 0,
    highestBidderTeamId: null,
    remainingSeconds: rules.timerSeconds,
    autoRivals: true,
    lastResult: null, // { type: 'sold' | 'unsold', playerName, teamShortName, teamColor, price, timestamp }
    teams,
    players,
    bids: [], // { id, playerId, playerName, teamId, teamName, teamShortName, teamColor, bidAmount, bidTime, isAi }
    purchases: [], // { id, playerId, playerName, role, nationality, isOverseas, teamId, teamName, teamShortName, teamColor, purchasePrice, status, createdAt }
    startedAt: null,
  };
}

export function getTeamStats(team, allPlayers) {
  const squadPlayers = team.squad
    .map((entry) => {
      const p = allPlayers.find((pl) => pl.id === entry.playerId);
      return p ? { ...p, purchase_price: entry.purchasePrice, purchasedAt: entry.purchasedAt } : null;
    })
    .filter(Boolean);

  const overseasCount = squadPlayers.filter((p) => p.is_overseas).length;
  const indianCount = squadPlayers.length - overseasCount;
  const totalSpent = Number((team.initial_purse - team.remaining_purse).toFixed(2));
  const avgPrice = squadPlayers.length > 0 ? Number((totalSpent / squadPlayers.length).toFixed(2)) : 0;

  const roleCounts = {
    Batsman: 0,
    Bowler: 0,
    'All-rounder': 0,
    Wicketkeeper: 0,
  };
  squadPlayers.forEach((p) => {
    if (roleCounts[p.role] !== undefined) roleCounts[p.role] += 1;
  });

  return {
    squadPlayers,
    squadCount: squadPlayers.length,
    indianCount,
    overseasCount,
    totalSpent,
    avgPrice,
    roleCounts,
  };
}

export function computeNextValidBid(state) {
  if (!state.currentPlayerId) return 0;
  const player = state.players.find((p) => p.id === state.currentPlayerId);
  if (!player) return 0;
  if (!state.highestBidderTeamId) {
    return Number(player.base_price.toFixed(2));
  }
  return Number((state.currentBid + state.rules.bidIncrement).toFixed(2));
}

export function validateBid(state, teamId, proposedAmount = null) {
  if (state.auctionStatus !== 'active') {
    return { valid: false, error: 'Auction must be active to place a bid.' };
  }
  if (!state.currentPlayerId) {
    return { valid: false, error: 'No player is currently on the auction block.' };
  }
  const player = state.players.find((p) => p.id === state.currentPlayerId);
  if (!player || player.availability_status !== 'on_block') {
    return { valid: false, error: 'Current player is no longer available for bidding.' };
  }
  const team = state.teams.find((t) => t.id === teamId);
  if (!team) {
    return { valid: false, error: 'Selected franchise does not exist.' };
  }

  // Prevent duplicate purchase
  const alreadyOwned = state.teams.some((t) =>
    t.squad.some((s) => s.playerId === player.id)
  );
  if (alreadyOwned) {
    return { valid: false, error: `${player.player_name} has already been sold.` };
  }

  if (state.highestBidderTeamId === team.id) {
    return { valid: false, error: `${team.short_name} already holds the highest bid.` };
  }

  const requiredMin = computeNextValidBid(state);
  const amount = proposedAmount !== null ? Number(Number(proposedAmount).toFixed(2)) : requiredMin;

  if (amount < requiredMin) {
    return {
      valid: false,
      error: `Bid must be at least ₹${requiredMin.toFixed(2)} Cr.`,
    };
  }

  if (team.remaining_purse < amount) {
    return {
      valid: false,
      error: `${team.short_name} has insufficient purse (₹${team.remaining_purse.toFixed(2)} Cr remaining).`,
    };
  }

  const stats = getTeamStats(team, state.players);
  if (stats.squadCount >= state.rules.maxSquadSize) {
    return {
      valid: false,
      error: `${team.short_name} reached the max squad limit of ${state.rules.maxSquadSize} players.`,
    };
  }

  if (player.is_overseas && stats.overseasCount >= state.rules.maxOverseas) {
    return {
      valid: false,
      error: `${team.short_name} reached the overseas limit of ${state.rules.maxOverseas} players.`,
    };
  }

  return { valid: true, amount, team, player };
}

/**
 * Simulated Rival AI Bidding Evaluation (Demo Only)
 * Evaluates whether a rival franchise would realistically bid for the current player
 * based on player rating, base price, remaining purse, and overseas/squad constraints.
 */
export function pickSimulatedRivalBid(state) {
  if (state.auctionStatus !== 'active' || !state.currentPlayerId) return null;
  const player = state.players.find((p) => p.id === state.currentPlayerId);
  if (!player || player.availability_status !== 'on_block') return null;

  const nextBid = computeNextValidBid(state);
  // Deterministic + slight stochastic valuation ceiling per player
  const ratingFactor = Math.max(0, (player.rating - 75) * 0.45);
  const roleBonus = player.role === 'All-rounder' || player.role === 'Wicketkeeper' ? 1.5 : 0.75;
  const maxValuation = Number((player.base_price * 2.2 + ratingFactor + roleBonus).toFixed(2));

  if (nextBid > maxValuation) return null;

  const eligibleRivals = state.teams.filter((t) => {
    if (t.id === state.selectedTeamId) return false;
    if (t.id === state.highestBidderTeamId) return false;
    const check = validateBid(state, t.id, nextBid);
    if (!check.valid) return false;
    // Keep a healthy reserve for remaining squad needs
    return t.remaining_purse - nextBid >= 4.0 || t.squad.length >= 10;
  });

  if (eligibleRivals.length === 0) return null;

  // Pick a rival weighted toward teams with higher purse and fewer players in that role
  const scored = eligibleRivals.map((t) => {
    const stats = getTeamStats(t, state.players);
    const needRole = Math.max(0, 4 - (stats.roleCounts[player.role] || 0));
    const purseWeight = t.remaining_purse / 25;
    return { team: t, score: needRole * 2 + purseWeight + Math.random() * 3 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].team;
}
