import { CenterContent } from '../components/layout/center-content'
import { PageHeader } from '../components/layout/top-bar'
import { EmptyState } from '../components/common/empty-state'

/** Placeholder page for modules whose backend endpoints are not available yet. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <CenterContent>
      <PageHeader title={title} description="This module is not wired to the backend yet." />
      <section className="card">
        <EmptyState
          title="Coming soon"
          description="Backend endpoints for this section are not implemented yet. Content shown here is a placeholder."
        />
      </section>
    </CenterContent>
  )
}
