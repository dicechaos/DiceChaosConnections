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
  CrossMapPortalLink,
  CustomEntityType,
  CustomMetaLinkVerb,
  CustomPerimeterPort,
  DndEdge,
  DndEdgeData,
  DndNode,
  DragSnapOption,
  DragSnapSize,
  EntityNodeData,
  GroupTintKey,
  LabelBuiltinPortId,
  LoreBoxBuiltinPortId,
  LoreCalloutConfig,
  LoreSectionKey,
  LoreTetherWaypoint,
  MapStackFrame,
  PerimeterAnchor,
  PerimeterSide,
  SubMapDocument,
  SubMapLensColor
} from '../types'
import { sanitizeLensColor, sanitizeLensTag } from '../utils/subMapLens'
import { sanitizeCustomMetaLinkVerbs, slugifyMetaVerb, BUILT_IN_VERB_SET } from '../utils/metaLinkVerbs'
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
  getDefaultLoreBoxPortStyleForId,
  getDefaultPortStyleForId,
  getLabelBuiltinPortSpec,
  getLoreBoxBuiltinPortSpec,
  hasModifiedBuiltinPorts,
  hasModifiedLabelBuiltinPorts,
  hasModifiedLoreBoxBuiltinPorts,
  insertWaypointInNearestSegment,
  isBuiltinPerimeterPortId,
  isLabelBuiltinPortId,
  isLoreBoxBuiltinPortId,
  isNodeEffectivelyLocked,
  LayerReorderDirection,
  pickClosestPerimeterHandle,
  reorderNodesByTier,
  resolveActiveEdgeLabelPorts,
  resolveActiveLoreBoxPorts,
  resolveActivePerimeterPorts,
  resolveEdgeEndpointPoint,
  resolveEdgeLabelBox,
  resolveEdgeLabelPerimeterPorts,
  resolveEntityExplicitSize,
  resolveLoreBoxPerimeterPorts,
  resolveOriginHandleWorldPoint,
  resolveLoreTetherGeometry,
  resolveNodePerimeterPorts,
  resolveNodeSize,
  sanitizeCustomPortLabelPlacement,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility,
  sanitizeDragSnapSize,
  sanitizeLoreBoxPorts,
  sanitizePerimeterSide,
  STANDARD_SIDE_HANDLE_ID,
  tidySelectedNodesGrid,
  WaypointAlignMode
} from '../utils/graphPipeline'
import {
  ALL_LORE_SECTIONS,
  computeSmartInitialLoreBoxWidth,
  findBestLoreCalloutSpawnOffset,
  getDefaultEdgeLoreCalloutOffset,
  getDefaultLoreCalloutOffset,
  getEdgeIdFromProxyParentId,
  isEdgeLoreCalloutVisible,
  isEdgeProxyParentId,
  isLoreCalloutVisible,
  LORE_BOX_DEFAULT_HEIGHT,
  LORE_EDGE_SECTIONS,
  LoreObstacleRect,
  makeLoreNodeId,
  makeLoreTetherId,
  parseLoreNodeId,
  parseLoreTetherId,
  resolveLoreCalloutDimensions,
  sanitizeLoreCallouts
} from '../utils/loreCalloutUtils'
import {
  cleanEdgeForPersistence,
  cleanNodeForPersistence,
  migrateLoadedCampaign,
  sanitizeCustomPorts,
  sanitizeLabelPorts,
  sanitizePortalLinks,
  sanitizeSpoilerWatchlist
} from '../utils/campaignSerializer'
import {
  buildCanonicalEntityIndex,
  buildGroupSubMapFromMembers,
  buildImportedSubMap,
  extractCanonicalPatch,
  findMapPathBySubMapId,
  findSubMapOwnerLocation,
  getNodeSubMapIds,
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
  resolveDefaultSubMapTitle,
  syncMissingGroupMembersIntoSubMap,
  unlinkReferencesToDeletedNodes,
  withNodeSubMapIds
} from '../utils/subMapPipeline'
import { mergePartyNotesIntoCampaign, PartyNotesMergeResult } from '../utils/playerSanitizer'
import { OTHER_EDGE_FILTER_KEY } from '../utils/edgeFilters'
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
import { LOTR_SHOWCASE_BUNDLE } from './lotrShowcaseMap'

const INITIAL_HOBBIT_SUB_MAPS = hydrateAllSubMapsWithCanonical({
  rootNodes: STARTER_NODES,
  rootEdges: STARTER_EDGES,
  subMaps: STARTER_SUB_MAPS
})

export type { ConnectionPreset }

let lastHistoryPushAt = 0
const activeEntityResizeIds = new Set<string>()
const activeLoreResizeIds = new Set<string>()
let marqueeSelectionActive = false
let marqueeCapturedWaypointKeys = new Set<string>()

export function setMarqueeSelectionActive(active: boolean): void {
  marqueeSelectionActive = active
}

export function isMarqueeSelectionActive(): boolean {
  return marqueeSelectionActive
}

export function setMarqueeCapturedWaypoints(keys: Iterable<string>): void {
  marqueeCapturedWaypointKeys = new Set(keys)
}

export function clearMarqueeCapturedWaypoints(): void {
  if (marqueeCapturedWaypointKeys.size > 0) marqueeCapturedWaypointKeys = new Set()
}

export function getMarqueeCapturedWaypoints(): ReadonlySet<string> {
  return marqueeCapturedWaypointKeys
}

export function setEntityResizing(nodeId: string, active: boolean): void {
  if (active) activeEntityResizeIds.add(nodeId)
  else activeEntityResizeIds.delete(nodeId)
}

