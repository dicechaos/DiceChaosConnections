import { create } from 'zustand'
import {
  Connection,
  EdgeChange,
  NodeChange,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  reconnectEdge,
  Edge
} from '@xyflow/react'
import {
  BuiltinPortId,
  CameraBookmark,
  CampaignEdition,
  CampaignSnapshot,
  CanvasTheme,
  ConnectionPreset,
  CustomEntityType,
  CustomPerimeterPort,
  DndEdge,
  DndEdgeData,
  DndNode,
  DragSnapOption,
  DragSnapSize,
  EntityNodeData,
  GroupTintKey,
  LabelBuiltinPortId,
  MapStackFrame,
  PerimeterAnchor,
  PerimeterSide,
  SubMapDocument
} from '../types'
import {
  cleanEdgeForPersistence,
  cleanNodeForPersistence,
  migrateLoadedCampaign,
  sanitizeCustomPorts,
  sanitizeLabelPorts
} from '../utils/campaignSerializer'
import {
  buildCanonicalEntityIndex,
  buildGroupSubMapFromMembers,
  buildImportedSubMap,
  extractCanonicalPatch,
  GroupPackExternalEdgeBehavior,
  GroupSubMapPackMode,
  hydrateAllSubMapsWithCanonical,
  hydrateMapNodesWithCanonical,
  isGroupNode,
  MaterializedCampaignGraphs,
  materializeCampaignGraphs,
  pickCanonicalFields,
  promoteSubMapNodeToOvermap,
  propagateCanonicalUpdate,
  pruneOrphanedSubMaps,
  removeNodesAcrossAllMaps,
  syncMissingGroupMembersIntoSubMap,
  unlinkReferencesToDeletedNodes
} from '../utils/subMapPipeline'
import { mergePartyNotesIntoCampaign, PartyNotesMergeResult } from '../utils/playerSanitizer'
import { OTHER_EDGE_FILTER_KEY } from '../utils/edgeFilters'
import {
  clampPerimeterOffset,
  collectDescendantProxyEdgeIds,
  computeAdjacentWaypointPosition,
  computeAlignedWaypointPosition,
  computeGroupBoundsForMembers,
  DEFAULT_DRAG_SNAP_SIZE,
  DRAG_SNAP_ENABLED_STORAGE_KEY,
  DRAG_SNAP_SIZE_STORAGE_KEY,
  getBuiltinPortSpec,
  getDefaultLabelPortStyleForId,
  getDefaultPortStyleForId,
  getLabelBuiltinPortSpec,
  hasModifiedBuiltinPorts,
  hasModifiedLabelBuiltinPorts,
  insertWaypointInNearestSegment,
  isBuiltinPerimeterPortId,
  isLabelBuiltinPortId,
  isNodeEffectivelyLocked,
  LayerReorderDirection,
  reorderNodesByTier,
  resolveActiveEdgeLabelPorts,
  resolveActivePerimeterPorts,
  resolveEdgeEndpointPoint,
  resolveEdgeLabelPerimeterPorts,
  resolveEntityExplicitSize,
  resolveNodePerimeterPorts,
  resolveNodeSize,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility,
  sanitizeDragSnapSize,
  sanitizePerimeterSide,
  STANDARD_SIDE_HANDLE_ID,
  tidySelectedNodesGrid,
  WaypointAlignMode
} from '../utils/graphPipeline'
import { refactorAllMapsWikiLinks, refactorGraphWikiLinks } from '../utils/wikiLinks'
import { normalizeHexColor } from '../utils/colorUtils'
import {
  STARTER_CAMERA_BOOKMARKS,
  STARTER_CAMPAIGN_TITLE,
  STARTER_CANVAS_THEME,
  STARTER_CONNECTION_PRESETS,
  STARTER_CUSTOM_ENTITY_TYPES,
  STARTER_EDGES,
  STARTER_NODES,
  STARTER_SNAPSHOTS,
  STARTER_SUB_MAPS
} from './starterMap'
import { DUNE_SHOWCASE_BUNDLE } from './duneShowcaseMap'

const INITIAL_HOBBIT_SUB_MAPS = hydrateAllSubMapsWithCanonical({
  rootNodes: STARTER_NODES,
  rootEdges: STARTER_EDGES,
  subMaps: STARTER_SUB_MAPS
})

export type { ConnectionPreset }

let lastHistoryPushAt = 0
const activeEntityResizeIds = new Set<string>()

export function setEntityResizing(nodeId: string, active: boolean): void {
  if (active) activeEntityResizeIds.add(nodeId)
  else activeEntityResizeIds.delete(nodeId)
}

interface HistoryEntry {
  nodes: DndNode[]
  edges: DndEdge[]
  rootNodes?: DndNode[]
  rootEdges?: DndEdge[]
  subMaps?: Record<string, SubMapDocument>
  activeMapStack?: MapStackFrame[]
}

function hydrateBufferFromGraphs(
  graphs: MaterializedCampaignGraphs,
  stack: MapStackFrame[],
  selectNodeId?: string
): {
  nodes: DndNode[]
  edges: DndEdge[]
  rootNodes: DndNode[]
  rootEdges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
  activeMapStack: MapStackFrame[]
} {
  const canonicalIndex = buildCanonicalEntityIndex(graphs)
  const applySelect = (list: DndNode[]) =>
    selectNodeId !== undefined
      ? list.map((n) => ({ ...n, selected: n.id === selectNodeId }))
      : list

  if (stack.length === 0) {
    return {
      nodes: applySelect(graphs.rootNodes),
      edges: selectNodeId !== undefined ? graphs.rootEdges.map((e) => ({ ...e, selected: false })) : graphs.rootEdges,
      rootNodes: graphs.rootNodes,
      rootEdges: graphs.rootEdges,
      subMaps: graphs.subMaps,
      activeMapStack: []
    }
  }

  // Refresh stack owner labels & group metadata cleanly in case an owner was renamed or styled
  const refreshedStack = stack.map((frame, idx) => {
    const parentNodes = idx === 0 ? graphs.rootNodes : graphs.subMaps[stack[idx - 1].subMapId]?.nodes || []
    const owner = parentNodes.find((n) => n.id === frame.ownerNodeId)
    return owner
      ? {
          ...frame,
          ownerLabel: owner.data.label || frame.ownerLabel,
          ownerIsGroup: isGroupNode(owner),
          ownerGroupIcon: owner.data?.groupIcon
        }
      : frame
  })
  const activeFrame = refreshedStack[refreshedStack.length - 1]
  const sm = graphs.subMaps[activeFrame.subMapId]
  if (!sm) {
    return {
      nodes: applySelect(graphs.rootNodes),
      edges: graphs.rootEdges,
      rootNodes: graphs.rootNodes,
      rootEdges: graphs.rootEdges,
      subMaps: graphs.subMaps,
      activeMapStack: []
    }
  }

  const hydratedNodes = hydrateMapNodesWithCanonical(sm.nodes || [], canonicalIndex)
  return {
    nodes: applySelect(hydratedNodes),
    edges: selectNodeId !== undefined ? (sm.edges || []).map((e) => ({ ...e, selected: false })) : sm.edges || [],
    rootNodes: graphs.rootNodes,
    rootEdges: graphs.rootEdges,
    subMaps: graphs.subMaps,
    activeMapStack: refreshedStack
  }
}

interface AppState {
  // History
  past: HistoryEntry[]
  future: HistoryEntry[]
  pushHistory: (force?: boolean) => void
  clearHistory: () => void
  undo: () => void
  redo: () => void

  // Campaign Metadata & Canvas Theme
  campaignEdition: CampaignEdition
  campaignTitle: string
  setCampaignTitle: (title: string) => void
  canvasTheme: CanvasTheme
  rootCanvasTheme: CanvasTheme
  setCanvasTheme: (theme: CanvasTheme) => void

  // Graph State (Active Map Working Buffer)
  nodes: DndNode[]
  edges: DndEdge[]

  // Stacked / Nested ("Inception") Sub-Maps State
  rootNodes: DndNode[]
  rootEdges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
  activeMapStack: MapStackFrame[]
  enterSubMap: (ownerNodeId: string) => boolean
  navigateMapStackTo: (depth: number) => void
  navigateToMapPath: (path: MapStackFrame[], selectNodeId?: string) => void
  createBlankSubMap: (
    ownerNodeId: string,
    options?: { title?: string; playerVisible?: boolean; autoEnter?: boolean }
  ) => string | null
  createGroupSubMapFromMembers: (
    groupId: string,
    options: {
      mode: GroupSubMapPackMode
      externalEdgesBehavior?: GroupPackExternalEdgeBehavior
      title?: string
      playerVisible?: boolean
      autoEnter?: boolean
    }
  ) => {
    subMapId: string
    memberCount: number
    rewiredEdgeCount: number
    keptLinkedCount: number
  } | null
  syncGroupMembersToSubMap: (groupId: string) => number
  importSubMapForOwner: (
    ownerNodeId: string,
    rawCampaign: any,
    options: {
      mode: 'replace' | 'merge'
      playerVisible: boolean
      linkMap: Record<string, string>
      title?: string
      autoEnter?: boolean
    }
  ) => { subMapId: string; importedNodes: number; linkedCount: number } | null
  detachSubMap: (ownerNodeId: string) => void
  updateSubMapMeta: (
    subMapId: string,
    patch: { title?: string; playerVisible?: boolean; canvasTheme?: CanvasTheme },
    recordHistory?: boolean
  ) => void
  linkNodeToCanonical: (nodeId: string, canonicalNodeId: string) => void
  unlinkNodeFromCanonical: (nodeId: string) => void
  promoteNodeToOvermap: (nodeId: string) => string | null
  onNodesChange: (changes: NodeChange<DndNode>[]) => void
  onEdgesChange: (changes: EdgeChange<DndEdge>[]) => void
  onConnect: (connection: Connection) => void
  onReconnect: (oldEdge: Edge, newConnection: Connection) => void
  addNode: (node: DndNode) => void
  addConnectedNode: (
    node: DndNode,
    connection: { source: string; sourceHandle?: string | null; isFromTargetHandle?: boolean }
  ) => void
  deleteNode: (id: string, options?: { deleteAcrossAllMaps?: boolean }) => void
  updateNodeData: (nodeId: string, data: Partial<EntityNodeData>, recordHistory?: boolean) => void
  renameEntityLabel: (
    nodeId: string,
    nextLabel: string,
    options?: { fromLabel?: string; recordHistory?: boolean }
  ) => void
  batchUpdateNodes: (nodeIds: string[], updater: (node: DndNode) => DndNode) => void
  batchDeleteNodes: (nodeIds: string[], options?: { deleteAcrossAllMaps?: boolean }) => void
  setNodes: (nodes: DndNode[]) => void

  // Group Regions & Locking
  createGroupFromSelection: (options?: {
    lock?: boolean
    withBackground?: boolean
    color?: GroupTintKey
    customColor?: string
    label?: string
    nodeIds?: string[]
  }) => string | null
  ungroupNodes: (groupId: string) => void
  deleteGroupWithContents: (groupId: string, options?: { deleteAcrossAllMaps?: boolean }) => void
  fitGroupToMembers: (groupId: string) => void
  tidyGroupMembers: (groupId: string) => void
  selectGroupMembers: (groupId: string) => void
  toggleNodeLock: (nodeIds: string[], forceLocked?: boolean) => void
  reorderNodes: (nodeIds: string[], direction: LayerReorderDirection) => void
  resizeEntityNode: (
    nodeId: string,
    patch: {
      width?: number | null
      height?: number | null
      position?: { x: number; y: number }
    },
    recordHistory?: boolean
  ) => void
  resetEntitySize: (nodeIds: string[]) => void
  matchSelectedEntitySizes: (nodeIds: string[], mode: 'width' | 'size') => void
  assignNodesToGroup: (nodeIds: string[], groupId: string | undefined) => void
  deleteEdge: (id: string) => void
  setEdges: (edges: DndEdge[]) => void
  updateEdgeData: (edgeId: string, data: Partial<DndEdgeData>, recordHistory?: boolean) => void
  reverseEdgeDirection: (edgeId: string) => void
  addCustomPort: (
    nodeId: string,
    anchor?: Partial<Omit<CustomPerimeterPort, 'id'>>
  ) => CustomPerimeterPort | null
  updateCustomPort: (
    nodeId: string,
    portId: string,
    patch: Partial<Omit<CustomPerimeterPort, 'id'>>,
    recordHistory?: boolean
  ) => void
  removeCustomPort: (nodeId: string, portId: string) => void
  resetBuiltinPorts: (nodeId: string, portId?: BuiltinPortId) => void
  applyPortStyleToAllNodePorts: (nodeId: string, sourcePortId: string) => void
  addEdgeLabelPort: (
    edgeId: string,
    anchor?: Partial<Omit<CustomPerimeterPort, 'id'>>
  ) => CustomPerimeterPort | null
  updateEdgeLabelPort: (
    edgeId: string,
    portId: string,
    patch: Partial<Omit<CustomPerimeterPort, 'id'>>,
    recordHistory?: boolean
  ) => void
  removeEdgeLabelPort: (edgeId: string, portId: string) => void
  resetEdgeLabelBuiltinPorts: (edgeId: string, portId?: LabelBuiltinPortId) => void
  applyLabelPortStyleToAll: (edgeId: string, sourcePortId: string) => void
  updateEdgeEndpointAnchor: (
    edgeId: string,
    which: 'source' | 'target',
    placement: { anchor: PerimeterAnchor | null; customPortId?: string | null },
    recordHistory?: boolean
  ) => void
  reconnectEdgeEndpoint: (
    edgeId: string,
    which: 'source' | 'target',
    nextNodeId: string,
    placement: { anchor: PerimeterAnchor; customPortId?: string | null },
    recordHistory?: boolean
  ) => void
  resetEdgeEndpointAnchors: (edgeId: string) => void
  addWaypoint: (edgeId: string, x: number, y: number) => void
  insertWaypointAdjacent: (
    edgeId: string,
    waypointId: string,
    direction: 'before' | 'after'
  ) => void
  alignWaypoint: (edgeId: string, waypointId: string, mode: WaypointAlignMode) => void
  updateWaypoint: (edgeId: string, waypointId: string, x: number, y: number) => void
  removeWaypoint: (edgeId: string, waypointId: string) => void
  clearWaypoints: (edgeId: string) => void

  // Clipboard & Duplication
  clipboard: { nodes: DndNode[]; edges: DndEdge[] } | null
  copySelection: (overrideNodeId?: string) => void
  pasteClipboard: (targetPosition?: { x: number; y: number }) => void
  duplicateSelection: (overrideNodeId?: string) => void

  // View, Theme & Drag Ergonomics Modes
  isPlayerView: boolean
  togglePlayerView: () => void
  isDarkMode: boolean
  setDarkModeFromSystem: (isDark: boolean) => void
  toggleDarkMode: () => void
  dragSnapEnabled: boolean
  dragSnapSize: DragSnapSize
  toggleDragSnap: (forceEnabled?: boolean) => void
  setDragSnapOption: (option: DragSnapOption) => void

  // Legend & Presets
  visibleTypes: Record<string, boolean>
  toggleTypeVisibility: (type: string) => void
  setAllEntityVisibility: (visible: boolean) => void
  setAllEdgeVisibility: (visible: boolean) => void
  setAllTypesVisibility: (visible: boolean) => void
  connectionPresets: ConnectionPreset[]
  saveConnectionPreset: (preset: ConnectionPreset) => void
  deleteConnectionPreset: (label: string) => void
  visibleEdgeTypes: Record<string, boolean>
  toggleEdgeTypeVisibility: (label: string) => void
  customEntityTypes: CustomEntityType[]
  addCustomEntityType: (type: CustomEntityType) => void
  updateCustomEntityType: (oldLabel: string, updated: CustomEntityType) => void
  removeCustomEntityType: (label: string) => void

  // Camera Bookmarks
  cameraBookmarks: CameraBookmark[]
  addCameraBookmark: (bookmark: Omit<CameraBookmark, 'id'> & { id?: string }) => CameraBookmark
  updateCameraBookmark: (id: string, patch: Partial<Omit<CameraBookmark, 'id'>>) => void
  deleteCameraBookmark: (id: string) => void

