import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Download,
  FileCode2,
  FileSpreadsheet,
  FolderOpen,
  LayoutGrid,
  Link2,
  Network,
  Sparkles,
  Table2,
  Upload,
  VenetianMask
} from 'lucide-react'
import { NativeModal } from './NativeModal'
import { useStore } from '../store/useStore'
import { CustomEntityType, DndEdge, DndNode } from '../types'
import {
  CSV_ROLE_LABELS,
  CsvColumnRole,
  ImportDraft,
  ImportLayoutMode,
  ImportSourceKind,
  MERMAID_QUICK_EXAMPLE,
  OUTLINE_QUICK_EXAMPLE,
  ParsedCsvTable,
  buildCsvStarterTemplate,
  inferCsvSchema,
  parseCsvTablesToDraft,
  parseJsonCanvas,
  parseObsidianMarkdownFiles,
  parseQuickBuildText
} from '../utils/dataImporters'
import {
  compressDraftPortraits,
  resolveImportLayoutAndMerge
} from '../utils/importLayoutEngine'

interface ImportDataModalProps {
  open: boolean
  onClose: () => void
  hasUnsavedChanges: boolean
  onConfirmImport: (payload: {
    mode: 'merge' | 'replace'
    nodes: DndNode[]
    edges: DndEdge[]
    customEntityTypes: CustomEntityType[]
    campaignTitle?: string
    stats: {
      newEntities: number
      matchedEntities: number
      newGroups: number
      newEdges: number
      dmSecretCount: number
    }
    addedNodeIds: string[]
  }) => Promise<boolean>
}

const IMPORT_TABS: Array<{ id: ImportSourceKind; label: string; Icon: any }> = [
  { id: 'obsidian', label: 'Obsidian Vault', Icon: FolderOpen },
  { id: 'canvas', label: 'JSON Canvas', Icon: Network },
  { id: 'csv', label: 'CSV / TSV', Icon: Table2 },
  { id: 'paste', label: 'Paste Outline / Mermaid', Icon: FileCode2 }
]

const ALL_CSV_ROLES = Object.keys(CSV_ROLE_LABELS) as CsvColumnRole[]

