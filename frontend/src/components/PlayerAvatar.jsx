import { useEffect, useState } from 'react';

const ROLE_COLORS = {
  Batsman: { from: '#7957FF', to: '#4C1D95' },
  Bowler: { from: '#10B981', to: '#065F46' },
  'All-rounder': { from: '#F5B942', to: '#B45309' },
  Wicketkeeper: { from: '#0EA5E9', to: '#0369A1' },
};

export default function PlayerAvatar({
  name = 'Player',
  role = 'Batsman',
  jerseyNumber = 18,
  imageUrl = null,
  size = 'md',
  accentColor = null,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const palette = ROLE_COLORS[role] || ROLE_COLORS.Batsman;
  const primary = accentColor || palette.from;
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const dimensions =
    {
      sm: 'w-11 h-11 text-xs rounded-xl',
      md: 'w-16 h-16 text-base rounded-2xl',
      lg: 'w-28 h-28 text-2xl rounded-2xl',
      xl: 'w-36 h-36 text-3xl rounded-3xl',
    }[size] || 'w-16 h-16 text-base rounded-2xl';

  const showPhoto = Boolean(imageUrl) && !imgFailed;

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-white/15 shadow-lg flex items-center justify-center bg-[#0B1220] ${dimensions}`}
      style={{
        backgroundImage: `radial-gradient(circle at 30% 20%, ${primary}38, #0B1220 75%)`,
      }}
    >
      {showPhoto ? (
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-label={`${name} avatar`}>
          <defs>
            <linearGradient id={`jersey-${jerseyNumber}-${role}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={primary} stopOpacity="0.95" />
              <stop offset="100%" stopColor="#151F30" stopOpacity="0.98" />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="48"
            r="46"
            fill="none"
            stroke={primary}
            strokeOpacity="0.2"
            strokeWidth="1.5"
          />
          <circle cx="60" cy="40" r="18" fill="#E2E8F0" fillOpacity="0.92" />
          <path d="M42 38 C42 25, 78 25, 78 38 C74 31, 46 31, 42 38 Z" fill="#1E293B" />
          <path
            d="M22 118 C24 85, 38 74, 60 74 C82 74, 96 85, 98 118 Z"
            fill={`url(#jersey-${jerseyNumber}-${role})`}
          />
          <path d="M49 74 L60 88 L71 74" fill="none" stroke="#F5B942" strokeWidth="2.5" />
          <text
            x="60"
            y="107"
            textAnchor="middle"
            fill="#FFFFFF"
            fillOpacity="0.9"
            fontSize="16"
            fontWeight="800"
            fontFamily="JetBrains Mono, monospace"
          >
            {jerseyNumber}
          </text>
        </svg>
      )}

      {/* Subtle bottom gradient + jersey badge */}
      {showPhoto && (
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />
      )}
      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[10px] font-bold tracking-wider text-white/95 border border-white/10">
        {showPhoto ? `#${jerseyNumber}` : initials}
      </span>
    </div>
  );
}
