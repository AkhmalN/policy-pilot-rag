import { CollapsibleCard } from '../../../components/ui/collapsible-card'
import type { DocumentItem } from '../types/document.types'

const bars = [40, 65, 50, 80, 60, 90, 70, 100, 85, 95]

function BarChart() {
  return (
    <div className="flex h-16 items-end gap-1.5">
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-sm"
          style={{
            height: `${h}%`,
            background: 'linear-gradient(to top, #22D3EE, #3B82F6)',
            opacity: 0.4 + (i / bars.length) * 0.6,
          }}
        />
      ))}
    </div>
  )
}

function AreaChart({ color, gradientId }: { color: string; gradientId: string }) {
  return (
    <svg viewBox="0 0 120 48" className="h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 38 L15 30 L30 34 L45 22 L60 26 L75 14 L90 18 L105 8 L120 12 L120 48 L0 48 Z" fill={`url(#${gradientId})`} />
      <path d="M0 38 L15 30 L30 34 L45 22 L60 26 L75 14 L90 18 L105 8 L120 12" fill="none" stroke={color} strokeWidth="2" />
    </svg>
  )
}

export function ProcessingStats({ documents }: { documents: DocumentItem[] }) {
  const total = documents.length
  const indexed = documents.filter((d) => d.status === 'INDEXED').length
  const processing = documents.filter(
    (d) => d.status === 'UPLOADED' || d.status === 'PROCESSING',
  ).length
  const failed = documents.filter((d) => d.status === 'FAILED').length
  const indexedPct = total === 0 ? 0 : Math.round((indexed / total) * 100)

  return (
    <CollapsibleCard title="Document Processing Stats">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <p className="text-[13px] text-txt-secondary">Total Documents</p>
          <p className="mt-0.5 text-sm font-medium text-primary">{total}</p>
          <div className="mt-2">
            <BarChart />
          </div>
        </div>
        <div>
          <p className="text-[13px] text-txt-secondary">In Progress</p>
          <p className="mt-0.5 text-sm font-medium text-primary-2">{processing}</p>
          <div className="mt-2">
            <AreaChart color="#3B82F6" gradientId="areaBlue" />
          </div>
        </div>
        <div>
          <p className="text-[13px] text-txt-secondary">Vector Status</p>
          <p className={`mt-0.5 text-sm font-medium ${failed > 0 ? 'text-danger' : 'text-success'}`}>
            {failed > 0 ? `${failed} Failed` : indexed === total && total > 0 ? 'Complete' : 'Pending'}
          </p>
          <div className="mt-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-bg-elevated">
              <div
                className="h-full rounded-full bg-success transition-all duration-500"
                style={{ width: `${indexedPct}%` }}
              />
            </div>
            <p className="mt-2 text-[12px] text-txt-muted">
              {indexed}/{total} indexed
            </p>
          </div>
        </div>
        <div>
          <p className="text-[13px] text-txt-secondary">Semantic Indexing</p>
          <p className={`mt-0.5 text-sm font-medium ${indexedPct === 100 ? 'text-success' : 'text-primary-2'}`}>
            {indexedPct === 100 && total > 0 ? 'Ready' : `${indexedPct}%`}
          </p>
          <div className="mt-2">
            <AreaChart color="#34D399" gradientId="areaGreen" />
          </div>
        </div>
      </div>
    </CollapsibleCard>
  )
}
