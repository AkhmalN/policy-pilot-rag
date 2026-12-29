import { CenterContent } from "../components/layout/center-content";
import { PageHeader } from "../components/layout/top-bar";
import { ErrorState } from "../components/common/error-state";
import { LoadingState } from "../components/common/loading";
import { DocumentViewer } from "../features/documents/components/document-viewer";
import { MetadataCard } from "../features/documents/components/metadata-card";
import { ProcessingStats } from "../features/documents/components/processing-stats";
import { useDashboard } from "../features/dashboard/hooks/use-dashboard";
import { DocumentsList } from "../features/documents/components/document-list";

export function DashboardPage({
  isLoading,
  error,
}: {
  isLoading: boolean;
  error: string | null;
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
          <DocumentsList />
          <DocumentViewer document={null} />
          <MetadataCard document={null} />
          <ProcessingStats summary={summary} />
        </>
      )}
    </CenterContent>
  );
}