export default function ImportDataModal({
  open,
  onClose,
  hasUnsavedChanges,
  onConfirmImport
}: ImportDataModalProps) {
  const { nodes, edges, customEntityTypes } = useStore()
  const baseId = useId()
  const [activeTab, setActiveTab] = useState<ImportSourceKind>('obsidian')

  // Per-tab parsed source state
  const [obsidianDraft, setObsidianDraft] = useState<ImportDraft | null>(null)
  const [obsidianMeta, setObsidianMeta] = useState<{
    folderName: string
    fileCount: number
    imageCount: number
    skippedCount: number
  } | null>(null)
  const [includeInlineWikiLinks, setIncludeInlineWikiLinks] = useState(true)

  const [canvasDraft, setCanvasDraft] = useState<ImportDraft | null>(null)
  const [canvasFileName, setCanvasFileName] = useState<string>('')

  const [entitiesCsv, setEntitiesCsv] = useState<ParsedCsvTable | null>(null)
  const [connectionsCsv, setConnectionsCsv] = useState<ParsedCsvTable | null>(null)

  const [pasteText, setPasteText] = useState('')

  // Destination & layout controls
  const [importMode, setImportMode] = useState<'merge' | 'replace'>(
    nodes.length > 0 ? 'merge' : 'replace'
  )
  const [layoutMode, setLayoutMode] = useState<ImportLayoutMode>('clusters')
  const [wrapGroups, setWrapGroups] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Browser fallbacks when running outside Electron
  const folderInputRef = useRef<HTMLInputElement>(null)
  const canvasInputRef = useRef<HTMLInputElement>(null)
  const csvEntitiesInputRef = useRef<HTMLInputElement>(null)
  const csvConnectionsInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setErrorMsg(null)
    setImportMode(useStore.getState().nodes.length > 0 ? 'merge' : 'replace')
  }, [open])

  const csvDraft = useMemo(() => {
    if (!entitiesCsv && !connectionsCsv) return null
    return parseCsvTablesToDraft({
      entitiesTable: entitiesCsv,
      connectionsTable: connectionsCsv,
      titleFallback:
        entitiesCsv?.fileName?.replace(/\.[^.]+$/, '') ||
        connectionsCsv?.fileName?.replace(/\.[^.]+$/, '') ||
        'Imported CSV Map'
    })
  }, [entitiesCsv, connectionsCsv])

  const pasteDraft = useMemo(() => {
    if (!pasteText.trim()) return null
    return parseQuickBuildText(pasteText)
  }, [pasteText])

  const activeDraft: ImportDraft | null =
    activeTab === 'obsidian'
      ? obsidianDraft
      : activeTab === 'canvas'
        ? canvasDraft
        : activeTab === 'csv'
          ? csvDraft
          : pasteDraft

  const effectiveLayoutMode: ImportLayoutMode =
    activeTab === 'canvas' ? 'preserve' : layoutMode === 'preserve' ? 'clusters' : layoutMode

  const previewResult = useMemo(() => {
    if (!activeDraft || activeDraft.entities.length === 0) return null
    return resolveImportLayoutAndMerge({
      draft: activeDraft,
      options: {
        mode: importMode,
        layoutMode: effectiveLayoutMode,
        wrapGroups,
        includeInlineWikiLinks:
          activeTab === 'obsidian' ? includeInlineWikiLinks : false
      },
      existingNodes: nodes,
      existingEdges: edges,
      existingCustomTypes: customEntityTypes
    })
  }, [
    activeDraft,
    importMode,
    effectiveLayoutMode,
    wrapGroups,
    activeTab,
    includeInlineWikiLinks,
    nodes,
    edges,
    customEntityTypes
  ])

  const handlePickObsidianFolder = async () => {
    setErrorMsg(null)
    if (window.api?.pickObsidianFolder) {
      setIsBusy(true)
      try {
        const res = await window.api.pickObsidianFolder()
        if (res.canceled) return
        if (!res.success || !res.files) {
          setErrorMsg(res.error || 'Could not scan selected folder.')
          return
        }
        const draft = parseObsidianMarkdownFiles(
          res.files,
          res.imageAssets,
          res.folderName || 'Obsidian Vault'
        )
        setObsidianDraft(draft)
        setIncludeInlineWikiLinks(draft.defaultIncludeInlineWikiLinks)
        setObsidianMeta({
          folderName: res.folderName || 'Vault',
          fileCount: res.files.length,
          imageCount: Object.keys(res.imageAssets || {}).length,
          skippedCount: res.skippedCount || 0
        })
      } finally {
        setIsBusy(false)
      }
      return
    }
    if (folderInputRef.current) {
      folderInputRef.current.value = ''
      folderInputRef.current.click()
    }
  }

  const handleBrowserFolderFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setIsBusy(true)
    setErrorMsg(null)
    try {
      const files: Array<{ relativePath: string; content: string }> = []
      const imageAssets: Record<string, string> = {}
      let folderName = 'Obsidian Vault'
      const all = Array.from(fileList)
      if (all[0]?.webkitRelativePath) {
        folderName = all[0].webkitRelativePath.split('/')[0] || folderName
      }
      for (const f of all.slice(0, 600)) {
        const rel = (f.webkitRelativePath || f.name).replace(/^[^/]+\//, '')
        if (/\.(md)$/i.test(f.name)) {
          files.push({ relativePath: rel, content: await f.text() })
        } else if (/\.(png|jpe?g|webp|gif)$/i.test(f.name) && f.size <= 4 * 1024 * 1024) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const r = new FileReader()
            r.onload = () => resolve(r.result as string)
            r.onerror = () => reject(new Error('Image read failed'))
            r.readAsDataURL(f)
          })
          imageAssets[rel] = dataUrl
        }
      }
      const draft = parseObsidianMarkdownFiles(files, imageAssets, folderName)
      setObsidianDraft(draft)
      setIncludeInlineWikiLinks(draft.defaultIncludeInlineWikiLinks)
      setObsidianMeta({
        folderName,
        fileCount: files.length,
        imageCount: Object.keys(imageAssets).length,
        skippedCount: Math.max(0, all.length - 600)
      })
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to read selected folder.')
    } finally {
      setIsBusy(false)
    }
  }

  const handlePickCanvas = async () => {
    setErrorMsg(null)
    if (window.api?.pickImportFile) {
      setIsBusy(true)
      try {
        const res = await window.api.pickImportFile('canvas')
        if (res.canceled) return
        if (!res.success || !res.data) {
          setErrorMsg(res.error || 'Could not read .canvas file.')
          return
        }
        const fName = res.fileName || 'canvas.canvas'
        setCanvasFileName(fName)
        setCanvasDraft(
          parseJsonCanvas(
            res.data,
            res.siblingFiles,
            res.imageAssets,
            fName.replace(/\.canvas$/i, '')
          )
        )
      } finally {
        setIsBusy(false)
      }
      return
    }
    if (canvasInputRef.current) {
      canvasInputRef.current.value = ''
      canvasInputRef.current.click()
    }
  }

  const handlePickCsv = async (targetRole: 'entities' | 'connections') => {
    setErrorMsg(null)
    if (window.api?.pickImportFile) {
      const res = await window.api.pickImportFile('csv')
      if (res.canceled || !res.success || !res.data) {
        if (res.error) setErrorMsg(res.error)
        return
      }
      const parsed = inferCsvSchema(res.data, res.fileName)
      if (targetRole === 'connections' && parsed.detectedKind !== 'connections') {
        parsed.detectedKind = 'connections'
      }
      if (targetRole === 'entities') setEntitiesCsv(parsed)
      else setConnectionsCsv(parsed)
      return
    }
    const ref = targetRole === 'entities' ? csvEntitiesInputRef.current : csvConnectionsInputRef.current
    if (ref) {
      ref.value = ''
      ref.click()
    }
  }

  const handleDownloadCsvTemplate = async (kind: 'entities' | 'connections') => {
    const csv = buildCsvStarterTemplate(kind)
    const suggested =
      kind === 'entities' ? 'dice-chaos-entities-template' : 'dice-chaos-connections-template'
    if (window.api?.saveCsvTemplate) {
      await window.api.saveCsvTemplate(csv, suggested)
      return
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${suggested}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const updateCsvColumnMapping = (
    which: 'entities' | 'connections',
    colIdx: number,
    nextRole: CsvColumnRole
  ) => {
    const updater = (prev: ParsedCsvTable | null): ParsedCsvTable | null => {
      if (!prev) return prev
      return {
        ...prev,
        mapping: {
          ...prev.mapping,
          [colIdx]: nextRole
        }
      }
    }
    if (which === 'entities') setEntitiesCsv(updater)
    else setConnectionsCsv(updater)
  }

  const handleCommit = async () => {
    if (!activeDraft || !previewResult) return
    setIsBusy(true)
    setErrorMsg(null)
    try {
      const compressedDraft = await compressDraftPortraits(activeDraft)
      const finalResolved = resolveImportLayoutAndMerge({
        draft: compressedDraft,
        options: {
          mode: importMode,
          layoutMode: effectiveLayoutMode,
          wrapGroups,
          includeInlineWikiLinks:
            activeTab === 'obsidian' ? includeInlineWikiLinks : false
        },
        existingNodes: nodes,
        existingEdges: edges,
        existingCustomTypes: customEntityTypes
      })
      const committed = await onConfirmImport({
        mode: importMode,
        nodes: finalResolved.nodes,
        edges: finalResolved.edges,
        customEntityTypes: finalResolved.customEntityTypes,
        campaignTitle: activeDraft.suggestedTitle,
        stats: finalResolved.stats,
        addedNodeIds: finalResolved.addedNodeIds
      })
      if (committed) {
        onClose()
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Import failed.')
    } finally {
      setIsBusy(false)
    }
  }

  const renderCsvMapper = (table: ParsedCsvTable, which: 'entities' | 'connections') => (
    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-bold text-slate-700 dark:text-slate-200 truncate">
          {which === 'entities' ? 'Entities Table' : 'Connections Table'}:{' '}
          <span className="font-mono text-sky-600 dark:text-sky-400">
            {table.fileName || `${table.rows.length} rows`}
          </span>
        </span>
        <button
          type="button"
          onClick={() => (which === 'entities' ? setEntitiesCsv(null) : setConnectionsCsv(null))}
          className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
        >
          Clear
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-28 overflow-y-auto dcc-scroll-y pr-1">
        {table.headers.map((hdr, idx) => (
          <label
            key={`${hdr}-${idx}`}
            className="flex flex-col gap-0.5 text-[10px] bg-white dark:bg-slate-800/80 p-1.5 rounded border border-slate-200/80 dark:border-slate-700"
          >
            <span className="font-bold text-slate-600 dark:text-slate-300 truncate" title={hdr}>
              {hdr || `Column ${idx + 1}`}
            </span>
            <select
              value={table.mapping[idx] || 'ignore'}
              onChange={(e) =>
                updateCsvColumnMapping(which, idx, e.target.value as CsvColumnRole)
              }
              className="dcc-surface-input border rounded px-1 py-0.5 text-[10px] font-medium cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            >
              {ALL_CSV_ROLES.map((r) => (
                <option key={r} value={r}>
                  {CSV_ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </div>
  )

  return (
    <NativeModal
      open={open}
      onClose={onClose}
      title="Import Data Studio"
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-col gap-3.5 text-xs">
        {/* Source Tabs */}
        <div
          role="tablist"
          aria-label="Import Data Source"
          className="flex flex-wrap border-b border-slate-200 dark:border-slate-700 -mx-5 px-5 -mt-1 gap-1"
        >
          {IMPORT_TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const Icon = tab.Icon
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${baseId}-import-tab-${tab.id}`}
                aria-selected={isActive}
                onClick={() => {
                  setErrorMsg(null)
                  setActiveTab(tab.id)
                }}
                className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-sky-600 text-sky-600 dark:text-sky-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2"
          >
            <AlertTriangle size={14} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tab 1: Obsidian Vault */}
        {activeTab === 'obsidian' && (
          <div className="flex flex-col gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  Import Obsidian Vault / Markdown Folder
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Reads <code>.md</code> notes, YAML frontmatter, tags, aliases, DM Secrets,{' '}
                  <code>## Relationships</code>, inline <code>[[Wiki-Links]]</code>, and local
                  portrait images (including exported Dice Chaos Obsidian Vaults).
                </p>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handlePickObsidianFolder()}
                className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <FolderOpen size={14} aria-hidden="true" />
                <span>{obsidianMeta ? 'Choose Another Folder…' : 'Select Vault Folder…'}</span>
              </button>
            </div>

            {obsidianMeta && obsidianDraft && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-800/60">
                <div className="text-[11px] text-slate-700 dark:text-slate-200">
                  Scanned <strong>{obsidianMeta.folderName}</strong>: {obsidianMeta.fileCount} note
                  {obsidianMeta.fileCount === 1 ? '' : 's'}
                  {obsidianMeta.imageCount > 0 ? `, ${obsidianMeta.imageCount} image(s)` : ''}
                  {obsidianMeta.skippedCount > 0
                    ? ` (${obsidianMeta.skippedCount} skipped beyond scan cap)`
                    : ''}
                </div>
                <label className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeInlineWikiLinks}
                    onChange={(e) => setIncludeInlineWikiLinks(e.target.checked)}
                    className="rounded cursor-pointer"
                  />
                  <span>
                    Create connections from inline <code>[[Wiki-Links]]</code> (+
                    {obsidianDraft.inlineWikiLinkCount})
                  </span>
                </label>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: JSON Canvas */}
        {activeTab === 'canvas' && (
          <div className="flex flex-col gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">
                  Import Obsidian JSON Canvas (<code>.canvas</code>)
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Preserves native card positions, dimensions, colors, directional labeled arrows,
                  Group frames, and sibling linked <code>.md</code> / image files in the same folder.
                </p>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handlePickCanvas()}
                className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <Upload size={14} aria-hidden="true" />
                <span>{canvasFileName ? 'Load Another .canvas…' : 'Select .canvas File…'}</span>
              </button>
            </div>
            {canvasFileName && (
              <div className="px-3 py-1.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-800 dark:text-emerald-200 font-semibold">
                Loaded <code>{canvasFileName}</code> (Preserving native coordinates &amp; groups)
              </div>
            )}
          </div>
        )}

        {/* Tab 3: CSV / TSV */}
        {activeTab === 'csv' && (
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <FileSpreadsheet size={14} className="text-sky-500" /> Entities Roster CSV
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDownloadCsvTemplate('entities')}
                    className="text-[10px] font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Download size={10} /> Starter CSV
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Import NPCs, PCs, locations, factions, stats, tags, and DM secrets from Excel,
                  Sheets, or Notion.
                </p>
                <button
                  type="button"
                  onClick={() => void handlePickCsv('entities')}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload size={12} /> Select Entities CSV / TSV…
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Link2 size={14} className="text-indigo-500" /> Connections CSV (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDownloadCsvTemplate('connections')}
                    className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <Download size={10} /> Starter CSV
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Kumu-style <code>Source, Target, Relationship</code> edge list. Works alone or
                  paired with an Entities CSV.
                </p>
                <button
                  type="button"
                  onClick={() => void handlePickCsv('connections')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload size={12} /> Select Connections CSV / TSV…
                </button>
              </div>
            </div>

            {entitiesCsv && renderCsvMapper(entitiesCsv, 'entities')}
            {connectionsCsv && renderCsvMapper(connectionsCsv, 'connections')}
          </div>
        )}

        {/* Tab 4: Paste Outline / Mermaid */}
        {activeTab === 'paste' && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                Paste indented outlines (<code>- [NPC] Name</code>) or Mermaid diagrams (
                <code>flowchart</code> / <code>subgraph</code> / <code>mindmap</code>):
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPasteText(MERMAID_QUICK_EXAMPLE)}
                  className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-semibold cursor-pointer"
                >
                  Load Mermaid Example
                </button>
                <button
                  type="button"
                  onClick={() => setPasteText(OUTLINE_QUICK_EXAMPLE)}
                  className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[10px] font-semibold cursor-pointer"
                >
                  Load Outline Example
                </button>
              </div>
            </div>
            <textarea
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              aria-label="Paste outline or Mermaid diagram"
              placeholder={`flowchart LR\n  subgraph Harbor Faction\n    [NPC] Captain[Captain Marrow] -->|Blackmails| [NPC] Mayor[Mayor Thorne]\n  end\n\nOR indented bullets:\n- [Organization] Iron Guild\n  - [NPC] Captain Marrow\n  - [Item] Ledgers`}
              className="w-full dcc-surface-input border rounded-lg p-2.5 font-mono text-[11px] leading-relaxed resize-y"
            />
          </div>
        )}

        {/* Live Preview, Layout & Destination Options */}
        {activeDraft && previewResult && (
          <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-[#0a1022]/85 border border-slate-200 dark:border-slate-700 flex flex-col gap-3">
            {/* Counts & Badges */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                +{previewResult.stats.newEntities} New Entities
              </span>
              {previewResult.stats.matchedEntities > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 text-[10px] font-bold">
                  ~{previewResult.stats.matchedEntities} Matched Existing
                </span>
              )}
              {previewResult.stats.newGroups > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">
                  {previewResult.stats.newGroups} Group Frames
                </span>
              )}
              <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300/70 dark:border-slate-600 text-[10px] font-bold">
                {previewResult.stats.newEdges} Connections
              </span>
              {previewResult.stats.dmSecretCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35 text-[10px] font-bold inline-flex items-center gap-1">
                  <VenetianMask size={11} aria-hidden="true" />
                  <span>{previewResult.stats.dmSecretCount} DM Secrets Protected</span>
                </span>
              )}
            </div>

            {activeDraft.warnings.length > 0 && (
              <div className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle size={12} className="shrink-0" />
                <span>{activeDraft.warnings[0]}</span>
              </div>
            )}

            {/* Compact Sample Entity List */}
            <div className="max-h-24 overflow-y-auto dcc-scroll-y flex flex-wrap gap-1">
              {activeDraft.entities.slice(0, 14).map((e) => (
                <span
                  key={e.tempId}
                  className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-medium text-slate-700 dark:text-slate-200"
                >
                  <span className="font-bold text-sky-600 dark:text-sky-400">[{e.entityType}]</span>{' '}
                  {e.label}
                </span>
              ))}
              {activeDraft.entities.length > 14 && (
                <span className="px-2 py-0.5 text-[10px] text-slate-400 font-semibold">
                  +{activeDraft.entities.length - 14} more…
                </span>
              )}
            </div>

            {/* Destination & Layout Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Import Destination
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={importMode === 'merge'}
                    onClick={() => setImportMode('merge')}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      importMode === 'merge'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    Add &amp; Merge Current
                  </button>
                  <button
                    type="button"
                    aria-pressed={importMode === 'replace'}
                    onClick={() => setImportMode('replace')}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      importMode === 'replace'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    Fresh New Map
                  </button>
                </div>
                {importMode === 'replace' && hasUnsavedChanges && (
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                    Replacing will prompt to save unsaved changes first.
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <LayoutGrid size={10} /> Layout Arrangement
                </span>
                {activeTab === 'canvas' ? (
                  <div className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Preserving native JSON Canvas positions
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'clusters', label: 'Clustered' },
                        { id: 'layered', label: 'Layered L→R' },
                        { id: 'grid', label: 'Clean Grid' }
                      ] as Array<{ id: ImportLayoutMode; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={layoutMode === opt.id}
                        onClick={() => setLayoutMode(opt.id)}
                        className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold cursor-pointer ${
                          layoutMode === opt.id
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
                {(activeDraft.groups.length > 0 ||
                  activeDraft.entities.some((e) => Boolean(e.groupName))) && (
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={wrapGroups}
                      onChange={(e) => setWrapGroups(e.target.checked)}
                      className="rounded cursor-pointer"
                    />
                    <span>Wrap folders / factions / subgraphs as Group Frames</span>
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/80 dark:border-slate-700/70">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {importMode === 'merge' ? '100% undoable in one step with Ctrl+Z.' : ''}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!previewResult || isBusy}
              onClick={() => void handleCommit()}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {isBusy ? (
                <Sparkles size={13} className="animate-spin" />
              ) : (
                <Check size={14} strokeWidth={2.5} />
              )}
              <span>
                {importMode === 'replace'
                  ? 'Create New Map from Import'
                  : 'Add & Merge into Map'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Hidden Browser File Fallbacks (non-Electron dev tabs) */}
      <input
        ref={folderInputRef}
        type="file"
        {...({ webkitdirectory: '' } as any)}
        multiple
        className="hidden"
        onChange={(e) => void handleBrowserFolderFiles(e.target.files)}
      />
      <input
        ref={canvasInputRef}
        type="file"
        accept=".canvas,application/json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          setCanvasFileName(f.name)
          setCanvasDraft(parseJsonCanvas(await f.text(), undefined, undefined, f.name.replace(/\.canvas$/i, '')))
        }}
      />
      <input
        ref={csvEntitiesInputRef}
        type="file"
        accept=".csv,.tsv,.txt,text/csv"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          setEntitiesCsv(inferCsvSchema(await f.text(), f.name))
        }}
      />
      <input
        ref={csvConnectionsInputRef}
        type="file"
        accept=".csv,.tsv,.txt,text/csv"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          if (!f) return
          const parsed = inferCsvSchema(await f.text(), f.name)
          parsed.detectedKind = 'connections'
          setConnectionsCsv(parsed)
        }}
      />
    </NativeModal>
  )
}