  // Session Timeline Snapshots ("Time Machine")
  snapshots: CampaignSnapshot[]
  activeSnapshotId: string | null
  showSnapshotDiff: boolean
  diffTargetSnapshotId: string | 'live'
  setDiffTargetSnapshotId: (id: string | 'live') => void
  createSnapshot: (params: {
    title: string
    sessionNumber?: number
    summary?: string
    playerVisible?: boolean
  }) => void
  updateSnapshotMeta: (
    id: string,
    patch: { title?: string; sessionNumber?: number; summary?: string; playerVisible?: boolean }
  ) => void
  deleteSnapshot: (id: string) => void
  setActiveSnapshot: (id: string | null) => void
  toggleSnapshotDiff: () => void
  restoreSnapshotToLive: (id: string) => void

  // File Lifecycle
  resetBlankMap: () => void
  loadStarterDemo: (demoId?: 'hobbit' | 'dune') => void
  loadCampaignState: (raw: any) => void
  importPartyNotes: (raw: any) => PartyNotesMergeResult['stats']
}

function resolveStackCanvasTheme(
  subMaps: Record<string, SubMapDocument>,
  stack: MapStackFrame[],
  rootTheme: CanvasTheme
): CanvasTheme {
  const top = stack.length > 0 ? stack[stack.length - 1] : null
  return (top && subMaps[top.subMapId]?.canvasTheme) || rootTheme
}

const getInitialDarkMode = (): boolean => {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark')
  }
  return false
}

const getInitialDragSnapEnabled = (): boolean => {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(DRAG_SNAP_ENABLED_STORAGE_KEY) !== 'false'
    }
  } catch {
    // Ignore storage error
  }
  return true
}

const getInitialDragSnapSize = (): DragSnapSize => {
  try {
    if (typeof localStorage !== 'undefined') {
      return sanitizeDragSnapSize(localStorage.getItem(DRAG_SNAP_SIZE_STORAGE_KEY))
    }
  } catch {
    // Ignore storage error
  }
  return DEFAULT_DRAG_SNAP_SIZE
}

