export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'purple',
}) {
  const accentStyles = {
    purple: 'bg-[#7957FF]/15 text-[#7957FF] border-[#7957FF]/25',
    gold: 'bg-[#F5B942]/15 text-[#F5B942] border-[#F5B942]/25',
    success: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/25',
    danger: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/25',
  }[accent] || 'bg-[#7957FF]/15 text-[#7957FF] border-[#7957FF]/25';

  return (
    <div className="glass-card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#A0AEC0]">
          {label}
        </p>
        <p className="mt-2 text-2xl font-display font-bold text-white truncate font-mono">
          {value}
        </p>
        {subtext && <p className="mt-1 text-xs text-[#A0AEC0]">{subtext}</p>}
      </div>
      {Icon && (
        <div className={`p-3 rounded-xl border shrink-0 ${accentStyles}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
