export function formatCurrency(crores) {
  const num = Number(crores || 0);
  if (num > 0 && num < 1) {
    const lakhs = Math.round(num * 100);
    return `₹${lakhs} L`;
  }
  return `₹${num.toFixed(2)} Cr`;
}

export function formatTimeAgo(isoString) {
  if (!isoString) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export function formatTimeClock(isoString) {
  if (!isoString) return '--:--';
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function getRoleBadgeStyle(role) {
  switch (role) {
    case 'Batsman':
      return 'bg-[#7957FF]/20 text-[#B8A5FF] border-[#7957FF]/35';
    case 'Bowler':
      return 'bg-[#10B981]/20 text-[#6EE7B7] border-[#10B981]/35';
    case 'All-rounder':
      return 'bg-[#F5B942]/20 text-[#FCD34D] border-[#F5B942]/35';
    case 'Wicketkeeper':
      return 'bg-sky-500/20 text-sky-300 border-sky-500/35';
    default:
      return 'bg-white/10 text-white border-white/20';
  }
}

export function getCountryFlag(nationality) {
  const flags = {
    India: '🇮🇳',
    Australia: '🇦🇺',
    England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    'South Africa': '🇿🇦',
    'New Zealand': '🇳🇿',
    'West Indies': '🌴',
    Afghanistan: '🇦🇫',
    'Sri Lanka': '🇱🇰',
    Bangladesh: '🇧🇩',
  };
  return flags[nationality] || '🏏';
}
