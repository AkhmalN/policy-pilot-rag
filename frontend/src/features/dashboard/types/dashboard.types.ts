import type { DocumentItem } from "../../documents/types/document.types";

export interface DashboardSummary {
  totalDocuments: number;
  totalInProgress: number;
  totalIndexed: number;
  latestDocument: DocumentItem[];
  meta: {
    period: "DAY" | "WEEK" | "MONTH";
  };
}
