import { useMemo, useState } from 'react'
import {
  CampaignHealthIssue,
  CampaignHealthReport,
  HealthIssueCategory
} from '../utils/campaignHealthAudit'
import { NativeModal } from './NativeModal'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Info,
  Plus,
  RefreshCw,
  ShieldAlert,
  X
} from 'lucide-react'

interface CampaignHealthModalProps {
  open: boolean
  onClose: () => void
  report: CampaignHealthReport
  spoilerWatchlist: string[]
  onAddWatchlistTerm: (term: string) => void
  onRemoveWatchlistTerm: (term: string) => void
  onRescan: () => void
  onJumpToIssue: (issue: CampaignHealthIssue) => void
}

const CATEGORY_META: Record<HealthIssueCategory, { label: string; desc: string }> = {
  spoiler: { label: 'DM Spoiler Watchlist', desc: 'Keywords or private portals exposed on public surfaces' },
  dangling: { label: 'Dangling References', desc: 'Broken canonical links, missing sub-maps, or bad portals' },
  wikilink: { label: 'Broken [[Wiki-Links]]', desc: 'Links that do not resolve to any entity or alias' },
  overlap: { label: 'Layout Overlaps', desc: 'Overlapping cards, Lore Boxes, group headers, or bounds' },
  crowding: { label: 'Edge & Port Crowding', desc: 'Tight labeled facet spans or stacked anchor points' },
  'empty-lore': { label: 'Empty Pinned Lore Boxes', desc: 'Visible canvas callouts with blank backing text' }
}

const CATEGORY_ORDER: HealthIssueCategory[] = [
  'spoiler',
  'dangling',
  'wikilink',
  'overlap',
  'crowding',
  'empty-lore'
]

export default function CampaignHealthModal({
  open,
  onClose,
  report,
  spoilerWatchlist,
  onAddWatchlistTerm,
  onRemoveWatchlistTerm,
  onRescan,
  onJumpToIssue
}: CampaignHealthModalProps) {
  const [termInput, setTermInput] = useState('')
  const [activeCategory, setActiveCategory] = useState<HealthIssueCategory | 'all'>('all')

  const grouped = useMemo(() => {
    const map = new Map<HealthIssueCategory, CampaignHealthIssue[]>()
    for (const cat of CATEGORY_ORDER) map.set(cat, [])
    for (const issue of report.issues) {
      map.get(issue.category)?.push(issue)
    }
    return map
  }, [report.issues])

  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = termInput.trim()
    if (!clean) return
    onAddWatchlistTerm(clean)
    setTermInput('')
  }

  const displayedCategories =
    activeCategory === 'all'
      ? CATEGORY_ORDER.filter((cat) => (grouped.get(cat)?.length || 0) > 0)
      : CATEGORY_ORDER.filter((cat) => cat === activeCategory && (grouped.get(cat)?.length || 0) > 0)

  return (
    <NativeModal
      open={open}
      onClose={onClose}
      title="Campaign Health & Spoiler Check"
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-col gap-4">
        {/* Spoiler Watchlist Editor */}
        <section className="rounded-xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <ShieldAlert size={14} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>DM Spoiler Watchlist</span>
              </div>
              <p className="text-[11px] text-amber-800/85 dark:text-amber-200/75 mt-0.5">
                Saved inside this DM <code>.dcmind</code> file and 100% stripped from Player View, Player TV, and Player Handout exports.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddTerm} className="flex items-center gap-2">
            <input
              type="text"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
              placeholder="Add secret term to watch (e.g. traitor, guild spy, true name)…"
              className="flex-1 dcc-surface-input border rounded-lg px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>

          {spoilerWatchlist.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {spoilerWatchlist.map((term) => (
                <span
                  key={term}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-[11px] font-semibold text-amber-900 dark:text-amber-200"
                >
                  <span>{term}</span>
                  <button
                    type="button"
                    aria-label={`Remove watchlist term ${term}`}
                    onClick={() => onRemoveWatchlistTerm(term)}
                    className="text-amber-600 hover:text-rose-600 cursor-pointer"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-stretch">
          <div className="rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">Errors</div>
            <div className="text-lg font-extrabold text-rose-700 dark:text-rose-200 tabular-nums">{report.errorCount}</div>
          </div>
          <div className="rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Warnings</div>
            <div className="text-lg font-extrabold text-amber-700 dark:text-amber-200 tabular-nums">{report.warningCount}</div>
          </div>
          <div className="rounded-lg border border-sky-200 dark:border-sky-800/60 bg-sky-50/70 dark:bg-sky-950/30 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">Info</div>
            <div className="text-lg font-extrabold text-sky-700 dark:text-sky-200 tabular-nums">{report.infoCount}</div>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Maps Scanned</div>
            <div className="text-lg font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{report.mapsScanned}</div>
          </div>
          <button
            type="button"
            onClick={onRescan}
            className="rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-600 hover:bg-sky-700 text-white px-3 py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Re-Scan</span>
          </button>
        </div>

        {/* Category Filters */}
        {report.issues.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              All ({report.issues.length})
            </button>
            {CATEGORY_ORDER.map((cat) => {
              const count = grouped.get(cat)?.length || 0
              if (count === 0) return null
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {CATEGORY_META[cat].label} ({count})
                </button>
              )
            })}
          </div>
        )}

        {/* Issue List */}
        {report.issues.length === 0 ? (
          <div className="rounded-xl border border-emerald-300/70 dark:border-emerald-700/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 text-center flex flex-col items-center gap-2">
            <CheckCircle2 size={26} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              All clear across {report.mapsScanned} maps!
            </div>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-200/75">
              Zero spoiler leaks, dangling references, broken wiki-links, or card overlaps detected.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {displayedCategories.map((cat) => {
              const list = grouped.get(cat) || []
              return (
                <details
                  key={cat}
                  open
                  className="group rounded-lg border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50 overflow-hidden"
                >
                  <summary className="list-none px-3 py-2 flex items-center gap-2 cursor-pointer select-none bg-slate-50/90 dark:bg-slate-950/50 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <ChevronRight
                      size={13}
                      aria-hidden="true"
                      className="shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                    />
                    <span>{CATEGORY_META[cat].label}</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] tabular-nums">
                      {list.length}
                    </span>
                    <span className="hidden sm:inline text-[10.5px] font-normal text-slate-500 dark:text-slate-400 truncate">
                      — {CATEGORY_META[cat].desc}
                    </span>
                  </summary>
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                    {list.map((issue, idx) => (
                      <div
                        key={issue.id}
                        style={
                          idx >= 8
                            ? ({
                                contentVisibility: 'auto',
                                containIntrinsicSize: 'auto none auto 56px'
                              } as React.CSSProperties)
                            : undefined
                        }
                        className="px-3 py-2 flex items-start justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          {issue.severity === 'error' ? (
                            <ShieldAlert size={14} className="text-rose-500 shrink-0 mt-0.5" aria-hidden="true" />
                          ) : issue.severity === 'warning' ? (
                            <AlertTriangle size={14} className="text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                          ) : (
                            <Info size={14} className="text-sky-500 shrink-0 mt-0.5" aria-hidden="true" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 break-words">
                              {issue.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 break-words">
                              {issue.detail}
                            </div>
                            <div className="text-[10px] font-medium text-sky-700 dark:text-sky-300 mt-0.5">
                              Map: {issue.mapLabel}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose()
                            onJumpToIssue(issue)
                          }}
                          className="shrink-0 px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Jump</span>
                          <ArrowUpRight size={11} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </details>
              )
            })}
          </div>
        )}
      </div>
    </NativeModal>
  )
}