export const useStore = create<AppState>((set, get) => ({
  past: [],
  future: [],
  pushHistory: (force = false) => {
    const now = Date.now()
    if (!force && now - lastHistoryPushAt < 45) return
    lastHistoryPushAt = now

    set((state) => {
      const snapshot: HistoryEntry = {
        nodes: state.nodes.map(cleanNodeForPersistence),
        edges: state.edges.map(cleanEdgeForPersistence),
        rootNodes: state.activeMapStack.length > 0 ? state.rootNodes : undefined,
        rootEdges: state.activeMapStack.length > 0 ? state.rootEdges : undefined,
        subMaps: Object.keys(state.subMaps).length > 0 ? state.subMaps : undefined,
        activeMapStack: state.activeMapStack.length > 0 ? state.activeMapStack : undefined
      }
      const past = [...state.past, snapshot]
      if (past.length > 50) past.shift()
      return { past, future: [] }
    })
  },
  clearHistory: () => {
    lastHistoryPushAt = 0
    set({ past: [], future: [] })
  },
  undo: () => {
    set((state) => {
      if (state.activeSnapshotId !== null || state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      const newPast = state.past.slice(0, state.past.length - 1)
      const currentSnapshot: HistoryEntry = {
        nodes: state.nodes.map(cleanNodeForPersistence),
        edges: state.edges.map(cleanEdgeForPersistence),
        rootNodes: state.activeMapStack.length > 0 ? state.rootNodes : undefined,
        rootEdges: state.activeMapStack.length > 0 ? state.rootEdges : undefined,
        subMaps: Object.keys(state.subMaps).length > 0 ? state.subMaps : undefined,
        activeMapStack: state.activeMapStack.length > 0 ? state.activeMapStack : undefined
      }
      const prevStack = previous.activeMapStack || []
      return {
        past: newPast,
        future: [currentSnapshot, ...state.future],
        nodes: previous.nodes,
        edges: previous.edges,
        rootNodes: prevStack.length > 0 ? previous.rootNodes || state.rootNodes : previous.nodes,
        rootEdges: prevStack.length > 0 ? previous.rootEdges || state.rootEdges : previous.edges,
        subMaps: previous.subMaps || {},
        activeMapStack: prevStack
      }
    })
  },
  redo: () => {
    set((state) => {
      if (state.activeSnapshotId !== null || state.future.length === 0) return state
      const next = state.future[0]
      const newFuture = state.future.slice(1)
      const currentSnapshot: HistoryEntry = {
        nodes: state.nodes.map(cleanNodeForPersistence),
        edges: state.edges.map(cleanEdgeForPersistence),
        rootNodes: state.activeMapStack.length > 0 ? state.rootNodes : undefined,
        rootEdges: state.activeMapStack.length > 0 ? state.rootEdges : undefined,
        subMaps: Object.keys(state.subMaps).length > 0 ? state.subMaps : undefined,
        activeMapStack: state.activeMapStack.length > 0 ? state.activeMapStack : undefined
      }
      const nextStack = next.activeMapStack || []
      return {
        past: [...state.past, currentSnapshot],
        future: newFuture,
        nodes: next.nodes,
        edges: next.edges,
        rootNodes: nextStack.length > 0 ? next.rootNodes || state.rootNodes : next.nodes,
        rootEdges: nextStack.length > 0 ? next.rootEdges || state.rootEdges : next.edges,
        subMaps: next.subMaps || {},
        activeMapStack: nextStack
      }
    })
  },

  campaignEdition: 'dm',
  campaignTitle: STARTER_CAMPAIGN_TITLE,
  setCampaignTitle: (campaignTitle) => set({ campaignTitle }),
  canvasTheme: STARTER_CANVAS_THEME,
  rootCanvasTheme: STARTER_CANVAS_THEME,
  setCanvasTheme: (canvasTheme) =>
    set((state) => {
      if (state.activeMapStack.length === 0) {
        return { canvasTheme, rootCanvasTheme: canvasTheme }
      }
      const activeSubId = state.activeMapStack[state.activeMapStack.length - 1].subMapId
      const target = state.subMaps[activeSubId]
      if (!target) {
        return { canvasTheme, rootCanvasTheme: canvasTheme }
      }
      return {
        canvasTheme,
        subMaps: {
          ...state.subMaps,
          [activeSubId]: { ...target, canvasTheme }
        }
      }
    }),

  nodes: STARTER_NODES,
  edges: STARTER_EDGES,
  rootNodes: STARTER_NODES,
  rootEdges: STARTER_EDGES,
  subMaps: INITIAL_HOBBIT_SUB_MAPS,
  activeMapStack: [],

  enterSubMap: (ownerNodeId: string) => {
    const state = get()
    if (state.activeSnapshotId !== null) return false
    const owner = state.nodes.find((n) => n.id === ownerNodeId)
    const subMapId = owner?.data?.subMapId
    if (!owner || !subMapId || !state.subMaps[subMapId]) return false
    const hideSecrets = state.isPlayerView || state.campaignEdition === 'player'
    if (hideSecrets && (owner.data?.isHidden || !state.subMaps[subMapId].playerVisible)) return false
    // Prevent accidental recursion cycles
    if (state.activeMapStack.some((f) => f.subMapId === subMapId)) return false

    const graphs = materializeCampaignGraphs(state)
    const ownerIsGroup = isGroupNode(owner)
    const nextStack: MapStackFrame[] = [
      ...state.activeMapStack,
      {
        subMapId,
        ownerNodeId: owner.id,
        ownerLabel: owner.data.label || (ownerIsGroup ? 'Unnamed Group' : 'Unnamed Entity'),
        ownerIsGroup,
        ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
      }
    ]
    const hydrated = hydrateBufferFromGraphs(graphs, nextStack)
    set({
      ...hydrated,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
      nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
    return true
  },

  navigateMapStackTo: (depth: number) => {
    const state = get()
    const clamped = Math.max(0, Math.min(depth, state.activeMapStack.length))
    if (clamped === state.activeMapStack.length) return
    const graphs = materializeCampaignGraphs(state)
    const nextStack = state.activeMapStack.slice(0, clamped)
    const hydrated = hydrateBufferFromGraphs(graphs, nextStack)
    set({
      ...hydrated,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
      nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
  },

  navigateToMapPath: (path: MapStackFrame[], selectNodeId?: string) => {
    const state = get()
    const graphs = materializeCampaignGraphs(state)
    const hideSecrets = state.isPlayerView || state.campaignEdition === 'player'
    // Validate every frame & ancestor owner exists and respects privacy
    const validPath: MapStackFrame[] = []
    let parentNodes = graphs.rootNodes
    for (const frame of path) {
      const owner = parentNodes.find((n) => n.id === frame.ownerNodeId)
      const sm = graphs.subMaps[frame.subMapId]
      if (!owner || !sm) break
      if (hideSecrets && (owner.data?.isHidden || !sm.playerVisible)) break
      const ownerIsGroup = isGroupNode(owner)
      validPath.push({
        ...frame,
        ownerLabel: owner.data.label || frame.ownerLabel,
        ownerIsGroup,
        ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
      })
      parentNodes = sm.nodes || []
    }
    const hydrated = hydrateBufferFromGraphs(graphs, validPath, selectNodeId)
    set({
      ...hydrated,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, validPath, state.rootCanvasTheme)
    })
  },

  createBlankSubMap: (ownerNodeId, options) => {
    const state = get()
    if (state.activeSnapshotId !== null) return null
    const owner = state.nodes.find((n) => n.id === ownerNodeId)
    if (!owner) return null
    if (state.campaignEdition === 'player' && !owner.data?.isPlayerCreated) return null

    if (owner.data.subMapId && state.subMaps[owner.data.subMapId]) {
      if (options?.autoEnter !== false) {
        get().enterSubMap(ownerNodeId)
      }
      return owner.data.subMapId
    }

    get().pushHistory(true)
    const subMapId = `submap-${crypto.randomUUID()}`
    const ownerIsGroup = isGroupNode(owner)
    const ownerLabel = owner.data.label || (ownerIsGroup ? 'Group' : 'Entity')
    const newSubMap: SubMapDocument = {
      id: subMapId,
      title: options?.title?.trim() || `${ownerLabel}'s Map`,
      playerVisible: options?.playerVisible ?? false,
      nodes: [],
      edges: []
    }

    const updatedCurrentNodes = state.nodes.map((n) =>
      n.id === ownerNodeId ? { ...n, data: { ...n.data, subMapId } } : n
    )
    const graphs = materializeCampaignGraphs({
      ...state,
      nodes: updatedCurrentNodes,
      subMaps: { ...state.subMaps, [subMapId]: newSubMap }
    })

    if (options?.autoEnter !== false) {
      const nextStack: MapStackFrame[] = [
        ...state.activeMapStack,
        {
          subMapId,
          ownerNodeId,
          ownerLabel,
          ownerIsGroup,
          ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
        }
      ]
      set(hydrateBufferFromGraphs(graphs, nextStack))
    } else {
      set(hydrateBufferFromGraphs(graphs, state.activeMapStack))
    }
    return subMapId
  },

  createGroupSubMapFromMembers: (groupId, options) => {
    const state = get()
    if (state.activeSnapshotId !== null) return null
    const groupNode = state.nodes.find((n) => n.id === groupId && isGroupNode(n))
    if (!groupNode) return null
    const isPlayerEdition = state.campaignEdition === 'player'
    if (isPlayerEdition && !groupNode.data?.isPlayerCreated) return null
    if (groupNode.data.subMapId && state.subMaps[groupNode.data.subMapId]) {
      if (options.autoEnter !== false) {
        get().enterSubMap(groupId)
      }
      return null
    }

    get().pushHistory(true)
    const subMapId = `submap-${crypto.randomUUID()}`
    const hideSecrets = state.isPlayerView || isPlayerEdition
    const built = buildGroupSubMapFromMembers({
      groupNode,
      activeNodes: state.nodes,
      activeEdges: state.edges,
      subMapId,
      mode: options.mode,
      externalEdgesBehavior: options.externalEdgesBehavior,
      title: options.title,
      playerVisible: options.playerVisible ?? false,
      hideSecrets
    })

    const graphs = materializeCampaignGraphs({
      ...state,
      nodes: built.nextActiveNodes,
      edges: built.nextActiveEdges,
      subMaps: {
        ...state.subMaps,
        [subMapId]: built.subMap
      }
    })

    if (options.autoEnter !== false) {
      const nextStack: MapStackFrame[] = [
        ...state.activeMapStack,
        {
          subMapId,
          ownerNodeId: groupId,
          ownerLabel: groupNode.data.label || 'Unnamed Group',
          ownerIsGroup: true,
          ...(groupNode.data.groupIcon ? { ownerGroupIcon: groupNode.data.groupIcon } : {})
        }
      ]
      const hydrated = hydrateBufferFromGraphs(graphs, nextStack)
      set({
        ...hydrated,
        canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
        nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
        edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
      })
    } else {
      set(hydrateBufferFromGraphs(graphs, state.activeMapStack))
    }

    return {
      subMapId,
      memberCount: built.memberCount,
      rewiredEdgeCount: built.rewiredEdgeCount,
      keptLinkedCount: built.keptLinkedCount
    }
  },

  syncGroupMembersToSubMap: (groupId) => {
    const state = get()
    if (state.activeSnapshotId !== null) return 0
    const groupNode = state.nodes.find((n) => n.id === groupId && isGroupNode(n))
    const subMapId = groupNode?.data?.subMapId
    if (!groupNode || !subMapId) return 0
    const existingSubMap = state.subMaps[subMapId]
    if (!existingSubMap) return 0
    const isPlayerEdition = state.campaignEdition === 'player'
    if (isPlayerEdition && !groupNode.data?.isPlayerCreated) return 0

    const res = syncMissingGroupMembersIntoSubMap({
      groupNode,
      activeNodes: state.nodes,
      activeEdges: state.edges,
      existingSubMap,
      hideSecrets: state.isPlayerView || isPlayerEdition
    })
    if (res.addedCount === 0) return 0

    get().pushHistory(true)
    const graphs = materializeCampaignGraphs({
      ...state,
      subMaps: {
        ...state.subMaps,
        [subMapId]: res.subMap
      }
    })
    set(hydrateBufferFromGraphs(graphs, state.activeMapStack))
    return res.addedCount
  },

  importSubMapForOwner: (ownerNodeId, rawCampaign, options) => {
    const state = get()
    if (state.activeSnapshotId !== null) return null
    const activeFrame =
      state.activeMapStack.length > 0
        ? state.activeMapStack[state.activeMapStack.length - 1]
        : null
    const isUpdatingActiveSubMap = Boolean(activeFrame && activeFrame.ownerNodeId === ownerNodeId)
    const currentGraphs = materializeCampaignGraphs(state)

    let owner: DndNode | undefined
    if (isUpdatingActiveSubMap && activeFrame) {
      const parentMapId =
        state.activeMapStack.length > 1
          ? state.activeMapStack[state.activeMapStack.length - 2].subMapId
          : null
      const parentNodes = parentMapId
        ? currentGraphs.subMaps[parentMapId]?.nodes || []
        : currentGraphs.rootNodes
      owner = parentNodes.find((n) => n.id === ownerNodeId)
    } else {
      owner = state.nodes.find((n) => n.id === ownerNodeId)
    }
    if (!owner) return null

    get().pushHistory(true)
    const existingSubMapId = isUpdatingActiveSubMap
      ? activeFrame!.subMapId
      : owner.data.subMapId
    const existingSubMap = existingSubMapId ? currentGraphs.subMaps[existingSubMapId] : undefined
    const targetSubMapId = existingSubMap ? existingSubMap.id : `submap-${crypto.randomUUID()}`
    const ownerLabel = owner.data.label || 'Entity'

    const built = buildImportedSubMap({
      rawCampaign,
      targetSubMapId,
      ownerLabel,
      existingSubMap,
      mode: existingSubMap ? options.mode : 'replace',
      playerVisible: options.playerVisible,
      linkMap: options.linkMap,
      graphs: currentGraphs,
      existingCustomTypes: state.customEntityTypes,
      existingPresets: state.connectionPresets,
      title: options.title
    })

    const mergedSubMaps: Record<string, SubMapDocument> = {
      ...currentGraphs.subMaps,
      ...built.extraSubMaps,
      [targetSubMapId]: built.subMap
    }

    const nextGraphs = isUpdatingActiveSubMap
      ? {
          rootNodes: currentGraphs.rootNodes,
          rootEdges: currentGraphs.rootEdges,
          subMaps: mergedSubMaps
        }
      : materializeCampaignGraphs({
          ...state,
          nodes: state.nodes.map((n) =>
            n.id === ownerNodeId ? { ...n, data: { ...n.data, subMapId: targetSubMapId } } : n
          ),
          subMaps: mergedSubMaps
        })

    const nextVisibleTypes = { ...state.visibleTypes }
    for (const ct of built.addedCustomTypes) {
      nextVisibleTypes[ct.label] = true
    }

    const nextStack = isUpdatingActiveSubMap
      ? state.activeMapStack
      : options.autoEnter !== false
        ? [
            ...state.activeMapStack,
            {
              subMapId: targetSubMapId,
              ownerNodeId,
              ownerLabel,
              ownerIsGroup: isGroupNode(owner),
              ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
            }
          ]
        : state.activeMapStack

    const hydrated = hydrateBufferFromGraphs(nextGraphs, nextStack)
    set({
      ...hydrated,
      nodes:
        options.autoEnter !== false
          ? hydrated.nodes.map((n) => ({ ...n, selected: false }))
          : hydrated.nodes,
      edges:
        options.autoEnter !== false
          ? hydrated.edges.map((e) => ({ ...e, selected: false }))
          : hydrated.edges,
      customEntityTypes:
        built.addedCustomTypes.length > 0
          ? [...state.customEntityTypes, ...built.addedCustomTypes]
          : state.customEntityTypes,
      connectionPresets:
        built.addedPresets.length > 0
          ? [...state.connectionPresets, ...built.addedPresets]
          : state.connectionPresets,
      visibleTypes: nextVisibleTypes
    })

    return {
      subMapId: targetSubMapId,
      importedNodes: built.importedNodeCount,
      linkedCount: built.linkedCount
    }
  },

  detachSubMap: (ownerNodeId: string) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    const owner = state.nodes.find((n) => n.id === ownerNodeId)
    if (!owner?.data?.subMapId) return

    get().pushHistory(true)
    const updatedCurrentNodes = state.nodes.map((n) => {
      if (n.id !== ownerNodeId) return n
      const { subMapId: _removed, ...rest } = n.data
      return { ...n, data: rest }
    })
    const materialized = materializeCampaignGraphs({
      ...state,
      nodes: updatedCurrentNodes
    })
    const prunedSubMaps = pruneOrphanedSubMaps(materialized.rootNodes, materialized.subMaps)
    set(
      hydrateBufferFromGraphs(
        { ...materialized, subMaps: prunedSubMaps },
        state.activeMapStack
      )
    )
  },

  updateSubMapMeta: (subMapId, patch, recordHistory = true) => {
    const state = get()
    const existing = state.subMaps[subMapId]
    if (!existing) return
    if (recordHistory) get().pushHistory(true)
    const materialized = materializeCampaignGraphs(state)
    const target = materialized.subMaps[subMapId]
    if (!target) return
    const nextSubMaps: Record<string, SubMapDocument> = {
      ...materialized.subMaps,
      [subMapId]: {
        ...target,
        ...(patch.title !== undefined ? { title: patch.title } : {}),
        ...(patch.playerVisible !== undefined ? { playerVisible: patch.playerVisible } : {}),
        ...(patch.canvasTheme !== undefined ? { canvasTheme: patch.canvasTheme } : {})
      }
    }
    const hydrated = hydrateBufferFromGraphs({ ...materialized, subMaps: nextSubMaps }, state.activeMapStack)
    set({
      ...hydrated,
      canvasTheme: resolveStackCanvasTheme(
        hydrated.subMaps,
        state.activeMapStack,
        state.rootCanvasTheme
      )
    })
  },

  linkNodeToCanonical: (nodeId: string, canonicalNodeId: string) => {
    const state = get()
    if (state.activeSnapshotId !== null || state.activeMapStack.length === 0) return
    const targetNode = state.nodes.find((n) => n.id === nodeId)
    if (!targetNode || nodeId === canonicalNodeId) return

    const graphs = materializeCampaignGraphs(state)
    const canonicalIndex = buildCanonicalEntityIndex(graphs)
    const canonical = canonicalIndex.get(canonicalNodeId)
    if (!canonical) return

    get().pushHistory(true)
    // Preserve any existing local notes from this card into `povNotes` before syncing canonical Overmap fields
    const existingLocalParts = [
      targetNode.data.povNotes,
      targetNode.data.publicNotes && targetNode.data.publicNotes !== canonical.data.publicNotes
        ? targetNode.data.publicNotes
        : undefined
    ]
      .map((s) => (s || '').trim())
      .filter(Boolean)
    const mergedPov = existingLocalParts.length > 0 ? existingLocalParts.join('\n\n') : undefined

    const canonicalFields = pickCanonicalFields(canonical.data, {
      sourceIsGroup: isGroupNode(canonical),
      targetIsGroup: isGroupNode(targetNode)
    })
    const nextNodes = state.nodes.map((n) =>
      n.id === nodeId
        ? {
            ...n,
            data: {
              ...n.data,
              ...canonicalFields,
              linkedEntityId: canonical.id,
              ...(mergedPov ? { povNotes: mergedPov } : {})
            }
          }
        : n
    )
    const nextGraphs = materializeCampaignGraphs({ ...state, nodes: nextNodes })
    set(hydrateBufferFromGraphs(nextGraphs, state.activeMapStack))
  },

  unlinkNodeFromCanonical: (nodeId: string) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    const targetNode = state.nodes.find((n) => n.id === nodeId)
    if (!targetNode?.data?.linkedEntityId) return

    get().pushHistory(true)
    const nextNodes = state.nodes.map((n) => {
      if (n.id !== nodeId) return n
      const { linkedEntityId: _drop, ...rest } = n.data
      return { ...n, data: rest }
    })
    const nextGraphs = materializeCampaignGraphs({ ...state, nodes: nextNodes })
    set(hydrateBufferFromGraphs(nextGraphs, state.activeMapStack))
  },

  promoteNodeToOvermap: (nodeId: string) => {
    const state = get()
    if (state.activeSnapshotId !== null || state.activeMapStack.length === 0) return null
    const activeFrame = state.activeMapStack[state.activeMapStack.length - 1]
    const rootOwnerId = state.activeMapStack[0]?.ownerNodeId
    const graphs = materializeCampaignGraphs(state)
    const promoted = promoteSubMapNodeToOvermap(graphs, activeFrame.subMapId, rootOwnerId, nodeId)
    if (!promoted) return null

    get().pushHistory(true)
    set(hydrateBufferFromGraphs(promoted.graphs, state.activeMapStack))
    return promoted.promotedOvermapNodeId
  },

  onNodesChange: (changes: NodeChange<DndNode>[]) => {
    if (get().activeSnapshotId !== null) return
    const isPlayerEdition = get().campaignEdition === 'player'
    const currentNodes = get().nodes
    const nodeById = new Map(currentNodes.map((n) => [n.id, n]))

    const safeChanges = changes.filter((c) => {
      if (c.type === 'remove') {
        const target = nodeById.get(c.id)
        if (!target) return false
        if (isNodeEffectivelyLocked(target, nodeById)) return false
        if (isPlayerEdition && !target.data?.isPlayerCreated) return false
        return true
      }
      if (c.type === 'position') {
        if (activeEntityResizeIds.has(c.id)) return false
        const target = nodeById.get(c.id)
        if (!target) return false
        if (isNodeEffectivelyLocked(target, nodeById)) return false
        if (isPlayerEdition && !target.data?.isPlayerCreated) return false
        return true
      }
      if (c.type === 'dimensions' && c.resizing) {
        const target = nodeById.get(c.id)
        if (!target) return false
        if (isNodeEffectivelyLocked(target, nodeById)) return false
        if (isPlayerEdition && !target.data?.isPlayerCreated) return false
        return true
      }
      return true
    })

    if (safeChanges.length === 0) return
    if (safeChanges.some((c) => c.type === 'remove')) get().pushHistory()

    // Detect moved Group Region containers so member entities and internal waypoints move in lockstep
    const explicitPosIds = new Set<string>()
    const groupDeltas = new Map<string, { dx: number; dy: number }>()
    const removedGroupIds = new Set<string>()

    for (const c of safeChanges) {
      if (c.type === 'position' && c.position) {
        explicitPosIds.add(c.id)
        const target = nodeById.get(c.id)
        if (target && (target.type === 'groupRegion' || target.data?.isGroup)) {
          const dx = c.position.x - target.position.x
          const dy = c.position.y - target.position.y
          if (dx !== 0 || dy !== 0) {
            groupDeltas.set(c.id, { dx, dy })
          }
        }
      } else if (c.type === 'remove') {
        const target = nodeById.get(c.id)
        if (target && (target.type === 'groupRegion' || target.data?.isGroup)) {
          removedGroupIds.add(c.id)
        }
      }
    }

    let nextNodes = applyNodeChanges(safeChanges, currentNodes)
    let nextEdges = get().edges
    let edgesChanged = false

    if (groupDeltas.size > 0) {
      nextNodes = nextNodes.map((n) => {
        if (!n.data?.groupId || explicitPosIds.has(n.id)) return n
        const delta = groupDeltas.get(n.data.groupId)
        if (!delta) return n
        return {
          ...n,
          position: {
            x: n.position.x + delta.dx,
            y: n.position.y + delta.dy
          }
        }
      })

      // Translate internal curve waypoints when both endpoints belong to the moved group
      const groupSetByGroupId = new Map<string, Set<string>>()
      for (const gId of groupDeltas.keys()) {
        const setIds = new Set<string>([gId])
        for (const n of currentNodes) {
          if (n.data?.groupId === gId) setIds.add(n.id)
        }
        groupSetByGroupId.set(gId, setIds)
      }

      nextEdges = nextEdges.map((e) => {
        if (!e.data?.waypoints || e.data.waypoints.length === 0) return e
        for (const [gId, delta] of groupDeltas.entries()) {
          const setIds = groupSetByGroupId.get(gId)!
          if (setIds.has(e.source) && setIds.has(e.target)) {
            edgesChanged = true
            return {
              ...e,
              data: {
                ...e.data,
                waypoints: e.data.waypoints.map((w) => ({
                  ...w,
                  x: w.x + delta.dx,
                  y: w.y + delta.dy
                }))
              }
            }
          }
        }
        return e
      })
    }

    if (removedGroupIds.size > 0) {
      nextNodes = nextNodes.map((n) =>
        n.data?.groupId && removedGroupIds.has(n.data.groupId)
          ? { ...n, data: { ...n.data, groupId: undefined } }
          : n
      )
    }

    const removedNodeIds = new Set(
      safeChanges.filter((c) => c.type === 'remove').map((c) => c.id)
    )
    if (removedNodeIds.size > 0 && Object.keys(get().subMaps).length > 0) {
      set((state) => {
        const materialized = materializeCampaignGraphs({
          ...state,
          nodes: nextNodes,
          edges: edgesChanged ? nextEdges : state.edges
        })
        const unlinked = unlinkReferencesToDeletedNodes(materialized, removedNodeIds)
        const pruned = pruneOrphanedSubMaps(unlinked.rootNodes, unlinked.subMaps)
        return hydrateBufferFromGraphs({ ...unlinked, subMaps: pruned }, state.activeMapStack)
      })
      return
    }

    set(edgesChanged ? { nodes: nextNodes, edges: nextEdges } : { nodes: nextNodes })
  },
  onEdgesChange: (changes: EdgeChange<DndEdge>[]) => {
    if (get().activeSnapshotId !== null) return
    const isPlayerEdition = get().campaignEdition === 'player'
    const currentEdges = get().edges
    const safeChanges = isPlayerEdition
      ? changes.filter((c) => {
          if (c.type !== 'remove') return true
          const target = currentEdges.find((e) => e.id === c.id)
          return !!target?.data?.isPlayerCreated
        })
      : changes
    if (safeChanges.length === 0) return
    if (safeChanges.some((c) => c.type === 'remove')) get().pushHistory()
    set({
      edges: applyEdgeChanges(safeChanges, currentEdges)
    })
  },
  onConnect: (connection: Connection) => {
    if (get().activeSnapshotId !== null) return
    get().pushHistory(true)
    set((state) => {
      const isPlayerEdition = state.campaignEdition === 'player'
      const newEdge: DndEdge = {
        id: `edge-${crypto.randomUUID()}`,
        type: 'dndEdge',
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle ?? null,
        targetHandle: connection.targetHandle ?? null,
        selected: true,
        data: {
          color: '#94a3b8',
          lineStyle: isPlayerEdition ? 'dashed' : 'solid',
          thickness: 2,
          direction: 'forward',
          ...(isPlayerEdition ? { isPlayerCreated: true, label: 'Theory' } : {})
        }
      }
      const newEdges = addEdge(newEdge, state.edges.map((e) => ({ ...e, selected: false })))
      return {
        nodes: state.nodes.map((n) => ({ ...n, selected: false })),
        edges: newEdges as DndEdge[]
      }
    })
  },
  onReconnect: (oldEdge: Edge, newConnection: Connection) => {
    if (get().activeSnapshotId !== null) return
    if (get().campaignEdition === 'player' && !(oldEdge as DndEdge).data?.isPlayerCreated) return
    get().pushHistory(true)
    set((state) => {
      const newEdges = reconnectEdge(oldEdge, newConnection, state.edges) as DndEdge[]
      return {
        nodes: state.nodes.map((n) => ({ ...n, selected: false })),
        edges: newEdges.map((e) => {
          const isJustReconnected =
            e.source === newConnection.source &&
            e.target === newConnection.target &&
            e.sourceHandle === newConnection.sourceHandle &&
            e.targetHandle === newConnection.targetHandle
          return { ...e, selected: isJustReconnected }
        })
      }
    })
  },
  addNode: (node: DndNode) => {
    if (get().activeSnapshotId !== null) return
    get().pushHistory(true)
    set((state) => {
      const isPlayerEdition = state.campaignEdition === 'player'
      const taggedNode: DndNode = isPlayerEdition
        ? { ...node, data: { ...node.data, isPlayerCreated: true, isHidden: false } }
        : node
      return {
        nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), { ...taggedNode, selected: true }],
        edges: state.edges.map((e) => ({ ...e, selected: false }))
      }
    })
  },
  addConnectedNode: (node, conn) => {
    if (get().activeSnapshotId !== null) return
    get().pushHistory(true)
    set((state) => {
      const isPlayerEdition = state.campaignEdition === 'player'
      const taggedNode: DndNode = isPlayerEdition
        ? { ...node, data: { ...node.data, isPlayerCreated: true, isHidden: false } }
        : node
      const edgeId = `edge-${crypto.randomUUID()}`
      const edgeBaseData: DndEdgeData = {
        color: '#94a3b8',
        lineStyle: isPlayerEdition ? 'dashed' : 'solid',
        thickness: 2,
        direction: 'forward',
        ...(isPlayerEdition ? { isPlayerCreated: true, label: 'Theory' } : {})
      }
      const newEdge: DndEdge = conn.isFromTargetHandle
        ? {
            id: edgeId,
            type: 'dndEdge',
            source: taggedNode.id,
            target: conn.source,
            sourceHandle: null,
            targetHandle: conn.sourceHandle ?? null,
            selected: false,
            data: edgeBaseData
          }
        : {
            id: edgeId,
            type: 'dndEdge',
            source: conn.source,
            target: taggedNode.id,
            sourceHandle: conn.sourceHandle ?? null,
            targetHandle: null,
            selected: false,
            data: edgeBaseData
          }
      return {
        nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), { ...taggedNode, selected: true }],
        edges: [...state.edges.map((e) => ({ ...e, selected: false })), newEdge]
      }
    })
  },
  deleteNode: (id: string, options?: { deleteAcrossAllMaps?: boolean }) => {
    if (get().activeSnapshotId !== null) return
    const isPlayerEdition = get().campaignEdition === 'player'
    if (isPlayerEdition) {
      const target = get().nodes.find((n) => n.id === id)
      if (!target?.data?.isPlayerCreated) return
    }
    get().pushHistory(true)
    set((state) => {
      if (options?.deleteAcrossAllMaps && Object.keys(state.subMaps).length > 0) {
        const activeMapId =
          state.activeMapStack.length > 0
            ? state.activeMapStack[state.activeMapStack.length - 1].subMapId
            : null
        const materialized = materializeCampaignGraphs(state)
        const cleaned = removeNodesAcrossAllMaps(materialized, new Set([id]), activeMapId, {
          onlyPlayerCreated: isPlayerEdition
        })
        return hydrateBufferFromGraphs(cleaned, state.activeMapStack)
      }
      const removedTargets = new Set<string>([id])
      let remainingEdges = state.edges
      let changed = true
      while (changed) {
        changed = false
        remainingEdges = remainingEdges.filter((e) => {
          if (removedTargets.has(e.source) || removedTargets.has(e.target)) {
            removedTargets.add(`proxy-${e.id}`)
            changed = true
            return false
          }
          return true
        })
      }
      const nextNodes = state.nodes
        .filter((n) => n.id !== id)
        .map((n) =>
          n.data?.groupId === id ? { ...n, data: { ...n.data, groupId: undefined } } : n
        )
      if (Object.keys(state.subMaps).length === 0) {
        return { nodes: nextNodes, edges: remainingEdges }
      }
      const materialized = materializeCampaignGraphs({
        ...state,
        nodes: nextNodes,
        edges: remainingEdges
      })
      const unlinked = unlinkReferencesToDeletedNodes(materialized, new Set([id]))
      const pruned = pruneOrphanedSubMaps(unlinked.rootNodes, unlinked.subMaps)
      return hydrateBufferFromGraphs({ ...unlinked, subMaps: pruned }, state.activeMapStack)
    })
  },
  updateNodeData: (nodeId: string, data: Partial<EntityNodeData>, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    if (recordHistory) get().pushHistory(true)
    set((state) => {
      const target = state.nodes.find((n) => n.id === nodeId)
      const nextNodes = state.nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
      )
      // Propagate canonical identity edits across Overmap <-> linked sub-map copies when sub-maps exist
      const canonicalPatch = target
        ? extractCanonicalPatch(data, { sourceIsGroup: isGroupNode(target) })
        : null
      if (target && canonicalPatch && Object.keys(state.subMaps).length > 0) {
        const canonicalId = target.data?.linkedEntityId || target.id
        const materialized = materializeCampaignGraphs({ ...state, nodes: nextNodes })
        const propagated = propagateCanonicalUpdate(materialized, canonicalId, canonicalPatch)
        return hydrateBufferFromGraphs(propagated, state.activeMapStack)
      }
      return { nodes: nextNodes }
    })
  },
  renameEntityLabel: (nodeId, nextLabel, options) => {
    if (get().activeSnapshotId !== null) return
    if (options?.recordHistory) get().pushHistory(true)
    set((state) => {
      const target = state.nodes.find((n) => n.id === nodeId)
      if (!target) return state
      const oldLabel = options?.fromLabel ?? target.data?.label ?? ''
      const updatedNodes = state.nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, label: nextLabel } } : node
      )
      const hasSubMaps = Object.keys(state.subMaps).length > 0
      const didLabelChange =
        oldLabel.trim() &&
        nextLabel.trim() &&
        oldLabel.trim().toLowerCase() !== nextLabel.trim().toLowerCase()

      if (hasSubMaps) {
        const canonicalId = target.data?.linkedEntityId || target.id
        let graphs = materializeCampaignGraphs({ ...state, nodes: updatedNodes })
        graphs = propagateCanonicalUpdate(graphs, canonicalId, { label: nextLabel })
        if (didLabelChange) {
          graphs = refactorAllMapsWikiLinks(graphs, oldLabel, nextLabel)
        }
        return hydrateBufferFromGraphs(graphs, state.activeMapStack)
      }

      if (didLabelChange) {
        return refactorGraphWikiLinks(updatedNodes, state.edges, oldLabel, nextLabel)
      }
      return { nodes: updatedNodes }
    })
  },
  batchUpdateNodes: (nodeIds, updater) => {
    if (get().activeSnapshotId !== null || nodeIds.length === 0) return
    get().pushHistory(true)
    const idSet = new Set(nodeIds)
    set((state) => ({
      nodes: state.nodes.map((n) => (idSet.has(n.id) ? updater(n) : n))
    }))
  },
  batchDeleteNodes: (nodeIds, options?: { deleteAcrossAllMaps?: boolean }) => {
    if (get().activeSnapshotId !== null || nodeIds.length === 0) return
    const isPlayerEdition = get().campaignEdition === 'player'
    const currentNodes = get().nodes
    const deletableIds = new Set(
      nodeIds.filter((id) => {
        if (!isPlayerEdition) return true
        const target = currentNodes.find((n) => n.id === id)
        return !!target?.data?.isPlayerCreated
      })
    )
    if (deletableIds.size === 0) return
    get().pushHistory(true)
    set((state) => {
      if (options?.deleteAcrossAllMaps && Object.keys(state.subMaps).length > 0) {
        const activeMapId =
          state.activeMapStack.length > 0
            ? state.activeMapStack[state.activeMapStack.length - 1].subMapId
            : null
        const materialized = materializeCampaignGraphs(state)
        const cleaned = removeNodesAcrossAllMaps(materialized, deletableIds, activeMapId, {
          onlyPlayerCreated: isPlayerEdition
        })
        return hydrateBufferFromGraphs(cleaned, state.activeMapStack)
      }
      const removedTargets = new Set<string>(deletableIds)
      let remainingEdges = state.edges
      let changed = true
      while (changed) {
        changed = false
        remainingEdges = remainingEdges.filter((e) => {
          if (removedTargets.has(e.source) || removedTargets.has(e.target)) {
            removedTargets.add(`proxy-${e.id}`)
            changed = true
            return false
          }
          return true
        })
      }
      const nextNodes = state.nodes
        .filter((n) => !deletableIds.has(n.id))
        .map((n) =>
          n.data?.groupId && deletableIds.has(n.data.groupId)
            ? { ...n, data: { ...n.data, groupId: undefined } }
            : n
        )
      if (Object.keys(state.subMaps).length === 0) {
        return { nodes: nextNodes, edges: remainingEdges }
      }
      const materialized = materializeCampaignGraphs({
        ...state,
        nodes: nextNodes,
        edges: remainingEdges
      })
      const unlinked = unlinkReferencesToDeletedNodes(materialized, deletableIds)
      const pruned = pruneOrphanedSubMaps(unlinked.rootNodes, unlinked.subMaps)
      return hydrateBufferFromGraphs({ ...unlinked, subMaps: pruned }, state.activeMapStack)
    })
  },
  setNodes: (nodes: DndNode[]) => {
    set({ nodes })
  },

  createGroupFromSelection: (options) => {
    if (get().activeSnapshotId !== null) return null
    const state = get()
    const isPlayerEdition = state.campaignEdition === 'player'
    const targetIdSet = options?.nodeIds ? new Set(options.nodeIds) : null

    const candidateMembers = state.nodes.filter((n) => {
      if (n.type === 'groupRegion' || n.data?.isGroup) return false
      if (isPlayerEdition && !n.data?.isPlayerCreated) return false
      return targetIdSet ? targetIdSet.has(n.id) : Boolean(n.selected)
    })

    if (candidateMembers.length === 0) return null
    const bounds = computeGroupBoundsForMembers(candidateMembers)
    if (!bounds) return null

    get().pushHistory(true)
    const groupId = `group-${crypto.randomUUID()}`
    const memberIds = new Set(candidateMembers.map((m) => m.id))
    const existingGroupCount = state.nodes.filter(
      (n) => n.type === 'groupRegion' || n.data?.isGroup
    ).length
    const groupLabel =
      options?.label?.trim() || `Group ${existingGroupCount + 1}`
    const customHex = normalizeHexColor(options?.customColor)
    const enableBackground = Boolean(options?.withBackground || customHex)

    const groupNode: DndNode = {
      id: groupId,
      type: 'groupRegion',
      position: { x: bounds.x, y: bounds.y },
      selected: true,
      data: {
        label: groupLabel,
        entityType: 'Group',
        isGroup: true,
        groupWidth: bounds.width,
        groupHeight: bounds.height,
        isLocked: Boolean(options?.lock),
        hasBackground: enableBackground,
        groupColor: options?.color || 'gold',
        ...(customHex ? { groupCustomColor: customHex } : {}),
        groupOpacity: 0.16,
        groupBorderStyle: enableBackground ? 'solid' : 'dashed',
        publicNotes: '',
        ...(isPlayerEdition ? { isPlayerCreated: true, isHidden: false } : {})
      }
    }

    set((prev) => ({
      nodes: [
        ...prev.nodes.map((n) =>
          memberIds.has(n.id)
            ? {
                ...n,
                selected: false,
                data: { ...n.data, groupId }
              }
            : { ...n, selected: false }
        ),
        groupNode
      ],
      edges: prev.edges.map((e) => ({ ...e, selected: false }))
    }))

    return groupId
  },

  ungroupNodes: (groupId: string) => {
    if (get().activeSnapshotId !== null) return
    const targetGroup = get().nodes.find((n) => n.id === groupId)
    if (!targetGroup) return
    if (get().campaignEdition === 'player' && !targetGroup.data?.isPlayerCreated) return

    get().pushHistory(true)
    set((state) => {
      const removedTargets = new Set<string>([groupId])
      let remainingEdges = state.edges
      let changed = true
      while (changed) {
        changed = false
        remainingEdges = remainingEdges.filter((e) => {
          if (removedTargets.has(e.source) || removedTargets.has(e.target)) {
            removedTargets.add(`proxy-${e.id}`)
            changed = true
            return false
          }
          return true
        })
      }

      const nextNodes = state.nodes
        .filter((n) => n.id !== groupId)
        .map((n) =>
          n.data?.groupId === groupId
            ? { ...n, selected: true, data: { ...n.data, groupId: undefined } }
            : { ...n, selected: false }
        )

      if (Object.keys(state.subMaps).length === 0) {
        return {
          nodes: nextNodes,
          edges: remainingEdges
        }
      }

      const materialized = materializeCampaignGraphs({
        ...state,
        nodes: nextNodes,
        edges: remainingEdges
      })
      const unlinked = unlinkReferencesToDeletedNodes(materialized, new Set([groupId]))
      const pruned = pruneOrphanedSubMaps(unlinked.rootNodes, unlinked.subMaps)
      return hydrateBufferFromGraphs({ ...unlinked, subMaps: pruned }, state.activeMapStack)
    })
  },

  deleteGroupWithContents: (groupId: string, options?: { deleteAcrossAllMaps?: boolean }) => {
    if (get().activeSnapshotId !== null) return
    const currentNodes = get().nodes
    const idsToDelete = currentNodes
      .filter((n) => n.id === groupId || n.data?.groupId === groupId)
      .map((n) => n.id)
    get().batchDeleteNodes(idsToDelete, options)
  },

  fitGroupToMembers: (groupId: string) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const members = state.nodes.filter((n) => n.data?.groupId === groupId)
    const bounds = computeGroupBoundsForMembers(members)
    if (!bounds) return

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) =>
        n.id === groupId
          ? {
              ...n,
              position: { x: bounds.x, y: bounds.y },
              data: {
                ...n.data,
                groupWidth: bounds.width,
                groupHeight: bounds.height
              }
            }
          : n
      )
    }))
  },

  tidyGroupMembers: (groupId: string) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const groupNode = state.nodes.find((n) => n.id === groupId)
    const members = state.nodes.filter(
      (n) => n.data?.groupId === groupId && n.type !== 'groupRegion' && !n.data?.isGroup
    )
    if (!groupNode || members.length === 0) return
    if (state.campaignEdition === 'player' && !groupNode.data?.isPlayerCreated) return

    const anchorX = Math.round((groupNode.position.x + 32) / 16) * 16
    const anchorY = Math.round((groupNode.position.y + 56) / 16) * 16

    const posUpdates = new Map<string, { x: number; y: number }>()
    if (members.length === 1) {
      posUpdates.set(members[0].id, { x: anchorX, y: anchorY })
    } else {
      const rawGrid = tidySelectedNodesGrid(members)
      let minX = Number.POSITIVE_INFINITY
      let minY = Number.POSITIVE_INFINITY
      rawGrid.forEach((pt) => {
        minX = Math.min(minX, pt.x)
        minY = Math.min(minY, pt.y)
      })
      const dx = Number.isFinite(minX) ? anchorX - minX : 0
      const dy = Number.isFinite(minY) ? anchorY - minY : 0
      rawGrid.forEach((pt, id) => {
        posUpdates.set(id, {
          x: Math.round((pt.x + dx) / 16) * 16,
          y: Math.round((pt.y + dy) / 16) * 16
        })
      })
    }

    const updatedMembers = members.map((m) => {
      const nextPt = posUpdates.get(m.id)
      return nextPt ? { ...m, position: nextPt } : m
    })
    const bounds = computeGroupBoundsForMembers(updatedMembers)

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (n.id === groupId && bounds) {
          return {
            ...n,
            position: { x: bounds.x, y: bounds.y },
            data: {
              ...n.data,
              groupWidth: bounds.width,
              groupHeight: bounds.height
            }
          }
        }
        const nextPt = posUpdates.get(n.id)
        return nextPt ? { ...n, position: nextPt } : n
      })
    }))
  },

  selectGroupMembers: (groupId: string) => {
    const state = get()
    const hideSecrets = state.isPlayerView || state.campaignEdition === 'player'
    const memberIds = new Set(
      state.nodes
        .filter(
          (n) =>
            n.data?.groupId === groupId &&
            n.type !== 'groupRegion' &&
            !n.data?.isGroup &&
            (!hideSecrets || !n.data?.isHidden)
        )
        .map((n) => n.id)
    )
    if (memberIds.size === 0) return
    set((prev) => ({
      nodes: prev.nodes.map((n) => ({ ...n, selected: memberIds.has(n.id) })),
      edges: prev.edges.map((e) => ({ ...e, selected: false }))
    }))
  },

  toggleNodeLock: (nodeIds: string[], forceLocked?: boolean) => {
    if (get().activeSnapshotId !== null || nodeIds.length === 0) return
    const idSet = new Set(nodeIds)
    const currentNodes = get().nodes
    const anyUnlocked = currentNodes.some((n) => idSet.has(n.id) && !n.data?.isLocked)
    const nextLocked = forceLocked !== undefined ? forceLocked : anyUnlocked

    get().pushHistory(true)
    set((state) => ({
      nodes: state.nodes.map((n) =>
        idSet.has(n.id) ? { ...n, data: { ...n.data, isLocked: nextLocked } } : n
      )
    }))
  },

  reorderNodes: (nodeIds: string[], direction: LayerReorderDirection) => {
    if (get().activeSnapshotId !== null || nodeIds.length === 0) return
    const state = get()
    const isPlayerEdition = state.campaignEdition === 'player'
    const movableIds = nodeIds.filter((id) => {
      if (!isPlayerEdition) return true
      const target = state.nodes.find((n) => n.id === id)
      return Boolean(target?.data?.isPlayerCreated)
    })
    if (movableIds.length === 0) return

    const nextNodes = reorderNodesByTier(state.nodes, movableIds, direction)
    const didChange = nextNodes.some((n, idx) => n.id !== state.nodes[idx]?.id)
    if (!didChange) return

    get().pushHistory(true)
    set({ nodes: nextNodes })
  },

  resizeEntityNode: (nodeId, patch, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const target = nodeById.get(nodeId)
    if (!target || target.type === 'groupRegion' || target.data?.isGroup) return
    if (isNodeEffectivelyLocked(target, nodeById)) return
    if (state.campaignEdition === 'player' && !target.data?.isPlayerCreated) return

    const nextRawW =
      patch.width === null
        ? undefined
        : patch.width !== undefined
          ? patch.width
          : target.data?.entityWidth
    const nextRawH =
      patch.height === null
        ? undefined
        : patch.height !== undefined
          ? patch.height
          : target.data?.entityHeight

    const { width: clampedW, height: clampedH } = resolveEntityExplicitSize({
      ...target.data,
      entityWidth: nextRawW,
      entityHeight: nextRawH
    })

    if (recordHistory) get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (n.id !== nodeId) return n
        const nextStyle: Record<string, any> = { ...(n.style || {}) }
        if (clampedW !== undefined) nextStyle.width = clampedW
        else delete nextStyle.width
        if (clampedH !== undefined) nextStyle.height = clampedH
        else delete nextStyle.height

        return {
          ...n,
          width: clampedW,
          height: clampedH,
          ...(patch.position
            ? {
                position: {
                  x: Math.round(patch.position.x),
                  y: Math.round(patch.position.y)
                }
              }
            : {}),
          style: nextStyle,
          data: {
            ...n.data,
            entityWidth: clampedW,
            entityHeight: clampedH
          }
        }
      })
    }))
  },

  resetEntitySize: (nodeIds: string[]) => {
    if (get().activeSnapshotId !== null || nodeIds.length === 0) return
    const state = get()
    const isPlayerEdition = state.campaignEdition === 'player'
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const targetIds = new Set(
      nodeIds.filter((id) => {
        const target = nodeById.get(id)
        if (!target || target.type === 'groupRegion' || target.data?.isGroup) return false
        if (isNodeEffectivelyLocked(target, nodeById)) return false
        if (isPlayerEdition && !target.data?.isPlayerCreated) return false
        return (
          target.data?.entityWidth !== undefined ||
          target.data?.entityHeight !== undefined ||
          target.width !== undefined ||
          target.height !== undefined
        )
      })
    )
    if (targetIds.size === 0) return

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (!targetIds.has(n.id)) return n
        const nextStyle: Record<string, any> = { ...(n.style || {}) }
        delete nextStyle.width
        delete nextStyle.height
        return {
          ...n,
          width: undefined,
          height: undefined,
          style: nextStyle,
          data: {
            ...n.data,
            entityWidth: undefined,
            entityHeight: undefined
          }
        }
      })
    }))
  },

  matchSelectedEntitySizes: (nodeIds: string[], mode: 'width' | 'size') => {
    if (get().activeSnapshotId !== null || nodeIds.length < 2) return
    const state = get()
    const isPlayerEdition = state.campaignEdition === 'player'
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const selectedEntities = nodeIds
      .map((id) => nodeById.get(id))
      .filter((n): n is DndNode => Boolean(n && n.type !== 'groupRegion' && !n.data?.isGroup))
    if (selectedEntities.length < 2) return

    const editableIds = new Set(
      selectedEntities
        .filter(
          (n) =>
            !isNodeEffectivelyLocked(n, nodeById) &&
            (!isPlayerEdition || Boolean(n.data?.isPlayerCreated))
        )
        .map((n) => n.id)
    )
    if (editableIds.size === 0) return

    let maxUnscaledW = 0
    let maxUnscaledH = 0
    for (const n of selectedEntities) {
      const scale = n.data?.baseScale || 1
      const { w, h } = resolveNodeSize(n)
      maxUnscaledW = Math.max(maxUnscaledW, Math.round(w / scale))
      maxUnscaledH = Math.max(maxUnscaledH, Math.round(h / scale))
    }

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (!editableIds.has(n.id)) return n
        const { width: nextW, height: nextH } = resolveEntityExplicitSize({
          ...n.data,
          entityWidth: maxUnscaledW,
          entityHeight: mode === 'size' ? maxUnscaledH : n.data?.entityHeight
        })
        const nextStyle: Record<string, any> = { ...(n.style || {}) }
        if (nextW !== undefined) nextStyle.width = nextW
        if (nextH !== undefined) nextStyle.height = nextH
        return {
          ...n,
          width: nextW,
          height: nextH,
          style: nextStyle,
          data: {
            ...n.data,
            entityWidth: nextW,
            ...(mode === 'size' ? { entityHeight: nextH } : {})
          }
        }
      })
    }))
  },

  assignNodesToGroup: (nodeIds: string[], groupId: string | undefined) => {
    if (get().activeSnapshotId !== null || nodeIds.length === 0) return
    const idSet = new Set(nodeIds)
    get().pushHistory(true)
    set((state) => ({
      nodes: state.nodes.map((n) =>
        idSet.has(n.id) && n.type !== 'groupRegion' && !n.data?.isGroup
          ? { ...n, data: { ...n.data, groupId } }
          : n
      )
    }))
  },
  deleteEdge: (id: string) => {
    if (get().activeSnapshotId !== null) return
    if (get().campaignEdition === 'player') {
      const target = get().edges.find((e) => e.id === id)
      if (!target?.data?.isPlayerCreated) return
    }
    get().pushHistory(true)
    const proxyId = `proxy-${id}`
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== id && e.source !== proxyId && e.target !== proxyId)
    }))
  },
  setEdges: (edges: DndEdge[]) => {
    set({ edges })
  },
  updateEdgeData: (edgeId: string, data: Partial<DndEdgeData>, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    if (recordHistory) get().pushHistory(true)
    set((state) => ({
      edges: state.edges.map((e) =>
        e.id === edgeId ? { ...e, data: { ...e.data, ...data } } : e
      )
    }))
  },
  reverseEdgeDirection: (edgeId: string) => {
    if (get().activeSnapshotId !== null) return
    if (get().campaignEdition === 'player') {
      const target = get().edges.find((e) => e.id === edgeId)
      if (!target?.data?.isPlayerCreated) return
    }
    get().pushHistory(true)
    set((state) => ({
      edges: state.edges.map((e) => {
        if (e.id !== edgeId) return e
        const reversedWaypoints = e.data?.waypoints ? [...e.data.waypoints].reverse() : undefined
        const prevSourceAnchor = e.data?.sourceAnchor
        const prevTargetAnchor = e.data?.targetAnchor
        const nextData: DndEdgeData = {
          ...e.data,
          waypoints: reversedWaypoints
        }
        if (prevTargetAnchor) nextData.sourceAnchor = { ...prevTargetAnchor }
        else delete nextData.sourceAnchor
        if (prevSourceAnchor) nextData.targetAnchor = { ...prevSourceAnchor }
        else delete nextData.targetAnchor
        return {
          ...e,
          source: e.target,
          target: e.source,
          sourceHandle: e.targetHandle ?? null,
          targetHandle: e.sourceHandle ?? null,
          data: nextData
        }
      })
    }))
  },
  addCustomPort: (nodeId, anchor) => {
    if (get().activeSnapshotId !== null) return null
    const state = get()
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const target = nodeById.get(nodeId)
    if (!target || (target.type as string) === 'edgeProxy') return null
    if (isNodeEffectivelyLocked(target, nodeById)) return null
    if (state.campaignEdition === 'player' && !target.data?.isPlayerCreated) return null

    const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
    const activeExisting = resolveActivePerimeterPorts(target.data, isGroup)
    let side: PerimeterSide = 'right'
    let offset = 0.25

    if (anchor?.side !== undefined && anchor?.offset !== undefined) {
      side = sanitizePerimeterSide(anchor.side, 'right')
      offset = clampPerimeterOffset(anchor.offset)
    } else {
      // Pick the first unoccupied ergonomic slot avoiding both pre-populated and added points
      const candidateSlots: PerimeterAnchor[] = [
        { side: 'right', offset: 0.25 },
        { side: 'right', offset: 0.75 },
        { side: 'left', offset: 0.25 },
        { side: 'left', offset: 0.75 },
        { side: 'top', offset: 0.38 },
        { side: 'top', offset: 0.62 },
        { side: 'bottom', offset: 0.38 },
        { side: 'bottom', offset: 0.62 },
        { side: 'right', offset: 0.15 },
        { side: 'right', offset: 0.85 },
        { side: 'left', offset: 0.15 },
        { side: 'left', offset: 0.85 }
      ]
      const chosen =
        candidateSlots.find(
          (slot) =>
            !activeExisting.some(
              (p) => p.side === slot.side && Math.abs(p.offset - slot.offset) < 0.05
            )
        ) || {
          side: sanitizePerimeterSide(anchor?.side, 'right'),
          offset: clampPerimeterOffset(0.15 + ((activeExisting.length * 0.13) % 0.7))
        }
      side = chosen.side
      offset = chosen.offset
    }

    const shape = anchor?.shape ? sanitizeCustomPortShape(anchor.shape) : 'diamond'
    const color = normalizeHexColor(anchor?.color)
    const size = anchor?.size ? sanitizeCustomPortSize(anchor.size) : 'md'
    const visibility = anchor?.visibility ? sanitizeCustomPortVisibility(anchor.visibility) : 'dm'
    const showLabel = Boolean(anchor?.showLabel)

    const newPort: CustomPerimeterPort = {
      id: `cp-${crypto.randomUUID().slice(0, 8)}`,
      side,
      offset,
      ...(anchor?.label?.trim() ? { label: anchor.label.trim() } : {}),
      ...(shape !== 'diamond' ? { shape } : {}),
      ...(color ? { color } : {}),
      ...(size !== 'md' ? { size } : {}),
      ...(visibility !== 'dm' ? { visibility } : {}),
      ...(showLabel ? { showLabel: true } : {})
    }

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              data: {
                ...n.data,
                customPorts: sanitizeCustomPorts(
                  [...(n.data?.customPorts || []), newPort],
                  isGroup,
                  false
                )
              }
            }
          : n
      )
    }))

    return newPort
  },
  updateCustomPort: (nodeId, portId, patch, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const target = nodeById.get(nodeId)
    if (!target) return
    const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
    const currentPort = resolveNodePerimeterPorts(target.data, isGroup).find(
      (p) => p.id === portId
    )
    if (!currentPort) return
    if (isNodeEffectivelyLocked(target, nodeById)) return
    if (state.campaignEdition === 'player' && !target.data?.isPlayerCreated) return

    if (recordHistory) get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (n.id !== nodeId) return n
        const nIsGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
        const basePort = resolveNodePerimeterPorts(n.data, nIsGroup).find((p) => p.id === portId)
        if (!basePort) return n
        const defaults = getDefaultPortStyleForId(portId, nIsGroup)

        const nextSide =
          patch.side !== undefined
            ? sanitizePerimeterSide(patch.side, basePort.side)
            : basePort.side
        const nextOffset =
          patch.offset !== undefined ? clampPerimeterOffset(patch.offset) : basePort.offset
        const nextLabel =
          patch.label !== undefined ? patch.label.trim() || undefined : basePort.label
        const nextShape =
          patch.shape !== undefined
            ? sanitizeCustomPortShape(patch.shape, defaults.shape)
            : sanitizeCustomPortShape(basePort.shape, defaults.shape)
        const nextColor = Object.prototype.hasOwnProperty.call(patch, 'color')
          ? normalizeHexColor(patch.color)
          : normalizeHexColor(basePort.color)
        const nextSize =
          patch.size !== undefined
            ? sanitizeCustomPortSize(patch.size, defaults.size)
            : sanitizeCustomPortSize(basePort.size, defaults.size)
        const nextVisibility =
          patch.visibility !== undefined
            ? sanitizeCustomPortVisibility(patch.visibility, defaults.visibility)
            : sanitizeCustomPortVisibility(basePort.visibility, defaults.visibility)
        const nextShowLabel =
          patch.showLabel !== undefined
            ? Boolean(patch.showLabel)
            : Boolean(basePort.showLabel)
        const nextDisabled =
          patch.disabled !== undefined ? Boolean(patch.disabled) : false

        const updated: CustomPerimeterPort = {
          id: portId,
          side: nextSide,
          offset: nextOffset,
          ...(nextLabel ? { label: nextLabel } : {}),
          shape: nextShape,
          ...(nextColor ? { color: nextColor } : {}),
          size: nextSize,
          visibility: nextVisibility,
          ...(nextShowLabel ? { showLabel: true } : {}),
          ...(nextDisabled ? { disabled: true } : {})
        }

        const existingRaw = n.data?.customPorts || []
        const hasExistingEntry = existingRaw.some((p) => p.id === portId)
        const mergedRaw = hasExistingEntry
          ? existingRaw.map((p) => (p.id === portId ? updated : p))
          : [...existingRaw, updated]

        return {
          ...n,
          data: {
            ...n.data,
            customPorts: sanitizeCustomPorts(mergedRaw, nIsGroup, false)
          }
        }
      })
    }))
  },
  removeCustomPort: (nodeId, portId) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const target = nodeById.get(nodeId)
    if (!target) return
    const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
    const removedPort = resolveActivePerimeterPorts(target.data, isGroup).find(
      (p) => p.id === portId
    )
    if (!removedPort) return
    if (isNodeEffectivelyLocked(target, nodeById)) return
    if (state.campaignEdition === 'player' && !target.data?.isPlayerCreated) return

    const fallbackAnchor: PerimeterAnchor = {
      side: sanitizePerimeterSide(removedPort.side, 'right'),
      offset: clampPerimeterOffset(removedPort.offset)
    }
    const fallbackHandle = STANDARD_SIDE_HANDLE_ID[fallbackAnchor.side]
    const builtinSpec = getBuiltinPortSpec(portId)

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (n.id !== nodeId) return n
        const nIsGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
        const existingRaw = n.data?.customPorts || []
        let nextRaw: CustomPerimeterPort[]
        if (builtinSpec) {
          const disabledEntry: CustomPerimeterPort = {
            id: builtinSpec.id,
            side: builtinSpec.side,
            offset: builtinSpec.offset,
            disabled: true
          }
          nextRaw = existingRaw.some((p) => p.id === builtinSpec.id)
            ? existingRaw.map((p) => (p.id === builtinSpec.id ? disabledEntry : p))
            : [...existingRaw, disabledEntry]
        } else {
          nextRaw = existingRaw.filter((p) => p.id !== portId)
        }
        return {
          ...n,
          data: {
            ...n.data,
            customPorts: sanitizeCustomPorts(nextRaw, nIsGroup, false)
          }
        }
      }),
      edges: prev.edges.map((e) => {
        const matchSource =
          e.source === nodeId && e.sourceHandle === portId && !e.data?.sourceAnchor
        const matchTarget =
          e.target === nodeId && e.targetHandle === portId && !e.data?.targetAnchor
        if (!matchSource && !matchTarget) return e
        return {
          ...e,
          sourceHandle: matchSource ? fallbackHandle : e.sourceHandle,
          targetHandle: matchTarget ? fallbackHandle : e.targetHandle,
          data: {
            ...e.data,
            ...(matchSource ? { sourceAnchor: { ...fallbackAnchor } } : {}),
            ...(matchTarget ? { targetAnchor: { ...fallbackAnchor } } : {})
          }
        }
      })
    }))
  },
  resetBuiltinPorts: (nodeId, portId) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const target = nodeById.get(nodeId)
    if (!target) return
    const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
    if (isNodeEffectivelyLocked(target, nodeById)) return
    if (state.campaignEdition === 'player' && !target.data?.isPlayerCreated) return
    if (!hasModifiedBuiltinPorts(target.data, isGroup)) return

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (n.id !== nodeId || !n.data?.customPorts) return n
        const nIsGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
        const filtered = n.data.customPorts.filter((p) =>
          portId ? p.id !== portId : !isBuiltinPerimeterPortId(p.id)
        )
        return {
          ...n,
          data: {
            ...n.data,
            customPorts: sanitizeCustomPorts(filtered, nIsGroup, false)
          }
        }
      })
    }))
  },
  applyPortStyleToAllNodePorts: (nodeId, sourcePortId) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const nodeById = new Map(state.nodes.map((n) => [n.id, n]))
    const target = nodeById.get(nodeId)
    if (!target) return
    const isGroup = target.type === 'groupRegion' || Boolean(target.data?.isGroup)
    if (isNodeEffectivelyLocked(target, nodeById)) return
    if (state.campaignEdition === 'player' && !target.data?.isPlayerCreated) return

    const activePorts = resolveActivePerimeterPorts(target.data, isGroup)
    const sourcePort = activePorts.find((p) => p.id === sourcePortId)
    if (!sourcePort || activePorts.length < 2) return

    const srcDefaults = getDefaultPortStyleForId(sourcePort.id, isGroup)
    const targetShape = sanitizeCustomPortShape(sourcePort.shape, srcDefaults.shape)
    const targetColor = normalizeHexColor(sourcePort.color)
    const targetSize = sanitizeCustomPortSize(sourcePort.size, srcDefaults.size)
    const targetVis = sanitizeCustomPortVisibility(sourcePort.visibility, srcDefaults.visibility)
    const targetShowLabel = Boolean(sourcePort.showLabel)

    get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => {
        if (n.id !== nodeId) return n
        const nIsGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
        const allPorts = resolveNodePerimeterPorts(n.data, nIsGroup)
        const updatedPorts: CustomPerimeterPort[] = allPorts.map((p) => {
          if (p.disabled) return p
          return {
            ...p,
            shape: targetShape,
            color: targetColor,
            size: targetSize,
            visibility: targetVis,
            showLabel: targetShowLabel
          }
        })
        return {
          ...n,
          data: {
            ...n.data,
            customPorts: sanitizeCustomPorts(updatedPorts, nIsGroup, false)
          }
        }
      })
    }))
  },
  addEdgeLabelPort: (edgeId, anchor) => {
    if (get().activeSnapshotId !== null) return null
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.label) return null
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return null

    const activeExisting = resolveActiveEdgeLabelPorts(targetEdge.data)
    let side: PerimeterSide = 'top'
    let offset = 0.5

    if (anchor?.side !== undefined && anchor?.offset !== undefined) {
      side = sanitizePerimeterSide(anchor.side, 'top')
      offset = clampPerimeterOffset(anchor.offset)
    } else {
      const candidateSlots: PerimeterAnchor[] = [
        { side: 'top', offset: 0.5 },
        { side: 'bottom', offset: 0.5 },
        { side: 'top', offset: 0.25 },
        { side: 'top', offset: 0.75 },
        { side: 'bottom', offset: 0.25 },
        { side: 'bottom', offset: 0.75 },
        { side: 'left', offset: 0.25 },
        { side: 'right', offset: 0.25 },
        { side: 'left', offset: 0.75 },
        { side: 'right', offset: 0.75 }
      ]
      const chosen =
        candidateSlots.find(
          (slot) =>
            !activeExisting.some(
              (p) => p.side === slot.side && Math.abs(p.offset - slot.offset) < 0.05
            )
        ) || {
          side: sanitizePerimeterSide(anchor?.side, 'top'),
          offset: clampPerimeterOffset(0.2 + ((activeExisting.length * 0.17) % 0.6))
        }
      side = chosen.side
      offset = chosen.offset
    }

    const shape = anchor?.shape ? sanitizeCustomPortShape(anchor.shape) : 'diamond'
    const color = normalizeHexColor(anchor?.color)
    const size = anchor?.size ? sanitizeCustomPortSize(anchor.size) : 'sm'
    const visibility = anchor?.visibility ? sanitizeCustomPortVisibility(anchor.visibility) : 'dm'
    const showLabel = Boolean(anchor?.showLabel)

    const newPort: CustomPerimeterPort = {
      id: `cp-${crypto.randomUUID().slice(0, 8)}`,
      side,
      offset,
      ...(anchor?.label?.trim() ? { label: anchor.label.trim() } : {}),
      ...(shape !== 'diamond' ? { shape } : {}),
      ...(color ? { color } : {}),
      ...(size !== 'sm' ? { size } : {}),
      ...(visibility !== 'dm' ? { visibility } : {}),
      ...(showLabel ? { showLabel: true } : {})
    }

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e
        const nextPorts = sanitizeLabelPorts([...(e.data?.labelPorts || []), newPort], false)
        return {
          ...e,
          data: {
            ...e.data,
            ...(nextPorts ? { labelPorts: nextPorts } : {})
          }
        }
      })
    }))

    return newPort
  },
  updateEdgeLabelPort: (edgeId, portId, patch, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.label) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    const currentPort = resolveEdgeLabelPerimeterPorts(targetEdge.data).find((p) => p.id === portId)
    if (!currentPort) return

    if (recordHistory) get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e
        const basePort = resolveEdgeLabelPerimeterPorts(e.data).find((p) => p.id === portId)
        if (!basePort) return e
        const defaults = getDefaultLabelPortStyleForId(portId)

        const nextSide =
          patch.side !== undefined
            ? sanitizePerimeterSide(patch.side, basePort.side)
            : basePort.side
        const nextOffset =
          patch.offset !== undefined ? clampPerimeterOffset(patch.offset) : basePort.offset
        const nextLabel =
          patch.label !== undefined ? patch.label.trim() || undefined : basePort.label
        const nextShape =
          patch.shape !== undefined
            ? sanitizeCustomPortShape(patch.shape, defaults.shape)
            : sanitizeCustomPortShape(basePort.shape, defaults.shape)
        const nextColor = Object.prototype.hasOwnProperty.call(patch, 'color')
          ? normalizeHexColor(patch.color)
          : normalizeHexColor(basePort.color)
        const nextSize =
          patch.size !== undefined
            ? sanitizeCustomPortSize(patch.size, defaults.size)
            : sanitizeCustomPortSize(basePort.size, defaults.size)
        const nextVisibility =
          patch.visibility !== undefined
            ? sanitizeCustomPortVisibility(patch.visibility, defaults.visibility)
            : sanitizeCustomPortVisibility(basePort.visibility, defaults.visibility)
        const nextShowLabel =
          patch.showLabel !== undefined ? Boolean(patch.showLabel) : Boolean(basePort.showLabel)
        const nextDisabled = patch.disabled !== undefined ? Boolean(patch.disabled) : false

        const updated: CustomPerimeterPort = {
          id: portId,
          side: nextSide,
          offset: nextOffset,
          ...(nextLabel ? { label: nextLabel } : {}),
          shape: nextShape,
          ...(nextColor ? { color: nextColor } : {}),
          size: nextSize,
          visibility: nextVisibility,
          ...(nextShowLabel ? { showLabel: true } : {}),
          ...(nextDisabled ? { disabled: true } : {})
        }

        const existingRaw = e.data?.labelPorts || []
        const hasExisting = existingRaw.some((p) => p.id === portId)
        const mergedRaw = hasExisting
          ? existingRaw.map((p) => (p.id === portId ? updated : p))
          : [...existingRaw, updated]
        const nextLabelPorts = sanitizeLabelPorts(mergedRaw, false)
        const nextData: DndEdgeData = { ...e.data }
        if (nextLabelPorts) nextData.labelPorts = nextLabelPorts
        else delete nextData.labelPorts

        return { ...e, data: nextData }
      })
    }))
  },
  removeEdgeLabelPort: (edgeId, portId) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.label) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    const removedPort = resolveActiveEdgeLabelPorts(targetEdge.data).find((p) => p.id === portId)
    if (!removedPort) return

    const fallbackAnchor: PerimeterAnchor = {
      side: sanitizePerimeterSide(removedPort.side, 'top'),
      offset: clampPerimeterOffset(removedPort.offset)
    }
    const builtinSpec = getLabelBuiltinPortSpec(portId)
    const proxyId = `proxy-${edgeId}`

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id === edgeId) {
          const existingRaw = e.data?.labelPorts || []
          let nextRaw: CustomPerimeterPort[]
          if (builtinSpec) {
            const disabledEntry: CustomPerimeterPort = {
              id: builtinSpec.id,
              side: builtinSpec.side,
              offset: builtinSpec.offset,
              disabled: true
            }
            nextRaw = existingRaw.some((p) => p.id === builtinSpec.id)
              ? existingRaw.map((p) => (p.id === builtinSpec.id ? disabledEntry : p))
              : [...existingRaw, disabledEntry]
          } else {
            nextRaw = existingRaw.filter((p) => p.id !== portId)
          }
          const nextLabelPorts = sanitizeLabelPorts(nextRaw, false)
          const nextData: DndEdgeData = { ...e.data }
          if (nextLabelPorts) nextData.labelPorts = nextLabelPorts
          else delete nextData.labelPorts
          return { ...e, data: nextData }
        }

        const matchSource =
          e.source === proxyId &&
          (e.sourceHandle || 'source') === portId &&
          !e.data?.sourceAnchor
        const matchTarget =
          e.target === proxyId &&
          (e.targetHandle || 'target') === portId &&
          !e.data?.targetAnchor
        if (!matchSource && !matchTarget) return e
        return {
          ...e,
          sourceHandle: matchSource ? 'source' : e.sourceHandle,
          targetHandle: matchTarget ? 'target' : e.targetHandle,
          data: {
            ...e.data,
            ...(matchSource ? { sourceAnchor: { ...fallbackAnchor } } : {}),
            ...(matchTarget ? { targetAnchor: { ...fallbackAnchor } } : {})
          }
        }
      })
    }))
  },
  resetEdgeLabelBuiltinPorts: (edgeId, portId) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.labelPorts) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return
    if (!hasModifiedLabelBuiltinPorts(targetEdge.data)) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId || !e.data?.labelPorts) return e
        const filtered = e.data.labelPorts.filter((p) =>
          portId ? p.id !== portId : !isLabelBuiltinPortId(p.id)
        )
        const nextLabelPorts = sanitizeLabelPorts(filtered, false)
        const nextData: DndEdgeData = { ...e.data }
        if (nextLabelPorts) nextData.labelPorts = nextLabelPorts
        else delete nextData.labelPorts
        return { ...e, data: nextData }
      })
    }))
  },
  applyLabelPortStyleToAll: (edgeId, sourcePortId) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.label) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    const activePorts = resolveActiveEdgeLabelPorts(targetEdge.data)
    const sourcePort = activePorts.find((p) => p.id === sourcePortId)
    if (!sourcePort || activePorts.length < 2) return

    const srcDefaults = getDefaultLabelPortStyleForId(sourcePort.id)
    const targetShape = sanitizeCustomPortShape(sourcePort.shape, srcDefaults.shape)
    const targetColor = normalizeHexColor(sourcePort.color)
    const targetSize = sanitizeCustomPortSize(sourcePort.size, srcDefaults.size)
    const targetVis = sanitizeCustomPortVisibility(sourcePort.visibility, srcDefaults.visibility)
    const targetShowLabel = Boolean(sourcePort.showLabel)

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e
        const allPorts = resolveEdgeLabelPerimeterPorts(e.data)
        const updatedPorts: CustomPerimeterPort[] = allPorts.map((p) => {
          if (p.disabled) return p
          return {
            ...p,
            shape: targetShape,
            color: targetColor,
            size: targetSize,
            visibility: targetVis,
            showLabel: targetShowLabel
          }
        })
        const nextLabelPorts = sanitizeLabelPorts(updatedPorts, false)
        const nextData: DndEdgeData = { ...e.data }
        if (nextLabelPorts) nextData.labelPorts = nextLabelPorts
        else delete nextData.labelPorts
        return { ...e, data: nextData }
      })
    }))
  },
  updateEdgeEndpointAnchor: (edgeId, which, placement, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const edge = state.edges.find((e) => e.id === edgeId)
    if (!edge) return
    if (state.campaignEdition === 'player' && !edge.data?.isPlayerCreated) return

    if (recordHistory) get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e
        const nextData: DndEdgeData = { ...e.data }

        if (placement.customPortId) {
          if (which === 'source') {
            delete nextData.sourceAnchor
            return { ...e, sourceHandle: placement.customPortId, data: nextData }
          } else {
            delete nextData.targetAnchor
            return { ...e, targetHandle: placement.customPortId, data: nextData }
          }
        }

        if (placement.anchor === null) {
          if (which === 'source') {
            const isProxyHost = e.source.startsWith('proxy-')
            const prevAnchor = e.data?.sourceAnchor
            delete nextData.sourceAnchor
            const curH = e.sourceHandle
            if (isProxyHost) {
              return { ...e, sourceHandle: 'source', data: nextData }
            }
            const portSide =
              curH && curH.startsWith('cp-')
                ? prev.nodes
                    .find((n) => n.id === e.source)
                    ?.data?.customPorts?.find((p) => p.id === curH)?.side
                : undefined
            const nextH =
              curH && curH.startsWith('cp-')
                ? STANDARD_SIDE_HANDLE_ID[portSide || prevAnchor?.side || 'right']
                : curH
            return { ...e, sourceHandle: nextH ?? null, data: nextData }
          } else {
            const isProxyHost = e.target.startsWith('proxy-')
            const prevAnchor = e.data?.targetAnchor
            delete nextData.targetAnchor
            const curH = e.targetHandle
            if (isProxyHost) {
              return { ...e, targetHandle: 'target', data: nextData }
            }
            const portSide =
              curH && curH.startsWith('cp-')
                ? prev.nodes
                    .find((n) => n.id === e.target)
                    ?.data?.customPorts?.find((p) => p.id === curH)?.side
                : undefined
            const nextH =
              curH && curH.startsWith('cp-')
                ? STANDARD_SIDE_HANDLE_ID[portSide || prevAnchor?.side || 'left']
                : curH
            return { ...e, targetHandle: nextH ?? null, data: nextData }
          }
        }

        const sanitizedAnchor: PerimeterAnchor = {
          side: sanitizePerimeterSide(placement.anchor.side, which === 'source' ? 'right' : 'left'),
          offset: clampPerimeterOffset(placement.anchor.offset)
        }
        const hostId = which === 'source' ? e.source : e.target
        const sideHandle = hostId.startsWith('proxy-')
          ? which === 'source'
            ? 'source'
            : 'target'
          : STANDARD_SIDE_HANDLE_ID[sanitizedAnchor.side]

        if (which === 'source') {
          nextData.sourceAnchor = sanitizedAnchor
          return { ...e, sourceHandle: sideHandle, data: nextData }
        } else {
          nextData.targetAnchor = sanitizedAnchor
          return { ...e, targetHandle: sideHandle, data: nextData }
        }
      })
    }))
  },
  reconnectEdgeEndpoint: (edgeId, which, nextNodeId, placement, recordHistory = true) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const edge = state.edges.find((e) => e.id === edgeId)
    if (!edge) return
    if (state.campaignEdition === 'player' && !edge.data?.isPlayerCreated) return

    const nextSource = which === 'source' ? nextNodeId : edge.source
    const nextTarget = which === 'target' ? nextNodeId : edge.target
    if (nextSource === nextTarget) return
    if (nextNodeId.startsWith('proxy-')) {
      const blocked = collectDescendantProxyEdgeIds(edgeId, state.edges)
      if (blocked.has(nextNodeId.slice(6))) return
    }

    const sanitizedAnchor: PerimeterAnchor = {
      side: sanitizePerimeterSide(placement.anchor.side, which === 'source' ? 'right' : 'left'),
      offset: clampPerimeterOffset(placement.anchor.offset)
    }
    const handleId =
      placement.customPortId ||
      (nextNodeId.startsWith('proxy-')
        ? which === 'source'
          ? 'source'
          : 'target'
        : STANDARD_SIDE_HANDLE_ID[sanitizedAnchor.side])

    if (recordHistory) get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => ({ ...n, selected: false })),
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return { ...e, selected: false }
        const nextData: DndEdgeData = { ...e.data }
        if (which === 'source') {
          if (placement.customPortId) delete nextData.sourceAnchor
          else nextData.sourceAnchor = sanitizedAnchor
          return {
            ...e,
            source: nextNodeId,
            sourceHandle: handleId,
            selected: true,
            data: nextData
          }
        } else {
          if (placement.customPortId) delete nextData.targetAnchor
          else nextData.targetAnchor = sanitizedAnchor
          return {
            ...e,
            target: nextNodeId,
            targetHandle: handleId,
            selected: true,
            data: nextData
          }
        }
      })
    }))
  },
  resetEdgeEndpointAnchors: (edgeId: string) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const edge = state.edges.find((e) => e.id === edgeId)
    if (!edge) return
    if (state.campaignEdition === 'player' && !edge.data?.isPlayerCreated) return

    const hasSourceCustom =
      Boolean(edge.data?.sourceAnchor) || Boolean(edge.sourceHandle?.startsWith('cp-'))
    const hasTargetCustom =
      Boolean(edge.data?.targetAnchor) || Boolean(edge.targetHandle?.startsWith('cp-'))
    if (!hasSourceCustom && !hasTargetCustom) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e
        const nextData: DndEdgeData = { ...e.data }
        const prevSA = nextData.sourceAnchor
        const prevTA = nextData.targetAnchor
        delete nextData.sourceAnchor
        delete nextData.targetAnchor
        const sourcePortSide = e.sourceHandle?.startsWith('cp-')
          ? prev.nodes
              .find((n) => n.id === e.source)
              ?.data?.customPorts?.find((p) => p.id === e.sourceHandle)?.side
          : undefined
        const targetPortSide = e.targetHandle?.startsWith('cp-')
          ? prev.nodes
              .find((n) => n.id === e.target)
              ?.data?.customPorts?.find((p) => p.id === e.targetHandle)?.side
          : undefined
        const nextSH = e.sourceHandle?.startsWith('cp-')
          ? e.source.startsWith('proxy-')
            ? 'source'
            : STANDARD_SIDE_HANDLE_ID[sourcePortSide || prevSA?.side || 'right']
          : e.sourceHandle
        const nextTH = e.targetHandle?.startsWith('cp-')
          ? e.target.startsWith('proxy-')
            ? 'target'
            : STANDARD_SIDE_HANDLE_ID[targetPortSide || prevTA?.side || 'left']
          : e.targetHandle
        return {
          ...e,
          sourceHandle: nextSH ?? null,
          targetHandle: nextTH ?? null,
          data: nextData
        }
      })
    }))
  },
  addWaypoint: (edgeId: string, x: number, y: number) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id === edgeId) {
          const waypoints = e.data?.waypoints || []
          const sourcePt = resolveEdgeEndpointPoint(e, 'source', prev.nodes, prev.edges)
          const targetPt = resolveEdgeEndpointPoint(e, 'target', prev.nodes, prev.edges)
          const nextWaypoints = insertWaypointInNearestSegment(
            waypoints,
            sourcePt,
            targetPt,
            x,
            y
          )
          return {
            ...e,
            data: {
              ...e.data,
              waypoints: nextWaypoints
            }
          }
        }
        return e
      })
    }))
  },
  insertWaypointAdjacent: (
    edgeId: string,
    waypointId: string,
    direction: 'before' | 'after'
  ) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.waypoints) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    const waypointIndex = targetEdge.data.waypoints.findIndex((w) => w.id === waypointId)
    if (waypointIndex < 0) return

    const sourcePt = resolveEdgeEndpointPoint(targetEdge, 'source', state.nodes, state.edges)
    const targetPt = resolveEdgeEndpointPoint(targetEdge, 'target', state.nodes, state.edges)
    const pos = computeAdjacentWaypointPosition(
      targetEdge.data.waypoints,
      waypointIndex,
      direction,
      sourcePt,
      targetPt
    )
    const insertIdx = direction === 'before' ? waypointIndex : waypointIndex + 1

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId || !e.data?.waypoints) return e
        const copy = [...e.data.waypoints]
        const currentIdx = copy.findIndex((w) => w.id === waypointId)
        const targetIdx =
          currentIdx >= 0 ? (direction === 'before' ? currentIdx : currentIdx + 1) : insertIdx
        copy.splice(Math.min(copy.length, Math.max(0, targetIdx)), 0, {
          id: crypto.randomUUID(),
          x: pos.x,
          y: pos.y
        })
        return {
          ...e,
          data: {
            ...e.data,
            waypoints: copy
          }
        }
      })
    }))
  },
  alignWaypoint: (edgeId: string, waypointId: string, mode: WaypointAlignMode) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.waypoints) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    const waypointIndex = targetEdge.data.waypoints.findIndex((w) => w.id === waypointId)
    if (waypointIndex < 0) return

    const current = targetEdge.data.waypoints[waypointIndex]
    const sourcePt = resolveEdgeEndpointPoint(targetEdge, 'source', state.nodes, state.edges)
    const targetPt = resolveEdgeEndpointPoint(targetEdge, 'target', state.nodes, state.edges)
    const aligned = computeAlignedWaypointPosition(
      targetEdge.data.waypoints,
      waypointIndex,
      mode,
      sourcePt,
      targetPt
    )
    if (!aligned || (aligned.x === current.x && aligned.y === current.y)) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId || !e.data?.waypoints) return e
        return {
          ...e,
          data: {
            ...e.data,
            waypoints: e.data.waypoints.map((w) =>
              w.id === waypointId ? { ...w, x: aligned.x, y: aligned.y } : w
            )
          }
        }
      })
    }))
  },
  updateWaypoint: (edgeId: string, waypointId: string, x: number, y: number) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id === edgeId && e.data?.waypoints) {
          return {
            ...e,
            data: {
              ...e.data,
              waypoints: e.data.waypoints.map((w) => (w.id === waypointId ? { ...w, x, y } : w))
            }
          }
        }
        return e
      })
    }))
  },
  removeWaypoint: (edgeId: string, waypointId: string) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.waypoints?.some((w) => w.id === waypointId)) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id === edgeId && e.data?.waypoints) {
          const remaining = e.data.waypoints.filter((w) => w.id !== waypointId)
          return {
            ...e,
            data: {
              ...e.data,
              waypoints: remaining.length > 0 ? remaining : undefined
            }
          }
        }
        return e
      })
    }))
  },
  clearWaypoints: (edgeId: string) => {
    if (get().activeSnapshotId !== null) return
    const state = get()
    const targetEdge = state.edges.find((e) => e.id === edgeId)
    if (!targetEdge || !targetEdge.data?.waypoints?.length) return
    if (state.campaignEdition === 'player' && !targetEdge.data?.isPlayerCreated) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) =>
        e.id === edgeId ? { ...e, data: { ...e.data, waypoints: undefined } } : e
      )
    }))
  },

  // Clipboard & Duplication
  clipboard: null,
  copySelection: (overrideNodeId?: string) => {
    const { nodes, edges } = get()
    const baseSelected = overrideNodeId
      ? nodes.filter((n) => n.id === overrideNodeId)
      : nodes.filter((n) => n.selected)
    if (baseSelected.length === 0) return

    const selectedGroupIds = new Set(
      baseSelected
        .filter((n) => n.type === 'groupRegion' || n.data?.isGroup)
        .map((n) => n.id)
    )
    const expandedNodes =
      selectedGroupIds.size > 0
        ? nodes.filter(
            (n) =>
              baseSelected.some((b) => b.id === n.id) ||
              (n.data?.groupId !== undefined && selectedGroupIds.has(n.data.groupId))
          )
        : baseSelected

    const selectedIds = new Set(expandedNodes.map((n) => n.id))
    const internalEdges = edges.filter(
      (e) => selectedIds.has(e.source) && selectedIds.has(e.target)
    )
    set({
      clipboard: {
        nodes: expandedNodes.map(cleanNodeForPersistence),
        edges: internalEdges.map(cleanEdgeForPersistence)
      }
    })
  },
  pasteClipboard: (targetPosition?: { x: number; y: number }) => {
    const { clipboard, activeSnapshotId } = get()
    if (!clipboard || clipboard.nodes.length === 0 || activeSnapshotId !== null) return

    get().pushHistory(true)
    const minX = Math.min(...clipboard.nodes.map((n) => n.position.x))
    const minY = Math.min(...clipboard.nodes.map((n) => n.position.y))
    const dx = targetPosition ? targetPosition.x - minX : 48
    const dy = targetPosition ? targetPosition.y - minY : 48

    const isPlayerEdition = get().campaignEdition === 'player'
    const idMap = new Map<string, string>()
    const portIdMapByOldNodeId = new Map<string, Map<string, string>>()
    for (const n of clipboard.nodes) {
      const isGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
      idMap.set(n.id, isGroup ? `group-${crypto.randomUUID()}` : crypto.randomUUID())
      if (n.data?.customPorts && n.data.customPorts.length > 0) {
        const portMap = new Map<string, string>()
        for (const p of n.data.customPorts) {
          if (!isBuiltinPerimeterPortId(p.id)) {
            portMap.set(p.id, `cp-${crypto.randomUUID().slice(0, 8)}`)
          }
        }
        if (portMap.size > 0) {
          portIdMapByOldNodeId.set(n.id, portMap)
        }
      }
    }

    const newNodes: DndNode[] = clipboard.nodes.map((n) => {
      const newId = idMap.get(n.id)!
      const remappedGroupId = n.data.groupId ? idMap.get(n.data.groupId) : undefined
      const portMap = portIdMapByOldNodeId.get(n.id)
      const remappedPorts =
        n.data?.customPorts && portMap
          ? n.data.customPorts.map((p) => ({
              ...p,
              id: portMap.get(p.id) || p.id
            }))
          : n.data?.customPorts
      const { subMapId: _stripSubMapId, ...safeData } = n.data
      return {
        ...n,
        id: newId,
        position: { x: n.position.x + dx, y: n.position.y + dy },
        selected: true,
        data: {
          ...safeData,
          groupId: remappedGroupId,
          ...(remappedPorts ? { customPorts: remappedPorts } : {}),
          label: clipboard.nodes.length === 1 ? `${n.data.label} (Copy)` : n.data.label,
          ...(isPlayerEdition ? { isPlayerCreated: true, isHidden: false } : {})
        }
      }
    })

    const edgeIdMap = new Map<string, string>()
    const labelPortMapByOldEdgeId = new Map<string, Map<string, string>>()
    for (const e of clipboard.edges) {
      edgeIdMap.set(e.id, `edge-${crypto.randomUUID()}`)
      if (e.data?.labelPorts && e.data.labelPorts.length > 0) {
        const portMap = new Map<string, string>()
        for (const p of e.data.labelPorts) {
          if (!isLabelBuiltinPortId(p.id)) {
            portMap.set(p.id, `cp-${crypto.randomUUID().slice(0, 8)}`)
          }
        }
        if (portMap.size > 0) {
          labelPortMapByOldEdgeId.set(e.id, portMap)
        }
      }
    }

    const newEdges: DndEdge[] = clipboard.edges.map((e) => {
      const nextEdgeId = edgeIdMap.get(e.id)!
      const nextSource = e.source.startsWith('proxy-')
        ? edgeIdMap.has(e.source.slice(6))
          ? `proxy-${edgeIdMap.get(e.source.slice(6))!}`
          : e.source
        : idMap.get(e.source) || e.source
      const nextTarget = e.target.startsWith('proxy-')
        ? edgeIdMap.has(e.target.slice(6))
          ? `proxy-${edgeIdMap.get(e.target.slice(6))!}`
          : e.target
        : idMap.get(e.target) || e.target
      const sourcePortMap = e.source.startsWith('proxy-')
        ? labelPortMapByOldEdgeId.get(e.source.slice(6))
        : portIdMapByOldNodeId.get(e.source)
      const targetPortMap = e.target.startsWith('proxy-')
        ? labelPortMapByOldEdgeId.get(e.target.slice(6))
        : portIdMapByOldNodeId.get(e.target)
      const nextSourceHandle =
        e.sourceHandle && sourcePortMap?.has(e.sourceHandle)
          ? sourcePortMap.get(e.sourceHandle)!
          : e.sourceHandle
      const nextTargetHandle =
        e.targetHandle && targetPortMap?.has(e.targetHandle)
          ? targetPortMap.get(e.targetHandle)!
          : e.targetHandle
      const ownLabelPortMap = labelPortMapByOldEdgeId.get(e.id)
      const remappedLabelPorts =
        e.data?.labelPorts && ownLabelPortMap
          ? e.data.labelPorts.map((p) => ({
              ...p,
              id: ownLabelPortMap.get(p.id) || p.id
            }))
          : e.data?.labelPorts
      return {
        ...e,
        id: nextEdgeId,
        source: nextSource,
        target: nextTarget,
        sourceHandle: nextSourceHandle ?? null,
        targetHandle: nextTargetHandle ?? null,
        selected: false,
        data: {
          ...e.data,
          ...(remappedLabelPorts ? { labelPorts: remappedLabelPorts } : {}),
          ...(isPlayerEdition ? { isPlayerCreated: true, isHidden: false } : {}),
          waypoints: e.data?.waypoints?.map((w) => ({
            id: crypto.randomUUID(),
            x: w.x + dx,
            y: w.y + dy
          }))
        }
      }
    })

    set((state) => ({
      nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges]
    }))
  },
  duplicateSelection: (overrideNodeId?: string) => {
    get().copySelection(overrideNodeId)
    get().pasteClipboard()
  },

  isPlayerView: false,
  togglePlayerView: () => {
    set((state) => {
      const nextIsPlayer = !state.isPlayerView
      if (nextIsPlayer && state.activeMapStack.length > 0) {
        const graphs = materializeCampaignGraphs(state)
        // Truncate stack at the first private sub-map or hidden owner so zero secrets leak in Player View
        const safeStack: MapStackFrame[] = []
        let parentNodes = graphs.rootNodes
        for (const frame of state.activeMapStack) {
          const owner = parentNodes.find((n) => n.id === frame.ownerNodeId)
          const sm = graphs.subMaps[frame.subMapId]
          if (!owner || owner.data?.isHidden || !sm || !sm.playerVisible) break
          safeStack.push(frame)
          parentNodes = sm.nodes
        }
        if (safeStack.length !== state.activeMapStack.length) {
          const hydrated = hydrateBufferFromGraphs(graphs, safeStack)
          return {
            ...hydrated,
            canvasTheme: resolveStackCanvasTheme(
              hydrated.subMaps,
              safeStack,
              state.rootCanvasTheme
            ),
            isPlayerView: true
          }
        }
      }
      return { isPlayerView: nextIsPlayer }
    })
  },
  isDarkMode: getInitialDarkMode(),
  setDarkModeFromSystem: (isDark: boolean) => {
    document.documentElement.classList.toggle('dark', isDark)
    set({ isDarkMode: isDark })
  },
  toggleDarkMode: () => {
    set((state) => {
      const nextDark = !state.isDarkMode
      const targetScheme = nextDark ? 'dark' : 'light'
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      const systemScheme = systemPrefersDark ? 'dark' : 'light'

      try {
        const meta = document.querySelector('meta[name="color-scheme"]') as HTMLMetaElement | null
        if (targetScheme === systemScheme) {
          localStorage.removeItem('color-scheme')
          if (meta) meta.content = 'light dark'
        } else {
          localStorage.setItem('color-scheme', targetScheme)
          if (meta) meta.content = targetScheme
        }
      } catch {
        // Ignore storage error
      }

      document.documentElement.classList.toggle('dark', nextDark)
      return { isDarkMode: nextDark }
    })
  },
  dragSnapEnabled: getInitialDragSnapEnabled(),
  dragSnapSize: getInitialDragSnapSize(),
  toggleDragSnap: (forceEnabled?: boolean) => {
    set((state) => {
      const nextEnabled =
        typeof forceEnabled === 'boolean' ? forceEnabled : !state.dragSnapEnabled
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(DRAG_SNAP_ENABLED_STORAGE_KEY, nextEnabled ? 'true' : 'false')
        }
      } catch {
        // Ignore storage error
      }
      return { dragSnapEnabled: nextEnabled }
    })
  },
  setDragSnapOption: (option: DragSnapOption) => {
    if (option === 0) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(DRAG_SNAP_ENABLED_STORAGE_KEY, 'false')
        }
      } catch {
        // Ignore storage error
      }
      set({ dragSnapEnabled: false })
      return
    }
    const nextSize = sanitizeDragSnapSize(option)
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(DRAG_SNAP_ENABLED_STORAGE_KEY, 'true')
        localStorage.setItem(DRAG_SNAP_SIZE_STORAGE_KEY, String(nextSize))
      }
    } catch {
      // Ignore storage error
    }
    set({ dragSnapEnabled: true, dragSnapSize: nextSize })
  },

  visibleTypes: {
    PC: true,
    NPC: true,
    Location: true,
    Item: true,
    Organization: true,
    Event: true,
    Group: true,
    ...STARTER_CUSTOM_ENTITY_TYPES.reduce((acc, t) => ({ ...acc, [t.label]: true }), {})
  },
  toggleTypeVisibility: (type: string) => {
    set((state) => ({
      visibleTypes: {
        ...state.visibleTypes,
        [type]: state.visibleTypes[type] === false ? true : false
      }
    }))
  },
  setAllEntityVisibility: (visible: boolean) => {
    set((state) => {
      const nextTypes: Record<string, boolean> = {
        PC: visible,
        NPC: visible,
        Location: visible,
        Item: visible,
        Organization: visible,
        Event: visible,
        Group: state.visibleTypes.Group !== false
      }
      state.customEntityTypes.forEach((t) => {
        nextTypes[t.label] = visible
      })
      return { visibleTypes: nextTypes }
    })
  },
  setAllEdgeVisibility: (visible: boolean) => {
    set((state) => {
      const nextEdges: Record<string, boolean> = {
        [OTHER_EDGE_FILTER_KEY]: visible
      }
      state.connectionPresets.forEach((p) => {
        nextEdges[p.label] = visible
      })
      return { visibleEdgeTypes: nextEdges }
    })
  },
  setAllTypesVisibility: (visible: boolean) => {
    set((state) => {
      const nextTypes: Record<string, boolean> = {
        PC: visible,
        NPC: visible,
        Location: visible,
        Item: visible,
        Organization: visible,
        Event: visible,
        Group: visible
      }
      state.customEntityTypes.forEach((t) => {
        nextTypes[t.label] = visible
      })
      const nextEdges: Record<string, boolean> = {
        [OTHER_EDGE_FILTER_KEY]: visible
      }
      state.connectionPresets.forEach((p) => {
        nextEdges[p.label] = visible
      })
      return { visibleTypes: nextTypes, visibleEdgeTypes: nextEdges }
    })
  },
  connectionPresets: STARTER_CONNECTION_PRESETS,
  saveConnectionPreset: (preset: ConnectionPreset) => {
    set((state) => {
      const exists = state.connectionPresets.find((p) => p.label === preset.label)
      if (exists) {
        return {
          connectionPresets: state.connectionPresets.map((p) =>
            p.label === preset.label ? preset : p
          )
        }
      }
      return {
        connectionPresets: [...state.connectionPresets, preset],
        visibleEdgeTypes: { ...state.visibleEdgeTypes, [preset.label]: true }
      }
    })
  },
  deleteConnectionPreset: (label: string) => {
    set((state) => {
      const nextVisible = { ...state.visibleEdgeTypes }
      delete nextVisible[label]
      return {
        connectionPresets: state.connectionPresets.filter((p) => p.label !== label),
        visibleEdgeTypes: nextVisible
      }
    })
  },
  visibleEdgeTypes: {},
  toggleEdgeTypeVisibility: (label: string) => {
    set((state) => ({
      visibleEdgeTypes: {
        ...state.visibleEdgeTypes,
        [label]: state.visibleEdgeTypes[label] === false ? true : false
      }
    }))
  },
  customEntityTypes: STARTER_CUSTOM_ENTITY_TYPES,
  addCustomEntityType: (type: CustomEntityType) => {
    set((state) => ({
      customEntityTypes: [...state.customEntityTypes, type],
      visibleTypes: { ...state.visibleTypes, [type.label]: true }
    }))
  },
  updateCustomEntityType: (oldLabel: string, updated: CustomEntityType) => {
    const trimmedNext = updated.label.trim()
    if (!trimmedNext) return
    const nextType: CustomEntityType = { ...updated, label: trimmedNext }
    if (oldLabel !== trimmedNext && get().nodes.some((n) => n.data.entityType === oldLabel)) {
      get().pushHistory(true)
    }
    set((state) => {
      const nextCustom = state.customEntityTypes.map((t) =>
        t.label === oldLabel ? nextType : t
      )
      const nextVisible = { ...state.visibleTypes }
      const wasVisible = nextVisible[oldLabel] !== false
      if (oldLabel !== trimmedNext) {
        delete nextVisible[oldLabel]
      }
      nextVisible[trimmedNext] = wasVisible
      const nextNodes =
        oldLabel !== trimmedNext
          ? state.nodes.map((n) =>
              n.data.entityType === oldLabel
                ? { ...n, data: { ...n.data, entityType: trimmedNext } }
                : n
            )
          : state.nodes
      return {
        customEntityTypes: nextCustom,
        visibleTypes: nextVisible,
        nodes: nextNodes
      }
    })
  },
  removeCustomEntityType: (label: string) => {
    set((state) => ({
      customEntityTypes: state.customEntityTypes.filter((t) => t.label !== label)
    }))
  },

  // Camera Bookmarks
  cameraBookmarks: STARTER_CAMERA_BOOKMARKS,
  addCameraBookmark: (bookmark) => {
    const created: CameraBookmark = {
      id: bookmark.id || `bm-${crypto.randomUUID()}`,
      label: bookmark.label.trim() || `View ${get().cameraBookmarks.length + 1}`,
      centerX: Math.round(bookmark.centerX),
      centerY: Math.round(bookmark.centerY),
      zoom: Number(bookmark.zoom.toFixed(2)),
      playerVisible: bookmark.playerVisible !== false
    }
    set((state) => ({
      cameraBookmarks: [...state.cameraBookmarks, created]
    }))
    return created
  },
  updateCameraBookmark: (id, patch) => {
    set((state) => ({
      cameraBookmarks: state.cameraBookmarks.map((b) =>
        b.id === id
          ? {
              ...b,
              ...patch,
              label: patch.label !== undefined ? patch.label.trim() || b.label : b.label
            }
          : b
      )
    }))
  },
  deleteCameraBookmark: (id) => {
    set((state) => ({
      cameraBookmarks: state.cameraBookmarks.filter((b) => b.id !== id)
    }))
  },

  // Session Timeline Snapshots
  snapshots: STARTER_SNAPSHOTS,
  activeSnapshotId: null,
  showSnapshotDiff: false,
  diffTargetSnapshotId: 'live',
  setDiffTargetSnapshotId: (id) => {
    set({ diffTargetSnapshotId: id })
  },
  createSnapshot: ({ title, sessionNumber, summary, playerVisible = true }) => {
    set((state) => {
      const graphs = materializeCampaignGraphs(state)
      const cleanedSubMaps =
        Object.keys(graphs.subMaps).length > 0
          ? Object.fromEntries(
              Object.entries(graphs.subMaps).map(([id, sm]) => [
                id,
                {
                  ...sm,
                  nodes: sm.nodes.map(cleanNodeForPersistence),
                  edges: sm.edges.map(cleanEdgeForPersistence)
                }
              ])
            )
          : undefined
      const newSnap: CampaignSnapshot = {
        id: `snap-${crypto.randomUUID()}`,
        title: title.trim() || `Snapshot ${state.snapshots.length + 1}`,
        sessionNumber,
        createdAt: new Date().toISOString(),
        summary: summary?.trim() || '',
        playerVisible,
        nodes: graphs.rootNodes.map(cleanNodeForPersistence),
        edges: graphs.rootEdges.map(cleanEdgeForPersistence),
        ...(cleanedSubMaps ? { subMaps: cleanedSubMaps } : {})
      }
      const nextSnaps = [...state.snapshots, newSnap].sort((a, b) => {
        if (a.sessionNumber !== undefined && b.sessionNumber !== undefined) {
          return a.sessionNumber - b.sessionNumber
        }
        return a.createdAt.localeCompare(b.createdAt)
      })
      return { snapshots: nextSnaps }
    })
  },
  updateSnapshotMeta: (id, patch) => {
    set((state) => {
      const nextSnaps = state.snapshots
        .map((s) => {
          if (s.id !== id) return s
          return {
            ...s,
            ...(patch.title !== undefined ? { title: patch.title.trim() || s.title } : {}),
            ...(patch.sessionNumber !== undefined ? { sessionNumber: patch.sessionNumber } : {}),
            ...(patch.summary !== undefined ? { summary: patch.summary.trim() } : {}),
            ...(patch.playerVisible !== undefined ? { playerVisible: patch.playerVisible } : {})
          }
        })
        .sort((a, b) => {
          if (a.sessionNumber !== undefined && b.sessionNumber !== undefined) {
            return a.sessionNumber - b.sessionNumber
          }
          return a.createdAt.localeCompare(b.createdAt)
        })
      return { snapshots: nextSnaps }
    })
  },
  deleteSnapshot: (id: string) => {
    set((state) => ({
      snapshots: state.snapshots.filter((s) => s.id !== id),
      activeSnapshotId: state.activeSnapshotId === id ? null : state.activeSnapshotId,
      diffTargetSnapshotId: state.diffTargetSnapshotId === id ? 'live' : state.diffTargetSnapshotId
    }))
  },
  setActiveSnapshot: (id: string | null) => {
    const state = get()
    // When entering Time Machine snapshot preview from inside a sub-map, flush & return to Overmap first
    if (id !== null && state.activeMapStack.length > 0) {
      const graphs = materializeCampaignGraphs(state)
      const hydrated = hydrateBufferFromGraphs(graphs, [])
      set({
        ...hydrated,
        activeSnapshotId: id,
        diffTargetSnapshotId: state.diffTargetSnapshotId === id ? 'live' : state.diffTargetSnapshotId
      })
      return
    }
    set((prev) => ({
      activeSnapshotId: id,
      diffTargetSnapshotId:
        id !== null && prev.diffTargetSnapshotId === id ? 'live' : prev.diffTargetSnapshotId
    }))
  },
  toggleSnapshotDiff: () => {
    set((state) => ({ showSnapshotDiff: !state.showSnapshotDiff }))
  },
  restoreSnapshotToLive: (id: string) => {
    const state = get()
    const snap = state.snapshots.find((s) => s.id === id)
    if (!snap) return
    // Flush sub-map if active & exit preview so pushHistory captures Live state cleanly
    const graphs = materializeCampaignGraphs(state)
    set({
      ...hydrateBufferFromGraphs(graphs, []),
      activeSnapshotId: null,
      showSnapshotDiff: false,
      diffTargetSnapshotId: 'live'
    })
    get().pushHistory(true)
    const restoredNodes = snap.nodes.map(cleanNodeForPersistence)
    const restoredEdges = snap.edges.map(cleanEdgeForPersistence)
    const restoredSubMaps = snap.subMaps ? snap.subMaps : get().subMaps
    set({
      nodes: restoredNodes,
      edges: restoredEdges,
      rootNodes: restoredNodes,
      rootEdges: restoredEdges,
      subMaps: restoredSubMaps,
      activeMapStack: []
    })
  },

  resetBlankMap: () => {
    lastHistoryPushAt = 0
    set({
      past: [],
      future: [],
      campaignEdition: 'dm',
      isPlayerView: false,
      campaignTitle: 'Untitled Campaign',
      nodes: [],
      edges: [],
      rootNodes: [],
      rootEdges: [],
      subMaps: {},
      activeMapStack: [],
      customEntityTypes: [],
      cameraBookmarks: [],
      snapshots: [],
      activeSnapshotId: null,
      showSnapshotDiff: false,
      diffTargetSnapshotId: 'live',
      visibleTypes: {
        PC: true,
        NPC: true,
        Location: true,
        Item: true,
        Organization: true,
        Event: true
      },
      visibleEdgeTypes: {}
    })
  },
  loadStarterDemo: (demoId: 'hobbit' | 'dune' = 'hobbit') => {
    lastHistoryPushAt = 0
    if (demoId === 'dune') {
      const duneCustomVis = DUNE_SHOWCASE_BUNDLE.customEntityTypes.reduce(
        (acc, t) => ({ ...acc, [t.label]: true }),
        {} as Record<string, boolean>
      )
      const hydratedDuneSubMaps = hydrateAllSubMapsWithCanonical({
        rootNodes: DUNE_SHOWCASE_BUNDLE.nodes,
        rootEdges: DUNE_SHOWCASE_BUNDLE.edges,
        subMaps: DUNE_SHOWCASE_BUNDLE.subMaps
      })
      set({
        past: [],
        future: [],
        campaignEdition: 'dm',
        isPlayerView: false,
        campaignTitle: DUNE_SHOWCASE_BUNDLE.campaignTitle,
        canvasTheme: DUNE_SHOWCASE_BUNDLE.canvasTheme,
        rootCanvasTheme: DUNE_SHOWCASE_BUNDLE.canvasTheme,
        nodes: DUNE_SHOWCASE_BUNDLE.nodes,
        edges: DUNE_SHOWCASE_BUNDLE.edges,
        rootNodes: DUNE_SHOWCASE_BUNDLE.nodes,
        rootEdges: DUNE_SHOWCASE_BUNDLE.edges,
        subMaps: hydratedDuneSubMaps,
        activeMapStack: [],
        connectionPresets: DUNE_SHOWCASE_BUNDLE.connectionPresets,
        customEntityTypes: DUNE_SHOWCASE_BUNDLE.customEntityTypes,
        cameraBookmarks: DUNE_SHOWCASE_BUNDLE.cameraBookmarks,
        snapshots: DUNE_SHOWCASE_BUNDLE.snapshots,
        activeSnapshotId: null,
        showSnapshotDiff: false,
        diffTargetSnapshotId: 'live',
        visibleTypes: {
          PC: true,
          NPC: true,
          Location: true,
          Item: true,
          Organization: true,
          Event: true,
          Group: true,
          ...duneCustomVis
        },
        visibleEdgeTypes: {}
      })
      return
    }
    const hydratedHobbitSubMaps = hydrateAllSubMapsWithCanonical({
      rootNodes: STARTER_NODES,
      rootEdges: STARTER_EDGES,
      subMaps: STARTER_SUB_MAPS
    })
    set({
      past: [],
      future: [],
      campaignEdition: 'dm',
      isPlayerView: false,
      campaignTitle: STARTER_CAMPAIGN_TITLE,
      canvasTheme: STARTER_CANVAS_THEME,
      rootCanvasTheme: STARTER_CANVAS_THEME,
      nodes: STARTER_NODES,
      edges: STARTER_EDGES,
      rootNodes: STARTER_NODES,
      rootEdges: STARTER_EDGES,
      subMaps: hydratedHobbitSubMaps,
      activeMapStack: [],
      connectionPresets: STARTER_CONNECTION_PRESETS,
      customEntityTypes: STARTER_CUSTOM_ENTITY_TYPES,
      cameraBookmarks: STARTER_CAMERA_BOOKMARKS,
      snapshots: STARTER_SNAPSHOTS,
      activeSnapshotId: null,
      showSnapshotDiff: false,
      diffTargetSnapshotId: 'live',
      visibleTypes: {
        PC: true,
        NPC: true,
        Location: true,
        Item: true,
        Organization: true,
        Event: true,
        Group: true,
        'Army / Host': true
      },
      visibleEdgeTypes: {}
    })
  },
  loadCampaignState: (raw: any) => {
    lastHistoryPushAt = 0
    const migrated = migrateLoadedCampaign(raw)
    set((state) => {
      const customVisibility = migrated.customEntityTypes.reduce(
        (acc, t) => ({ ...acc, [t.label]: true }),
        {}
      )
      const hydratedSubMaps = hydrateAllSubMapsWithCanonical({
        rootNodes: migrated.nodes,
        rootEdges: migrated.edges,
        subMaps: migrated.subMaps || {}
      })
      return {
        past: [],
        future: [],
        campaignEdition: migrated.edition,
        isPlayerView: false,
        campaignTitle: migrated.campaignTitle,
        canvasTheme: migrated.canvasTheme,
        rootCanvasTheme: migrated.canvasTheme,
        nodes: migrated.nodes,
        edges: migrated.edges,
        rootNodes: migrated.nodes,
        rootEdges: migrated.edges,
        subMaps: hydratedSubMaps,
        activeMapStack: [],
        connectionPresets: migrated.connectionPresets,
        customEntityTypes: migrated.customEntityTypes,
        cameraBookmarks: migrated.cameraBookmarks || [],
        snapshots: migrated.snapshots,
        activeSnapshotId: null,
        showSnapshotDiff: false,
        diffTargetSnapshotId: 'live',
        visibleTypes: { ...state.visibleTypes, ...customVisibility }
      }
    })
  },
  importPartyNotes: (raw: any) => {
    const current = get()
    const graphs = materializeCampaignGraphs(current)
    const result = mergePartyNotesIntoCampaign(
      { nodes: graphs.rootNodes, edges: graphs.rootEdges },
      raw
    )
    const anyChanges =
      result.stats.updatedEntityNotes > 0 ||
      result.stats.updatedEdgeNotes > 0 ||
      result.stats.addedTheoryNodes > 0 ||
      result.stats.addedTheoryEdges > 0

    if (anyChanges) {
      get().pushHistory(true)
      const nextGraphs = {
        ...graphs,
        rootNodes: result.nodes,
        rootEdges: result.edges
      }
      set(hydrateBufferFromGraphs(nextGraphs, current.activeMapStack))
    }
    return result.stats
  }
}))
