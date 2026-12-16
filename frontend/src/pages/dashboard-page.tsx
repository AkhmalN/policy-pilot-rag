import { CenterContent } from "../components/layout/center-content";
import { PageHeader } from "../components/layout/top-bar";
import { ErrorState } from "../components/common/error-state";
import { LoadingState } from "../components/common/loading";
import { DocumentViewer } from "../features/documents/components/document-viewer";
import { MetadataCard } from "../features/documents/components/metadata-card";
import { ProcessingStats } from "../features/documents/components/processing-stats";
import type { DocumentItem } from "../features/documents/types/document.types";
import { useDashboard } from "../features/dashboard/hooks/use-dashboard";

export function DashboardPage({
  isLoading,
  error,
  selected,
}: {
  isLoading: boolean;
  error: string | null;
  selected: DocumentItem | null;
}) {
  const {
    data: summary,
    loading: summaryLoading,
    error: summaryError,
  } = useDashboard();
  console.log(summary);
  return (
    <CenterContent>
      <PageHeader
        title="Dashboard"
        description="Overview of your document pipeline and AI assistant."
      />
      {error && <ErrorState message={error} />}
      {summaryError && <ErrorState message={summaryError} />}
      {isLoading || summaryLoading ? (
        <LoadingState label="Memuat dokumen…" />
      ) : (
        <>
          <DocumentViewer document={selected} />
          <MetadataCard document={selected} />
          <ProcessingStats summary={summary} />
        </>
      )}
    </CenterContent>
  );
}
