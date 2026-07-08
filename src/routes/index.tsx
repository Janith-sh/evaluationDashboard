import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  Loader2,
  LogIn,
  MessagesSquare,
  RefreshCw,
  Swords,
  Trophy,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProgressRow } from "@/components/dashboard/ProgressRow";
import { SkeletonCard, SkeletonChart } from "@/components/dashboard/SkeletonCard";
import { useDashboardClock } from "@/hooks/useDashboardClock";
import type { DashboardMetrics, DashboardResponse, DashboardError } from "@/types/dashboard";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

const REFRESH_MS = 30_000;

function pad(n: number) {
  return n.toString().padStart(2, "0");
}
function fmtTime(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function fmtDate(d: Date) {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

async function fetchDashboard(): Promise<DashboardMetrics> {
  const res = await fetch("/api/dashboard", { cache: "no-store" });
  const json = (await res.json()) as DashboardResponse | DashboardError;
  if (!res.ok || !("ok" in json) || json.ok !== true) {
    throw new Error(("error" in json && json.error) || `Request failed (${res.status})`);
  }
  return json.data;
}

function DashboardPage() {
  const now = useDashboardClock();
  const [data, setData] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const d = await fetchDashboard();
      setData(d);
      setError(null);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
    const id = setInterval(() => void load(true), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <TopBar
        now={now}
        refreshing={refreshing}
        lastUpdated={lastUpdated}
        onRefresh={() => void load(true)}
      />

      {error && !data ? (
        <ErrorState message={error} onRetry={() => void load(true)} />
      ) : loading && !data ? (
        <LoadingState />
      ) : data ? (
        <DashboardContent data={data} />
      ) : null}
    </main>
  );
}

function TopBar({
  now,
  refreshing,
  lastUpdated,
  onRefresh,
}: {
  now: Date;
  refreshing: boolean;
  lastUpdated: Date | null;
  onRefresh: () => void;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-emerald-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Live
        </div>
        <h1 className="bg-gradient-to-r from-white via-white to-white/60 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
          Cornell Evaluation Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Live Evaluation Progress</p>
      </div>

      <div className="flex flex-col items-start gap-3 sm:items-end">
        <div className="text-right">
          <div className="text-sm text-muted-foreground">{fmtDate(now)}</div>
          <div className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-foreground">
            {fmtTime(now)}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-muted-foreground">
              Last updated: {fmtTime(lastUpdated)}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="glass-card inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-foreground transition hover:bg-white/10 disabled:opacity-60"
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </button>
        </div>
      </div>
    </header>
  );
}

function DashboardContent({ data }: { data: DashboardMetrics }) {
  const stageData = useMemo(
    () => [
      { name: "Training", value: data.in_training, fill: "var(--stat-purple)" },
      { name: "Round 1", value: data.in_round1, fill: "var(--stat-orange)" },
      { name: "Round 2", value: data.in_round2, fill: "var(--stat-orange)" },
      { name: "Interview", value: data.in_interview, fill: "var(--stat-cyan)" },
      { name: "Completed", value: data.completed_all, fill: "var(--stat-emerald)" },
    ],
    [data],
  );

  const completionData = useMemo(() => {
    const completed = data.completed_all;
    const remaining = Math.max(0, data.total_logins - completed);
    return [
      { name: "Completed", value: completed, fill: "var(--stat-emerald)" },
      { name: "Remaining", value: remaining, fill: "oklch(0.35 0.02 260)" },
    ];
  }, [data]);

  const total = data.total_logins;

  return (
    <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard
          title="Total Logins"
          value={data.total_logins}
          icon={LogIn}
          accent="var(--stat-blue)"
          hint="Participants signed in"
        />
        <StatCard
          title="In Training"
          value={data.in_training}
          icon={BookOpen}
          accent="var(--stat-purple)"
          hint="Currently practicing"
        />
        <StatCard
          title="Finished Training"
          value={data.finished_training}
          icon={CheckCircle2}
          accent="var(--stat-green)"
        />
        <StatCard
          title="In Round 1"
          value={data.in_round1}
          icon={Swords}
          accent="var(--stat-orange)"
        />
        <StatCard
          title="Finished Round 1"
          value={data.finished_round1}
          icon={CheckCircle2}
          accent="var(--stat-green)"
        />
        <StatCard
          title="In Round 2"
          value={data.in_round2}
          icon={Swords}
          accent="var(--stat-orange)"
        />
        <StatCard
          title="Finished Round 2"
          value={data.finished_round2}
          icon={CheckCircle2}
          accent="var(--stat-green)"
        />
        <StatCard
          title="In Interview"
          value={data.in_interview}
          icon={MessagesSquare}
          accent="var(--stat-cyan)"
        />
        <StatCard
          title="Interview Completed"
          value={data.interview_completed}
          icon={Award}
          accent="var(--stat-emerald)"
        />
        <StatCard
          title="Interview Expired"
          value={data.interview_expired}
          icon={Clock}
          accent="var(--stat-yellow)"
        />
        <StatCard
          title="Completed All"
          value={data.completed_all}
          icon={Trophy}
          accent="var(--stat-emerald)"
        />
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="glass-card rounded-2xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Progress through stages</h2>
              <p className="text-xs text-muted-foreground">Live participants per stage</p>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="oklch(0.7 0.03 260)"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="oklch(0.7 0.03 260)"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "oklch(1 0 0 / 0.04)" }}
                  contentStyle={{
                    background: "oklch(0.20 0.03 260)",
                    border: "1px solid oklch(1 0 0 / 0.1)",
                    borderRadius: 12,
                    color: "white",
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {stageData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-foreground">Overall completion</h2>
            <p className="text-xs text-muted-foreground">
              {total > 0
                ? `${Math.round((data.completed_all / total) * 100)}% of participants completed`
                : "No participants yet"}
            </p>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={completionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={2}
                  stroke="none"
                >
                  {completionData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.20 0.03 260)",
                    border: "1px solid oklch(1 0 0 / 0.1)",
                    borderRadius: 12,
                    color: "white",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex items-center justify-center gap-6 text-xs">
            {completionData.map((c) => (
              <div key={c.name} className="flex items-center gap-2">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: c.fill }}
                />
                <span className="text-muted-foreground">{c.name}</span>
                <span className="tabular-nums text-foreground">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 glass-card rounded-2xl p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-foreground">Completion by stage</h2>
          <p className="text-xs text-muted-foreground">
            Share of total logins that have finished each stage
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ProgressRow
            label="Training Completion"
            value={data.finished_training}
            total={total}
            accent="oklch(0.68 0.20 300)"
          />
          <ProgressRow
            label="Round 1 Completion"
            value={data.finished_round1}
            total={total}
            accent="oklch(0.75 0.17 55)"
          />
          <ProgressRow
            label="Round 2 Completion"
            value={data.finished_round2}
            total={total}
            accent="oklch(0.75 0.17 55)"
          />
          <ProgressRow
            label="Interview Completion"
            value={data.interview_completed}
            total={total}
            accent="oklch(0.78 0.13 200)"
          />
        </div>
      </section>

      <footer className="mt-8 text-center text-xs text-muted-foreground">
        Auto-refreshing every 30 seconds · Powered by Lovable
      </footer>
    </>
  );
}

function LoadingState() {
  return (
    <>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </section>
      <section className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SkeletonChart className="lg:col-span-2" />
        <SkeletonChart />
      </section>
    </>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="glass-card max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/15 text-destructive">
          <Database className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          Unable to connect to database
        </h2>
        <p className="mt-1 flex items-start justify-center gap-1.5 text-sm text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="break-all">{message}</span>
        </p>
        <button
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <RefreshCw className="h-4 w-4" />
          Retry connection
        </button>
      </div>
    </div>
  );
}
