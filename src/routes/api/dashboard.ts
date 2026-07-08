import { createFileRoute } from "@tanstack/react-router";
import { DASHBOARD_QUERY } from "@/lib/dashboard-query";
import type { DashboardMetrics } from "@/types/dashboard";

export const Route = createFileRoute("/api/dashboard")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { queryDashboard } = await import("@/lib/db.server");
          const row = await queryDashboard<Record<string, string | number>>(DASHBOARD_QUERY);
          const metrics: DashboardMetrics = {
            total_logins: Number(row.total_logins ?? 0),
            in_training: Number(row.in_training ?? 0),
            finished_training: Number(row.finished_training ?? 0),
            in_round1: Number(row.in_round1 ?? 0),
            finished_round1: Number(row.finished_round1 ?? 0),
            in_round2: Number(row.in_round2 ?? 0),
            finished_round2: Number(row.finished_round2 ?? 0),
            in_interview: Number(row.in_interview ?? 0),
            interview_completed: Number(row.interview_completed ?? 0),
            interview_expired: Number(row.interview_expired ?? 0),
            completed_all: Number(row.completed_all ?? 0),
          };
          return Response.json({
            ok: true,
            data: metrics,
            fetchedAt: new Date().toISOString(),
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          console.error("[/api/dashboard] failed:", message);
          return Response.json(
            { ok: false, error: message },
            { status: 500 },
          );
        }
      },
    },
  },
});