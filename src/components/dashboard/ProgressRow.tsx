interface ProgressRowProps {
  label: string;
  value: number;
  total: number;
  accent: string;
}

export function ProgressRow({ label, value, total, accent }: ProgressRowProps) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-xs tabular-nums text-muted-foreground">
          {value.toLocaleString()} / {total.toLocaleString()}{" "}
          <span className="ml-1 font-semibold" style={{ color: accent }}>
            {pct}%
          </span>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${accent}, color-mix(in oklch, ${accent} 60%, white))`,
            boxShadow: `0 0 20px ${accent}`,
          }}
        />
      </div>
    </div>
  );
}