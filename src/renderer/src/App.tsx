import { useMemo, useEffect, useState, useRef, useCallback, useSyncExternalStore } from 'react'
import {
  ReactFlow,
  Controls,
  MiniMap,
  ConnectionMode,
  ReactFlowProvider,
  useReactFlow,
  OnConnectStart,
  OnConnectEnd
} from '@xyflow/react'
import {
  ConnectFromSpec,
  clearMarqueeCapturedWaypoints,
  setMarqueeCapturedWaypoints,
  setMarqueeSelectionActive,
  useStore
} from './store/useStore'
import { STARTER_CAMPAIGN_TITLE } from './store/starterMap'
import { DUNE_CAMPAIGN_TITLE } from './store/duneShowcaseMap'
import { LOTR_CAMPAIGN_TITLE } from './store/lotrShowcaseMap'
import {
  CameraBookmark,
  CanvasTheme,
  CustomEntityType,
  DndEdge,
  DndNode,
  DragSnapOption,
  FieldDiffEntry,
  LoreSectionKey,
  MapStackFrame,
  MetaLinkVerb,
  PlayerWindowCommand
} from './types'
import EntityNode from './components/nodes/EntityNode'
import GroupNode, { resolveGroupTint } from './components/nodes/GroupNode'
import PortalNode from './components/nodes/PortalNode'
import { EdgeLabelProxyNode } from './components/nodes/EdgeLabelProxyNode'
import LoreCalloutNode from './components/nodes/LoreCalloutNode'
import CustomEdge from './components/edges/CustomEdge'
import LoreTetherEdge from './components/edges/LoreTetherEdge'
import { SharedEdgeMarkers } from './components/edges/SharedEdgeMarkers'
import { FastCanvasGrid } from './components/FastCanvasGrid'
import Legend, { LegendExportStamp } from './components/Legend'
import Sidebar from './components/Sidebar'
import PlayerInspector from './components/PlayerInspector'
import MapBreadcrumbBar from './components/MapBreadcrumbBar'
import AtlasNavigatorDrawer from './components/AtlasNavigatorDrawer'
import DuplicateSubMapModal from './components/DuplicateSubMapModal'
import CampaignHealthModal from './components/CampaignHealthModal'
import PortalTargetPickerModal from './components/PortalTargetPickerModal'
import SubMapImportModal, { PendingSubMapImport } from './components/SubMapImportModal'
import PackGroupSubMapModal from './components/PackGroupSubMapModal'
import ContextMenu, { ContextMenuState } from './components/ContextMenu'
import TimelineBar, { SessionTimelineTray } from './components/TimelineBar'
import BookmarksBar from './components/BookmarksBar'
import CommandPaletteModal, { QuickCommandAction } from './components/CommandPaletteModal'
import ShareExportModal, { ShareTabId } from './components/ShareExportModal'
import ImportDataModal from './components/ImportDataModal'
import FeatureTourCard from './components/FeatureTourCard'
import { UpdateModal } from './components/UpdateModal'
import { UpdateToast } from './components/UpdateToast'
import { AppLogoIcon } from './components/AppLogoIcon'
import { NativeModal, ConfirmModal } from './components/NativeModal'
import {
  capturePersistentCampaignSlice,
  computeEdgeDiffFields,
  computeNodeDiffFields,
  computeSnapshotDiff,
  hasPersistentCampaignDiff,
  migrateLoadedCampaign,
  PersistentCampaignSlice,
  serializeCampaign,
  serializeSubMapAsStandaloneCampaign
} from './utils/campaignSerializer'
import {
  collectAccessibleMaps,
  collectAllMapNodes,
  collectOwnedSubMapsSummary,
  findGlobalNodeById,
  findIncomingPortals,
  findLinkedOccurrencesInOtherMaps,
  findMapPathBySubMapId,
  findSubMapImportMatches,
  findSubMapOwnerLocation,
  formatCrossMapDeleteMessage,
  getNodeSubMapIds,
  getVisibleAttachedSubMaps,
  IncomingPortalRef,
  inspectGroupPackPreview,
  materializeCampaignGraphs
} from './utils/subMapPipeline'
import { CampaignHealthIssue, runCampaignHealthAudit } from './utils/campaignHealthAudit'
import {
  computeSiblingPovDiff,
  diffStatusForPovEdge,
  diffStatusForPovNode
} from './utils/siblingPovDiff'
import { getAllMetaLinkVerbs, getMetaLinkVerbSpec } from './utils/metaLinkVerbs'
import {
  getEdgeIdFromProxyParentId,
  isEdgeProxyParentId,
  makeEdgeProxyParentId,
  makeLoreNodeId,
  parseLoreNodeId,
  parseLoreTetherId
} from './utils/loreCalloutUtils'
import { sanitizeCampaignForPlayers } from './utils/playerSanitizer'
import { normalizeHexColor } from './utils/colorUtils'
import {
  computeHarmonizedBackgroundGap,
  computeVisibleGraph,
  DRAG_SNAP_LABELS,
  DRAG_SNAP_OPTIONS,
  resolveEdgeLabelBox,
  resolveNodeSize,
  snapCoordinateToStep
} from './utils/graphPipeline'
import {
  getEdgeLabelSizeVersion,
  getMeasuredEdgeLabelSize,
  subscribeEdgeLabelSizes
} from './utils/edgeLabelMetrics'
import {
  CanvasPerfMode,
  PERF_MODE_LABELS,
  applyPerfModeAttribute,
  loadSavedPerfMode,
  persistPerfMode,
  shouldVirtualizeViewport
} from './utils/perfMode'
import {
  UpdateStateSnapshot,
  buildReleasePageUrl,
  loadAutoCheckEnabled,
  loadSkippedVersion,
  persistAutoCheckEnabled,
  persistSkippedVersion
} from '../../shared/updaterUtils'
import {
  CAMPAIGN_MIME_TYPE,
  buildCampaignFileName,
  isSupportedCampaignFilePath,
  looksLikeCampaignPayload
} from '../../shared/campaignFileUtils'
import { toPng } from 'html-to-image'
import {
  Search,
  X,
  Moon,
  Sun,
  Undo,
  Redo,
  Palette,
  HelpCircle,
  Share2,
  FolderOpen,
  Save,
  SaveAll,
  FilePlus2,
  Sparkles,
  MonitorPlay,
  LocateFixed,
  Pause,
  Play,
  Compass,
  Map as MapIcon,
  Grid3x3,
  ChevronUp,
  ChevronDown,
  Eye,
  Gauge,
  Download,
  RefreshCw,
  RotateCcw,
  Upload,
  GitCompareArrows,
  ShieldAlert,
  CornerUpLeft,
  ArrowRightLeft
} from 'lucide-react'

const INITIAL_APP_VERSION =
  typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '1.4.1'

const AUTO_SAVE_STORAGE_KEY = 'dcc:auto-save-enabled'
const AUTO_SAVE_DEBOUNCE_MS = 2000

