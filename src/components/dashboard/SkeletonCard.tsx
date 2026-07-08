export function SkeletonCard() {
  return (
    <div className="glass-card h-[132px] animate-pulse rounded-2xl p-5">
      <div className="h-3 w-24 rounded bg-white/10" />
      <div className="mt-4 h-8 w-20 rounded bg-white/10" />
      <div className="mt-3 h-2 w-32 rounded bg-white/5" />
    </div>
  );
}

export function SkeletonChart({ className = "" }: { className?: string }) {
  return (
    <div className={`glass-card animate-pulse rounded-2xl p-6 ${className}`}>
      <div className="h-4 w-40 rounded bg-white/10" />
      <div className="mt-6 h-[260px] rounded bg-white/5" />
    </div>
  );
}