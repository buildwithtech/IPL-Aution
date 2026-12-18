export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-card p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#7957FF]/15 border border-[#7957FF]/30 flex items-center justify-center text-[#7957FF] mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-lg font-display font-bold text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-[#A0AEC0] max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
