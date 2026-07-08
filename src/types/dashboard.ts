export interface DashboardMetrics {
  total_logins: number;
  in_training: number;
  finished_training: number;
  in_round1: number;
  finished_round1: number;
  in_round2: number;
  finished_round2: number;
  in_interview: number;
  interview_completed: number;
  interview_expired: number;
  completed_all: number;
}

export interface DashboardResponse {
  ok: true;
  data: DashboardMetrics;
  fetchedAt: string;
}

export interface DashboardError {
  ok: false;
  error: string;
}