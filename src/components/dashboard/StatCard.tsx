import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  accent: string; // css color
  hint?: string;
}

export function StatCard({ title, value, icon: Icon, accent, hint }: StatCardProps) {
  const animated = useAnimatedNumber(value);
  return (
    <div
      className="glass-card group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl"
      style={{ borderTop: `2px solid ${accent}` }}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: accent }}
      />
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          <p className="mt-3 text-4xl font-semibold tabular-nums text-foreground">
            {animated.toLocaleString()}
          </p>
          {hint && (
            <p className="mt-1 text-xs text-muted-foreground/80">{hint}</p>
          )}
        </div>
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{ background: `color-mix(in oklch, ${accent} 18%, transparent)`, color: accent }}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}