function formatSavedClock(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const nodeTypes = {
  entity: EntityNode,
  groupRegion: GroupNode,
  portal: PortalNode,
  edgeProxy: EdgeLabelProxyNode,
  loreCallout: LoreCalloutNode
}

const edgeTypes = {
  dndEdge: CustomEdge,
  loreTether: LoreTetherEdge
}

const THEME_LABELS: Record<CanvasTheme, string> = {
  modern: 'Modern Studio',
  arcane: 'Dark Arcane',
  parchment: 'Parchment & Ink',
  corkboard: 'Detective Corkboard'
}

function FlowCanvas() {
  const { screenToFlowPosition, fitView, setCenter, getViewport, setViewport, getNodes } =
    useReactFlow()
  const {
    campaignEdition,
    campaignTitle,
    setCampaignTitle,
    canvasTheme,
    rootCanvasTheme,
    setCanvasTheme,
    nodes,
    edges,
    rootNodes,
    rootEdges,
    subMaps,
    activeMapStack,
    enterSubMap,
    createBlankSubMap,
    switchSiblingSubMap,
    createSiblingSubMap,
    duplicateSubMap,
    detachSubMap,
    batchSetSubMapsVisibility,
    spoilerWatchlist,
    addSpoilerWatchlistTerm,
    removeSpoilerWatchlistTerm,
    portalReturnStack,
    returnFromPortal,
    addPortalNode,
    addPortalLinkToNode,
    addPortalLinkToEdge,
    navigateMapStackTo,
    navigateToMapPath,
    createGroupSubMapFromMembers,
    importSubMapForOwner,
    updateSubMapMeta,
    snapshots,
    cameraBookmarks,
    activeSnapshotId,
    showSnapshotDiff,
    diffTargetSnapshotId,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onReconnect,
    addNode,
    updateNodeData,
    updateEdgeData,
    deleteNode,
    batchDeleteNodes,
    deleteEdge,
    createGroupFromSelection,
    ungroupNodes,
    deleteGroupWithContents,
    reorderNodes,
    resetEntitySize,
    matchSelectedEntitySizes,
    isPlayerView,
    togglePlayerView,
    visibleTypes,
    visibleEdgeTypes,
    visibleMetaVerbs,
    soloMetaVerb,
    connectionPresets,
    customEntityTypes,
    customMetaVerbs,
    isDarkMode,
    setDarkModeFromSystem,
    toggleDarkMode,
    dragSnapEnabled,
    dragSnapSize,
    toggleDragSnap,
    setDragSnapOption,
    undo,
    redo,
    past,
    future,
    copySelection,
    cutSelection,
    pasteClipboard,
    duplicateSelection,
    selectedLoreBoxId,
    setSelectedLoreBoxId,
    selectedLoreTetherId,
    setSelectedLoreTetherId,
    toggleLoreCallout,
    updateLoreCalloutConfig,
    resetLoreCalloutPlacement
  } = useStore()

  const isPlayerEdition = campaignEdition === 'player'
  const isSnapshotPreview = activeSnapshotId !== null
  const isReadOnlyCanvas = (!isPlayerEdition && isPlayerView) || isSnapshotPreview
  const hideSecrets = isPlayerView || isPlayerEdition

  // Auto-save & UI states
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_SAVE_STORAGE_KEY) !== 'false'
    } catch {
      return true
    }
  })
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState<boolean>(false)
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [saveStatus, setSaveStatus] = useState<string>('')
  const [politeSaveAnnouncement, setPoliteSaveAnnouncement] = useState<string>('')
  const [degrees, setDegrees] = useState<number | ''>('')
  const [degreeMode, setDegreeMode] = useState<'fade' | 'hide'>('fade')
  const [focusWebCollapsed, setFocusWebCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMatchIndex, setSearchMatchIndex] = useState(0)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showMiniMap, setShowMiniMap] = useState(false)
  const [showAtlasDrawer, setShowAtlasDrawer] = useState(false)
  const [showHealthModal, setShowHealthModal] = useState(false)
  const [healthScanTick, setHealthScanTick] = useState(0)
  const [compareSiblingMapId, setCompareSiblingMapId] = useState<string | null>(null)
  const [compareDimUnchanged, setCompareDimUnchanged] = useState(true)
  const [duplicateModalState, setDuplicateModalState] = useState<{
    ownerNodeId: string
    sourceSubMapId: string
  } | null>(null)
  const [portalPickerState, setPortalPickerState] = useState<
    | { kind: 'portal-node'; position: { x: number; y: number }; connectFrom?: ConnectFromSpec }
    | { kind: 'edit-portal-node'; nodeId: string }
    | { kind: 'node'; id: string }
    | { kind: 'edge'; id: string }
    | null
  >(null)
  const [pendingMetaVerb, setPendingMetaVerb] = useState<MetaLinkVerb | null>(null)
  const [perfMode, setPerfMode] = useState<CanvasPerfMode>(loadSavedPerfMode)
  const [isConnectingWire, setIsConnectingWire] = useState(false)
  const mapWrapperRef = useRef<HTMLDivElement>(null)
  const marqueePointerDownClientRef = useRef<{ x: number; y: number } | null>(null)
  const marqueeStartFlowRef = useRef<{ x: number; y: number } | null>(null)
  const moveEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const playerSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isAltPressed, setIsAltPressed] = useState(false)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)
  const [previewSelection, setPreviewSelection] = useState<{
    nodeId?: string
    edgeId?: string
  } | null>(null)

  // Unified Share & Export Modal + Import Data Studio + PNG state
  const [showShareModal, setShowShareModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [shareModalTab, setShareModalTab] = useState<ShareTabId | undefined>(undefined)
  const [exportScale, setExportScale] = useState(2)
  const [exportArea, setExportArea] = useState<'full' | 'current'>('full')
  const [exportIncludeLegend, setExportIncludeLegend] = useState(true)
  const [exportIncludeTitle, setExportIncludeTitle] = useState(true)
  const [isExportingRender, setIsExportingRender] = useState(false)

  // 2nd-Screen Player Window & Spotlight state (DM Edition)
  const [isPlayerScreenOpen, setIsPlayerScreenOpen] = useState(false)
  const [isPlayerSyncPaused, setIsPlayerSyncPaused] = useState(false)
  const [hasActiveSpotlight, setHasActiveSpotlight] = useState(false)
  const [mysterySpotlightNodeId, setMysterySpotlightNodeId] = useState<string | null>(null)
  const [pendingSpotlightReveal, setPendingSpotlightReveal] = useState<{
    targetType: 'node' | 'edge'
    id: string
    title: string
    message: string
    unhideNodeIds: string[]
    unhideEdgeIds: string[]
  } | null>(null)
  const queuedPlayerCommandRef = useRef<PlayerWindowCommand | null>(null)

  const [showHelpModal, setShowHelpModal] = useState(false)
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [autoCheckUpdates, setAutoCheckUpdates] = useState<boolean>(loadAutoCheckEnabled)
  const [skippedUpdateVersion, setSkippedUpdateVersion] = useState<string | null>(
    loadSkippedVersion
  )
  const [dismissedToastKey, setDismissedToastKey] = useState<string | null>(null)
  const hasElectronUpdaterApi = Boolean(
    typeof window !== 'undefined' && window.api?.checkForUpdates
  )
  const [updateState, setUpdateState] = useState<UpdateStateSnapshot>(() => ({
    phase: 'idle',
    currentVersion: INITIAL_APP_VERSION,
    releaseUrl: buildReleasePageUrl(),
    installMode: hasElectronUpdaterApi ? 'auto' : 'dev',
    installModeReason: hasElectronUpdaterApi
      ? undefined
      : 'Browser dev preview — download packaged desktop installers from GitHub Releases.',
    lastCheckManual: false
  }))
  const [showTour, setShowTour] = useState(false)
  const [showLoadDemoConfirm, setShowLoadDemoConfirm] = useState(false)
  const [showNewMapConfirm, setShowNewMapConfirm] = useState(false)
  const [timelineExpanded, setTimelineExpanded] = useState(false)
  const [timelineCreateTick, setTimelineCreateTick] = useState(0)
  const [fileMenuOpen, setFileMenuOpen] = useState(false)
  const [pendingDeleteNodeId, setPendingDeleteNodeId] = useState<string | null>(null)
  const [pendingDeleteEdgeId, setPendingDeleteEdgeId] = useState<string | null>(null)
  const [pendingDeleteGroupId, setPendingDeleteGroupId] = useState<string | null>(null)
  const [pendingUngroupId, setPendingUngroupId] = useState<string | null>(null)
  const [pendingPackGroupId, setPendingPackGroupId] = useState<string | null>(null)
  const [pendingDeleteSelectionIds, setPendingDeleteSelectionIds] = useState<string[] | null>(null)
  const [pendingDetachSubMap, setPendingDetachSubMap] = useState<{
    ownerNodeId: string
    subMapId: string
    title: string
    ownerLabel: string
  } | null>(null)
  const [pendingSubMapImport, setPendingSubMapImport] = useState<PendingSubMapImport | null>(null)
  const subMapFileInputRef = useRef<HTMLInputElement>(null)
  const pendingSubMapOwnerIdRef = useRef<string | null>(null)
  const pendingSubMapTargetIdRef = useRef<string | undefined>(undefined)
  const skipNextMapSwitchFitRef = useRef(false)
  const prevActiveMapIdRef = useRef<string | null>(null)
  const userMovedSinceSwitchRef = useRef(false)
  const mapSwitchGenRef = useRef(0)
  const mapSwitchTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const [pendingMetaLinkTarget, setPendingMetaLinkTarget] = useState<{
    edgeId: string
    label: string
  } | null>(null)
  const [recoveryDraftInfo, setRecoveryDraftInfo] = useState<{
    exists: boolean
    updatedAt?: string
    campaignTitle?: string
  } | null>(null)

  const captureLiveSlice = useCallback((): PersistentCampaignSlice => {
    const st = useStore.getState()
    const graphs = materializeCampaignGraphs(st)
    return capturePersistentCampaignSlice({
      campaignEdition: st.campaignEdition,
      campaignTitle: st.campaignTitle,
      canvasTheme: st.rootCanvasTheme,
      nodes: graphs.rootNodes,
      edges: graphs.rootEdges,
      connectionPresets: st.connectionPresets,
      customEntityTypes: st.customEntityTypes,
      customMetaVerbs: st.customMetaVerbs,
      snapshots: st.snapshots,
      cameraBookmarks: st.cameraBookmarks,
      subMaps: graphs.subMaps,
      ...(st.campaignEdition !== 'player' && st.spoilerWatchlist.length > 0
        ? { spoilerWatchlist: st.spoilerWatchlist }
        : {})
    })
  }, [])

  const tourTriggerRef = useRef<HTMLButtonElement>(null)
  const topToolbarRef = useRef<HTMLElement>(null)
  const fileMenuTriggerRef = useRef<HTMLButtonElement>(null)
  const fileMenuPopoverRef = useRef<HTMLDivElement>(null)
  const fileMenuGroupRef = useRef<HTMLDivElement>(null)
  const fileMenuKeyboardOpenRef = useRef(false)
  const hasInitialFittedRef = useRef(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastSavedSliceRef = useRef<PersistentCampaignSlice | null>(null)
  const autoSaveEnabledRef = useRef<boolean>(autoSaveEnabled)
  const activeFilePathRef = useRef<string | null>(activeFilePath)
  autoSaveEnabledRef.current = autoSaveEnabled
  activeFilePathRef.current = activeFilePath

  if (!lastSavedSliceRef.current) {
    lastSavedSliceRef.current = captureLiveSlice()
  }

  const activeFileName = useMemo(
    () => (activeFilePath ? activeFilePath.split(/[\\/]/).pop() || activeFilePath : null),
    [activeFilePath]
  )
  const connectingFromRef = useRef<{
    nodeId: string
    handleId?: string | null
    isFromTargetHandle?: boolean
  } | null>(null)

  // Reset snapshot preview selection when switching snapshots
  useEffect(() => {
    setPreviewSelection(null)
  }, [activeSnapshotId])

  // Frame initial map cleanly once React Flow nodes measure (prevents 400% first-paint zoom spikes)
  useEffect(() => {
    if (hasInitialFittedRef.current || nodes.length === 0) return
    let cancelled = false
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        if (cancelled || hasInitialFittedRef.current) return
        hasInitialFittedRef.current = true
        fitView({ padding: 0.14, maxZoom: 1.15, duration: 0 })
      })
      void raf2
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(raf1)
    }
  }, [nodes.length, fitView])

  // File popover menu sync, anchor-position fallback & focusgroup fallback
  useEffect(() => {
    const popover = fileMenuPopoverRef.current
    const group = fileMenuGroupRef.current
    const trigger = fileMenuTriggerRef.current
    if (!popover || !group || !trigger) return

    const supportsFocusGroup = 'focusGroup' in HTMLElement.prototype
    if (!supportsFocusGroup) {
      group.setAttribute('role', 'menu')
      group.querySelectorAll<HTMLButtonElement>('button:not([role])').forEach((btn) => {
        btn.setAttribute('role', 'menuitem')
        btn.tabIndex = -1
      })
    }

    const positionFallback = () => {
      if (CSS.supports('position-area', 'block-end')) return
      const t = trigger.getBoundingClientRect()
      const m = popover.getBoundingClientRect()
      const left = Math.max(8, Math.min(t.left, window.innerWidth - m.width - 8))
      const top = Math.min(t.bottom + 4, window.innerHeight - m.height - 8)
      popover.style.left = `${left}px`
      popover.style.top = `${Math.max(8, top)}px`
    }

    const onToggle = (ev: Event) => {
      const open = (ev as ToggleEvent).newState === 'open'
      setFileMenuOpen(open)
      if (open) {
        positionFallback()
        if (fileMenuKeyboardOpenRef.current) {
          fileMenuKeyboardOpenRef.current = false
          const first = group.querySelector<HTMLButtonElement>(
            'button:not(:disabled):not([aria-disabled="true"])'
          )
          first?.focus({ preventScroll: true })
        }
      }
    }

    const onGroupKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        try {
          if (popover.matches(':popover-open')) popover.hidePopover()
        } catch {
          // Ignore
        }
        return
      }
      if (supportsFocusGroup) return
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
      const items = Array.from(
        group.querySelectorAll<HTMLButtonElement>(
          'button:not(:disabled):not([aria-disabled="true"])'
        )
      )
      if (items.length === 0) return
      const current = items.indexOf(document.activeElement as HTMLButtonElement)
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : (Math.max(0, current) + (e.key === 'ArrowUp' ? -1 : 1) + items.length) %
              items.length
      e.preventDefault()
      items[next]?.focus({ preventScroll: true })
    }

    popover.addEventListener('toggle', onToggle)
    group.addEventListener('keydown', onGroupKeyDown)
    return () => {
      popover.removeEventListener('toggle', onToggle)
      group.removeEventListener('keydown', onGroupKeyDown)
    }
  }, [isPlayerEdition, isReadOnlyCanvas])

  // Toolbar roving-tabindex fallback when native `focusgroup="toolbar wrap"` is unsupported
  useEffect(() => {
    const bar = topToolbarRef.current
    if (!bar || 'focusGroup' in HTMLElement.prototype) return

    const getToolbarControls = () =>
      Array.from(
        bar.querySelectorAll<HTMLElement>(
          ':scope > button, :scope > input, :scope > [role="group"] > button, :scope > [role="group"] > select, :scope > [role="group"] > div > button, :scope > [role="group"] > div > select'
        )
      ).filter((el) => el.offsetParent !== null && !el.closest('[popover]'))

    const syncInitial = () => {
      const items = getToolbarControls()
      if (items.length > 0 && !items.some((el) => el.tabIndex === 0)) {
        items.forEach((el, i) => {
          el.tabIndex = i === 0 ? 0 : -1
        })
      }
    }
    syncInitial()

    const onFocusIn = (e: FocusEvent) => {
      const items = getToolbarControls()
      const target = e.target as HTMLElement
      if (items.includes(target)) {
        items.forEach((el) => {
          el.tabIndex = el === target ? 0 : -1
        })
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT')) return
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
      const items = getToolbarControls()
      const idx = items.indexOf(document.activeElement as HTMLElement)
      if (idx < 0) return
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : (idx + (e.key === 'ArrowLeft' ? -1 : 1) + items.length) % items.length
      e.preventDefault()
      items[idx].tabIndex = -1
      items[next].tabIndex = 0
      items[next].focus()
    }

    bar.addEventListener('focusin', onFocusIn)
    bar.addEventListener('keydown', onKeyDown)
    return () => {
      bar.removeEventListener('focusin', onFocusIn)
      bar.removeEventListener('keydown', onKeyDown)
    }
  }, [isPlayerScreenOpen, isPlayerEdition, isReadOnlyCanvas])

  const closeFileMenu = () => {
    const popover = fileMenuPopoverRef.current
    if (!popover) return
    try {
      if (popover.matches(':popover-open')) popover.hidePopover()
    } catch {
      // Ignore
    }
  }

  // Track Alt modifier key so holding Alt mid-drag temporarily inverts grid snap without UI jitter
  useEffect(() => {
    const onKeyChange = (e: KeyboardEvent) => {
      setIsAltPressed(e.altKey)
    }
    const onWindowBlur = () => setIsAltPressed(false)
    window.addEventListener('keydown', onKeyChange)
    window.addEventListener('keyup', onKeyChange)
    window.addEventListener('blur', onWindowBlur)
    return () => {
      window.removeEventListener('keydown', onKeyChange)
      window.removeEventListener('keyup', onKeyChange)
      window.removeEventListener('blur', onWindowBlur)
    }
  }, [])

  // Listen for CustomEdge HTML label clicks during Snapshot Preview
  useEffect(() => {
    if (!isSnapshotPreview) return
    const onSelectEdgeEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ edgeId?: string }>).detail
      if (detail?.edgeId) {
        setPreviewSelection({ edgeId: detail.edgeId })
      }
    }
    window.addEventListener('dcc:select-edge', onSelectEdgeEvent)
    return () => window.removeEventListener('dcc:select-edge', onSelectEdgeEvent)
  }, [isSnapshotPreview])

  // Open dedicated Connection Point style menu when right-clicking a custom perimeter port
  useEffect(() => {
    if (isReadOnlyCanvas) return
    const onPortContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          nodeId?: string
          loreParentId?: string
          loreSection?: LoreSectionKey
          portId?: string
          screenX?: number
          screenY?: number
          focusName?: boolean
        }>
      ).detail
      if (
        !detail?.nodeId ||
        !detail?.portId ||
        typeof detail.screenX !== 'number' ||
        typeof detail.screenY !== 'number'
      ) {
        return
      }
      const st = useStore.getState()
      if (detail.loreParentId && detail.loreSection) {
        st.setNodes(st.nodes.map((n) => (n.selected ? { ...n, selected: false } : n)))
        st.setEdges(st.edges.map((ed) => (ed.selected ? { ...ed, selected: false } : ed)))
        st.setSelectedLoreTetherId(null)
        st.setSelectedLoreBoxId(makeLoreNodeId(detail.loreParentId, detail.loreSection))
      } else {
        st.setNodes(st.nodes.map((n) => ({ ...n, selected: n.id === detail.nodeId })))
        st.setEdges(st.edges.map((ed) => ({ ...ed, selected: false })))
      }
      setContextMenu({
        mode: 'custom-port',
        nodeId: detail.nodeId,
        loreParentId: detail.loreParentId,
        loreSection: detail.loreSection,
        portId: detail.portId,
        screenX: detail.screenX,
        screenY: detail.screenY,
        focusName: Boolean(detail.focusName)
      })
    }
    const onLoreTetherEndpointContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          parentId: string
          section: LoreSectionKey
          which: 'parent' | 'box'
          screenX: number
          screenY: number
        }>
      ).detail
      if (!detail) return
      setContextMenu({
        mode: 'lore-tether-endpoint',
        parentId: detail.parentId,
        section: detail.section,
        which: detail.which,
        screenX: detail.screenX,
        screenY: detail.screenY
      })
    }
    const onLoreTetherAnchorContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          parentId: string
          section: LoreSectionKey
          waypointId: string
          waypointIndex: number
          screenX: number
          screenY: number
        }>
      ).detail
      if (!detail) return
      setContextMenu({
        mode: 'lore-tether-anchor',
        parentId: detail.parentId,
        section: detail.section,
        waypointId: detail.waypointId,
        waypointIndex: detail.waypointIndex,
        screenX: detail.screenX,
        screenY: detail.screenY
      })
    }
    const onEdgeAnchorContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          edgeId: string
          waypointId: string
          waypointIndex: number
          screenX: number
          screenY: number
        }>
      ).detail
      if (!detail) return
      setContextMenu({
        mode: 'edge-anchor',
        edgeId: detail.edgeId,
        waypointId: detail.waypointId,
        waypointIndex: detail.waypointIndex,
        screenX: detail.screenX,
        screenY: detail.screenY
      })
    }
    const onEdgeEndpointContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          edgeId: string
          which: 'source' | 'target'
          screenX: number
          screenY: number
        }>
      ).detail
      if (!detail) return
      setContextMenu({
        mode: 'edge-endpoint',
        edgeId: detail.edgeId,
        which: detail.which,
        screenX: detail.screenX,
        screenY: detail.screenY
      })
    }
    const onEdgeLabelPortContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          edgeId?: string
          portId?: string
          screenX?: number
          screenY?: number
          focusName?: boolean
        }>
      ).detail
      if (
        !detail?.edgeId ||
        !detail?.portId ||
        typeof detail.screenX !== 'number' ||
        typeof detail.screenY !== 'number'
      ) {
        return
      }
      const st = useStore.getState()
      st.setNodes(st.nodes.map((n) => ({ ...n, selected: false })))
      st.setEdges(st.edges.map((ed) => ({ ...ed, selected: ed.id === detail.edgeId })))
      setContextMenu({
        mode: 'custom-port',
        edgeId: detail.edgeId,
        portId: detail.portId,
        screenX: detail.screenX,
        screenY: detail.screenY,
        focusName: Boolean(detail.focusName)
      })
    }
    const onEdgeLabelContextMenu = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          edgeId?: string
          screenX?: number
          screenY?: number
          flowX?: number
          flowY?: number
          labelAnchor?: { side: 'top' | 'right' | 'bottom' | 'left'; offset: number }
        }>
      ).detail
      if (
        !detail?.edgeId ||
        typeof detail.screenX !== 'number' ||
        typeof detail.screenY !== 'number'
      ) {
        return
      }
      setContextMenu({
        mode: 'edge',
        edgeId: detail.edgeId,
        screenX: detail.screenX,
        screenY: detail.screenY,
        flowX: detail.flowX ?? 0,
        flowY: detail.flowY ?? 0,
        labelAnchor: detail.labelAnchor
      })
    }
    window.addEventListener('dcc:port-context-menu', onPortContextMenu)
    window.addEventListener('dcc:edge-anchor-context-menu', onEdgeAnchorContextMenu)
    window.addEventListener('dcc:edge-endpoint-context-menu', onEdgeEndpointContextMenu)
    window.addEventListener('dcc:edge-label-port-context-menu', onEdgeLabelPortContextMenu)
    window.addEventListener('dcc:edge-label-context-menu', onEdgeLabelContextMenu)
    window.addEventListener('dcc:lore-tether-endpoint-context-menu', onLoreTetherEndpointContextMenu)
    window.addEventListener('dcc:lore-tether-anchor-context-menu', onLoreTetherAnchorContextMenu)
    return () => {
      window.removeEventListener('dcc:port-context-menu', onPortContextMenu)
      window.removeEventListener('dcc:edge-anchor-context-menu', onEdgeAnchorContextMenu)
      window.removeEventListener('dcc:edge-endpoint-context-menu', onEdgeEndpointContextMenu)
      window.removeEventListener('dcc:edge-label-port-context-menu', onEdgeLabelPortContextMenu)
      window.removeEventListener('dcc:edge-label-context-menu', onEdgeLabelContextMenu)
      window.removeEventListener(
        'dcc:lore-tether-endpoint-context-menu',
        onLoreTetherEndpointContextMenu
      )
      window.removeEventListener('dcc:lore-tether-anchor-context-menu', onLoreTetherAnchorContextMenu)
    }
  }, [isReadOnlyCanvas])

  // Follow system color-scheme changes when no explicit override is pinned in localStorage
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = (e: MediaQueryListEvent) => {
      try {
        const override = localStorage.getItem('color-scheme')
        if (!override) {
          setDarkModeFromSystem(e.matches)
        }
      } catch {
        setDarkModeFromSystem(e.matches)
      }
    }
    mql.addEventListener('change', onSystemChange)
    return () => mql.removeEventListener('change', onSystemChange)
  }, [setDarkModeFromSystem])

  const pushSanitizedStateToPlayerWindow = useCallback(() => {
    if (!window.api?.pushPlayerWindowState) return
    const st = useStore.getState()
    if (st.campaignEdition === 'player') return
    const graphs = materializeCampaignGraphs(st)
    const payload = sanitizeCampaignForPlayers({
      campaignTitle: st.campaignTitle,
      canvasTheme: st.rootCanvasTheme,
      nodes: graphs.rootNodes,
      edges: graphs.rootEdges,
      connectionPresets: st.connectionPresets,
      customEntityTypes: st.customEntityTypes,
      customMetaVerbs: st.customMetaVerbs,
      snapshots: st.snapshots,
      cameraBookmarks: st.cameraBookmarks,
      subMaps: graphs.subMaps
    })
    payload.visibleMetaVerbs = st.visibleMetaVerbs
    payload.soloMetaVerb = st.soloMetaVerb
    window.api.pushPlayerWindowState(payload)
  }, [])

  // Subscribe to 2nd-Screen Player Window lifecycle events
  useEffect(() => {
    if (!window.api?.onPlayerWindowReady) return

    window.api.isPlayerWindowOpen?.().then((open) => {
      if (open) setIsPlayerScreenOpen(true)
    })

    const offReady = window.api.onPlayerWindowReady(() => {
      setIsPlayerScreenOpen(true)
      pushSanitizedStateToPlayerWindow()
      if (queuedPlayerCommandRef.current) {
        window.api.pushPlayerWindowCommand?.(queuedPlayerCommandRef.current)
        queuedPlayerCommandRef.current = null
      }
    })

    const offClosed = window.api.onPlayerWindowClosed(() => {
      setIsPlayerScreenOpen(false)
      setHasActiveSpotlight(false)
      setMysterySpotlightNodeId(null)
    })

    return () => {
      offReady()
      offClosed()
    }
  }, [pushSanitizedStateToPlayerWindow])

  // Route canvas & custom-handle accessibility announcements into the centralized polite live region
  useEffect(() => {
    const onAnnounce = (e: Event) => {
      const msg = (e as CustomEvent<{ message?: string }>).detail?.message
      if (msg) setPoliteSaveAnnouncement(msg)
    }
    window.addEventListener('dcc:announce', onAnnounce)
    return () => window.removeEventListener('dcc:announce', onAnnounce)
  }, [])

  const isAnyNodeInteracting = useMemo(
    () => nodes.some((n) => Boolean(n.dragging || n.resizing)),
    [nodes]
  )

  useEffect(() => {
    applyPerfModeAttribute(perfMode)
  }, [perfMode])

  useEffect(() => {
    return () => {
      if (moveEndTimerRef.current) clearTimeout(moveEndTimerRef.current)
      if (playerSyncTimerRef.current) clearTimeout(playerSyncTimerRef.current)
    }
  }, [])

  const handleChangePerfMode = useCallback((next: CanvasPerfMode) => {
    setPerfMode(next)
    persistPerfMode(next)
    applyPerfModeAttribute(next)
    setPoliteSaveAnnouncement(`Canvas performance set to ${PERF_MODE_LABELS[next]}`)
  }, [])

  const handleViewportMoveStart = useCallback((event: MouseEvent | TouchEvent | null) => {
    if (event) {
      userMovedSinceSwitchRef.current = true
    }
    if (moveEndTimerRef.current) {
      clearTimeout(moveEndTimerRef.current)
      moveEndTimerRef.current = null
    }
    mapWrapperRef.current?.classList.add('dcc-viewport-moving')
  }, [])

  const handleViewportMoveEnd = useCallback(() => {
    if (moveEndTimerRef.current) clearTimeout(moveEndTimerRef.current)
    moveEndTimerRef.current = setTimeout(() => {
      moveEndTimerRef.current = null
      mapWrapperRef.current?.classList.remove('dcc-viewport-moving')
    }, 120)
  }, [])

  // Live-sync public graph changes to Player Screen unless paused or in Player Edition
  useEffect(() => {
    if (isPlayerEdition) {
      if (playerSyncTimerRef.current) {
        clearTimeout(playerSyncTimerRef.current)
        playerSyncTimerRef.current = null
      }
      if (isPlayerScreenOpen) {
        window.api?.closePlayerWindow?.()
        setIsPlayerScreenOpen(false)
        setHasActiveSpotlight(false)
        setMysterySpotlightNodeId(null)
      }
      return
    }
    if (!isPlayerScreenOpen || isPlayerSyncPaused) {
      if (playerSyncTimerRef.current) {
        clearTimeout(playerSyncTimerRef.current)
        playerSyncTimerRef.current = null
      }
      return
    }
    // Throttle IPC cloning & sanitization to ~8Hz while actively dragging/resizing; push immediately on drop
    if (isAnyNodeInteracting) {
      if (!playerSyncTimerRef.current) {
        playerSyncTimerRef.current = setTimeout(() => {
          playerSyncTimerRef.current = null
          pushSanitizedStateToPlayerWindow()
        }, 120)
      }
      return
    }
    if (playerSyncTimerRef.current) {
      clearTimeout(playerSyncTimerRef.current)
      playerSyncTimerRef.current = null
    }
    pushSanitizedStateToPlayerWindow()
  }, [
    isPlayerEdition,
    isPlayerScreenOpen,
    isPlayerSyncPaused,
    isAnyNodeInteracting,
    nodes,
    edges,
    rootNodes,
    rootEdges,
    subMaps,
    activeMapStack,
    connectionPresets,
    customEntityTypes,
    customMetaVerbs,
    snapshots,
    cameraBookmarks,
    campaignTitle,
    canvasTheme,
    pushSanitizedStateToPlayerWindow
  ])

  const handleOpenPlayerScreen = useCallback(async () => {
    const res = await window.api?.openPlayerWindow?.()
    if (res?.isOpen) {
      setIsPlayerScreenOpen(true)
      if (res.alreadyLoaded) {
        pushSanitizedStateToPlayerWindow()
      }
    }
  }, [pushSanitizedStateToPlayerWindow])

  const handleClosePlayerScreen = useCallback(async () => {
    await window.api?.closePlayerWindow?.()
    setIsPlayerScreenOpen(false)
    setHasActiveSpotlight(false)
    setMysterySpotlightNodeId(null)
  }, [])

  const handleSyncCameraToPlayers = useCallback(async () => {
    const wrapper = document.getElementById('map-export-wrapper')
    const rect = wrapper?.getBoundingClientRect()
    const screenCenterX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const screenCenterY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2
    const worldCenter = screenToFlowPosition({ x: screenCenterX, y: screenCenterY })
    const cmd: PlayerWindowCommand = {
      type: 'syncCenter',
      centerX: worldCenter.x,
      centerY: worldCenter.y,
      zoom: getViewport().zoom
    }
    if (!isPlayerScreenOpen) {
      queuedPlayerCommandRef.current = cmd
      await handleOpenPlayerScreen()
      return
    }
    pushSanitizedStateToPlayerWindow()
    window.api?.pushPlayerWindowCommand?.(cmd)
  }, [
    getViewport,
    handleOpenPlayerScreen,
    isPlayerScreenOpen,
    pushSanitizedStateToPlayerWindow,
    screenToFlowPosition
  ])

  const handleSyncBookmarkToPlayers = useCallback(
    async (bookmark: CameraBookmark) => {
      const cmd: PlayerWindowCommand = {
        type: 'syncCenter',
        centerX: bookmark.centerX,
        centerY: bookmark.centerY,
        zoom: bookmark.zoom
      }
      if (!isPlayerScreenOpen) {
        queuedPlayerCommandRef.current = cmd
        await handleOpenPlayerScreen()
        return
      }
      pushSanitizedStateToPlayerWindow()
      window.api?.pushPlayerWindowCommand?.(cmd)
    },
    [handleOpenPlayerScreen, isPlayerScreenOpen, pushSanitizedStateToPlayerWindow]
  )

  const executeSpotlight = useCallback(
    async (targetType: 'node' | 'edge', id: string) => {
      const cmd: PlayerWindowCommand = { type: 'spotlight', targetType, id }
      setHasActiveSpotlight(true)
      setMysterySpotlightNodeId(null)
      if (!isPlayerScreenOpen) {
        queuedPlayerCommandRef.current = cmd
        const res = await window.api?.openPlayerWindow?.()
        if (res?.isOpen) {
          setIsPlayerScreenOpen(true)
          if (res.alreadyLoaded) {
            pushSanitizedStateToPlayerWindow()
            window.api?.pushPlayerWindowCommand?.(cmd)
            queuedPlayerCommandRef.current = null
          }
        }
        return
      }
      pushSanitizedStateToPlayerWindow()
      window.api?.pushPlayerWindowCommand?.(cmd)
    },
    [isPlayerScreenOpen, pushSanitizedStateToPlayerWindow]
  )

  const handleSpotlightNode = useCallback(
    (nodeId: string) => {
      const st = useStore.getState()
      const target = st.nodes.find((n) => n.id === nodeId)
      if (!target) return
      if (target.data.isHidden) {
        setPendingSpotlightReveal({
          targetType: 'node',
          id: nodeId,
          title: 'Reveal & Spotlight Hidden Entity?',
          message: `"${target.data.label || 'Unnamed Entity'}" is currently hidden from players. Revealing it will make its public lore and portrait visible on the Player Map (your DM Secret Notes stay completely private).`,
          unhideNodeIds: [nodeId],
          unhideEdgeIds: []
        })
        return
      }
      executeSpotlight('node', nodeId)
    },
    [executeSpotlight]
  )

  // Mystery Portrait ("???") Spotlight — reveals ONLY portrait art without unhiding or leaking name/stats!
  const handleMysterySpotlightNode = useCallback(
    async (nodeId: string) => {
      const st = useStore.getState()
      const target = st.nodes.find((n) => n.id === nodeId)
      if (!target?.data.portrait) return
      const isGroupTarget = target.type === 'groupRegion' || Boolean(target.data.isGroup)
      const cmd: PlayerWindowCommand = {
        type: 'mysteryPortrait',
        portrait: target.data.portrait,
        subtitle: isGroupTarget ? 'Unidentified Emblem / Region' : 'Unidentified Encounter'
      }
      setHasActiveSpotlight(true)
      setMysterySpotlightNodeId(nodeId)
      if (!isPlayerScreenOpen) {
        queuedPlayerCommandRef.current = cmd
        const res = await window.api?.openPlayerWindow?.()
        if (res?.isOpen) {
          setIsPlayerScreenOpen(true)
          if (res.alreadyLoaded) {
            pushSanitizedStateToPlayerWindow()
            window.api?.pushPlayerWindowCommand?.(cmd)
            queuedPlayerCommandRef.current = null
          }
        }
        return
      }
      pushSanitizedStateToPlayerWindow()
      window.api?.pushPlayerWindowCommand?.(cmd)
    },
    [isPlayerScreenOpen, pushSanitizedStateToPlayerWindow]
  )

  const handleSpotlightEdge = useCallback(
    (edgeId: string) => {
      const st = useStore.getState()
      const edge = st.edges.find((e) => e.id === edgeId)
      if (!edge) return
      const unhideEdgeIds = edge.data?.isHidden ? [edgeId] : []
      const unhideNodeIds: string[] = []
      const src = st.nodes.find((n) => n.id === edge.source)
      const tgt = st.nodes.find((n) => n.id === edge.target)
      if (src?.data.isHidden) unhideNodeIds.push(src.id)
      if (tgt?.data.isHidden) unhideNodeIds.push(tgt.id)

      if (unhideEdgeIds.length > 0 || unhideNodeIds.length > 0) {
        const extraNodesNote =
          unhideNodeIds.length > 0
            ? ` and ${unhideNodeIds.length} hidden endpoint entit${unhideNodeIds.length === 1 ? 'y' : 'ies'}`
            : ''
        setPendingSpotlightReveal({
          targetType: 'edge',
          id: edgeId,
          title: 'Reveal & Spotlight Hidden Relationship?',
          message: `"${edge.data?.label || 'Connection'}"${extraNodesNote} must be unhidden so players can see it on the Player Screen (DM Secret Notes stay private). Reveal and spotlight now?`,
          unhideNodeIds,
          unhideEdgeIds
        })
        return
      }
      executeSpotlight('edge', edgeId)
    },
    [executeSpotlight]
  )

  const handleClearSpotlight = useCallback(() => {
    setHasActiveSpotlight(false)
    setMysterySpotlightNodeId(null)
    window.api?.pushPlayerWindowCommand?.({ type: 'clearSpotlight' })
  }, [])

  const buildSerializedPayload = useCallback(() => {
    const st = useStore.getState()
    const graphs = materializeCampaignGraphs(st)
    return serializeCampaign({
      edition: st.campaignEdition,
      campaignTitle: st.campaignTitle,
      canvasTheme: st.rootCanvasTheme,
      nodes: graphs.rootNodes,
      edges: graphs.rootEdges,
      connectionPresets: st.connectionPresets,
      customEntityTypes: st.customEntityTypes,
      customMetaVerbs: st.customMetaVerbs,
      snapshots: st.snapshots,
      cameraBookmarks: st.cameraBookmarks,
      subMaps: graphs.subMaps,
      ...(st.campaignEdition !== 'player' && st.spoilerWatchlist.length > 0
        ? { spoilerWatchlist: st.spoilerWatchlist }
        : {})
    })
  }, [])

  const materializedCampaignGraphs = useMemo(
    () =>
      materializeCampaignGraphs({
        nodes,
        edges,
        rootNodes,
        rootEdges,
        subMaps,
        activeMapStack
      }),
    [nodes, edges, rootNodes, rootEdges, subMaps, activeMapStack]
  )

  const activeMapId =
    activeMapStack.length > 0 ? activeMapStack[activeMapStack.length - 1].subMapId : null
  const activeSubMap = activeMapId ? subMaps[activeMapId] || null : null

  const isActiveSubMapMaskedByHiddenOwner = useMemo(() => {
    if (activeMapStack.length === 0) return false
    let parentList = materializedCampaignGraphs.rootNodes
    for (const frame of activeMapStack) {
      const owner = parentList.find((n) => n.id === frame.ownerNodeId)
      if (!owner || owner.data?.isHidden) return true
      parentList = materializedCampaignGraphs.subMaps[frame.subMapId]?.nodes || []
    }
    return false
  }, [activeMapStack, materializedCampaignGraphs])

  const activeSiblingSubMaps = useMemo(() => {
    if (activeMapStack.length === 0) return []
    const topFrame = activeMapStack[activeMapStack.length - 1]
    const parentList =
      activeMapStack.length > 1
        ? materializedCampaignGraphs.subMaps[activeMapStack[activeMapStack.length - 2].subMapId]
            ?.nodes || []
        : materializedCampaignGraphs.rootNodes
    const owner = parentList.find((n) => n.id === topFrame.ownerNodeId)
    return getVisibleAttachedSubMaps(owner?.data, materializedCampaignGraphs.subMaps, hideSecrets).map(
      ({ subMap, visibleNodeCount }) => ({
        id: subMap.id,
        title: subMap.title?.trim() || `${topFrame.ownerLabel}'s Map`,
        count: visibleNodeCount,
        playerVisible: Boolean(subMap.playerVisible),
        lensTag: subMap.lensTag,
        lensColor: subMap.lensColor
      })
    )
  }, [activeMapStack, materializedCampaignGraphs, hideSecrets])

  const accessibleSubMapIds = useMemo(() => {
    const entries = collectAccessibleMaps(materializedCampaignGraphs, hideSecrets)
    const set = new Set<string>()
    for (const entry of entries) {
      if (entry.mapId) set.add(entry.mapId)
    }
    return set
  }, [materializedCampaignGraphs, hideSecrets])

  const healthReport = useMemo(() => {
    if (!showHealthModal) {
      return { mapsScanned: 0, errorCount: 0, warningCount: 0, infoCount: 0, issues: [] }
    }
    void healthScanTick
    return runCampaignHealthAudit({
      graphs: materializedCampaignGraphs,
      campaignTitle,
      snapshots,
      cameraBookmarks,
      spoilerWatchlist
    })
  }, [
    showHealthModal,
    healthScanTick,
    materializedCampaignGraphs,
    campaignTitle,
    snapshots,
    cameraBookmarks,
    spoilerWatchlist
  ])

  const allComparableSubMaps = useMemo(() => {
    if (!activeMapId) return []
    return collectAccessibleMaps(materializedCampaignGraphs, hideSecrets)
      .filter((m) => m.mapId !== null && m.mapId !== activeMapId)
      .map((m) => {
        const doc = materializedCampaignGraphs.subMaps[m.mapId!]
        const ownerLabel =
          m.mapPath.length > 0 ? m.mapPath[m.mapPath.length - 1].ownerLabel : 'Overmap'
        return {
          id: m.mapId!,
          title: doc?.title?.trim() || m.mapLabel,
          ownerLabel,
          lensTag: doc?.lensTag,
          lensColor: doc?.lensColor,
          isSibling: activeSiblingSubMaps.some((s) => s.id === m.mapId)
        }
      })
  }, [activeMapId, materializedCampaignGraphs, hideSecrets, activeSiblingSubMaps])

  const incomingPortals = useMemo(
    () =>
      activeMapId
        ? findIncomingPortals(materializedCampaignGraphs, activeMapId, hideSecrets)
        : [],
    [materializedCampaignGraphs, activeMapId, hideSecrets]
  )

  // Clear cross-map compare only on Overmap, in snapshot preview, or if target vanishes; preserve across deliberate Swap A ↔ B!
  const preserveCompareIdRef = useRef<string | null>(null)
  useEffect(() => {
    if (isSnapshotPreview || !activeMapId) {
      preserveCompareIdRef.current = null
      if (compareSiblingMapId) setCompareSiblingMapId(null)
      return
    }
    if (preserveCompareIdRef.current) {
      const next = preserveCompareIdRef.current
      preserveCompareIdRef.current = null
      if (next !== activeMapId) {
        setCompareSiblingMapId(next)
        return
      }
    }
    if (
      compareSiblingMapId &&
      (compareSiblingMapId === activeMapId ||
        !allComparableSubMaps.some((s) => s.id === compareSiblingMapId))
    ) {
      setCompareSiblingMapId(null)
    }
  }, [activeMapId, allComparableSubMaps, isSnapshotPreview, compareSiblingMapId])

  const navigateCompareTarget = useCallback(
    (targetSubMapId: string, swapWithCurrentId?: string) => {
      if (swapWithCurrentId) {
        preserveCompareIdRef.current = swapWithCurrentId
      }
      if (activeSiblingSubMaps.some((s) => s.id === targetSubMapId)) {
        switchSiblingSubMap(targetSubMapId)
      } else {
        const targetPath = findMapPathBySubMapId(
          targetSubMapId,
          materializedCampaignGraphs,
          hideSecrets
        )
        if (targetPath && targetPath.length > 0) {
          navigateToMapPath(targetPath)
        }
      }
      if (swapWithCurrentId) {
        setCompareSiblingMapId(swapWithCurrentId)
      }
    },
    [
      activeSiblingSubMaps,
      switchSiblingSubMap,
      materializedCampaignGraphs,
      hideSecrets,
      navigateToMapPath
    ]
  )

  const siblingComparison = useMemo(() => {
    if (!compareSiblingMapId || !activeSubMap || isSnapshotPreview) return null
    const mapB = materializedCampaignGraphs.subMaps[compareSiblingMapId]
    if (!mapB || mapB.id === activeSubMap.id) return null
    return computeSiblingPovDiff(activeSubMap, mapB, { hideSecrets })
  }, [compareSiblingMapId, activeSubMap, materializedCampaignGraphs.subMaps, isSnapshotPreview, hideSecrets])

  const globalAccessibleNodes = useMemo(
    () =>
      Object.keys(materializedCampaignGraphs.subMaps).length > 0
        ? collectAllMapNodes(materializedCampaignGraphs, activeMapId, hideSecrets)
        : undefined,
    [materializedCampaignGraphs, activeMapId, hideSecrets]
  )

  const currentPersistentSlice = useMemo<PersistentCampaignSlice>(
    () => ({
      campaignEdition,
      campaignTitle,
      canvasTheme: rootCanvasTheme,
      nodes: materializedCampaignGraphs.rootNodes,
      edges: materializedCampaignGraphs.rootEdges,
      connectionPresets,
      customEntityTypes,
      customMetaVerbs,
      snapshots,
      cameraBookmarks,
      subMaps: materializedCampaignGraphs.subMaps,
      spoilerWatchlist
    }),
    [
      campaignEdition,
      campaignTitle,
      rootCanvasTheme,
      materializedCampaignGraphs,
      connectionPresets,
      customEntityTypes,
      customMetaVerbs,
      snapshots,
      cameraBookmarks,
      spoilerWatchlist
    ]
  )

  // Sync dirty state to main process so window close only prompts when real changes are unsaved
  useEffect(() => {
    window.api?.setDirtyState?.(isDirty)
  }, [isDirty])

  const handleToggleAutoSave = useCallback(() => {
    setAutoSaveEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(AUTO_SAVE_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage write errors
      }
      if (!next && timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      setPoliteSaveAnnouncement(next ? 'Auto-save enabled' : 'Auto-save disabled')
      return next
    })
  }, [])

  // Persistent-Content Dirty Tracking & Debounced Auto-Save
  useEffect(() => {
    // Defer deep diffing & disk writes while a card or group is actively mid-drag or mid-resize
    if (isAnyNodeInteracting) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      return
    }

    const dirtyNow = hasPersistentCampaignDiff(lastSavedSliceRef.current, currentPersistentSlice)
    setIsDirty(dirtyNow)

    if (!dirtyNow) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      setSaveStatus((prev) =>
        prev === 'Unsaved' ||
        prev === 'Unsaved…' ||
        prev === 'Pick file (Ctrl+S)' ||
        prev === 'Unsaved changes...'
          ? lastSavedAt
            ? 'Saved'
            : ''
          : prev
      )
      return
    }

    if (!autoSaveEnabled) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      setSaveStatus('Unsaved')
      return
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }

    setSaveStatus(activeFilePath ? 'Unsaved…' : 'Pick file (Ctrl+S)')

    timeoutRef.current = setTimeout(async () => {
      timeoutRef.current = null
      if (!autoSaveEnabledRef.current) return

      const savingSlice = captureLiveSlice()
      if (!hasPersistentCampaignDiff(lastSavedSliceRef.current, savingSlice)) {
        setIsDirty(false)
        return
      }

      if (activeFilePathRef.current) {
        setIsSaving(true)
        setSaveStatus('Saving…')
      }

      if (!window.api?.autoSaveCampaign) {
        setSaveStatus('Unsaved')
        return
      }
      const data = buildSerializedPayload()
      const res = await window.api.autoSaveCampaign(data, useStore.getState().campaignTitle)
      setIsSaving(false)

      if (res?.success) {
        lastSavedSliceRef.current = savingSlice
        if (res.filePath) setActiveFilePath(res.filePath)
        setRecoveryDraftInfo(null)
        setLastSavedAt(formatSavedClock())
        const stillDirty = hasPersistentCampaignDiff(savingSlice, captureLiveSlice())
        setIsDirty(stillDirty)
        if (!stillDirty) {
          setSaveStatus('Auto-saved')
          setPoliteSaveAnnouncement('Campaign auto-saved')
        }
      } else if (res?.noActiveFile) {
        setSaveStatus('Pick file (Ctrl+S)')
        if (res.recoverySaved) {
          setRecoveryDraftInfo({
            exists: true,
            updatedAt: new Date().toISOString(),
            campaignTitle: useStore.getState().campaignTitle
          })
        }
      } else {
        setSaveStatus('Save failed')
        setPoliteSaveAnnouncement('Auto-save failed')
      }
    }, AUTO_SAVE_DEBOUNCE_MS)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [
    currentPersistentSlice,
    autoSaveEnabled,
    activeFilePath,
    isAnyNodeInteracting,
    lastSavedAt,
    buildSerializedPayload
  ])

  const performManualSave = useCallback(
    async (saveAs = false) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      const savingSlice = captureLiveSlice()
      const data = buildSerializedPayload()
      setIsSaving(true)
      setSaveStatus('Saving…')
      const res = await window.api?.saveCampaign?.(data, useStore.getState().campaignTitle, {
        saveAs
      })
      setIsSaving(false)

      if (res?.success) {
        lastSavedSliceRef.current = savingSlice
        if (res.filePath) setActiveFilePath(res.filePath)
        setRecoveryDraftInfo(null)
        setLastSavedAt(formatSavedClock())
        const stillDirty = hasPersistentCampaignDiff(savingSlice, captureLiveSlice())
        setIsDirty(stillDirty)
        if (!stillDirty) {
          setSaveStatus('Saved')
          setPoliteSaveAnnouncement('Campaign saved')
        }
        return true
      } else if (res?.canceled) {
        const nowDirty = hasPersistentCampaignDiff(lastSavedSliceRef.current, captureLiveSlice())
        setIsDirty(nowDirty)
        setSaveStatus(
          nowDirty
            ? autoSaveEnabled && !activeFilePath
              ? 'Pick file (Ctrl+S)'
              : 'Unsaved'
            : lastSavedAt
              ? 'Saved'
              : ''
        )
        return false
      } else {
        setSaveStatus('Save failed')
        setPoliteSaveAnnouncement('Save failed')
        return false
      }
    },
    [buildSerializedPayload, autoSaveEnabled, activeFilePath, lastSavedAt]
  )

  const handleLoadShowcaseDemo = useCallback(
    async (demoId: 'hobbit' | 'dune' | 'lotr') => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      const showcaseMeta: Record<
        'hobbit' | 'dune' | 'lotr',
        { title: string; status: string; announcement: string }
      > = {
        lotr: {
          title: LOTR_CAMPAIGN_TITLE,
          status: 'LotR showcase loaded',
          announcement: 'Loaded The Lord of the Rings: War of the Ring showcase campaign'
        },
        dune: {
          title: DUNE_CAMPAIGN_TITLE,
          status: 'Dune showcase loaded',
          announcement: "Loaded Dune: Chronicles of Muad'Dib (Dune & Messiah) showcase campaign"
        },
        hobbit: {
          title: STARTER_CAMPAIGN_TITLE,
          status: 'Starter loaded',
          announcement: 'Loaded The Hobbit starter campaign'
        }
      }
      const meta = showcaseMeta[demoId]
      await window.api?.clearActiveCampaign?.(meta.title)
      useStore.getState().loadStarterDemo(demoId)
      lastSavedSliceRef.current = captureLiveSlice()
      setActiveFilePath(null)
      setIsDirty(false)
      setLastSavedAt(null)
      setSaveStatus(meta.status)
      setPoliteSaveAnnouncement(meta.announcement)
      setShowLoadDemoConfirm(false)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setTimeout(() => fitView({ padding: 0.1, maxZoom: 1.0, duration: 350 }), 90)
        })
      )
    },
    [captureLiveSlice, fitView]
  )

  const handleSave = useCallback(() => performManualSave(false), [performManualSave])
  const handleSaveAs = useCallback(() => performManualSave(true), [performManualSave])

  // GitHub Auto-Updater subscription & 4s deferred startup check (offline-silent, opt-out)
  useEffect(() => {
    const api = window.api
    if (!api?.getUpdateState || !api?.onUpdateState) return
    let cancelled = false
    api
      .getUpdateState()
      .then((snapshot) => {
        if (!cancelled && snapshot) setUpdateState(snapshot)
      })
      .catch(() => {
        // Ignore IPC startup read failure
      })
    const off = api.onUpdateState((next) => {
      if (!cancelled && next) setUpdateState(next)
    })
    let startupTimer: ReturnType<typeof setTimeout> | null = null
    if (loadAutoCheckEnabled() && api.checkForUpdates) {
      startupTimer = setTimeout(() => {
        void api.checkForUpdates({ manual: false })
      }, 4000)
    }
    return () => {
      cancelled = true
      off()
      if (startupTimer) clearTimeout(startupTimer)
    }
  }, [])

  const handleCheckForUpdatesNow = useCallback(async () => {
    if (!window.api?.checkForUpdates) return
    await window.api.checkForUpdates({ manual: true })
  }, [])

  const handleOpenUpdateModal = useCallback(
    (triggerCheck = false) => {
      setShowUpdateModal(true)
      if (
        triggerCheck &&
        window.api?.checkForUpdates &&
        (updateState.phase === 'idle' ||
          updateState.phase === 'not-available' ||
          updateState.phase === 'error')
      ) {
        void window.api.checkForUpdates({ manual: true })
      }
    },
    [updateState.phase]
  )

  const handleDownloadUpdateNow = useCallback(async () => {
    if (!window.api?.downloadUpdate) return
    await window.api.downloadUpdate()
  }, [])

  const handleInstallUpdateNow = useCallback(async () => {
    if (!window.api?.installUpdate) return
    await window.api.installUpdate()
  }, [])

  const handleSaveAndInstallUpdate = useCallback(async () => {
    const saved = await handleSave()
    if (!saved) return
    await window.api?.installUpdate?.()
  }, [handleSave])

  const handleOpenUpdateReleasePage = useCallback((version?: string) => {
    if (window.api?.openUpdateReleasePage) {
      void window.api.openUpdateReleasePage(version)
      return
    }
    window.open(buildReleasePageUrl(version), '_blank', 'noopener,noreferrer')
  }, [])

  const handleToggleAutoCheckUpdates = useCallback((enabled: boolean) => {
    setAutoCheckUpdates(enabled)
    persistAutoCheckEnabled(enabled)
    setPoliteSaveAnnouncement(
      enabled ? 'Automatic update checks enabled' : 'Automatic update checks disabled'
    )
  }, [])

  const handleSkipUpdateVersion = useCallback((version: string | null) => {
    setSkippedUpdateVersion(version)
    persistSkippedVersion(version)
    setPoliteSaveAnnouncement(
      version ? `Skipped update notifications for v${version}` : 'Update notifications restored'
    )
  }, [])

  const handleNavigateGlobal = useCallback(
    (target: { nodeId?: string; edgeId?: string; mapPath: MapStackFrame[] }) => {
      const stBefore = useStore.getState()
      const currentMapId =
        stBefore.activeMapStack.length > 0
          ? stBefore.activeMapStack[stBefore.activeMapStack.length - 1].subMapId
          : null
      const targetMapId =
        target.mapPath.length > 0 ? target.mapPath[target.mapPath.length - 1].subMapId : null
      if (targetMapId !== currentMapId) {
        skipNextMapSwitchFitRef.current = true
      }
      navigateToMapPath(target.mapPath, target.nodeId)
      requestAnimationFrame(() => {
        const st = useStore.getState()
        if (target.nodeId) {
          const found = st.nodes.find((n) => n.id === target.nodeId)
          if (found) {
            const { w, h } = resolveNodeSize(found)
            setCenter(found.position.x + w / 2, found.position.y + h / 2, {
              zoom: found.type === 'groupRegion' || found.data?.isGroup ? 0.92 : 1.15,
              duration: 420
            })
            return
          }
        } else if (target.edgeId) {
          st.setNodes(st.nodes.map((n) => ({ ...n, selected: false })))
          st.setEdges(st.edges.map((e) => ({ ...e, selected: e.id === target.edgeId })))
          const edge = st.edges.find((e) => e.id === target.edgeId)
          if (edge) {
            const s = st.nodes.find((n) => n.id === edge.source)
            const t = st.nodes.find((n) => n.id === edge.target)
            if (s && t) {
              const { w: sw, h: sh } = resolveNodeSize(s)
              const { w: tw, h: th } = resolveNodeSize(t)
              setCenter(
                (s.position.x + sw / 2 + t.position.x + tw / 2) / 2,
                (s.position.y + sh / 2 + t.position.y + th / 2) / 2,
                { zoom: 1.08, duration: 420 }
              )
              return
            }
          }
        }
        fitView({ padding: 0.14, maxZoom: 1.15, duration: 350 })
      })
    },
    [navigateToMapPath, setCenter, fitView]
  )

  const handleJumpCanonicalNode = useCallback(
    (canonicalNodeId: string) => {
      const st = useStore.getState()
      const graphs = materializeCampaignGraphs(st)
      const hideLocal = st.isPlayerView || st.campaignEdition === 'player'
      const ref = findGlobalNodeById(graphs, canonicalNodeId, hideLocal)
      if (!ref) return
      handleNavigateGlobal({ nodeId: ref.node.id, mapPath: ref.mapPath })
    },
    [handleNavigateGlobal]
  )

  // Listen for canonical Overmap jump clicks from linked card pills
  useEffect(() => {
    const onJumpCanonical = (e: Event) => {
      const canonicalNodeId = (e as CustomEvent<{ canonicalNodeId?: string }>).detail
        ?.canonicalNodeId
      if (canonicalNodeId) {
        handleJumpCanonicalNode(canonicalNodeId)
      }
    }
    const onWarpPortal = (e: Event) => {
      const detail = (
        e as CustomEvent<{ targetSubMapId?: string; targetNodeId?: string }>
      ).detail
      if (!detail?.targetSubMapId) return
      const res = useStore
        .getState()
        .warpToPortalTarget(detail.targetSubMapId, detail.targetNodeId)
      if (!res.ok) {
        setPoliteSaveAnnouncement('Portal destination is hidden or unavailable')
        return
      }
      if (res.focusNodeId) {
        skipNextMapSwitchFitRef.current = true
        requestAnimationFrame(() => {
          const hit = useStore.getState().nodes.find((n) => n.id === res.focusNodeId)
          if (hit) {
            const { w, h } = resolveNodeSize(hit)
            setCenter(hit.position.x + w / 2, hit.position.y + h / 2, {
              zoom: 1.1,
              duration: 380
            })
          }
        })
      }
      setPoliteSaveAnnouncement('Warped through cross-map portal')
    }
    const onRequestAddPortalLink = (e: Event) => {
      const detail = (e as CustomEvent<{ kind?: 'node' | 'edge'; id?: string }>).detail
      if (!detail?.id || (detail.kind !== 'node' && detail.kind !== 'edge')) return
      const st = useStore.getState()
      if (st.isPlayerView || st.campaignEdition === 'player' || st.activeSnapshotId !== null) return
      setPortalPickerState({ kind: detail.kind, id: detail.id })
    }
    window.addEventListener('dcc:jump-canonical-node', onJumpCanonical)
    window.addEventListener('dcc:warp-portal', onWarpPortal)
    window.addEventListener('dcc:request-add-portal-link', onRequestAddPortalLink)
    return () => {
      window.removeEventListener('dcc:jump-canonical-node', onJumpCanonical)
      window.removeEventListener('dcc:warp-portal', onWarpPortal)
      window.removeEventListener('dcc:request-add-portal-link', onRequestAddPortalLink)
    }
  }, [handleJumpCanonicalNode, setCenter])

  // Smoothly frame the newly entered map with a single generation-guarded post-measure settle check
  useEffect(() => {
    if (prevActiveMapIdRef.current === activeMapId) return
    prevActiveMapIdRef.current = activeMapId
    setPendingMetaLinkTarget(null)
    for (const t of mapSwitchTimersRef.current) clearTimeout(t)
    mapSwitchTimersRef.current = []

    if (skipNextMapSwitchFitRef.current) {
      skipNextMapSwitchFitRef.current = false
      return
    }

    const gen = ++mapSwitchGenRef.current
    userMovedSinceSwitchRef.current = false

    const computeCanvasExtent = () => {
      const rfNodes = getNodes().filter((n) => n.type !== 'edgeProxy')
      if (rfNodes.length === 0) return null
      let minX = Infinity
      let minY = Infinity
      let maxX = -Infinity
      let maxY = -Infinity
      let unmeasured = 0
      for (const n of rfNodes) {
        const mw = n.measured?.width
        const mh = n.measured?.height
        if (!mw || !mh) unmeasured += 1
        const est = resolveNodeSize(n as DndNode)
        const w = mw || n.width || est.w
        const h = mh || n.height || est.h
        if (n.position.x < minX) minX = n.position.x
        if (n.position.y < minY) minY = n.position.y
        if (n.position.x + w > maxX) maxX = n.position.x + w
        if (n.position.y + h > maxY) maxY = n.position.y + h
      }
      return {
        minX,
        minY,
        w: Math.max(1, maxX - minX),
        h: Math.max(1, maxY - minY),
        unmeasured
      }
    }

    let initialExtent: ReturnType<typeof computeCanvasExtent> = null
    const t1 = setTimeout(() => {
      if (mapSwitchGenRef.current !== gen || userMovedSinceSwitchRef.current) return
      const st = useStore.getState()
      if (st.nodes.length === 0) return
      initialExtent = computeCanvasExtent()
      fitView({ padding: 0.18, maxZoom: 1.12, duration: 240 })
    }, 90)

    const t2 = setTimeout(() => {
      if (mapSwitchGenRef.current !== gen || userMovedSinceSwitchRef.current) return
      const settled = computeCanvasExtent()
      if (!settled) return
      if (!initialExtent) {
        fitView({ padding: 0.18, maxZoom: 1.12, duration: 180 })
        return
      }
      const wDelta = Math.abs(settled.w - initialExtent.w) / initialExtent.w
      const hDelta = Math.abs(settled.h - initialExtent.h) / initialExtent.h
      const xDelta = Math.abs(settled.minX - initialExtent.minX) / initialExtent.w
      const yDelta = Math.abs(settled.minY - initialExtent.minY) / initialExtent.h
      if (initialExtent.unmeasured > 0 || wDelta > 0.06 || hDelta > 0.06 || xDelta > 0.06 || yDelta > 0.06) {
        fitView({ padding: 0.18, maxZoom: 1.12, duration: 180 })
      }
    }, 340)

    mapSwitchTimersRef.current = [t1, t2]
    return () => {
      for (const t of mapSwitchTimersRef.current) clearTimeout(t)
      mapSwitchTimersRef.current = []
    }
  }, [activeMapId, fitView, getNodes])

  // Exit meta-link pick mode if canvas becomes read-only or enters snapshot preview
  useEffect(() => {
    if (isPlayerView || activeSnapshotId !== null) {
      setPendingMetaLinkTarget(null)
    }
  }, [isPlayerView, activeSnapshotId])

  // Safety reset so marquee selection guard can never get stuck true if released outside the window
  useEffect(() => {
    const resetMarquee = () => setMarqueeSelectionActive(false)
    window.addEventListener('pointerup', resetMarquee, { passive: true })
    window.addEventListener('pointercancel', resetMarquee, { passive: true })
    return () => {
      window.removeEventListener('pointerup', resetMarquee)
      window.removeEventListener('pointercancel', resetMarquee)
      setMarqueeSelectionActive(false)
    }
  }, [])

  const completePendingMetaLink = useCallback(
    (sourceId: string, sourceKind: 'node' | 'edge') => {
      if (!pendingMetaLinkTarget) return false
      const targetEdgeId = pendingMetaLinkTarget.edgeId
      const targetProxyId = makeEdgeProxyParentId(targetEdgeId)
      if (sourceId === targetProxyId) return false
      const parsedLore = parseLoreNodeId(sourceId)
      if (parsedLore && parsedLore.parentId === targetProxyId) return false

      const st = useStore.getState()
      const targetEdge = st.edges.find((e) => e.id === targetEdgeId)
      if (!targetEdge) {
        setPendingMetaLinkTarget(null)
        return false
      }
      const hideSecrets = st.campaignEdition === 'player' || st.isPlayerView
      const tgtBox = resolveEdgeLabelBox(targetEdge, st.nodes, st.edges, {
        hideSecrets,
        getLabelSize: getMeasuredEdgeLabelSize
      })

      let srcCenter = { x: tgtBox.cx - 120, y: tgtBox.cy }
      if (sourceKind === 'edge') {
        const srcEdgeId = sourceId.startsWith('proxy-') ? sourceId.slice(6) : sourceId
        const srcEdge = st.edges.find((e) => e.id === srcEdgeId)
        if (!srcEdge || srcEdge.id === targetEdgeId) return false
        const srcBox = resolveEdgeLabelBox(srcEdge, st.nodes, st.edges, {
          hideSecrets,
          getLabelSize: getMeasuredEdgeLabelSize
        })
        srcCenter = { x: srcBox.cx, y: srcBox.cy }
      } else {
        const rfNode = getNodes().find((n) => n.id === sourceId)
        const storeNode = st.nodes.find((n) => n.id === (parsedLore ? parsedLore.parentId : sourceId))
        if (rfNode) {
          const est = resolveNodeSize(rfNode as DndNode)
          const w = rfNode.measured?.width || rfNode.width || est.w
          const h = rfNode.measured?.height || rfNode.height || est.h
          srcCenter = { x: rfNode.position.x + w / 2, y: rfNode.position.y + h / 2 }
        } else if (storeNode) {
          const sz = resolveNodeSize(storeNode)
          srcCenter = { x: storeNode.position.x + sz.w / 2, y: storeNode.position.y + sz.h / 2 }
        }
      }

      const dx = tgtBox.cx - srcCenter.x
      const dy = tgtBox.cy - srcCenter.y
      let sourceHandle: string
      let targetHandle: string
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx >= 0) {
          sourceHandle = sourceKind === 'edge' ? 'source' : 'r'
          targetHandle = 'target'
        } else {
          sourceHandle = sourceKind === 'edge' ? 'target' : 'l'
          targetHandle = 'source'
        }
      } else if (dy >= 0) {
        sourceHandle = sourceKind === 'edge' ? 'bottom' : 'b'
        targetHandle = 'top'
      } else {
        sourceHandle = sourceKind === 'edge' ? 'top' : 't'
        targetHandle = 'bottom'
      }

      const normalizedSource = sourceKind === 'edge' ? makeEdgeProxyParentId(sourceId) : sourceId
      const prevEdgeIds = new Set(st.edges.map((e) => e.id))
      st.onConnect({
        source: normalizedSource,
        target: targetProxyId,
        sourceHandle,
        targetHandle
      })
      if (pendingMetaVerb) {
        const spec = getMetaLinkVerbSpec(pendingMetaVerb, st.customMetaVerbs)
        const afterEdges = useStore.getState().edges
        const created = afterEdges.find(
          (e) =>
            !prevEdgeIds.has(e.id) &&
            e.source === normalizedSource &&
            e.target === targetProxyId
        )
        if (spec && created) {
          useStore.getState().updateEdgeData(
            created.id,
            {
              metaVerb: spec.verb,
              color: spec.color,
              lineStyle: spec.lineStyle,
              direction: 'forward',
              label: spec.label
            },
            false
          )
        }
      }
      setPoliteSaveAnnouncement(`Attached meta-link into ${pendingMetaLinkTarget.label}`)
      setPendingMetaLinkTarget(null)
      setPendingMetaVerb(null)
      return true
    },
    [pendingMetaLinkTarget, pendingMetaVerb, getNodes]
  )

  const openSubMapImportReview = useCallback(
    (ownerNodeId: string, rawText: string, fileName?: string, targetSubMapId?: string) => {
      try {
        const parsed = JSON.parse(rawText)
        if (!parsed || !Array.isArray(parsed.nodes)) {
          setSaveStatus('Invalid file format')
          setPoliteSaveAnnouncement('Selected file is not a valid campaign mind map')
          return
        }
        const st = useStore.getState()
        const graphs = materializeCampaignGraphs(st)
        const activeFrame =
          st.activeMapStack.length > 0 ? st.activeMapStack[st.activeMapStack.length - 1] : null
        const isUpdatingActiveSubMap = Boolean(activeFrame && activeFrame.ownerNodeId === ownerNodeId)
        let owner = st.nodes.find((n) => n.id === ownerNodeId)
        let ancestorStack = isUpdatingActiveSubMap
          ? st.activeMapStack.slice(0, -1)
          : st.activeMapStack
        if (!owner && isUpdatingActiveSubMap && activeFrame) {
          const parentMapId =
            st.activeMapStack.length > 1
              ? st.activeMapStack[st.activeMapStack.length - 2].subMapId
              : null
          const parentNodes = parentMapId
            ? graphs.subMaps[parentMapId]?.nodes || []
            : graphs.rootNodes
          owner = parentNodes.find((n) => n.id === ownerNodeId)
        } else if (!owner) {
          const ownerLoc = findSubMapOwnerLocation(ownerNodeId, graphs)
          if (ownerLoc) {
            owner = ownerLoc.owner
            ancestorStack = ownerLoc.parentMapPath
          }
        }
        if (!owner) return
        const migrated = migrateLoadedCampaign(parsed)
        const matches = findSubMapImportMatches(migrated.nodes, graphs, ancestorStack)
        const existingSubMaps = getVisibleAttachedSubMaps(owner.data, graphs.subMaps, false).map(
          ({ subMap, visibleNodeCount }) => ({
            id: subMap.id,
            title: subMap.title?.trim() || `${owner!.data.label || 'Unnamed'}'s Map`,
            nodeCount: visibleNodeCount,
            playerVisible: Boolean(subMap.playerVisible)
          })
        )
        const resolvedPreselect =
          targetSubMapId || (isUpdatingActiveSubMap && activeFrame ? activeFrame.subMapId : undefined)

        setPendingSubMapImport({
          ownerNodeId,
          ownerLabel: owner.data.label || 'Unnamed Entity',
          existingSubMaps,
          ...(resolvedPreselect ? { preselectedTargetSubMapId: resolvedPreselect } : {}),
          fileName,
          rawCampaign: parsed,
          importedTitle: migrated.campaignTitle,
          importedNodeCount: migrated.nodes.length,
          importedEdgeCount: migrated.edges.length,
          importedNestedSubMapCount: Object.keys(migrated.subMaps || {}).length,
          matches
        })
      } catch {
        setSaveStatus('Invalid file format')
        setPoliteSaveAnnouncement('Could not parse sub-map file')
      }
    },
    []
  )

  const handleRequestImportSubMap = useCallback(
    async (ownerNodeId: string, targetSubMapId?: string) => {
      if (window.api?.importSubMapFile) {
        const res = await window.api.importSubMapFile()
        if (res.success && res.data) {
          const shortName = res.filePath ? res.filePath.split(/[\\/]/).pop() : undefined
          openSubMapImportReview(ownerNodeId, res.data, shortName, targetSubMapId)
        }
        return
      }
      // Browser dev fallback via hidden <input type="file">
      pendingSubMapOwnerIdRef.current = ownerNodeId
      pendingSubMapTargetIdRef.current = targetSubMapId
      if (subMapFileInputRef.current) {
        subMapFileInputRef.current.value = ''
        subMapFileInputRef.current.click()
      }
    },
    [openSubMapImportReview]
  )

  const handleConfirmSubMapImport = useCallback(
    (options: {
      mode: 'attach-new' | 'replace' | 'merge'
      targetSubMapId?: string
      playerVisible: boolean
      linkMap: Record<string, string>
      title: string
    }) => {
      if (!pendingSubMapImport) return
      const res = importSubMapForOwner(
        pendingSubMapImport.ownerNodeId,
        pendingSubMapImport.rawCampaign,
        { ...options, autoEnter: true }
      )
      setPendingSubMapImport(null)
      if (res) {
        setPoliteSaveAnnouncement(
          `Attached nested map (${res.importedNodes} entities, ${res.linkedCount} linked to Overmap)`
        )
      }
    },
    [pendingSubMapImport, importSubMapForOwner]
  )

  const handleRequestExportSubMap = useCallback(
    async (ownerNodeIdOrActive: string, isCurrentActive = false, explicitSubMapId?: string) => {
      const st = useStore.getState()
      const graphs = materializeCampaignGraphs(st)
      let targetSub =
        isCurrentActive && st.activeMapStack.length > 0
          ? graphs.subMaps[st.activeMapStack[st.activeMapStack.length - 1].subMapId]
          : undefined
      let fallbackLabel =
        isCurrentActive && st.activeMapStack.length > 0
          ? `${st.activeMapStack[st.activeMapStack.length - 1].ownerLabel} Map`
          : 'Nested Map'

      if (!isCurrentActive) {
        const owner = st.nodes.find((n) => n.id === ownerNodeIdOrActive)
        const targetId = explicitSubMapId || getNodeSubMapIds(owner?.data)[0]
        if (targetId && graphs.subMaps[targetId]) {
          targetSub = graphs.subMaps[targetId]
          fallbackLabel = owner?.data?.label
            ? `${owner.data.label} Map`
            : targetSub.title?.trim() || 'Nested Map'
        }
      }
      if (!targetSub) return

    const json = serializeSubMapAsStandaloneCampaign({
      subMap: targetSub,
      fallbackTitle: fallbackLabel,
      fallbackTheme: st.canvasTheme,
      connectionPresets: st.connectionPresets,
      customEntityTypes: st.customEntityTypes,
      customMetaVerbs: st.customMetaVerbs,
      allSubMaps: graphs.subMaps
    })
    const suggestedName = targetSub.title?.trim() || fallbackLabel

    if (window.api?.exportSubMapFile) {
      const res = await window.api.exportSubMapFile(json, suggestedName)
      if (res.success) {
        setPoliteSaveAnnouncement(`Exported nested map "${suggestedName}"`)
      }
      return
    }
    // Browser fallback download
    const blob = new Blob([json], { type: CAMPAIGN_MIME_TYPE })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = buildCampaignFileName(suggestedName, 'sub-map')
    a.click()
    URL.revokeObjectURL(url)
    },
    []
  )

  const handleSyncSubMapToPlayerWindow = useCallback(
    (overrideMapStack?: MapStackFrame[]) => {
      const st = useStore.getState()
      const targetStack =
        overrideMapStack && overrideMapStack.length > 0 ? overrideMapStack : st.activeMapStack
      if (!isPlayerScreenOpen || targetStack.length === 0) return
      const cur = st.subMaps[targetStack[targetStack.length - 1].subMapId]
      if (!cur?.playerVisible) return
      const graphs = materializeCampaignGraphs(st)
      let parentList = graphs.rootNodes
      for (const frame of targetStack) {
        const owner = parentList.find((n) => n.id === frame.ownerNodeId)
        if (!owner || owner.data?.isHidden) {
          setPoliteSaveAnnouncement(
            'Reveal the hidden parent group or entity before showing this nested map on Player TV'
          )
          return
        }
        parentList = graphs.subMaps[frame.subMapId]?.nodes || []
      }
      pushSanitizedStateToPlayerWindow()
      window.api?.pushPlayerWindowCommand?.({
        type: 'navigateMap',
        mapStack: targetStack
      })
    },
    [isPlayerScreenOpen, pushSanitizedStateToPlayerWindow]
  )

  const handleRequestUngroup = useCallback((groupId: string) => {
    const st = useStore.getState()
    const graphs = materializeCampaignGraphs(st)
    const curMapId =
      st.activeMapStack.length > 0
        ? st.activeMapStack[st.activeMapStack.length - 1].subMapId
        : null
    const ownedSummary = collectOwnedSubMapsSummary([groupId], graphs, curMapId, {
      hideSecrets: st.campaignEdition === 'player'
    })
    if (ownedSummary.subMapCount > 0) {
      setPendingUngroupId(groupId)
    } else {
      st.ungroupNodes(groupId)
    }
  }, [])

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null
      const tag = activeEl?.tagName
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(activeEl?.isContentEditable)

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (e.shiftKey) {
          void handleSaveAs()
        } else {
          void handleSave()
        }
        return
      }

      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'f')
      ) {
        e.preventDefault()
        setShowCommandPalette(true)
        return
      }

      if (isTyping) return

      // Alt+ArrowLeft or Alt+Backspace pops up one level from a nested sub-map
      if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'Backspace')) {
        const stackLen = useStore.getState().activeMapStack.length
        if (stackLen > 0) {
          e.preventDefault()
          navigateMapStackTo(stackLen - 1)
          return
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) redo()
        else undo()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        redo()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && !isReadOnlyCanvas) {
        copySelection()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x' && !isReadOnlyCanvas) {
        e.preventDefault()
        cutSelection()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v' && !isReadOnlyCanvas) {
        pasteClipboard()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && !isReadOnlyCanvas) {
        e.preventDefault()
        duplicateSelection()
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g' && !isReadOnlyCanvas) {
        e.preventDefault()
        if (e.shiftKey) {
          const selGroup = useStore
            .getState()
            .nodes.find((n) => n.selected && (n.type === 'groupRegion' || n.data?.isGroup))
          if (selGroup) handleRequestUngroup(selGroup.id)
        } else {
          createGroupFromSelection()
        }
      } else if (
        !isReadOnlyCanvas &&
        !e.altKey &&
        (e.key === '[' ||
          e.key === ']' ||
          ((e.ctrlKey || e.metaKey) &&
            (e.code === 'BracketLeft' || e.code === 'BracketRight'))) &&
        !document.querySelector('dialog[open]')
      ) {
        const selectedIds = useStore
          .getState()
          .nodes.filter((n) => n.selected)
          .map((n) => n.id)
        if (selectedIds.length > 0) {
          e.preventDefault()
          const isRightBracket = e.key === ']' || e.code === 'BracketRight'
          if (e.ctrlKey || e.metaKey) {
            reorderNodes(selectedIds, isRightBracket ? 'front' : 'back')
          } else {
            reorderNodes(selectedIds, isRightBracket ? 'forward' : 'backward')
          }
        }
      } else if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'm'
      ) {
        e.preventDefault()
        setShowAtlasDrawer((v) => !v)
      } else if (
        e.key.toLowerCase() === 'm' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        setShowMiniMap((v) => !v)
      } else if (
        !isReadOnlyCanvas &&
        e.key.toLowerCase() === 'g' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        const st = useStore.getState()
        const nextEnabled = !st.dragSnapEnabled
        st.toggleDragSnap(nextEnabled)
        setPoliteSaveAnnouncement(
          nextEnabled
            ? `Grid snap enabled (${st.dragSnapSize}px)`
            : 'Grid snap off (Free 1px)'
        )
      } else if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        setShowHelpModal(true)
      } else if (e.key === 'Escape' && !showCommandPalette) {
        if (pendingMetaLinkTarget) {
          setPendingMetaLinkTarget(null)
          setPendingMetaVerb(null)
          setPoliteSaveAnnouncement('Cancelled meta-link attachment')
        } else if (compareSiblingMapId) {
          setCompareSiblingMapId(null)
          setPoliteSaveAnnouncement('Exited sub-map compare')
        } else if (isSnapshotPreview) {
          useStore.getState().setActiveSnapshot(null)
        } else if (searchQuery) {
          setSearchQuery('')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    undo,
    redo,
    copySelection,
    cutSelection,
    pasteClipboard,
    duplicateSelection,
    createGroupFromSelection,
    handleRequestUngroup,
    reorderNodes,
    handleSave,
    handleSaveAs,
    isReadOnlyCanvas,
    isSnapshotPreview,
    pendingMetaLinkTarget,
    compareSiblingMapId,
    showCommandPalette,
    searchQuery
  ])

  const memoizedNodeTypes = useMemo(() => nodeTypes, [])
  const memoizedEdgeTypes = useMemo(() => edgeTypes, [])

  const spawnNodeAt = useCallback(
    (flowX: number, flowY: number, focusName = false) => {
      const isPlayerEd = useStore.getState().campaignEdition === 'player'
      addNode({
        id: crypto.randomUUID(),
        type: 'entity',
        position: { x: flowX - 95, y: flowY - 25 },
        data: { label: isPlayerEd ? 'New Theory' : 'New Entity', entityType: 'NPC' }
      })
      if (focusName) {
        requestAnimationFrame(() => {
          const input = document.getElementById('sidebar-node-name-input') as HTMLInputElement | null
          input?.focus()
          input?.select()
        })
      }
    },
    [addNode]
  )

  const handleAddNodeToolbar = useCallback(() => {
    const center = screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    })
    spawnNodeAt(center.x, center.y, true)
  }, [screenToFlowPosition, spawnNodeAt])

  const navigateToNode = useCallback(
    (nodeId: string) => {
      const sourceList =
        activeSnapshotId !== null
          ? snapshots.find((s) => s.id === activeSnapshotId)?.nodes || nodes
          : nodes
      const target = sourceList.find((n) => n.id === nodeId)
      if (!target) return

      const { w, h } = resolveNodeSize(target)
      const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
      setCenter(target.position.x + w / 2, target.position.y + h / 2, {
        zoom: isGroup ? 0.92 : 1.15,
        duration: 420
      })

      if (activeSnapshotId !== null) {
        setPreviewSelection({ nodeId })
      } else {
        useStore
          .getState()
          .setNodes(useStore.getState().nodes.map((n) => ({ ...n, selected: n.id === nodeId })))
        useStore
          .getState()
          .setEdges(useStore.getState().edges.map((e) => ({ ...e, selected: false })))
      }
    },
    [activeSnapshotId, snapshots, nodes, setCenter]
  )

  useEffect(() => {
    const onNavigateWikiNode = (e: Event) => {
      const nodeId = (e as CustomEvent<{ nodeId?: string }>).detail?.nodeId
      if (nodeId) navigateToNode(nodeId)
    }
    window.addEventListener('dcc:navigate-wiki-node', onNavigateWikiNode)
    return () => window.removeEventListener('dcc:navigate-wiki-node', onNavigateWikiNode)
  }, [navigateToNode])

  const navigateToEdge = useCallback(
    (edgeId: string) => {
      const sourceEdges =
        activeSnapshotId !== null
          ? snapshots.find((s) => s.id === activeSnapshotId)?.edges || edges
          : edges
      const sourceNodes =
        activeSnapshotId !== null
          ? snapshots.find((s) => s.id === activeSnapshotId)?.nodes || nodes
          : nodes
      const edge = sourceEdges.find((e) => e.id === edgeId)
      if (!edge) return

      const s = sourceNodes.find((n) => n.id === edge.source)
      const t = sourceNodes.find((n) => n.id === edge.target)
      if (s && t) {
        const { w: sw, h: sh } = resolveNodeSize(s)
        const { w: tw, h: th } = resolveNodeSize(t)
        const sx = s.position.x + sw / 2
        const sy = s.position.y + sh / 2
        const tx = t.position.x + tw / 2
        const ty = t.position.y + th / 2
        setCenter((sx + tx) / 2, (sy + ty) / 2, { zoom: 1.05, duration: 420 })
      }

      if (activeSnapshotId !== null) {
        setPreviewSelection({ edgeId })
      } else {
        useStore.getState().setNodes(useStore.getState().nodes.map((n) => ({ ...n, selected: false })))
        useStore
          .getState()
          .setEdges(useStore.getState().edges.map((e) => ({ ...e, selected: e.id === edgeId })))
      }
    },
    [activeSnapshotId, snapshots, edges, nodes, setCenter]
  )

  const applyLoadedCampaignPayload = useCallback(
    (rawText: string, filePath: string | null) => {
      try {
        const parsed = JSON.parse(rawText)
        if (!looksLikeCampaignPayload(parsed)) {
          setSaveStatus('Invalid file format')
          setPoliteSaveAnnouncement('Selected file is not a valid campaign mind map')
          return false
        }
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
          timeoutRef.current = null
        }
        useStore.getState().loadCampaignState(parsed)
        lastSavedSliceRef.current = captureLiveSlice()
        setActiveFilePath(filePath)
        setIsDirty(false)
        setLastSavedAt(formatSavedClock())
        setSaveStatus('Loaded')
        setPoliteSaveAnnouncement('Campaign loaded')
        requestAnimationFrame(() => {
          fitView({ padding: 0.16, maxZoom: 1.15, duration: 350 })
        })
        return true
      } catch (e) {
        console.error('Failed to parse campaign file', e)
        setSaveStatus('Invalid file format')
        setPoliteSaveAnnouncement('Invalid campaign file format')
        return false
      }
    },
    [captureLiveSlice, fitView]
  )

  // Consume any .dcmind file passed via OS double-click on startup & check recovery draft
  useEffect(() => {
    if (window.api?.checkRecoveryDraft) {
      void window.api.checkRecoveryDraft().then((info) => {
        setRecoveryDraftInfo(info?.exists ? info : null)
      })
    }
    if (!window.api?.consumePendingOpenFile) return
    void window.api.consumePendingOpenFile().then((res) => {
      if (res?.success && res.data) {
        applyLoadedCampaignPayload(res.data, res.filePath || null)
      } else if (res && !res.success && res.error) {
        setSaveStatus('Invalid file format')
        setPoliteSaveAnnouncement(res.error)
      }
    })
  }, [applyLoadedCampaignPayload])

  // Open .dcmind files double-clicked while the app is already running
  useEffect(() => {
    if (!window.api?.onExternalFileOpened) return
    return window.api.onExternalFileOpened(({ data, filePath }) => {
      applyLoadedCampaignPayload(data, filePath || null)
    })
  }, [applyLoadedCampaignPayload])

  // Save current changes before opening an externally launched .dcmind file
  useEffect(() => {
    if (!window.api?.onSaveBeforeExternalOpen) return
    return window.api.onSaveBeforeExternalOpen(async () => {
      const saved = await handleSave()
      if (saved) {
        window.api?.confirmSaveBeforeExternalOpen?.()
      }
    })
  }, [handleSave])

  // Save & Quit IPC hook
  useEffect(() => {
    if (!window.api?.onSaveAndQuit) return
    const off = window.api.onSaveAndQuit(async () => {
      const saved = await handleSave()
      if (saved) {
        window.api.confirmQuit()
      }
    })
    return () => off()
  }, [handleSave])

  const executeResetBlankMap = async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    await window.api?.clearActiveCampaign?.('Untitled Campaign')
    useStore.getState().resetBlankMap()
    lastSavedSliceRef.current = captureLiveSlice()
    setActiveFilePath(null)
    setIsDirty(false)
    setLastSavedAt(null)
    setSaveStatus('New map')
    setPoliteSaveAnnouncement('Started new blank campaign map')
  }

  const handleNewMap = async () => {
    if (isDirty) {
      if (window.api?.askSaveNewMap) {
        const response = await window.api.askSaveNewMap()
        if (response === 2) return // Cancelled

        if (response === 0) {
          const saved = await handleSave()
          if (!saved) return
        }
      } else {
        setShowNewMapConfirm(true)
        return
      }
    }

    await executeResetBlankMap()
  }

  const handleLoad = async () => {
    if (!window.api?.loadCampaign) return
    const res = await window.api.loadCampaign()
    if (res?.success && res.data) {
      applyLoadedCampaignPayload(res.data, res.filePath || null)
    } else if (res && !res.canceled && res.error) {
      setSaveStatus('Invalid file format')
      setPoliteSaveAnnouncement(res.error)
    }
  }

  const handleRecoverUnsavedDraft = async () => {
    if (!window.api?.loadRecoveryDraft) return
    const res = await window.api.loadRecoveryDraft()
    if (res?.success && res.data) {
      applyLoadedCampaignPayload(res.data, null)
      setIsDirty(true)
      setSaveStatus('Recovered draft (Ctrl+S to save)')
      setPoliteSaveAnnouncement('Recovered unsaved draft — press Ctrl+S to save to a file')
    } else if (res?.error) {
      setSaveStatus('Recovery failed')
      setPoliteSaveAnnouncement(res.error)
    }
  }

  const handleConfirmImport = useCallback(
    async (payload: {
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
    }) => {
      if (payload.mode === 'replace') {
        if (isDirty) {
          if (window.api?.askSaveNewMap) {
            const response = await window.api.askSaveNewMap()
            if (response === 2) return false
            if (response === 0) {
              const saved = await handleSave()
              if (!saved) return false
            }
          } else if (
            !window.confirm(
              'You have unsaved changes. Replace the open campaign with imported data?'
            )
          ) {
            return false
          }
        }
        await window.api?.clearActiveCampaign?.(payload.campaignTitle || 'Imported Campaign')
        setActiveFilePath(null)
        setLastSavedAt(null)
      }

      useStore.getState().applyImportedGraph(
        {
          nodes: payload.nodes,
          edges: payload.edges,
          customEntityTypes: payload.customEntityTypes,
          campaignTitle: payload.campaignTitle
        },
        payload.mode
      )

      if (payload.mode === 'replace') {
        lastSavedSliceRef.current = captureLiveSlice()
        setIsDirty(true)
        setSaveStatus('Unsaved')
      }

      const { stats } = payload
      setPoliteSaveAnnouncement(
        `Imported ${stats.newEntities} new entity(s), ${stats.matchedEntities} matched, ${stats.newGroups} group(s), ${stats.newEdges} connection(s)`
      )
      requestAnimationFrame(() => {
        fitView({ padding: 0.16, maxZoom: 1.15, duration: 350 })
      })
      return true
    },
    [captureLiveSlice, fitView, handleSave, isDirty]
  )

  const handleWorkspaceDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer?.types?.includes('Files')) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }, [])

  const handleWorkspaceDrop = useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      if (!e.dataTransfer?.files || e.dataTransfer.files.length === 0) return
      const droppedFile = Array.from(e.dataTransfer.files).find((f) =>
        isSupportedCampaignFilePath(f.name)
      )
      if (!droppedFile) return
      e.preventDefault()
      e.stopPropagation()

      if (isDirty) {
        if (window.api?.askSaveNewMap) {
          const response = await window.api.askSaveNewMap()
          if (response === 2) return
          if (response === 0) {
            const saved = await handleSave()
            if (!saved) return
          }
        } else if (
          !window.confirm('You have unsaved changes. Replace the open map with the dropped file?')
        ) {
          return
        }
      }

      try {
        const text = await droppedFile.text()
        await window.api?.clearActiveCampaign?.(useStore.getState().campaignTitle)
        applyLoadedCampaignPayload(text, null)
      } catch {
        setSaveStatus('Invalid file format')
        setPoliteSaveAnnouncement('Invalid campaign file format')
      }
    },
    [applyLoadedCampaignPayload, handleSave, isDirty]
  )

  // Full-Bounds or Viewport PNG Export with Optional Legend & Title Stamp
  const executeExport = async () => {
    setShowShareModal(false)
    const wrapper = document.getElementById('map-export-wrapper') as HTMLElement | null
    if (!wrapper) return

    const previousViewport = getViewport()
    setIsExportingRender(true)

    try {
      if (exportArea === 'full') {
        await fitView({ padding: 0.16, duration: 0 })
      }
      // Allow DOM & Stamp layout to settle
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

      const bgColor =
        canvasTheme === 'arcane'
          ? '#090d1e'
          : canvasTheme === 'parchment'
            ? '#f4ebd9'
            : canvasTheme === 'corkboard'
              ? '#7c5638'
              : isDarkMode
                ? '#0f172a'
                : '#f8fafc'

      const dataUrl = await toPng(wrapper, {
        backgroundColor: bgColor,
        pixelRatio: exportScale,
        filter: (domNode) => {
          if (domNode.nodeType === 3) return true
          if (domNode instanceof HTMLElement && domNode.classList.contains('no-export')) {
            return false
          }
          return true
        }
      })

      if (window.api?.savePng) {
        await window.api.savePng(dataUrl, campaignTitle || 'campaign-map')
      } else {
        const a = document.createElement('a')
        a.setAttribute('download', `${campaignTitle || 'campaign-map'}.png`)
        a.setAttribute('href', dataUrl)
        a.click()
      }
    } catch (err) {
      console.error('Export failed', err)
    } finally {
      if (exportArea === 'full') {
        setViewport(previousViewport, { duration: 0 })
      }
      setIsExportingRender(false)
    }
  }

  // Rapid creation when dragging a connection into empty space
  const handleConnectStart: OnConnectStart = useCallback((_, params) => {
    if (!params.nodeId) return
    setIsConnectingWire(true)
    connectingFromRef.current = {
      nodeId: params.nodeId,
      handleId: params.handleId,
      isFromTargetHandle: params.handleType === 'target'
    }
  }, [])

  const handleConnectEnd: OnConnectEnd = useCallback(
    (event, connectionState) => {
      setIsConnectingWire(false)
      const from = connectingFromRef.current
      connectingFromRef.current = null
      if (isReadOnlyCanvas || !from || connectionState.isValid) return

      const targetEl = event.target as HTMLElement | null
      if (!targetEl?.classList.contains('react-flow__pane')) return

      const clientX =
        'changedTouches' in event ? event.changedTouches[0].clientX : event.clientX
      const clientY =
        'changedTouches' in event ? event.changedTouches[0].clientY : event.clientY
      const flowPos = screenToFlowPosition({ x: clientX, y: clientY })

      setContextMenu({
        mode: 'connect-end',
        screenX: clientX,
        screenY: clientY,
        flowX: flowPos.x,
        flowY: flowPos.y,
        sourceNodeId: from.nodeId,
        sourceHandleId: from.handleId,
        isFromTargetHandle: from.isFromTargetHandle
      })
    },
    [isReadOnlyCanvas, screenToFlowPosition]
  )

  // ==================== GRAPH COMPUTATION PIPELINE ====================
  const activeSnapshot = useMemo(
    () => (activeSnapshotId ? snapshots.find((s) => s.id === activeSnapshotId) || null : null),
    [activeSnapshotId, snapshots]
  )

  const isSubMapAbsentInSnapshot = Boolean(
    activeSnapshot && activeMapId && !activeSnapshot.subMaps?.[activeMapId]
  )

  const scopedActiveSnapshot = useMemo(() => {
    if (!activeSnapshot) return null
    if (!activeMapId) return activeSnapshot
    const snapSub = activeSnapshot.subMaps?.[activeMapId]
    return {
      ...activeSnapshot,
      nodes: snapSub?.nodes || [],
      edges: snapSub?.edges || []
    }
  }, [activeSnapshot, activeMapId])

  const diffCompareTarget = useMemo(() => {
    if (diffTargetSnapshotId !== 'live') {
      const targetSnap = snapshots.find(
        (s) => s.id === diffTargetSnapshotId && (!hideSecrets || s.playerVisible !== false)
      )
      if (targetSnap && targetSnap.id !== activeSnapshotId) {
        const targetSub = activeMapId ? targetSnap.subMaps?.[activeMapId] : undefined
        return {
          nodes: activeMapId ? targetSub?.nodes || [] : targetSnap.nodes,
          edges: activeMapId ? targetSub?.edges || [] : targetSnap.edges,
          label: targetSnap.sessionNumber
            ? `Session ${targetSnap.sessionNumber}: ${targetSnap.title}`
            : targetSnap.title
        }
      }
    }
    return {
      nodes,
      edges,
      label: 'Current Live Map'
    }
  }, [diffTargetSnapshotId, snapshots, hideSecrets, activeSnapshotId, activeMapId, nodes, edges])

  const { baseNodes, baseEdges, diffStats } = useMemo(() => {
    if (!scopedActiveSnapshot) {
      if (siblingComparison) {
        const cmpNodes = nodes.map((n) => {
          const nd = siblingComparison.nodeDiffByAId.get(n.id)
          if (!nd) return n
          const diffStatus = diffStatusForPovNode(nd.status)
          return {
            ...n,
            data: {
              ...n.data,
              diffStatus,
              ...(compareDimUnchanged && nd.status === 'unchanged'
                ? { isSearchFaded: true }
                : {})
            }
          }
        })
        const cmpEdges = edges.map((e) => {
          const ed = siblingComparison.edgeDiffByAId.get(e.id)
          if (!ed) return e
          const diffStatus = diffStatusForPovEdge(ed.status)
          return {
            ...e,
            data: {
              ...(e.data || {}),
              diffStatus,
              ...(compareDimUnchanged && ed.status === 'unchanged'
                ? { isSearchFaded: true }
                : {})
            }
          }
        })
        return { baseNodes: cmpNodes, baseEdges: cmpEdges, diffStats: null }
      }
      return { baseNodes: nodes, baseEdges: edges, diffStats: null }
    }
    if (showSnapshotDiff) {
      const diff = computeSnapshotDiff(
        scopedActiveSnapshot,
        diffCompareTarget.nodes,
        diffCompareTarget.edges,
        hideSecrets
      )
      return {
        baseNodes: diff.nodes.map((n) => ({
          ...n,
          selected: previewSelection?.nodeId === n.id
        })),
        baseEdges: diff.edges.map((e) => ({
          ...e,
          selected: previewSelection?.edgeId === e.id
        })),
        diffStats: diff.stats
      }
    }
    return {
      baseNodes: scopedActiveSnapshot.nodes.map((n) => ({
        ...n,
        selected: previewSelection?.nodeId === n.id
      })),
      baseEdges: scopedActiveSnapshot.edges.map((e) => ({
        ...e,
        selected: previewSelection?.edgeId === e.id
      })),
      diffStats: null
    }
  }, [scopedActiveSnapshot, showSnapshotDiff, diffCompareTarget, hideSecrets, nodes, edges, previewSelection, siblingComparison, compareDimUnchanged])

  const labelSizeVersion = useSyncExternalStore(
    subscribeEdgeLabelSizes,
    getEdgeLabelSizeVersion
  )

  const {
    finalEdges,
    renderedEdges,
    renderedNodes,
    selectedNode,
    selectedEdge,
    selectedNodes,
    matchedNodeIds
  } = useMemo(
    () =>
      computeVisibleGraph({
        baseNodes,
        baseEdges,
        hideSecrets,
        visibleTypes,
        visibleEdgeTypes,
        visibleMetaVerbs,
        soloMetaVerb,
        connectionPresets,
        degrees,
        degreeMode,
        searchQuery,
        lazyEdgeProxies: !isConnectingWire,
        getLabelSize: getMeasuredEdgeLabelSize,
        selectedLoreBoxId,
        selectedLoreTetherId,
        isSubMap: activeMapStack.length > 0,
        isPlayerEdition,
        accessibleSubMapIds
      }),
    [
      baseNodes,
      baseEdges,
      hideSecrets,
      visibleTypes,
      visibleEdgeTypes,
      visibleMetaVerbs,
      soloMetaVerb,
      connectionPresets,
      degrees,
      degreeMode,
      searchQuery,
      isConnectingWire,
      labelSizeVersion,
      selectedLoreBoxId,
      selectedLoreTetherId,
      activeMapStack.length,
      isPlayerEdition,
      accessibleSubMapIds
    ]
  )

  const selectedDiffEntries = useMemo<FieldDiffEntry[]>(() => {
    if (!scopedActiveSnapshot || !showSnapshotDiff) return []
    if (selectedNode && selectedNode.data.diffStatus === 'modified') {
      const before = scopedActiveSnapshot.nodes.find((n) => n.id === selectedNode.id)
      const after = diffCompareTarget.nodes.find((n) => n.id === selectedNode.id)
      return computeNodeDiffFields(before, after, hideSecrets)
    }
    if (selectedEdge && selectedEdge.data?.diffStatus === 'modified') {
      const before = scopedActiveSnapshot.edges.find((e) => e.id === selectedEdge.id)
      const after = diffCompareTarget.edges.find((e) => e.id === selectedEdge.id)
      return computeEdgeDiffFields(before, after, hideSecrets)
    }
    return []
  }, [scopedActiveSnapshot, showSnapshotDiff, selectedNode, selectedEdge, diffCompareTarget, hideSecrets])

  const applyPinnedFilter = useCallback((nextQuery: string) => {
    setSearchMatchIndex(0)
    setSearchQuery(nextQuery)
  }, [])

  const stepSearchMatch = useCallback(
    (delta: 1 | -1) => {
      if (matchedNodeIds.length === 0) return
      const nextIdx = (searchMatchIndex + delta + matchedNodeIds.length) % matchedNodeIds.length
      setSearchMatchIndex(nextIdx)
      navigateToNode(matchedNodeIds[nextIdx])
    },
    [matchedNodeIds, searchMatchIndex, navigateToNode]
  )

  const quickActions = useMemo<QuickCommandAction[]>(() => {
    const actions: QuickCommandAction[] = []
    if (!isReadOnlyCanvas) {
      actions.push({
        id: 'add-entity',
        label: isPlayerEdition ? 'Create New Theory Pin' : 'Create New Entity at Center',
        category: 'Create',
        onRun: handleAddNodeToolbar
      })
      if (selectedNodes.some((n) => n.type !== 'groupRegion' && !n.data?.isGroup)) {
        actions.push({
          id: 'group-selection',
          label: 'Group Selected Entities',
          shortcut: 'Ctrl+G',
          category: 'Group',
          onRun: () => createGroupFromSelection()
        })
        actions.push({
          id: 'group-lock-selection',
          label: 'Group & Lock Selected Entities',
          category: 'Group',
          onRun: () => createGroupFromSelection({ lock: true })
        })
      }
      if (
        selectedNodes.length === 1 &&
        (selectedNodes[0].type === 'groupRegion' || selectedNodes[0].data?.isGroup)
      ) {
        actions.push({
          id: 'ungroup-selected',
          label: `Ungroup "${selectedNodes[0].data.label}" (Keep Entities)`,
          shortcut: 'Ctrl+Shift+G',
          category: 'Group',
          onRun: () => handleRequestUngroup(selectedNodes[0].id)
        })
      }
      if (
        selectedNodes.length >= 1 &&
        (!isPlayerEdition || selectedNodes.every((n) => Boolean(n.data?.isPlayerCreated)))
      ) {
        const selIds = selectedNodes.map((n) => n.id)
        actions.push(
          {
            id: 'bring-to-front',
            label: 'Bring Selected to Front',
            shortcut: 'Ctrl+]',
            category: 'Arrange',
            onRun: () => reorderNodes(selIds, 'front')
          },
          {
            id: 'bring-forward',
            label: 'Bring Selected Forward',
            shortcut: ']',
            category: 'Arrange',
            onRun: () => reorderNodes(selIds, 'forward')
          },
          {
            id: 'send-backward',
            label: 'Send Selected Backward',
            shortcut: '[',
            category: 'Arrange',
            onRun: () => reorderNodes(selIds, 'backward')
          },
          {
            id: 'send-to-back',
            label: 'Send Selected to Back',
            shortcut: 'Ctrl+[',
            category: 'Arrange',
            onRun: () => reorderNodes(selIds, 'back')
          }
        )
        const selectedEntityCards = selectedNodes.filter(
          (n) => n.type !== 'groupRegion' && !n.data?.isGroup
        )
        if (selectedEntityCards.length >= 2) {
          actions.push({
            id: 'match-selected-widths',
            label: 'Match Selected Card Widths',
            category: 'Arrange',
            onRun: () => matchSelectedEntitySizes(selIds, 'width')
          })
        }
        if (
          selectedEntityCards.some(
            (n) => n.data?.entityWidth !== undefined || n.data?.entityHeight !== undefined
          )
        ) {
          actions.push({
            id: 'reset-card-size',
            label: 'Reset Selected Card Size to Auto',
            category: 'Arrange',
            onRun: () => resetEntitySize(selIds)
          })
        }
      }
      actions.push({
        id: 'toggle-grid-snap',
        label: dragSnapEnabled
          ? `Disable Grid Snap (Currently ${dragSnapSize}px)`
          : `Enable Grid Snap (${dragSnapSize}px)`,
        shortcut: 'G',
        category: 'Arrange',
        onRun: () => toggleDragSnap()
      })
      for (const opt of DRAG_SNAP_OPTIONS) {
        const isCurrent = (dragSnapEnabled ? dragSnapSize : 0) === opt
        actions.push({
          id: `set-drag-snap-${opt}`,
          label: `Set Drag Snap Distance: ${DRAG_SNAP_LABELS[opt].full}${isCurrent ? ' (Active)' : ''}`,
          category: 'Arrange',
          onRun: () => setDragSnapOption(opt)
        })
      }
    }
    actions.push({
      id: 'fit-view',
      label: 'Fit Entire Map in View',
      category: 'Navigation',
      onRun: () => fitView({ padding: 0.16, maxZoom: 1.15, duration: 350 })
    })
    if (activeMapStack.length > 0) {
      actions.push({
        id: 'return-overmap',
        label: 'Return to Campaign Overmap',
        shortcut: 'Alt+←',
        category: 'Navigation',
        onRun: () => navigateMapStackTo(0)
      })
    }
    if (!isReadOnlyCanvas && selectedNodes.length === 1) {
      const selOne = selectedNodes[0]
      actions.push({
        id: 'import-submap-selected',
        label: `Attach / Import Nested Map onto "${selOne.data.label}"…`,
        category: 'Nested Maps',
        onRun: () => void handleRequestImportSubMap(selOne.id)
      })
    }
    actions.push({
      id: 'toggle-minimap',
      label: showMiniMap ? 'Hide MiniMap Radar' : 'Show MiniMap Radar',
      shortcut: 'M',
      category: 'Navigation',
      onRun: () => setShowMiniMap((v) => !v)
    })
    if (!isReadOnlyCanvas && !isPlayerEdition) {
      actions.push({
        id: 'save-bookmark',
        label: 'Save Current Camera View as Bookmark',
        category: 'Navigation',
        onRun: () => {
          const wrapper = document.getElementById('map-export-wrapper')
          const rect = wrapper?.getBoundingClientRect()
          const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
          const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2
          const world = screenToFlowPosition({ x: cx, y: cy })
          const st = useStore.getState()
          st.addCameraBookmark({
            label: `Region ${st.cameraBookmarks.length + 1}`,
            centerX: world.x,
            centerY: world.y,
            zoom: getViewport().zoom,
            playerVisible: true
          })
        }
      })
    }
    if (!isPlayerEdition) {
      actions.push({
        id: 'toggle-player-view',
        label: isPlayerView ? 'Switch to Viewing: DM' : 'Switch to Viewing: Player',
        category: 'Tabletop',
        onRun: togglePlayerView
      })
      actions.push({
        id: 'player-screen',
        label: isPlayerScreenOpen
          ? 'Sync Camera to 2nd-Screen Player Window'
          : 'Open 2nd-Screen Player Window',
        category: 'Tabletop',
        onRun: () => {
          if (isPlayerScreenOpen) handleSyncCameraToPlayers()
          else handleOpenPlayerScreen()
        }
      })
    }
    actions.push(
      {
        id: 'save-campaign',
        label: activeFileName ? `Save Campaign (${activeFileName})` : 'Save Campaign',
        shortcut: 'Ctrl+S',
        category: 'File',
        onRun: () => {
          void handleSave()
        }
      },
      {
        id: 'save-campaign-as',
        label: 'Save Campaign As New .dcmind File…',
        shortcut: 'Ctrl+Shift+S',
        category: 'File',
        onRun: () => {
          void handleSaveAs()
        }
      },
      {
        id: 'import-data-studio',
        label: 'Import Data (Obsidian / .canvas / CSV / Outline)…',
        category: 'File',
        onRun: () => {
          setShowImportModal(true)
        }
      },
      {
        id: 'toggle-auto-save',
        label: autoSaveEnabled
          ? 'Disable Auto-Save (Currently ON)'
          : 'Enable Auto-Save (Currently OFF)',
        category: 'File',
        onRun: handleToggleAutoSave
      }
    )
    actions.push({
      id: 'toggle-atlas-navigator',
      label: showAtlasDrawer ? 'Hide Atlas Navigator Drawer' : 'Open Atlas Navigator Tree',
      shortcut: 'Ctrl+Shift+M',
      category: 'Navigate',
      onRun: () => setShowAtlasDrawer((v) => !v)
    })
    if (!isPlayerEdition && !isPlayerView) {
      actions.push({
        id: 'campaign-health-check',
        label: 'Campaign Health & Spoiler Check…',
        category: 'Audit',
        onRun: () => {
          setHealthScanTick((t) => t + 1)
          setShowHealthModal(true)
        }
      })
    }
    if (!isReadOnlyCanvas && !isPlayerEdition) {
      actions.push({
        id: 'add-portal-node',
        label: 'Add Cross-Map Portal Node at Center…',
        category: 'Create',
        onRun: () => {
          const rect = mapWrapperRef.current?.getBoundingClientRect()
          const pos = rect
            ? screenToFlowPosition({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
              })
            : { x: 180, y: 120 }
          setPortalPickerState({ kind: 'portal-node', position: pos })
        }
      })
    }
    actions.push({
      id: 'share-export',
      label: 'Open Share, Sync & Export Dossiers (.dcmind / .md / Obsidian / .pdf)',
      category: 'Export',
      onRun: () => {
        setShareModalTab(undefined)
        setShowShareModal(true)
      }
    })
    actions.push({
      id: 'toggle-dark',
      label: isDarkMode ? 'Switch to Light Studio UI' : 'Switch to Dark Studio UI',
      category: 'Appearance',
      onRun: toggleDarkMode
    })
    actions.push({
      id: 'cycle-perf-mode',
      label: `Canvas Performance: ${PERF_MODE_LABELS[perfMode]} (Cycle)`,
      category: 'Appearance',
      onRun: () => {
        const order: CanvasPerfMode[] = ['auto', 'low-spec', 'quality']
        const next = order[(order.indexOf(perfMode) + 1) % order.length]
        handleChangePerfMode(next)
      }
    })
    actions.push({
      id: 'load-showcase-lotr',
      label: 'Load Showcase Map: The Lord of the Rings — War of the Ring (37 Sub-Maps)',
      category: 'File',
      onRun: () => setShowLoadDemoConfirm(true)
    })
    actions.push({
      id: 'load-showcase-dune',
      label: "Load Showcase Map: Dune — Chronicles of Muad'Dib (30 Sub-Maps)",
      category: 'File',
      onRun: () => setShowLoadDemoConfirm(true)
    })
    actions.push({
      id: 'check-updates',
      label:
        updateState.phase === 'downloaded' && updateState.availableVersion
          ? `Restart & Install Update (v${updateState.availableVersion})`
          : updateState.phase === 'available' && updateState.availableVersion
            ? `View Available Update (v${updateState.availableVersion})`
            : 'Check for App Updates (GitHub)',
      category: 'Help',
      onRun: () => handleOpenUpdateModal(true)
    })
    actions.push({
      id: 'open-tour',
      label: 'Launch Interactive 5-Step Feature Tour',
      category: 'Help',
      onRun: () => setShowTour(true)
    })
    return actions
  }, [
    isReadOnlyCanvas,
    isPlayerEdition,
    selectedNodes,
    createGroupFromSelection,
    handleRequestUngroup,
    reorderNodes,
    resetEntitySize,
    matchSelectedEntitySizes,
    handleAddNodeToolbar,
    fitView,
    showMiniMap,
    screenToFlowPosition,
    getViewport,
    isPlayerView,
    togglePlayerView,
    isPlayerScreenOpen,
    handleSyncCameraToPlayers,
    handleOpenPlayerScreen,
    activeFileName,
    handleSave,
    handleSaveAs,
    autoSaveEnabled,
    handleToggleAutoSave,
    isDarkMode,
    toggleDarkMode,
    dragSnapEnabled,
    dragSnapSize,
    toggleDragSnap,
    setDragSnapOption,
    perfMode,
    handleChangePerfMode,
    updateState.phase,
    updateState.availableVersion,
    handleOpenUpdateModal
  ])

  const effectiveSnapToGrid = isAltPressed ? !dragSnapEnabled : dragSnapEnabled
  const harmonizedGap = computeHarmonizedBackgroundGap(canvasTheme, dragSnapEnabled, dragSnapSize)

  const bgConfig =
    canvasTheme === 'arcane'
      ? { variant: 'dots' as const, color: '#4f46e5', size: 1.2, gap: harmonizedGap }
      : canvasTheme === 'parchment'
        ? {
            variant: 'lines' as const,
            color: 'rgba(120, 88, 42, 0.14)',
            size: 1,
            gap: harmonizedGap
          }
        : canvasTheme === 'corkboard'
          ? {
              variant: 'dots' as const,
              color: 'rgba(42, 24, 10, 0.25)',
              size: 1,
              gap: harmonizedGap
            }
          : {
              variant: 'dots' as const,
              color: isDarkMode ? '#475569' : '#cbd5e1',
              size: 1.2,
              gap: harmonizedGap
            }

  const miniMapNodeColor = useCallback(
    (n: any) => {
      if (n.type === 'edgeProxy' || n.type === 'loreCallout') return 'transparent'
      if (n.type === 'groupRegion' || n.data?.isGroup) {
        if (!n.data?.hasBackground) return 'transparent'
        const tint = resolveGroupTint(
          n.data?.groupColor as any,
          n.data?.groupCustomColor as string | undefined
        )
        return `rgba(${tint.fillRgbLight}, 0.24)`
      }
      const customBg = normalizeHexColor(n.data?.bgColor as string | undefined)
      if (customBg) return customBg
      const et = n.data?.entityType
      if (et === 'PC') return '#2563eb'
      if (et === 'NPC') return '#059669'
      if (et === 'Location') return '#d97706'
      if (et === 'Item') return '#7c3aed'
      if (et === 'Organization') return '#dc2626'
      if (et === 'Event') return '#475569'
      const ct = customEntityTypes.find((c) => c.label === et)
      return ct?.color || '#6366f1'
    },
    [customEntityTypes]
  )

  const activeLoreTarget =
    selectedNodes.length === 0 && !selectedEdge
      ? selectedLoreBoxId
        ? parseLoreNodeId(selectedLoreBoxId)
        : selectedLoreTetherId
          ? parseLoreTetherId(selectedLoreTetherId)
          : null
      : null
  const isLoreEdgeParent = Boolean(
    activeLoreTarget && isEdgeProxyParentId(activeLoreTarget.parentId)
  )
  const activeLoreParentNode =
    activeLoreTarget && !isLoreEdgeParent
      ? baseNodes.find((n) => n.id === activeLoreTarget.parentId)
      : undefined
  const activeLoreParentEdge =
    activeLoreTarget && isLoreEdgeParent
      ? baseEdges.find((e) => e.id === getEdgeIdFromProxyParentId(activeLoreTarget.parentId))
      : undefined

  const showSidebarInspector =
    !isSnapshotPreview &&
    (!isPlayerEdition
      ? !isPlayerView
      : Boolean(
          (selectedNodes.length >= 2 && selectedNodes.every((n) => n.data?.isPlayerCreated)) ||
            (selectedNodes.length === 1 && selectedNode?.data.isPlayerCreated) ||
            (selectedNodes.length === 0 &&
              !selectedEdge &&
              (activeLoreParentNode?.data?.isPlayerCreated ||
                activeLoreParentEdge?.data?.isPlayerCreated)) ||
            (selectedNodes.length === 0 && selectedEdge && selectedEdge.data?.isPlayerCreated)
        ))

  const isUndoDisabled = isReadOnlyCanvas || past.length === 0
  const isRedoDisabled = isReadOnlyCanvas || future.length === 0
  const hasVisibleBookmarks =
    (!isReadOnlyCanvas && !isPlayerEdition) ||
    cameraBookmarks.some((b) => !hideSecrets || b.playerVisible !== false)
  const hasVisibleTimeline =
    Boolean(activeSnapshotId) ||
    (!isPlayerView && !isPlayerEdition) ||
    snapshots.some((s) => s.playerVisible !== false)
  const showBottomStudioBar = hasVisibleBookmarks || hasVisibleTimeline
  const hasInspectorOpen = showSidebarInspector
    ? selectedNodes.length > 0 ||
      Boolean(selectedEdge) ||
      Boolean(activeLoreParentNode) ||
      Boolean(activeLoreParentEdge)
    : (selectedNodes.length === 1 && Boolean(selectedNode)) ||
      Boolean(activeLoreParentNode) ||
      Boolean(activeLoreParentEdge) ||
      (selectedNodes.length === 0 && Boolean(selectedEdge))

  const fileMenuItemClass =
    'w-full px-3 py-1.5 text-left text-xs font-medium flex items-center justify-between gap-4 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1f2e54] focus-visible:bg-slate-100 dark:focus-visible:bg-[#1f2e54] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <div
      onDragOver={handleWorkspaceDragOver}
      onDrop={(e) => void handleWorkspaceDrop(e)}
      className="w-full h-screen flex flex-col overflow-hidden bg-[var(--dcc-void)]"
    >
      {/* Row 1: Docked Full-Width Single-Row 44px Studio Toolbar */}
      <header
        ref={topToolbarRef}
        role="toolbar"
        aria-label="Studio toolbar"
        {...({ focusgroup: 'toolbar wrap' } as any)}
        className="no-export shrink-0 min-h-11 dcc-chrome-bar border-b px-2.5 py-1 flex items-center gap-1.5 z-30 select-none"
      >
        {/* Campaign Identity & File Actions */}
        <div role="group" aria-label="Campaign and File" className="flex items-center gap-1.5 min-w-0 shrink">
          <div className="shrink-0">
            <AppLogoIcon size={22} />
          </div>

          <input
            type="text"
            value={campaignTitle}
            disabled={isReadOnlyCanvas || isPlayerEdition}
            onChange={(e) => setCampaignTitle(e.target.value)}
            aria-label="Campaign Title"
            placeholder="Campaign Title"
            title={campaignTitle}
            className="px-2 py-1 rounded-md text-[13px] font-bold text-slate-800 dark:text-slate-100 bg-transparent hover:bg-slate-200/60 dark:hover:bg-[#1f2e54]/80 focus:bg-white dark:focus:bg-[#0a1022] min-w-20 w-28 lg:w-36 xl:w-48 2xl:w-56 shrink truncate disabled:hover:bg-transparent"
          />

          {/* File Popover Menu Trigger */}
          <button
            ref={fileMenuTriggerRef}
            id="dcc-file-trigger"
            type="button"
            aria-haspopup="menu"
            aria-expanded={fileMenuOpen}
            {...({ commandfor: 'dcc-file-menu', command: 'toggle-popover' } as any)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                fileMenuKeyboardOpenRef.current = true
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  const pop = fileMenuPopoverRef.current
                  if (pop) {
                    try {
                      if (!pop.matches(':popover-open')) {
                        ;(pop as any).showPopover({ source: fileMenuTriggerRef.current })
                      } else {
                        const first = fileMenuGroupRef.current?.querySelector<HTMLButtonElement>(
                          'button:not(:disabled):not([aria-disabled="true"])'
                        )
                        first?.focus({ preventScroll: true })
                      }
                    } catch {
                      // Ignore
                    }
                  }
                }
              }
            }}
            onClick={(e) => {
              if ('commandForElement' in HTMLButtonElement.prototype) return
              e.preventDefault()
              const pop = fileMenuPopoverRef.current
              if (!pop) return
              try {
                if (pop.matches(':popover-open')) {
                  pop.hidePopover()
                } else {
                  fileMenuKeyboardOpenRef.current = e.detail === 0
                  ;(pop as any).showPopover({ source: fileMenuTriggerRef.current })
                }
              } catch {
                // Ignore
              }
            }}
            title="File Menu (New, Load, Save, Save As, Starter Demo)"
            className={`shrink-0 px-2 py-1 min-h-7 rounded-md text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
              fileMenuOpen
                ? 'bg-sky-600 text-white'
                : 'bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
            }`}
          >
            <span>File</span>
            <ChevronDown size={12} aria-hidden="true" />
          </button>

          {/* File Popover Menu (immediately after trigger for native accessibility) */}
          <div
            ref={fileMenuPopoverRef}
            id="dcc-file-menu"
            {...({ popover: 'auto' } as any)}
            className="dcc-menu-popover no-export w-64 rounded-xl border dcc-surface-panel shadow-2xl p-0"
          >
            <div
              ref={fileMenuGroupRef}
              {...({ focusgroup: 'menu nomemory' } as any)}
              aria-labelledby="dcc-file-trigger"
              className="py-1.5"
            >
              {!isPlayerEdition && (
                <button
                  type="button"
                  aria-disabled={isReadOnlyCanvas}
                  onClick={() => {
                    if (isReadOnlyCanvas) return
                    closeFileMenu()
                    handleNewMap()
                  }}
                  className={`${fileMenuItemClass} ${isReadOnlyCanvas ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  <span className="flex items-center gap-2">
                    <FilePlus2 size={13} className="text-sky-500" aria-hidden="true" />
                    New Blank Map
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  closeFileMenu()
                  handleLoad()
                }}
                className={fileMenuItemClass}
              >
                <span className="flex items-center gap-2">
                  <FolderOpen size={13} className="text-amber-500" aria-hidden="true" />
                  Open / Load Campaign…
                </span>
              </button>
              {recoveryDraftInfo?.exists && !isPlayerEdition && !isReadOnlyCanvas && (
                <button
                  type="button"
                  data-testid="dcc-file-recover-draft"
                  onClick={() => {
                    closeFileMenu()
                    void handleRecoverUnsavedDraft()
                  }}
                  title={
                    recoveryDraftInfo.campaignTitle
                      ? `Recover unsaved draft "${recoveryDraftInfo.campaignTitle}"`
                      : 'Recover last auto-saved unsaved draft'
                  }
                  className={fileMenuItemClass}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <RotateCcw size={13} className="text-amber-500 shrink-0" aria-hidden="true" />
                    <span className="truncate">Recover Unsaved Draft…</span>
                  </span>
                </button>
              )}
              {!isPlayerEdition && !isReadOnlyCanvas && (
                <button
                  type="button"
                  data-testid="dcc-file-import-data"
                  onClick={() => {
                    closeFileMenu()
                    setShowImportModal(true)
                  }}
                  className={fileMenuItemClass}
                >
                  <span className="flex items-center gap-2">
                    <Upload size={13} className="text-sky-500" aria-hidden="true" />
                    Import Data (Obsidian / .canvas / CSV)…
                  </span>
                </button>
              )}
              <hr className="my-1 border-slate-200/80 dark:border-slate-700/70" />
              <button
                type="button"
                onClick={() => {
                  closeFileMenu()
                  void handleSave()
                }}
                className={fileMenuItemClass}
              >
                <span className="flex items-center gap-2">
                  <Save size={13} className="text-emerald-500" aria-hidden="true" />
                  Save Campaign
                </span>
                <span className="text-[10px] text-slate-400" aria-hidden="true">
                  Ctrl+S
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  closeFileMenu()
                  void handleSaveAs()
                }}
                className={fileMenuItemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <SaveAll size={13} className="text-slate-400 shrink-0" aria-hidden="true" />
                  Save Campaign As…
                </span>
                <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0" aria-hidden="true">
                  Ctrl+Shift+S
                </span>
              </button>
              <hr className="my-1 border-slate-200/80 dark:border-slate-700/70" />
              <button
                type="button"
                onClick={() => {
                  closeFileMenu()
                  setShareModalTab(undefined)
                  setShowShareModal(true)
                }}
                className={fileMenuItemClass}
              >
                <span className="flex items-center gap-2">
                  <Share2 size={13} className="text-indigo-400" aria-hidden="true" />
                  Share, Handouts &amp; Export…
                </span>
              </button>
              {!isPlayerEdition && !isPlayerView && (
                <button
                  type="button"
                  data-testid="dcc-file-health-check"
                  onClick={() => {
                    closeFileMenu()
                    setHealthScanTick((t) => t + 1)
                    setShowHealthModal(true)
                  }}
                  className={fileMenuItemClass}
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert size={13} className="text-amber-500" aria-hidden="true" />
                    Campaign Health &amp; Spoiler Check…
                  </span>
                </button>
              )}
              {!isPlayerEdition && !isPlayerView && (
                <button
                  type="button"
                  data-testid="dcc-file-load-showcase"
                  onClick={() => {
                    closeFileMenu()
                    setShowLoadDemoConfirm(true)
                  }}
                  className={fileMenuItemClass}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles size={13} className="text-amber-400" aria-hidden="true" />
                    Load Showcase Map…
                  </span>
                </button>
              )}
              <button
                type="button"
                data-testid="dcc-file-check-updates"
                onClick={() => {
                  closeFileMenu()
                  handleOpenUpdateModal(true)
                }}
                className={fileMenuItemClass}
              >
                <span className="flex items-center gap-2">
                  <RefreshCw size={13} className="text-emerald-500" aria-hidden="true" />
                  Check for Updates…
                </span>
                {updateState.availableVersion &&
                  (updateState.phase === 'available' ||
                    updateState.phase === 'downloading' ||
                    updateState.phase === 'downloaded') && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                      {updateState.phase === 'downloaded'
                        ? 'Ready'
                        : `v${updateState.availableVersion}`}
                    </span>
                  )}
              </button>
              <hr className="my-1 border-slate-200/80 dark:border-slate-700/70" />
              <div className="px-3 py-1.5" data-testid="dcc-perf-mode-section">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    <Gauge size={12} className="text-sky-500" aria-hidden="true" />
                    Canvas Performance
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">60fps target</span>
                </div>
                <div
                  role="group"
                  aria-label="Canvas Performance Mode"
                  className="grid grid-cols-3 rounded-md border border-slate-300/80 dark:border-slate-700 overflow-hidden text-[10px] font-semibold"
                >
                  {(
                    [
                      {
                        id: 'auto',
                        short: 'Auto',
                        title: 'Auto (60fps Balanced): smooth motion fast-path while panning/zooming, full crisp shadows at rest'
                      },
                      {
                        id: 'low-spec',
                        short: 'Low-Spec',
                        title: 'Low-Spec (Max FPS): disables heavy card shadows, animations, and modal blur for weak GPUs'
                      },
                      {
                        id: 'quality',
                        short: 'Quality',
                        title: 'High Quality: keeps full shadows even during active pan & zoom'
                      }
                    ] as Array<{ id: CanvasPerfMode; short: string; title: string }>
                  ).map((opt) => {
                    const active = perfMode === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        title={opt.title}
                        onClick={() => handleChangePerfMode(opt.id)}
                        className={`px-1.5 py-1 text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white'
                            : 'bg-white dark:bg-[#172342] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1f2e54]'
                        }`}
                      >
                        {opt.short}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 1-Click Save Button with Dirty Dot */}
          <button
            type="button"
            onClick={() => void handleSave()}
            title={
              activeFileName
                ? `Save to ${activeFileName} (Ctrl+S)${lastSavedAt ? ` · Last saved ${lastSavedAt}` : ''}`
                : isDirty
                  ? 'Unsaved changes · Click or press Ctrl+S to pick a .dcmind file'
                  : 'Save Campaign to .dcmind File (Ctrl+S)'
            }
            className={`shrink-0 px-2 py-1 min-h-7 rounded-md text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
              isDirty && (!autoSaveEnabled || !activeFilePath) && !isSaving
                ? 'bg-amber-500/18 hover:bg-amber-500/28 text-amber-800 dark:text-amber-200 border border-amber-500/45'
                : 'bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
            }`}
          >
            <Save size={13} aria-hidden="true" />
            <span className="hidden xl:inline">{isSaving ? 'Saving…' : 'Save'}</span>
            {isDirty && (
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"
              />
            )}
          </button>

          {/* Persistent Auto-Save Toggle */}
          <button
            type="button"
            aria-pressed={autoSaveEnabled}
            aria-label="Auto-Save"
            onClick={handleToggleAutoSave}
            title={
              autoSaveEnabled
                ? activeFileName
                  ? `Auto-Save ON · ${activeFileName}${lastSavedAt ? ` (saved ${lastSavedAt})` : ''} · Click to disable`
                  : 'Auto-Save ON · Save once (Ctrl+S) to link a .dcmind file · Local crash backup active'
                : 'Auto-Save OFF · Click to enable automatic saving'
            }
            className="dcc-autosave-toggle shrink-0 px-2 py-0.5 min-h-7 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="hidden 2xl:inline">Auto-Save</span>
            <span className="2xl:hidden">Auto</span>
            <span aria-hidden="true" className="dcc-autosave-track">
              <span className="dcc-autosave-thumb" />
            </span>
          </button>

          {saveStatus && (saveStatus === 'Save failed' || saveStatus === 'Invalid file format') && (
            <span className="text-[11px] font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
              {saveStatus}
            </span>
          )}

          <span role="status" aria-live="polite" className="sr-only">
            {politeSaveAnnouncement}
          </span>
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="w-px h-5 bg-slate-300/80 dark:bg-slate-700/70 mx-0.5 shrink-0"
        />

        {/* Tabletop Mode & Live Player Screen */}
        <div role="group" aria-label="Tabletop view and player screen" className="flex items-center gap-1.5 shrink-0">
          {isPlayerEdition ? (
            <span
              title="Spoiler-Free Player Conspiracy Edition — Add Party Notes & Theory Pins"
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-7 rounded-md bg-emerald-600/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border border-emerald-500/40 text-xs font-bold select-none"
            >
              <Compass size={13} aria-hidden="true" />
              Player Edition
            </span>
          ) : (
            <>
              {/* Atlas Navigator Toggle */}
              <button
                type="button"
                aria-pressed={showAtlasDrawer}
                onClick={() => setShowAtlasDrawer((v) => !v)}
                title="Toggle Atlas Navigator tree (Ctrl+Shift+M)"
                className={`px-2 py-1 min-h-7 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  showAtlasDrawer
                    ? 'bg-sky-600 text-white hover:bg-sky-700'
                    : 'bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
                }`}
              >
                <MapIcon size={13} aria-hidden="true" />
                <span className="hidden lg:inline">Atlas</span>
                {accessibleSubMapIds.size > 0 && (
                  <span
                    className={`px-1 rounded-full text-[9.5px] font-bold tabular-nums ${
                      showAtlasDrawer
                        ? 'bg-white/20 text-white'
                        : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {accessibleSubMapIds.size}
                  </span>
                )}
              </button>

              {/* Segmented DM | Player Perspective Toggle */}
              <div
                role="group"
                aria-label="Viewing perspective"
                className="inline-flex items-center rounded-md p-0.5 bg-slate-200/80 dark:bg-[#0a1022] border border-slate-300/70 dark:border-slate-700/80"
              >
                <button
                  type="button"
                  aria-pressed={!isPlayerView}
                  onClick={() => {
                    if (isPlayerView) togglePlayerView()
                  }}
                  title="Viewing: DM (Full Master Campaign with Secrets)"
                  className={`px-2 py-0.5 min-h-6 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                    !isPlayerView
                      ? 'bg-white dark:bg-[#1f2e54] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  DM
                </button>
                <button
                  type="button"
                  aria-pressed={isPlayerView}
                  onClick={() => {
                    if (!isPlayerView) togglePlayerView()
                  }}
                  title="Viewing: Player (Spoiler-Free Table Preview)"
                  className={`px-2 py-0.5 min-h-6 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                    isPlayerView
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Player
                </button>
              </div>

              {/* 2nd-Screen Player Window Pill */}
              {!isPlayerScreenOpen ? (
                <button
                  type="button"
                  onClick={handleOpenPlayerScreen}
                  title="Open 2nd-Screen Player Window for TV / Projector / VTT"
                  className="px-2 py-1 min-h-7 rounded-md bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MonitorPlay size={13} className="text-emerald-500" aria-hidden="true" />
                  <span className="hidden lg:inline">Player TV</span>
                </button>
              ) : (
                <div className="inline-flex items-center rounded-md border border-emerald-500/50 bg-emerald-50/80 dark:bg-emerald-950/45 overflow-hidden text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setIsPlayerSyncPaused((p) => !p)}
                    title={
                      isPlayerSyncPaused
                        ? 'Resume live sync to Player Screen'
                        : 'Pause live sync while rearranging nodes'
                    }
                    className={`px-2 py-1 min-h-7 flex items-center gap-1 transition-colors cursor-pointer ${
                      isPlayerSyncPaused
                        ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200 hover:bg-amber-500/30'
                        : 'text-emerald-800 dark:text-emerald-200 hover:bg-emerald-500/15'
                    }`}
                  >
                    {isPlayerSyncPaused ? (
                      <>
                        <Play size={12} aria-hidden="true" />
                        <span>Paused</span>
                      </>
                    ) : (
                      <>
                        <Pause size={12} aria-hidden="true" />
                        <span>Live</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleSyncCameraToPlayers}
                    title="Pan & zoom Player Screen camera to match your current view"
                    className="px-2 py-1 min-h-7 border-l border-emerald-500/30 text-slate-700 dark:text-slate-200 hover:bg-emerald-500/15 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <LocateFixed size={12} aria-hidden="true" />
                    <span className="hidden xl:inline">Sync</span>
                  </button>
                  {mysterySpotlightNodeId && (
                    <button
                      type="button"
                      onClick={() => handleSpotlightNode(mysterySpotlightNodeId)}
                      title="Reveal full public name & lore for the currently teased Mystery Portrait"
                      className="px-2 py-1 min-h-7 border-l border-emerald-500/30 bg-purple-600 text-white hover:bg-purple-700 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye size={12} aria-hidden="true" />
                      <span>Reveal</span>
                    </button>
                  )}
                  {hasActiveSpotlight && (
                    <button
                      type="button"
                      onClick={handleClearSpotlight}
                      title="Clear active Spotlight on Player Screen"
                      className="px-2 py-1 min-h-7 border-l border-emerald-500/30 bg-amber-500/25 text-amber-900 dark:text-amber-200 hover:bg-amber-500/35 flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Sparkles size={12} aria-hidden="true" />
                      <span className="hidden xl:inline">Clear</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Close Player Screen window"
                    title="Close 2nd-Screen Player Window"
                    onClick={handleClosePlayerScreen}
                    className="px-1.5 py-1 min-h-7 border-l border-emerald-500/30 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <span
          role="separator"
          aria-orientation="vertical"
          className="w-px h-5 bg-slate-300/80 dark:bg-slate-700/70 mx-0.5 shrink-0"
        />

        {/* History & Unified Search */}
        <div role="group" aria-label="History and search" className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-disabled={isUndoDisabled}
            onClick={() => {
              if (!isUndoDisabled) undo()
            }}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className={`p-1.5 min-w-7 min-h-7 bg-slate-200/70 dark:bg-[#172342] rounded-md transition-colors ${
              isUndoDisabled
                ? 'opacity-40 cursor-not-allowed'
                : 'hover:bg-slate-200 dark:hover:bg-[#1f2e54] cursor-pointer'
            }`}
          >
            <Undo size={14} className="text-slate-700 dark:text-slate-200" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-disabled={isRedoDisabled}
            onClick={() => {
              if (!isRedoDisabled) redo()
            }}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            className={`p-1.5 min-w-7 min-h-7 bg-slate-200/70 dark:bg-[#172342] rounded-md transition-colors ${
              isRedoDisabled
                ? 'opacity-40 cursor-not-allowed'
                : 'hover:bg-slate-200 dark:hover:bg-[#1f2e54] cursor-pointer'
            }`}
          >
            <Redo size={14} className="text-slate-700 dark:text-slate-200" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setShowCommandPalette(true)}
            title="Open Search, #Tags & Studio Command Palette (Ctrl+K / Ctrl+F)"
            className={`ml-0.5 px-2.5 py-1 min-h-7 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              searchQuery
                ? 'bg-sky-600 text-white hover:bg-sky-700'
                : 'bg-slate-200/70 dark:bg-[#172342] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1f2e54]'
            }`}
          >
            <Search size={13} aria-hidden="true" />
            <span className="truncate max-w-28">
              {searchQuery ? `Filter: ${searchQuery}` : 'Search'}
            </span>
            <kbd
              className={`text-[10px] font-bold px-1 py-0.2 rounded ${
                searchQuery
                  ? 'bg-sky-700/80 text-sky-100'
                  : 'bg-white/90 dark:bg-[#0a1022] text-slate-500 dark:text-slate-400 border border-slate-300/70 dark:border-slate-700'
              }`}
            >
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right Cluster: Canvas Theme, Snap, MiniMap, UI Scheme, Share, Tour, Help */}
        <div
          role="group"
          aria-label="Canvas settings and sharing"
          className="ms-auto flex items-center gap-1.5 shrink-0"
        >
          <div className="relative flex items-center">
            <Palette
              size={13}
              aria-hidden="true"
              className="absolute left-2 text-slate-500 dark:text-slate-400 pointer-events-none"
            />
            <select
              aria-label="Canvas Theme"
              value={canvasTheme}
              onChange={(e) => setCanvasTheme(e.target.value as CanvasTheme)}
              className="pl-6 pr-2 py-1 min-h-7 rounded-md bg-slate-200/70 dark:bg-[#172342] text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-[#1f2e54] cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            >
              {(Object.keys(THEME_LABELS) as CanvasTheme[]).map((k) => (
                <option key={k} value={k}>
                  {THEME_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          {!isReadOnlyCanvas && (
            <div className="inline-flex items-center rounded-md overflow-hidden border border-slate-300/70 dark:border-slate-700/80 bg-slate-200/70 dark:bg-[#172342]">
              <button
                type="button"
                aria-pressed={dragSnapEnabled}
                aria-label="Toggle Grid Snap"
                onClick={() => toggleDragSnap()}
                title={
                  dragSnapEnabled
                    ? `Grid Snap ON (${dragSnapSize}px) · Click or press G for Free drag · Hold Alt while dragging to bypass`
                    : `Grid Snap OFF (Free 1px) · Click or press G to restore ${dragSnapSize}px snap · Hold Alt while dragging to snap`
                }
                className={`p-1.5 min-w-7 min-h-7 flex items-center justify-center transition-colors cursor-pointer ${
                  dragSnapEnabled
                    ? 'bg-sky-600 text-white hover:bg-sky-700'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1f2e54]'
                }`}
              >
                <Grid3x3 size={14} aria-hidden="true" />
              </button>
              <select
                aria-label="Drag Snap Distance"
                value={dragSnapEnabled ? dragSnapSize : 0}
                onChange={(e) => setDragSnapOption(Number(e.target.value) as DragSnapOption)}
                title="Drag jump & snap distance (Hold Alt while dragging to temporarily invert)"
                className="px-1.5 py-1 min-h-7 border-l border-slate-300/70 dark:border-slate-700/80 bg-transparent hover:bg-slate-200/80 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
              >
                {DRAG_SNAP_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {DRAG_SNAP_LABELS[opt].short}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            aria-pressed={showMiniMap}
            onClick={() => setShowMiniMap((v) => !v)}
            className={`p-1.5 min-w-7 min-h-7 rounded-md transition-colors cursor-pointer ${
              showMiniMap
                ? 'bg-sky-600 text-white hover:bg-sky-700'
                : 'bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
            }`}
            title="Toggle MiniMap Radar (M)"
            aria-label="Toggle MiniMap Radar"
          >
            <MapIcon size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            className="p-1.5 min-w-7 min-h-7 bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] rounded-md text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            title="Toggle Light / Dark Studio UI"
            aria-label="Toggle Light or Dark Studio UI"
          >
            {isDarkMode ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
          </button>

          <span
            role="separator"
            aria-orientation="vertical"
            className="w-px h-5 bg-slate-300/80 dark:bg-slate-700/70 mx-0.5 shrink-0"
          />

          <button
            type="button"
            onClick={() => {
              setShareModalTab(undefined)
              setShowShareModal(true)
            }}
            title="Export Player .dcmind, Merge Party Notes, Export Dossiers (.md / Obsidian / .pdf) or Map PNG"
            className="px-2.5 py-1 min-h-7 bg-sky-600 hover:bg-sky-700 rounded-md text-xs font-semibold transition-colors text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Share2 size={13} aria-hidden="true" />
            <span>Share</span>
          </button>

          <button
            ref={tourTriggerRef}
            type="button"
            onClick={() => setShowTour((v) => !v)}
            title="Interactive 5-Step Studio Feature Tour"
            aria-expanded={showTour}
            className={`px-2 py-1 min-h-7 rounded-md text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
              showTour
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-indigo-500/12 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 hover:bg-indigo-500/20 dark:hover:bg-indigo-500/30'
            }`}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span className="hidden xl:inline">Tour</span>
          </button>

          {updateState.availableVersion &&
            (updateState.phase === 'downloading' ||
              updateState.phase === 'downloaded' ||
              (updateState.phase === 'available' &&
                skippedUpdateVersion !== updateState.availableVersion)) && (
              <button
                type="button"
                data-testid="dcc-toolbar-update-pill"
                onClick={() => handleOpenUpdateModal(false)}
                title={
                  updateState.phase === 'downloaded'
                    ? `Update v${updateState.availableVersion} ready — click to review and restart`
                    : updateState.phase === 'downloading'
                      ? `Downloading v${updateState.availableVersion} (${Math.round(updateState.progress?.percent ?? 0)}%)`
                      : `Update v${updateState.availableVersion} available on GitHub`
                }
                className="px-2 py-1 min-h-7 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                {updateState.phase === 'downloaded' ? (
                  <>
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>Restart</span>
                  </>
                ) : updateState.phase === 'downloading' ? (
                  <>
                    <Download size={12} aria-hidden="true" />
                    <span>{Math.round(updateState.progress?.percent ?? 0)}%</span>
                  </>
                ) : (
                  <>
                    <Download size={12} aria-hidden="true" />
                    <span>v{updateState.availableVersion}</span>
                  </>
                )}
              </button>
            )}

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            title="Shortcuts & Tips (?)"
            aria-label="Shortcuts and Help"
            className="p-1.5 min-w-7 min-h-7 bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] rounded-md text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <HelpCircle size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Optional Stacked Sub-Map Breadcrumb Bar (34px, shown only when drilled into a nested map) */}
      <MapBreadcrumbBar
        campaignTitle={campaignTitle}
        activeMapStack={activeMapStack}
        activeSubMap={activeSubMap}
        canEdit={!isReadOnlyCanvas && !isPlayerEdition}
        isPlayerScreenOpen={isPlayerScreenOpen}
        isMaskedByHiddenOwner={isActiveSubMapMaskedByHiddenOwner}
        siblingSubMaps={activeSiblingSubMaps}
        canCompareMaps={allComparableSubMaps.length > 0}
        incomingPortals={incomingPortals}
        onJumpToIncomingPortal={(ref: IncomingPortalRef) => {
          navigateToMapPath(ref.sourceMapPath)
          requestAnimationFrame(() => {
            if (ref.sourceKind === 'edge-chip') {
              useStore.getState().setEdges(
                useStore.getState().edges.map((e) => ({ ...e, selected: e.id === ref.sourceId }))
              )
              useStore.getState().setNodes(
                useStore.getState().nodes.map((n) => ({ ...n, selected: false }))
              )
            } else {
              navigateToNode(ref.sourceId)
            }
          })
        }}
        isAtlasOpen={showAtlasDrawer}
        isComparingSiblings={Boolean(compareSiblingMapId)}
        portalReturnTarget={
          portalReturnStack.length > 0
            ? { label: portalReturnStack[portalReturnStack.length - 1].label }
            : null
        }
        onToggleAtlas={() => setShowAtlasDrawer((v) => !v)}
        onToggleCompareSiblings={() => {
          if (compareSiblingMapId) {
            setCompareSiblingMapId(null)
          } else {
            const firstSibling = activeSiblingSubMaps.find((s) => s.id !== activeMapId)
            const fallbackOther = allComparableSubMaps[0]
            if (firstSibling) setCompareSiblingMapId(firstSibling.id)
            else if (fallbackOther) setCompareSiblingMapId(fallbackOther.id)
          }
        }}
        onReturnFromPortal={() => {
          if (returnFromPortal()) {
            setPoliteSaveAnnouncement('Returned through cross-map portal')
          }
        }}
        onNavigateDepth={navigateMapStackTo}
        onSwitchSiblingSubMap={(smId) => switchSiblingSubMap(smId)}
        onCreateSiblingSubMap={() => {
          createSiblingSubMap({ playerVisible: false })
        }}
        onRenameSubMap={(nextTitle) => {
          if (!activeSubMap) return
          updateSubMapMeta(activeSubMap.id, { title: nextTitle }, true)
          setPoliteSaveAnnouncement(`Renamed nested map to ${nextTitle}`)
        }}
        onSetLensTag={(lensTag, lensColor) => {
          if (!activeSubMap) return
          updateSubMapMeta(activeSubMap.id, { lensTag, lensColor }, true)
          setPoliteSaveAnnouncement(
            lensTag ? `Set lens tag: ${lensTag}` : 'Cleared lens tag'
          )
        }}
        onSetNarratorSubtitle={(narratorSubtitle) => {
          if (!activeSubMap) return
          updateSubMapMeta(activeSubMap.id, { narratorSubtitle }, true)
          setPoliteSaveAnnouncement(
            narratorSubtitle ? `Updated narrator subtitle` : 'Cleared narrator subtitle'
          )
        }}
        onToggleVisibility={() => {
          if (!activeSubMap) return
          updateSubMapMeta(activeSubMap.id, { playerVisible: !activeSubMap.playerVisible })
        }}
        onImportUpdate={() => {
          const curFrame = activeMapStack[activeMapStack.length - 1]
          if (!curFrame) return
          void handleRequestImportSubMap(curFrame.ownerNodeId, curFrame.subMapId)
        }}
        onExportSubMap={() => void handleRequestExportSubMap('', true)}
        onExportSubMapById={(smId) => void handleRequestExportSubMap('', false, smId)}
        onSyncMapToPlayerScreen={() => handleSyncSubMapToPlayerWindow()}
        onJumpToFrameOwner={(depth, ownerNodeId) => {
          skipNextMapSwitchFitRef.current = true
          navigateMapStackTo(Math.max(0, depth - 1))
          requestAnimationFrame(() => navigateToNode(ownerNodeId))
        }}
        onFitView={() => fitView({ padding: 0.16, maxZoom: 1.15, duration: 300 })}
        onDuplicateActiveSubMap={() => {
          if (!activeSubMap || activeMapStack.length === 0) return
          const tf = activeMapStack[activeMapStack.length - 1]
          setDuplicateModalState({ ownerNodeId: tf.ownerNodeId, sourceSubMapId: activeSubMap.id })
        }}
        onDetachActiveSubMap={() => {
          if (!activeSubMap || activeMapStack.length === 0) return
          const tf = activeMapStack[activeMapStack.length - 1]
          setPendingDetachSubMap({
            ownerNodeId: tf.ownerNodeId,
            subMapId: activeSubMap.id,
            title: activeSubMap.title?.trim() || `${tf.ownerLabel}'s Map`,
            ownerLabel: tf.ownerLabel
          })
        }}
        onCopyBreadcrumbPath={(pathText) =>
          setPoliteSaveAnnouncement(`Copied path: ${pathText}`)
        }
      />

      {/* Optional Slim Rashomon Compare Ribbon */}
      {siblingComparison && activeSubMap && (
        <div
          role="region"
          aria-label="Compare sibling POVs"
          data-testid="rashomon-compare-ribbon"
          className="no-export shrink-0 px-3 py-1.5 border-b border-violet-300/70 dark:border-violet-700/70 bg-violet-50/95 dark:bg-[#191638] flex flex-wrap items-center justify-between gap-2 text-xs z-20"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 font-bold text-violet-900 dark:text-violet-200">
              <GitCompareArrows size={13} aria-hidden="true" />
              <span>Comparing:</span>
            </span>
            <span className="font-bold text-sky-800 dark:text-sky-200 truncate max-w-44">
              {siblingComparison.mapATitle}
            </span>
            <span className="text-slate-500 dark:text-slate-400">vs.</span>
            <select
              aria-label="Choose POV map to compare against"
              value={compareSiblingMapId || ''}
              onChange={(e) => setCompareSiblingMapId(e.target.value || null)}
              className="dcc-surface-input border rounded-md px-2 py-0.5 text-[11px] font-semibold max-w-72"
            >
              {allComparableSubMaps.some((s) => s.isSibling) && (
                <optgroup label="Sibling Maps (Same Owner)">
                  {allComparableSubMaps
                    .filter((s) => s.isSibling)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                        {s.lensTag ? ` [${s.lensTag}]` : ''}
                      </option>
                    ))}
                </optgroup>
              )}
              {allComparableSubMaps.some((s) => !s.isSibling) && (
                <optgroup label="All Other Sub-Maps">
                  {allComparableSubMaps
                    .filter((s) => !s.isSibling)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.ownerLabel} · {s.title}
                        {s.lensTag ? ` [${s.lensTag}]` : ''}
                      </option>
                    ))}
                </optgroup>
              )}
            </select>
            <div className="flex items-center gap-1 text-[10px] font-bold">
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-200">
                {siblingComparison.stats.divergedNodes} Diverged
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-800 dark:text-emerald-200">
                +{siblingComparison.stats.onlyInANodes} Only A
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-800 dark:text-rose-200">
                +{siblingComparison.stats.onlyInBNodes} Only B
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const prevA = activeSubMap.id
                const nextA = compareSiblingMapId
                if (!nextA) return
                navigateCompareTarget(nextA, prevA)
              }}
              className="px-2 py-0.5 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowRightLeft size={11} aria-hidden="true" /> Swap A ↔ B
            </button>
            <button
              type="button"
              aria-pressed={compareDimUnchanged}
              onClick={() => setCompareDimUnchanged((v) => !v)}
              className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold cursor-pointer ${
                compareDimUnchanged
                  ? 'bg-slate-800 text-white border-slate-700'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
              }`}
            >
              Dim Unchanged
            </button>
            <button
              type="button"
              onClick={() => setCompareSiblingMapId(null)}
              className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Row 2: Main Workspace (Optional Left Atlas Rail + Infinite Canvas + Timeline Tray + Right Inspector Rail) */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <AtlasNavigatorDrawer
          open={showAtlasDrawer}
          onClose={() => setShowAtlasDrawer(false)}
          graphs={materializedCampaignGraphs}
          campaignTitle={campaignTitle}
          activeMapId={activeMapId}
          hideSecrets={hideSecrets}
          canEdit={!isReadOnlyCanvas && !isPlayerEdition}
          isPlayerScreenOpen={isPlayerScreenOpen}
          onNavigateMapPath={(path) => {
            navigateToMapPath(path)
          }}
          onJumpToOwner={(parentMapPath, ownerNodeId) => {
            skipNextMapSwitchFitRef.current = true
            navigateToMapPath(parentMapPath)
            requestAnimationFrame(() => navigateToNode(ownerNodeId))
          }}
          onCompareWithActive={(targetSubMapId) => {
            if (activeMapId && targetSubMapId !== activeMapId) {
              setCompareSiblingMapId(targetSubMapId)
            }
          }}
          onDuplicateSubMap={(ownerId, smId) =>
            setDuplicateModalState({ ownerNodeId: ownerId, sourceSubMapId: smId })
          }
          onToggleSubMapVisibility={(smId, nextVis) =>
            updateSubMapMeta(smId, { playerVisible: nextVis })
          }
          onRenameSubMap={(smId, nextTitle) => {
            updateSubMapMeta(smId, { title: nextTitle }, true)
            setPoliteSaveAnnouncement(`Renamed nested map to ${nextTitle}`)
          }}
          onSetLensTag={(smId, lensTag, lensColor) => {
            updateSubMapMeta(smId, { lensTag, lensColor }, true)
            setPoliteSaveAnnouncement(lensTag ? `Set lens tag: ${lensTag}` : 'Cleared lens tag')
          }}
          onBatchSetVisibility={(smIds, nextVis) => {
            batchSetSubMapsVisibility(smIds, nextVis)
            setPoliteSaveAnnouncement(
              nextVis
                ? `Made ${smIds.length} maps player-visible`
                : `Made ${smIds.length} maps private`
            )
          }}
          onCreateBlankSubMapForOwner={(ownerId) => {
            const createdId = createBlankSubMap(ownerId, { playerVisible: false, autoEnter: true })
            if (createdId) setPoliteSaveAnnouncement('Created blank nested map')
          }}
          onImportSubMapForOwner={(ownerId) => void handleRequestImportSubMap(ownerId)}
          onExportSubMapById={(smId) => void handleRequestExportSubMap('', false, smId)}
          onDetachSubMap={(ownerNodeId, subMapId, title, ownerLabel) =>
            setPendingDetachSubMap({ ownerNodeId, subMapId, title, ownerLabel })
          }
          onCreatePortalToSubMap={(sm) => {
            const rect = mapWrapperRef.current?.getBoundingClientRect()
            const rawCenter = rect
              ? screenToFlowPosition({
                  x: rect.left + rect.width / 2,
                  y: rect.top + rect.height / 2
                })
              : { x: 200, y: 200 }
            const curNodes = useStore.getState().nodes
            const hasCollision = curNodes.some(
              (n) =>
                Math.abs(n.position.x - rawCenter.x) < 28 &&
                Math.abs(n.position.y - rawCenter.y) < 28
            )
            const pos = {
              x: Math.round(rawCenter.x + (hasCollision ? 36 : 0)),
              y: Math.round(rawCenter.y + (hasCollision ? 36 : 0))
            }
            addPortalNode(pos, sm.subMapId, sm.title, undefined, undefined, !sm.playerVisible)
            setPoliteSaveAnnouncement(`Dropped portal to "${sm.title}" on canvas`)
          }}
          onSyncSubMapToPlayerScreen={(mapPath) => handleSyncSubMapToPlayerWindow(mapPath)}
          onFitView={() => fitView({ padding: 0.14, maxZoom: 1.15, duration: 350 })}
          onOpenHealthCheck={() => {
            setHealthScanTick((t) => t + 1)
            setShowHealthModal(true)
          }}
          onCopyMapPath={(pathText) => setPoliteSaveAnnouncement(`Copied path: ${pathText}`)}
          onCompareSibling={(_ownerId, mapAId, mapBId, mapPathA) => {
            navigateToMapPath(mapPathA)
            setCompareSiblingMapId(mapBId === mapAId ? null : mapBId)
          }}
        />
        <div className="flex-1 min-w-0 h-full flex flex-col relative overflow-hidden">
          <div
            ref={mapWrapperRef}
            id="map-export-wrapper"
            onPointerDownCapture={(e) => {
              if (e.button === 0) {
                marqueePointerDownClientRef.current = { x: e.clientX, y: e.clientY }
              }
            }}
            className={`flex-1 min-h-0 relative canvas-theme-${canvasTheme}`}
          >
        {/* Slim Overmap Return Pill when warped back to root Overmap via Cross-Map Portal */}
        {activeMapStack.length === 0 && portalReturnStack.length > 0 && (
          <div className="no-export absolute top-3 left-1/2 -translate-x-1/2 z-[130]">
            <button
              type="button"
              onClick={() => {
                if (returnFromPortal()) {
                  setPoliteSaveAnnouncement('Returned through cross-map portal')
                }
              }}
              className="px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CornerUpLeft size={13} aria-hidden="true" />
              <span>
                Return to {portalReturnStack[portalReturnStack.length - 1].label}
              </span>
            </button>
          </div>
        )}
        {pendingMetaLinkTarget && (
          <div
            role="status"
            aria-live="polite"
            className="no-export absolute top-3 left-1/2 -translate-x-1/2 z-[140] px-3 py-1.5 rounded-2xl border border-sky-400/70 bg-slate-900/94 text-slate-100 shadow-xl backdrop-blur-sm flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium max-w-[92vw]"
          >
            <span className="truncate">
              Linking into <strong className="text-sky-300">«{pendingMetaLinkTarget.label}»</strong>{' '}
              — pick source card, group, or edge:
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {getAllMetaLinkVerbs(customMetaVerbs).map((spec) => {
                const active = pendingMetaVerb === spec.verb
                return (
                  <button
                    key={spec.verb}
                    type="button"
                    onClick={() => setPendingMetaVerb(active ? null : spec.verb)}
                    className={`px-1.5 py-0.5 rounded-full border text-[10px] font-bold cursor-pointer transition-all ${
                      active ? 'text-white' : 'bg-slate-800 text-slate-200 border-slate-600 hover:border-slate-400'
                    }`}
                    style={
                      active
                        ? { backgroundColor: spec.color, borderColor: spec.color }
                        : undefined
                    }
                  >
                    {spec.shortSymbol} {spec.label}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setPendingMetaLinkTarget(null)
                setPendingMetaVerb(null)
              }}
              className="shrink-0 px-2 py-0.5 rounded-full bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
        {isSubMapAbsentInSnapshot && activeSnapshot && (
          <div
            data-testid="submap-absent-snapshot-banner"
            className="no-export absolute inset-0 z-20 flex items-center justify-center pointer-events-none p-4"
          >
            <div className="pointer-events-auto max-w-md rounded-2xl border border-amber-400/70 bg-amber-950/95 text-amber-50 shadow-2xl px-5 py-4 flex flex-col items-center text-center gap-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Sub-Map Time Machine
              </span>
              <h3 className="text-sm font-bold">
                This sub-map did not exist yet in &ldquo;{activeSnapshot.title}&rdquo;
              </h3>
              <p className="text-xs text-amber-100/80">
                Select a later chapter checkpoint on the timeline, view the Overmap at this snapshot, or exit Time Machine to return to the live sub-map.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => navigateMapStackTo(0)}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  View Overmap at Snapshot
                </button>
                <button
                  type="button"
                  onClick={() => useStore.getState().setActiveSnapshot(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer border border-slate-600"
                >
                  Exit Time Machine
                </button>
              </div>
            </div>
          </div>
        )}
        <ReactFlow
          nodes={renderedNodes}
          edges={renderedEdges}
          onMoveStart={handleViewportMoveStart}
          onMoveEnd={handleViewportMoveEnd}
          onlyRenderVisibleElements={shouldVirtualizeViewport(
            renderedNodes.length,
            perfMode,
            isExportingRender
          )}
          onNodesChange={(changes) => {
            if (isSnapshotPreview) {
              const sel = changes.find((c) => c.type === 'select' && c.selected)
              if (sel && 'id' in sel) {
                const resolvedId = parseLoreNodeId(sel.id)?.parentId || sel.id
                setPreviewSelection({ nodeId: resolvedId })
              }
              return
            }
            onNodesChange(changes)
          }}
          onEdgesChange={(changes) => {
            if (isSnapshotPreview) {
              const sel = changes.find((c) => c.type === 'select' && c.selected)
              if (sel && 'id' in sel) setPreviewSelection({ edgeId: sel.id })
              return
            }
            onEdgesChange(changes as Parameters<typeof onEdgesChange>[0])
          }}
          onNodeDragStart={() => {
            if (!isReadOnlyCanvas) useStore.getState().pushHistory(true)
          }}
          onSelectionStart={(event) => {
            setMarqueeSelectionActive(true)
            setSelectedLoreBoxId(null)
            setSelectedLoreTetherId(null)
            clearMarqueeCapturedWaypoints()
            const startClient = marqueePointerDownClientRef.current || {
              x: event.clientX,
              y: event.clientY
            }
            marqueeStartFlowRef.current = screenToFlowPosition(startClient)
          }}
          onSelectionEnd={(event) => {
            setMarqueeSelectionActive(false)
            const startFlow = marqueeStartFlowRef.current
            marqueeStartFlowRef.current = null
            if (!startFlow) return
            const endFlow = screenToFlowPosition({ x: event.clientX, y: event.clientY })
            const pad = 8
            const minX = Math.min(startFlow.x, endFlow.x) - pad
            const maxX = Math.max(startFlow.x, endFlow.x) + pad
            const minY = Math.min(startFlow.y, endFlow.y) - pad
            const maxY = Math.max(startFlow.y, endFlow.y) + pad
            const st = useStore.getState()
            const hide = st.isPlayerView || st.campaignEdition === 'player'
            const captured: string[] = []
            for (const ed of st.edges) {
              if (hide && ed.data?.isHidden) continue
              const wps = ed.data?.waypoints
              if (!wps || wps.length === 0) continue
              for (const w of wps) {
                if (w.x >= minX && w.x <= maxX && w.y >= minY && w.y <= maxY) {
                  captured.push(`${ed.id}::${w.id}`)
                }
              }
            }
            setMarqueeCapturedWaypoints(captured)
          }}
          onSelectionDragStart={() => {
            if (!isReadOnlyCanvas) useStore.getState().pushHistory(true)
          }}
          onConnect={onConnect}
          onReconnect={onReconnect}
          onConnectStart={handleConnectStart}
          onConnectEnd={handleConnectEnd}
          onNodeClick={(e, node) => {
            if (!pendingMetaLinkTarget) return
            e.stopPropagation()
            if (node.type === 'edgeProxy') {
              const sourceEdgeId = node.id.startsWith('proxy-') ? node.id.slice(6) : node.id
              completePendingMetaLink(sourceEdgeId, 'edge')
            } else {
              completePendingMetaLink(node.id, 'node')
            }
          }}
          onEdgeClick={(e, edge) => {
            if (!pendingMetaLinkTarget || edge.type === 'loreTether') return
            e.stopPropagation()
            completePendingMetaLink(edge.id, 'edge')
          }}
          onPaneClick={(e) => {
            setContextMenu(null)
            setSelectedLoreBoxId(null)
            setSelectedLoreTetherId(null)
            clearMarqueeCapturedWaypoints()
            if (isSnapshotPreview) setPreviewSelection(null)
            // Double-click empty canvas in DM View / Player Edition spawns a new node right at cursor
            if (!isReadOnlyCanvas && e.detail === 2) {
              const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
              spawnNodeAt(pos.x, pos.y, true)
            }
          }}
          onSelectionContextMenu={(e, selectionNodes) => {
            if (isReadOnlyCanvas) return
            e.preventDefault()
            const ids = selectionNodes
              .filter((n) => n.type !== 'edgeProxy' && n.type !== 'loreCallout')
              .map((n) => n.id)
            if (ids.length === 0) return
            if (ids.length === 1) {
              const single = useStore.getState().nodes.find((n) => n.id === ids[0])
              if (single && (single.type === 'groupRegion' || single.data?.isGroup)) {
                const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
                setContextMenu({
                  mode: 'group',
                  screenX: e.clientX,
                  screenY: e.clientY,
                  flowX: flowPos.x,
                  flowY: flowPos.y,
                  groupId: single.id
                })
                return
              }
            }
            setContextMenu({
              mode: 'selection',
              screenX: e.clientX,
              screenY: e.clientY,
              nodeIds: ids
            })
          }}
          onNodeContextMenu={(e, node) => {
            if (isReadOnlyCanvas || node.type === 'edgeProxy') return
            const parsedLore = parseLoreNodeId(node.id)
            if (parsedLore) {
              e.preventDefault()
              const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
              const st = useStore.getState()
              st.setNodes(st.nodes.map((n) => (n.selected ? { ...n, selected: false } : n)))
              st.setEdges(st.edges.map((ed) => (ed.selected ? { ...ed, selected: false } : ed)))
              setSelectedLoreTetherId(null)
              setSelectedLoreBoxId(node.id)
              setContextMenu({
                mode: 'lore-callout',
                screenX: e.clientX,
                screenY: e.clientY,
                flowX: flowPos.x,
                flowY: flowPos.y,
                loreId: node.id,
                parentId: parsedLore.parentId,
                section: parsedLore.section
              })
              return
            }
            e.preventDefault()
            const st = useStore.getState()
            const currentlySelected = st.nodes.filter((n) => n.selected)
            if (
              currentlySelected.length >= 2 &&
              currentlySelected.some((n) => n.id === node.id)
            ) {
              setContextMenu({
                mode: 'selection',
                screenX: e.clientX,
                screenY: e.clientY,
                nodeIds: currentlySelected.map((n) => n.id)
              })
              return
            }

            if (!node.selected) {
              st.setNodes(st.nodes.map((n) => ({ ...n, selected: n.id === node.id })))
              st.setEdges(st.edges.map((ed) => ({ ...ed, selected: false })))
            }

            const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })

            if (node.type === 'groupRegion' || node.data?.isGroup) {
              setContextMenu({
                mode: 'group',
                screenX: e.clientX,
                screenY: e.clientY,
                flowX: flowPos.x,
                flowY: flowPos.y,
                groupId: node.id
              })
              return
            }

            setContextMenu({
              mode: 'node',
              screenX: e.clientX,
              screenY: e.clientY,
              flowX: flowPos.x,
              flowY: flowPos.y,
              nodeId: node.id
            })
          }}
          onEdgeContextMenu={(e, edge) => {
            if (isReadOnlyCanvas) return
            e.preventDefault()
            const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
            if (edge.type === 'loreTether') {
              const parsed = parseLoreTetherId(edge.id)
              if (!parsed) return
              const st = useStore.getState()
              st.setNodes(st.nodes.map((n) => (n.selected ? { ...n, selected: false } : n)))
              st.setEdges(st.edges.map((ed) => (ed.selected ? { ...ed, selected: false } : ed)))
              st.setSelectedLoreBoxId(null)
              st.setSelectedLoreTetherId(edge.id)
              setContextMenu({
                mode: 'lore-tether',
                screenX: e.clientX,
                screenY: e.clientY,
                flowX: flowPos.x,
                flowY: flowPos.y,
                parentId: parsed.parentId,
                section: parsed.section
              })
              return
            }
            setContextMenu({
              mode: 'edge',
              screenX: e.clientX,
              screenY: e.clientY,
              flowX: flowPos.x,
              flowY: flowPos.y,
              edgeId: edge.id
            })
          }}
          onEdgeDoubleClick={(e, edge) => {
            if (isReadOnlyCanvas) return
            const state = useStore.getState()
            if (state.activeSnapshotId !== null) return
            if (edge.type === 'loreTether') {
              const parsed = parseLoreTetherId(edge.id)
              if (!parsed) return
              const isEdgeParent = isEdgeProxyParentId(parsed.parentId)
              const parentEdge = isEdgeParent
                ? state.edges.find((ed) => ed.id === getEdgeIdFromProxyParentId(parsed.parentId))
                : undefined
              const parentNode = !isEdgeParent
                ? state.nodes.find((n) => n.id === parsed.parentId)
                : undefined
              if (!parentEdge && !parentNode) return
              if (
                state.campaignEdition === 'player' &&
                parsed.section !== 'party' &&
                !(parentEdge?.data?.isPlayerCreated || parentNode?.data?.isPlayerCreated)
              ) {
                return
              }
              e.preventDefault()
              e.stopPropagation()
              const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
              const effectiveSnap = e.altKey ? !state.dragSnapEnabled : state.dragSnapEnabled
              const x = snapCoordinateToStep(flowPos.x, effectiveSnap, state.dragSnapSize)
              const y = snapCoordinateToStep(flowPos.y, effectiveSnap, state.dragSnapSize)
              state.addLoreTetherWaypoint(parsed.parentId, parsed.section, x, y)
              state.setSelectedLoreBoxId(null)
              state.setSelectedLoreTetherId(edge.id)
              return
            }
            if (state.campaignEdition === 'player' && !edge.data?.isPlayerCreated) return
            e.preventDefault()
            e.stopPropagation()
            const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
            const effectiveSnap = e.altKey ? !state.dragSnapEnabled : state.dragSnapEnabled
            const x = snapCoordinateToStep(flowPos.x, effectiveSnap, state.dragSnapSize)
            const y = snapCoordinateToStep(flowPos.y, effectiveSnap, state.dragSnapSize)
            state.addWaypoint(edge.id, x, y)
            if (!edge.selected) {
              state.onEdgesChange([{ id: edge.id, type: 'select', selected: true }])
            }
          }}
          onPaneContextMenu={(e) => {
            if (isReadOnlyCanvas) return
            e.preventDefault()
            const flowPos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
            setContextMenu({
              mode: 'pane',
              screenX: e.clientX,
              screenY: e.clientY,
              flowX: flowPos.x,
              flowY: flowPos.y
            })
          }}
          onBeforeDelete={async ({ nodes: deletingNodes, edges: deletingEdges }) => {
            if (isReadOnlyCanvas) return false
            const st = useStore.getState()
            const loreTetherDeleting = deletingEdges.filter((de) => de.type === 'loreTether')
            if (loreTetherDeleting.length > 0) {
              for (const te of loreTetherDeleting) {
                const parsed = parseLoreTetherId(te.id)
                if (!parsed) continue
                const isEdgeParent = isEdgeProxyParentId(parsed.parentId)
                const parentEdge = isEdgeParent
                  ? st.edges.find((ed) => ed.id === getEdgeIdFromProxyParentId(parsed.parentId))
                  : undefined
                const parentNode = !isEdgeParent
                  ? st.nodes.find((n) => n.id === parsed.parentId)
                  : undefined
                if (
                  isPlayerEdition &&
                  parsed.section !== 'party' &&
                  !(parentEdge?.data?.isPlayerCreated || parentNode?.data?.isPlayerCreated)
                ) {
                  continue
                }
                st.updateLoreCalloutConfig(
                  parsed.parentId,
                  parsed.section,
                  { showTether: false },
                  true
                )
              }
              st.setSelectedLoreTetherId(null)
              if (
                deletingNodes.length === 0 &&
                deletingEdges.every((de) => de.type === 'loreTether')
              ) {
                return false
              }
            }
            if (deletingNodes.length === 0) return true
            const loreDeletingNodes = deletingNodes.filter((dn) => dn.type === 'loreCallout')
            const realDeletingNodes = deletingNodes.filter(
              (dn) => dn.type !== 'loreCallout' && dn.type !== 'edgeProxy'
            )
            const nodeById = new Map(st.nodes.map((n) => [n.id, n]))

            if (loreDeletingNodes.length > 0) {
              const realDeletingIds = new Set(realDeletingNodes.map((dn) => dn.id))
              let pushedHistory = false
              for (const ln of loreDeletingNodes) {
                const parsed = parseLoreNodeId(ln.id)
                if (!parsed || realDeletingIds.has(parsed.parentId)) continue
                if (isEdgeProxyParentId(parsed.parentId)) {
                  const parentEdge = st.edges.find(
                    (ed) => ed.id === getEdgeIdFromProxyParentId(parsed.parentId)
                  )
                  if (!parentEdge) continue
                  if (
                    isPlayerEdition &&
                    parsed.section !== 'party' &&
                    !parentEdge.data?.isPlayerCreated
                  ) {
                    continue
                  }
                  if (!pushedHistory) {
                    st.pushHistory(true)
                    pushedHistory = true
                  }
                  st.toggleLoreCallout(parsed.parentId, parsed.section, false)
                  continue
                }
                const parent = nodeById.get(parsed.parentId)
                if (!parent) continue
                if (parent.data?.isLocked) continue
                if (parent.data?.groupId && nodeById.get(parent.data.groupId)?.data?.isLocked) {
                  continue
                }
                if (
                  isPlayerEdition &&
                  parsed.section !== 'party' &&
                  !parent.data?.isPlayerCreated
                ) {
                  continue
                }
                if (!pushedHistory) {
                  st.pushHistory(true)
                  pushedHistory = true
                }
                st.toggleLoreCallout(parsed.parentId, parsed.section, false)
              }
              if (realDeletingNodes.length === 0) return false
            }

            if (Object.keys(st.subMaps).length === 0) {
              if (loreDeletingNodes.length > 0) {
                const deletableRealIds = realDeletingNodes
                  .filter((dn) => {
                    const full = nodeById.get(dn.id)
                    if (!full) return false
                    if (full.data?.isLocked) return false
                    if (full.data?.groupId && nodeById.get(full.data.groupId)?.data?.isLocked) {
                      return false
                    }
                    if (isPlayerEdition && !full.data?.isPlayerCreated) return false
                    return true
                  })
                  .map((dn) => dn.id)
                if (deletableRealIds.length > 0) st.batchDeleteNodes(deletableRealIds)
                return false
              }
              return true
            }

            const deletableIds = realDeletingNodes
              .filter((dn) => {
                const full = nodeById.get(dn.id)
                if (!full) return false
                if (full.data?.isLocked) return false
                if (full.data?.groupId && nodeById.get(full.data.groupId)?.data?.isLocked) {
                  return false
                }
                if (isPlayerEdition && !full.data?.isPlayerCreated) return false
                return true
              })
              .map((dn) => dn.id)
            if (deletableIds.length === 0) return loreDeletingNodes.length === 0
            const curMapId =
              st.activeMapStack.length > 0
                ? st.activeMapStack[st.activeMapStack.length - 1].subMapId
                : null
            const linkedSummary = findLinkedOccurrencesInOtherMaps(
              deletableIds,
              materializeCampaignGraphs(st),
              curMapId,
              { onlyPlayerCreated: isPlayerEdition, hideSecrets: isPlayerEdition }
            )
            if (linkedSummary.otherInstanceCount > 0) {
              if (deletableIds.length === 1) {
                setPendingDeleteNodeId(deletableIds[0])
              } else {
                setPendingDeleteSelectionIds(deletableIds)
              }
              return false
            }
            if (loreDeletingNodes.length > 0) {
              st.batchDeleteNodes(deletableIds)
              return false
            }
            return true
          }}
          nodeTypes={memoizedNodeTypes}
          edgeTypes={memoizedEdgeTypes}
          connectionMode={ConnectionMode.Loose}
          elevateNodesOnSelect={false}
          elevateEdgesOnSelect={false}
          edgesReconnectable={false}
          nodesDraggable={!isReadOnlyCanvas}
          nodesConnectable={!isReadOnlyCanvas}
          zoomOnDoubleClick={isReadOnlyCanvas}
          selectionOnDrag={!isReadOnlyCanvas}
          panOnDrag={[1, 2]}
          minZoom={0.05}
          maxZoom={4}
          snapToGrid={effectiveSnapToGrid}
          snapGrid={[dragSnapSize, dragSnapSize]}
          fitView
          fitViewOptions={{ padding: 0.14, maxZoom: 1.15 }}
          proOptions={{ hideAttribution: true }}
          defaultEdgeOptions={{
            type: 'dndEdge'
          }}
        >
          <SharedEdgeMarkers edges={finalEdges} customMetaVerbs={customMetaVerbs} />
          <FastCanvasGrid
            variant={bgConfig.variant}
            gap={bgConfig.gap}
            size={bgConfig.size}
            color={bgConfig.color}
          />
          <Controls
            position="bottom-left"
            className="no-export"
            style={{ marginLeft: showMiniMap ? 220 : 16, marginBottom: 16 }}
          />
          {showMiniMap && (
            <MiniMap
              position="bottom-left"
              style={{ width: 196, height: 136, margin: 16 }}
              className="no-export !bg-white/95 dark:!bg-slate-800/95 !border !border-slate-200 dark:!border-slate-700 !rounded-lg !shadow-lg"
              bgColor={
                canvasTheme === 'arcane'
                  ? 'rgba(13, 20, 40, 0.96)'
                  : isDarkMode
                    ? 'rgba(30, 41, 59, 0.96)'
                    : canvasTheme === 'parchment'
                      ? 'rgba(251, 246, 234, 0.96)'
                      : 'rgba(255, 255, 255, 0.96)'
              }
              maskColor={
                canvasTheme === 'arcane'
                  ? 'rgba(4, 7, 18, 0.62)'
                  : isDarkMode
                    ? 'rgba(15, 23, 42, 0.58)'
                    : canvasTheme === 'parchment'
                      ? 'rgba(168, 138, 92, 0.26)'
                      : 'rgba(203, 213, 225, 0.55)'
              }
              maskStrokeColor={
                canvasTheme === 'arcane'
                  ? '#818cf8'
                  : isDarkMode
                    ? '#60a5fa'
                    : canvasTheme === 'parchment'
                      ? '#9c5d16'
                      : '#3b82f6'
              }
              maskStrokeWidth={1.5}
              pannable
              zoomable
              nodeColor={miniMapNodeColor}
            />
          )}
        </ReactFlow>

        {/* Export-Only Overlays (Mounted strictly during PNG capture, matched to canvasTheme!) */}
        {isExportingRender && exportIncludeTitle && campaignTitle.trim() && (
          <div
            className={`absolute top-5 left-5 z-30 px-4 py-2 rounded-lg border-2 pointer-events-none ${
              canvasTheme === 'parchment'
                ? 'bg-[#fbf6ea]/95 border-[#9c7a4c] text-[#2c1d0e] shadow-md'
                : canvasTheme === 'corkboard'
                  ? 'bg-[#fffdf7]/95 border-[#8b6b4a] text-slate-900 shadow-md'
                  : canvasTheme === 'arcane'
                    ? 'bg-[#0f162e]/95 border-indigo-500/50 text-slate-100 shadow-lg'
                    : isDarkMode
                      ? 'bg-slate-900/95 border-slate-700 text-slate-100 shadow-lg'
                      : 'bg-white/95 border-slate-300 text-slate-800 shadow-lg'
            }`}
          >
            <div className="text-sm font-bold">{campaignTitle}</div>
            {activeSnapshot && (
              <div
                className={`text-[11px] font-medium ${
                  canvasTheme === 'parchment'
                    ? 'text-[#6e4f2d]'
                    : canvasTheme === 'corkboard'
                      ? 'text-[#6b5035]'
                      : canvasTheme === 'arcane'
                        ? 'text-indigo-200/80'
                        : isDarkMode
                          ? 'text-slate-400'
                          : 'text-slate-500'
                }`}
              >
                {activeSnapshot.sessionNumber
                  ? `Session ${activeSnapshot.sessionNumber}: ${activeSnapshot.title}`
                  : activeSnapshot.title}
              </div>
            )}
          </div>
        )}

        {isExportingRender && exportIncludeLegend && (
          <div className="absolute bottom-5 left-5 z-30 pointer-events-none">
            <LegendExportStamp />
          </div>
        )}

        {/* Unified Non-Overlapping Top-Left Canvas Stack: Pinned Filter -> Compact Legend */}
        <div
          className={`absolute top-3 left-3 z-10 flex flex-col items-start gap-2 ${
            showMiniMap ? 'max-h-[calc(100%-176px)]' : 'max-h-[calc(100%-144px)]'
          } pointer-events-none no-export max-w-[calc(100%-24px)]`}
        >
          {/* Optional Pinned Search Filter Pill */}
          {searchQuery.trim() && (
            <div className="shrink-0 pointer-events-auto bg-sky-600 text-white shadow-md rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-xs font-semibold">
              <Search size={12} aria-hidden="true" />
              <span className="max-w-44 truncate">Filter: {searchQuery}</span>
              <span className="px-1.5 py-0.2 rounded bg-sky-800/80 text-[10px] font-bold">
                {matchedNodeIds.length > 0
                  ? `${(searchMatchIndex % matchedNodeIds.length) + 1} / ${matchedNodeIds.length}`
                  : '0 nodes'}
              </span>
              {matchedNodeIds.length > 0 && (
                <div className="inline-flex items-center border-l border-sky-400/40 pl-1 gap-0.5">
                  <button
                    type="button"
                    onClick={() => stepSearchMatch(-1)}
                    title="Previous matching entity"
                    aria-label="Previous matching entity"
                    className="p-0.5 rounded hover:bg-sky-500 cursor-pointer"
                  >
                    <ChevronUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSearchMatch(1)}
                    title="Next matching entity"
                    aria-label="Next matching entity"
                    className="p-0.5 rounded hover:bg-sky-500 cursor-pointer"
                  >
                    <ChevronDown size={13} />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => applyPinnedFilter('')}
                title="Clear canvas filter (Esc)"
                aria-label="Clear canvas filter"
                className="p-0.5 rounded hover:bg-sky-500 ml-0.5 cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* Collapsible Compact Legend & Filters */}
          <div className="pointer-events-auto min-h-0 flex flex-col">
            <Legend />
          </div>
        </div>

        {/* Bottom-Left Focus Web — 1-Click Hop Pills Docked Beside Zoom Controls */}
        {selectedNodes.length === 1 &&
          selectedNode &&
          selectedNode.type !== 'portal' &&
          !selectedNode.data?.isPortal && (
          <div
            style={{ left: showMiniMap ? 258 : 54, bottom: 16 }}
            className={`no-export absolute z-10 dcc-surface-panel dcc-panel-contain shadow-xl rounded-xl px-3 border flex flex-col gap-2 pointer-events-auto transition-[width,padding] ${
              focusWebCollapsed ? 'py-1.5 w-auto max-w-64' : 'py-2.5 w-64'
            }`}
          >
            <div
              className={`flex justify-between items-center gap-2 ${
                focusWebCollapsed
                  ? ''
                  : 'border-b border-slate-200/80 dark:border-slate-700/60 pb-1.5'
              }`}
            >
              <h3 className="font-bold text-[11px] uppercase tracking-wider text-slate-600 dark:text-slate-300 shrink-0">
                Focus Web
              </h3>
              {focusWebCollapsed && degrees !== '' && (
                <span className="text-[10px] font-bold text-white bg-sky-600 px-1.5 py-0.5 rounded tabular-nums">
                  {degrees}h
                </span>
              )}
              <span
                title={selectedNode.data.label}
                className="text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-500/12 dark:bg-sky-500/20 px-1.5 py-0.5 rounded truncate max-w-28"
              >
                {selectedNode.data.label}
              </span>
              <button
                type="button"
                aria-expanded={!focusWebCollapsed}
                aria-label={focusWebCollapsed ? 'Expand Focus Web' : 'Collapse Focus Web'}
                title={focusWebCollapsed ? 'Expand Focus Web' : 'Collapse Focus Web'}
                onClick={() => setFocusWebCollapsed((c) => !c)}
                className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#1f2e54] cursor-pointer shrink-0"
              >
                {focusWebCollapsed ? (
                  <ChevronUp size={13} aria-hidden="true" />
                ) : (
                  <ChevronDown size={13} aria-hidden="true" />
                )}
              </button>
            </div>

            {!focusWebCollapsed && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-1.5">
                <div
                  role="group"
                  aria-label="Focus Web hop distance"
                  className="inline-flex rounded-md border border-slate-300/80 dark:border-slate-700 overflow-hidden text-[11px] font-semibold"
                >
                  {([1, 2, 3, ''] as Array<number | ''>).map((hop) => {
                    const active = degrees === hop
                    return (
                      <button
                        key={String(hop || 'all')}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDegrees(hop)}
                        className={`px-2 py-1 min-h-6 transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white'
                            : 'bg-white dark:bg-[#172342] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1f2e54]'
                        }`}
                      >
                        {hop === '' ? 'All' : `${hop}`}
                      </button>
                    )
                  })}
                </div>
                <input
                  type="number"
                  min="0"
                  max="10"
                  title="Custom hop distance (0–10)"
                  aria-label="Custom degrees of separation"
                  value={degrees}
                  onChange={(e) =>
                    setDegrees(e.target.value === '' ? '' : parseInt(e.target.value, 10))
                  }
                  className="dcc-surface-input border rounded-md px-1.5 py-1 text-[11px] w-14 text-center tabular-nums placeholder-slate-400"
                  placeholder="0–10"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Non-matching card visibility"
                  className="inline-flex rounded-md border border-slate-300/80 dark:border-slate-700 overflow-hidden text-[11px] font-semibold"
                >
                  <button
                    type="button"
                    aria-pressed={degreeMode === 'fade'}
                    onClick={() => setDegreeMode('fade')}
                    className={`px-2.5 py-0.5 min-h-6 cursor-pointer transition-colors ${
                      degreeMode === 'fade'
                        ? 'bg-sky-600 text-white'
                        : 'bg-white dark:bg-[#172342] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Fade Others
                  </button>
                  <button
                    type="button"
                    aria-pressed={degreeMode === 'hide'}
                    onClick={() => setDegreeMode('hide')}
                    className={`px-2.5 py-0.5 min-h-6 border-l border-slate-300/80 dark:border-slate-700 cursor-pointer transition-colors ${
                      degreeMode === 'hide'
                        ? 'bg-sky-600 text-white'
                        : 'bg-white dark:bg-[#172342] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Hide
                  </button>
                </div>
                {degrees !== '' && (
                  <button
                    type="button"
                    onClick={() => setDegrees('')}
                    className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
            )}
          </div>
        )}

        {/* Right-Click & Drag-to-Create Context Menu */}
        <ContextMenu
          menu={contextMenu}
          onClose={() => setContextMenu(null)}
          onRequestDeleteNode={(id) => setPendingDeleteNodeId(id)}
          onRequestDeleteEdge={(id) => setPendingDeleteEdgeId(id)}
          onRequestDeleteGroupWithContents={(gId) => setPendingDeleteGroupId(gId)}
          onRequestUngroup={handleRequestUngroup}
          onRequestPackGroupToSubMap={(gId) => setPendingPackGroupId(gId)}
          onRequestBatchDeleteNodes={(ids) => setPendingDeleteSelectionIds(ids)}
          onSelectNode={navigateToNode}
          onSelectEdge={navigateToEdge}
          onSpotlightNode={!isPlayerEdition ? handleSpotlightNode : undefined}
          onMysterySpotlightNode={!isPlayerEdition ? handleMysterySpotlightNode : undefined}
          onSpotlightEdge={!isPlayerEdition ? handleSpotlightEdge : undefined}
          onStartAttachMetaLink={
            !isReadOnlyCanvas
              ? (targetEdgeId) => {
                  const st = useStore.getState()
                  const targetEdge = st.edges.find((ed) => ed.id === targetEdgeId)
                  const rawLabel =
                    targetEdge?.data?.label?.trim() ||
                    getMetaLinkVerbSpec(targetEdge?.data?.metaVerb, st.customMetaVerbs)?.label ||
                    targetEdge?.data?.metaVerb?.trim()
                  if (!targetEdge || !rawLabel) return
                  setPendingMetaLinkTarget({
                    edgeId: targetEdgeId,
                    label: rawLabel
                  })
                }
              : undefined
          }
          onFocusDegrees={(nodeId, deg) => {
            useStore
              .getState()
              .setNodes(useStore.getState().nodes.map((n) => ({ ...n, selected: n.id === nodeId })))
            useStore
              .getState()
              .setEdges(useStore.getState().edges.map((e) => ({ ...e, selected: false })))
            setDegrees(deg)
          }}
          activeFocusDegrees={degrees}
          onFitView={() => fitView({ padding: 0.14, maxZoom: 1.15, duration: 350 })}
          onRequestImportSubMap={(ownerId, targetSmId) =>
            void handleRequestImportSubMap(ownerId, targetSmId)
          }
          onRequestExportSubMap={(ownerId, smId) =>
            void handleRequestExportSubMap(ownerId, false, smId)
          }
          onRequestDuplicateSubMap={(ownerId, smId) =>
            setDuplicateModalState({ ownerNodeId: ownerId, sourceSubMapId: smId })
          }
          onRequestAddPortalNode={(pos, connectFrom) =>
            setPortalPickerState({ kind: 'portal-node', position: pos, connectFrom })
          }
          onRequestAddPortalChip={(target) =>
            setPortalPickerState(target)
          }
          onRequestEditPortalNode={(nodeId) =>
            setPortalPickerState({ kind: 'edit-portal-node', nodeId })
          }
          onJumpCanonicalNode={handleJumpCanonicalNode}
        />
        </div>

        {/* Row 2.5: Non-Colliding Full-Width Docked Session Timeline Tray */}
        <SessionTimelineTray
          open={timelineExpanded}
          onClose={() => setTimelineExpanded(false)}
          onRequestCreateSnapshot={() => setTimelineCreateTick((n) => n + 1)}
        />
        </div>

        {/* Docked Right-Hand Inspector Rail (Flex Sibling — Zero Header/Footer Overlap) */}
        {showSidebarInspector ? (
          <Sidebar
            className="no-export"
            onNavigateToNode={navigateToNode}
            onNavigateGlobal={handleNavigateGlobal}
            onSpotlightNode={!isPlayerEdition ? handleSpotlightNode : undefined}
            onMysterySpotlightNode={!isPlayerEdition ? handleMysterySpotlightNode : undefined}
            onSpotlightEdge={!isPlayerEdition ? handleSpotlightEdge : undefined}
            onFilterByTag={(tag) => applyPinnedFilter(`#${tag}`)}
            onRequestDeleteGroupWithContents={(gId) => setPendingDeleteGroupId(gId)}
            onRequestUngroup={handleRequestUngroup}
            onRequestPackGroupToSubMap={(gId) => setPendingPackGroupId(gId)}
            onRequestDuplicateSubMap={(ownerId, smId) =>
              setDuplicateModalState({ ownerNodeId: ownerId, sourceSubMapId: smId })
            }
            onRequestImportSubMap={(ownerId, targetSmId) =>
              void handleRequestImportSubMap(ownerId, targetSmId)
            }
            onRequestExportSubMap={(ownerId, smId) =>
              void handleRequestExportSubMap(ownerId, false, smId)
            }
            onJumpCanonicalNode={handleJumpCanonicalNode}
            siblingComparison={siblingComparison}
            onOpenComparedMapB={() => {
              if (!activeSubMap || !compareSiblingMapId) return
              navigateCompareTarget(compareSiblingMapId, activeSubMap.id)
            }}
            onRequestAddPortalLink={(target) => setPortalPickerState(target)}
          />
        ) : (
          <PlayerInspector
            selectedNode={selectedNodes.length === 1 ? selectedNode : activeLoreParentNode}
            selectedEdge={selectedNodes.length === 0 ? selectedEdge || activeLoreParentEdge : undefined}
            allNodes={baseNodes}
            allEdges={baseEdges}
            isPlayerView={hideSecrets}
            isSnapshotPreview={isSnapshotPreview}
            diffEntries={selectedDiffEntries}
            diffCompareLabel={diffCompareTarget.label}
            editablePartyNotes={isPlayerEdition && !isSnapshotPreview}
            globalNodes={globalAccessibleNodes}
            activeMapId={activeMapId}
            campaignGraphs={materializedCampaignGraphs}
            subMaps={subMaps}
            siblingComparison={siblingComparison}
            onOpenComparedMapB={() => {
              if (!activeSubMap || !compareSiblingMapId) return
              navigateCompareTarget(compareSiblingMapId, activeSubMap.id)
            }}
            onOpenSubMap={(ownerId, subMapId) => {
              enterSubMap(ownerId, subMapId)
            }}
            onNavigateGlobal={handleNavigateGlobal}
            onJumpCanonicalNode={handleJumpCanonicalNode}
            onCommitPartyNotesStart={() => useStore.getState().pushHistory(false)}
            onUpdateNodePartyNotes={(id, partyNotes) => updateNodeData(id, { partyNotes })}
            onUpdateEdgePartyNotes={(id, partyNotes) => updateEdgeData(id, { partyNotes })}
            onTogglePartyLoreBox={(id) => toggleLoreCallout(id, 'party')}
            onTogglePartyLoreTether={(id, showTether) =>
              updateLoreCalloutConfig(id, 'party', { showTether }, true)
            }
            onResetPartyLoreBox={(id) => resetLoreCalloutPlacement(id, 'party')}
            onToggleEdgePartyLoreBox={(id) => toggleLoreCallout(makeEdgeProxyParentId(id), 'party')}
            onToggleEdgePartyLoreTether={(id, showTether) =>
              updateLoreCalloutConfig(makeEdgeProxyParentId(id), 'party', { showTether }, true)
            }
            onResetEdgePartyLoreBox={(id) =>
              resetLoreCalloutPlacement(makeEdgeProxyParentId(id), 'party')
            }
            onFilterByTag={(tag) => applyPinnedFilter(`#${tag}`)}
            onSelectEdge={navigateToEdge}
            onNavigateToNode={navigateToNode}
            onClose={() => {
              setSelectedLoreBoxId(null)
              setSelectedLoreTetherId(null)
              if (isSnapshotPreview) {
                setPreviewSelection(null)
              } else {
                if (selectedNode) {
                  onNodesChange([{ id: selectedNode.id, type: 'select', selected: false }])
                }
                if (selectedEdge) {
                  onEdgesChange([{ id: selectedEdge.id, type: 'select', selected: false }])
                }
              }
            }}
          />
        )}
      </div>

      {/* Row 3: Dedicated Full-Width 36px Bottom Studio Bar */}
      {showBottomStudioBar && (
        <footer
          aria-label="Campaign Timeline and Views"
          className="no-export shrink-0 h-9 z-20 dcc-chrome-bar border-t px-3 flex items-center gap-3 min-w-0"
        >
          <TimelineBar
            diffStats={diffStats}
            expanded={timelineExpanded}
            onExpandedChange={setTimelineExpanded}
            hideInlineDrawer
            createRequestTick={timelineCreateTick}
          />
          <BookmarksBar
            readOnly={isReadOnlyCanvas || isPlayerEdition}
            isPlayerScreenOpen={isPlayerScreenOpen}
            onSyncBookmarkToPlayerScreen={
              !isPlayerEdition ? handleSyncBookmarkToPlayers : undefined
            }
          />
        </footer>
      )}

      {/* Unified Command & Search Palette (Ctrl+K / Ctrl+F) */}
      <CommandPaletteModal
        open={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        nodes={baseNodes}
        edges={baseEdges}
        bookmarks={cameraBookmarks}
        hideSecrets={hideSecrets}
        pinnedCanvasQuery={searchQuery}
        onPinCanvasQuery={applyPinnedFilter}
        onSelectNode={navigateToNode}
        onSelectEdge={navigateToEdge}
        globalNodes={globalAccessibleNodes}
        activeMapId={activeMapId}
        onSelectGlobalNode={({ nodeId, mapPath }) =>
          handleNavigateGlobal({ nodeId, mapPath })
        }
        onJumpBookmark={(bm) =>
          setCenter(bm.centerX, bm.centerY, { zoom: bm.zoom, duration: 480 })
        }
        quickActions={quickActions}
      />

      {/* Hidden browser file input fallback for importing sub-maps in non-Electron dev mode */}
      <input
        ref={subMapFileInputRef}
        type="file"
        accept=".dcmind,.json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          const ownerId = pendingSubMapOwnerIdRef.current
          if (!file || !ownerId) return
          const reader = new FileReader()
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              openSubMapImportReview(
                ownerId,
                reader.result,
                file.name,
                pendingSubMapTargetIdRef.current
              )
            }
          }
          reader.readAsText(file)
        }}
      />

      {/* Stacked Sub-Map Import & Shared-Entity Match Review Modal */}
      <SubMapImportModal
        pending={pendingSubMapImport}
        onCancel={() => setPendingSubMapImport(null)}
        onConfirm={handleConfirmSubMapImport}
      />

      {/* Unified Share, Sync & Export Modal */}
      <ShareExportModal
        open={showShareModal}
        onClose={() => setShowShareModal(false)}
        initialTab={shareModalTab}
        exportScale={exportScale}
        setExportScale={setExportScale}
        exportArea={exportArea}
        setExportArea={setExportArea}
        exportIncludeLegend={exportIncludeLegend}
        setExportIncludeLegend={setExportIncludeLegend}
        exportIncludeTitle={exportIncludeTitle}
        setExportIncludeTitle={setExportIncludeTitle}
        isExportingPng={isExportingRender}
        onTriggerExportPng={executeExport}
      />

      {/* Unified Import Data Studio Modal */}
      <ImportDataModal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        hasUnsavedChanges={isDirty}
        onConfirmImport={handleConfirmImport}
      />

      {/* Guided Duplicate as Alternate POV Modal (#8 + #9) */}
      {duplicateModalState &&
        (() => {
          const loc = findSubMapOwnerLocation(
            duplicateModalState.ownerNodeId,
            materializedCampaignGraphs
          )
          const ownerNode = loc?.owner
          const ownerLabel = ownerNode?.data?.label || 'Entity'
          const attachedDocs = getVisibleAttachedSubMaps(
            ownerNode?.data,
            materializedCampaignGraphs.subMaps,
            false
          ).map((x) => x.subMap)
          if (attachedDocs.length === 0) return null
          return (
            <DuplicateSubMapModal
              open={true}
              onClose={() => setDuplicateModalState(null)}
              ownerLabel={ownerLabel}
              attachedSubMaps={attachedDocs}
              initialSourceSubMapId={duplicateModalState.sourceSubMapId}
              defaultCanvasTheme={canvasTheme}
              onConfirm={(srcId, opts) => {
                const newId = duplicateSubMap(
                  duplicateModalState.ownerNodeId,
                  srcId,
                  opts
                )
                if (newId) {
                  setPoliteSaveAnnouncement(`Created alternate POV map "${opts.title || 'Copy'}"`)
                }
              }}
            />
          )
        })()}

      {/* Campaign Health & Spoiler Check Modal (#12) */}
      <CampaignHealthModal
        open={showHealthModal}
        onClose={() => setShowHealthModal(false)}
        report={healthReport}
        spoilerWatchlist={spoilerWatchlist}
        onAddWatchlistTerm={(term) => {
          addSpoilerWatchlistTerm(term)
          setHealthScanTick((t) => t + 1)
        }}
        onRemoveWatchlistTerm={(term) => {
          removeSpoilerWatchlistTerm(term)
          setHealthScanTick((t) => t + 1)
        }}
        onRescan={() => setHealthScanTick((t) => t + 1)}
        onJumpToIssue={(issue: CampaignHealthIssue) => {
          handleNavigateGlobal({
            nodeId: issue.nodeId,
            edgeId: issue.edgeId,
            mapPath: issue.mapPath
          })
        }}
      />

      {/* Cross-Map Portal Target Picker Modal (#14B) */}
      <PortalTargetPickerModal
        open={portalPickerState !== null}
        onClose={() => setPortalPickerState(null)}
        title={
          portalPickerState?.kind === 'edit-portal-node'
            ? 'Change Portal Destination'
            : portalPickerState?.kind === 'portal-node'
              ? portalPickerState.connectFrom
                ? 'Create & Connect Cross-Map Portal'
                : 'Add Cross-Map Portal Node'
              : 'Add Portal Chip to Sub-Map'
        }
        submitLabel={portalPickerState?.kind === 'edit-portal-node' ? 'Save Portal' : 'Add Portal'}
        initialValues={
          portalPickerState?.kind === 'edit-portal-node'
            ? (() => {
                const editingNode = nodes.find((n) => n.id === portalPickerState.nodeId)
                if (!editingNode) return undefined
                const oldTargetId = editingNode.data.portalTargetSubMapId || ''
                const oldDefaultTitle =
                  oldTargetId === '__overmap__'
                    ? campaignTitle || 'Overmap'
                    : subMaps[oldTargetId]?.title?.trim() || ''
                const currentLabel = editingNode.data.label?.trim() || ''
                return {
                  targetSubMapId: oldTargetId,
                  targetNodeId: editingNode.data.portalTargetNodeId || '',
                  label:
                    currentLabel && currentLabel !== oldDefaultTitle ? currentLabel : '',
                  dmOnly: Boolean(editingNode.data.portalDmOnly)
                }
              })()
            : undefined
        }
        graphs={materializedCampaignGraphs}
        campaignTitle={campaignTitle}
        hideSecrets={hideSecrets}
        onSelect={({ targetSubMapId, targetNodeId, label, dmOnly }) => {
          if (!portalPickerState) return
          if (portalPickerState.kind === 'edit-portal-node') {
            const resolvedLabel =
              label?.trim() ||
              (targetSubMapId === '__overmap__'
                ? campaignTitle || 'Overmap'
                : subMaps[targetSubMapId]?.title?.trim() || 'Nested Map')
            useStore.getState().updateNodeData(
              portalPickerState.nodeId,
              {
                label: resolvedLabel,
                portalTargetSubMapId: targetSubMapId,
                portalTargetNodeId: targetNodeId || undefined,
                portalDmOnly: !hideSecrets && dmOnly ? true : undefined
              },
              true
            )
            setPoliteSaveAnnouncement('Updated portal destination')
          } else if (portalPickerState.kind === 'portal-node') {
            addPortalNode(
              portalPickerState.position,
              targetSubMapId,
              label,
              targetNodeId,
              portalPickerState.connectFrom,
              dmOnly
            )
            setPoliteSaveAnnouncement(
              portalPickerState.connectFrom
                ? 'Created & connected cross-map portal node'
                : 'Added cross-map portal node'
            )
          } else if (portalPickerState.kind === 'node') {
            const tgt = useStore.getState().nodes.find((n) => n.id === portalPickerState.id)
            const isGrp = Boolean(tgt && (tgt.type === 'groupRegion' || tgt.data?.isGroup))
            addPortalLinkToNode(portalPickerState.id, {
              targetSubMapId,
              targetNodeId,
              label,
              ...(dmOnly ? { dmOnly: true } : {})
            })
            setPoliteSaveAnnouncement(
              isGrp ? 'Attached portal chip to group' : 'Attached portal chip to entity'
            )
          } else {
            addPortalLinkToEdge(portalPickerState.id, {
              targetSubMapId,
              targetNodeId,
              label,
              ...(dmOnly ? { dmOnly: true } : {})
            })
            setPoliteSaveAnnouncement('Attached portal chip to connection')
          }
        }}
      />

      {/* Shortcuts & Quick-Tips Modal */}
      <NativeModal
        open={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        title="Studio Shortcuts & Tips"
      >
        <div className="flex flex-col gap-3 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-slate-900 text-slate-100 border border-slate-700">
            <div className="flex items-center gap-2.5">
              <AppLogoIcon size={28} />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold tracking-tight">Dice Chaos Connections</span>
                  <span
                    data-testid="dcc-help-version-badge"
                    className="px-1.5 py-0.2 rounded text-[10px] font-bold tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  >
                    v{updateState.currentVersion}
                  </span>
                  <button
                    type="button"
                    data-testid="dcc-help-check-updates"
                    onClick={() => {
                      setShowHelpModal(false)
                      handleOpenUpdateModal(true)
                    }}
                    className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/35 inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <RefreshCw size={10} aria-hidden="true" />
                    {updateState.phase === 'downloaded'
                      ? 'Install Update'
                      : updateState.phase === 'available' && updateState.availableVersion
                        ? `v${updateState.availableVersion} Available`
                        : 'Check Updates'}
                  </button>
                </div>
                <div className="text-[11px] text-slate-400">
                  TTRPG Campaign Mind-Map, Conspiracy Board &amp; Live Player Table
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <a
                href="https://dicechaos.com"
                target="_blank"
                rel="noreferrer"
                className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-semibold"
              >
                dicechaos.com
              </a>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <a
                href="https://github.com/dicechaos/DiceChaosDisplay"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
              >
                Dice Chaos Display
              </a>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <a
                href="https://github.com/dicechaos/DiceChaosMaps"
                target="_blank"
                rel="noreferrer"
                className="text-orange-300 hover:text-orange-200 underline underline-offset-2"
              >
                Dice Chaos Maps
              </a>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <a
                href="https://github.com/dicechaos/DiceChaosMasters"
                target="_blank"
                rel="noreferrer"
                className="text-violet-300 hover:text-violet-200 underline underline-offset-2"
              >
                Dice Chaos Masters
              </a>
              <span className="text-slate-600" aria-hidden="true">
                •
              </span>
              <a
                href="https://github.com/dicechaos/DiceChaosConnections/issues"
                target="_blank"
                rel="noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-2"
              >
                Report Bug
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900/70 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
            <div>
              <strong className="text-slate-900 dark:text-white">Ctrl+K / Ctrl+F</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Search entities, #tags, aliases &amp; studio commands
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">Alt+1 .. Alt+9</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Fly camera to saved region bookmarks
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">Drag-Select / Right-Click Group</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Ctrl+X/C/V/D cut/copy/paste/dup, Ctrl+G group &amp; align
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">Type [[ in Notes</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Link entities, [[Aliases]] &amp; [[Target|Text]]
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">Double-Click / Drag Line</strong>
              <p className="text-slate-500 dark:text-slate-400">
                {isPlayerEdition ? 'Create & link Theory Pins' : 'Spawn & link entities in 1 step'}
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">[ / ] • Ctrl+[ / Ctrl+]</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Step backward / forward • Send to back / Bring to front
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">G • Hold Alt + Drag</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Toggle grid snap (Free–48px in top bar) • Smooth override mid-drag
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">Edit / Add Connection Points</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Right-click any point to style or move • Alt+Drag to slide • Drag selected line ends
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">M / Ctrl+Z / Ctrl+Y</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Toggle MiniMap radar • Undo / Redo (50 steps)
              </p>
            </div>
            <div>
              <strong className="text-slate-900 dark:text-white">Ctrl+S / Ctrl+Shift+S</strong>
              <p className="text-slate-500 dark:text-slate-400">
                Save active file • Save As copy (toggle Auto-Save in top bar)
              </p>
            </div>
          </div>

          {!isPlayerView && !isPlayerEdition && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <span className="text-slate-500 dark:text-slate-400">
                Explore built-in canonized showcase maps (Lord of the Rings, Dune &amp; The Hobbit) or launch the guided tour:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowHelpModal(false)
                    setShowTour(true)
                  }}
                  className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles size={12} /> Interactive Tour
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowHelpModal(false)
                    setShowLoadDemoConfirm(true)
                  }}
                  className="px-2.5 py-1 rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  Load Showcase Map
                </button>
              </div>
            </div>
          )}
        </div>
      </NativeModal>

      {/* Non-Blocking Opt-In Interactive Feature Tour (Top-Layer Popover) */}
      <FeatureTourCard
        open={showTour}
        onClose={() => setShowTour(false)}
        triggerRef={tourTriggerRef}
        hasInspectorOpen={hasInspectorOpen}
        timelineExpanded={timelineExpanded}
        isHobbitStarter={nodes.some((n) => n.id === 'node-bilbo')}
        isPlayerEdition={isPlayerEdition}
        isPlayerView={isPlayerView}
        isSnapshotDiffActive={activeSnapshotId !== null && showSnapshotDiff}
        isFocusDemoActive={degrees !== ''}
        onToggleSpoilerShield={() => {
          if (activeSnapshotId !== null) {
            useStore.getState().setActiveSnapshot(null)
          }
          setDegrees('')
          togglePlayerView()
          requestAnimationFrame(() => fitView({ padding: 0.14, duration: 420 }))
        }}
        onToggleTimelineDiff={() => {
          const st = useStore.getState()
          if (st.activeSnapshotId !== null) {
            st.setActiveSnapshot(null)
            requestAnimationFrame(() => fitView({ padding: 0.14, duration: 420 }))
            return
          }
          const targetSnap =
            st.snapshots.find((s) => s.id === 'snap-session-3') ||
            st.snapshots[Math.max(0, st.snapshots.length - 2)] ||
            st.snapshots[0]
          if (!targetSnap) return
          st.setActiveSnapshot(targetSnap.id)
          if (!st.showSnapshotDiff) {
            st.toggleSnapshotDiff()
          }
          requestAnimationFrame(() => fitView({ padding: 0.14, duration: 420 }))
        }}
        onInspectSpotlightEntity={() => {
          const st = useStore.getState()
          if (st.activeSnapshotId !== null) {
            st.setActiveSnapshot(null)
          }
          if (st.isPlayerView) {
            st.togglePlayerView()
          }
          setDegrees('')
          const targetNode = st.nodes.find((n) => n.id === 'node-bilbo') || st.nodes[0]
          if (!targetNode) return
          requestAnimationFrame(() => {
            const w = targetNode.measured?.width || 210
            const h = targetNode.measured?.height || 85
            setCenter(targetNode.position.x + w / 2, targetNode.position.y + h / 2, {
              zoom: 1.12,
              duration: 450
            })
            useStore
              .getState()
              .setNodes(
                useStore.getState().nodes.map((n) => ({ ...n, selected: n.id === targetNode.id }))
              )
            useStore
              .getState()
              .setEdges(useStore.getState().edges.map((e) => ({ ...e, selected: false })))
          })
        }}
        onToggleFocusWeb={() => {
          const st = useStore.getState()
          if (degrees !== '') {
            setDegrees('')
            st.setNodes(st.nodes.map((n) => ({ ...n, selected: false })))
            requestAnimationFrame(() => fitView({ padding: 0.14, duration: 420 }))
            return
          }
          if (st.activeSnapshotId !== null) {
            st.setActiveSnapshot(null)
          }
          const targetNode =
            st.nodes.find((n) => n.id === 'node-arkenstone' && !n.data?.isHidden) ||
            st.nodes.find((n) => !n.data?.isHidden) ||
            st.nodes[0]
          if (!targetNode) return
          st.setNodes(st.nodes.map((n) => ({ ...n, selected: n.id === targetNode.id })))
          st.setEdges(st.edges.map((e) => ({ ...e, selected: false })))
          setDegreeMode('fade')
          setDegrees(2)
          requestAnimationFrame(() => {
            const w = targetNode.measured?.width || 210
            const h = targetNode.measured?.height || 85
            setCenter(targetNode.position.x + w / 2, targetNode.position.y + h / 2, {
              zoom: 0.72,
              duration: 450
            })
          })
        }}
        onOpenShareDossiers={() => {
          setShareModalTab('dossier')
          setShowShareModal(true)
        }}
        onOpenPlayerScreen={handleOpenPlayerScreen}
        onRequestLoadStarterDemo={() => setShowLoadDemoConfirm(true)}
      />

      {/* Spoiler Guard Confirmation before Spotlighting Hidden Items */}
      <ConfirmModal
        open={pendingSpotlightReveal !== null}
        title={pendingSpotlightReveal?.title || 'Reveal & Spotlight?'}
        message={pendingSpotlightReveal?.message || ''}
        confirmLabel="Unhide & Spotlight"
        destructive={false}
        onConfirm={() => {
          if (!pendingSpotlightReveal) return
          const { targetType, id, unhideNodeIds, unhideEdgeIds } = pendingSpotlightReveal
          useStore.getState().pushHistory(true)
          unhideNodeIds.forEach((nId) => updateNodeData(nId, { isHidden: false }))
          unhideEdgeIds.forEach((eId) => updateEdgeData(eId, { isHidden: false }))
          setPendingSpotlightReveal(null)
          requestAnimationFrame(() => {
            executeSpotlight(targetType, id)
          })
        }}
        onCancel={() => setPendingSpotlightReveal(null)}
      />

      {/* Context Menu & Keyboard Delete Confirmations (Cross-Map Linked Aware) */}
      {(() => {
        const targetNode = pendingDeleteNodeId
          ? nodes.find((n) => n.id === pendingDeleteNodeId)
          : undefined
        const linkedSummary = pendingDeleteNodeId
          ? findLinkedOccurrencesInOtherMaps(
              [pendingDeleteNodeId],
              materializedCampaignGraphs,
              activeMapId,
              { onlyPlayerCreated: isPlayerEdition, hideSecrets: isPlayerEdition }
            )
          : { otherInstanceCount: 0, otherMapLabels: [], includesOvermap: false }
        const ownedSubSummary = pendingDeleteNodeId
          ? collectOwnedSubMapsSummary(
              [pendingDeleteNodeId],
              materializedCampaignGraphs,
              activeMapId,
              { hideSecrets: isPlayerEdition }
            )
          : { subMapCount: 0, totalEntityCount: 0, titles: [] }
        const hasOtherMapLinks = linkedSummary.otherInstanceCount > 0
        const nodeLabel = targetNode?.data?.label || 'this entity'
        const subMapNote =
          ownedSubSummary.subMapCount > 0
            ? ` This will also delete its attached nested ${
                ownedSubSummary.subMapCount === 1 ? 'map' : 'maps'
              } (${ownedSubSummary.totalEntityCount} nested ${
                ownedSubSummary.totalEntityCount === 1 ? 'item' : 'items'
              }).`
            : ''
        const baseMessage = hasOtherMapLinks
          ? formatCrossMapDeleteMessage({
              subjectLabel: `"${nodeLabel}"`,
              summary: linkedSummary,
              isInsideSubMap: activeMapStack.length > 0
            })
          : `Are you sure you want to delete "${nodeLabel}" and its attached connections?`
        return (
          <ConfirmModal
            open={pendingDeleteNodeId !== null}
            title={isPlayerEdition ? 'Delete Theory Pin?' : 'Delete Entity?'}
            message={`${baseMessage}${subMapNote}`}
            confirmLabel={
              hasOtherMapLinks
                ? 'Delete From All Maps'
                : isPlayerEdition
                  ? 'Delete Theory Pin'
                  : 'Delete Entity'
            }
            secondaryAction={
              hasOtherMapLinks
                ? {
                    label: 'This Map Only',
                    onClick: () => {
                      if (pendingDeleteNodeId) {
                        deleteNode(pendingDeleteNodeId, { deleteAcrossAllMaps: false })
                      }
                    }
                  }
                : undefined
            }
            onConfirm={() => {
              if (pendingDeleteNodeId) {
                deleteNode(pendingDeleteNodeId, { deleteAcrossAllMaps: hasOtherMapLinks })
              }
            }}
            onCancel={() => setPendingDeleteNodeId(null)}
          />
        )
      })()}

      <ConfirmModal
        open={pendingDeleteEdgeId !== null}
        title="Delete Connection?"
        message="Are you sure you want to delete this connection?"
        confirmLabel="Delete Connection"
        onConfirm={() => {
          if (pendingDeleteEdgeId) deleteEdge(pendingDeleteEdgeId)
        }}
        onCancel={() => setPendingDeleteEdgeId(null)}
      />

      <ConfirmModal
        open={pendingDetachSubMap !== null}
        title="Detach Nested Map?"
        message={
          pendingDetachSubMap
            ? `Detach "${pendingDetachSubMap.title}" from "${pendingDetachSubMap.ownerLabel}"? (You can press Ctrl+Z to undo.)`
            : ''
        }
        confirmLabel="Detach Sub-Map"
        onConfirm={() => {
          if (pendingDetachSubMap) {
            detachSubMap(pendingDetachSubMap.ownerNodeId, pendingDetachSubMap.subMapId)
            setPendingDetachSubMap(null)
            setPoliteSaveAnnouncement('Detached nested map')
          }
        }}
        onCancel={() => setPendingDetachSubMap(null)}
      />

      {(() => {
        const groupNode = pendingDeleteGroupId
          ? nodes.find((n) => n.id === pendingDeleteGroupId)
          : undefined
        const groupMemberIds = pendingDeleteGroupId
          ? nodes
              .filter((n) => n.id === pendingDeleteGroupId || n.data?.groupId === pendingDeleteGroupId)
              .map((n) => n.id)
          : []
        const linkedSummary =
          pendingDeleteGroupId && groupMemberIds.length > 0
            ? findLinkedOccurrencesInOtherMaps(
                groupMemberIds,
                materializedCampaignGraphs,
                activeMapId,
                {
                  onlyPlayerCreated: isPlayerEdition,
                  hideSecrets: isPlayerEdition
                }
              )
            : { otherInstanceCount: 0, otherMapLabels: [], includesOvermap: false }
        const ownedSubSummary =
          pendingDeleteGroupId && groupMemberIds.length > 0
            ? collectOwnedSubMapsSummary(
                groupMemberIds,
                materializedCampaignGraphs,
                activeMapId,
                { hideSecrets: isPlayerEdition }
              )
            : { subMapCount: 0, totalEntityCount: 0, titles: [] }
        const hasOtherMapLinks = linkedSummary.otherInstanceCount > 0
        const subMapNote =
          ownedSubSummary.subMapCount > 0
            ? ` This will also delete ${ownedSubSummary.subMapCount} attached nested ${
                ownedSubSummary.subMapCount === 1 ? 'map' : 'maps'
              } (${ownedSubSummary.totalEntityCount} nested ${
                ownedSubSummary.totalEntityCount === 1 ? 'item' : 'items'
              }).`
            : ''
        const baseMessage = hasOtherMapLinks
          ? formatCrossMapDeleteMessage({
              subjectLabel: `Group "${groupNode?.data?.label || 'Group'}" and its contents`,
              isPlural: true,
              summary: linkedSummary,
              isInsideSubMap: activeMapStack.length > 0
            })
          : "This will delete both the group region frame and every entity inside it (plus their connections). Use 'Ungroup (Keep Entities)' instead if you only want to remove the frame."
        return (
          <ConfirmModal
            open={pendingDeleteGroupId !== null}
            title="Delete Group & Contents?"
            message={`${baseMessage}${subMapNote}`}
            confirmLabel={hasOtherMapLinks ? 'Delete From All Maps' : 'Delete Group & Contents'}
            secondaryAction={
              hasOtherMapLinks
                ? {
                    label: 'This Map Only',
                    onClick: () => {
                      if (pendingDeleteGroupId) {
                        deleteGroupWithContents(pendingDeleteGroupId, {
                          deleteAcrossAllMaps: false
                        })
                      }
                      setPendingDeleteGroupId(null)
                    }
                  }
                : undefined
            }
            onConfirm={() => {
              if (pendingDeleteGroupId) {
                deleteGroupWithContents(pendingDeleteGroupId, {
                  deleteAcrossAllMaps: hasOtherMapLinks
                })
              }
              setPendingDeleteGroupId(null)
            }}
            onCancel={() => setPendingDeleteGroupId(null)}
          />
        )
      })()}

      {(() => {
        const linkedSummary =
          pendingDeleteSelectionIds && pendingDeleteSelectionIds.length > 0
            ? findLinkedOccurrencesInOtherMaps(
                pendingDeleteSelectionIds,
                materializedCampaignGraphs,
                activeMapId,
                { onlyPlayerCreated: isPlayerEdition, hideSecrets: isPlayerEdition }
              )
            : { otherInstanceCount: 0, otherMapLabels: [], includesOvermap: false }
        const ownedSubSummary =
          pendingDeleteSelectionIds && pendingDeleteSelectionIds.length > 0
            ? collectOwnedSubMapsSummary(
                pendingDeleteSelectionIds,
                materializedCampaignGraphs,
                activeMapId,
                { hideSecrets: isPlayerEdition }
              )
            : { subMapCount: 0, totalEntityCount: 0, titles: [] }
        const hasOtherMapLinks = linkedSummary.otherInstanceCount > 0
        const count = pendingDeleteSelectionIds?.length || 0
        const subMapNote =
          ownedSubSummary.subMapCount > 0
            ? ` This will also delete ${ownedSubSummary.subMapCount} attached nested ${
                ownedSubSummary.subMapCount === 1 ? 'map' : 'maps'
              } (${ownedSubSummary.totalEntityCount} nested ${
                ownedSubSummary.totalEntityCount === 1 ? 'item' : 'items'
              }).`
            : ''
        const baseMessage = hasOtherMapLinks
          ? formatCrossMapDeleteMessage({
              subjectLabel: `Some of these ${count} selected items`,
              isPlural: true,
              summary: linkedSummary,
              isInsideSubMap: activeMapStack.length > 0
            })
          : `Are you sure you want to delete all ${count} selected items and their connections?`
        return (
          <ConfirmModal
            open={pendingDeleteSelectionIds !== null}
            title="Delete Selected Items?"
            message={`${baseMessage}${subMapNote}`}
            confirmLabel={hasOtherMapLinks ? 'Delete From All Maps' : 'Delete Selected'}
            secondaryAction={
              hasOtherMapLinks
                ? {
                    label: 'This Map Only',
                    onClick: () => {
                      if (pendingDeleteSelectionIds) {
                        batchDeleteNodes(pendingDeleteSelectionIds, {
                          deleteAcrossAllMaps: false
                        })
                      }
                      setPendingDeleteSelectionIds(null)
                    }
                  }
                : undefined
            }
            onConfirm={() => {
              if (pendingDeleteSelectionIds) {
                batchDeleteNodes(pendingDeleteSelectionIds, {
                  deleteAcrossAllMaps: hasOtherMapLinks
                })
              }
              setPendingDeleteSelectionIds(null)
            }}
            onCancel={() => setPendingDeleteSelectionIds(null)}
          />
        )
      })()}

      {(() => {
        const targetGroup = pendingUngroupId
          ? nodes.find((n) => n.id === pendingUngroupId)
          : undefined
        const ownedSummary = pendingUngroupId
          ? collectOwnedSubMapsSummary(
              [pendingUngroupId],
              materializedCampaignGraphs,
              activeMapId,
              { hideSecrets: isPlayerEdition }
            )
          : { subMapCount: 0, totalEntityCount: 0, titles: [] }
        const groupLabel = targetGroup?.data?.label || 'Group'
        const mapDesc =
          ownedSummary.subMapCount > 1
            ? `its ${ownedSummary.subMapCount} attached nested maps (${ownedSummary.totalEntityCount} nested ${
                ownedSummary.totalEntityCount === 1 ? 'item' : 'items'
              })`
            : `its attached nested map "${ownedSummary.titles[0] || `${groupLabel}'s Map`}" (${
                ownedSummary.totalEntityCount
              } nested ${ownedSummary.totalEntityCount === 1 ? 'item' : 'items'})`
        return (
          <ConfirmModal
            open={pendingUngroupId !== null}
            title={ownedSummary.subMapCount > 1 ? 'Ungroup & Remove Nested Maps?' : 'Ungroup & Remove Nested Map?'}
            message={`Ungrouping "${groupLabel}" will keep its member entities on this map, but will remove ${mapDesc}. (You can press Ctrl+Z to undo.)`}
            confirmLabel={ownedSummary.subMapCount > 1 ? 'Ungroup & Remove Maps' : 'Ungroup & Remove Map'}
            onConfirm={() => {
              if (pendingUngroupId) {
                ungroupNodes(pendingUngroupId)
              }
              setPendingUngroupId(null)
            }}
            onCancel={() => setPendingUngroupId(null)}
          />
        )
      })()}

      {(() => {
        const packGroup = pendingPackGroupId
          ? nodes.find((n) => n.id === pendingPackGroupId)
          : undefined
        const groupLabel = packGroup?.data?.label || 'Group'
        const packStats = packGroup
          ? inspectGroupPackPreview({
              groupNode: packGroup,
              activeNodes: nodes,
              activeEdges: edges,
              hideSecrets: isPlayerEdition
            })
          : {
              memberCount: 0,
              internalEdgeCount: 0,
              externalEdgeCount: 0,
              externallyConnectedMemberCount: 0
            }
        return (
          <PackGroupSubMapModal
            open={pendingPackGroupId !== null && Boolean(packGroup)}
            groupLabel={groupLabel}
            stats={packStats}
            onCancel={() => setPendingPackGroupId(null)}
            onConfirm={({ mode, externalEdgesBehavior, title, playerVisible }) => {
              if (pendingPackGroupId) {
                const res = createGroupSubMapFromMembers(pendingPackGroupId, {
                  mode,
                  externalEdgesBehavior,
                  title,
                  playerVisible,
                  autoEnter: true
                })
                if (res) {
                  setPoliteSaveAnnouncement(
                    mode === 'pack-move'
                      ? `Moved members into ${title}${
                          res.rewiredEdgeCount > 0
                            ? ` (${res.rewiredEdgeCount} external connections re-attached onto group)`
                            : ''
                        }${
                          res.keptLinkedCount > 0
                            ? ` (${res.keptLinkedCount} externally connected members kept linked on Overmap)`
                            : ''
                        }`
                      : `Created ${mode === 'seed-linked' ? 'linked' : 'independent'} nested map "${title}" with ${res.memberCount} members`
                  )
                }
              }
              setPendingPackGroupId(null)
            }}
          />
        )
      })()}

      <NativeModal
        open={showLoadDemoConfirm}
        onClose={() => setShowLoadDemoConfirm(false)}
        title="Load Showcase Campaign Map"
        maxWidthClass="max-w-lg"
      >
        <div className="flex flex-col gap-3 text-xs">
          <p className="text-slate-600 dark:text-slate-300">
            Choose a canonized showcase campaign to replace the current unsaved workspace and explore the full Dice Chaos Connections toolset:
          </p>

          {/* Lord of the Rings: War of the Ring Premier Showcase Card */}
          <button
            type="button"
            data-testid="dcc-showcase-load-lotr"
            onClick={() => void handleLoadShowcaseDemo('lotr')}
            className="text-left p-3.5 rounded-xl border border-rose-500/45 bg-rose-500/10 hover:bg-rose-500/18 dark:bg-rose-500/12 dark:hover:bg-rose-500/20 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[13px] text-slate-900 dark:text-rose-100 flex items-center gap-1.5">
                <Sparkles size={14} className="text-rose-500" aria-hidden="true" />
                The Lord of the Rings: War of the Ring
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-900 dark:text-rose-200 text-[10px] font-bold uppercase tracking-wider">
                Premier Showcase
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              The Red Book of Westmarch chronicling the entire War of the Ring: 8 territorial realms across all 7 frame shapes, 37 nested POV &amp; realm sub-maps reaching 4 inception levels deep, 70+ pinned Lore Boxes, named facet &amp; proxy meta-edges, 24 bespoke SVGs, and 8 chronological chapters.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px] font-semibold text-rose-800 dark:text-rose-300">
              <span className="px-1.5 py-0.5 rounded bg-rose-500/15">8 Realms (All 7 Shapes)</span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/15">37 Nested Maps (4 Levels)</span>
              <span className="px-1.5 py-0.5 rounded bg-rose-500/15">8 Chapters &amp; Bookmarks</span>
            </div>
          </button>

          {/* Dune: Imperium of Arrakis Flagship Showcase Card */}
          <button
            type="button"
            data-testid="dcc-showcase-load-dune"
            onClick={() => void handleLoadShowcaseDemo('dune')}
            className="text-left p-3.5 rounded-xl border border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/18 dark:bg-amber-500/12 dark:hover:bg-amber-500/20 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[13px] text-slate-900 dark:text-amber-100 flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-500" aria-hidden="true" />
                Dune: Chronicles of Muad&apos;Dib (Dune &amp; Messiah)
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-amber-900 dark:text-amber-200 text-[10px] font-bold uppercase tracking-wider">
                Full Showcase
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Princess Irulan&apos;s archival chronicle spanning Dune through the Stone Burner and Blind Walk: 7 polygon territorial frames, pinned Entity &amp; Connection Lore Boxes, 30 nested multi-POV &amp; secret maps up to 3 levels deep across all 4 themes, 22 bespoke SVGs, and 7 chronological chapters.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15">7 Territories</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15">30 Nested Maps (3 Levels)</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15">4 Themes</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15">7 Book Chapters</span>
            </div>
          </button>

          {/* The Hobbit: Eve of Five Armies Flagship Showcase Card */}
          <button
            type="button"
            data-testid="dcc-showcase-load-hobbit"
            onClick={() => void handleLoadShowcaseDemo('hobbit')}
            className="text-left p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/15 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[13px] text-slate-900 dark:text-slate-100">
                The Hobbit: Eve of Five Armies
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                Classic Showcase
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              43-node campaign showcase: 36 characters &amp; realms + all 7 territorial group frame shapes with full-bleed backdrops, 8 nested maps (7 Character POVs + 1 Group Nested Map) across all 4 canvas themes, labeled perimeter &amp; edge-label ports, and 4 timeline checkpoints.
            </p>
          </button>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowLoadDemoConfirm(false)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-200/80 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </NativeModal>

      <NativeModal
        open={showNewMapConfirm}
        onClose={() => setShowNewMapConfirm(false)}
        title="Start New Blank Map?"
        maxWidthClass="max-w-sm"
      >
        <div className="flex flex-col gap-3 text-xs">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You have unsaved changes on this canvas. Starting a new blank map will discard your
            unsaved workspace changes.
          </p>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowNewMapConfirm(false)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-200/80 dark:bg-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="dcc-confirm-new-blank-map"
              onClick={() => {
                setShowNewMapConfirm(false)
                void executeResetBlankMap()
              }}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              Discard &amp; Start Blank
            </button>
          </div>
        </div>
      </NativeModal>

      <UpdateModal
        open={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        state={updateState}
        isDirty={isDirty}
        autoCheckEnabled={autoCheckUpdates}
        skippedVersion={skippedUpdateVersion}
        hasElectronUpdaterApi={hasElectronUpdaterApi}
        onToggleAutoCheck={handleToggleAutoCheckUpdates}
        onCheckNow={() => void handleCheckForUpdatesNow()}
        onDownloadNow={() => void handleDownloadUpdateNow()}
        onInstallNow={() => void handleInstallUpdateNow()}
        onSaveAndInstall={handleSaveAndInstallUpdate}
        onOpenReleasePage={handleOpenUpdateReleasePage}
        onSkipVersion={handleSkipUpdateVersion}
      />

      <UpdateToast
        open={Boolean(
          updateState.availableVersion &&
            (updateState.phase === 'available' || updateState.phase === 'downloaded') &&
            skippedUpdateVersion !== updateState.availableVersion &&
            dismissedToastKey !== `${updateState.phase}:${updateState.availableVersion}` &&
            !isPlayerView &&
            !isPlayerEdition
        )}
        suppressed={
          showHelpModal ||
          showShareModal ||
          showImportModal ||
          showHealthModal ||
          showCommandPalette ||
          showUpdateModal ||
          showLoadDemoConfirm ||
          showNewMapConfirm ||
          duplicateModalState !== null ||
          portalPickerState !== null ||
          pendingSpotlightReveal !== null ||
          pendingDeleteNodeId !== null ||
          pendingDeleteEdgeId !== null ||
          pendingDeleteGroupId !== null ||
          pendingUngroupId !== null ||
          pendingPackGroupId !== null ||
          pendingDeleteSelectionIds !== null ||
          pendingDetachSubMap !== null ||
          pendingSubMapImport !== null
        }
        version={updateState.availableVersion || ''}
        phase={updateState.phase === 'downloaded' ? 'downloaded' : 'available'}
        canSelfInstall={hasElectronUpdaterApi && updateState.installMode === 'auto'}
        onOpenModal={() => handleOpenUpdateModal(false)}
        onSkipVersion={() => {
          if (updateState.availableVersion) {
            handleSkipUpdateVersion(updateState.availableVersion)
          }
        }}
        onDismiss={() => {
          if (updateState.availableVersion) {
            setDismissedToastKey(`${updateState.phase}:${updateState.availableVersion}`)
          }
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowCanvas />
    </ReactFlowProvider>
  )
}
