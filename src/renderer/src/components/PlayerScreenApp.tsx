import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
  ReactFlow,
  Controls,
  MiniMap,
  ConnectionMode,
  ReactFlowProvider,
  useReactFlow,
  EdgeProps
} from '@xyflow/react'
import { useStore } from '../store/useStore'
import {
  CanvasTheme,
  DndEdge,
  FieldDiffEntry,
  MapStackFrame,
  PlayerWindowCommand,
  PlayerWindowStatePayload
} from '../types'
import EntityNode from './nodes/EntityNode'
import GroupNode, { resolveGroupTint } from './nodes/GroupNode'
import PortalNode from './nodes/PortalNode'
import { EdgeLabelProxyNode } from './nodes/EdgeLabelProxyNode'
import LoreCalloutNode from './nodes/LoreCalloutNode'
import CustomEdge from './edges/CustomEdge'
import LoreTetherEdge from './edges/LoreTetherEdge'
import { SharedEdgeMarkers } from './edges/SharedEdgeMarkers'
import { FastCanvasGrid } from './FastCanvasGrid'
import Legend from './Legend'
import PlayerInspector from './PlayerInspector'
import MapBreadcrumbBar from './MapBreadcrumbBar'
import AtlasNavigatorDrawer from './AtlasNavigatorDrawer'
import TimelineBar, { SessionTimelineTray } from './TimelineBar'
import BookmarksBar from './BookmarksBar'
import CommandPaletteModal, { QuickCommandAction } from './CommandPaletteModal'
import SpotlightOverlay from './SpotlightOverlay'
import { AppLogoIcon } from './AppLogoIcon'
import {
  computeEdgeDiffFields,
  computeNodeDiffFields,
  computeSnapshotDiff
} from '../utils/campaignSerializer'
import {
  collectAccessibleMaps,
  collectAllMapNodes,
  findGlobalNodeById,
  findIncomingPortals,
  findMapPathBySubMapId,
  getVisibleAttachedSubMaps,
  hydrateMapNodesWithCanonical,
  buildCanonicalEntityIndex,
  IncomingPortalRef,
  materializeCampaignGraphs
} from '../utils/subMapPipeline'
import {
  computeSiblingPovDiff,
  diffStatusForPovEdge,
  diffStatusForPovNode
} from '../utils/siblingPovDiff'
import { OTHER_EDGE_FILTER_KEY } from '../utils/edgeFilters'
import { normalizeHexColor } from '../utils/colorUtils'
import { computeVisibleGraph, resolveNodeSize } from '../utils/graphPipeline'
import { parseLoreNodeId } from '../utils/loreCalloutUtils'
import {
  getEdgeLabelSizeVersion,
  getMeasuredEdgeLabelSize,
  subscribeEdgeLabelSizes
} from '../utils/edgeLabelMetrics'
import {
  CanvasPerfMode,
  PERF_MODE_STORAGE_KEY,
  applyPerfModeAttribute,
  loadSavedPerfMode,
  sanitizePerfMode,
  shouldVirtualizeViewport
} from '../utils/perfMode'
import {
  Search,
  X,
  Moon,
  Sun,
  Palette,
  Maximize2,
  Minimize2,
  LocateFixed,
  Sparkles,
  MonitorPlay,
  Map as MapIcon,
  ChevronUp,
  ChevronDown,
  GitCompareArrows,
  ArrowRightLeft,
  CornerUpLeft
} from 'lucide-react'

const ReadOnlyEdgeProxyNode = memo(function ReadOnlyEdgeProxyNode(props: any) {
  return <EdgeLabelProxyNode {...props} isReadOnlyOverride />
})

const ReadOnlyLoreCalloutNode = memo(function ReadOnlyLoreCalloutNode(props: any) {
  return <LoreCalloutNode {...props} isReadOnlyOverride />
})

const ReadOnlyLoreTetherEdge = memo(function ReadOnlyLoreTetherEdge(props: EdgeProps<DndEdge>) {
  return <LoreTetherEdge {...props} isReadOnlyOverride />
})

const nodeTypes = {
  entity: EntityNode,
  groupRegion: GroupNode,
  portal: PortalNode,
  edgeProxy: ReadOnlyEdgeProxyNode,
  loreCallout: ReadOnlyLoreCalloutNode
}

const edgeTypes = {
  dndEdge: CustomEdge,
  loreTether: ReadOnlyLoreTetherEdge
}

const THEME_LABELS: Record<CanvasTheme, string> = {
  modern: 'Modern Studio',
  arcane: 'Dark Arcane',
  parchment: 'Parchment & Ink',
  corkboard: 'Detective Corkboard'
}