export function setLoreBoxResizing(loreId: string, active: boolean): void {
  if (active) activeLoreResizeIds.add(loreId)
  else activeLoreResizeIds.delete(loreId)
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

export interface DuplicateSubMapOptions {
  title?: string
  lensTag?: string
  lensColor?: SubMapLensColor
  playerVisible?: boolean
  canvasTheme?: CanvasTheme
  keepEdges?: boolean
  clearPovNotes?: boolean
  openImmediately?: boolean
}

export interface ConnectFromSpec {
  source: string
  sourceHandle?: string | null
  isFromTargetHandle?: boolean
  edgeOverrides?: Partial<DndEdgeData>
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
  selectedLoreBoxId: string | null
  selectedLoreTetherId: string | null
  setSelectedLoreBoxId: (id: string | null) => void
  setSelectedLoreTetherId: (id: string | null) => void
  toggleLoreCallout: (parentId: string, section: LoreSectionKey, visible?: boolean) => void
  updateLoreCalloutConfig: (
    parentId: string,
    section: LoreSectionKey,
    patch: Partial<LoreCalloutConfig>,
    recordHistory?: boolean
  ) => void
  resetLoreCalloutPlacement: (parentId: string, section: LoreSectionKey) => void
  addLoreBoxPort: (
    parentId: string,
    section: LoreSectionKey,
    anchor?: Partial<Omit<CustomPerimeterPort, 'id'>>
  ) => CustomPerimeterPort | null
  updateLoreBoxPort: (
    parentId: string,
    section: LoreSectionKey,
    portId: string,
    patch: Partial<Omit<CustomPerimeterPort, 'id'>>,
    recordHistory?: boolean
  ) => void
  removeLoreBoxPort: (parentId: string, section: LoreSectionKey, portId: string) => void
  resetLoreBoxBuiltinPorts: (
    parentId: string,
    section: LoreSectionKey,
    portId?: LoreBoxBuiltinPortId
  ) => void
  applyLoreBoxPortStyleToAll: (
    parentId: string,
    section: LoreSectionKey,
    sourcePortId: string
  ) => void
  setLoreTetherEndpoint: (
    parentId: string,
    section: LoreSectionKey,
    which: 'parent' | 'box',
    placement: { anchor: PerimeterAnchor | null; portId?: string | null },
    recordHistory?: boolean
  ) => void
  addLoreTetherWaypoint: (
    parentId: string,
    section: LoreSectionKey,
    absX: number,
    absY: number
  ) => void
  insertLoreTetherWaypointAdjacent: (
    parentId: string,
    section: LoreSectionKey,
    waypointId: string,
    direction: 'before' | 'after'
  ) => void
  alignLoreTetherWaypoint: (
    parentId: string,
    section: LoreSectionKey,
    waypointId: string,
    mode: WaypointAlignMode
  ) => void
  updateLoreTetherWaypoint: (
    parentId: string,
    section: LoreSectionKey,
    waypointId: string,
    absX: number,
    absY: number
  ) => void
  removeLoreTetherWaypoint: (parentId: string, section: LoreSectionKey, waypointId: string) => void
  resetLoreTetherRouting: (parentId: string, section: LoreSectionKey) => void

  // DM-Only Campaign Health Spoiler Watchlist (stripped from Player edition)
  spoilerWatchlist: string[]
  setSpoilerWatchlist: (terms: string[]) => void
  addSpoilerWatchlistTerm: (term: string) => void
  removeSpoilerWatchlistTerm: (term: string) => void

  // Transient Cross-Map Portal jump-back stack (never saved to disk)
  portalReturnStack: Array<{ mapPath: MapStackFrame[]; label: string }>
  warpToPortalTarget: (
    targetSubMapId: string,
    targetNodeId?: string
  ) => { ok: boolean; focusNodeId?: string }
  returnFromPortal: () => boolean
  clearPortalReturnStack: () => void

  // Cross-Map Portal Nodes & Chips
  addPortalNode: (
    position: { x: number; y: number },
    targetSubMapId: string,
    label?: string,
    targetNodeId?: string,
    connectFrom?: ConnectFromSpec,
    portalDmOnly?: boolean
  ) => string
  addPortalLinkToNode: (nodeId: string, link: Omit<CrossMapPortalLink, 'id'>) => void
  removePortalLinkFromNode: (nodeId: string, portalId: string) => void
  addPortalLinkToEdge: (edgeId: string, link: Omit<CrossMapPortalLink, 'id'>) => void
  removePortalLinkFromEdge: (edgeId: string, portalId: string) => void
  createReturnPortal: (sourcePortalNodeId: string) => {
    created: boolean
    alreadyExists?: boolean
    targetMapTitle: string
    nodeId?: string
  }

  // Stacked / Nested ("Inception") Sub-Maps State
  rootNodes: DndNode[]
  rootEdges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
  activeMapStack: MapStackFrame[]
  enterSubMap: (ownerNodeId: string, subMapId?: string) => boolean
  switchSiblingSubMap: (targetSubMapId: string) => boolean
  createSiblingSubMap: (options?: { title?: string; playerVisible?: boolean }) => string | null
  duplicateSubMap: (
    ownerNodeId: string,
    sourceSubMapId: string,
    options?: DuplicateSubMapOptions
  ) => string | null
  duplicateActiveSubMap: () => string | null
  detachActiveSubMap: () => boolean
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
  syncGroupMembersToSubMap: (groupId: string, subMapId?: string) => number
  importSubMapForOwner: (
    ownerNodeId: string,
    rawCampaign: any,
    options: {
      mode: 'attach-new' | 'replace' | 'merge'
      targetSubMapId?: string
      playerVisible: boolean
      linkMap: Record<string, string>
      title?: string
      autoEnter?: boolean
    }
  ) => { subMapId: string; importedNodes: number; linkedCount: number } | null
  detachSubMap: (ownerNodeId: string, subMapId?: string) => void
  reorderSubMaps: (ownerNodeId: string, orderedSubMapIds: string[]) => void
  batchSetSubMapsVisibility: (subMapIds: string[], playerVisible: boolean) => void
  updateSubMapMeta: (
    subMapId: string,
    patch: {
      title?: string
      playerVisible?: boolean
      canvasTheme?: CanvasTheme
      lensTag?: string
      lensColor?: SubMapLensColor
      narratorSubtitle?: string
    },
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
  addConnectedNode: (node: DndNode, connection: ConnectFromSpec) => void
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
  clipboard: { nodes: DndNode[]; edges: DndEdge[]; isCut?: boolean } | null
  copySelection: (overrideNodeId?: string) => void
  cutSelection: (overrideNodeId?: string) => void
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
  visibleMetaVerbs: Record<string, boolean>
  soloMetaVerb: string | null
  toggleMetaVerbVisibility: (verb: string) => void
  soloMetaVerbFilter: (verb: string | null) => void
  setAllMetaVerbsVisibility: (visible: boolean) => void
  customEntityTypes: CustomEntityType[]
  addCustomEntityType: (type: CustomEntityType) => void
  updateCustomEntityType: (oldLabel: string, updated: CustomEntityType) => void
  removeCustomEntityType: (label: string) => void
  customMetaVerbs: CustomMetaLinkVerb[]
  addCustomMetaVerb: (verb: Omit<CustomMetaLinkVerb, 'verb'> & { verb?: string }) => CustomMetaLinkVerb | null
  updateCustomMetaVerb: (verbId: string, updates: Partial<Omit<CustomMetaLinkVerb, 'verb'>>) => void
  removeCustomMetaVerb: (verbId: string) => void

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
  loadStarterDemo: (demoId?: 'hobbit' | 'dune' | 'lotr') => void
  loadCampaignState: (raw: any) => void
  importPartyNotes: (raw: any) => PartyNotesMergeResult['stats']
  applyImportedGraph: (
    payload: {
      nodes: DndNode[]
      edges: DndEdge[]
      customEntityTypes: CustomEntityType[]
      campaignTitle?: string
    },
    mode: 'merge' | 'replace'
  ) => void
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

function pruneCascadeEdges(edges: DndEdge[], seedRemovedIds: ReadonlySet<string>): DndEdge[] {
  if (seedRemovedIds.size === 0) return edges
  const removed = new Set<string>(seedRemovedIds)
  let changed = true
  while (changed) {
    changed = false
    for (const e of edges) {
      if (removed.has(e.id)) continue
      const srcRemoved = e.source.startsWith('proxy-') && removed.has(e.source.slice(6))
      const tgtRemoved = e.target.startsWith('proxy-') && removed.has(e.target.slice(6))
      if (srcRemoved || tgtRemoved) {
        removed.add(e.id)
        changed = true
      }
    }
  }
  return edges.filter((e) => !removed.has(e.id))
}

function isCustomPortHandleId(
  handleId: string | null | undefined,
  hostKind: 'node' | 'proxy' | 'lore'
): boolean {
  if (!handleId) return false
  if (hostKind === 'proxy') return !isLabelBuiltinPortId(handleId)
  if (hostKind === 'lore') return !isLoreBoxBuiltinPortId(handleId)
  return !isBuiltinPerimeterPortId(handleId)
}

function hasGroupSubBadges(data?: Partial<EntityNodeData>, hideSecrets = false): boolean {
  if (!data) return false
  const f = data.dndFields || {}
  return Boolean(
    getNodeSubMapIds(data).length > 0 ||
      f.disposition ||
      f.questStatus ||
      (f.influence || f.region || '').trim() ||
      (!hideSecrets && (data.stats || '').trim())
  )
}

function computeSmartLorePlacement(params: {
  parentId: string
  isEdgeParent: boolean
  targetNode?: DndNode
  targetEdge?: DndEdge
  section: LoreSectionKey
  nodes: DndNode[]
  edges: DndEdge[]
  hideSecrets: boolean
  isSubMap: boolean
}): { offsetX: number; offsetY: number; width: number } {
  const {
    parentId,
    isEdgeParent,
    targetNode,
    targetEdge,
    section,
    nodes,
    edges,
    hideSecrets,
    isSubMap
  } = params
  const parentLabel = isEdgeParent
    ? targetEdge?.data?.label || 'Connection'
    : targetNode?.data?.label || 'Entity'
  const boxWidth = computeSmartInitialLoreBoxWidth(parentLabel)
  const boxHeight = LORE_BOX_DEFAULT_HEIGHT

  let parentOriginX = 0
  let parentOriginY = 0
  let parentWidth = 220
  let parentHeight = 88

  if (isEdgeParent && targetEdge) {
    const labelBox = resolveEdgeLabelBox(targetEdge, nodes, edges, { hideSecrets })
    parentOriginX = labelBox.x
    parentOriginY = labelBox.y
    parentWidth = labelBox.width
    parentHeight = labelBox.height
  } else if (targetNode) {
    const sz = resolveNodeSize(targetNode)
    parentOriginX = targetNode.position.x
    parentOriginY = targetNode.position.y
    parentWidth = sz.w
    parentHeight = sz.h
  }

  const obstacleRects: LoreObstacleRect[] = []
  for (const n of nodes) {
    if (hideSecrets && n.data?.isHidden) continue
    const isGroup = n.type === 'groupRegion' || Boolean(n.data?.isGroup)
    const sz = resolveNodeSize(n)
    if (isGroup) {
      // Reserve only the group header strip (top or bottom) so boxes inside a group body dodge headers cleanly
      const headerH = hasGroupSubBadges(n.data, hideSecrets) ? 72 : 48
      const headerY =
        n.data?.groupHeaderPosition === 'bottom' ? n.position.y + sz.h - headerH : n.position.y
      obstacleRects.push({ x: n.position.x, y: headerY, w: sz.w, h: headerH })
    } else if (isEdgeParent || n.id !== parentId) {
      obstacleRects.push({ x: n.position.x, y: n.position.y, w: sz.w, h: sz.h })
    }
    for (const sec of ALL_LORE_SECTIONS) {
      if (!isEdgeParent && n.id === parentId && sec === section) continue
      if (!isLoreCalloutVisible(n, sec, hideSecrets, isSubMap)) continue
      const cfg = n.data?.loreCallouts?.[sec]
      if (!cfg) continue
      const dims = resolveLoreCalloutDimensions(cfg)
      obstacleRects.push({
        x: n.position.x + cfg.offsetX,
        y: n.position.y + cfg.offsetY,
        w: dims.width,
        h: dims.height
      })
    }
  }
  for (const e of edges) {
    if (hideSecrets && e.data?.isHidden) continue
    const edgeParentId = `proxy-${e.id}`
    for (const sec of LORE_EDGE_SECTIONS) {
      if (isEdgeParent && edgeParentId === parentId && sec === section) continue
      if (!isEdgeLoreCalloutVisible(e, sec, hideSecrets)) continue
      const cfg = e.data?.loreCallouts?.[sec]
      if (!cfg) continue
      const labelBox = resolveEdgeLabelBox(e, nodes, edges, { hideSecrets })
      const dims = resolveLoreCalloutDimensions(cfg)
      obstacleRects.push({
        x: labelBox.x + cfg.offsetX,
        y: labelBox.y + cfg.offsetY,
        w: dims.width,
        h: dims.height
      })
    }
  }

  const offset = findBestLoreCalloutSpawnOffset({
    parentOriginX,
    parentOriginY,
    parentWidth,
    parentHeight,
    boxWidth,
    boxHeight,
    section,
    obstacleRects
  })
  return { offsetX: offset.offsetX, offsetY: offset.offsetY, width: boxWidth }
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
      const prevSubMaps = previous.subMaps || {}
      return {
        past: newPast,
        future: [currentSnapshot, ...state.future],
        nodes: previous.nodes,
        edges: previous.edges,
        rootNodes: prevStack.length > 0 ? previous.rootNodes || state.rootNodes : previous.nodes,
        rootEdges: prevStack.length > 0 ? previous.rootEdges || state.rootEdges : previous.edges,
        subMaps: prevSubMaps,
        activeMapStack: prevStack,
        canvasTheme: resolveStackCanvasTheme(prevSubMaps, prevStack, state.rootCanvasTheme),
        selectedLoreBoxId: null,
        selectedLoreTetherId: null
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
      const nextSubMaps = next.subMaps || {}
      return {
        past: [...state.past, currentSnapshot],
        future: newFuture,
        nodes: next.nodes,
        edges: next.edges,
        rootNodes: nextStack.length > 0 ? next.rootNodes || state.rootNodes : next.nodes,
        rootEdges: nextStack.length > 0 ? next.rootEdges || state.rootEdges : next.edges,
        subMaps: nextSubMaps,
        activeMapStack: nextStack,
        canvasTheme: resolveStackCanvasTheme(nextSubMaps, nextStack, state.rootCanvasTheme),
        selectedLoreBoxId: null,
        selectedLoreTetherId: null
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
  selectedLoreBoxId: null,
  selectedLoreTetherId: null,
  setSelectedLoreBoxId: (id) =>
    set({ selectedLoreBoxId: id, ...(id ? { selectedLoreTetherId: null } : {}) }),
  setSelectedLoreTetherId: (id) =>
    set({ selectedLoreTetherId: id, ...(id ? { selectedLoreBoxId: null } : {}) }),
  toggleLoreCallout: (parentId, section, visible) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isEdgeParent = isEdgeProxyParentId(parentId)
    if (isEdgeParent && section === 'pov') return

    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    if (!targetNode && !targetEdge) return

    const isPlayerCreated = isEdgeParent
      ? Boolean(targetEdge?.data?.isPlayerCreated)
      : Boolean(targetNode?.data?.isPlayerCreated)
    if (isPlayerEdition && section !== 'party' && !isPlayerCreated) return

    const existing = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    const nextVisible = visible !== undefined ? visible : !existing?.visible
    if (Boolean(existing?.visible) === nextVisible) return

    get().pushHistory(true)
    const placement = existing
      ? null
      : computeSmartLorePlacement({
          parentId,
          isEdgeParent,
          targetNode,
          targetEdge,
          section,
          nodes: st.nodes,
          edges: st.edges,
          hideSecrets: isPlayerEdition || st.isPlayerView,
          isSubMap: st.activeMapStack.length > 0
        })
    const nextCfg: LoreCalloutConfig = existing
      ? { ...existing, visible: nextVisible }
      : {
          visible: nextVisible,
          offsetX: placement!.offsetX,
          offsetY: placement!.offsetY,
          width: placement!.width
        }
    const loreId = makeLoreNodeId(parentId, section)
    const tetherId = makeLoreTetherId(parentId, section)

    set((prev) => ({
      ...(isEdgeParent
        ? {
            edges: prev.edges.map((e) =>
              e.id === edgeId
                ? {
                    ...e,
                    data: {
                      ...e.data,
                      loreCallouts: {
                        ...(e.data?.loreCallouts || {}),
                        [section]: nextCfg
                      }
                    }
                  }
                : e
            )
          }
        : {
            nodes: prev.nodes.map((n) =>
              n.id === parentId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      loreCallouts: {
                        ...(n.data?.loreCallouts || {}),
                        [section]: nextCfg
                      }
                    }
                  }
                : n
            )
          }),
      selectedLoreBoxId:
        !nextVisible && prev.selectedLoreBoxId === loreId ? null : prev.selectedLoreBoxId,
      selectedLoreTetherId:
        !nextVisible && prev.selectedLoreTetherId === tetherId ? null : prev.selectedLoreTetherId
    }))
  },
  updateLoreCalloutConfig: (parentId, section, patch, recordHistory = true) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isEdgeParent = isEdgeProxyParentId(parentId)
    if (isEdgeParent && section === 'pov') return

    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    if (!targetNode && !targetEdge) return

    const isPlayerCreated = isEdgeParent
      ? Boolean(targetEdge?.data?.isPlayerCreated)
      : Boolean(targetNode?.data?.isPlayerCreated)
    if (isPlayerEdition && section !== 'party' && !isPlayerCreated) return

    if (recordHistory) get().pushHistory(true)

    const existing = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    const defaults = existing
      ? null
      : isEdgeParent
        ? (() => {
            const labelBox = resolveEdgeLabelBox(targetEdge!, st.nodes, st.edges, {
              hideSecrets: isPlayerEdition || st.isPlayerView
            })
            return getDefaultEdgeLoreCalloutOffset(labelBox.width, labelBox.height, section)
          })()
        : getDefaultLoreCalloutOffset(targetNode!, section)
    const rawMerged: LoreCalloutConfig = {
      visible: existing?.visible ?? true,
      offsetX: existing?.offsetX ?? defaults!.offsetX,
      offsetY: existing?.offsetY ?? defaults!.offsetY,
      ...(existing?.width !== undefined ? { width: existing.width } : {}),
      ...(existing?.height !== undefined ? { height: existing.height } : {}),
      ...(existing?.showTether === false ? { showTether: false } : {}),
      ...(existing?.customPorts ? { customPorts: existing.customPorts } : {}),
      ...(existing?.tetherParentAnchor ? { tetherParentAnchor: existing.tetherParentAnchor } : {}),
      ...(existing?.tetherParentPortId ? { tetherParentPortId: existing.tetherParentPortId } : {}),
      ...(existing?.tetherBoxAnchor ? { tetherBoxAnchor: existing.tetherBoxAnchor } : {}),
      ...(existing?.tetherBoxPortId ? { tetherBoxPortId: existing.tetherBoxPortId } : {}),
      ...(existing?.tetherPathStyle ? { tetherPathStyle: existing.tetherPathStyle } : {}),
      ...(existing?.tetherLineStyle ? { tetherLineStyle: existing.tetherLineStyle } : {}),
      ...(existing?.tetherWaypoints ? { tetherWaypoints: existing.tetherWaypoints } : {}),
      ...(existing?.attribution ? { attribution: existing.attribution } : {}),
      ...patch
    }
    const sanitizedMap = sanitizeLoreCallouts({ [section]: rawMerged }, false)
    const merged: LoreCalloutConfig = sanitizedMap?.[section] || {
      visible: rawMerged.visible,
      offsetX: Math.round(rawMerged.offsetX),
      offsetY: Math.round(rawMerged.offsetY)
    }

    const loreId = makeLoreNodeId(parentId, section)
    const tetherId = makeLoreTetherId(parentId, section)
    set((prev) => ({
      ...(isEdgeParent
        ? {
            edges: prev.edges.map((e) =>
              e.id === edgeId
                ? {
                    ...e,
                    data: {
                      ...e.data,
                      loreCallouts: {
                        ...(e.data?.loreCallouts || {}),
                        [section]: merged
                      }
                    }
                  }
                : e
            )
          }
        : {
            nodes: prev.nodes.map((n) =>
              n.id === parentId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      loreCallouts: {
                        ...(n.data?.loreCallouts || {}),
                        [section]: merged
                      }
                    }
                  }
                : n
            )
          }),
      selectedLoreBoxId:
        !merged.visible && prev.selectedLoreBoxId === loreId ? null : prev.selectedLoreBoxId,
      selectedLoreTetherId:
        (!merged.visible || merged.showTether === false) &&
        prev.selectedLoreTetherId === tetherId
          ? null
          : prev.selectedLoreTetherId
    }))
  },
  resetLoreCalloutPlacement: (parentId, section) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isEdgeParent = isEdgeProxyParentId(parentId)
    if (isEdgeParent && section === 'pov') return

    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    if (!targetNode && !targetEdge) return

    const isPlayerCreated = isEdgeParent
      ? Boolean(targetEdge?.data?.isPlayerCreated)
      : Boolean(targetNode?.data?.isPlayerCreated)
    if (isPlayerEdition && section !== 'party' && !isPlayerCreated) return

    get().pushHistory(true)
    const placement = computeSmartLorePlacement({
      parentId,
      isEdgeParent,
      targetNode,
      targetEdge,
      section,
      nodes: st.nodes,
      edges: st.edges,
      hideSecrets: isPlayerEdition || st.isPlayerView,
      isSubMap: st.activeMapStack.length > 0
    })
    const existing = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    const nextCfg: LoreCalloutConfig = {
      ...(existing || {}),
      visible: existing?.visible ?? true,
      offsetX: placement.offsetX,
      offsetY: placement.offsetY,
      width: placement.width
    }
    delete nextCfg.height

    set((prev) => ({
      ...(isEdgeParent
        ? {
            edges: prev.edges.map((e) =>
              e.id === edgeId
                ? {
                    ...e,
                    data: {
                      ...e.data,
                      loreCallouts: {
                        ...(e.data?.loreCallouts || {}),
                        [section]: nextCfg
                      }
                    }
                  }
                : e
            )
          }
        : {
            nodes: prev.nodes.map((n) =>
              n.id === parentId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      loreCallouts: {
                        ...(n.data?.loreCallouts || {}),
                        [section]: nextCfg
                      }
                    }
                  }
                : n
            )
          })
    }))
  },
  addLoreBoxPort: (parentId, section, anchor) => {
    if (get().activeSnapshotId !== null) return null
    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isEdgeParent = isEdgeProxyParentId(parentId)
    if (isEdgeParent && section === 'pov') return null

    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    if (!targetNode && !targetEdge) return null
    if (targetNode && isNodeEffectivelyLocked(targetNode, st.nodes)) return null

    const isPlayerCreated = isEdgeParent
      ? Boolean(targetEdge?.data?.isPlayerCreated)
      : Boolean(targetNode?.data?.isPlayerCreated)
    if (isPlayerEdition && section !== 'party' && !isPlayerCreated) return null

    const existingCfg = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    if (!existingCfg) return null

    const activeExisting = resolveActiveLoreBoxPorts(existingCfg)
    let side: PerimeterSide = 'right'
    let offset = 0.5
    if (anchor?.side !== undefined && anchor?.offset !== undefined) {
      side = sanitizePerimeterSide(anchor.side, 'right')
      offset = clampPerimeterOffset(anchor.offset)
    } else {
      const slots: PerimeterAnchor[] = [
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
        slots.find(
          (slot) =>
            !activeExisting.some(
              (p) => p.side === slot.side && Math.abs(p.offset - slot.offset) < 0.05
            )
        ) || {
          side: sanitizePerimeterSide(anchor?.side, 'right'),
          offset: clampPerimeterOffset(0.2 + ((activeExisting.length * 0.17) % 0.6))
        }
      side = chosen.side
      offset = chosen.offset
    }

    const shape = anchor?.shape ? sanitizeCustomPortShape(anchor.shape) : 'diamond'
    const color = normalizeHexColor(anchor?.color)
    const size = anchor?.size ? sanitizeCustomPortSize(anchor.size) : 'md'
    const visibility = anchor?.visibility ? sanitizeCustomPortVisibility(anchor.visibility) : 'dm'
    const showLabel = Boolean(anchor?.showLabel)
    const labelPlacement = sanitizeCustomPortLabelPlacement(anchor?.labelPlacement)

    const newPort: CustomPerimeterPort = {
      id: `cp-${crypto.randomUUID().slice(0, 8)}`,
      side,
      offset,
      ...(anchor?.label?.trim() ? { label: anchor.label.trim() } : {}),
      ...(shape !== 'diamond' ? { shape } : {}),
      ...(color ? { color } : {}),
      ...(size !== 'md' ? { size } : {}),
      ...(visibility !== 'dm' ? { visibility } : {}),
      ...(showLabel ? { showLabel: true } : {}),
      ...(labelPlacement ? { labelPlacement } : {})
    }

    const nextPorts = sanitizeLoreBoxPorts([...(existingCfg.customPorts || []), newPort], false)
    st.updateLoreCalloutConfig(parentId, section, { customPorts: nextPorts }, true)
    return newPort
  },
  updateLoreBoxPort: (parentId, section, portId, patch, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isEdgeParent = isEdgeProxyParentId(parentId)
    if (isEdgeParent && section === 'pov') return

    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    if (!targetNode && !targetEdge) return
    if (targetNode && isNodeEffectivelyLocked(targetNode, st.nodes)) return

    const isPlayerCreated = isEdgeParent
      ? Boolean(targetEdge?.data?.isPlayerCreated)
      : Boolean(targetNode?.data?.isPlayerCreated)
    if (isPlayerEdition && section !== 'party' && !isPlayerCreated) return

    const existingCfg = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    if (!existingCfg) return

    const currentPort = resolveLoreBoxPerimeterPorts(existingCfg).find((p) => p.id === portId)
    if (!currentPort || currentPort.disabled) return

    const defaults = getDefaultLoreBoxPortStyleForId(portId)
    const nextSide =
      patch.side !== undefined
        ? sanitizePerimeterSide(patch.side, currentPort.side)
        : currentPort.side
    const nextOffset =
      patch.offset !== undefined ? clampPerimeterOffset(patch.offset) : currentPort.offset
    const nextLabel =
      patch.label !== undefined ? patch.label.trim() || undefined : currentPort.label
    const nextShape =
      patch.shape !== undefined
        ? sanitizeCustomPortShape(patch.shape, defaults.shape)
        : sanitizeCustomPortShape(currentPort.shape, defaults.shape)
    const nextColor = Object.prototype.hasOwnProperty.call(patch, 'color')
      ? normalizeHexColor(patch.color)
      : normalizeHexColor(currentPort.color)
    const nextSize =
      patch.size !== undefined
        ? sanitizeCustomPortSize(patch.size, defaults.size)
        : sanitizeCustomPortSize(currentPort.size, defaults.size)
    const nextVisibility =
      patch.visibility !== undefined
        ? sanitizeCustomPortVisibility(patch.visibility, defaults.visibility)
        : sanitizeCustomPortVisibility(currentPort.visibility, defaults.visibility)
    const nextShowLabel =
      patch.showLabel !== undefined ? Boolean(patch.showLabel) : Boolean(currentPort.showLabel)
    const nextLabelPlacement = Object.prototype.hasOwnProperty.call(patch, 'labelPlacement')
      ? sanitizeCustomPortLabelPlacement(patch.labelPlacement)
      : sanitizeCustomPortLabelPlacement(currentPort.labelPlacement)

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
      ...(nextLabelPlacement ? { labelPlacement: nextLabelPlacement } : {})
    }
    const existingRaw = existingCfg.customPorts || []
    const mergedRaw = existingRaw.some((p) => p.id === portId)
      ? existingRaw.map((p) => (p.id === portId ? updated : p))
      : [...existingRaw, updated]
    const nextPorts = sanitizeLoreBoxPorts(mergedRaw, false)
    st.updateLoreCalloutConfig(parentId, section, { customPorts: nextPorts }, recordHistory)
  },
  removeLoreBoxPort: (parentId, section, portId) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isEdgeParent = isEdgeProxyParentId(parentId)
    if (isEdgeParent && section === 'pov') return

    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    if (!targetNode && !targetEdge) return
    if (targetNode && isNodeEffectivelyLocked(targetNode, st.nodes)) return

    const isPlayerCreated = isEdgeParent
      ? Boolean(targetEdge?.data?.isPlayerCreated)
      : Boolean(targetNode?.data?.isPlayerCreated)
    if (isPlayerEdition && section !== 'party' && !isPlayerCreated) return

    const existingCfg = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    if (!existingCfg) return

    const removedPort = resolveActiveLoreBoxPorts(existingCfg).find((p) => p.id === portId)
    if (!removedPort) return

    const fallbackAnchor: PerimeterAnchor = {
      side: sanitizePerimeterSide(removedPort.side, 'right'),
      offset: clampPerimeterOffset(removedPort.offset)
    }
    const fallbackHandle = STANDARD_SIDE_HANDLE_ID[fallbackAnchor.side]
    const builtinSpec = getLoreBoxBuiltinPortSpec(portId)

    get().pushHistory(true)
    const existingRaw = existingCfg.customPorts || []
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
    const nextCfg: LoreCalloutConfig = {
      ...existingCfg,
      customPorts: sanitizeLoreBoxPorts(nextRaw, false),
      ...(existingCfg.tetherBoxPortId === portId
        ? { tetherBoxPortId: undefined, tetherBoxAnchor: { ...fallbackAnchor } }
        : {})
    }
    if (!nextCfg.customPorts) delete nextCfg.customPorts
    if (existingCfg.tetherBoxPortId === portId) delete nextCfg.tetherBoxPortId

    set((prev) => ({
      ...(targetNode
        ? {
            nodes: prev.nodes.map((n) =>
              n.id === parentId
                ? {
                    ...n,
                    data: {
                      ...n.data,
                      loreCallouts: {
                        ...(n.data?.loreCallouts || {}),
                        [section]: nextCfg
                      }
                    }
                  }
                : n
            )
          }
        : {}),
      edges: prev.edges.map((e) => {
        let nextEdge = e
        if (isEdgeParent && e.id === edgeId) {
          nextEdge = {
            ...nextEdge,
            data: {
              ...nextEdge.data,
              loreCallouts: {
                ...(nextEdge.data?.loreCallouts || {}),
                [section]: nextCfg
              }
            }
          }
        }
        const matchSource =
          nextEdge.source === parentId &&
          nextEdge.data?.sourceLoreSection === section &&
          nextEdge.sourceHandle === portId &&
          !nextEdge.data?.sourceAnchor
        const matchTarget =
          nextEdge.target === parentId &&
          nextEdge.data?.targetLoreSection === section &&
          nextEdge.targetHandle === portId &&
          !nextEdge.data?.targetAnchor
        if (!matchSource && !matchTarget) return nextEdge
        return {
          ...nextEdge,
          sourceHandle: matchSource ? fallbackHandle : nextEdge.sourceHandle,
          targetHandle: matchTarget ? fallbackHandle : nextEdge.targetHandle,
          data: {
            ...nextEdge.data,
            ...(matchSource ? { sourceAnchor: { ...fallbackAnchor } } : {}),
            ...(matchTarget ? { targetAnchor: { ...fallbackAnchor } } : {})
          }
        }
      })
    }))
  },
  resetLoreBoxBuiltinPorts: (parentId, section, portId) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const existingCfg = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    if (!existingCfg || !hasModifiedLoreBoxBuiltinPorts(existingCfg)) return
    const filtered = (existingCfg.customPorts || []).filter((p) =>
      portId ? p.id !== portId : !isLoreBoxBuiltinPortId(p.id)
    )
    st.updateLoreCalloutConfig(
      parentId,
      section,
      { customPorts: sanitizeLoreBoxPorts(filtered, false) },
      true
    )
  },
  applyLoreBoxPortStyleToAll: (parentId, section, sourcePortId) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const targetNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const targetEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const existingCfg = isEdgeParent
      ? targetEdge?.data?.loreCallouts?.[section]
      : targetNode?.data?.loreCallouts?.[section]
    if (!existingCfg) return

    const activePorts = resolveActiveLoreBoxPorts(existingCfg)
    const sourcePort = activePorts.find((p) => p.id === sourcePortId)
    if (!sourcePort || activePorts.length < 2) return

    const srcDefaults = getDefaultLoreBoxPortStyleForId(sourcePort.id)
    const targetShape = sanitizeCustomPortShape(sourcePort.shape, srcDefaults.shape)
    const targetColor = normalizeHexColor(sourcePort.color)
    const targetSize = sanitizeCustomPortSize(sourcePort.size, srcDefaults.size)
    const targetVis = sanitizeCustomPortVisibility(sourcePort.visibility, srcDefaults.visibility)
    const targetShowLabel = Boolean(sourcePort.showLabel)
    const targetLabelPlacement = sanitizeCustomPortLabelPlacement(sourcePort.labelPlacement)

    const updated = resolveLoreBoxPerimeterPorts(existingCfg).map((p) =>
      p.disabled
        ? p
        : {
            ...p,
            shape: targetShape,
            color: targetColor,
            size: targetSize,
            visibility: targetVis,
            showLabel: targetShowLabel,
            labelPlacement: targetLabelPlacement
          }
    )
    st.updateLoreCalloutConfig(
      parentId,
      section,
      { customPorts: sanitizeLoreBoxPorts(updated, false) },
      true
    )
  },
  setLoreTetherEndpoint: (parentId, section, which, placement, recordHistory = false) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    if (which === 'parent') {
      const patch: Partial<LoreCalloutConfig> = placement.portId
        ? { tetherParentPortId: placement.portId, tetherParentAnchor: null }
        : placement.anchor
          ? {
              tetherParentPortId: null,
              tetherParentAnchor: {
                side: sanitizePerimeterSide(placement.anchor.side, 'right'),
                offset: clampPerimeterOffset(placement.anchor.offset)
              }
            }
          : { tetherParentPortId: null, tetherParentAnchor: null }
      st.updateLoreCalloutConfig(parentId, section, patch, recordHistory)
    } else {
      const patch: Partial<LoreCalloutConfig> = placement.portId
        ? { tetherBoxPortId: placement.portId, tetherBoxAnchor: null }
        : placement.anchor
          ? {
              tetherBoxPortId: null,
              tetherBoxAnchor: {
                side: sanitizePerimeterSide(placement.anchor.side, 'left'),
                offset: clampPerimeterOffset(placement.anchor.offset)
              }
            }
          : { tetherBoxPortId: null, tetherBoxAnchor: null }
      st.updateLoreCalloutConfig(parentId, section, patch, recordHistory)
    }
  },
  addLoreTetherWaypoint: (parentId, section, absX, absY) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const parentNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const parentEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const geom = resolveLoreTetherGeometry({
      parentNode,
      parentEdge,
      section,
      nodes: st.nodes,
      edges: st.edges,
      hideSecrets: st.campaignEdition === 'player' || st.isPlayerView
    })
    if (!geom) return

    const nextAbs = insertWaypointInNearestSegment(
      geom.absWaypoints,
      { x: geom.startPt.x, y: geom.startPt.y },
      { x: geom.endPt.x, y: geom.endPt.y },
      absX,
      absY
    )
    const nextRel: LoreTetherWaypoint[] = nextAbs.map((w) => ({
      id: w.id,
      dx: Math.round((w.x - geom.originX) * 10) / 10,
      dy: Math.round((w.y - geom.originY) * 10) / 10
    }))
    st.updateLoreCalloutConfig(parentId, section, { tetherWaypoints: nextRel }, true)
    set({ selectedLoreTetherId: makeLoreTetherId(parentId, section), selectedLoreBoxId: null })
  },
  insertLoreTetherWaypointAdjacent: (parentId, section, waypointId, direction) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const parentNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const parentEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const geom = resolveLoreTetherGeometry({
      parentNode,
      parentEdge,
      section,
      nodes: st.nodes,
      edges: st.edges,
      hideSecrets: st.campaignEdition === 'player' || st.isPlayerView
    })
    if (!geom || geom.absWaypoints.length === 0) return

    const wpIndex = geom.absWaypoints.findIndex((w) => w.id === waypointId)
    if (wpIndex < 0) return
    const pos = computeAdjacentWaypointPosition(
      geom.absWaypoints,
      wpIndex,
      direction,
      { x: geom.startPt.x, y: geom.startPt.y },
      { x: geom.endPt.x, y: geom.endPt.y }
    )
    const existing = geom.cfg.tetherWaypoints || []
    const copy = [...existing]
    const insertIdx = direction === 'before' ? wpIndex : wpIndex + 1
    copy.splice(Math.min(copy.length, Math.max(0, insertIdx)), 0, {
      id: crypto.randomUUID(),
      dx: Math.round((pos.x - geom.originX) * 10) / 10,
      dy: Math.round((pos.y - geom.originY) * 10) / 10
    })
    st.updateLoreCalloutConfig(parentId, section, { tetherWaypoints: copy }, true)
  },
  alignLoreTetherWaypoint: (parentId, section, waypointId, mode) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const parentNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const parentEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const geom = resolveLoreTetherGeometry({
      parentNode,
      parentEdge,
      section,
      nodes: st.nodes,
      edges: st.edges,
      hideSecrets: st.campaignEdition === 'player' || st.isPlayerView
    })
    if (!geom || geom.absWaypoints.length === 0) return

    const wpIndex = geom.absWaypoints.findIndex((w) => w.id === waypointId)
    if (wpIndex < 0) return
    const aligned = computeAlignedWaypointPosition(
      geom.absWaypoints,
      wpIndex,
      mode,
      { x: geom.startPt.x, y: geom.startPt.y },
      { x: geom.endPt.x, y: geom.endPt.y }
    )
    if (!aligned) return
    const nextDx = Math.round((aligned.x - geom.originX) * 10) / 10
    const nextDy = Math.round((aligned.y - geom.originY) * 10) / 10
    const nextRel = (geom.cfg.tetherWaypoints || []).map((w) =>
      w.id === waypointId ? { ...w, dx: nextDx, dy: nextDy } : w
    )
    st.updateLoreCalloutConfig(parentId, section, { tetherWaypoints: nextRel }, true)
  },
  updateLoreTetherWaypoint: (parentId, section, waypointId, absX, absY) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const parentNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const parentEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const cfg = isEdgeParent
      ? parentEdge?.data?.loreCallouts?.[section]
      : parentNode?.data?.loreCallouts?.[section]
    if (!cfg?.tetherWaypoints) return

    let originX = 0
    let originY = 0
    if (parentNode) {
      originX = parentNode.position.x
      originY = parentNode.position.y
    } else if (parentEdge) {
      const box = resolveEdgeLabelBox(parentEdge, st.nodes, st.edges, {
        hideSecrets: st.campaignEdition === 'player' || st.isPlayerView
      })
      originX = box.x
      originY = box.y
    }
    const nextDx = Math.round((absX - originX) * 10) / 10
    const nextDy = Math.round((absY - originY) * 10) / 10
    const nextRel = cfg.tetherWaypoints.map((w) =>
      w.id === waypointId ? { ...w, dx: nextDx, dy: nextDy } : w
    )
    st.updateLoreCalloutConfig(parentId, section, { tetherWaypoints: nextRel }, false)
  },
  removeLoreTetherWaypoint: (parentId, section, waypointId) => {
    if (get().activeSnapshotId !== null) return
    const st = get()
    const isEdgeParent = isEdgeProxyParentId(parentId)
    const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(parentId) : ''
    const parentNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const parentEdge = isEdgeParent ? st.edges.find((e) => e.id === edgeId) : undefined
    const cfg = isEdgeParent
      ? parentEdge?.data?.loreCallouts?.[section]
      : parentNode?.data?.loreCallouts?.[section]
    if (!cfg?.tetherWaypoints) return

    const nextRel = cfg.tetherWaypoints.filter((w) => w.id !== waypointId)
    st.updateLoreCalloutConfig(
      parentId,
      section,
      { tetherWaypoints: nextRel.length > 0 ? nextRel : undefined },
      true
    )
  },
  resetLoreTetherRouting: (parentId, section) => {
    get().updateLoreCalloutConfig(
      parentId,
      section,
      {
        showTether: true,
        tetherParentAnchor: null,
        tetherParentPortId: null,
        tetherBoxAnchor: null,
        tetherBoxPortId: null,
        tetherPathStyle: undefined,
        tetherLineStyle: undefined,
        tetherWaypoints: undefined
      },
      true
    )
  },
  spoilerWatchlist: [],
  setSpoilerWatchlist: (terms) =>
    set({ spoilerWatchlist: sanitizeSpoilerWatchlist(terms) || [] }),
  addSpoilerWatchlistTerm: (term) =>
    set((state) => ({
      spoilerWatchlist: sanitizeSpoilerWatchlist([...state.spoilerWatchlist, term]) || []
    })),
  removeSpoilerWatchlistTerm: (term) => {
    const key = term.trim().toLowerCase()
    set((state) => ({
      spoilerWatchlist: state.spoilerWatchlist.filter((t) => t.trim().toLowerCase() !== key)
    }))
  },

  portalReturnStack: [],
  clearPortalReturnStack: () => set({ portalReturnStack: [] }),
  warpToPortalTarget: (targetSubMapId, targetNodeId) => {
    const state = get()
    const cleanTarget = (targetSubMapId || '').trim()
    if (!cleanTarget) return { ok: false }
    const graphs = materializeCampaignGraphs(state)
    const hideSecrets = state.isPlayerView || state.campaignEdition === 'player'
    const targetPath = findMapPathBySubMapId(cleanTarget, graphs, hideSecrets)
    if (targetPath === null) return { ok: false }

    const originFrame =
      state.activeMapStack.length > 0
        ? state.activeMapStack[state.activeMapStack.length - 1]
        : null
    const originLabel = originFrame
      ? graphs.subMaps[originFrame.subMapId]?.title?.trim() || originFrame.ownerLabel
      : state.campaignTitle || 'Overmap'

    const hydrated = hydrateBufferFromGraphs(graphs, targetPath)
    const validFocusNodeId =
      targetNodeId && hydrated.nodes.some((n) => n.id === targetNodeId && (!hideSecrets || !n.data?.isHidden))
        ? targetNodeId
        : undefined
    const nextNodes = hydrated.nodes.map((n) => ({
      ...n,
      selected: validFocusNodeId ? n.id === validFocusNodeId : false
    }))
    const nextReturnStack = [
      ...state.portalReturnStack.slice(-7),
      { mapPath: state.activeMapStack, label: originLabel }
    ]

    set({
      ...hydrated,
      portalReturnStack: nextReturnStack,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, targetPath, state.rootCanvasTheme),
      nodes: nextNodes,
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
    return { ok: true, focusNodeId: validFocusNodeId }
  },
  returnFromPortal: () => {
    const state = get()
    if (state.portalReturnStack.length === 0) return false
    const previous = state.portalReturnStack[state.portalReturnStack.length - 1]
    const nextReturnStack = state.portalReturnStack.slice(0, -1)
    const graphs = materializeCampaignGraphs(state)
    const hydrated = hydrateBufferFromGraphs(graphs, previous.mapPath)
    set({
      ...hydrated,
      portalReturnStack: nextReturnStack,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, previous.mapPath, state.rootCanvasTheme),
      nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
    return true
  },

  addPortalNode: (
    position,
    targetSubMapId,
    label,
    targetNodeId,
    connectFrom,
    portalDmOnly
  ) => {
    const state = get()
    if (state.activeSnapshotId !== null) return ''
    get().pushHistory(true)
    const id = `portal-node-${crypto.randomUUID()}`
    const targetSub = targetSubMapId !== '__overmap__' ? state.subMaps[targetSubMapId] : undefined
    const resolvedLabel =
      label?.trim() ||
      (targetSubMapId === '__overmap__'
        ? state.campaignTitle || 'Overmap'
        : targetSub?.title?.trim() || 'Nested Map')
    const newNode: DndNode = {
      id,
      type: 'portal',
      position,
      data: {
        label: resolvedLabel,
        entityType: 'Portal',
        isPortal: true,
        portalTargetSubMapId: targetSubMapId,
        ...(targetNodeId ? { portalTargetNodeId: targetNodeId } : {}),
        ...(portalDmOnly ? { portalDmOnly: true } : {}),
        publicNotes: ''
      }
    }
    if (!connectFrom) {
      set((s) => ({
        nodes: [...s.nodes.map((n) => ({ ...n, selected: false })), { ...newNode, selected: true }],
        edges: s.edges.map((e) => ({ ...e, selected: false }))
      }))
      return id
    }
    const originLore = parseLoreNodeId(connectFrom.source)
    const canonicalOriginId = originLore ? originLore.parentId : connectFrom.source
    const touchesDmLore = originLore?.section === 'dm'
    set((s) => {
      const isPlayerEdition = s.campaignEdition === 'player'
      const hideSecrets = s.isPlayerView || isPlayerEdition
      const originPt = resolveOriginHandleWorldPoint(
        connectFrom.source,
        connectFrom.sourceHandle,
        s.nodes,
        s.edges,
        { hideSecrets }
      )
      const autoHandle = pickClosestPerimeterHandle(newNode, originPt, s.edges)
      const edgeId = `edge-${crypto.randomUUID()}`
      const edgeBaseData: DndEdgeData = {
        color: touchesDmLore ? '#8b5cf6' : '#6366f1',
        lineStyle: isPlayerEdition || touchesDmLore ? 'dashed' : 'solid',
        thickness: 2,
        direction: 'forward',
        ...(touchesDmLore ? { isHidden: true, preset: 'Secret' } : {}),
        ...(originLore
          ? connectFrom.isFromTargetHandle
            ? { targetLoreSection: originLore.section }
            : { sourceLoreSection: originLore.section }
          : {}),
        ...(connectFrom.edgeOverrides || {}),
        ...(isPlayerEdition ? { isPlayerCreated: true, isHidden: false } : {})
      }
      const newEdge: DndEdge = connectFrom.isFromTargetHandle
        ? {
            id: edgeId,
            type: 'dndEdge',
            source: id,
            target: canonicalOriginId,
            sourceHandle: autoHandle,
            targetHandle: connectFrom.sourceHandle ?? null,
            selected: false,
            data: edgeBaseData
          }
        : {
            id: edgeId,
            type: 'dndEdge',
            source: canonicalOriginId,
            target: id,
            sourceHandle: connectFrom.sourceHandle ?? null,
            targetHandle: autoHandle,
            selected: false,
            data: edgeBaseData
          }
      return {
        nodes: [...s.nodes.map((n) => ({ ...n, selected: false })), { ...newNode, selected: true }],
        edges: [...s.edges.map((e) => ({ ...e, selected: false })), newEdge],
        selectedLoreBoxId: null,
        selectedLoreTetherId: null
      }
    })
    return id
  },
  addPortalLinkToNode: (nodeId, link) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    const target = state.nodes.find((n) => n.id === nodeId)
    if (!target) return
    get().pushHistory(true)
    const nextLink: CrossMapPortalLink = {
      id: `plink-${crypto.randomUUID()}`,
      targetSubMapId: link.targetSubMapId.trim(),
      ...(link.targetNodeId?.trim() ? { targetNodeId: link.targetNodeId.trim() } : {}),
      ...(link.label?.trim() ? { label: link.label.trim().slice(0, 48) } : {}),
      ...(link.dmOnly ? { dmOnly: true } : {})
    }
    const existing = sanitizePortalLinks(target.data?.portalLinks) || []
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, portalLinks: [...existing, nextLink] } }
          : n
      )
    }))
  },
  removePortalLinkFromNode: (nodeId, portalId) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    get().pushHistory(true)
    set((s) => ({
      nodes: s.nodes.map((n) => {
        if (n.id !== nodeId) return n
        const filtered = (n.data?.portalLinks || []).filter((p) => p.id !== portalId)
        const { portalLinks: _drop, ...rest } = n.data
        return { ...n, data: filtered.length > 0 ? { ...rest, portalLinks: filtered } : rest }
      })
    }))
  },
  addPortalLinkToEdge: (edgeId, link) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    const target = state.edges.find((e) => e.id === edgeId)
    if (!target) return
    get().pushHistory(true)
    const nextLink: CrossMapPortalLink = {
      id: `plink-${crypto.randomUUID()}`,
      targetSubMapId: link.targetSubMapId.trim(),
      ...(link.targetNodeId?.trim() ? { targetNodeId: link.targetNodeId.trim() } : {}),
      ...(link.label?.trim() ? { label: link.label.trim().slice(0, 48) } : {}),
      ...(link.dmOnly ? { dmOnly: true } : {})
    }
    const existing = sanitizePortalLinks(target.data?.portalLinks) || []
    set((s) => ({
      edges: s.edges.map((e) =>
        e.id === edgeId
          ? { ...e, data: { ...(e.data || {}), portalLinks: [...existing, nextLink] } }
          : e
      )
    }))
  },
  removePortalLinkFromEdge: (edgeId, portalId) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    get().pushHistory(true)
    set((s) => ({
      edges: s.edges.map((e) => {
        if (e.id !== edgeId) return e
        const filtered = (e.data?.portalLinks || []).filter((p) => p.id !== portalId)
        const { portalLinks: _drop, ...rest } = e.data || {}
        return { ...e, data: filtered.length > 0 ? { ...rest, portalLinks: filtered } : rest }
      })
    }))
  },
  createReturnPortal: (sourcePortalNodeId) => {
    const state = get()
    if (state.activeSnapshotId !== null) {
      return { created: false, targetMapTitle: '' }
    }
    const sourceNode = state.nodes.find((n) => n.id === sourcePortalNodeId)
    if (!sourceNode || (sourceNode.type !== 'portal' && !sourceNode.data?.isPortal)) {
      return { created: false, targetMapTitle: '' }
    }
    const targetSubMapId = (sourceNode.data?.portalTargetSubMapId || '').trim()
    if (!targetSubMapId) return { created: false, targetMapTitle: '' }

    const graphs = materializeCampaignGraphs(state)
    const originMapId =
      state.activeMapStack.length > 0
        ? state.activeMapStack[state.activeMapStack.length - 1].subMapId
        : '__overmap__'
    if (originMapId === targetSubMapId) {
      return { created: false, targetMapTitle: '' }
    }

    const isDestOvermap = targetSubMapId === '__overmap__'
    const destSub = !isDestOvermap ? graphs.subMaps[targetSubMapId] : undefined
    if (!isDestOvermap && !destSub) {
      return { created: false, targetMapTitle: targetSubMapId }
    }

    const targetMapTitle = isDestOvermap
      ? state.campaignTitle || 'Overmap'
      : destSub?.title?.trim() || 'Nested Map'
    const originTitle =
      originMapId === '__overmap__'
        ? state.campaignTitle || 'Overmap'
        : graphs.subMaps[originMapId]?.title?.trim() ||
          state.activeMapStack[state.activeMapStack.length - 1]?.ownerLabel ||
          'Previous Map'

    const destNodes = isDestOvermap ? graphs.rootNodes : destSub!.nodes || []
    const existing = destNodes.find(
      (n) =>
        (n.type === 'portal' || n.data?.isPortal) &&
        (n.data?.portalTargetSubMapId || '').trim() === originMapId
    )
    if (existing) {
      return {
        created: false,
        alreadyExists: true,
        targetMapTitle,
        nodeId: existing.id
      }
    }

    let maxX = 0
    let sumY = 0
    let countY = 0
    for (const dn of destNodes) {
      const w = dn.data?.groupWidth || dn.data?.entityWidth || 240
      const right = (dn.position?.x || 0) + w
      if (countY === 0 || right > maxX) maxX = right
      sumY += dn.position?.y || 0
      countY++
    }
    const spawnPos =
      countY > 0
        ? { x: Math.round(maxX + 120), y: Math.round(sumY / countY) }
        : { x: 120, y: 120 }

    get().pushHistory(true)
    const newId = `portal-node-${crypto.randomUUID()}`
    const returnPortalNode: DndNode = {
      id: newId,
      type: 'portal',
      position: spawnPos,
      data: {
        label: `Return: ${originTitle}`.slice(0, 64),
        entityType: 'Portal',
        isPortal: true,
        portalTargetSubMapId: originMapId,
        ...(sourceNode.data?.portalDmOnly ? { portalDmOnly: true } : {}),
        publicNotes: ''
      }
    }

    const nextGraphs = isDestOvermap
      ? { ...graphs, rootNodes: [...graphs.rootNodes, returnPortalNode] }
      : {
          ...graphs,
          subMaps: {
            ...graphs.subMaps,
            [targetSubMapId]: {
              ...destSub!,
              nodes: [...destNodes, returnPortalNode]
            }
          }
        }

    set(hydrateBufferFromGraphs(nextGraphs, state.activeMapStack))
    return { created: true, targetMapTitle, nodeId: newId }
  },

  rootNodes: STARTER_NODES,
  rootEdges: STARTER_EDGES,
  subMaps: INITIAL_HOBBIT_SUB_MAPS,
  activeMapStack: [],

  enterSubMap: (ownerNodeId: string, subMapId?: string) => {
    const state = get()
    if (state.activeSnapshotId !== null) return false
    const owner = state.nodes.find((n) => n.id === ownerNodeId)
    if (!owner) return false
    const attachedIds = getNodeSubMapIds(owner.data)
    if (attachedIds.length === 0) return false
    const hideSecrets = state.isPlayerView || state.campaignEdition === 'player'
    if (hideSecrets && owner.data?.isHidden) return false

    const targetId = subMapId
      ? attachedIds.includes(subMapId)
        ? subMapId
        : undefined
      : attachedIds.find((id) => {
          const sm = state.subMaps[id]
          return Boolean(sm && (!hideSecrets || sm.playerVisible))
        })
    if (!targetId || !state.subMaps[targetId]) return false
    if (hideSecrets && !state.subMaps[targetId].playerVisible) return false
    // Prevent accidental recursion cycles
    if (state.activeMapStack.some((f) => f.subMapId === targetId)) return false

    const graphs = materializeCampaignGraphs(state)
    const ownerIsGroup = isGroupNode(owner)
    const nextStack: MapStackFrame[] = [
      ...state.activeMapStack,
      {
        subMapId: targetId,
        ownerNodeId: owner.id,
        ownerLabel: owner.data.label || (ownerIsGroup ? 'Unnamed Group' : 'Unnamed Entity'),
        ownerIsGroup,
        ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
      }
    ]
    const hydrated = hydrateBufferFromGraphs(graphs, nextStack)
    set({
      ...hydrated,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
      nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
    return true
  },

  switchSiblingSubMap: (targetSubMapId: string) => {
    const state = get()
    if (state.activeSnapshotId !== null || state.activeMapStack.length === 0) return false
    const topFrame = state.activeMapStack[state.activeMapStack.length - 1]
    if (topFrame.subMapId === targetSubMapId) return true
    if (state.activeMapStack.slice(0, -1).some((f) => f.subMapId === targetSubMapId)) return false

    const graphs = materializeCampaignGraphs(state)
    const parentFrame =
      state.activeMapStack.length > 1
        ? state.activeMapStack[state.activeMapStack.length - 2]
        : null
    const parentNodes = parentFrame
      ? graphs.subMaps[parentFrame.subMapId]?.nodes || []
      : graphs.rootNodes
    const owner = parentNodes.find((n) => n.id === topFrame.ownerNodeId)
    const targetSm = graphs.subMaps[targetSubMapId]
    if (!owner || !targetSm) return false
    if (!getNodeSubMapIds(owner.data).includes(targetSubMapId)) return false

    const hideSecrets = state.isPlayerView || state.campaignEdition === 'player'
    if (hideSecrets && (owner.data?.isHidden || !targetSm.playerVisible)) return false

    const nextStack: MapStackFrame[] = [
      ...state.activeMapStack.slice(0, -1),
      {
        ...topFrame,
        subMapId: targetSubMapId
      }
    ]
    const hydrated = hydrateBufferFromGraphs(graphs, nextStack)
    set({
      ...hydrated,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
      nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
    return true
  },

  createSiblingSubMap: (options) => {
    const state = get()
    if (state.activeSnapshotId !== null || state.activeMapStack.length === 0) return null
    const topFrame = state.activeMapStack[state.activeMapStack.length - 1]
    const parentFrame =
      state.activeMapStack.length > 1
        ? state.activeMapStack[state.activeMapStack.length - 2]
        : null
    const graphs = materializeCampaignGraphs(state)
    const parentNodes = parentFrame
      ? graphs.subMaps[parentFrame.subMapId]?.nodes || []
      : graphs.rootNodes
    const owner = parentNodes.find((n) => n.id === topFrame.ownerNodeId)
    if (!owner) return null
    if (state.campaignEdition === 'player' && !owner.data?.isPlayerCreated) return null

    get().pushHistory(true)
    const subMapId = `submap-${crypto.randomUUID()}`
    const ownerIsGroup = isGroupNode(owner)
    const ownerLabel = owner.data.label || (ownerIsGroup ? 'Group' : 'Entity')
    const existingSiblingMaps = getNodeSubMapIds(owner.data)
      .map((id) => graphs.subMaps[id])
      .filter((sm): sm is SubMapDocument => Boolean(sm))
    const newSubMap: SubMapDocument = {
      id: subMapId,
      title: options?.title?.trim() || resolveDefaultSubMapTitle(ownerLabel, existingSiblingMaps),
      playerVisible: options?.playerVisible ?? false,
      nodes: [],
      edges: []
    }
    const patchParentList = (list: DndNode[]) =>
      list.map((n) =>
        n.id === owner.id
          ? { ...n, data: withNodeSubMapIds(n.data, [...getNodeSubMapIds(n.data), subMapId]) }
          : n
      )

    const nextGraphs: MaterializedCampaignGraphs = parentFrame
      ? {
          rootNodes: graphs.rootNodes,
          rootEdges: graphs.rootEdges,
          subMaps: {
            ...graphs.subMaps,
            [parentFrame.subMapId]: {
              ...graphs.subMaps[parentFrame.subMapId],
              nodes: patchParentList(graphs.subMaps[parentFrame.subMapId]?.nodes || [])
            },
            [subMapId]: newSubMap
          }
        }
      : {
          rootNodes: patchParentList(graphs.rootNodes),
          rootEdges: graphs.rootEdges,
          subMaps: {
            ...graphs.subMaps,
            [subMapId]: newSubMap
          }
        }

    const nextStack: MapStackFrame[] = [
      ...state.activeMapStack.slice(0, -1),
      { ...topFrame, subMapId }
    ]
    const hydrated = hydrateBufferFromGraphs(nextGraphs, nextStack)
    set({
      ...hydrated,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
      nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
      edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
    })
    return subMapId
  },

  duplicateSubMap: (ownerNodeId, sourceSubMapId, options = {}) => {
    const state = get()
    if (state.activeSnapshotId !== null) return null
    const graphs = materializeCampaignGraphs(state)
    const sourceSubMap = graphs.subMaps[sourceSubMapId]
    const ownerLoc = findSubMapOwnerLocation(ownerNodeId, graphs)
    if (!sourceSubMap || !ownerLoc) return null
    const { owner, parentMapId, parentMapPath } = ownerLoc
    if (state.campaignEdition === 'player' && !owner.data?.isPlayerCreated) return null

    get().pushHistory(true)
    const newSubMapId = `submap-${crypto.randomUUID()}`
    const ownerLabel = owner.data.label || (isGroupNode(owner) ? 'Group' : 'Entity')
    const baseTitle = (sourceSubMap.title || `${ownerLabel}'s Map`).trim()
    const nextTitle = options.title?.trim() || `${baseTitle} (Copy)`
    const nextLensTag =
      options.lensTag !== undefined
        ? sanitizeLensTag(options.lensTag)
        : sanitizeLensTag(sourceSubMap.lensTag)
    const nextLensColor = nextLensTag
      ? sanitizeLensColor(options.lensColor ?? sourceSubMap.lensColor)
      : undefined
    const nextPlayerVisible =
      options.playerVisible !== undefined
        ? Boolean(options.playerVisible)
        : Boolean(sourceSubMap.playerVisible)
    const nextTheme = options.canvasTheme ?? sourceSubMap.canvasTheme
    const keepEdges = options.keepEdges !== false
    const clearPovNotes = Boolean(options.clearPovNotes)

    const nodeIdMap = new Map<string, string>()
    for (const n of sourceSubMap.nodes) {
      nodeIdMap.set(n.id, `node-${crypto.randomUUID()}`)
    }
    const edgeIdMap = new Map<string, string>()
    if (keepEdges) {
      for (const e of sourceSubMap.edges) {
        edgeIdMap.set(e.id, `edge-${crypto.randomUUID()}`)
      }
    }

    const clonedNodes: DndNode[] = sourceSubMap.nodes.map((n) => {
      const cloned: DndNode = JSON.parse(JSON.stringify(n))
      cloned.id = nodeIdMap.get(n.id) || `node-${crypto.randomUUID()}`
      cloned.selected = false
      const nextData = { ...(cloned.data || ({} as EntityNodeData)) }
      if (nextData.groupId && nodeIdMap.has(nextData.groupId)) {
        nextData.groupId = nodeIdMap.get(nextData.groupId)
      }
      if (clearPovNotes) {
        delete nextData.povNotes
        if (nextData.loreCallouts?.pov) {
          const { pov: _dropPov, ...restCallouts } = nextData.loreCallouts
          if (Object.keys(restCallouts).length > 0) nextData.loreCallouts = restCallouts
          else delete nextData.loreCallouts
        }
      }
      // Strip nested sub-map pointers on cloned children so deeper Inception maps are never aliased
      delete nextData.subMapId
      delete nextData.subMapIds
      cloned.data = nextData
      return cloned
    })

    const clonedEdges: DndEdge[] = keepEdges
      ? sourceSubMap.edges.map((e) => {
          const cloned: DndEdge = JSON.parse(JSON.stringify(e))
          cloned.id = edgeIdMap.get(e.id) || `edge-${crypto.randomUUID()}`
          cloned.selected = false
          if (cloned.source.startsWith('proxy-')) {
            const oldRef = cloned.source.slice(6)
            if (edgeIdMap.has(oldRef)) cloned.source = `proxy-${edgeIdMap.get(oldRef)!}`
          } else if (nodeIdMap.has(cloned.source)) {
            cloned.source = nodeIdMap.get(cloned.source)!
          }
          if (cloned.target.startsWith('proxy-')) {
            const oldRef = cloned.target.slice(6)
            if (edgeIdMap.has(oldRef)) cloned.target = `proxy-${edgeIdMap.get(oldRef)!}`
          } else if (nodeIdMap.has(cloned.target)) {
            cloned.target = nodeIdMap.get(cloned.target)!
          }
          return cloned
        })
      : []

    const newSubMap: SubMapDocument = {
      id: newSubMapId,
      title: nextTitle,
      playerVisible: nextPlayerVisible,
      ...(nextTheme ? { canvasTheme: nextTheme } : {}),
      ...(nextLensTag ? { lensTag: nextLensTag } : {}),
      ...(nextLensColor ? { lensColor: nextLensColor } : {}),
      nodes: clonedNodes,
      edges: clonedEdges
    }

    const patchParentList = (list: DndNode[]) =>
      list.map((n) => {
        if (n.id !== owner.id) return n
        const currentIds = getNodeSubMapIds(n.data)
        const idx = currentIds.indexOf(sourceSubMapId)
        const nextIds = [...currentIds]
        if (idx >= 0) nextIds.splice(idx + 1, 0, newSubMapId)
        else nextIds.push(newSubMapId)
        return { ...n, data: withNodeSubMapIds(n.data, nextIds) }
      })

    const nextGraphs: MaterializedCampaignGraphs = parentMapId
      ? {
          rootNodes: graphs.rootNodes,
          rootEdges: graphs.rootEdges,
          subMaps: {
            ...graphs.subMaps,
            [parentMapId]: {
              ...graphs.subMaps[parentMapId],
              nodes: patchParentList(graphs.subMaps[parentMapId]?.nodes || [])
            },
            [newSubMapId]: newSubMap
          }
        }
      : {
          rootNodes: patchParentList(graphs.rootNodes),
          rootEdges: graphs.rootEdges,
          subMaps: {
            ...graphs.subMaps,
            [newSubMapId]: newSubMap
          }
        }

    const openImmediately = options.openImmediately !== false
    const nextStack: MapStackFrame[] = openImmediately
      ? [
          ...parentMapPath,
          {
            subMapId: newSubMapId,
            ownerNodeId: owner.id,
            ownerLabel,
            ownerIsGroup: isGroupNode(owner),
            ...(owner.data.groupIcon ? { ownerGroupIcon: owner.data.groupIcon } : {})
          }
        ]
      : state.activeMapStack

    const hydrated = hydrateBufferFromGraphs(nextGraphs, nextStack)
    set({
      ...hydrated,
      selectedLoreBoxId: openImmediately ? null : state.selectedLoreBoxId,
      selectedLoreTetherId: openImmediately ? null : state.selectedLoreTetherId,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
      nodes: openImmediately
        ? hydrated.nodes.map((n) => ({ ...n, selected: false }))
        : hydrated.nodes,
      edges: openImmediately
        ? hydrated.edges.map((e) => ({ ...e, selected: false }))
        : hydrated.edges
    })
    return newSubMapId
  },

  duplicateActiveSubMap: () => {
    const state = get()
    if (state.activeSnapshotId !== null || state.activeMapStack.length === 0) return null
    const topFrame = state.activeMapStack[state.activeMapStack.length - 1]
    return get().duplicateSubMap(topFrame.ownerNodeId, topFrame.subMapId, {
      openImmediately: true
    })
  },

  detachActiveSubMap: () => {
    const state = get()
    if (state.activeSnapshotId !== null || state.activeMapStack.length === 0) return false
    const topFrame = state.activeMapStack[state.activeMapStack.length - 1]
    const parentFrame =
      state.activeMapStack.length > 1
        ? state.activeMapStack[state.activeMapStack.length - 2]
        : null
    const graphs = materializeCampaignGraphs(state)
    const parentNodes = parentFrame
      ? graphs.subMaps[parentFrame.subMapId]?.nodes || []
      : graphs.rootNodes
    const owner = parentNodes.find((n) => n.id === topFrame.ownerNodeId)
    if (!owner) return false
    if (state.campaignEdition === 'player' && !owner.data?.isPlayerCreated) return false

    get().pushHistory(true)
    const patchParentList = (list: DndNode[]) =>
      list.map((n) =>
        n.id === owner.id
          ? {
              ...n,
              data: withNodeSubMapIds(
                n.data,
                getNodeSubMapIds(n.data).filter((id) => id !== topFrame.subMapId)
              )
            }
          : n
      )

    const updatedRootNodes = parentFrame ? graphs.rootNodes : patchParentList(graphs.rootNodes)
    const updatedSubMaps = parentFrame
      ? {
          ...graphs.subMaps,
          [parentFrame.subMapId]: {
            ...graphs.subMaps[parentFrame.subMapId],
            nodes: patchParentList(graphs.subMaps[parentFrame.subMapId]?.nodes || [])
          }
        }
      : graphs.subMaps
    const prunedSubMaps = pruneOrphanedSubMaps(updatedRootNodes, updatedSubMaps)
    const nextStack = state.activeMapStack.slice(0, -1)
    const hydrated = hydrateBufferFromGraphs(
      { rootNodes: updatedRootNodes, rootEdges: graphs.rootEdges, subMaps: prunedSubMaps },
      nextStack
    )
    set({
      ...hydrated,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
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
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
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
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, validPath, state.rootCanvasTheme)
    })
  },

  createBlankSubMap: (ownerNodeId, options) => {
    const state = get()
    if (state.activeSnapshotId !== null) return null
    const currentGraphs = materializeCampaignGraphs(state)
    const activeOwner = state.nodes.find((n) => n.id === ownerNodeId)
    const ownerLoc = !activeOwner ? findSubMapOwnerLocation(ownerNodeId, currentGraphs) : null
    const owner = activeOwner || ownerLoc?.owner
    if (!owner) return null
    if (state.campaignEdition === 'player' && !owner.data?.isPlayerCreated) return null

    const parentMapId = activeOwner
      ? state.activeMapStack.length > 0
        ? state.activeMapStack[state.activeMapStack.length - 1].subMapId
        : null
      : ownerLoc!.parentMapId
    const parentMapPath = activeOwner ? state.activeMapStack : ownerLoc!.parentMapPath

    get().pushHistory(true)
    const subMapId = `submap-${crypto.randomUUID()}`
    const ownerIsGroup = isGroupNode(owner)
    const ownerLabel = owner.data.label || (ownerIsGroup ? 'Group' : 'Entity')
    const existingIds = getNodeSubMapIds(owner.data)
    const existingMaps = existingIds
      .map((id) => currentGraphs.subMaps[id])
      .filter((sm): sm is SubMapDocument => Boolean(sm))
    const newSubMap: SubMapDocument = {
      id: subMapId,
      title: options?.title?.trim() || resolveDefaultSubMapTitle(ownerLabel, existingMaps),
      playerVisible: options?.playerVisible ?? false,
      nodes: [],
      edges: []
    }

    const updatedOwnerData = withNodeSubMapIds(owner.data, [...existingIds, subMapId])
    const graphs: MaterializedCampaignGraphs =
      parentMapId === null
        ? {
            rootNodes: currentGraphs.rootNodes.map((n) =>
              n.id === ownerNodeId ? { ...n, data: updatedOwnerData } : n
            ),
            rootEdges: currentGraphs.rootEdges,
            subMaps: { ...currentGraphs.subMaps, [subMapId]: newSubMap }
          }
        : {
            rootNodes: currentGraphs.rootNodes,
            rootEdges: currentGraphs.rootEdges,
            subMaps: {
              ...currentGraphs.subMaps,
              [parentMapId]: {
                ...currentGraphs.subMaps[parentMapId],
                nodes: currentGraphs.subMaps[parentMapId].nodes.map((n) =>
                  n.id === ownerNodeId ? { ...n, data: updatedOwnerData } : n
                )
              },
              [subMapId]: newSubMap
            }
          }

    if (options?.autoEnter !== false) {
      const nextStack: MapStackFrame[] = [
        ...parentMapPath,
        {
          subMapId,
          ownerNodeId,
          ownerLabel,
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

    get().pushHistory(true)
    const subMapId = `submap-${crypto.randomUUID()}`
    const hideSecrets = state.isPlayerView || isPlayerEdition
    const existingGroupMaps = getNodeSubMapIds(groupNode.data)
      .map((id) => state.subMaps[id])
      .filter((sm): sm is SubMapDocument => Boolean(sm))
    const resolvedTitle =
      options.title?.trim() ||
      resolveDefaultSubMapTitle(groupNode.data.label || 'Unnamed Group', existingGroupMaps)
    const built = buildGroupSubMapFromMembers({
      groupNode,
      activeNodes: state.nodes,
      activeEdges: state.edges,
      subMapId,
      mode: options.mode,
      externalEdgesBehavior: options.externalEdgesBehavior,
      title: resolvedTitle,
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

  syncGroupMembersToSubMap: (groupId, subMapId) => {
    const state = get()
    if (state.activeSnapshotId !== null) return 0
    const groupNode = state.nodes.find((n) => n.id === groupId && isGroupNode(n))
    const attachedIds = getNodeSubMapIds(groupNode?.data)
    const targetSubMapId = subMapId
      ? attachedIds.includes(subMapId)
        ? subMapId
        : undefined
      : attachedIds[0]
    if (!groupNode || !targetSubMapId) return 0
    const existingSubMap = state.subMaps[targetSubMapId]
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
        [targetSubMapId]: res.subMap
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
    const isUpdatingActiveOwner = Boolean(activeFrame && activeFrame.ownerNodeId === ownerNodeId)
    const currentGraphs = materializeCampaignGraphs(state)

    const parentMapId =
      isUpdatingActiveOwner && state.activeMapStack.length > 1
        ? state.activeMapStack[state.activeMapStack.length - 2].subMapId
        : null

    let owner: DndNode | undefined
    let resolvedParentMapId: string | null =
      state.activeMapStack.length > 0
        ? state.activeMapStack[state.activeMapStack.length - 1].subMapId
        : null
    let resolvedParentMapPath: MapStackFrame[] = state.activeMapStack
    if (isUpdatingActiveOwner && activeFrame) {
      resolvedParentMapId = parentMapId
      resolvedParentMapPath = state.activeMapStack.slice(0, -1)
      const parentNodes = parentMapId
        ? currentGraphs.subMaps[parentMapId]?.nodes || []
        : currentGraphs.rootNodes
      owner = parentNodes.find((n) => n.id === ownerNodeId)
    } else {
      owner = state.nodes.find((n) => n.id === ownerNodeId)
      if (!owner) {
        const ownerLoc = findSubMapOwnerLocation(ownerNodeId, currentGraphs)
        if (ownerLoc) {
          owner = ownerLoc.owner
          resolvedParentMapId = ownerLoc.parentMapId
          resolvedParentMapPath = ownerLoc.parentMapPath
        }
      }
    }
    if (!owner) return null

    get().pushHistory(true)
    const attachedIds = getNodeSubMapIds(owner.data)
    const isAttachNew = options.mode === 'attach-new'
    const resolvedExistingId = !isAttachNew
      ? options.targetSubMapId && attachedIds.includes(options.targetSubMapId)
        ? options.targetSubMapId
        : isUpdatingActiveOwner
          ? activeFrame!.subMapId
          : attachedIds[0]
      : undefined
    const existingSubMap =
      resolvedExistingId && !isAttachNew ? currentGraphs.subMaps[resolvedExistingId] : undefined
    const targetSubMapId = existingSubMap ? existingSubMap.id : `submap-${crypto.randomUUID()}`
    const ownerLabel = owner.data.label || 'Entity'

    const built = buildImportedSubMap({
      rawCampaign,
      targetSubMapId,
      ownerLabel,
      existingSubMap,
      mode: existingSubMap && options.mode === 'merge' ? 'merge' : 'replace',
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

    const updatedOwnerIds = attachedIds.includes(targetSubMapId)
      ? attachedIds
      : [...attachedIds, targetSubMapId]

    let nextGraphs: MaterializedCampaignGraphs
    if (isUpdatingActiveOwner) {
      if (parentMapId) {
        nextGraphs = {
          rootNodes: currentGraphs.rootNodes,
          rootEdges: currentGraphs.rootEdges,
          subMaps: {
            ...mergedSubMaps,
            [parentMapId]: {
              ...mergedSubMaps[parentMapId],
              nodes: (mergedSubMaps[parentMapId]?.nodes || []).map((n) =>
                n.id === ownerNodeId ? { ...n, data: withNodeSubMapIds(n.data, updatedOwnerIds) } : n
              )
            }
          }
        }
      } else {
        nextGraphs = {
          rootNodes: currentGraphs.rootNodes.map((n) =>
            n.id === ownerNodeId ? { ...n, data: withNodeSubMapIds(n.data, updatedOwnerIds) } : n
          ),
          rootEdges: currentGraphs.rootEdges,
          subMaps: mergedSubMaps
        }
      }
    } else if (resolvedParentMapId === null) {
      nextGraphs = {
        rootNodes: currentGraphs.rootNodes.map((n) =>
          n.id === ownerNodeId ? { ...n, data: withNodeSubMapIds(n.data, updatedOwnerIds) } : n
        ),
        rootEdges: currentGraphs.rootEdges,
        subMaps: mergedSubMaps
      }
    } else {
      nextGraphs = {
        rootNodes: currentGraphs.rootNodes,
        rootEdges: currentGraphs.rootEdges,
        subMaps: {
          ...mergedSubMaps,
          [resolvedParentMapId]: {
            ...mergedSubMaps[resolvedParentMapId],
            nodes: (mergedSubMaps[resolvedParentMapId]?.nodes || []).map((n) =>
              n.id === ownerNodeId ? { ...n, data: withNodeSubMapIds(n.data, updatedOwnerIds) } : n
            )
          }
        }
      }
    }

    const nextVisibleTypes = { ...state.visibleTypes }
    for (const ct of built.addedCustomTypes) {
      nextVisibleTypes[ct.label] = true
    }

    const nextStack = isUpdatingActiveOwner
      ? options.autoEnter !== false
        ? [
            ...state.activeMapStack.slice(0, -1),
            {
              ...activeFrame!,
              subMapId: targetSubMapId
            }
          ]
        : state.activeMapStack
      : options.autoEnter !== false
        ? [
            ...resolvedParentMapPath,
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
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, nextStack, state.rootCanvasTheme),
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

  detachSubMap: (ownerNodeId: string, subMapId?: string) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    const currentGraphs = materializeCampaignGraphs(state)
    const activeOwner = state.nodes.find((n) => n.id === ownerNodeId)
    const ownerLoc = !activeOwner ? findSubMapOwnerLocation(ownerNodeId, currentGraphs) : null
    const owner = activeOwner || ownerLoc?.owner
    const currentIds = getNodeSubMapIds(owner?.data)
    if (!owner || currentIds.length === 0) return

    const nextIds = subMapId ? currentIds.filter((id) => id !== subMapId) : []
    if (subMapId && nextIds.length === currentIds.length) return

    const parentMapId = activeOwner
      ? state.activeMapStack.length > 0
        ? state.activeMapStack[state.activeMapStack.length - 1].subMapId
        : null
      : ownerLoc!.parentMapId

    get().pushHistory(true)
    const updatedOwnerData = withNodeSubMapIds(owner.data, nextIds)
    const nextGraphs: MaterializedCampaignGraphs =
      parentMapId === null
        ? {
            rootNodes: currentGraphs.rootNodes.map((n) =>
              n.id === ownerNodeId ? { ...n, data: updatedOwnerData } : n
            ),
            rootEdges: currentGraphs.rootEdges,
            subMaps: currentGraphs.subMaps
          }
        : {
            rootNodes: currentGraphs.rootNodes,
            rootEdges: currentGraphs.rootEdges,
            subMaps: {
              ...currentGraphs.subMaps,
              [parentMapId]: {
                ...currentGraphs.subMaps[parentMapId],
                nodes: currentGraphs.subMaps[parentMapId].nodes.map((n) =>
                  n.id === ownerNodeId ? { ...n, data: updatedOwnerData } : n
                )
              }
            }
          }
    const prunedSubMaps = pruneOrphanedSubMaps(nextGraphs.rootNodes, nextGraphs.subMaps)
    const safeStack: MapStackFrame[] = []
    for (const frame of state.activeMapStack) {
      if (!prunedSubMaps[frame.subMapId]) break
      safeStack.push(frame)
    }
    const hydrated = hydrateBufferFromGraphs(
      { ...nextGraphs, subMaps: prunedSubMaps },
      safeStack
    )
    const truncated = safeStack.length !== state.activeMapStack.length
    set({
      ...hydrated,
      canvasTheme: resolveStackCanvasTheme(hydrated.subMaps, safeStack, state.rootCanvasTheme),
      ...(truncated
        ? {
            nodes: hydrated.nodes.map((n) => ({ ...n, selected: false })),
            edges: hydrated.edges.map((e) => ({ ...e, selected: false }))
          }
        : {})
    })
  },

  reorderSubMaps: (ownerNodeId: string, orderedSubMapIds: string[]) => {
    const state = get()
    if (state.activeSnapshotId !== null) return
    const owner = state.nodes.find((n) => n.id === ownerNodeId)
    const currentIds = getNodeSubMapIds(owner?.data)
    if (!owner || currentIds.length < 2) return
    const currentSet = new Set(currentIds)
    const orderedSet = new Set(orderedSubMapIds)
    if (
      orderedSubMapIds.length !== currentIds.length ||
      orderedSet.size !== currentSet.size ||
      orderedSubMapIds.some((id) => !currentSet.has(id))
    ) {
      return
    }
    const unchanged = currentIds.every((id, i) => id === orderedSubMapIds[i])
    if (unchanged) return

    get().pushHistory(true)
    const updatedCurrentNodes = state.nodes.map((n) =>
      n.id === ownerNodeId ? { ...n, data: withNodeSubMapIds(n.data, orderedSubMapIds) } : n
    )
    const materialized = materializeCampaignGraphs({
      ...state,
      nodes: updatedCurrentNodes
    })
    set(hydrateBufferFromGraphs(materialized, state.activeMapStack))
  },

  batchSetSubMapsVisibility: (subMapIds, playerVisible) => {
    const state = get()
    if (state.activeSnapshotId !== null || subMapIds.length === 0) return
    const materialized = materializeCampaignGraphs(state)
    const targetVis = Boolean(playerVisible)
    const changedIds = Array.from(new Set(subMapIds)).filter(
      (id) => materialized.subMaps[id] && Boolean(materialized.subMaps[id].playerVisible) !== targetVis
    )
    if (changedIds.length === 0) return
    get().pushHistory(true)
    const nextSubMaps: Record<string, SubMapDocument> = { ...materialized.subMaps }
    for (const id of changedIds) {
      nextSubMaps[id] = { ...nextSubMaps[id], playerVisible: targetVis }
    }
    set(hydrateBufferFromGraphs({ ...materialized, subMaps: nextSubMaps }, state.activeMapStack))
  },

  updateSubMapMeta: (subMapId, patch, recordHistory = true) => {
    const state = get()
    const existing = state.subMaps[subMapId]
    if (!existing) return
    if (recordHistory) get().pushHistory(true)
    const materialized = materializeCampaignGraphs(state)
    const target = materialized.subMaps[subMapId]
    if (!target) return
    const updatedTarget: SubMapDocument = {
      ...target,
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.playerVisible !== undefined ? { playerVisible: patch.playerVisible } : {}),
      ...(patch.canvasTheme !== undefined ? { canvasTheme: patch.canvasTheme } : {})
    }
    if (patch.lensTag !== undefined) {
      const cleanTag = sanitizeLensTag(patch.lensTag)
      if (cleanTag) {
        updatedTarget.lensTag = cleanTag
        updatedTarget.lensColor =
          sanitizeLensColor(patch.lensColor ?? target.lensColor) || 'sky'
      } else {
        delete updatedTarget.lensTag
        delete updatedTarget.lensColor
      }
    } else if (patch.lensColor !== undefined) {
      const cleanColor = sanitizeLensColor(patch.lensColor)
      if (cleanColor && updatedTarget.lensTag) {
        updatedTarget.lensColor = cleanColor
      } else {
        delete updatedTarget.lensColor
      }
    }
    if (patch.narratorSubtitle !== undefined) {
      const cleanSubtitle = patch.narratorSubtitle.trim().slice(0, 140)
      if (cleanSubtitle) {
        updatedTarget.narratorSubtitle = cleanSubtitle
      } else {
        delete updatedTarget.narratorSubtitle
      }
    }
    const nextSubMaps: Record<string, SubMapDocument> = {
      ...materialized.subMaps,
      [subMapId]: updatedTarget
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

    const realRawChanges: NodeChange<DndNode>[] = []
    const loreChanges: Array<{
      change: NodeChange<DndNode>
      loreId: string
      parentId: string
      section: LoreSectionKey
    }> = []

    for (const c of changes) {
      const changeId = 'id' in c && typeof c.id === 'string' ? c.id : null
      const parsedLore = changeId ? parseLoreNodeId(changeId) : null
      if (parsedLore && changeId) {
        loreChanges.push({
          change: c,
          loreId: changeId,
          parentId: parsedLore.parentId,
          section: parsedLore.section
        })
      } else {
        realRawChanges.push(c)
      }
    }

    const safeChanges = realRawChanges.filter((c) => {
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

    const hasLoreRemove = loreChanges.some((item) => {
      if (item.change.type !== 'remove') return false
      const parent = nodeById.get(item.parentId)
      if (isPlayerEdition && item.section !== 'party' && !parent?.data?.isPlayerCreated) return false
      return Boolean(parent && parent.data?.loreCallouts?.[item.section]?.visible)
    })

    if (safeChanges.length === 0 && loreChanges.length === 0) return
    if (safeChanges.some((c) => c.type === 'remove') || hasLoreRemove) get().pushHistory(true)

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

    let nextNodes = safeChanges.length > 0 ? applyNodeChanges(safeChanges, currentNodes) : currentNodes
    let nodesChanged = safeChanges.length > 0
    let nextEdges = get().edges
    let edgesChanged = false

    if (groupDeltas.size > 0) {
      nodesChanged = true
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
    }

    // Translate connection curve anchors (`waypoints`) in lockstep for:
    // 1) Rigid moves whenever BOTH endpoints moved (multi-select, Shift-click, or group move),
    // 2) Cross-boundary anchors that were inside the active marquee selection rectangle.
    if (safeChanges.some((c) => c.type === 'position')) {
      const nodeDeltas = new Map<string, { dx: number; dy: number }>()
      let sumDx = 0
      let sumDy = 0
      for (const n of nextNodes) {
        const prev = nodeById.get(n.id)
        if (!prev) continue
        const dx = n.position.x - prev.position.x
        const dy = n.position.y - prev.position.y
        if (dx !== 0 || dy !== 0) {
          nodeDeltas.set(n.id, { dx, dy })
          sumDx += dx
          sumDy += dy
        }
      }

      if (
        nodeDeltas.size > 0 &&
        nextEdges.some((e) => e.data?.waypoints && e.data.waypoints.length > 0)
      ) {
        const edgeById = new Map(nextEdges.map((e) => [e.id, e]))
        const resolveEndpointDelta = (
          endpointId: string,
          depth = 0
        ): { dx: number; dy: number } | null => {
          if (depth > 4) return null
          if (endpointId.startsWith('proxy-')) {
            const parentEdge = edgeById.get(endpointId.slice(6))
            if (!parentEdge) return null
            const s = resolveEndpointDelta(parentEdge.source, depth + 1)
            const t = resolveEndpointDelta(parentEdge.target, depth + 1)
            if (s && t) return { dx: (s.dx + t.dx) / 2, dy: (s.dy + t.dy) / 2 }
            return null
          }
          return nodeDeltas.get(endpointId) || null
        }

        const selectionDragDelta = {
          dx: sumDx / nodeDeltas.size,
          dy: sumDy / nodeDeltas.size
        }

        nextEdges = nextEdges.map((e) => {
          const wps = e.data?.waypoints
          if (!wps || wps.length === 0) return e
          const srcDelta = resolveEndpointDelta(e.source)
          const tgtDelta = resolveEndpointDelta(e.target)
          if (srcDelta && tgtDelta) {
            const dx = (srcDelta.dx + tgtDelta.dx) / 2
            const dy = (srcDelta.dy + tgtDelta.dy) / 2
            if (dx === 0 && dy === 0) return e
            edgesChanged = true
            return {
              ...e,
              data: {
                ...e.data,
                waypoints: wps.map((w) => ({ ...w, x: w.x + dx, y: w.y + dy }))
              }
            }
          }
          if (marqueeCapturedWaypointKeys.size > 0) {
            let movedAny = false
            const crossDelta = srcDelta || tgtDelta || selectionDragDelta
            if (crossDelta.dx === 0 && crossDelta.dy === 0) return e
            const nextWps = wps.map((w) => {
              if (marqueeCapturedWaypointKeys.has(`${e.id}::${w.id}`)) {
                movedAny = true
                return { ...w, x: w.x + crossDelta.dx, y: w.y + crossDelta.dy }
              }
              return w
            })
            if (movedAny) {
              edgesChanged = true
              return { ...e, data: { ...e.data, waypoints: nextWps } }
            }
          }
          return e
        })
      }
    }

    if (removedGroupIds.size > 0) {
      nodesChanged = true
      nextNodes = nextNodes.map((n) =>
        n.data?.groupId && removedGroupIds.has(n.data.groupId)
          ? { ...n, data: { ...n.data, groupId: undefined } }
          : n
      )
    }

    // Apply Lore Box selection, hiding on Delete, and parent-relative drag offsets without double-drift
    let nextSelectedLoreBoxId = get().selectedLoreBoxId
    let nextSelectedLoreTetherId = get().selectedLoreTetherId
    const selectsRealNode = safeChanges.some((c) => c.type === 'select' && c.selected)
    const ignoreLoreSelect = marqueeSelectionActive || selectsRealNode
    if (
      !marqueeSelectionActive &&
      (safeChanges.some((c) => c.type === 'select') ||
        loreChanges.some((item) => item.change.type === 'select'))
    ) {
      clearMarqueeCapturedWaypoints()
    }
    if (selectsRealNode) {
      nextSelectedLoreBoxId = null
      nextSelectedLoreTetherId = null
    }

    if (loreChanges.length > 0) {
      const nextNodeById = new Map(nextNodes.map((n) => [n.id, n]))
      const loreUpdatesByNodeParent = new Map<
        string,
        Partial<Record<LoreSectionKey, LoreCalloutConfig>>
      >()
      const loreUpdatesByEdgeParent = new Map<
        string,
        Partial<Record<LoreSectionKey, LoreCalloutConfig>>
      >()
      let anyLoreSelectTrue = false

      for (const item of loreChanges) {
        const c = item.change
        if (c.type === 'select') {
          if (c.selected && ignoreLoreSelect) continue
          if (c.selected) {
            nextSelectedLoreBoxId = item.loreId
            nextSelectedLoreTetherId = null
            anyLoreSelectTrue = true
          } else if (nextSelectedLoreBoxId === item.loreId && !anyLoreSelectTrue) {
            nextSelectedLoreBoxId = null
          }
          continue
        }

        const isEdgeParent = isEdgeProxyParentId(item.parentId)
        const edgeId = isEdgeParent ? getEdgeIdFromProxyParentId(item.parentId) : ''
        const nextParentNode = !isEdgeParent ? nextNodeById.get(item.parentId) : undefined
        const nextParentEdge = isEdgeParent
          ? nextEdges.find((e) => e.id === edgeId)
          : undefined
        if (!nextParentNode && !nextParentEdge) continue

        const existingCfg = isEdgeParent
          ? nextParentEdge?.data?.loreCallouts?.[item.section]
          : nextParentNode?.data?.loreCallouts?.[item.section]
        if (!existingCfg) continue

        const isPlayerCreated = isEdgeParent
          ? Boolean(nextParentEdge?.data?.isPlayerCreated)
          : Boolean(nextParentNode?.data?.isPlayerCreated)
        if (isPlayerEdition && item.section !== 'party' && !isPlayerCreated) continue

        if (c.type === 'remove') {
          const nextCfg = { ...existingCfg, visible: false }
          if (isEdgeParent) {
            const patchMap = loreUpdatesByEdgeParent.get(edgeId) || {}
            patchMap[item.section] = nextCfg
            loreUpdatesByEdgeParent.set(edgeId, patchMap)
          } else {
            const patchMap = loreUpdatesByNodeParent.get(item.parentId) || {}
            patchMap[item.section] = nextCfg
            loreUpdatesByNodeParent.set(item.parentId, patchMap)
          }
          if (nextSelectedLoreBoxId === item.loreId) {
            nextSelectedLoreBoxId = null
          }
        } else if (c.type === 'position' && c.position && !activeLoreResizeIds.has(item.loreId)) {
          if (nextParentNode && isNodeEffectivelyLocked(nextParentNode, nextNodeById)) continue
          let originX = 0
          let originY = 0
          if (nextParentNode) {
            originX = nextParentNode.position.x
            originY = nextParentNode.position.y
          } else if (nextParentEdge) {
            const box = resolveEdgeLabelBox(nextParentEdge, nextNodes, nextEdges, {
              hideSecrets: isPlayerEdition || get().isPlayerView
            })
            originX = box.x
            originY = box.y
          }
          const nextOffsetX = Math.round(c.position.x - originX)
          const nextOffsetY = Math.round(c.position.y - originY)
          if (nextOffsetX !== existingCfg.offsetX || nextOffsetY !== existingCfg.offsetY) {
            const nextCfg = {
              ...existingCfg,
              offsetX: nextOffsetX,
              offsetY: nextOffsetY
            }
            if (isEdgeParent) {
              const patchMap = loreUpdatesByEdgeParent.get(edgeId) || {}
              patchMap[item.section] = nextCfg
              loreUpdatesByEdgeParent.set(edgeId, patchMap)
            } else {
              const patchMap = loreUpdatesByNodeParent.get(item.parentId) || {}
              patchMap[item.section] = nextCfg
              loreUpdatesByNodeParent.set(item.parentId, patchMap)
            }
          }
        }
      }

      if (anyLoreSelectTrue && nextNodes.some((n) => n.selected)) {
        nodesChanged = true
        nextNodes = nextNodes.map((n) => (n.selected ? { ...n, selected: false } : n))
      }
      if (anyLoreSelectTrue && nextEdges.some((e) => e.selected)) {
        edgesChanged = true
        nextEdges = nextEdges.map((e) => (e.selected ? { ...e, selected: false } : e))
      }

      if (loreUpdatesByNodeParent.size > 0) {
        nodesChanged = true
        nextNodes = nextNodes.map((n) => {
          const patch = loreUpdatesByNodeParent.get(n.id)
          if (!patch) return n
          return {
            ...n,
            data: {
              ...n.data,
              loreCallouts: {
                ...(n.data?.loreCallouts || {}),
                ...patch
              }
            }
          }
        })
      }

      if (loreUpdatesByEdgeParent.size > 0) {
        edgesChanged = true
        nextEdges = nextEdges.map((e) => {
          const patch = loreUpdatesByEdgeParent.get(e.id)
          if (!patch) return e
          return {
            ...e,
            data: {
              ...e.data,
              loreCallouts: {
                ...(e.data?.loreCallouts || {}),
                ...patch
              }
            }
          }
        })
      }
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
        return {
          ...hydrateBufferFromGraphs({ ...unlinked, subMaps: pruned }, state.activeMapStack),
          selectedLoreBoxId: null,
          selectedLoreTetherId: null
        }
      })
      return
    }

    const storePatch: Record<string, any> = {}
    if (nodesChanged) storePatch.nodes = nextNodes
    if (edgesChanged) storePatch.edges = nextEdges
    if (nextSelectedLoreBoxId !== get().selectedLoreBoxId) {
      storePatch.selectedLoreBoxId = nextSelectedLoreBoxId
    }
    if (nextSelectedLoreTetherId !== get().selectedLoreTetherId) {
      storePatch.selectedLoreTetherId = nextSelectedLoreTetherId
    }
    if (Object.keys(storePatch).length > 0) set(storePatch)
  },
  onEdgesChange: (changes: EdgeChange<DndEdge>[]) => {
    if (get().activeSnapshotId !== null) return
    const isPlayerEdition = get().campaignEdition === 'player'
    const realRawChanges: EdgeChange<DndEdge>[] = []
    const tetherChanges: Array<{
      change: EdgeChange<DndEdge>
      tetherId: string
      parentId: string
      section: LoreSectionKey
    }> = []

    for (const c of changes) {
      const changeId = 'id' in c && typeof c.id === 'string' ? c.id : null
      const parsedTether = changeId ? parseLoreTetherId(changeId) : null
      if (parsedTether && changeId) {
        tetherChanges.push({
          change: c,
          tetherId: changeId,
          parentId: parsedTether.parentId,
          section: parsedTether.section
        })
      } else {
        realRawChanges.push(c)
      }
    }

    const currentEdges = get().edges
    const safeChanges = isPlayerEdition
      ? realRawChanges.filter((c) => {
          if (c.type !== 'remove') return true
          const target = currentEdges.find((e) => e.id === c.id)
          return !!target?.data?.isPlayerCreated
        })
      : realRawChanges

    const selectsRealEdge = safeChanges.some((c) => c.type === 'select' && c.selected)
    const ignoreTetherSelect = marqueeSelectionActive || selectsRealEdge
    if (!marqueeSelectionActive && safeChanges.some((c) => c.type === 'select')) {
      clearMarqueeCapturedWaypoints()
    }

    let nextSelectedTetherId = get().selectedLoreTetherId
    let anyTetherSelectTrue = false
    for (const tc of tetherChanges) {
      if (tc.change.type === 'select') {
        if (tc.change.selected && ignoreTetherSelect) continue
        if (tc.change.selected) {
          nextSelectedTetherId = tc.tetherId
          anyTetherSelectTrue = true
        } else if (nextSelectedTetherId === tc.tetherId && !anyTetherSelectTrue) {
          nextSelectedTetherId = null
        }
      } else if (tc.change.type === 'remove') {
        get().updateLoreCalloutConfig(tc.parentId, tc.section, { showTether: false }, true)
      }
    }

    if (selectsRealEdge) {
      nextSelectedTetherId = null
    }

    const patch: Record<string, any> = {}
    if (safeChanges.length > 0) {
      const removedEdgeIds = new Set<string>()
      for (const c of safeChanges) {
        if (c.type === 'remove') removedEdgeIds.add(c.id)
      }
      if (removedEdgeIds.size > 0) get().pushHistory()
      let nextEdges = applyEdgeChanges(safeChanges, currentEdges)
      if (removedEdgeIds.size > 0) {
        nextEdges = pruneCascadeEdges(nextEdges, removedEdgeIds)
      }
      patch.edges = nextEdges
      if (selectsRealEdge) {
        patch.selectedLoreBoxId = null
      }
    } else if (anyTetherSelectTrue && currentEdges.some((e) => e.selected)) {
      patch.edges = currentEdges.map((e) => (e.selected ? { ...e, selected: false } : e))
    }

    if (anyTetherSelectTrue) {
      patch.selectedLoreBoxId = null
      if (get().nodes.some((n) => n.selected)) {
        patch.nodes = get().nodes.map((n) => (n.selected ? { ...n, selected: false } : n))
      }
    }

    if (nextSelectedTetherId !== get().selectedLoreTetherId) {
      patch.selectedLoreTetherId = nextSelectedTetherId
    }

    if (Object.keys(patch).length > 0) {
      set(patch)
    }
  },
  onConnect: (connection: Connection) => {
    if (get().activeSnapshotId !== null) return
    const sourceLore = parseLoreNodeId(connection.source)
    const targetLore = parseLoreNodeId(connection.target)
    const canonicalSource = sourceLore ? sourceLore.parentId : connection.source
    const canonicalTarget = targetLore ? targetLore.parentId : connection.target
    if (!canonicalSource || !canonicalTarget || canonicalSource === canonicalTarget) return

    const st = get()
    const isPlayerEdition = st.campaignEdition === 'player'
    const isLoreAllowedInPlayerEdition = (lore: { parentId: string; section: LoreSectionKey }) => {
      if (lore.section === 'party') return true
      if (isEdgeProxyParentId(lore.parentId)) {
        const pe = st.edges.find((e) => e.id === getEdgeIdFromProxyParentId(lore.parentId))
        return Boolean(pe?.data?.isPlayerCreated)
      }
      const pn = st.nodes.find((n) => n.id === lore.parentId)
      return Boolean(pn?.data?.isPlayerCreated)
    }
    if (
      isPlayerEdition &&
      ((sourceLore && !isLoreAllowedInPlayerEdition(sourceLore)) ||
        (targetLore && !isLoreAllowedInPlayerEdition(targetLore)))
    ) {
      return
    }

    get().pushHistory(true)
    set((state) => {
      const touchesDmLore = sourceLore?.section === 'dm' || targetLore?.section === 'dm'
      const newEdge: DndEdge = {
        id: `edge-${crypto.randomUUID()}`,
        type: 'dndEdge',
        source: canonicalSource,
        target: canonicalTarget,
        sourceHandle: connection.sourceHandle ?? null,
        targetHandle: connection.targetHandle ?? null,
        selected: true,
        data: {
          color: touchesDmLore ? '#8b5cf6' : '#94a3b8',
          lineStyle: isPlayerEdition || touchesDmLore ? 'dashed' : 'solid',
          thickness: 2,
          direction: 'forward',
          ...(touchesDmLore ? { isHidden: true, preset: 'Secret' } : {}),
          ...(sourceLore ? { sourceLoreSection: sourceLore.section } : {}),
          ...(targetLore ? { targetLoreSection: targetLore.section } : {}),
          ...(isPlayerEdition ? { isPlayerCreated: true, label: 'Theory' } : {})
        }
      }
      const newEdges = addEdge(newEdge, state.edges.map((e) => ({ ...e, selected: false })))
      return {
        nodes: state.nodes.map((n) => ({ ...n, selected: false })),
        edges: newEdges as DndEdge[],
        selectedLoreBoxId: null,
        selectedLoreTetherId: null
      }
    })
  },
  onReconnect: (oldEdge: Edge, newConnection: Connection) => {
    if (get().activeSnapshotId !== null) return
    const sourceLore = parseLoreNodeId(newConnection.source)
    const targetLore = parseLoreNodeId(newConnection.target)
    const canonicalSource = sourceLore ? sourceLore.parentId : newConnection.source
    const canonicalTarget = targetLore ? targetLore.parentId : newConnection.target
    if (!canonicalSource || !canonicalTarget || canonicalSource === canonicalTarget) return

    const storedOldEdge = get().edges.find((e) => e.id === oldEdge.id) || (oldEdge as DndEdge)
    if (get().campaignEdition === 'player' && !storedOldEdge.data?.isPlayerCreated) return

    const blocked = collectDescendantProxyEdgeIds(oldEdge.id, get().edges)
    if (
      (isEdgeProxyParentId(canonicalSource) &&
        blocked.has(getEdgeIdFromProxyParentId(canonicalSource))) ||
      (isEdgeProxyParentId(canonicalTarget) &&
        blocked.has(getEdgeIdFromProxyParentId(canonicalTarget)))
    ) {
      return
    }

    get().pushHistory(true)
    set((state) => {
      const canonicalConn: Connection = {
        ...newConnection,
        source: canonicalSource,
        target: canonicalTarget
      }
      const newEdges = reconnectEdge(storedOldEdge, canonicalConn, state.edges) as DndEdge[]
      return {
        nodes: state.nodes.map((n) => ({ ...n, selected: false })),
        selectedLoreBoxId: null,
        selectedLoreTetherId: null,
        edges: newEdges.map((e) => {
          const isJustReconnected = e.id === oldEdge.id
          if (!isJustReconnected) return { ...e, selected: false }
          const nextData: DndEdgeData = { ...(e.data || {}) }
          if (sourceLore) nextData.sourceLoreSection = sourceLore.section
          else delete nextData.sourceLoreSection
          if (targetLore) nextData.targetLoreSection = targetLore.section
          else delete nextData.targetLoreSection
          return { ...e, selected: true, data: nextData }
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
        edges: state.edges.map((e) => ({ ...e, selected: false })),
        selectedLoreBoxId: null,
        selectedLoreTetherId: null
      }
    })
  },
  addConnectedNode: (node, conn) => {
    if (get().activeSnapshotId !== null) return
    const originLore = parseLoreNodeId(conn.source)
    const canonicalOriginId = originLore ? originLore.parentId : conn.source
    get().pushHistory(true)
    set((state) => {
      const isPlayerEdition = state.campaignEdition === 'player'
      const hideSecrets = state.isPlayerView || isPlayerEdition
      const taggedNode: DndNode = isPlayerEdition
        ? { ...node, data: { ...node.data, isPlayerCreated: true, isHidden: false } }
        : node
      const originPt = resolveOriginHandleWorldPoint(
        conn.source,
        conn.sourceHandle,
        state.nodes,
        state.edges,
        { hideSecrets }
      )
      const autoHandle = pickClosestPerimeterHandle(taggedNode, originPt, state.edges)
      const edgeId = `edge-${crypto.randomUUID()}`
      const touchesDmLore = originLore?.section === 'dm'
      const edgeBaseData: DndEdgeData = {
        color: touchesDmLore ? '#8b5cf6' : '#94a3b8',
        lineStyle: isPlayerEdition || touchesDmLore ? 'dashed' : 'solid',
        thickness: 2,
        direction: 'forward',
        ...(touchesDmLore ? { isHidden: true, preset: 'Secret' } : {}),
        ...(originLore
          ? conn.isFromTargetHandle
            ? { targetLoreSection: originLore.section }
            : { sourceLoreSection: originLore.section }
          : {}),
        ...(isPlayerEdition ? { label: 'Theory' } : {}),
        ...(conn.edgeOverrides || {}),
        ...(isPlayerEdition ? { isPlayerCreated: true, isHidden: false } : {})
      }
      const newEdge: DndEdge = conn.isFromTargetHandle
        ? {
            id: edgeId,
            type: 'dndEdge',
            source: taggedNode.id,
            target: canonicalOriginId,
            sourceHandle: autoHandle,
            targetHandle: conn.sourceHandle ?? null,
            selected: false,
            data: edgeBaseData
          }
        : {
            id: edgeId,
            type: 'dndEdge',
            source: canonicalOriginId,
            target: taggedNode.id,
            sourceHandle: conn.sourceHandle ?? null,
            targetHandle: autoHandle,
            selected: false,
            data: edgeBaseData
          }
      return {
        nodes: [...state.nodes.map((n) => ({ ...n, selected: false })), { ...taggedNode, selected: true }],
        edges: [...state.edges.map((e) => ({ ...e, selected: false })), newEdge],
        selectedLoreBoxId: null,
        selectedLoreTetherId: null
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
    set((state) => {
      const hasSubMaps = Object.keys(state.subMaps).length > 0
      const canonicalUpdates: Array<{ canonicalId: string; patch: Partial<EntityNodeData> }> = []
      const nextNodes = state.nodes.map((n) => {
        if (!idSet.has(n.id)) return n
        const updated = updater(n)
        if (hasSubMaps && updated.data !== n.data) {
          const diffData: Partial<EntityNodeData> = {}
          const allKeys = new Set<string>([
            ...Object.keys(n.data || {}),
            ...Object.keys(updated.data || {})
          ])
          for (const key of allKeys) {
            if ((n.data as any)?.[key] !== (updated.data as any)?.[key]) {
              ;(diffData as any)[key] = (updated.data as any)?.[key]
            }
          }
          const canonicalPatch = extractCanonicalPatch(diffData, {
            sourceIsGroup: isGroupNode(updated)
          })
          if (canonicalPatch) {
            canonicalUpdates.push({
              canonicalId: updated.data?.linkedEntityId || updated.id,
              patch: canonicalPatch
            })
          }
        }
        return updated
      })

      if (hasSubMaps && canonicalUpdates.length > 0) {
        let graphs = materializeCampaignGraphs({ ...state, nodes: nextNodes })
        for (const item of canonicalUpdates) {
          graphs = propagateCanonicalUpdate(graphs, item.canonicalId, item.patch)
        }
        return hydrateBufferFromGraphs(graphs, state.activeMapStack)
      }
      return { nodes: nextNodes }
    })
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
    const groupNode = state.nodes.find((n) => n.id === groupId)
    const members = state.nodes.filter((n) => n.data?.groupId === groupId)
    const hideSecrets = state.campaignEdition === 'player' || state.isPlayerView
    const bounds = computeGroupBoundsForMembers(members, {
      headerPosition: groupNode?.data?.groupHeaderPosition || 'top',
      hasSubBadges: hasGroupSubBadges(groupNode?.data, hideSecrets)
    })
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

    const isBottomHeader = groupNode.data?.groupHeaderPosition === 'bottom'
    const hideSecrets = state.campaignEdition === 'player' || state.isPlayerView
    const groupHasSubBadges = hasGroupSubBadges(groupNode.data, hideSecrets)
    const anchorX = Math.round((groupNode.position.x + 32) / 16) * 16
    const anchorY =
      Math.round(
        (groupNode.position.y + (isBottomHeader ? 32 : groupHasSubBadges ? 72 : 56)) / 16
      ) * 16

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
    const bounds = computeGroupBoundsForMembers(updatedMembers, {
      headerPosition: isBottomHeader ? 'bottom' : 'top',
      hasSubBadges: groupHasSubBadges
    })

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
    set((state) => ({
      edges: pruneCascadeEdges(state.edges, new Set([id]))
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
        const prevSourceLore = e.data?.sourceLoreSection
        const prevTargetLore = e.data?.targetLoreSection
        const nextData: DndEdgeData = {
          ...e.data,
          waypoints: reversedWaypoints
        }
        if (prevTargetAnchor) nextData.sourceAnchor = { ...prevTargetAnchor }
        else delete nextData.sourceAnchor
        if (prevSourceAnchor) nextData.targetAnchor = { ...prevSourceAnchor }
        else delete nextData.targetAnchor
        if (prevTargetLore) nextData.sourceLoreSection = prevTargetLore
        else delete nextData.sourceLoreSection
        if (prevSourceLore) nextData.targetLoreSection = prevSourceLore
        else delete nextData.targetLoreSection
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
    const labelPlacement = sanitizeCustomPortLabelPlacement(anchor?.labelPlacement)

    const newPort: CustomPerimeterPort = {
      id: `cp-${crypto.randomUUID().slice(0, 8)}`,
      side,
      offset,
      ...(anchor?.label?.trim() ? { label: anchor.label.trim() } : {}),
      ...(shape !== 'diamond' ? { shape } : {}),
      ...(color ? { color } : {}),
      ...(size !== 'md' ? { size } : {}),
      ...(visibility !== 'dm' ? { visibility } : {}),
      ...(showLabel ? { showLabel: true } : {}),
      ...(labelPlacement ? { labelPlacement } : {})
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
        const nextLabelPlacement = Object.prototype.hasOwnProperty.call(patch, 'labelPlacement')
          ? sanitizeCustomPortLabelPlacement(patch.labelPlacement)
          : sanitizeCustomPortLabelPlacement(basePort.labelPlacement)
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
          ...(nextLabelPlacement ? { labelPlacement: nextLabelPlacement } : {}),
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
        let nextLoreCallouts = n.data?.loreCallouts
        if (nextLoreCallouts) {
          let lcChanged = false
          const updatedLc = { ...nextLoreCallouts }
          for (const key of ALL_LORE_SECTIONS) {
            const cfg = updatedLc[key]
            if (cfg && cfg.tetherParentPortId === portId) {
              lcChanged = true
              const nextEntry: LoreCalloutConfig = {
                ...cfg,
                tetherParentAnchor: { ...fallbackAnchor }
              }
              delete nextEntry.tetherParentPortId
              updatedLc[key] = nextEntry
            }
          }
          if (lcChanged) nextLoreCallouts = updatedLc
        }
        return {
          ...n,
          data: {
            ...n.data,
            customPorts: sanitizeCustomPorts(nextRaw, nIsGroup, false),
            ...(nextLoreCallouts !== n.data?.loreCallouts
              ? { loreCallouts: nextLoreCallouts }
              : {})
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
    const targetLabelPlacement = sanitizeCustomPortLabelPlacement(sourcePort.labelPlacement)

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
            showLabel: targetShowLabel,
            labelPlacement: targetLabelPlacement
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
    const labelPlacement = sanitizeCustomPortLabelPlacement(anchor?.labelPlacement)

    const newPort: CustomPerimeterPort = {
      id: `cp-${crypto.randomUUID().slice(0, 8)}`,
      side,
      offset,
      ...(anchor?.label?.trim() ? { label: anchor.label.trim() } : {}),
      ...(shape !== 'diamond' ? { shape } : {}),
      ...(color ? { color } : {}),
      ...(size !== 'sm' ? { size } : {}),
      ...(visibility !== 'dm' ? { visibility } : {}),
      ...(showLabel ? { showLabel: true } : {}),
      ...(labelPlacement ? { labelPlacement } : {})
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
        const nextLabelPlacement = Object.prototype.hasOwnProperty.call(patch, 'labelPlacement')
          ? sanitizeCustomPortLabelPlacement(patch.labelPlacement)
          : sanitizeCustomPortLabelPlacement(basePort.labelPlacement)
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
          ...(nextLabelPlacement ? { labelPlacement: nextLabelPlacement } : {}),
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
          if (nextData.loreCallouts) {
            const updatedLc = { ...nextData.loreCallouts }
            let lcChanged = false
            for (const key of LORE_EDGE_SECTIONS) {
              const cfg = updatedLc[key]
              if (cfg && cfg.tetherParentPortId === portId) {
                lcChanged = true
                const nextEntry: LoreCalloutConfig = {
                  ...cfg,
                  tetherParentAnchor: { ...fallbackAnchor }
                }
                delete nextEntry.tetherParentPortId
                updatedLc[key] = nextEntry
              }
            }
            if (lcChanged) nextData.loreCallouts = updatedLc
          }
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
    const targetLabelPlacement = sanitizeCustomPortLabelPlacement(sourcePort.labelPlacement)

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
            showLabel: targetShowLabel,
            labelPlacement: targetLabelPlacement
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
            const isProxyHost = e.source.startsWith('proxy-') && !e.data?.sourceLoreSection
            const isLoreHost = Boolean(e.data?.sourceLoreSection)
            const prevAnchor = e.data?.sourceAnchor
            delete nextData.sourceAnchor
            const curH = e.sourceHandle
            if (isProxyHost) {
              return { ...e, sourceHandle: 'source', data: nextData }
            }
            const isCustomPort = isCustomPortHandleId(curH, isLoreHost ? 'lore' : 'node')
            const portSide = isCustomPort
              ? isLoreHost
                ? (e.source.startsWith('proxy-')
                    ? prev.edges
                        .find((ed) => ed.id === e.source.slice(6))
                        ?.data?.loreCallouts?.[e.data!.sourceLoreSection!]?.customPorts
                    : prev.nodes
                        .find((n) => n.id === e.source)
                        ?.data?.loreCallouts?.[e.data!.sourceLoreSection!]?.customPorts
                  )?.find((p) => p.id === curH)?.side
                : prev.nodes
                    .find((n) => n.id === e.source)
                    ?.data?.customPorts?.find((p) => p.id === curH)?.side
              : undefined
            const nextH = isCustomPort
              ? STANDARD_SIDE_HANDLE_ID[portSide || prevAnchor?.side || 'right']
              : curH
            return { ...e, sourceHandle: nextH ?? null, data: nextData }
          } else {
            const isProxyHost = e.target.startsWith('proxy-') && !e.data?.targetLoreSection
            const isLoreHost = Boolean(e.data?.targetLoreSection)
            const prevAnchor = e.data?.targetAnchor
            delete nextData.targetAnchor
            const curH = e.targetHandle
            if (isProxyHost) {
              return { ...e, targetHandle: 'target', data: nextData }
            }
            const isCustomPort = isCustomPortHandleId(curH, isLoreHost ? 'lore' : 'node')
            const portSide = isCustomPort
              ? isLoreHost
                ? (e.target.startsWith('proxy-')
                    ? prev.edges
                        .find((ed) => ed.id === e.target.slice(6))
                        ?.data?.loreCallouts?.[e.data!.targetLoreSection!]?.customPorts
                    : prev.nodes
                        .find((n) => n.id === e.target)
                        ?.data?.loreCallouts?.[e.data!.targetLoreSection!]?.customPorts
                  )?.find((p) => p.id === curH)?.side
                : prev.nodes
                    .find((n) => n.id === e.target)
                    ?.data?.customPorts?.find((p) => p.id === curH)?.side
              : undefined
            const nextH = isCustomPort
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

    const loreTarget = parseLoreNodeId(nextNodeId)
    const canonicalNextId = loreTarget ? loreTarget.parentId : nextNodeId
    const nextSource = which === 'source' ? canonicalNextId : edge.source
    const nextTarget = which === 'target' ? canonicalNextId : edge.target
    if (nextSource === nextTarget) return
    if (canonicalNextId.startsWith('proxy-')) {
      const blocked = collectDescendantProxyEdgeIds(edgeId, state.edges)
      if (blocked.has(canonicalNextId.slice(6))) return
    }

    const sanitizedAnchor: PerimeterAnchor = {
      side: sanitizePerimeterSide(placement.anchor.side, which === 'source' ? 'right' : 'left'),
      offset: clampPerimeterOffset(placement.anchor.offset)
    }
    const handleId =
      placement.customPortId ||
      (canonicalNextId.startsWith('proxy-') && !loreTarget
        ? which === 'source'
          ? 'source'
          : 'target'
        : STANDARD_SIDE_HANDLE_ID[sanitizedAnchor.side])

    if (recordHistory) get().pushHistory(true)
    set((prev) => ({
      nodes: prev.nodes.map((n) => ({ ...n, selected: false })),
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return { ...e, selected: false }
        const nextData: DndEdgeData = { ...e.data }
        if (which === 'source') {
          if (loreTarget) {
            nextData.sourceLoreSection = loreTarget.section
            if (placement.customPortId) delete nextData.sourceAnchor
            else nextData.sourceAnchor = sanitizedAnchor
          } else {
            delete nextData.sourceLoreSection
            if (placement.customPortId) delete nextData.sourceAnchor
            else nextData.sourceAnchor = sanitizedAnchor
          }
          return {
            ...e,
            source: canonicalNextId,
            sourceHandle: handleId,
            selected: true,
            data: nextData
          }
        } else {
          if (loreTarget) {
            nextData.targetLoreSection = loreTarget.section
            if (placement.customPortId) delete nextData.targetAnchor
            else nextData.targetAnchor = sanitizedAnchor
          } else {
            delete nextData.targetLoreSection
            if (placement.customPortId) delete nextData.targetAnchor
            else nextData.targetAnchor = sanitizedAnchor
          }
          return {
            ...e,
            target: canonicalNextId,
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

    const srcHostKind: 'node' | 'proxy' | 'lore' = edge.data?.sourceLoreSection
      ? 'lore'
      : edge.source.startsWith('proxy-')
        ? 'proxy'
        : 'node'
    const tgtHostKind: 'node' | 'proxy' | 'lore' = edge.data?.targetLoreSection
      ? 'lore'
      : edge.target.startsWith('proxy-')
        ? 'proxy'
        : 'node'
    const hasSourceCustom =
      Boolean(edge.data?.sourceAnchor) ||
      Boolean(edge.data?.sourceLoreSection) ||
      isCustomPortHandleId(edge.sourceHandle, srcHostKind)
    const hasTargetCustom =
      Boolean(edge.data?.targetAnchor) ||
      Boolean(edge.data?.targetLoreSection) ||
      isCustomPortHandleId(edge.targetHandle, tgtHostKind)
    if (!hasSourceCustom && !hasTargetCustom) return

    get().pushHistory(true)
    set((prev) => ({
      edges: prev.edges.map((e) => {
        if (e.id !== edgeId) return e
        const nextData: DndEdgeData = { ...e.data }
        const prevSA = nextData.sourceAnchor
        const prevTA = nextData.targetAnchor
        const prevSLore = nextData.sourceLoreSection
        const prevTLore = nextData.targetLoreSection
        delete nextData.sourceAnchor
        delete nextData.targetAnchor
        delete nextData.sourceLoreSection
        delete nextData.targetLoreSection
        const srcIsCustom = isCustomPortHandleId(
          e.sourceHandle,
          prevSLore ? 'lore' : e.source.startsWith('proxy-') ? 'proxy' : 'node'
        )
        const tgtIsCustom = isCustomPortHandleId(
          e.targetHandle,
          prevTLore ? 'lore' : e.target.startsWith('proxy-') ? 'proxy' : 'node'
        )
        const sourcePortSide = srcIsCustom
          ? e.source.startsWith('proxy-')
            ? prev.edges
                .find((ed) => ed.id === e.source.slice(6))
                ?.data?.labelPorts?.find((p) => p.id === e.sourceHandle)?.side
            : prev.nodes
                .find((n) => n.id === e.source)
                ?.data?.customPorts?.find((p) => p.id === e.sourceHandle)?.side
          : undefined
        const targetPortSide = tgtIsCustom
          ? e.target.startsWith('proxy-')
            ? prev.edges
                .find((ed) => ed.id === e.target.slice(6))
                ?.data?.labelPorts?.find((p) => p.id === e.targetHandle)?.side
            : prev.nodes
                .find((n) => n.id === e.target)
                ?.data?.customPorts?.find((p) => p.id === e.targetHandle)?.side
          : undefined
        const nextSH = srcIsCustom
          ? e.source.startsWith('proxy-')
            ? 'source'
            : STANDARD_SIDE_HANDLE_ID[sourcePortSide || prevSA?.side || 'right']
          : e.sourceHandle
        const nextTH = tgtIsCustom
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
        edges: internalEdges.map(cleanEdgeForPersistence),
        isCut: false
      }
    })
  },
  cutSelection: (overrideNodeId?: string) => {
    const { nodes, edges, activeSnapshotId, campaignEdition } = get()
    if (activeSnapshotId !== null) return
    const isPlayerEdition = campaignEdition === 'player'
    const baseCandidates = overrideNodeId
      ? nodes.filter((n) => n.id === overrideNodeId)
      : nodes.filter((n) => n.selected)
    const baseSelected = isPlayerEdition
      ? baseCandidates.filter((n) => Boolean(n.data?.isPlayerCreated))
      : baseCandidates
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
              (n.data?.groupId !== undefined &&
                selectedGroupIds.has(n.data.groupId) &&
                (!isPlayerEdition || Boolean(n.data?.isPlayerCreated)))
          )
        : baseSelected

    const selectedIds = new Set(expandedNodes.map((n) => n.id))
    const internalEdges = edges.filter(
      (e) => selectedIds.has(e.source) && selectedIds.has(e.target)
    )
    set({
      clipboard: {
        nodes: expandedNodes.map(cleanNodeForPersistence),
        edges: internalEdges.map(cleanEdgeForPersistence),
        isCut: true
      }
    })
    get().batchDeleteNodes(
      expandedNodes.map((n) => n.id),
      { deleteAcrossAllMaps: false }
    )
  },
  pasteClipboard: (targetPosition?: { x: number; y: number }) => {
    const { clipboard, activeSnapshotId } = get()
    if (!clipboard || clipboard.nodes.length === 0 || activeSnapshotId !== null) return

    get().pushHistory(true)
    const omitCopySuffix = Boolean(clipboard.isCut)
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
      const { subMapId: _stripSubMapId, subMapIds: _stripSubMapIds, ...safeData } = n.data
      return {
        ...n,
        id: newId,
        position: { x: n.position.x + dx, y: n.position.y + dy },
        selected: true,
        data: {
          ...safeData,
          groupId: remappedGroupId,
          ...(remappedPorts ? { customPorts: remappedPorts } : {}),
          label:
            clipboard.nodes.length === 1 && !omitCopySuffix ? `${n.data.label} (Copy)` : n.data.label,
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
      edges: [...state.edges.map((e) => ({ ...e, selected: false })), ...newEdges],
      ...(omitCopySuffix && state.clipboard
        ? { clipboard: { ...state.clipboard, isCut: false } }
        : {})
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
  visibleMetaVerbs: {},
  soloMetaVerb: null,
  toggleMetaVerbVisibility: (verb: string) => {
    set((state) => ({
      soloMetaVerb: null,
      visibleMetaVerbs: {
        ...state.visibleMetaVerbs,
        [verb]: state.visibleMetaVerbs[verb] === false ? true : false
      }
    }))
  },
  soloMetaVerbFilter: (verb: string | null) => {
    set((state) => ({
      soloMetaVerb: verb === null ? null : state.soloMetaVerb === verb ? null : verb
    }))
  },
  setAllMetaVerbsVisibility: (visible: boolean) => {
    if (visible) {
      set({ visibleMetaVerbs: {}, soloMetaVerb: null })
      return
    }
    set((state) => {
      const next: Record<string, boolean> = {}
      for (const e of state.edges) {
        if (e.data?.metaVerb) next[e.data.metaVerb] = false
      }
      for (const cmv of state.customMetaVerbs) {
        next[cmv.verb] = false
      }
      return { visibleMetaVerbs: next, soloMetaVerb: null }
    })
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
    const didRename = oldLabel !== trimmedNext
    if (didRename) {
      const cur = get()
      const graphs = materializeCampaignGraphs(cur)
      const anyMatch =
        graphs.rootNodes.some((n) => n.data.entityType === oldLabel) ||
        Object.values(graphs.subMaps).some((sm) =>
          (sm.nodes || []).some((n) => n.data.entityType === oldLabel)
        )
      if (anyMatch) get().pushHistory(true)
    }
    set((state) => {
      const nextCustom = state.customEntityTypes.map((t) =>
        t.label === oldLabel ? nextType : t
      )
      const nextVisible = { ...state.visibleTypes }
      const wasVisible = nextVisible[oldLabel] !== false
      if (didRename) {
        delete nextVisible[oldLabel]
      }
      nextVisible[trimmedNext] = wasVisible
      if (!didRename) {
        return { customEntityTypes: nextCustom, visibleTypes: nextVisible }
      }
      const renameNodes = (list: DndNode[]): DndNode[] =>
        list.map((n) =>
          n.data.entityType === oldLabel
            ? { ...n, data: { ...n.data, entityType: trimmedNext } }
            : n
        )
      const graphs = materializeCampaignGraphs(state)
      const nextSubMaps: Record<string, SubMapDocument> = {}
      for (const [smId, sm] of Object.entries(graphs.subMaps)) {
        nextSubMaps[smId] = { ...sm, nodes: renameNodes(sm.nodes || []) }
      }
      const nextGraphs: MaterializedCampaignGraphs = {
        rootNodes: renameNodes(graphs.rootNodes),
        rootEdges: graphs.rootEdges,
        subMaps: nextSubMaps
      }
      return {
        customEntityTypes: nextCustom,
        visibleTypes: nextVisible,
        ...hydrateBufferFromGraphs(nextGraphs, state.activeMapStack)
      }
    })
  },
  removeCustomEntityType: (label: string) => {
    set((state) => ({
      customEntityTypes: state.customEntityTypes.filter((t) => t.label !== label)
    }))
  },
  customMetaVerbs: [],
  addCustomMetaVerb: (input) => {
    const label = (input.label || '').trim().slice(0, 28)
    if (!label) return null
    const state = get()
    const baseSlug = slugifyMetaVerb(input.verb?.trim() || label)
    const taken = new Set<string>([
      ...BUILT_IN_VERB_SET,
      ...state.customMetaVerbs.map((v) => v.verb)
    ])
    let slug = baseSlug
    let idx = 2
    while (taken.has(slug)) {
      slug = `${baseSlug.slice(0, 28)}-${idx++}`
    }
    const [sanitized] = sanitizeCustomMetaLinkVerbs([
      {
        verb: slug,
        label,
        description: input.description,
        color: input.color,
        lineStyle: input.lineStyle,
        markerVariant: input.markerVariant,
        shortSymbol: input.shortSymbol
      }
    ])
    if (!sanitized) return null
    set((prev) => ({
      customMetaVerbs: [...prev.customMetaVerbs, sanitized]
    }))
    return sanitized
  },
  updateCustomMetaVerb: (verbId, updates) => {
    set((prev) => {
      const idx = prev.customMetaVerbs.findIndex((v) => v.verb === verbId)
      if (idx === -1) return prev
      const existing = prev.customMetaVerbs[idx]
      const [sanitized] = sanitizeCustomMetaLinkVerbs([
        {
          verb: existing.verb,
          label: updates.label !== undefined ? updates.label : existing.label,
          description:
            updates.description !== undefined ? updates.description : existing.description,
          color: updates.color !== undefined ? updates.color : existing.color,
          lineStyle: updates.lineStyle !== undefined ? updates.lineStyle : existing.lineStyle,
          markerVariant:
            updates.markerVariant !== undefined ? updates.markerVariant : existing.markerVariant,
          shortSymbol:
            updates.shortSymbol !== undefined ? updates.shortSymbol : existing.shortSymbol
        }
      ])
      if (!sanitized) return prev
      const next = [...prev.customMetaVerbs]
      next[idx] = sanitized
      return { customMetaVerbs: next }
    })
  },
  removeCustomMetaVerb: (verbId) => {
    const state = get()
    const clearVerbOnEdges = (edgeList: DndEdge[]): { next: DndEdge[]; changed: boolean } => {
      let changed = false
      const next = edgeList.map((e) => {
        if (e.data?.metaVerb === verbId) {
          changed = true
          const { metaVerb: _mv, ...restData } = e.data
          return { ...e, data: restData }
        }
        return e
      })
      return { next, changed }
    }
    const curCheck = clearVerbOnEdges(state.edges)
    const rootCheck = clearVerbOnEdges(state.rootEdges)
    let anySubChanged = false
    const nextSubMaps: Record<string, SubMapDocument> = {}
    for (const [sid, sm] of Object.entries(state.subMaps)) {
      const subCheck = clearVerbOnEdges(sm.edges || [])
      if (subCheck.changed) {
        anySubChanged = true
        nextSubMaps[sid] = { ...sm, edges: subCheck.next }
      } else {
        nextSubMaps[sid] = sm
      }
    }
    if (curCheck.changed || rootCheck.changed || anySubChanged) {
      get().pushHistory(true)
    }
    set((prev) => ({
      customMetaVerbs: prev.customMetaVerbs.filter((v) => v.verb !== verbId),
      ...(curCheck.changed ? { edges: curCheck.next } : {}),
      ...(rootCheck.changed ? { rootEdges: rootCheck.next } : {}),
      ...(anySubChanged ? { subMaps: nextSubMaps } : {})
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
    // Unified Campaign Timeline: flush live edits into rootNodes/rootEdges/subMaps while KEEPING activeMapStack intact!
    if (id !== null && state.activeMapStack.length > 0) {
      const graphs = materializeCampaignGraphs(state)
      set({
        rootNodes: graphs.rootNodes,
        rootEdges: graphs.rootEdges,
        subMaps: graphs.subMaps,
        activeSnapshotId: id,
        selectedLoreBoxId: null,
        selectedLoreTetherId: null,
        diffTargetSnapshotId: state.diffTargetSnapshotId === id ? 'live' : state.diffTargetSnapshotId
      })
      return
    }
    set((prev) => ({
      activeSnapshotId: id,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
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
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      rootNodes: [],
      rootEdges: [],
      subMaps: {},
      activeMapStack: [],
      portalReturnStack: [],
      spoilerWatchlist: [],
      customEntityTypes: [],
      customMetaVerbs: [],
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
      visibleEdgeTypes: {},
      visibleMetaVerbs: {},
      soloMetaVerb: null
    })
  },
  loadStarterDemo: (demoId: 'hobbit' | 'dune' | 'lotr' = 'hobbit') => {
    lastHistoryPushAt = 0
    if (demoId === 'dune' || demoId === 'lotr') {
      const bundle = demoId === 'lotr' ? LOTR_SHOWCASE_BUNDLE : DUNE_SHOWCASE_BUNDLE
      const customVis = bundle.customEntityTypes.reduce(
        (acc, t) => ({ ...acc, [t.label]: true }),
        {} as Record<string, boolean>
      )
      const hydratedSubMaps = hydrateAllSubMapsWithCanonical({
        rootNodes: bundle.nodes,
        rootEdges: bundle.edges,
        subMaps: bundle.subMaps
      })
      set({
        past: [],
        future: [],
        campaignEdition: 'dm',
        isPlayerView: false,
        campaignTitle: bundle.campaignTitle,
        canvasTheme: bundle.canvasTheme,
        rootCanvasTheme: bundle.canvasTheme,
        nodes: bundle.nodes,
        edges: bundle.edges,
        rootNodes: bundle.nodes,
        rootEdges: bundle.edges,
        subMaps: hydratedSubMaps,
        activeMapStack: [],
        portalReturnStack: [],
        spoilerWatchlist: bundle.spoilerWatchlist || [],
        connectionPresets: bundle.connectionPresets,
        customEntityTypes: bundle.customEntityTypes,
        customMetaVerbs: bundle.customMetaVerbs || [],
        cameraBookmarks: bundle.cameraBookmarks,
        snapshots: bundle.snapshots,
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
          ...customVis
        },
        visibleEdgeTypes: {},
        visibleMetaVerbs: {},
        soloMetaVerb: null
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
      portalReturnStack: [],
      spoilerWatchlist: [],
      connectionPresets: STARTER_CONNECTION_PRESETS,
      customEntityTypes: STARTER_CUSTOM_ENTITY_TYPES,
      customMetaVerbs: [],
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
      visibleEdgeTypes: {},
      visibleMetaVerbs: {},
      soloMetaVerb: null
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
        selectedLoreBoxId: null,
        selectedLoreTetherId: null,
        rootNodes: migrated.nodes,
        rootEdges: migrated.edges,
        subMaps: hydratedSubMaps,
        activeMapStack: [],
        portalReturnStack: [],
        spoilerWatchlist: migrated.spoilerWatchlist || [],
        connectionPresets: migrated.connectionPresets,
        customEntityTypes: migrated.customEntityTypes,
        customMetaVerbs: migrated.customMetaVerbs || [],
        cameraBookmarks: migrated.cameraBookmarks || [],
        snapshots: migrated.snapshots,
        activeSnapshotId: null,
        showSnapshotDiff: false,
        diffTargetSnapshotId: 'live',
        visibleTypes: { ...state.visibleTypes, ...customVisibility },
        visibleMetaVerbs: {},
        soloMetaVerb: null
      }
    })
  },
  importPartyNotes: (raw: any) => {
    const current = get()
    const graphs = materializeCampaignGraphs(current)
    const result = mergePartyNotesIntoCampaign(
      { nodes: graphs.rootNodes, edges: graphs.rootEdges, subMaps: graphs.subMaps },
      raw
    )
    const anyChanges =
      result.stats.updatedEntityNotes > 0 ||
      result.stats.updatedEdgeNotes > 0 ||
      result.stats.addedTheoryNodes > 0 ||
      result.stats.addedTheoryEdges > 0 ||
      result.stats.updatedSubMaps > 0

    if (anyChanges) {
      get().pushHistory(true)
      const nextGraphs: MaterializedCampaignGraphs = {
        ...graphs,
        rootNodes: result.nodes,
        rootEdges: result.edges,
        subMaps: result.subMaps || graphs.subMaps
      }
      set(hydrateBufferFromGraphs(nextGraphs, current.activeMapStack))
    }
    return result.stats
  },
  applyImportedGraph: (payload, mode) => {
    const customVisibility = payload.customEntityTypes.reduce(
      (acc, t) => ({ ...acc, [t.label]: true }),
      {} as Record<string, boolean>
    )
    if (mode === 'replace') {
      lastHistoryPushAt = 0
      set((state) => ({
        past: [],
        future: [],
        campaignEdition: 'dm',
        isPlayerView: false,
        campaignTitle: payload.campaignTitle?.trim() || 'Imported Campaign',
        nodes: payload.nodes,
        edges: payload.edges,
        rootNodes: payload.nodes,
        rootEdges: payload.edges,
        subMaps: {},
        activeMapStack: [],
        portalReturnStack: [],
        spoilerWatchlist: [],
        snapshots: [],
        cameraBookmarks: [],
        activeSnapshotId: null,
        selectedLoreBoxId: null,
        selectedLoreTetherId: null,
        customEntityTypes: payload.customEntityTypes,
        visibleTypes: { ...state.visibleTypes, ...customVisibility }
      }))
      return
    }

    get().pushHistory(true)
    set((state) => ({
      nodes: payload.nodes,
      edges: payload.edges,
      customEntityTypes: payload.customEntityTypes,
      selectedLoreBoxId: null,
      selectedLoreTetherId: null,
      visibleTypes: { ...state.visibleTypes, ...customVisibility }
    }))
  }
}))
