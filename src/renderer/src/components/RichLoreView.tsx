import { useState, useRef, Fragment, ReactNode } from 'react'
import { DndNode, GlobalNodeRef, MapStackFrame } from '../types'
import { resolveGlobalWikiTarget, resolveWikiTargetNode } from '../utils/wikiLinks'
import { Link2, Layers } from 'lucide-react'

interface RichLoreViewProps {
  text?: string
  attribution?: string
  nodes: DndNode[]
  isPlayerView: boolean
  onNavigateToNode?: (nodeId: string) => void
  /** Optional global node index across Overmap + accessible Sub-Maps (prioritizing active map) */
  globalNodes?: GlobalNodeRef[]
  activeMapId?: string | null
  onNavigateGlobal?: (target: { nodeId: string; mapPath: MapStackFrame[] }) => void
  emptyText?: string
  paperLightSurface?: boolean
  compact?: boolean
}

function renderInlineFormatting(
  line: string,
  nodes: DndNode[],
  isPlayerView: boolean,
  onNavigateToNode?: (nodeId: string) => void,
  globalNodes?: GlobalNodeRef[],
  activeMapId?: string | null,
  onNavigateGlobal?: (target: { nodeId: string; mapPath: MapStackFrame[] }) => void,
  paperLightSurface = false
): ReactNode[] {
  // Tokenize [[Wiki Links]], **bold**, *italic*, and `code`
  const tokenRegex = /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  const parts = line.split(tokenRegex)

  return parts.map((part, idx) => {
    if (!part) return null

    if (part.startsWith('[[') && part.endsWith(']]')) {
      const rawInner = part.slice(2, -2)
      if (globalNodes && globalNodes.length > 0 && onNavigateGlobal) {
        const { ref, displayText } = resolveGlobalWikiTarget(rawInner, globalNodes, isPlayerView)
        if (ref) {
          const isOtherMap = ref.mapId !== (activeMapId ?? null)
          return (
            <button
              key={idx}
              type="button"
              onClick={() =>
                isOtherMap
                  ? onNavigateGlobal({ nodeId: ref.node.id, mapPath: ref.mapPath })
                  : onNavigateToNode?.(ref.node.id)
              }
              title={
                isOtherMap
                  ? `Jump to ${ref.node.data.label} (${ref.mapId === null ? 'Overmap' : `in ${ref.mapLabel}`})`
                  : `Jump to ${ref.node.data.label}`
              }
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded border text-xs font-semibold transition-colors align-baseline cursor-pointer ${
                paperLightSurface
                  ? 'bg-blue-100/90 text-blue-800 border-blue-300 hover:bg-blue-200/80'
                  : 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700/60 hover:bg-blue-100 dark:hover:bg-blue-800/60'
              }`}
            >
              {isOtherMap ? (
                <Layers
                  size={10}
                  aria-hidden="true"
                  className={paperLightSurface ? 'text-sky-700' : 'text-sky-500 dark:text-sky-300'}
                />
              ) : (
                <Link2 size={11} aria-hidden="true" />
              )}
              <span>{displayText}</span>
              {isOtherMap && (
                <span className="text-[9px] font-bold opacity-75">
                  · {ref.mapId === null ? 'Overmap' : ref.mapLabel}
                </span>
              )}
            </button>
          )
        }
      }

      const { node: matchedNode, displayText } = resolveWikiTargetNode(
        rawInner,
        nodes,
        isPlayerView
      )

      if (matchedNode) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onNavigateToNode?.(matchedNode.id)}
            title={`Jump to ${matchedNode.data.label}`}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded border text-xs font-semibold transition-colors align-baseline cursor-pointer ${
              paperLightSurface
                ? 'bg-blue-100/90 text-blue-800 border-blue-300 hover:bg-blue-200/80'
                : 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700/60 hover:bg-blue-100 dark:hover:bg-blue-800/60'
            }`}
          >
            <Link2 size={11} aria-hidden="true" />
            <span>{displayText}</span>
          </button>
        )
      }
      return (
        <span
          key={idx}
          className={`px-1 py-0.5 rounded text-xs font-medium ${
            paperLightSurface
              ? 'bg-stone-200/80 text-stone-800'
              : 'bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300'
          }`}
        >
          {displayText}
        </span>
      )
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong
          key={idx}
          className={paperLightSurface ? 'font-bold text-stone-950' : 'font-bold text-slate-900 dark:text-slate-100'}
        >
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      )
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className={`px-1 py-0.5 rounded font-mono text-xs ${
            paperLightSurface
              ? 'bg-amber-100/90 text-amber-900'
              : 'bg-slate-100 dark:bg-slate-900 text-amber-700 dark:text-amber-300'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    return <Fragment key={idx}>{part}</Fragment>
  })
}

function splitTrailingEpigraphAttribution(lines: string[]): {
  bodyLines: string[]
  detectedAttribution: string | null
} {
  let lastIdx = lines.length - 1
  while (lastIdx >= 0 && !lines[lastIdx].trim()) {
    lastIdx--
  }
  if (lastIdx <= 0) {
    return { bodyLines: lines, detectedAttribution: null }
  }
  const candidate = lines[lastIdx].trim()
  if (
    candidate.startsWith('— ') ||
    candidate.startsWith('– ') ||
    candidate.startsWith('-- ') ||
    candidate.startsWith('—')
  ) {
    const clean = candidate.replace(/^(--|—|–)\s*/, '').trim()
    if (clean.length > 0 && clean.length <= 160) {
      return {
        bodyLines: lines.slice(0, lastIdx),
        detectedAttribution: clean
      }
    }
  }
  return { bodyLines: lines, detectedAttribution: null }
}

export function RichLoreView({
  text,
  attribution,
  nodes,
  isPlayerView,
  onNavigateToNode,
  globalNodes,
  activeMapId = null,
  onNavigateGlobal,
  emptyText = 'No notes recorded.',
  paperLightSurface = false,
  compact = false
}: RichLoreViewProps) {
  const explicitAttribution = attribution?.trim() || null
  if (!text || !text.trim()) {
    if (!explicitAttribution) {
      return (
        <p
          className={`text-xs italic ${
            paperLightSurface ? 'text-stone-500' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {emptyText}
        </p>
      )
    }
    return (
      <div
        className={`flex flex-col ${compact ? 'gap-1 text-xs' : 'gap-1.5 text-sm'} leading-relaxed ${
          paperLightSurface ? 'text-stone-900' : 'text-slate-700 dark:text-slate-200'
        }`}
      >
        <footer
          data-testid="lore-epigraph-attribution"
          className={`mt-0.5 pt-1 border-t font-serif italic text-right ${
            compact ? 'text-[10.5px]' : 'text-xs'
          } ${
            paperLightSurface
              ? 'border-amber-800/20 text-stone-700'
              : 'border-slate-300/60 dark:border-slate-700/70 text-slate-600 dark:text-slate-300'
          }`}
        >
          — {explicitAttribution}
        </footer>
      </div>
    )
  }

  const rawLines = text.split('\n')
  const { bodyLines: lines, detectedAttribution } = splitTrailingEpigraphAttribution(rawLines)
  const finalAttribution = explicitAttribution || detectedAttribution

  return (
    <div
      className={`flex flex-col ${compact ? 'gap-1 text-xs' : 'gap-1.5 text-sm'} leading-relaxed ${
        paperLightSurface ? 'text-stone-900' : 'text-slate-700 dark:text-slate-200'
      }`}
    >
      {lines.map((rawLine, i) => {
        const trimmed = rawLine.trim()
        if (!trimmed) {
          return <div key={i} className="h-1" />
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4
              key={i}
              className={`text-xs font-bold uppercase tracking-wider mt-1 ${
                paperLightSurface ? 'text-stone-700' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {renderInlineFormatting(trimmed.slice(4), nodes, isPlayerView, onNavigateToNode, globalNodes, activeMapId, onNavigateGlobal, paperLightSurface)}
            </h4>
          )
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span
                className={`${paperLightSurface ? 'text-stone-500' : 'text-slate-400'} select-none mt-0.5`}
              >
                •
              </span>
              <span className="flex-1">
                {renderInlineFormatting(trimmed.slice(2), nodes, isPlayerView, onNavigateToNode, globalNodes, activeMapId, onNavigateGlobal, paperLightSurface)}
              </span>
            </div>
          )
        }
        return (
          <p key={i} className="whitespace-pre-wrap">
            {renderInlineFormatting(rawLine, nodes, isPlayerView, onNavigateToNode, globalNodes, activeMapId, onNavigateGlobal, paperLightSurface)}
          </p>
        )
      })}
      {finalAttribution && (
        <footer
          data-testid="lore-epigraph-attribution"
          className={`mt-1 pt-1 border-t font-serif italic text-right leading-snug ${
            compact ? 'text-[10.5px]' : 'text-xs'
          } ${
            paperLightSurface
              ? 'border-amber-800/20 text-stone-700'
              : 'border-slate-300/60 dark:border-slate-700/70 text-slate-600 dark:text-slate-300'
          }`}
        >
          — {renderInlineFormatting(finalAttribution, nodes, isPlayerView, onNavigateToNode, globalNodes, activeMapId, onNavigateGlobal, paperLightSurface)}
        </footer>
      )}
    </div>
  )
}

interface WikiLinkTextareaProps {
  value: string
  onChange: (next: string) => void
  onCommitStart?: () => void
  nodes: DndNode[]
  globalNodes?: GlobalNodeRef[]
  activeMapId?: string | null
  hideSecrets?: boolean
  placeholder?: string
  rows?: number
  className?: string
}

export function WikiLinkTextarea({
  value,
  onChange,
  onCommitStart,
  nodes,
  globalNodes,
  activeMapId = null,
  hideSecrets = false,
  placeholder,
  rows = 4,
  className = ''
}: WikiLinkTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const hasRecordedInSession = useRef(false)
  const [mentionQuery, setMentionQuery] = useState<string | null>(null)
  const [mentionStartIndex, setMentionStartIndex] = useState<number>(0)
  const [activeIndex, setActiveIndex] = useState(0)

  const candidates: Array<{ node: DndNode; mapTag?: string }> = (() => {
    if (mentionQuery === null) return []
    const q = mentionQuery.toLowerCase()
    if (globalNodes && globalNodes.length > 0) {
      const seenLabels = new Set<string>()
      const out: Array<{ node: DndNode; mapTag?: string }> = []
      for (const ref of globalNodes) {
        if (hideSecrets && ref.node.data?.isHidden) continue
        const label = ref.node.data?.label || ''
        const matches =
          label.toLowerCase().includes(q) ||
          (ref.node.data?.aliases || []).some((a) => a.toLowerCase().includes(q))
        if (!matches) continue
        const dedupeKey = `${label.trim().toLowerCase()}::${ref.node.data?.linkedEntityId || ref.node.id}`
        if (seenLabels.has(dedupeKey)) continue
        seenLabels.add(dedupeKey)
        const isOther = ref.mapId !== (activeMapId ?? null)
        out.push({
          node: ref.node,
          mapTag: isOther ? (ref.mapId === null ? 'Overmap' : `in ${ref.mapLabel}`) : undefined
        })
        if (out.length >= 10) break
      }
      return out
    }
    return nodes
      .filter((n) => {
        if (hideSecrets && n.data?.isHidden) return false
        if (n.data?.label?.toLowerCase().includes(q)) return true
        return (n.data?.aliases || []).some((a) => a.toLowerCase().includes(q))
      })
      .slice(0, 8)
      .map((node) => ({ node }))
  })()

  const detectWikiTrigger = (text: string, caret: number) => {
    const uptoCaret = text.slice(0, caret)
    const openIdx = uptoCaret.lastIndexOf('[[')
    if (openIdx === -1) {
      setMentionQuery(null)
      return
    }
    const between = uptoCaret.slice(openIdx + 2)
    if (between.includes(']]') || between.includes('\n')) {
      setMentionQuery(null)
      return
    }
    setMentionStartIndex(openIdx)
    setMentionQuery(between)
    setActiveIndex(0)
  }

  const insertCandidate = (label: string) => {
    const el = textareaRef.current
    if (!el) return
    const caret = el.selectionStart ?? value.length
    const before = value.slice(0, mentionStartIndex)
    const after = value.slice(caret)
    const inserted = `${before}[[${label}]]${after}`
    if (!hasRecordedInSession.current) {
      hasRecordedInSession.current = true
      onCommitStart?.()
    }
    onChange(inserted)
    setMentionQuery(null)
    requestAnimationFrame(() => {
      const nextCaret = before.length + label.length + 4
      el.focus()
      el.setSelectionRange(nextCaret, nextCaret)
    })
  }

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onFocus={() => {
          hasRecordedInSession.current = false
        }}
        onBlur={() => {
          hasRecordedInSession.current = false
          setTimeout(() => setMentionQuery(null), 150)
        }}
        onChange={(e) => {
          if (!hasRecordedInSession.current) {
            hasRecordedInSession.current = true
            onCommitStart?.()
          }
          onChange(e.target.value)
          detectWikiTrigger(e.target.value, e.target.selectionStart ?? e.target.value.length)
        }}
        onKeyDown={(e) => {
          if (mentionQuery !== null && candidates.length > 0) {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIndex((prev) => (prev + 1) % candidates.length)
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIndex((prev) => (prev - 1 + candidates.length) % candidates.length)
            } else if (e.key === 'Enter' || e.key === 'Tab') {
              e.preventDefault()
              insertCandidate(candidates[activeIndex].node.data.label)
            } else if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              setMentionQuery(null)
            }
          }
        }}
        className={
          className ||
          'border border-slate-300 dark:border-slate-700 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 w-full resize-y'
        }
      />

      {mentionQuery !== null && candidates.length > 0 && (
        <div className="absolute left-0 right-0 bottom-full mb-1 z-30 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl py-1 max-h-48 overflow-y-auto dcc-scroll-y">
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Link Entity ([[Name]] or [[Name|Display]])
          </div>
          {candidates.map(({ node: cand, mapTag }, idx) => {
            const matchedAlias =
              mentionQuery &&
              !cand.data.label.toLowerCase().includes(mentionQuery.toLowerCase())
                ? (cand.data.aliases || []).find((a) =>
                    a.toLowerCase().includes(mentionQuery.toLowerCase())
                  )
                : undefined
            return (
              <button
                key={`${cand.id}-${mapTag || 'local'}`}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault()
                  insertCandidate(cand.data.label)
                }}
                className={`w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                  idx === activeIndex
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60'
                }`}
              >
                <span className="truncate">
                  {cand.data.label}
                  {matchedAlias && (
                    <span className="text-[10px] text-slate-400 font-normal ml-1.5">
                      (aka {matchedAlias})
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  {mapTag && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-sky-100/80 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 text-[9px] font-bold">
                      <Layers size={9} aria-hidden="true" />
                      {mapTag}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400">
                    {cand.data.entityType}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