function PlayerScreenCanvas() {
  const { fitView, setCenter, getNodes } = useReactFlow()
  const {
    campaignTitle,
    canvasTheme,
    setCanvasTheme,
    nodes,
    edges,
    rootNodes,
    rootEdges,
    subMaps,
    activeMapStack,
    enterSubMap,
    switchSiblingSubMap,
    navigateMapStackTo,
    navigateToMapPath,
    portalReturnStack,
    returnFromPortal,
    snapshots,
    cameraBookmarks,
    activeSnapshotId,
    showSnapshotDiff,
    diffTargetSnapshotId,
    onNodesChange,
    onEdgesChange,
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
    selectedLoreBoxId,
    setSelectedLoreBoxId
  } = useStore()

  const [hasReceivedSync, setHasReceivedSync] = useState(false)
  const [degrees, setDegrees] = useState<number | ''>('')
  const [degreeMode, setDegreeMode] = useState<'fade' | 'hide'>('fade')
  const [focusWebCollapsed, setFocusWebCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMatchIndex, setSearchMatchIndex] = useState(0)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showMiniMap, setShowMiniMap] = useState(false)
  const [showAtlasDrawer, setShowAtlasDrawer] = useState(false)
  const [compareSiblingMapId, setCompareSiblingMapId] = useState<string | null>(null)
  const [compareDimUnchanged, setCompareDimUnchanged] = useState(true)
  const [perfMode, setPerfMode] = useState<CanvasPerfMode>(loadSavedPerfMode)
  const mapWrapperRef = useRef<HTMLDivElement>(null)
  const moveEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [timelineExpanded, setTimelineExpanded] = useState(false)
  const [previewSelection, setPreviewSelection] = useState<{
    nodeId?: string
    edgeId?: string
  } | null>(null)

  const [spotlightTarget, setSpotlightTarget] = useState<{
    targetType: 'node' | 'edge'
    id: string
  } | null>(null)
  const [mysterySpotlight, setMysterySpotlight] = useState<{
    portrait: string
    subtitle?: string
  } | null>(null)
  const [showSpotlightCard, setShowSpotlightCard] = useState(false)

  const hasFittedInitialRef = useRef(false)
  const localThemeOverrideRef = useRef(false)
  const userMovedSinceSyncRef = useRef(false)
  const syncFitGenRef = useRef(0)
  const syncFitTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  // Mirror DM window performance preference live via localStorage
  useEffect(() => {
    applyPerfModeAttribute(perfMode)
  }, [perfMode])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === PERF_MODE_STORAGE_KEY) {
        setPerfMode(sanitizePerfMode(e.newValue))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
      if (moveEndTimerRef.current) clearTimeout(moveEndTimerRef.current)
      for (const t of syncFitTimersRef.current) clearTimeout(t)
      syncFitTimersRef.current = []
    }
  }, [])

  const handleViewportMoveStart = useCallback((event: MouseEvent | TouchEvent | null) => {
    if (event) {
      userMovedSinceSyncRef.current = true
    }
    if (moveEndTimerRef.current) {
      clearTimeout(moveEndTimerRef.current)
      moveEndTimerRef.current = null
    }
    mapWrapperRef.current?.classList.add('dcc-viewport-moving')
  }, [])

  const scheduleSettledFitView = useCallback(
    (padding = 0.14, maxZoom = 1.15) => {
      for (const t of syncFitTimersRef.current) clearTimeout(t)
      syncFitTimersRef.current = []
      const gen = ++syncFitGenRef.current
      userMovedSinceSyncRef.current = false

      const computeExtent = () => {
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
          const w = mw || n.width || 225
          const h = mh || n.height || 88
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

      let initialExtent: ReturnType<typeof computeExtent> = null
      const t1 = setTimeout(() => {
        if (syncFitGenRef.current !== gen || userMovedSinceSyncRef.current) return
        initialExtent = computeExtent()
        fitView({ padding, maxZoom, duration: 240 })
      }, 90)
      const t2 = setTimeout(() => {
        if (syncFitGenRef.current !== gen || userMovedSinceSyncRef.current) return
        const settled = computeExtent()
        if (!settled) return
        if (!initialExtent) {
          fitView({ padding, maxZoom, duration: 180 })
          return
        }
        const wDelta = Math.abs(settled.w - initialExtent.w) / initialExtent.w
        const hDelta = Math.abs(settled.h - initialExtent.h) / initialExtent.h
        const xDelta = Math.abs(settled.minX - initialExtent.minX) / initialExtent.w
        const yDelta = Math.abs(settled.minY - initialExtent.minY) / initialExtent.h
        if (initialExtent.unmeasured > 0 || wDelta > 0.06 || hDelta > 0.06 || xDelta > 0.06 || yDelta > 0.06) {
          fitView({ padding, maxZoom, duration: 180 })
        }
      }, 340)
      syncFitTimersRef.current = [t1, t2]
    },
    [fitView, getNodes]
  )

  const handleViewportMoveEnd = useCallback(() => {
    if (moveEndTimerRef.current) clearTimeout(moveEndTimerRef.current)
    moveEndTimerRef.current = setTimeout(() => {
      moveEndTimerRef.current = null
      mapWrapperRef.current?.classList.remove('dcc-viewport-moving')
    }, 120)
  }, [])

  const isSnapshotPreview = activeSnapshotId !== null

  // Immediately wipe any starter DM state before first paint/sync
  useEffect(() => {
    useStore.setState({
      past: [],
      future: [],
      campaignEdition: 'player',
      isPlayerView: true,
      campaignTitle: 'Waiting for DM Screen...',
      nodes: [],
      edges: [],
      rootNodes: [],
      rootEdges: [],
      subMaps: {},
      activeMapStack: [],
      snapshots: [],
      cameraBookmarks: [],
      activeSnapshotId: null,
      showSnapshotDiff: false,
      diffTargetSnapshotId: 'live'
    })
  }, [])

  // Reset snapshot preview selection when switching checkpoints
  useEffect(() => {
    setPreviewSelection(null)
  }, [activeSnapshotId])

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

  // Follow system color-scheme if not manually pinned
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = (e: MediaQueryListEvent) => {
      try {
        const override = localStorage.getItem('color-scheme')
        if (!override) setDarkModeFromSystem(e.matches)
      } catch {
        setDarkModeFromSystem(e.matches)
      }
    }
    mql.addEventListener('change', onSystemChange)
    return () => mql.removeEventListener('change', onSystemChange)
  }, [setDarkModeFromSystem])

  const centerOnSpotlight = useCallback(
    (targetType: 'node' | 'edge', id: string) => {
      const st = useStore.getState()
      if (targetType === 'node') {
        const target = st.nodes.find((n) => n.id === id)
        if (!target) return
        const { w, h } = resolveNodeSize(target)
        const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
        setCenter(target.position.x + w / 2, target.position.y + h / 2, {
          zoom: isGroup ? 0.92 : 1.2,
          duration: 480
        })
      } else {
        const edge = st.edges.find((e) => e.id === id)
        if (!edge) return
        const s = st.nodes.find((n) => n.id === edge.source)
        const t = st.nodes.find((n) => n.id === edge.target)
        if (s && t) {
          const { w: sw, h: sh } = resolveNodeSize(s)
          const { w: tw, h: th } = resolveNodeSize(t)
          const sx = s.position.x + sw / 2
          const sy = s.position.y + sh / 2
          const tx = t.position.x + tw / 2
          const ty = t.position.y + th / 2
          setCenter((sx + tx) / 2, (sy + ty) / 2, {
            zoom: 1.12,
            duration: 480
          })
        }
      }
    },
    [setCenter]
  )

  // Subscribe to sanitized DM state & camera/spotlight commands, then signal mounted
  useEffect(() => {
    if (!window.api?.onPlayerWindowState) return

    const offState = window.api.onPlayerWindowState((payload: PlayerWindowStatePayload) => {
      if (!payload) return
      useStore.setState((prev) => {
        const selectedNodeIds = new Set(prev.nodes.filter((n) => n.selected).map((n) => n.id))
        const selectedEdgeIds = new Set(prev.edges.filter((e) => e.selected).map((e) => e.id))

        const nextVisibleTypes = { ...prev.visibleTypes }
        ;(payload.customEntityTypes || []).forEach((ct) => {
          if (nextVisibleTypes[ct.label] === undefined) {
            nextVisibleTypes[ct.label] = true
          }
        })

        const nextVisibleEdges: Record<string, boolean> = {
          [OTHER_EDGE_FILTER_KEY]: prev.visibleEdgeTypes[OTHER_EDGE_FILTER_KEY] ?? true,
          ...prev.visibleEdgeTypes
        }
        ;(payload.connectionPresets || []).forEach((p) => {
          if (nextVisibleEdges[p.label] === undefined) {
            nextVisibleEdges[p.label] = true
          }
        })

        const keepSnapshotId =
          prev.activeSnapshotId &&
          (payload.snapshots || []).some((s) => s.id === prev.activeSnapshotId)
            ? prev.activeSnapshotId
            : null

        const nextSubMaps = payload.subMaps || {}
        const nextRootNodes = payload.nodes || []
        const nextRootEdges = payload.edges || []

        // Keep player's active sub-map stack if every frame is still public & present; otherwise return to Overmap
        const validStack: MapStackFrame[] = []
        let checkParentNodes = nextRootNodes
        for (const frame of prev.activeMapStack || []) {
          const owner = checkParentNodes.find((n) => n.id === frame.ownerNodeId)
          const sm = nextSubMaps[frame.subMapId]
          if (!owner || !sm || !sm.playerVisible) break
          validStack.push({
            ...frame,
            ownerLabel: owner.data.label || frame.ownerLabel,
            ownerIsGroup: owner.type === 'groupRegion' || Boolean(owner.data?.isGroup),
            ...(owner.data?.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
          })
          checkParentNodes = sm.nodes || []
        }

        const canonicalIdx = buildCanonicalEntityIndex({
          rootNodes: nextRootNodes,
          rootEdges: nextRootEdges,
          subMaps: nextSubMaps
        })
        const activeSub =
          validStack.length > 0 ? nextSubMaps[validStack[validStack.length - 1].subMapId] : null
        const activeRawNodes = activeSub
          ? hydrateMapNodesWithCanonical(activeSub.nodes || [], canonicalIdx)
          : nextRootNodes
        const activeRawEdges = activeSub ? activeSub.edges || [] : nextRootEdges

        return {
          campaignEdition: 'player',
          isPlayerView: true,
          campaignTitle: payload.campaignTitle || 'Campaign Map',
          rootCanvasTheme: payload.canvasTheme,
          canvasTheme: localThemeOverrideRef.current
            ? prev.canvasTheme
            : activeSub?.canvasTheme || payload.canvasTheme,
          rootNodes: nextRootNodes,
          rootEdges: nextRootEdges,
          subMaps: nextSubMaps,
          activeMapStack: validStack,
          nodes: activeRawNodes.map((n) => ({
            ...n,
            selected: selectedNodeIds.has(n.id)
          })),
          edges: activeRawEdges.map((e) => ({
            ...e,
            selected: selectedEdgeIds.has(e.id)
          })),
          connectionPresets: payload.connectionPresets || [],
          customEntityTypes: payload.customEntityTypes || [],
          customMetaVerbs: payload.customMetaVerbs || [],
          snapshots: payload.snapshots || [],
          cameraBookmarks: payload.cameraBookmarks || [],
          activeSnapshotId: keepSnapshotId,
          visibleTypes: nextVisibleTypes,
          visibleEdgeTypes: nextVisibleEdges,
          visibleMetaVerbs: payload.visibleMetaVerbs || {},
          soloMetaVerb: payload.soloMetaVerb ?? null
        }
      })

      setHasReceivedSync(true)
      if (!hasFittedInitialRef.current && (payload.nodes?.length || 0) > 0) {
        hasFittedInitialRef.current = true
        requestAnimationFrame(() => {
          fitView({ padding: 0.16, duration: 350 })
        })
      }
    })

    const offCommand = window.api.onPlayerWindowCommand((cmd: PlayerWindowCommand) => {
      if (!cmd) return
      if (cmd.type === 'syncCenter') {
        useStore.getState().setActiveSnapshot(null)
        setCenter(cmd.centerX, cmd.centerY, { zoom: cmd.zoom, duration: 450 })
      } else if (cmd.type === 'spotlight') {
        useStore.getState().setActiveSnapshot(null)
        setMysterySpotlight(null)
        setSpotlightTarget({ targetType: cmd.targetType, id: cmd.id })
        setShowSpotlightCard(true)
        requestAnimationFrame(() => {
          centerOnSpotlight(cmd.targetType, cmd.id)
        })
      } else if (cmd.type === 'mysteryPortrait') {
        useStore.getState().setActiveSnapshot(null)
        setSpotlightTarget(null)
        setMysterySpotlight({ portrait: cmd.portrait, subtitle: cmd.subtitle })
        setShowSpotlightCard(true)
      } else if (cmd.type === 'clearSpotlight') {
        setSpotlightTarget(null)
        setMysterySpotlight(null)
        setShowSpotlightCard(false)
      } else if (cmd.type === 'navigateMap') {
        useStore.getState().setActiveSnapshot(null)
        useStore.getState().navigateToMapPath(cmd.mapStack || [])
        scheduleSettledFitView(0.14, 1.15)
      }
    })

    window.api.notifyPlayerWindowMounted?.()

    return () => {
      offState()
      offCommand()
    }
  }, [fitView, setCenter, centerOnSpotlight, scheduleSettledFitView])

  // Listen for canonical Overmap jump clicks from linked card pills
  useEffect(() => {
    const onJumpCanonical = (e: Event) => {
      const canonicalNodeId = (e as CustomEvent<{ canonicalNodeId?: string }>).detail
        ?.canonicalNodeId
      if (!canonicalNodeId) return
      const st = useStore.getState()
      const graphs = materializeCampaignGraphs(st)
      const ref = findGlobalNodeById(graphs, canonicalNodeId, true)
      if (!ref) return
      st.navigateToMapPath(ref.mapPath, ref.node.id)
      requestAnimationFrame(() => {
        const cur = useStore.getState().nodes.find((n) => n.id === ref.node.id)
        if (cur) {
          const { w, h } = resolveNodeSize(cur)
          setCenter(cur.position.x + w / 2, cur.position.y + h / 2, { zoom: 1.15, duration: 420 })
        }
      })
    }
    const onWarpPortal = (e: Event) => {
      const detail = (
        e as CustomEvent<{ targetSubMapId?: string; targetNodeId?: string }>
      ).detail
      if (!detail?.targetSubMapId) return
      const res = useStore
        .getState()
        .warpToPortalTarget(detail.targetSubMapId, detail.targetNodeId)
      if (!res.ok) return
      if (res.focusNodeId) {
        requestAnimationFrame(() => {
          const cur = useStore.getState().nodes.find((n) => n.id === res.focusNodeId)
          if (cur) {
            const { w, h } = resolveNodeSize(cur)
            setCenter(cur.position.x + w / 2, cur.position.y + h / 2, {
              zoom: 1.1,
              duration: 380
            })
          }
        })
      } else {
        scheduleSettledFitView(0.14, 1.15)
      }
    }
    window.addEventListener('dcc:jump-canonical-node', onJumpCanonical)
    window.addEventListener('dcc:warp-portal', onWarpPortal)
    return () => {
      window.removeEventListener('dcc:jump-canonical-node', onJumpCanonical)
      window.removeEventListener('dcc:warp-portal', onWarpPortal)
    }
  }, [setCenter, scheduleSettledFitView])

  // Keyboard shortcuts on Player Screen (Ctrl+K/Ctrl+F search, M MiniMap, F11 fullscreen, Esc exit)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'

      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'f')
      ) {
        e.preventDefault()
        setShowCommandPalette(true)
        return
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'm'
      ) {
        e.preventDefault()
        setShowAtlasDrawer((v) => !v)
        return
      }
      if (e.key === 'F11') {
        e.preventDefault()
        window.api.toggleWindowFullscreen?.().then((r) => setIsFullscreen(Boolean(r?.isFullScreen)))
        return
      }
      if (isTyping) return

      if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setShowMiniMap((v) => !v)
      } else if (e.key === 'Escape' && !showCommandPalette && !showSpotlightCard) {
        if (isSnapshotPreview) {
          useStore.getState().setActiveSnapshot(null)
        } else if (searchQuery) {
          setSearchQuery('')
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isSnapshotPreview, showSpotlightCard, showCommandPalette, searchQuery])

  const navigateToNode = useCallback(
    (nodeId: string) => {
      const sourceList =
        activeSnapshotId !== null
          ? snapshots.find((s) => s.id === activeSnapshotId)?.nodes || nodes
          : nodes
      const target = sourceList.find((n) => n.id === nodeId)
      if (!target) return

      const w = target.measured?.width || 210
      const h = target.measured?.height || 64
      setCenter(target.position.x + w / 2, target.position.y + h / 2, {
        zoom: 1.15,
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
        const sx = s.position.x + (s.measured?.width || 205) / 2
        const sy = s.position.y + (s.measured?.height || 60) / 2
        const tx = t.position.x + (t.measured?.width || 205) / 2
        const ty = t.position.y + (t.measured?.height || 60) / 2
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

  const memoizedNodeTypes = useMemo(() => nodeTypes, [])
  const memoizedEdgeTypes = useMemo(() => edgeTypes, [])

  const activeSnapshot = useMemo(
    () => (activeSnapshotId ? snapshots.find((s) => s.id === activeSnapshotId) || null : null),
    [activeSnapshotId, snapshots]
  )

  const playerActiveMapIdEarly =
    activeMapStack.length > 0 ? activeMapStack[activeMapStack.length - 1].subMapId : null

  const isSubMapAbsentInSnapshot = Boolean(
    activeSnapshot && playerActiveMapIdEarly && !activeSnapshot.subMaps?.[playerActiveMapIdEarly]
  )

  const scopedActiveSnapshot = useMemo(() => {
    if (!activeSnapshot) return null
    if (!playerActiveMapIdEarly) return activeSnapshot
    const snapSub = activeSnapshot.subMaps?.[playerActiveMapIdEarly]
    return {
      ...activeSnapshot,
      nodes: snapSub?.nodes || [],
      edges: snapSub?.edges || []
    }
  }, [activeSnapshot, playerActiveMapIdEarly])

  const diffCompareTarget = useMemo(() => {
    if (diffTargetSnapshotId !== 'live') {
      const targetSnap = snapshots.find(
        (s) => s.id === diffTargetSnapshotId && s.playerVisible !== false
      )
      if (targetSnap && targetSnap.id !== activeSnapshotId) {
        const targetSub = playerActiveMapIdEarly
          ? targetSnap.subMaps?.[playerActiveMapIdEarly]
          : undefined
        return {
          nodes: playerActiveMapIdEarly ? targetSub?.nodes || [] : targetSnap.nodes,
          edges: playerActiveMapIdEarly ? targetSub?.edges || [] : targetSnap.edges,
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
  }, [diffTargetSnapshotId, snapshots, activeSnapshotId, playerActiveMapIdEarly, nodes, edges])

  const { baseNodes, baseEdges, diffStats } = useMemo(() => {
    if (!scopedActiveSnapshot) {
      return { baseNodes: nodes, baseEdges: edges, diffStats: null }
    }
    if (showSnapshotDiff) {
      const diff = computeSnapshotDiff(
        scopedActiveSnapshot,
        diffCompareTarget.nodes,
        diffCompareTarget.edges,
        true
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
  }, [scopedActiveSnapshot, showSnapshotDiff, diffCompareTarget, nodes, edges, previewSelection])

  const playerGraphsMemo = useMemo(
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

  const accessibleSubMapIds = useMemo(() => {
    const entries = collectAccessibleMaps(playerGraphsMemo, true)
    const s = new Set<string>()
    for (const entry of entries) {
      if (entry.mapId) s.add(entry.mapId)
    }
    return s
  }, [playerGraphsMemo])

  const playerActiveMapId =
    activeMapStack.length > 0 ? activeMapStack[activeMapStack.length - 1].subMapId : null
  const playerActiveSubMap = playerActiveMapId ? playerGraphsMemo.subMaps[playerActiveMapId] || null : null

  const playerSiblingSubMaps = useMemo(() => {
    if (activeMapStack.length === 0) return []
    const top = activeMapStack[activeMapStack.length - 1]
    const parentList =
      activeMapStack.length > 1
        ? playerGraphsMemo.subMaps[activeMapStack[activeMapStack.length - 2].subMapId]?.nodes || []
        : playerGraphsMemo.rootNodes
    const owner = parentList.find((n) => n.id === top.ownerNodeId)
    return getVisibleAttachedSubMaps(owner?.data, playerGraphsMemo.subMaps, true).map(
      ({ subMap, visibleNodeCount }) => ({
        id: subMap.id,
        title: subMap.title?.trim() || `${top.ownerLabel}'s Map`,
        count: visibleNodeCount,
        playerVisible: Boolean(subMap.playerVisible),
        lensTag: subMap.lensTag,
        lensColor: subMap.lensColor
      })
    )
  }, [activeMapStack, playerGraphsMemo])

  const playerAllComparableSubMaps = useMemo(() => {
    if (!playerActiveMapId) return []
    return collectAccessibleMaps(playerGraphsMemo, true)
      .filter((m) => m.mapId !== null && m.mapId !== playerActiveMapId)
      .map((m) => {
        const doc = playerGraphsMemo.subMaps[m.mapId!]
        const ownerLabel =
          m.mapPath.length > 0 ? m.mapPath[m.mapPath.length - 1].ownerLabel : 'Overmap'
        return {
          id: m.mapId!,
          title: doc?.title?.trim() || m.mapLabel,
          ownerLabel,
          lensTag: doc?.lensTag,
          isSibling: playerSiblingSubMaps.some((s) => s.id === m.mapId)
        }
      })
  }, [playerActiveMapId, playerGraphsMemo, playerSiblingSubMaps])

  const playerIncomingPortals = useMemo(
    () =>
      playerActiveMapId
        ? findIncomingPortals(playerGraphsMemo, playerActiveMapId, true)
        : [],
    [playerGraphsMemo, playerActiveMapId]
  )

  const preservePlayerCompareIdRef = useRef<string | null>(null)
  useEffect(() => {
    if (isSnapshotPreview || !playerActiveMapId) {
      preservePlayerCompareIdRef.current = null
      if (compareSiblingMapId) setCompareSiblingMapId(null)
      return
    }
    if (preservePlayerCompareIdRef.current) {
      const next = preservePlayerCompareIdRef.current
      preservePlayerCompareIdRef.current = null
      if (next !== playerActiveMapId) {
        setCompareSiblingMapId(next)
        return
      }
    }
    if (
      compareSiblingMapId &&
      (compareSiblingMapId === playerActiveMapId ||
        !playerAllComparableSubMaps.some((s) => s.id === compareSiblingMapId))
    ) {
      setCompareSiblingMapId(null)
    }
  }, [isSnapshotPreview, playerActiveMapId, playerAllComparableSubMaps, compareSiblingMapId])

  const navigatePlayerCompareTarget = useCallback(
    (targetSubMapId: string, swapWithCurrentId?: string) => {
      if (swapWithCurrentId) preservePlayerCompareIdRef.current = swapWithCurrentId
      if (playerSiblingSubMaps.some((s) => s.id === targetSubMapId)) {
        switchSiblingSubMap(targetSubMapId)
      } else {
        const targetPath = findMapPathBySubMapId(targetSubMapId, playerGraphsMemo, true)
        if (targetPath && targetPath.length > 0) navigateToMapPath(targetPath)
      }
      if (swapWithCurrentId) setCompareSiblingMapId(swapWithCurrentId)
    },
    [playerSiblingSubMaps, switchSiblingSubMap, playerGraphsMemo, navigateToMapPath]
  )

  const siblingComparison = useMemo(() => {
    if (!compareSiblingMapId || !playerActiveSubMap || isSnapshotPreview) return null
    const mapB = playerGraphsMemo.subMaps[compareSiblingMapId]
    if (!mapB || mapB.id === playerActiveSubMap.id || !mapB.playerVisible) return null
    return computeSiblingPovDiff(playerActiveSubMap, mapB, { hideSecrets: true })
  }, [compareSiblingMapId, playerActiveSubMap, playerGraphsMemo.subMaps, isSnapshotPreview])

  const decoratedBaseNodes = useMemo(
    () =>
      baseNodes.map((n) => {
        const cmp = siblingComparison?.nodeDiffByAId.get(n.id)
        return {
          ...n,
          data: {
            ...n.data,
            ...(cmp && !isSnapshotPreview
              ? {
                  diffStatus: diffStatusForPovNode(cmp.status),
                  ...(compareDimUnchanged && cmp.status === 'unchanged'
                    ? { isSearchFaded: true }
                    : {})
                }
              : {}),
            isSpotlighted:
              !isSnapshotPreview &&
              spotlightTarget?.targetType === 'node' &&
              spotlightTarget.id === n.id
          }
        }
      }),
    [baseNodes, isSnapshotPreview, spotlightTarget, siblingComparison, compareDimUnchanged]
  )

  const decoratedBaseEdges = useMemo(
    () =>
      siblingComparison && !isSnapshotPreview
        ? baseEdges.map((e) => {
            const cmp = siblingComparison.edgeDiffByAId.get(e.id)
            if (!cmp) return e
            return {
              ...e,
              data: {
                ...(e.data || {}),
                diffStatus: diffStatusForPovEdge(cmp.status),
                ...(compareDimUnchanged && cmp.status === 'unchanged'
                  ? { isSearchFaded: true }
                  : {})
              }
            }
          })
        : baseEdges,
    [baseEdges, siblingComparison, isSnapshotPreview, compareDimUnchanged]
  )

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
    matchedNodeIds
  } = useMemo(
    () =>
      computeVisibleGraph({
        baseNodes: decoratedBaseNodes,
        baseEdges: decoratedBaseEdges,
        hideSecrets: true,
        visibleTypes,
        visibleEdgeTypes,
        visibleMetaVerbs,
        soloMetaVerb,
        connectionPresets,
        degrees,
        degreeMode,
        searchQuery,
        lazyEdgeProxies: true,
        getLabelSize: getMeasuredEdgeLabelSize,
        selectedLoreBoxId,
        isSubMap: activeMapStack.length > 0,
        isPlayerEdition: true,
        accessibleSubMapIds
      }),
    [
      decoratedBaseNodes,
      decoratedBaseEdges,
      visibleTypes,
      visibleEdgeTypes,
      visibleMetaVerbs,
      soloMetaVerb,
      connectionPresets,
      degrees,
      degreeMode,
      searchQuery,
      labelSizeVersion,
      selectedLoreBoxId,
      activeMapStack.length,
      accessibleSubMapIds
    ]
  )

  const activeLoreParentNode = useMemo(() => {
    if (selectedNode || selectedEdge || !selectedLoreBoxId) return undefined
    const parsed = parseLoreNodeId(selectedLoreBoxId)
    return parsed ? decoratedBaseNodes.find((n) => n.id === parsed.parentId) : undefined
  }, [selectedNode, selectedEdge, selectedLoreBoxId, decoratedBaseNodes])

  const selectedDiffEntries = useMemo<FieldDiffEntry[]>(() => {
    if (!scopedActiveSnapshot || !showSnapshotDiff) return []
    if (selectedNode && selectedNode.data.diffStatus === 'modified') {
      const before = scopedActiveSnapshot.nodes.find((n) => n.id === selectedNode.id)
      const after = diffCompareTarget.nodes.find((n) => n.id === selectedNode.id)
      return computeNodeDiffFields(before, after, true)
    }
    if (selectedEdge && selectedEdge.data?.diffStatus === 'modified') {
      const before = scopedActiveSnapshot.edges.find((e) => e.id === selectedEdge.id)
      const after = diffCompareTarget.edges.find((e) => e.id === selectedEdge.id)
      return computeEdgeDiffFields(before, after, true)
    }
    return []
  }, [scopedActiveSnapshot, showSnapshotDiff, selectedNode, selectedEdge, diffCompareTarget])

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

  useEffect(() => {
    const onNavigateWikiNode = (e: Event) => {
      const nodeId = (e as CustomEvent<{ nodeId?: string }>).detail?.nodeId
      if (nodeId) navigateToNode(nodeId)
    }
    window.addEventListener('dcc:navigate-wiki-node', onNavigateWikiNode)
    return () => window.removeEventListener('dcc:navigate-wiki-node', onNavigateWikiNode)
  }, [navigateToNode])

  const quickActions = useMemo<QuickCommandAction[]>(
    () => [
      {
        id: 'fit-view',
        label: 'Fit Entire Map in View',
        category: 'Navigation',
        onRun: () => fitView({ padding: 0.16, duration: 350 })
      },
      {
        id: 'toggle-minimap',
        label: showMiniMap ? 'Hide MiniMap Radar' : 'Show MiniMap Radar',
        shortcut: 'M',
        category: 'Navigation',
        onRun: () => setShowMiniMap((v) => !v)
      },
      {
        id: 'toggle-dark',
        label: isDarkMode ? 'Switch to Light UI' : 'Switch to Dark UI',
        category: 'Appearance',
        onRun: toggleDarkMode
      }
    ],
    [fitView, showMiniMap, isDarkMode, toggleDarkMode]
  )

  const spotlightNode =
    showSpotlightCard && spotlightTarget?.targetType === 'node'
      ? nodes.find((n) => n.id === spotlightTarget.id) || null
      : null
  const spotlightEdge =
    showSpotlightCard && spotlightTarget?.targetType === 'edge'
      ? edges.find((e) => e.id === spotlightTarget.id) || null
      : null

  const bgConfig =
    canvasTheme === 'arcane'
      ? { variant: 'dots' as const, color: '#4f46e5', size: 1.2, gap: 22 }
      : canvasTheme === 'parchment'
        ? { variant: 'lines' as const, color: 'rgba(120, 88, 42, 0.14)', size: 1, gap: 32 }
        : canvasTheme === 'corkboard'
          ? { variant: 'dots' as const, color: 'rgba(42, 24, 10, 0.25)', size: 1, gap: 24 }
          : {
              variant: 'dots' as const,
              color: isDarkMode ? '#475569' : '#cbd5e1',
              size: 1.2,
              gap: 16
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

  const hasVisibleBookmarks = cameraBookmarks.some((b) => b.playerVisible !== false)
  const hasVisibleTimeline =
    Boolean(activeSnapshotId) || snapshots.some((s) => s.playerVisible !== false)
  const showBottomPlayerBar = hasVisibleBookmarks || hasVisibleTimeline

  return (
    <div className="w-full h-screen flex flex-col overflow-hidden bg-[var(--dcc-void)]">
      {/* Row 1: Docked 44px Single-Row Player TV Header */}
      <header
        role="toolbar"
        aria-label="Player Screen controls"
        className="shrink-0 min-h-11 dcc-chrome-bar border-b px-3 py-1 flex items-center gap-2 z-30 select-none"
      >
        <AppLogoIcon size={22} />

        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
          <MonitorPlay size={11} aria-hidden="true" />
          Player Screen
        </span>

        <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate max-w-64 px-1">
          {hasReceivedSync ? campaignTitle : 'Connecting to DM Table...'}
        </h1>

        {(spotlightTarget || mysterySpotlight) && !showSpotlightCard && (
          <button
            type="button"
            onClick={() => {
              setShowSpotlightCard(true)
              if (spotlightTarget) {
                centerOnSpotlight(spotlightTarget.targetType, spotlightTarget.id)
              }
            }}
            className="px-2.5 py-1 min-h-7 rounded-md bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Show Spotlight</span>
          </button>
        )}

        <div className="ms-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCommandPalette(true)}
            title="Search known lore, aliases & #tags (Ctrl+K / Ctrl+F)"
            className={`px-2.5 py-1 min-h-7 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              searchQuery
                ? 'bg-sky-600 text-white hover:bg-sky-700'
                : 'bg-slate-200/70 dark:bg-[#172342] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1f2e54]'
            }`}
          >
            <Search size={13} aria-hidden="true" />
            <span className="truncate max-w-32">
              {searchQuery ? `Filter: ${searchQuery}` : 'Search Lore'}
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

          <span
            role="separator"
            aria-orientation="vertical"
            className="w-px h-5 bg-slate-300/80 dark:bg-slate-700/70 mx-0.5"
          />

          <div className="relative flex items-center">
            <Palette
              size={13}
              aria-hidden="true"
              className="absolute left-2 text-slate-500 dark:text-slate-400 pointer-events-none"
            />
            <select
              aria-label="Canvas Theme"
              value={canvasTheme}
              onChange={(e) => {
                localThemeOverrideRef.current = true
                setCanvasTheme(e.target.value as CanvasTheme)
              }}
              className="pl-6 pr-2 py-1 min-h-7 rounded-md bg-slate-200/70 dark:bg-[#172342] text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-[#1f2e54] cursor-pointer [color-scheme:light] dark:[color-scheme:dark]"
            >
              {(Object.keys(THEME_LABELS) as CanvasTheme[]).map((k) => (
                <option key={k} value={k}>
                  {THEME_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleDarkMode}
            title="Toggle Light / Dark UI"
            aria-label="Toggle Light or Dark UI"
            className="p-1.5 min-w-7 min-h-7 bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] rounded-md text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            {isDarkMode ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
          </button>

          <button
            type="button"
            aria-pressed={showAtlasDrawer}
            onClick={() => setShowAtlasDrawer((v) => !v)}
            title="Toggle Atlas Navigator (Ctrl+Shift+M)"
            className={`px-2 py-1 min-h-7 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              showAtlasDrawer
                ? 'bg-sky-600 text-white hover:bg-sky-700'
                : 'bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
            }`}
          >
            <MapIcon size={13} aria-hidden="true" /> Atlas
          </button>

          <button
            type="button"
            aria-pressed={showMiniMap}
            onClick={() => setShowMiniMap((v) => !v)}
            title="Toggle MiniMap Radar (M)"
            aria-label="Toggle MiniMap Radar"
            className={`p-1.5 min-w-7 min-h-7 rounded-md transition-colors cursor-pointer ${
              showMiniMap
                ? 'bg-sky-600 text-white hover:bg-sky-700'
                : 'bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-200'
            }`}
          >
            <MapIcon size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => fitView({ padding: 0.14, maxZoom: 1.15, duration: 350 })}
            title="Fit Entire Map"
            className="px-2 py-1 min-h-7 bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] rounded-md text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <LocateFixed size={13} aria-hidden="true" /> Fit
          </button>

          <button
            type="button"
            onClick={async () => {
              const res = await window.api.toggleWindowFullscreen?.()
              if (res) setIsFullscreen(res.isFullScreen)
            }}
            title="Toggle Fullscreen (F11)"
            className="px-2 py-1 min-h-7 bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] rounded-md text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 size={13} aria-hidden="true" /> Exit
              </>
            ) : (
              <>
                <Maximize2 size={13} aria-hidden="true" /> Fullscreen
              </>
            )}
          </button>
        </div>
      </header>

      {/* Optional Nested Sub-Map Breadcrumb Strip */}
      <MapBreadcrumbBar
        campaignTitle={campaignTitle}
        activeMapStack={activeMapStack}
        activeSubMap={playerActiveSubMap}
        canEdit={false}
        isAtlasOpen={showAtlasDrawer}
        isComparingSiblings={Boolean(compareSiblingMapId)}
        portalReturnTarget={
          portalReturnStack.length > 0
            ? { label: portalReturnStack[portalReturnStack.length - 1].label }
            : null
        }
        onToggleAtlas={() => setShowAtlasDrawer((v) => !v)}
        canCompareMaps={playerAllComparableSubMaps.length > 0}
        incomingPortals={playerIncomingPortals}
        onJumpToIncomingPortal={(ref: IncomingPortalRef) => {
          navigateToMapPath(ref.sourceMapPath)
          requestAnimationFrame(() => {
            if (ref.sourceKind !== 'edge-chip') navigateToNode(ref.sourceId)
          })
        }}
        onToggleCompareSiblings={() => {
          if (compareSiblingMapId) {
            setCompareSiblingMapId(null)
          } else {
            const firstSibling = playerSiblingSubMaps.find((s) => s.id !== playerActiveMapId)
            const fallbackOther = playerAllComparableSubMaps[0]
            if (firstSibling) setCompareSiblingMapId(firstSibling.id)
            else if (fallbackOther) setCompareSiblingMapId(fallbackOther.id)
          }
        }}
        onReturnFromPortal={() => {
          if (returnFromPortal()) scheduleSettledFitView(0.14, 1.15)
        }}
        siblingSubMaps={playerSiblingSubMaps}
        onSwitchSiblingSubMap={(smId) => {
          if (switchSiblingSubMap(smId)) {
            scheduleSettledFitView(0.14, 1.15)
          }
        }}
        onNavigateDepth={(depth) => {
          navigateMapStackTo(depth)
          scheduleSettledFitView(0.14, 1.15)
        }}
        onFitView={() => fitView({ padding: 0.14, maxZoom: 1.15, duration: 320 })}
        onJumpToFrameOwner={(depth, ownerNodeId) => {
          navigateMapStackTo(Math.max(0, depth - 1))
          requestAnimationFrame(() => navigateToNode(ownerNodeId))
        }}
      />

      {siblingComparison && playerActiveSubMap && (
        <div
          role="region"
          aria-label="Compare public sibling POVs"
          className="no-export shrink-0 px-3 py-1.5 border-b border-violet-300/70 dark:border-violet-700/70 bg-violet-50/95 dark:bg-[#191638] flex flex-wrap items-center justify-between gap-2 text-xs z-20"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 font-bold text-violet-900 dark:text-violet-200">
              <GitCompareArrows size={13} aria-hidden="true" /> Comparing:
            </span>
            <span className="font-bold text-sky-800 dark:text-sky-200 truncate max-w-40">
              {siblingComparison.mapATitle}
            </span>
            <span className="text-slate-500">vs.</span>
            <select
              aria-label="Choose POV map to compare against"
              value={compareSiblingMapId || ''}
              onChange={(e) => setCompareSiblingMapId(e.target.value || null)}
              className="dcc-surface-input border rounded-md px-2 py-0.5 text-[11px] font-semibold max-w-64"
            >
              {playerAllComparableSubMaps.some((s) => s.isSibling) && (
                <optgroup label="Sibling Maps (Same Owner)">
                  {playerAllComparableSubMaps
                    .filter((s) => s.isSibling)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                        {s.lensTag ? ` [${s.lensTag}]` : ''}
                      </option>
                    ))}
                </optgroup>
              )}
              {playerAllComparableSubMaps.some((s) => !s.isSibling) && (
                <optgroup label="All Other Sub-Maps">
                  {playerAllComparableSubMaps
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
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const prevA = playerActiveSubMap.id
                if (!compareSiblingMapId) return
                navigatePlayerCompareTarget(compareSiblingMapId, prevA)
              }}
              className="px-2 py-0.5 rounded-md bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowRightLeft size={11} /> Swap
            </button>
            <button
              type="button"
              onClick={() => setCompareDimUnchanged((v) => !v)}
              className="px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 text-[11px] font-semibold cursor-pointer"
            >
              {compareDimUnchanged ? 'Show All' : 'Dim Same'}
            </button>
            <button
              type="button"
              onClick={() => setCompareSiblingMapId(null)}
              className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-[11px] font-semibold cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Row 2: Optional Left Atlas Rail + Main Canvas + Optional Timeline Tray + Docked Right Player Inspector */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <AtlasNavigatorDrawer
          open={showAtlasDrawer}
          onClose={() => setShowAtlasDrawer(false)}
          graphs={playerGraphsMemo}
          campaignTitle={campaignTitle}
          activeMapId={playerActiveMapId}
          hideSecrets={true}
          canEdit={false}
          onNavigateMapPath={(path) => {
            navigateToMapPath(path)
            scheduleSettledFitView(0.14, 1.15)
          }}
          onJumpToOwner={(parentMapPath, ownerNodeId) => {
            navigateToMapPath(parentMapPath)
            requestAnimationFrame(() => navigateToNode(ownerNodeId))
          }}
          onCompareWithActive={(targetSubMapId) => {
            if (playerActiveMapId && targetSubMapId !== playerActiveMapId) {
              setCompareSiblingMapId(targetSubMapId)
            }
          }}
          onCompareSibling={(_ownerId, mapAId, mapBId, mapPathA) => {
            navigateToMapPath(mapPathA)
            setCompareSiblingMapId(mapBId === mapAId ? null : mapBId)
          }}
          onFitView={() => scheduleSettledFitView(0.14, 1.15)}
        />
        <div className="flex-1 min-w-0 h-full flex flex-col relative overflow-hidden">
          <div
            ref={mapWrapperRef}
            className={`flex-1 min-h-0 relative canvas-theme-${canvasTheme}`}
          >
            {activeMapStack.length === 0 && portalReturnStack.length > 0 && (
              <div className="no-export absolute top-3 left-1/2 -translate-x-1/2 z-[130]">
                <button
                  type="button"
                  onClick={() => {
                    if (returnFromPortal()) scheduleSettledFitView(0.14, 1.15)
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
            {isSubMapAbsentInSnapshot && activeSnapshot && (
              <div className="no-export absolute inset-0 z-20 flex items-center justify-center pointer-events-none p-4">
                <div className="pointer-events-auto max-w-md rounded-2xl border border-amber-400/70 bg-amber-950/95 text-amber-50 shadow-2xl px-5 py-4 flex flex-col items-center text-center gap-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Sub-Map Time Machine
                  </span>
                  <h3 className="text-sm font-bold">
                    This sub-map did not exist yet in &ldquo;{activeSnapshot.title}&rdquo;
                  </h3>
                  <div className="flex items-center justify-center gap-2 mt-1">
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
                false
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
                onEdgesChange(changes)
              }}
              onPaneClick={() => {
                setSelectedLoreBoxId(null)
                if (isSnapshotPreview) setPreviewSelection(null)
              }}
              nodeTypes={memoizedNodeTypes}
              edgeTypes={memoizedEdgeTypes}
              connectionMode={ConnectionMode.Loose}
              elevateNodesOnSelect={false}
              elevateEdgesOnSelect={false}
              edgesReconnectable={false}
              nodesDraggable={false}
              nodesConnectable={false}
              zoomOnDoubleClick={true}
              selectionOnDrag={false}
              panOnDrag={[1, 2]}
              minZoom={0.05}
              maxZoom={4}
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
            showInteractive={false}
            style={{ marginLeft: showMiniMap ? 220 : 16, marginBottom: 16 }}
          />
          {showMiniMap && (
            <MiniMap
              position="bottom-left"
              style={{ width: 196, height: 136, margin: 16 }}
              className="!bg-white/95 dark:!bg-slate-800/95 !border !border-slate-200 dark:!border-slate-700 !rounded-lg !shadow-lg"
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

        {/* Non-Overlapping Top-Left Canvas Stack: Pinned Filter -> Compact Legend */}
        <div
          className={`absolute top-3 left-3 z-10 flex flex-col items-start gap-2 ${
            showMiniMap ? 'max-h-[calc(100%-176px)]' : 'max-h-[calc(100%-144px)]'
          } pointer-events-none max-w-[calc(100%-24px)]`}
        >
          {/* Optional Pinned Filter Pill */}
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
                    aria-label="Previous matching entity"
                    className="p-0.5 rounded hover:bg-sky-500 cursor-pointer"
                  >
                    <ChevronUp size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSearchMatch(1)}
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
                aria-label="Clear canvas filter"
                className="p-0.5 rounded hover:bg-sky-500 ml-0.5 cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          )}

          {/* Collapsible Legend */}
          <div className="pointer-events-auto min-h-0 flex flex-col">
            <Legend />
          </div>
        </div>

        {/* Bottom-Left Focus Web — 1-Click Hop Pills Docked Beside Zoom Controls */}
        {selectedNode && selectedNode.type !== 'portal' && !selectedNode.data?.isPortal && (
          <div
            style={{ left: showMiniMap ? 258 : 54, bottom: 16 }}
            className={`absolute z-10 dcc-surface-panel dcc-panel-contain shadow-xl rounded-xl px-3 border flex flex-col gap-2 pointer-events-auto transition-[width,padding] ${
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
                {focusWebCollapsed ? <ChevronUp size={13} aria-hidden="true" /> : <ChevronDown size={13} aria-hidden="true" />}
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
          </div>

          {/* Row 2.5: Docked Non-Colliding Session Timeline Tray */}
          <SessionTimelineTray open={timelineExpanded} onClose={() => setTimelineExpanded(false)} />
        </div>

        {/* Docked Right-Hand Read-Only Player Inspector */}
        {(() => {
          const activeMapId =
            activeMapStack.length > 0 ? activeMapStack[activeMapStack.length - 1].subMapId : null
          const playerGraphs = materializeCampaignGraphs({
            nodes,
            edges,
            rootNodes,
            rootEdges,
            subMaps,
            activeMapStack
          })
          const playerGlobalNodes =
            Object.keys(playerGraphs.subMaps).length > 0
              ? collectAllMapNodes(playerGraphs, activeMapId, true)
              : undefined
          const handlePlayerNavigateGlobal = (target: {
            nodeId?: string
            edgeId?: string
            mapPath: MapStackFrame[]
          }) => {
            navigateToMapPath(target.mapPath, target.nodeId)
            requestAnimationFrame(() => {
              if (target.nodeId) {
                const st = useStore.getState()
                const found = st.nodes.find((n) => n.id === target.nodeId)
                if (found) {
                  const { w, h } = resolveNodeSize(found)
                  setCenter(found.position.x + w / 2, found.position.y + h / 2, {
                    zoom: 1.15,
                    duration: 420
                  })
                }
              } else {
                fitView({ padding: 0.14, maxZoom: 1.15, duration: 350 })
              }
            })
          }
          return (
            <PlayerInspector
              selectedNode={selectedNode || activeLoreParentNode}
              selectedEdge={selectedEdge}
              allNodes={baseNodes}
              allEdges={baseEdges}
              isPlayerView={true}
              isSnapshotPreview={isSnapshotPreview}
              diffEntries={selectedDiffEntries}
              diffCompareLabel={diffCompareTarget.label}
              globalNodes={playerGlobalNodes}
              activeMapId={activeMapId}
              campaignGraphs={playerGraphs}
              subMaps={subMaps}
              siblingComparison={siblingComparison}
              onOpenComparedMapB={() => {
                if (!playerActiveSubMap || !compareSiblingMapId) return
                navigatePlayerCompareTarget(compareSiblingMapId, playerActiveSubMap.id)
              }}
              onOpenSubMap={(ownerId, subMapId) => {
                if (enterSubMap(ownerId, subMapId)) {
                  requestAnimationFrame(() => {
                    fitView({ padding: 0.14, maxZoom: 1.15, duration: 320 })
                  })
                }
              }}
              onNavigateGlobal={handlePlayerNavigateGlobal}
              onJumpCanonicalNode={(canonicalId) => {
                const ref = findGlobalNodeById(playerGraphs, canonicalId, true)
                if (ref) {
                  handlePlayerNavigateGlobal({ nodeId: ref.node.id, mapPath: ref.mapPath })
                }
              }}
              onFilterByTag={(tag) => applyPinnedFilter(`#${tag}`)}
              onSelectEdge={navigateToEdge}
              onNavigateToNode={navigateToNode}
              onClose={() => {
                setSelectedLoreBoxId(null)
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
          )
        })()}
      </div>

      {/* Row 3: Dedicated Full-Width 36px Bottom Player Bar */}
      {showBottomPlayerBar && (
        <footer
          aria-label="Campaign Timeline and Views"
          className="shrink-0 h-9 z-20 dcc-chrome-bar border-t px-3 flex items-center gap-3 min-w-0"
        >
          <TimelineBar
            diffStats={diffStats}
            expanded={timelineExpanded}
            onExpandedChange={setTimelineExpanded}
            hideInlineDrawer
          />
          <BookmarksBar readOnly />
        </footer>
      )}

      {/* Lore Search & Navigation Palette */}
      <CommandPaletteModal
        open={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        nodes={baseNodes}
        edges={baseEdges}
        bookmarks={cameraBookmarks}
        hideSecrets={true}
        pinnedCanvasQuery={searchQuery}
        onPinCanvasQuery={applyPinnedFilter}
        onSelectNode={navigateToNode}
        onSelectEdge={navigateToEdge}
        globalNodes={
          Object.keys(subMaps).length > 0
            ? collectAllMapNodes(
                materializeCampaignGraphs({
                  nodes,
                  edges,
                  rootNodes,
                  rootEdges,
                  subMaps,
                  activeMapStack
                }),
                activeMapStack.length > 0 ? activeMapStack[activeMapStack.length - 1].subMapId : null,
                true
              )
            : undefined
        }
        activeMapId={
          activeMapStack.length > 0 ? activeMapStack[activeMapStack.length - 1].subMapId : null
        }
        onSelectGlobalNode={({ nodeId, mapPath }) => {
          navigateToMapPath(mapPath, nodeId)
          requestAnimationFrame(() => {
            const cur = useStore.getState().nodes.find((n) => n.id === nodeId)
            if (cur) {
              const { w, h } = resolveNodeSize(cur)
              setCenter(cur.position.x + w / 2, cur.position.y + h / 2, { zoom: 1.15, duration: 420 })
            }
          })
        }}
        onJumpBookmark={(bm) =>
          setCenter(bm.centerX, bm.centerY, { zoom: bm.zoom, duration: 480 })
        }
        quickActions={quickActions}
      />

      {/* Spotlight Handout Card Overlay (or Mystery Portrait "???") */}
      <SpotlightOverlay
        node={spotlightNode}
        edge={spotlightEdge}
        mysteryPortrait={showSpotlightCard ? mysterySpotlight : null}
        allNodes={nodes}
        onDismiss={() => setShowSpotlightCard(false)}
        onNavigateToNode={navigateToNode}
      />
    </div>
  )
}

export default function PlayerScreenApp() {
  return (
    <ReactFlowProvider>
      <PlayerScreenCanvas />
    </ReactFlowProvider>
  )
}
