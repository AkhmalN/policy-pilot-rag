import { useQuery } from "@tanstack/react-query";
import { getSummary } from "../services/dashboard.service";

const QUERY_KEY = {
  summary: "SUMMARY",
};

export function useDashboard() {
  const query = useQuery({
    queryKey: [QUERY_KEY.summary],
    queryFn: () => getSummary(),
  });

  return {
    data: query?.data,
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
  };
}
