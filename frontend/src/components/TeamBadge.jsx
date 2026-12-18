import React from 'react';

export default function TeamBadge({ team, size = 'md' }) {
  if (!team) return null;
  const sizeMap = {
    xs: 'w-7 h-7 text-[10px]',
    sm: 'w-9 h-9 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base',
  };
  const cls = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`relative shrink-0 rounded-xl flex items-center justify-center font-display font-extrabold tracking-tight border border-white/20 shadow-md overflow-hidden ${cls}`}
      style={{
        background: `linear-gradient(135deg, ${team.primary_color} 0%, ${team.secondary_color} 100%)`,
      }}
      title={team.team_name}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/15" />
      <span className="relative z-10 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
        {team.short_name}
      </span>
    </div>
  );
}
