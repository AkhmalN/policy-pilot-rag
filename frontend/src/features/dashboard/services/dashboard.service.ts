import { apiFetch } from "../../../lib/api-client";
import type { DashboardSummary } from "../types/dashboard.types";

export const getSummary = () => {
  return apiFetch<DashboardSummary>("/dashboard/summary");
};
