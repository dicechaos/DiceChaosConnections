import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { ConnectFromSpec, useStore } from '../store/useStore'
import {
  BuiltinPortId,
  CustomPortSize,
  CustomPortVisibility,
  DndEdgeData,
  DragSnapOption,
  EdgeDirection,
  LabelBuiltinPortId,
  LoreBoxBuiltinPortId,
  LoreSectionKey,
  LoreTetherLineStyle,
  MetaLinkVerb,
  PartyDisposition,
  PerimeterAnchor,
  PerimeterSide
} from '../types'
import { GROUP_TINT_PALETTE, resolveGroupTint } from './nodes/GroupNode'
import {
  PortShapePreviewGlyph,
  resolveEffectivePortLabelPlacement
} from './nodes/CustomPerimeterHandles'
import {
  CUSTOM_PORT_SWATCHES,
  ENTITY_BG_SWATCHES,
  isHexColorDark,
  normalizeHexColor,
  resolveDefaultNodePortAccent
} from '../utils/colorUtils'
import { getAllMetaLinkVerbs, getMetaLinkVerbSpec, isProxyMetaLink } from '../utils/metaLinkVerbs'
import {
  buildEdgeLoreCalloutBorderGeometry,
  buildEdgeProxyBorderGeometry,
  buildLoreCalloutBorderGeometry,
  buildNodeBorderGeometry,
  CUSTOM_PORT_SHAPES,
  CUSTOM_PORT_SHAPE_LABELS,
  CUSTOM_PORT_SIZES,
  CUSTOM_PORT_SIZE_LABELS,
  CUSTOM_PORT_VISIBILITIES,
  CUSTOM_PORT_VISIBILITY_LABELS,
  DRAG_SNAP_LABELS,
  DRAG_SNAP_OPTIONS,
  formatPerimeterAnchorDescription,
  getDefaultLabelPortStyleForId,
  getDefaultLoreBoxPortStyleForId,
  getDefaultPortStyleForId,
  getNodeStackBounds,
  hasModifiedBuiltinPorts,
  hasModifiedLabelBuiltinPorts,
  hasModifiedLoreBoxBuiltinPorts,
  isBuiltinPerimeterPortId,
  isBuiltinPortModified,
  isLabelBuiltinPortId,
  isLabelBuiltinPortModified,
  isLoreBoxBuiltinPortId,
  isLoreBoxBuiltinPortModified,
  isNodeEffectivelyLocked,
  PERIMETER_SIDES,
  PERIMETER_SIDE_LABELS,
  projectPointToNodePerimeter,
  resolveActiveEdgeLabelPorts,
  resolveActiveLoreBoxPorts,
  resolveActivePerimeterPorts,
  resolveEffectiveEdgePerimeterAnchor,
  resolveLoreTetherGeometry,
  resolvePerimeterAnchorPoint,
  resolvePortDisplayName,
  sanitizeCustomPortShape,
  sanitizeCustomPortSize,
  sanitizeCustomPortVisibility,
  tidySelectedNodesGrid
} from '../utils/graphPipeline'
import { getMeasuredEdgeLabelSize } from '../utils/edgeLabelMetrics'
import {
  getEdgeIdFromProxyParentId,
  getLoreSectionText,
  hasCustomLoreTetherRouting,
  isEdgeLoreCalloutVisible,
  isEdgeProxyParentId,
  isLoreCalloutVisible,
  LORE_SECTION_META,
  makeEdgeProxyParentId
} from '../utils/loreCalloutUtils'
import {
  Plus,
  CircleDot,
  Copy,
  ClipboardPaste,
  Files,
  EyeOff,
  Eye,
  ArrowLeftRight,
  ArrowRight,
  GitCommitHorizontal,
  RotateCcw,
  Trash2,
  Maximize2,
  Sparkles,
  HelpCircle,
  Network,
  FolderKanban,
  FolderMinus,
  Lock,
  Unlock,
  PaintBucket,
  LayoutGrid,
  MousePointerClick,
  Shrink,
  Check,
  BringToFront,
  SendToBack,
  ArrowUp,
  ArrowDown,
  Layers,
  Upload,
  Download,
  Unlink,
  ArrowUpRight,
  FolderPlus,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  Minus,
  Spline,
  Crosshair,
  RefreshCw,
  Package,
  MapPin,
  Link2,
  Unlink2,
  Compass,
  Globe,
  MessageCircleQuestion,
  MessageSquareText,
  VenetianMask,
  Scissors,
  Edit3,
  Quote,
  Ban,
  PanelTop,
  PanelBottom
} from 'lucide-react'
import { getVisibleAttachedSubMaps } from '../utils/subMapPipeline'

export type ContextMenuState =
  | {
      mode: 'node'
      screenX: number
      screenY: number
      flowX?: number
      flowY?: number
      nodeId: string
    }
  | {
      mode: 'selection'
      screenX: number
      screenY: number
      nodeIds: string[]
    }
  | {
      mode: 'group'
      screenX: number
      screenY: number
      flowX?: number
      flowY?: number
      groupId: string
    }
  | {
      mode: 'edge'
      screenX: number
      screenY: number
      flowX: number
      flowY: number
      edgeId: string
      labelAnchor?: PerimeterAnchor
    }
  | {
      mode: 'pane'
      screenX: number
      screenY: number
      flowX: number
      flowY: number
    }
  | {
      mode: 'connect-end'
      screenX: number
      screenY: number
      flowX: number
      flowY: number
      sourceNodeId: string
      sourceHandleId?: string | null
      isFromTargetHandle?: boolean
    }
  | {
      mode: 'custom-port'
      screenX: number
      screenY: number
      nodeId?: string
      edgeId?: string
      loreParentId?: string
      loreSection?: LoreSectionKey
      portId: string
      focusName?: boolean
    }
  | {
      mode: 'edge-anchor'
      screenX: number
      screenY: number
      edgeId: string
      waypointId: string
      waypointIndex: number
    }
  | {
      mode: 'edge-endpoint'
      screenX: number
      screenY: number
      edgeId: string
      which: 'source' | 'target'
    }
  | {
      mode: 'lore-callout'
      screenX: number
      screenY: number
      flowX?: number
      flowY?: number
      loreId: string
      parentId: string
      section: LoreSectionKey
    }
  | {
      mode: 'lore-tether'
      screenX: number
      screenY: number
      flowX: number
      flowY: number
      parentId: string
      section: LoreSectionKey
    }
  | {
      mode: 'lore-tether-endpoint'
      screenX: number
      screenY: number
      parentId: string
      section: LoreSectionKey
      which: 'parent' | 'box'
    }
  | {
      mode: 'lore-tether-anchor'
      screenX: number
      screenY: number
      parentId: string
      section: LoreSectionKey
      waypointId: string
      waypointIndex: number
    }

interface ContextMenuProps {
  menu: ContextMenuState | null
  onClose: () => void
  onRequestDeleteNode: (nodeId: string) => void
  onRequestDeleteEdge: (edgeId: string) => void
  onRequestDeleteGroupWithContents?: (groupId: string) => void
  onRequestBatchDeleteNodes?: (nodeIds: string[]) => void
  onSelectNode?: (nodeId: string) => void
  onSelectEdge?: (edgeId: string) => void
  onSpotlightNode?: (nodeId: string) => void
  onMysterySpotlightNode?: (nodeId: string) => void
  onSpotlightEdge?: (edgeId: string) => void
  onStartAttachMetaLink?: (targetEdgeId: string) => void
  onFocusDegrees?: (nodeId: string, degrees: number | '') => void
  activeFocusDegrees?: number | ''
  onFitView: () => void
  onRequestImportSubMap?: (ownerNodeId: string, targetSubMapId?: string) => void
  onRequestExportSubMap?: (ownerNodeId: string, subMapId?: string) => void
  onJumpCanonicalNode?: (canonicalNodeId: string) => void
  onRequestUngroup?: (groupId: string) => void
  onRequestPackGroupToSubMap?: (groupId: string) => void
  onRequestDuplicateSubMap?: (ownerNodeId: string, sourceSubMapId: string) => void
  onRequestAddPortalNode?: (pos: { x: number; y: number }, connectFrom?: ConnectFromSpec) => void
  onRequestAddPortalChip?: (target: { kind: 'node' | 'edge'; id: string }) => void
  onRequestEditPortalNode?: (nodeId: string) => void
}

const BUILTIN_TYPE_COLORS: Record<string, string> = {
  NPC: '#10b981',
  Location: '#d97706',
  Organization: '#e11d48',
  Item: '#7c3aed',
  Event: '#64748b',
  PC: '#3b82f6'
}

const QUICK_ENTITY_TYPES = [
  { type: 'NPC', label: 'NPC' },
  { type: 'Location', label: 'Location' },
  { type: 'Organization', label: 'Organization' },
  { type: 'Item', label: 'Item' },
  { type: 'Event', label: 'Event / Quest' },
  { type: 'PC', label: 'Player (PC)' }
]

const QUICK_CARD_BG_SWATCHES = ENTITY_BG_SWATCHES.filter((s) =>
  ['parchment', 'sage', 'frost', 'rose', 'slate', 'arcane'].includes(s.key)
)

export default function ContextMenu(props: ContextMenuProps) {
  if (!props.menu) return null
  return <ContextMenuContent {...props} menu={props.menu} />
}

function ContextMenuContent({
  menu,
  onClose,
  onRequestDeleteNode,
  onRequestDeleteEdge,
  onRequestDeleteGroupWithContents,
  onRequestBatchDeleteNodes,
  onSelectNode,
  onSelectEdge,
  onSpotlightNode,
  onMysterySpotlightNode,
  onSpotlightEdge,
  onStartAttachMetaLink,
  onFocusDegrees,
  activeFocusDegrees = '',
  onFitView,
  onRequestImportSubMap,
  onRequestExportSubMap,
  onJumpCanonicalNode,
  onRequestUngroup,
  onRequestPackGroupToSubMap,
  onRequestDuplicateSubMap,
  onRequestAddPortalNode,
  onRequestAddPortalChip,
  onRequestEditPortalNode
}: ContextMenuProps & { menu: ContextMenuState }) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const skipNextFocusRestoreRef = useRef(false)
  const suppressToggleCloseRef = useRef(false)
  const portNameInputRef = useRef<HTMLInputElement>(null)
  const portNameHistoryPushedRef = useRef(false)
  const pendingSelectNameRef = useRef(false)
  const expectedPortLabelRef = useRef('')
  const edgeLabelInputRef = useRef<HTMLInputElement>(null)
  const edgeLabelHistoryPushedRef = useRef(false)
  const [portLabelDraft, setPortLabelDraft] = useState('')
  const [edgeLabelDraft, setEdgeLabelDraft] = useState('')
  const [edgeSyncVerbStyle, setEdgeSyncVerbStyle] = useState(false)
  const [expandedNestedMaps, setExpandedNestedMaps] = useState(false)
  const [connectPresetLabel, setConnectPresetLabel] = useState<string | null>(null)
  const [connectMetaVerb, setConnectMetaVerb] = useState<MetaLinkVerb | null>(null)
  const [connectHidden, setConnectHidden] = useState(false)

  const {
    campaignEdition,
    campaignTitle,
    isPlayerView,
    activeSnapshotId,
    canvasTheme,
    isDarkMode,
    nodes,
    edges,
    subMaps,
    activeMapStack,
    setSelectedLoreBoxId,
    setSelectedLoreTetherId,
    toggleLoreCallout,
    updateLoreCalloutConfig,
    resetLoreCalloutPlacement,
    addLoreBoxPort,
    updateLoreBoxPort,
    removeLoreBoxPort,
    resetLoreBoxBuiltinPorts,
    applyLoreBoxPortStyleToAll,
    setLoreTetherEndpoint,
    addLoreTetherWaypoint,
    insertLoreTetherWaypointAdjacent,
    alignLoreTetherWaypoint,
    removeLoreTetherWaypoint,
    resetLoreTetherRouting,
    enterSubMap,
    createBlankSubMap,
    syncGroupMembersToSubMap,
    detachSubMap,
    createReturnPortal,
    unlinkNodeFromCanonical,
    promoteNodeToOvermap,
    clipboard,
    customEntityTypes,
    customMetaVerbs,
    connectionPresets,
    addNode,
    addConnectedNode,
    updateNodeData,
    batchUpdateNodes,
    setNodes,
    pushHistory,
    createGroupFromSelection,
    ungroupNodes,
    fitGroupToMembers,
    tidyGroupMembers,
    selectGroupMembers,
    toggleNodeLock,
    reorderNodes,
    resetEntitySize,
    matchSelectedEntitySizes,
    assignNodesToGroup,
    updateEdgeData,
    reverseEdgeDirection,
    addCustomPort,
    updateCustomPort,
    removeCustomPort,
    resetBuiltinPorts,
    applyPortStyleToAllNodePorts,
    addEdgeLabelPort,
    updateEdgeLabelPort,
    removeEdgeLabelPort,
    resetEdgeLabelBuiltinPorts,
    applyLabelPortStyleToAll,
    resetEdgeEndpointAnchors,
    updateEdgeEndpointAnchor,
    addWaypoint,
    insertWaypointAdjacent,
    alignWaypoint,
    removeWaypoint,
    clearWaypoints,
    copySelection,
    cutSelection,
    pasteClipboard,
    duplicateSelection,
    dragSnapEnabled,
    dragSnapSize,
    setDragSnapOption
  } = useStore(
    useShallow((s) => ({
      campaignEdition: s.campaignEdition,
      campaignTitle: s.campaignTitle,
      isPlayerView: s.isPlayerView,
      activeSnapshotId: s.activeSnapshotId,
      canvasTheme: s.canvasTheme,
      isDarkMode: s.isDarkMode,
      nodes: s.nodes,
      edges: s.edges,
      subMaps: s.subMaps,
      activeMapStack: s.activeMapStack,
      setSelectedLoreBoxId: s.setSelectedLoreBoxId,
      setSelectedLoreTetherId: s.setSelectedLoreTetherId,
      toggleLoreCallout: s.toggleLoreCallout,
      updateLoreCalloutConfig: s.updateLoreCalloutConfig,
      resetLoreCalloutPlacement: s.resetLoreCalloutPlacement,
      addLoreBoxPort: s.addLoreBoxPort,
      updateLoreBoxPort: s.updateLoreBoxPort,
      removeLoreBoxPort: s.removeLoreBoxPort,
      resetLoreBoxBuiltinPorts: s.resetLoreBoxBuiltinPorts,
      applyLoreBoxPortStyleToAll: s.applyLoreBoxPortStyleToAll,
      setLoreTetherEndpoint: s.setLoreTetherEndpoint,
      addLoreTetherWaypoint: s.addLoreTetherWaypoint,
      insertLoreTetherWaypointAdjacent: s.insertLoreTetherWaypointAdjacent,
      alignLoreTetherWaypoint: s.alignLoreTetherWaypoint,
      removeLoreTetherWaypoint: s.removeLoreTetherWaypoint,
      resetLoreTetherRouting: s.resetLoreTetherRouting,
      enterSubMap: s.enterSubMap,
      createBlankSubMap: s.createBlankSubMap,
      syncGroupMembersToSubMap: s.syncGroupMembersToSubMap,
      detachSubMap: s.detachSubMap,
      createReturnPortal: s.createReturnPortal,
      unlinkNodeFromCanonical: s.unlinkNodeFromCanonical,
      promoteNodeToOvermap: s.promoteNodeToOvermap,
      clipboard: s.clipboard,
      customEntityTypes: s.customEntityTypes,
      customMetaVerbs: s.customMetaVerbs,
      connectionPresets: s.connectionPresets,
      addNode: s.addNode,
      addConnectedNode: s.addConnectedNode,
      updateNodeData: s.updateNodeData,
      batchUpdateNodes: s.batchUpdateNodes,
      setNodes: s.setNodes,
      pushHistory: s.pushHistory,
      createGroupFromSelection: s.createGroupFromSelection,
      ungroupNodes: s.ungroupNodes,
      fitGroupToMembers: s.fitGroupToMembers,
      tidyGroupMembers: s.tidyGroupMembers,
      selectGroupMembers: s.selectGroupMembers,
      toggleNodeLock: s.toggleNodeLock,
      reorderNodes: s.reorderNodes,
      resetEntitySize: s.resetEntitySize,
      matchSelectedEntitySizes: s.matchSelectedEntitySizes,
      assignNodesToGroup: s.assignNodesToGroup,
      updateEdgeData: s.updateEdgeData,
      reverseEdgeDirection: s.reverseEdgeDirection,
      addCustomPort: s.addCustomPort,
      updateCustomPort: s.updateCustomPort,
      removeCustomPort: s.removeCustomPort,
      resetBuiltinPorts: s.resetBuiltinPorts,
      applyPortStyleToAllNodePorts: s.applyPortStyleToAllNodePorts,
      addEdgeLabelPort: s.addEdgeLabelPort,
      updateEdgeLabelPort: s.updateEdgeLabelPort,
      removeEdgeLabelPort: s.removeEdgeLabelPort,
      resetEdgeLabelBuiltinPorts: s.resetEdgeLabelBuiltinPorts,
      applyLabelPortStyleToAll: s.applyLabelPortStyleToAll,
      resetEdgeEndpointAnchors: s.resetEdgeEndpointAnchors,
      updateEdgeEndpointAnchor: s.updateEdgeEndpointAnchor,
      addWaypoint: s.addWaypoint,
      insertWaypointAdjacent: s.insertWaypointAdjacent,
      alignWaypoint: s.alignWaypoint,
      removeWaypoint: s.removeWaypoint,
      clearWaypoints: s.clearWaypoints,
      copySelection: s.copySelection,
      cutSelection: s.cutSelection,
      pasteClipboard: s.pasteClipboard,
      duplicateSelection: s.duplicateSelection,
      dragSnapEnabled: s.dragSnapEnabled,
      dragSnapSize: s.dragSnapSize,
      setDragSnapOption: s.setDragSnapOption
    }))
  )

  const activeEdgeMenuLabel =
    menu?.mode === 'edge' ? edges.find((e) => e.id === menu.edgeId)?.data?.label || '' : ''

  useEffect(() => {
    setExpandedNestedMaps(false)
    setConnectPresetLabel(null)
    setConnectMetaVerb(null)
    setConnectHidden(false)
    portNameHistoryPushedRef.current = false
    edgeLabelHistoryPushedRef.current = false
    if (menu?.mode === 'edge') {
      const ed = useStore.getState().edges.find((e) => e.id === menu.edgeId)
      setEdgeLabelDraft(ed?.data?.label || '')
      setEdgeSyncVerbStyle(ed ? isProxyMetaLink(ed) : false)
      pendingSelectNameRef.current = false
      return
    }
    if (menu?.mode !== 'custom-port') {
      pendingSelectNameRef.current = false
      return
    }
    const st = useStore.getState()
    let rawLabel = ''
    if (menu.loreParentId && menu.loreSection) {
      const cfg = isEdgeProxyParentId(menu.loreParentId)
        ? st.edges.find((ed) => ed.id === getEdgeIdFromProxyParentId(menu.loreParentId!))?.data
            ?.loreCallouts?.[menu.loreSection]
        : st.nodes.find((n) => n.id === menu.loreParentId)?.data?.loreCallouts?.[menu.loreSection]
      const p = resolveActiveLoreBoxPorts(cfg).find((item) => item.id === menu.portId)
      rawLabel = p?.label ?? ''
    } else if (menu.edgeId) {
      const edge = st.edges.find((ed) => ed.id === menu.edgeId)
      const p = edge
        ? resolveActiveEdgeLabelPorts(edge.data).find((item) => item.id === menu.portId)
        : undefined
      rawLabel = p?.label ?? ''
    } else if (menu.nodeId) {
      const node = st.nodes.find((n) => n.id === menu.nodeId)
      const isGrp = Boolean(node && (node.type === 'groupRegion' || node.data?.isGroup))
      const p = node
        ? resolveActivePerimeterPorts(node.data, isGrp).find((item) => item.id === menu.portId)
        : undefined
      rawLabel = p?.label ?? ''
    }
    pendingSelectNameRef.current = Boolean(menu.focusName)
    expectedPortLabelRef.current = rawLabel
    setPortLabelDraft(rawLabel)
  }, [menu])

  useEffect(() => {
    if (menu?.mode !== 'edge') return
    if (document.activeElement === edgeLabelInputRef.current) return
    setEdgeLabelDraft(activeEdgeMenuLabel)
  }, [menu?.mode, activeEdgeMenuLabel])

  useEffect(() => {
    if (menu?.mode !== 'custom-port' || !pendingSelectNameRef.current) return
    const input = portNameInputRef.current
    if (!input || input.disabled) {
      pendingSelectNameRef.current = false
      return
    }
    if (input.value !== expectedPortLabelRef.current) return
    pendingSelectNameRef.current = false
    requestAnimationFrame(() => {
      input.focus({ preventScroll: true })
      input.select()
    })
  }, [menu, portLabelDraft])

  // Restore prior focus when `ContextMenuContent` unmounts (menu closed)
  useEffect(() => {
    return () => {
      const popover = popoverRef.current
      if (popover && popover.matches(':popover-open')) {
        suppressToggleCloseRef.current = true
        popover.hidePopover()
        suppressToggleCloseRef.current = false
      }
      const restoreTarget = previousFocusRef.current
      previousFocusRef.current = null
      if (skipNextFocusRestoreRef.current) {
        skipNextFocusRestoreRef.current = false
        return
      }
      if (restoreTarget && document.contains(restoreTarget)) {
        requestAnimationFrame(() => {
          if (!document.contains(restoreTarget)) return
          try {
            ;(restoreTarget as any).focus({ preventScroll: true, focusVisible: false })
          } catch {
            restoreTarget.focus({ preventScroll: true })
          }
        })
      }
    }
  }, [])

  // Sync popover open/reposition with `menu` state against zero-size anchor
  useLayoutEffect(() => {
    const popover = popoverRef.current
    const anchor = anchorRef.current
    if (!popover || !anchor) return

    if (
      document.activeElement instanceof HTMLElement &&
      !popover.contains(document.activeElement)
    ) {
      previousFocusRef.current = document.activeElement
    }

    anchor.style.left = `${menu.screenX}px`
    anchor.style.top = `${menu.screenY}px`

    if (popover.matches(':popover-open')) {
      suppressToggleCloseRef.current = true
      popover.hidePopover()
      suppressToggleCloseRef.current = false
    }

    popover.style.removeProperty('position-area')
    popover.style.left = ''
    popover.style.top = ''

    try {
      ;(popover as any).showPopover({ source: anchor })
    } catch {
      popover.showPopover?.()
    }

    // Clamp to viewport whenever CSS Anchor Positioning is unsupported or overflows any edge
    const supportsAnchor = typeof CSS !== 'undefined' && CSS.supports('position-area: block-end')
    const rect = popover.getBoundingClientRect()
    const margin = 10
    const overflows =
      rect.bottom > window.innerHeight - margin ||
      rect.top < margin ||
      rect.right > window.innerWidth - margin ||
      rect.left < margin
    if (!supportsAnchor || overflows) {
      if (supportsAnchor) {
        popover.style.setProperty('position-area', 'none')
      }
      const w = rect.width || 256
      const h = rect.height || 300
      const flippedX =
        menu.screenX + w > window.innerWidth - margin && menu.screenX - w >= margin
          ? menu.screenX - w
          : menu.screenX
      const flippedY =
        menu.screenY + h > window.innerHeight - margin && menu.screenY - h >= margin
          ? menu.screenY - h
          : menu.screenY
      const clampedX = Math.min(
        Math.max(margin, flippedX),
        Math.max(margin, window.innerWidth - w - margin)
      )
      const clampedY = Math.min(
        Math.max(margin, flippedY),
        Math.max(margin, window.innerHeight - h - margin)
      )
      popover.style.left = `${clampedX}px`
      popover.style.top = `${clampedY}px`
    }

    if (
      menu.mode === 'custom-port' &&
      menu.focusName &&
      portNameInputRef.current &&
      !portNameInputRef.current.disabled
    ) {
      portNameInputRef.current.focus({ preventScroll: true })
      portNameInputRef.current.select()
    } else {
      const firstBtn = groupRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')
      firstBtn?.focus({ preventScroll: true })
    }
  }, [menu])

  // Sync native light-dismiss (`Escape` or outside click) back into React state
  useEffect(() => {
    const popover = popoverRef.current
    if (!popover) return
    const handleToggle = (event: Event) => {
      if (suppressToggleCloseRef.current) return
      const nextState = (event as ToggleEvent).newState
      if (nextState === 'closed') {
        onClose()
      }
    }
    popover.addEventListener('toggle', handleToggle)
    return () => popover.removeEventListener('toggle', handleToggle)
  }, [onClose])

  // Keyboard navigation & role fallback (`ArrowDown` / `ArrowUp` / `Home` / `End` + hover focus sync)
  useEffect(() => {
    const group = groupRef.current
    if (!group || !menu) return
    if ('focusGroup' in HTMLElement.prototype) return

    group.setAttribute('role', 'menu')
    group.querySelectorAll('button:not([role])').forEach((item) => {
      item.setAttribute('role', 'menuitem')
    })

    const getItems = () =>
      Array.from(group.querySelectorAll<HTMLButtonElement>('button')).filter(
        (item) =>
          item.closest('[focusgroup]') === group &&
          !item.disabled &&
          item.getAttribute('aria-disabled') !== 'true'
      )

    const isTextInputFocused = () => {
      const el = document.activeElement as HTMLElement | null
      if (!el) return false
      if (el.tagName === 'TEXTAREA') return true
      if (el.tagName === 'INPUT') {
        const type = (el as HTMLInputElement).type
        return type !== 'range' && type !== 'color' && type !== 'checkbox' && type !== 'radio'
      }
      return Boolean(el.isContentEditable)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopImmediatePropagation()
        onClose()
        return
      }
      if (isTextInputFocused()) return

      const items = getItems()
      if (items.length === 0) return
      const current = items.indexOf(document.activeElement as HTMLButtonElement)
      let next = current

      if (event.key === 'ArrowDown') {
        next = current < 0 ? 0 : (current + 1) % items.length
      } else if (event.key === 'ArrowUp') {
        next = current <= 0 ? items.length - 1 : current - 1
      } else if (event.key === 'Home') {
        next = 0
      } else if (event.key === 'End') {
        next = items.length - 1
      } else {
        return
      }

      event.preventDefault()
      event.stopImmediatePropagation()
      items[next].focus({ preventScroll: true })
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (isTextInputFocused() && group.contains(document.activeElement)) return
      const btn = (event.target as HTMLElement | null)?.closest('button')
      if (btn && group.contains(btn) && !btn.disabled && document.activeElement !== btn) {
        try {
          ;(btn as any).focus({ preventScroll: true, focusVisible: false })
        } catch {
          btn.focus({ preventScroll: true })
        }
      }
    }

    group.addEventListener('keydown', handleKeyDown, true)
    group.addEventListener('pointermove', handlePointerMove)
    return () => {
      group.removeEventListener('keydown', handleKeyDown, true)
      group.removeEventListener('pointermove', handlePointerMove)
    }
  }, [menu, onClose])

  const itemClass =
    'w-full px-3 py-1.5 text-left text-xs font-medium flex items-center justify-between gap-3 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70 focus-visible:bg-slate-100 dark:focus-visible:bg-slate-700/70 outline-none transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed'

  const closeWithoutFocusRestore = () => {
    skipNextFocusRestoreRef.current = true
    onClose()
  }

  const renderStackingMenuItems = (
    targetIds: string[],
    scope: 'entity' | 'selection' | 'group'
  ) => {
    const { canBringFront, canSendBack } = getNodeStackBounds(nodes, targetIds)
    const nounPrefix =
      scope === 'group' ? 'Group ' : scope === 'selection' ? 'Selected ' : ''
    const groupHint =
      scope === 'group'
        ? ' (reorders overlapping group frames while keeping lines & entities on top)'
        : ''
    const layerBtnCls =
      'px-1 py-1 min-h-6 rounded border text-[9.5px] font-semibold inline-flex items-center justify-center gap-0.5 bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-blue-500 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap'

    return (
      <div className="px-3 py-1 flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
          Layer
        </span>
        <div className="grid grid-cols-4 gap-1 flex-1 min-w-0">
          <button
            type="button"
            disabled={!canBringFront}
            title={`Bring ${nounPrefix}to Front (Ctrl+])${groupHint}`}
            aria-label={`Bring ${nounPrefix}to Front`}
            onClick={() => {
              reorderNodes(targetIds, 'front')
              onClose()
            }}
            className={layerBtnCls}
          >
            <BringToFront size={10} className="text-blue-500 shrink-0" aria-hidden="true" />
            <span>Front</span>
          </button>
          <button
            type="button"
            disabled={!canBringFront}
            title={`Bring ${nounPrefix}Forward (])${groupHint}`}
            aria-label={`Bring ${nounPrefix}Forward`}
            onClick={() => {
              reorderNodes(targetIds, 'forward')
              onClose()
            }}
            className={layerBtnCls}
          >
            <ArrowUp size={10} className="shrink-0" aria-hidden="true" />
            <span>Fwd</span>
          </button>
          <button
            type="button"
            disabled={!canSendBack}
            title={`Send ${nounPrefix}Backward ([)${groupHint}`}
            aria-label={`Send ${nounPrefix}Backward`}
            onClick={() => {
              reorderNodes(targetIds, 'backward')
              onClose()
            }}
            className={layerBtnCls}
          >
            <ArrowDown size={10} className="shrink-0" aria-hidden="true" />
            <span>Back</span>
          </button>
          <button
            type="button"
            disabled={!canSendBack}
            title={`Send ${nounPrefix}to Back (Ctrl+[)${groupHint}`}
            aria-label={`Send ${nounPrefix}to Back`}
            onClick={() => {
              reorderNodes(targetIds, 'back')
              onClose()
            }}
            className={layerBtnCls}
          >
            <SendToBack size={10} className="text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
            <span>Bottom</span>
          </button>
        </div>
      </div>
    )
  }

  const renderFocusWebRow = (nodeId: string) => {
    if (!onFocusDegrees) return null
    const pillCls = (active: boolean) =>
      `px-2 py-0.5 min-h-6 rounded border text-[10px] font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors cursor-pointer ${
        active
          ? 'bg-blue-600 text-white border-blue-500'
          : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
      }`
    return (
      <div className="px-3 py-1 flex items-center justify-between gap-1.5">
        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 shrink-0 whitespace-nowrap">
          <Network size={13} className="text-blue-500 shrink-0" aria-hidden="true" />
          Focus Web
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-pressed={activeFocusDegrees === 1}
            title="Focus connected web within 1 hop"
            onClick={() => {
              onFocusDegrees(nodeId, 1)
              onClose()
            }}
            className={pillCls(activeFocusDegrees === 1)}
          >
            1 Hop
          </button>
          <button
            type="button"
            aria-pressed={activeFocusDegrees === 2}
            title="Focus connected web within 2 hops"
            onClick={() => {
              onFocusDegrees(nodeId, 2)
              onClose()
            }}
            className={pillCls(activeFocusDegrees === 2)}
          >
            2 Hops
          </button>
          {activeFocusDegrees !== '' && (
            <button
              type="button"
              title="Clear Focus Web"
              aria-label="Clear Focus Web"
              onClick={() => {
                onFocusDegrees(nodeId, '')
                onClose()
              }}
              className="px-1.5 py-0.5 min-h-6 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center justify-center cursor-pointer"
            >
              <RotateCcw size={10} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    )
  }

  const renderSpotlightRow = (nodeId: string, hasPortrait: boolean, isGroup: boolean) => {
    if (isPlayerEdition || !onSpotlightNode) return null
    if (onMysterySpotlightNode && hasPortrait) {
      return (
        <div className="px-2.5 py-1 grid grid-cols-2 gap-1">
          <button
            type="button"
            title={isGroup ? 'Spotlight Group on Player Screen' : 'Spotlight on Player Screen'}
            onClick={() => {
              onSpotlightNode(nodeId)
              onClose()
            }}
            className="px-2 py-1 min-h-7 rounded border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/35 hover:bg-amber-100 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
          >
            <Sparkles size={12} className="shrink-0" aria-hidden="true" />
            <span>Spotlight</span>
          </button>
          <button
            type="button"
            title={
              isGroup ? 'Mystery Crest Spotlight (???)' : 'Mystery Spotlight (??? Art Only)'
            }
            onClick={() => {
              onMysterySpotlightNode(nodeId)
              onClose()
            }}
            className="px-2 py-1 min-h-7 rounded border border-purple-300/70 dark:border-purple-700/60 bg-purple-50/70 dark:bg-purple-950/35 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-purple-800 dark:text-purple-300 text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
          >
            <HelpCircle size={12} className="shrink-0" aria-hidden="true" />
            <span>??? Mystery</span>
          </button>
        </div>
      )
    }
    return (
      <button
        type="button"
        onClick={() => {
          onSpotlightNode(nodeId)
          onClose()
        }}
        className={itemClass}
      >
        <span className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold whitespace-nowrap">
          <Sparkles size={13} className="shrink-0" aria-hidden="true" /> Spotlight on Player Screen
        </span>
      </button>
    )
  }

  const renderNodeLorePinSection = (
    targetNode: (typeof nodes)[number],
    canModifyNode: boolean
  ) => {
    const isSubMapCtx =
      activeMapStack.length > 0 ||
      Boolean(targetNode.data?.linkedEntityId) ||
      Boolean(targetNode.data?.povNotes?.trim())
    const sections: LoreSectionKey[] = isPlayerEdition
      ? canModifyNode
        ? ['public', 'rumors', 'party', ...(isSubMapCtx ? (['pov'] as LoreSectionKey[]) : [])]
        : ['party']
      : ['public', 'rumors', 'party', 'dm', ...(isSubMapCtx ? (['pov'] as LoreSectionKey[]) : [])]

    return (
      <div className="px-2.5 py-1.5 border-y border-slate-100 dark:border-slate-700/70 flex flex-col gap-1">
        <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
          Pin Lore Box
        </span>
        <div
          className={`grid gap-1 ${sections.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}
        >
          {sections.map((sec) => {
            const pinned = isLoreCalloutVisible(
              targetNode,
              sec,
              isPlayerEdition,
              activeMapStack.length > 0
            )
            const hasNote = Boolean(getLoreSectionText(targetNode.data, sec).trim())
            const SecIcon =
              sec === 'public'
                ? Globe
                : sec === 'rumors'
                  ? MessageCircleQuestion
                  : sec === 'party'
                    ? MessageSquareText
                    : sec === 'pov'
                      ? Layers
                      : VenetianMask
            const secLabel =
              sec === 'public'
                ? 'Public'
                : sec === 'rumors'
                  ? 'Rumors'
                  : sec === 'party'
                    ? 'Party'
                    : sec === 'pov'
                      ? 'POV Notes'
                      : 'DM Secret'
            const activeCls =
              sec === 'public'
                ? 'bg-sky-600 text-white border-sky-500'
                : sec === 'rumors'
                  ? 'bg-teal-600 text-white border-teal-500'
                  : sec === 'party'
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : sec === 'pov'
                      ? 'bg-violet-600 text-white border-violet-500'
                      : 'bg-amber-500 text-slate-950 border-amber-400'
            const dotCls =
              sec === 'public'
                ? pinned
                  ? 'bg-white'
                  : 'bg-sky-500'
                : sec === 'rumors'
                  ? pinned
                    ? 'bg-white'
                    : 'bg-teal-500'
                  : sec === 'party'
                    ? pinned
                      ? 'bg-white'
                      : 'bg-indigo-500'
                    : sec === 'pov'
                      ? pinned
                        ? 'bg-white'
                        : 'bg-violet-500'
                      : pinned
                        ? 'bg-slate-900'
                        : 'bg-amber-500'
            return (
              <button
                key={sec}
                type="button"
                aria-pressed={pinned}
                title={
                  pinned
                    ? `Unpin ${secLabel} Lore Box from map`
                    : `Pin ${secLabel} Lore Box onto map`
                }
                onClick={() => toggleLoreCallout(targetNode.id, sec)}
                className={`px-1.5 py-1 min-h-6 rounded border text-[9.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                  sections.length === 5 && sec === 'pov' ? 'col-span-2' : ''
                } ${
                  pinned
                    ? activeCls
                    : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <SecIcon size={11} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{secLabel}</span>
                {hasNote && (
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const isPlayerEdition = campaignEdition === 'player'
  const existingGroups = nodes.filter((n) => n.type === 'groupRegion' || n.data?.isGroup)
  let menuLabel = 'Canvas Actions'
  let widthClass = 'w-56'
  const renderNestedMapMenuItems = (targetNode: typeof nodes[number], canModify: boolean) => {
    const hideSecretsLocal = isPlayerEdition
    const visibleMaps = getVisibleAttachedSubMaps(targetNode.data, subMaps, hideSecretsLocal)
    const isInsideSubMap = activeMapStack.length > 0
    const isLinked = Boolean(targetNode.data.linkedEntityId)
    const isTargetGroup = targetNode.type === 'groupRegion' || Boolean(targetNode.data?.isGroup)
    const groupMembers = isTargetGroup
      ? nodes.filter(
          (n) =>
            n.data?.groupId === targetNode.id &&
            n.type !== 'groupRegion' &&
            !n.data?.isGroup &&
            (!hideSecretsLocal || !n.data?.isHidden)
        )
      : []

    if (visibleMaps.length === 0 && !canModify && !isLinked) return null

    const singleMapEntry = visibleMaps.length === 1 ? visibleMaps[0] : null
    const singleMissingCount =
      isTargetGroup && singleMapEntry
        ? (() => {
            const repIds = new Set<string>()
            for (const sn of singleMapEntry.subMap.nodes || []) {
              repIds.add(sn.id)
              if (sn.data?.linkedEntityId) repIds.add(sn.data.linkedEntityId)
            }
            return groupMembers.filter(
              (m) => !repIds.has(m.id) && !(m.data?.linkedEntityId && repIds.has(m.data.linkedEntityId))
            ).length
          })()
        : 0

    const maxInlineRows = 3
    const shownMaps = expandedNestedMaps ? visibleMaps : visibleMaps.slice(0, maxInlineRows)
    const hiddenCount = Math.max(0, visibleMaps.length - shownMaps.length)

    return (
      <>
        <hr className="my-1 border-slate-200 dark:border-slate-700" />
        <div className="px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {visibleMaps.length > 1 ? `Nested Maps (${visibleMaps.length})` : 'Nested Map'}
        </div>

        {shownMaps.length > 0 && (
          <div className={expandedNestedMaps ? 'max-h-52 overflow-y-auto dcc-scroll-y' : ''}>
            {shownMaps.map(({ subMap, visibleNodeCount }) => {
              const label = subMap.title?.trim() || `${targetNode.data.label}'s Map`
              return (
                <div key={subMap.id} className="flex items-center pr-1.5 group/smrow">
                  <button
                    type="button"
                    onClick={() => {
                      enterSubMap(targetNode.id, subMap.id)
                      onClose()
                    }}
                    title={`Open nested map "${label}" (${visibleNodeCount} items)`}
                    className={`${itemClass} flex-1 min-w-0 pr-1.5`}
                  >
                    <span className="flex items-center gap-2 min-w-0 font-semibold text-sky-600 dark:text-sky-400">
                      <Layers
                        size={13}
                        className={subMap.playerVisible ? 'text-emerald-500 shrink-0' : 'text-indigo-500 shrink-0'}
                      />
                      <span className="truncate">{label}</span>
                      <span className="text-[10px] opacity-75 shrink-0">({visibleNodeCount})</span>
                      {!hideSecretsLocal && !subMap.playerVisible && (
                        <EyeOff size={10} className="text-amber-500 shrink-0" aria-label="DM Only" />
                      )}
                    </span>
                  </button>
                  {canModify && onRequestDuplicateSubMap && (
                    <button
                      type="button"
                      title={`Duplicate "${label}" as alternate POV…`}
                      aria-label={`Duplicate ${label} as alternate POV`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onRequestDuplicateSubMap(targetNode.id, subMap.id)
                        onClose()
                      }}
                      className="p-1 rounded hover:bg-sky-100 dark:hover:bg-sky-950/60 text-sky-600 dark:text-sky-400 shrink-0 cursor-pointer"
                    >
                      <Copy size={12} />
                    </button>
                  )}
                  {onRequestExportSubMap && (
                    <button
                      type="button"
                      title={`Export "${label}" (.dcmind)…`}
                      aria-label={`Export ${label}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onRequestExportSubMap(targetNode.id, subMap.id)
                        onClose()
                      }}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-emerald-600 dark:text-emerald-400 shrink-0 cursor-pointer"
                    >
                      <Download size={12} />
                    </button>
                  )}
                  {canModify && (
                    <button
                      type="button"
                      title={`Detach "${label}"`}
                      aria-label={`Detach ${label}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        detachSubMap(targetNode.id, subMap.id)
                        onClose()
                      }}
                      className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-500 shrink-0 cursor-pointer"
                    >
                      <Unlink size={12} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {visibleMaps.length > maxInlineRows && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setExpandedNestedMaps((v) => !v)
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <Layers size={12} className="text-sky-500" />
              {expandedNestedMaps ? 'Show fewer maps' : `Show +${hiddenCount} more…`}
            </span>
          </button>
        )}

        {isTargetGroup && singleMapEntry && canModify && singleMissingCount > 0 && (
          <button
            type="button"
            onClick={() => {
              const added = syncGroupMembersToSubMap(targetNode.id, singleMapEntry.subMap.id)
              if (added > 0) {
                window.dispatchEvent(
                  new CustomEvent('dcc:announce', {
                    detail: {
                      message: `Synced ${added} new ${added === 1 ? 'member' : 'members'} into ${targetNode.data.label}'s nested map`
                    }
                  })
                )
              }
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
              <RefreshCw size={13} /> Sync +{singleMissingCount}{' '}
              {singleMissingCount === 1 ? 'Member' : 'Members'} to Map
            </span>
          </button>
        )}

        {canModify && isTargetGroup && groupMembers.length > 0 && (
          <button
            type="button"
            title={`Pack members into ${visibleMaps.length > 0 ? 'a new ' : ''}sub-map (${groupMembers.length})`}
            onClick={() => {
              onRequestPackGroupToSubMap?.(targetNode.id)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 font-semibold text-sky-600 dark:text-sky-400 whitespace-nowrap">
              <Package size={13} className="shrink-0" /> Pack Members ({groupMembers.length})…
            </span>
          </button>
        )}

        {canModify && (
          <button
            type="button"
            onClick={() => {
              createBlankSubMap(targetNode.id, { playerVisible: false, autoEnter: true })
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <FolderPlus size={13} className="text-sky-500 shrink-0" />{' '}
              {visibleMaps.length > 0 ? 'Add Blank Sub-Map' : 'Create Blank Sub-Map'}
            </span>
          </button>
        )}

        {!isPlayerEdition && onRequestAddPortalChip && (
          <button
            type="button"
            title="Add Portal Chip to Sub-Map…"
            onClick={() => {
              onRequestAddPortalChip({ kind: 'node', id: targetNode.id })
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Compass size={13} className="text-indigo-500 shrink-0" /> Add Portal Chip…
            </span>
          </button>
        )}

        {canModify && onRequestImportSubMap && (
          <button
            type="button"
            title="Attach / Import Sub-Map (.dcmind)…"
            onClick={() => {
              onRequestImportSubMap(targetNode.id)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Upload size={13} className="text-indigo-500 shrink-0" />
              Import Sub-Map (.dcmind)…
            </span>
          </button>
        )}
        {isInsideSubMap && isLinked && (
          <>
            <button
              type="button"
              onClick={() => {
                if (targetNode.data.linkedEntityId) {
                  if (onJumpCanonicalNode) {
                    onJumpCanonicalNode(targetNode.data.linkedEntityId)
                  } else {
                    window.dispatchEvent(
                      new CustomEvent('dcc:jump-canonical-node', {
                        detail: { canonicalNodeId: targetNode.data.linkedEntityId }
                      })
                    )
                  }
                }
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 font-semibold text-sky-600 dark:text-sky-400">
                <ArrowUpRight size={13} />{' '}
                {isTargetGroup ? 'Jump to Overmap Group' : 'Jump to Overmap Entity'}
              </span>
            </button>
            {canModify && (
              <button
                type="button"
                onClick={() => {
                  unlinkNodeFromCanonical(targetNode.id)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2">
                  <Unlink size={13} className="text-amber-500" /> Unlink from Overmap
                </span>
              </button>
            )}
          </>
        )}
        {isInsideSubMap && !isLinked && canModify && (
          <button
            type="button"
            onClick={() => {
              promoteNodeToOvermap(targetNode.id)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight size={13} /> Promote to Overmap
            </span>
          </button>
        )}
      </>
    )
  }

  let bodyContent: React.ReactNode = null

  if (menu?.mode === 'custom-port') {
    const isLoreBoxPort = Boolean(menu.loreParentId && menu.loreSection)
    const loreParentId = menu.loreParentId || ''
    const loreSection = menu.loreSection || 'public'
    const isLoreEdgeParent = isLoreBoxPort && isEdgeProxyParentId(loreParentId)
    const loreParentEdge = isLoreEdgeParent
      ? edges.find((e) => e.id === getEdgeIdFromProxyParentId(loreParentId))
      : undefined
    const loreParentNode =
      isLoreBoxPort && !isLoreEdgeParent ? nodes.find((n) => n.id === loreParentId) : undefined
    const loreCfg = isLoreEdgeParent
      ? loreParentEdge?.data?.loreCallouts?.[loreSection]
      : loreParentNode?.data?.loreCallouts?.[loreSection]

    const isEdgeLabelPort = !isLoreBoxPort && Boolean(menu.edgeId)
    const targetEdge = isEdgeLabelPort ? edges.find((e) => e.id === menu.edgeId) : undefined
    const targetNode =
      !isLoreBoxPort && !isEdgeLabelPort && menu.nodeId
        ? nodes.find((n) => n.id === menu.nodeId)
        : undefined
    const isGroupTarget = Boolean(
      targetNode && (targetNode.type === 'groupRegion' || targetNode.data?.isGroup)
    )
    const activePorts = isLoreBoxPort
      ? loreParentEdge || loreParentNode
        ? resolveActiveLoreBoxPorts(loreCfg)
        : []
      : targetEdge
        ? resolveActiveEdgeLabelPorts(targetEdge.data)
        : targetNode
          ? resolveActivePerimeterPorts(targetNode.data, isGroupTarget)
          : []
    const port = activePorts.find((p) => p.id === menu.portId)
    if ((loreParentEdge || loreParentNode || targetNode || targetEdge) && port) {
      menuLabel = isLoreBoxPort
        ? 'Lore Box Connection Point Options'
        : isEdgeLabelPort
          ? 'Label Connection Point Options'
          : 'Connection Point Options'
      widthClass = 'w-64'
      const nodeById = new Map(nodes.map((n) => [n.id, n]))
      const canEditPort = isLoreBoxPort
        ? Boolean(
            (loreParentEdge || (loreParentNode && !isNodeEffectivelyLocked(loreParentNode, nodeById))) &&
              (!isPlayerEdition ||
                loreSection === 'party' ||
                Boolean(
                  loreParentEdge?.data?.isPlayerCreated || loreParentNode?.data?.isPlayerCreated
                ))
          )
        : targetEdge
          ? !isPlayerEdition || Boolean(targetEdge.data?.isPlayerCreated)
          : Boolean(
              targetNode &&
                !isNodeEffectivelyLocked(targetNode, nodeById) &&
                (!isPlayerEdition || Boolean(targetNode.data?.isPlayerCreated))
            )
      const isDarkSurface =
        canvasTheme === 'arcane' || (canvasTheme === 'modern' && isDarkMode)
      const customCategory = targetNode
        ? customEntityTypes.find((c) => c.label === targetNode.data?.entityType)
        : undefined
      const defaultPortAccent = isLoreBoxPort
        ? LORE_SECTION_META[loreSection].accentColor
        : targetEdge
          ? normalizeHexColor(targetEdge.data?.color) || '#3b82f6'
          : isGroupTarget
            ? resolveGroupTint(targetNode!.data?.groupColor, targetNode!.data?.groupCustomColor)
                .swatchHex
            : resolveDefaultNodePortAccent({
                entityType: targetNode!.data?.entityType,
                customCategoryColor: customCategory?.color,
                isDarkSurface: targetNode!.data?.bgColor
                  ? isHexColorDark(targetNode!.data.bgColor)
                  : isDarkSurface
              })
      const defaults = isLoreBoxPort
        ? getDefaultLoreBoxPortStyleForId(port.id)
        : targetEdge
          ? getDefaultLabelPortStyleForId(port.id)
          : getDefaultPortStyleForId(port.id, isGroupTarget)
      const portShape = sanitizeCustomPortShape(port.shape, defaults.shape)
      const portSize = sanitizeCustomPortSize(port.size, defaults.size)
      const portVis = sanitizeCustomPortVisibility(port.visibility, defaults.visibility)
      const customPortHex = normalizeHexColor(port.color)
      const resolvedPortColor = customPortHex || defaultPortAccent
      const displayName = resolvePortDisplayName(port)
      const pct = Math.round(port.offset * 100)
      const isBuiltin = isLoreBoxPort
        ? isLoreBoxBuiltinPortId(port.id)
        : targetEdge
          ? isLabelBuiltinPortId(port.id)
          : isBuiltinPerimeterPortId(port.id)
      const canResetBuiltin = isLoreBoxPort
        ? isBuiltin && isLoreBoxBuiltinPortModified(port)
        : targetEdge
          ? isBuiltin && isLabelBuiltinPortModified(port)
          : isBuiltin && isBuiltinPortModified(port, isGroupTarget)
      const updatePort = (patch: any, recordHistory = true) => {
        if (isLoreBoxPort) updateLoreBoxPort(loreParentId, loreSection, port.id, patch, recordHistory)
        else if (targetEdge) updateEdgeLabelPort(targetEdge.id, port.id, patch, recordHistory)
        else if (targetNode) updateCustomPort(targetNode.id, port.id, patch, recordHistory)
      }
      const applyAllPorts = () => {
        if (isLoreBoxPort) applyLoreBoxPortStyleToAll(loreParentId, loreSection, port.id)
        else if (targetEdge) applyLabelPortStyleToAll(targetEdge.id, port.id)
        else if (targetNode) applyPortStyleToAllNodePorts(targetNode.id, port.id)
      }
      const resetThisBuiltin = () => {
        if (isLoreBoxPort) {
          resetLoreBoxBuiltinPorts(loreParentId, loreSection, port.id as LoreBoxBuiltinPortId)
        } else if (targetEdge) {
          resetEdgeLabelBuiltinPorts(targetEdge.id, port.id as LabelBuiltinPortId)
        } else if (targetNode) {
          resetBuiltinPorts(targetNode.id, port.id as BuiltinPortId)
        }
      }
      const deleteThisPort = () => {
        if (isLoreBoxPort) removeLoreBoxPort(loreParentId, loreSection, port.id)
        else if (targetEdge) removeEdgeLabelPort(targetEdge.id, port.id)
        else if (targetNode) removeCustomPort(targetNode.id, port.id)
      }

      bodyContent = (
        <>
          <div className="px-2.5 py-1.5 flex items-center justify-between gap-1.5 border-b border-slate-100 dark:border-slate-700/70">
            <span className="flex items-center gap-1 min-w-0 flex-1">
              <span className="shrink-0 pl-0.5">
                <PortShapePreviewGlyph
                  shape={portShape}
                  color={resolvedPortColor}
                  isDark={isDarkMode}
                />
              </span>
              <input
                ref={portNameInputRef}
                type="text"
                aria-label="Connection point name"
                placeholder={displayName}
                value={portLabelDraft}
                disabled={!canEditPort}
                onFocus={() => {
                  portNameHistoryPushedRef.current = false
                }}
                onBlur={() => {
                  portNameHistoryPushedRef.current = false
                  setPortLabelDraft((prev) => prev.trim())
                }}
                onChange={(e) => {
                  const nextVal = e.target.value
                  setPortLabelDraft(nextVal)
                  if (!portNameHistoryPushedRef.current) {
                    useStore.getState().pushHistory(true)
                    portNameHistoryPushedRef.current = true
                  }
                  updatePort({ label: nextVal }, false)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    e.stopPropagation()
                    e.nativeEvent.stopImmediatePropagation()
                    portNameHistoryPushedRef.current = false
                    requestAnimationFrame(() => onClose())
                  }
                }}
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                title={canEditPort ? 'Type to rename connection point (Enter to close)' : undefined}
                className="flex-1 min-w-0 bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-500 rounded px-1.5 py-0.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition-colors disabled:opacity-60"
              />
              {isBuiltin && (
                <span className="px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                  Default
                </span>
              )}
            </span>
            <span className="text-[10px] font-mono text-slate-400 shrink-0">
              {PERIMETER_SIDE_LABELS[port.side]} {pct}%
            </span>
          </div>

          {/* Side & Position Controls */}
          <div className="px-3 py-1.5 flex flex-col gap-1.5 border-b border-slate-100 dark:border-slate-700/70">
            <div className="grid grid-cols-4 gap-1">
              {PERIMETER_SIDES.map((s: PerimeterSide) => {
                const activeSide = port.side === s
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={!canEditPort}
                    aria-pressed={activeSide}
                    onClick={() => updatePort({ side: s }, true)}
                    className={`py-0.5 min-h-6 rounded border text-[10px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                      activeSide
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {PERIMETER_SIDE_LABELS[s]}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="dcc-ctx-port-pos"
                className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0"
              >
                Pos
              </label>
              <input
                id="dcc-ctx-port-pos"
                type="range"
                min="5"
                max="95"
                step="1"
                disabled={!canEditPort}
                value={pct}
                style={{ accentColor: resolvedPortColor }}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  useStore.getState().pushHistory(true)
                }}
                onChange={(e) =>
                  updatePort({ offset: parseInt(e.target.value, 10) / 100 }, false)
                }
                className="flex-1 cursor-pointer h-1.5"
              />
              <span className="text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300 w-8 text-right">
                {pct}%
              </span>
            </div>
          </div>

          {/* Shape Grid */}
          <div className="px-3 py-1.5 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Shape
            </span>
            <div className="grid grid-cols-3 gap-1">
              {CUSTOM_PORT_SHAPES.map((sh) => {
                const active = portShape === sh
                return (
                  <button
                    key={sh}
                    type="button"
                    disabled={!canEditPort}
                    aria-pressed={active}
                    onClick={() => updatePort({ shape: sh }, true)}
                    className={`px-1.5 py-1 min-h-6 rounded border text-[10px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-40 ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-200'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <PortShapePreviewGlyph
                      shape={sh}
                      color={resolvedPortColor}
                      isDark={isDarkMode}
                    />
                    <span>{CUSTOM_PORT_SHAPE_LABELS[sh]}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Size & Visibility */}
          <div className="px-3 py-1.5 flex flex-col gap-1.5 border-t border-slate-100 dark:border-slate-700/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Size
              </span>
              <div className="inline-flex items-center gap-1">
                {CUSTOM_PORT_SIZES.map((sz: CustomPortSize) => {
                  const active = portSize === sz
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!canEditPort}
                      aria-pressed={active}
                      onClick={() => updatePort({ size: sz }, true)}
                      className={`px-2 py-0.5 min-h-6 rounded border text-[10px] font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {CUSTOM_PORT_SIZE_LABELS[sz]}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Visibility
              </span>
              <div className="grid grid-cols-3 gap-1">
                {CUSTOM_PORT_VISIBILITIES.map((vis: CustomPortVisibility) => {
                  const active = portVis === vis
                  return (
                    <button
                      key={vis}
                      type="button"
                      disabled={!canEditPort}
                      aria-pressed={active}
                      title={CUSTOM_PORT_VISIBILITY_LABELS[vis]}
                      onClick={() => updatePort({ visibility: vis }, true)}
                      className={`px-1.5 py-1 min-h-6 rounded border text-[10px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {vis === 'dm' ? 'DM Only' : vis === 'hover' ? 'On Hover' : 'Public'}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Color Swatches */}
          <div className="px-3 py-1.5 flex flex-col gap-1.5 border-t border-slate-100 dark:border-slate-700/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Color
              </span>
              <button
                type="button"
                disabled={!canEditPort}
                aria-pressed={!customPortHex}
                onClick={() => updatePort({ color: undefined }, true)}
                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40 ${
                  !customPortHex
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-blue-700 dark:text-blue-200'
                    : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: defaultPortAccent }}
                  className="dcc-color-swatch w-2.5 h-2.5 rounded-full border border-black/20 dark:border-white/30"
                />
                <span>
                  {isLoreBoxPort ? 'Match Header' : targetEdge ? 'Match Line' : 'Match Border'}
                </span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {CUSTOM_PORT_SWATCHES.map((sw) => {
                const selectedSwatch = customPortHex === sw.hex
                return (
                  <button
                    key={sw.key}
                    type="button"
                    disabled={!canEditPort}
                    aria-label={sw.label}
                    aria-pressed={selectedSwatch}
                    title={sw.label}
                    onClick={() => updatePort({ color: sw.hex }, true)}
                    style={{ backgroundColor: sw.hex }}
                    className={`dcc-color-swatch w-5 h-5 rounded-full border inline-flex items-center justify-center transition-transform cursor-pointer disabled:opacity-40 ${
                      selectedSwatch
                        ? 'border-slate-900 dark:border-white scale-110 ring-2 ring-blue-500/60'
                        : 'border-slate-400/70 dark:border-slate-600 hover:scale-105'
                    }`}
                  >
                    {selectedSwatch && (
                      <Check
                        size={11}
                        strokeWidth={3}
                        aria-hidden="true"
                        className="text-white drop-shadow"
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            disabled={!canEditPort}
            aria-pressed={Boolean(port.showLabel)}
            onClick={() => updatePort({ showLabel: !port.showLabel }, true)}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Eye size={13} className="text-blue-500" />
              <span>Show Label Badge on Border</span>
            </span>
            {port.showLabel && <Check size={12} className="text-blue-600 dark:text-blue-400" />}
          </button>

          {port.showLabel && (() => {
            const effectiveLabelPlacement = resolveEffectivePortLabelPlacement(port, {
              isGroup: isGroupTarget,
              headerPosition: targetNode?.data?.groupHeaderPosition
            })
            return (
              <div className="px-3 py-1 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                  Label Side
                </span>
                <div className="grid grid-cols-2 gap-1 w-32">
                  {(['inside', 'outside'] as const).map((sideOpt) => {
                    const active = effectiveLabelPlacement === sideOpt
                    return (
                      <button
                        key={sideOpt}
                        type="button"
                        disabled={!canEditPort}
                        aria-pressed={active}
                        title={`Place port label badge ${sideOpt} the border`}
                        onClick={() => updatePort({ labelPlacement: sideOpt }, true)}
                        className={`px-1.5 py-0.5 min-h-6 rounded border text-[10px] font-semibold capitalize transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {sideOpt}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })()}

          {activePorts.length > 1 && (
            <button
              type="button"
              disabled={!canEditPort}
              onClick={() => {
                applyAllPorts()
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <Sparkles size={13} className="text-amber-500" />
                <span>Apply Style to All Points</span>
              </span>
            </button>
          )}

          {canResetBuiltin && (
            <button
              type="button"
              disabled={!canEditPort}
              onClick={() => {
                resetThisBuiltin()
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <RotateCcw size={13} className="text-amber-500" />
                <span>Reset Point to Default</span>
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={!canEditPort}
            onClick={() => {
              deleteThisPort()
              onClose()
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center justify-between gap-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 focus-visible:bg-red-50 dark:focus-visible:bg-red-950/40 outline-none transition-colors cursor-pointer disabled:opacity-40"
          >
            <span className="flex items-center gap-2">
              <Trash2 size={13} />
              <span>Remove Connection Point</span>
            </span>
            <span className="text-[10px] opacity-75" aria-hidden="true">
              Ctrl+Alt+Click
            </span>
          </button>
        </>
      )
    }
  } else if (menu?.mode === 'connect-end') {
    menuLabel = 'Create and Connect'
    widthClass = 'w-[276px]'
    const isFromEdgePill = isEdgeProxyParentId(menu.sourceNodeId)
    const allTypes = [
      ...QUICK_ENTITY_TYPES,
      ...customEntityTypes.map((c) => ({ type: c.label, label: c.label }))
    ]
    const resolveTypeColor = (type: string) =>
      BUILTIN_TYPE_COLORS[type] ||
      customEntityTypes.find((c) => c.label === type)?.color ||
      '#6366f1'
    const resolveEdgeOverrides = (): Partial<DndEdgeData> | undefined => {
      const hiddenPatch: Partial<DndEdgeData> =
        connectHidden && !isPlayerEdition ? { isHidden: true } : {}
      const preset = connectPresetLabel
        ? connectionPresets.find((p) => p.label === connectPresetLabel)
        : undefined
      const verbSpec =
        connectMetaVerb && !isPlayerEdition
          ? getMetaLinkVerbSpec(connectMetaVerb, customMetaVerbs)
          : undefined

      if (preset && verbSpec) {
        return {
          label: preset.label,
          preset: preset.label,
          color: preset.color,
          lineStyle: preset.lineStyle,
          thickness: preset.thickness,
          direction:
            preset.direction && preset.direction !== 'none'
              ? preset.direction
              : 'forward',
          metaVerb: verbSpec.verb,
          ...hiddenPatch
        }
      }
      if (verbSpec) {
        return {
          metaVerb: verbSpec.verb,
          color: verbSpec.color,
          lineStyle: verbSpec.lineStyle,
          direction: 'forward',
          ...hiddenPatch
        }
      }
      if (preset) {
        return {
          label: preset.label,
          preset: preset.label,
          color: preset.color,
          lineStyle: preset.lineStyle,
          thickness: preset.thickness,
          direction: preset.direction || 'forward',
          ...hiddenPatch
        }
      }
      if (connectHidden && !isPlayerEdition) {
        return hiddenPatch
      }
      return undefined
    }
    const renderSemanticVerbStrip = (heading: string) => (
      <div className="px-2.5 pb-1.5 flex flex-col gap-1 border-b border-slate-100 dark:border-slate-700/70 mb-1">
        <span className="text-[9.5px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">
          {heading}
        </span>
        <div className="flex flex-wrap gap-1">
          {getAllMetaLinkVerbs(customMetaVerbs).map((spec) => {
            const active = connectMetaVerb === spec.verb
            return (
              <button
                key={spec.verb}
                type="button"
                aria-pressed={active}
                title={spec.description}
                onClick={() => setConnectMetaVerb(active ? null : spec.verb)}
                className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
                  active
                    ? 'text-white'
                    : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
                style={
                  active
                    ? { backgroundColor: spec.color, borderColor: spec.color }
                    : { borderLeftWidth: 2.5, borderLeftColor: spec.color }
                }
              >
                <span aria-hidden="true">{spec.shortSymbol}</span>
                <span>{spec.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
    const buildConnectSpec = (): ConnectFromSpec => ({
      source: menu.sourceNodeId,
      sourceHandle: menu.sourceHandleId,
      isFromTargetHandle: menu.isFromTargetHandle,
      edgeOverrides: resolveEdgeOverrides()
    })
    bodyContent = (
      <>
        <div className="px-3 py-1 flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/70 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Create &amp; Connect
          </span>
          {!isPlayerEdition && (
            <button
              type="button"
              aria-pressed={connectHidden}
              title="Mark the new connection hidden from Players (DM Secret)"
              onClick={() => setConnectHidden((h) => !h)}
              className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                connectHidden
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <EyeOff size={10} aria-hidden="true" />
              <span>{connectHidden ? 'DM Hidden' : 'Secret'}</span>
            </button>
          )}
        </div>

        {/* Optional 1-Click Wire Style / Semantic Verb Bar */}
        {isFromEdgePill ? (
          !isPlayerEdition && renderSemanticVerbStrip('Meta-Link Verb (Optional)')
        ) : (
          <>
            {connectionPresets.length > 0 && (
              <div className="px-2.5 pb-1.5 flex flex-col gap-1 border-b border-slate-100 dark:border-slate-700/70 mb-1">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                  Wire Style (Optional)
                </span>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    aria-pressed={connectPresetLabel === null}
                    onClick={() => setConnectPresetLabel(null)}
                    className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold cursor-pointer transition-colors ${
                      connectPresetLabel === null
                        ? 'bg-blue-600 text-white border-blue-500'
                        : 'bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Plain
                  </button>
                  {connectionPresets.map((p) => {
                    const active = connectPresetLabel === p.label
                    return (
                      <button
                        key={p.label}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setConnectPresetLabel(active ? null : p.label)}
                        className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: active ? '#ffffff' : p.color }}
                        />
                        <span className="truncate max-w-20">{p.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            {!isPlayerEdition && renderSemanticVerbStrip('Semantic Verb (Optional)')}
          </>
        )}

        <div className="px-2 pb-1 grid grid-cols-2 gap-1">
          {allTypes.map((item) => {
            const dotColor = resolveTypeColor(item.type)
            return (
              <button
                key={item.type}
                type="button"
                title={`Create & connect ${item.label}`}
                onClick={() => {
                  addConnectedNode(
                    {
                      id: crypto.randomUUID(),
                      type: 'entity',
                      position: { x: menu.flowX - 95, y: menu.flowY - 24 },
                      data: { label: `New ${item.type}`, entityType: item.type }
                    },
                    buildConnectSpec()
                  )
                  onClose()
                }}
                className="px-2 py-1.5 rounded-md text-left text-[11px] font-semibold flex items-center gap-1.5 text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-800/55 hover:bg-blue-50 dark:hover:bg-blue-950/50 border border-slate-200/70 dark:border-slate-700/70 cursor-pointer transition-colors min-w-0"
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </div>

        <hr className="my-1 border-slate-200 dark:border-slate-700" />
        <button
          type="button"
          onClick={() => {
            addConnectedNode(
              {
                id: crypto.randomUUID(),
                type: 'groupRegion',
                position: { x: menu.flowX - 180, y: menu.flowY - 120 },
                data: {
                  label: 'New Group',
                  entityType: 'Group',
                  isGroup: true,
                  groupWidth: 360,
                  groupHeight: 240,
                  hasBackground: true,
                  groupColor: 'blue',
                  groupOpacity: 0.14,
                  groupBorderStyle: 'solid',
                  groupShape: 'rounded'
                }
              },
              buildConnectSpec()
            )
            onClose()
          }}
          className={itemClass}
        >
          <span className="flex items-center gap-2 font-medium">
            <FolderKanban size={13} className="text-sky-500" />
            <span>Group / Territory Frame</span>
          </span>
        </button>
        {!isPlayerEdition && onRequestAddPortalNode && (
          <button
            type="button"
            onClick={() => {
              onRequestAddPortalNode(
                { x: menu.flowX - 110, y: menu.flowY - 34 },
                buildConnectSpec()
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-semibold">
              <Compass size={13} className="text-indigo-500" />
              <span>Cross-Map Portal Node…</span>
            </span>
          </button>
        )}
      </>
    )
  } else if (menu?.mode === 'selection') {
    widthClass = 'w-60'
    const selIdSet = new Set(menu.nodeIds)
    const selNodes = nodes.filter((n) => selIdSet.has(n.id))
    const entityTargets = selNodes.filter((n) => n.type !== 'groupRegion' && !n.data?.isGroup)
    const entityIds = entityTargets.map((n) => n.id)
    const anyUnlocked = selNodes.some((n) => !n.data?.isLocked)
    const allHidden = selNodes.length > 0 && selNodes.every((n) => n.data?.isHidden)
    const canModifySelection =
      !isPlayerEdition || selNodes.every((n) => Boolean(n.data?.isPlayerCreated))

    menuLabel = `Selection Actions (${selNodes.length} items)`
    bodyContent = (
      <>
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-slate-100 dark:border-slate-700/70 mb-1">
          {selNodes.length} Selected
        </div>

        {canModifySelection && entityIds.length >= 1 && (
          <>
            <button
              type="button"
              onClick={() => {
                createGroupFromSelection({ nodeIds: entityIds })
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 font-semibold text-blue-700 dark:text-blue-300">
                <FolderKanban size={13} /> Group Selected
              </span>
              <span className="text-[10px] text-slate-400" aria-hidden="true">
                Ctrl+G
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                createGroupFromSelection({ nodeIds: entityIds, lock: true })
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-300">
                <Lock size={13} /> Group &amp; Lock
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                createGroupFromSelection({
                  nodeIds: entityIds,
                  withBackground: true,
                  color: 'gold'
                })
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <PaintBucket size={13} className="text-amber-600 dark:text-amber-400" />
                Add Background &amp; Group
              </span>
            </button>

            <div className="px-3 py-1.5 flex items-center justify-between gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Group Tint
              </span>
              <div className="flex items-center gap-1">
                {GROUP_TINT_PALETTE.map((swatch) => (
                  <button
                    key={swatch.key}
                    type="button"
                    title={`Group with ${swatch.label} background`}
                    aria-label={`Group with ${swatch.label} background`}
                    onClick={() => {
                      createGroupFromSelection({
                        nodeIds: entityIds,
                        withBackground: true,
                        color: swatch.key
                      })
                      onClose()
                    }}
                    style={{ backgroundColor: swatch.swatchHex }}
                    className="dcc-color-swatch w-4 h-4 rounded-full border border-slate-400/80 dark:border-slate-500 shadow-sm hover:scale-110 transition-transform cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 outline-none"
                  />
                ))}
                <input
                  type="color"
                  title="Group with custom background color"
                  aria-label="Group with custom background color"
                  defaultValue="#d97706"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    createGroupFromSelection({
                      nodeIds: entityIds,
                      withBackground: true,
                      customColor: e.target.value
                    })
                    onClose()
                  }}
                  className="dcc-color-swatch w-4.5 h-4.5 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent p-0"
                />
              </div>
            </div>

            <div className="px-3 py-1 flex items-center justify-between gap-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Card Fill
              </span>
              <div className="flex items-center gap-1">
                {QUICK_CARD_BG_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.key}
                    type="button"
                    title={`Set selected cards to ${swatch.label}`}
                    aria-label={`Set selected cards to ${swatch.label}`}
                    onClick={() => {
                      batchUpdateNodes(entityIds, (n) => ({
                        ...n,
                        data: { ...n.data, bgColor: swatch.hex }
                      }))
                      onClose()
                    }}
                    style={{ backgroundColor: swatch.hex }}
                    className="dcc-color-swatch w-4 h-4 rounded-full border border-slate-400/80 dark:border-slate-500 shadow-sm hover:scale-110 transition-transform cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500 outline-none"
                  />
                ))}
                <input
                  type="color"
                  title="Custom background color for selected cards"
                  aria-label="Custom background color for selected cards"
                  defaultValue="#fef3c7"
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={() => pushHistory(true)}
                  onChange={(e) => {
                    const nextHex = e.target.value
                    const idSet = new Set(entityIds)
                    setNodes(
                      useStore
                        .getState()
                        .nodes.map((n) =>
                          idSet.has(n.id) ? { ...n, data: { ...n.data, bgColor: nextHex } } : n
                        )
                    )
                  }}
                  className="dcc-color-swatch w-4.5 h-4.5 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent p-0"
                />
                {entityTargets.some((n) => Boolean(n.data?.bgColor)) && (
                  <button
                    type="button"
                    title="Reset selected cards to default background"
                    aria-label="Reset selected cards to default background"
                    onClick={() => {
                      batchUpdateNodes(entityIds, (n) => ({
                        ...n,
                        data: { ...n.data, bgColor: undefined }
                      }))
                      onClose()
                    }}
                    className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw size={12} />
                  </button>
                )}
              </div>
            </div>
            <hr className="my-1 border-slate-200 dark:border-slate-700" />
          </>
        )}

        {canModifySelection && (
          <>
            {renderStackingMenuItems(menu.nodeIds, 'selection')}
            <hr className="my-1 border-slate-200 dark:border-slate-700" />
            <button
              type="button"
              onClick={() => {
                toggleNodeLock(menu.nodeIds, anyUnlocked)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                {anyUnlocked ? <Lock size={13} /> : <Unlock size={13} />}
                {anyUnlocked ? 'Lock Selected Positions' : 'Unlock Selected Positions'}
              </span>
            </button>
            {entityTargets.length >= 2 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const updates = tidySelectedNodesGrid(entityTargets)
                    if (updates.size > 0) {
                      pushHistory(true)
                      setNodes(
                        nodes.map((n) => {
                          const pos = updates.get(n.id)
                          return pos ? { ...n, position: pos } : n
                        })
                      )
                    }
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <LayoutGrid size={13} /> Tidy Selected in Grid
                  </span>
                </button>
                {anyUnlocked && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        matchSelectedEntitySizes(menu.nodeIds, 'width')
                        onClose()
                      }}
                      className={itemClass}
                    >
                      <span className="flex items-center gap-2">
                        <ArrowLeftRight size={13} /> Match Selected Widths
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        matchSelectedEntitySizes(menu.nodeIds, 'size')
                        onClose()
                      }}
                      className={itemClass}
                    >
                      <span className="flex items-center gap-2">
                        <Maximize2 size={13} /> Match Selected Card Sizes
                      </span>
                    </button>
                  </>
                )}
              </>
            )}
            {anyUnlocked &&
              entityTargets.some(
                (n) => n.data?.entityWidth !== undefined || n.data?.entityHeight !== undefined
              ) && (
                <button
                  type="button"
                  onClick={() => {
                    resetEntitySize(menu.nodeIds)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} /> Reset Card Sizes (Auto)
                  </span>
                </button>
              )}
          </>
        )}

        {!isPlayerEdition && (
          <button
            type="button"
            onClick={() => {
              batchUpdateNodes(menu.nodeIds, (n) => ({
                ...n,
                data: { ...n.data, isHidden: !allHidden }
              }))
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              {allHidden ? <Eye size={13} /> : <EyeOff size={13} />}
              {allHidden ? 'Reveal Selected to Players' : 'Hide Selected from Players'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            duplicateSelection()
            onClose()
          }}
          className={itemClass}
        >
          <span className="flex items-center gap-2">
            <Files size={13} /> Duplicate Selected
          </span>
          <span className="text-[10px] text-slate-400" aria-hidden="true">
            Ctrl+D
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            copySelection()
            onClose()
          }}
          className={itemClass}
        >
          <span className="flex items-center gap-2">
            <Copy size={13} /> Copy Selected
          </span>
          <span className="text-[10px] text-slate-400" aria-hidden="true">
            Ctrl+C
          </span>
        </button>
        {canModifySelection && (
          <button
            type="button"
            onClick={() => {
              cutSelection()
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Scissors size={13} /> Cut Selected
            </span>
            <span className="text-[10px] text-slate-400" aria-hidden="true">
              Ctrl+X
            </span>
          </button>
        )}

        {canModifySelection && onRequestBatchDeleteNodes && (
          <>
            <hr className="my-1 border-slate-200 dark:border-slate-700" />
            <button
              type="button"
              onClick={() => {
                onRequestBatchDeleteNodes(menu.nodeIds)
                onClose()
              }}
              className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
            >
              <Trash2 size={13} /> Delete Selected ({selNodes.length})
            </button>
          </>
        )}
      </>
    )
  } else if (menu?.mode === 'group') {
    widthClass = 'w-64'
    const groupNode = nodes.find((n) => n.id === menu.groupId)
    if (groupNode) {
      menuLabel = `Group Actions for ${groupNode.data.label}`
      const isLocked = Boolean(groupNode.data?.isLocked)
      const hasBackground = Boolean(groupNode.data?.hasBackground)
      const isHidden = Boolean(groupNode.data?.isHidden)
      const memberCount = nodes.filter((n) => n.data?.groupId === menu.groupId).length
      const canModifyGroup = !isPlayerEdition || Boolean(groupNode.data?.isPlayerCreated)
      const activeHeaderPosition = groupNode.data.groupHeaderPosition || 'top'

      bodyContent = (
        <>
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 truncate border-b border-slate-100 dark:border-slate-700/70 mb-1">
            {groupNode.data.label} · {memberCount} {memberCount === 1 ? 'entity' : 'entities'}
          </div>

          {renderNestedMapMenuItems(groupNode, canModifyGroup)}

          {canModifyGroup && (
            <>
              <button
                type="button"
                onClick={() => {
                  toggleNodeLock([menu.groupId], !isLocked)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 font-semibold whitespace-nowrap">
                  {isLocked ? (
                    <Unlock size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock size={13} className="text-amber-600 dark:text-amber-400 shrink-0" />
                  )}
                  {isLocked ? 'Unlock Group & Members' : 'Lock Group & Members'}
                </span>
              </button>

              <div className="px-3 py-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                  Backdrop
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="No group background (dashed outline)"
                    aria-label="Remove group background"
                    aria-pressed={!hasBackground}
                    onClick={() => {
                      updateNodeData(
                        menu.groupId,
                        { hasBackground: false, groupBorderStyle: 'dashed' },
                        true
                      )
                    }}
                    className={`w-4 h-4 rounded-full border inline-flex items-center justify-center transition-transform cursor-pointer outline-none ${
                      !hasBackground
                        ? 'ring-2 ring-blue-500 border-blue-500 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-100 scale-110'
                        : 'border-slate-400/80 dark:border-slate-500 bg-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:scale-110'
                    }`}
                  >
                    <Ban size={9} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                  {GROUP_TINT_PALETTE.map((swatch) => {
                    const isActive =
                      hasBackground &&
                      !normalizeHexColor(groupNode.data.groupCustomColor) &&
                      (groupNode.data.groupColor || 'gold') === swatch.key
                    return (
                      <button
                        key={swatch.key}
                        type="button"
                        title={`Set ${swatch.label} background`}
                        aria-label={`Set ${swatch.label} background`}
                        aria-pressed={isActive}
                        onClick={() => {
                          updateNodeData(
                            menu.groupId,
                            {
                              hasBackground: true,
                              groupColor: swatch.key,
                              groupCustomColor: undefined,
                              groupBorderStyle: groupNode.data.groupBorderStyle || 'solid'
                            },
                            true
                          )
                          onClose()
                        }}
                        style={{ backgroundColor: swatch.swatchHex }}
                        className={`dcc-color-swatch w-4 h-4 rounded-full border shadow-sm inline-flex items-center justify-center transition-transform cursor-pointer outline-none ${
                          isActive
                            ? 'ring-2 ring-blue-500 border-white scale-110'
                            : 'border-slate-400/80 dark:border-slate-500 hover:scale-110'
                        }`}
                      >
                        {isActive && <Check size={9} strokeWidth={3} className="text-white" />}
                      </button>
                    )
                  })}
                  <input
                    type="color"
                    title="Custom group background color"
                    aria-label="Custom group background color"
                    value={
                      resolveGroupTint(groupNode.data.groupColor, groupNode.data.groupCustomColor)
                        .swatchHex
                    }
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={() => pushHistory(true)}
                    onChange={(e) =>
                      updateNodeData(
                        menu.groupId,
                        {
                          hasBackground: true,
                          groupCustomColor: e.target.value,
                          groupBorderStyle: groupNode.data.groupBorderStyle || 'solid'
                        },
                        false
                      )
                    }
                    className="dcc-color-swatch w-4.5 h-4.5 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent p-0"
                  />
                </div>
              </div>

              {/* Quick Group Standing Picker */}
              <div className="px-3 py-1 flex items-center justify-between gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                  Standing
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { key: 'Allied', symbol: '★', cls: 'text-emerald-700 dark:text-emerald-300 border-emerald-400/80' },
                      { key: 'Friendly', symbol: '☺', cls: 'text-teal-700 dark:text-teal-300 border-teal-400/80' },
                      { key: 'Neutral', symbol: '•', cls: 'text-slate-700 dark:text-slate-300 border-slate-400/80' },
                      { key: 'Suspicious', symbol: '?', cls: 'text-amber-700 dark:text-amber-300 border-amber-400/80' },
                      { key: 'Hostile', symbol: '⚔', cls: 'text-red-700 dark:text-red-300 border-red-400/80' }
                    ] as Array<{ key: PartyDisposition; symbol: string; cls: string }>
                  ).map((st) => {
                    const currentDisp = groupNode.data.dndFields?.disposition || ''
                    const active = currentDisp === st.key
                    return (
                      <button
                        key={st.key}
                        type="button"
                        title={`Set group standing: ${st.key}`}
                        aria-label={`Set group standing to ${st.key}`}
                        aria-pressed={active}
                        onClick={() => {
                          updateNodeData(
                            menu.groupId,
                            {
                              dndFields: {
                                ...(groupNode.data.dndFields || {}),
                                disposition: active ? '' : st.key
                              }
                            },
                            true
                          )
                          onClose()
                        }}
                        className={`w-5 h-5 rounded border text-[10px] font-bold inline-flex items-center justify-center transition-colors cursor-pointer ${
                          active
                            ? `bg-blue-600 text-white border-blue-600`
                            : `bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 ${st.cls}`
                        }`}
                      >
                        {st.symbol}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Group Header Placement (Top / Bottom) */}
              <div className="px-3 py-1 flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                  Header
                </span>
                <div className="grid grid-cols-2 gap-1 w-32">
                  {(
                    [
                      { key: 'top', label: 'Top', Icon: PanelTop },
                      { key: 'bottom', label: 'Bottom', Icon: PanelBottom }
                    ] as const
                  ).map(({ key, label, Icon }) => {
                    const active = activeHeaderPosition === key
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        title={`Place group header on ${label.toLowerCase()} edge`}
                        onClick={() =>
                          updateNodeData(menu.groupId, { groupHeaderPosition: key }, true)
                        }
                        className={`px-1.5 py-0.5 min-h-6 rounded border text-[10px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <Icon size={10} className="shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {memberCount > 0 && (
                <div className="px-3 py-1 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0 whitespace-nowrap">
                    Members ({memberCount})
                  </span>
                  <div className="grid grid-cols-3 gap-1 flex-1 min-w-0">
                    <button
                      type="button"
                      title={`Select all ${memberCount} members`}
                      aria-label={`Select All Members (${memberCount})`}
                      onClick={() => {
                        selectGroupMembers(menu.groupId)
                        onClose()
                      }}
                      className="px-1 py-1 min-h-6 rounded border text-[9.5px] font-semibold inline-flex items-center justify-center gap-0.5 bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                    >
                      <MousePointerClick size={10} className="shrink-0" aria-hidden="true" />
                      <span>Select</span>
                    </button>
                    <button
                      type="button"
                      title="Tidy Members in Grid"
                      aria-label="Tidy Members in Grid"
                      onClick={() => {
                        tidyGroupMembers(menu.groupId)
                        onClose()
                      }}
                      className="px-1 py-1 min-h-6 rounded border text-[9.5px] font-semibold inline-flex items-center justify-center gap-0.5 bg-slate-50 dark:bg-slate-800/90 text-indigo-700 dark:text-indigo-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                    >
                      <LayoutGrid size={10} className="shrink-0" aria-hidden="true" />
                      <span>Tidy</span>
                    </button>
                    <button
                      type="button"
                      title="Fit Group Frame to Members"
                      aria-label="Fit Group Frame to Members"
                      onClick={() => {
                        fitGroupToMembers(menu.groupId)
                        onClose()
                      }}
                      className="px-1 py-1 min-h-6 rounded border text-[9.5px] font-semibold inline-flex items-center justify-center gap-0.5 bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                    >
                      <Shrink size={10} className="shrink-0" aria-hidden="true" />
                      <span>Fit</span>
                    </button>
                  </div>
                </div>
              )}

              {existingGroups.length >= 2 && (
                <>
                  <hr className="my-1 border-slate-200 dark:border-slate-700" />
                  {renderStackingMenuItems([menu.groupId], 'group')}
                </>
              )}
              {!isLocked && (
                <button
                  type="button"
                  onClick={() => {
                    const geom = buildNodeBorderGeometry(groupNode, edges)
                    const created =
                      menu.flowX !== undefined && menu.flowY !== undefined
                        ? (() => {
                            const proj = projectPointToNodePerimeter(
                              menu.flowX,
                              menu.flowY,
                              geom,
                              {
                                magneticSnap: false
                              }
                            )
                            return addCustomPort(menu.groupId, {
                              side: proj.side,
                              offset: proj.offset
                            })
                          })()
                        : addCustomPort(menu.groupId)
                    if (created) {
                      window.dispatchEvent(
                        new CustomEvent('dcc:announce', {
                          detail: {
                            message: `Added connection point on ${formatPerimeterAnchorDescription(created)}`
                          }
                        })
                      )
                    }
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <CircleDot size={13} className="text-amber-500 shrink-0" /> Add Connection Point on Edge
                  </span>
                </button>
              )}
              {!isLocked && hasModifiedBuiltinPorts(groupNode.data, true) && (
                <button
                  type="button"
                  onClick={() => {
                    resetBuiltinPorts(menu.groupId)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <RotateCcw size={13} className="text-amber-500 shrink-0" /> Restore Default Connection Points
                  </span>
                </button>
              )}
            </>
          )}

          {renderNodeLorePinSection(groupNode, canModifyGroup)}
          {renderSpotlightRow(menu.groupId, Boolean(groupNode.data.portrait), true)}
          {renderFocusWebRow(menu.groupId)}

          {!isPlayerEdition && (
            <button
              type="button"
              onClick={() => {
                updateNodeData(menu.groupId, { isHidden: !isHidden }, true)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                {isHidden ? <Eye size={13} className="shrink-0" /> : <EyeOff size={13} className="shrink-0" />}
                {isHidden ? 'Reveal Group to Players' : 'Hide Group from Players'}
              </span>
            </button>
          )}

          <button
            type="button"
            title="Duplicate group frame and members"
            onClick={() => {
              duplicateSelection(menu.groupId)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Files size={13} className="shrink-0" /> Duplicate Group
            </span>
            <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
              Ctrl+D
            </span>
          </button>

          {canModifyGroup && (
            <>
              <hr className="my-1 border-slate-200 dark:border-slate-700" />
              <button
                type="button"
                title="Remove group frame and keep member entities"
                onClick={() => {
                  if (onRequestUngroup) {
                    onRequestUngroup(menu.groupId)
                  } else {
                    ungroupNodes(menu.groupId)
                  }
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                  <FolderMinus size={13} className="shrink-0" /> Ungroup
                </span>
                <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                  Ctrl+Shift+G
                </span>
              </button>
              {onRequestDeleteGroupWithContents && (
                <button
                  type="button"
                  onClick={() => {
                    onRequestDeleteGroupWithContents(menu.groupId)
                    onClose()
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 whitespace-nowrap text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
                >
                  <Trash2 size={13} className="shrink-0" /> Delete Group &amp; Contents
                </button>
              )}
            </>
          )}
        </>
      )
    }
  } else if (menu?.mode === 'node') {
    widthClass = 'w-64'
    const targetNode = nodes.find((n) => n.id === menu.nodeId)
    if (targetNode) {
      const isPortalNode = targetNode.type === 'portal' || Boolean(targetNode.data?.isPortal)
      const isHidden = Boolean(targetNode.data?.isHidden)
      const isLocked = Boolean(targetNode.data?.isLocked)
      const canDeleteNode = !isPlayerEdition || Boolean(targetNode.data?.isPlayerCreated)

      if (isPortalNode) {
        menuLabel = `Portal Actions for ${targetNode.data.label}`
        const targetSubMapId = (targetNode.data.portalTargetSubMapId || '').trim()
        const isOvermapTarget = targetSubMapId === '__overmap__'
        const targetSubMap =
          !isOvermapTarget && targetSubMapId ? subMaps[targetSubMapId] : undefined
        const isBrokenTarget = !targetSubMapId || (!isOvermapTarget && !targetSubMap)
        const isPrivateTarget = !isOvermapTarget && Boolean(targetSubMap && !targetSubMap.playerVisible)
        const isDmOnlyPortal = Boolean(targetNode.data.portalDmOnly)
        const targetStatusLabel = isBrokenTarget
          ? 'Broken Target'
          : isOvermapTarget
            ? 'Overmap'
            : isPrivateTarget
              ? 'Private'
              : 'Public'
        const targetStatusCls = isBrokenTarget
          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
          : isPrivateTarget
            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
        const destTitle = isOvermapTarget
          ? campaignTitle || 'Overmap'
          : targetSubMap?.title?.trim() || 'Missing Map'

        bodyContent = (
          <>
            <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/70 mb-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Cross-Map Portal
                </span>
                <span
                  className={`px-1.5 py-0 rounded-full text-[9px] font-bold shrink-0 ${targetStatusCls}`}
                >
                  {targetStatusLabel}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 truncate mt-0.5">
                {targetNode.data.label}
              </div>
            </div>

            <button
              type="button"
              disabled={isBrokenTarget}
              title={isBrokenTarget ? 'Destination map is missing' : `Warp to ${destTitle}`}
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent('dcc:warp-portal', {
                    detail: {
                      targetSubMapId,
                      targetNodeId: targetNode.data.portalTargetNodeId
                    }
                  })
                )
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 font-semibold text-indigo-600 dark:text-indigo-300 whitespace-nowrap">
                <ArrowRight size={13} className="shrink-0" aria-hidden="true" />
                <span>Warp to Destination Map</span>
              </span>
            </button>

            {!isPlayerEdition && (
              <button
                type="button"
                disabled={isBrokenTarget}
                title={
                  isBrokenTarget
                    ? 'Cannot create return portal for missing target map'
                    : 'Create a matching return portal on the destination map'
                }
                onClick={() => {
                  createReturnPortal(targetNode.id)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Compass size={13} className="text-indigo-500 shrink-0" aria-hidden="true" />
                  <span>Create Return Portal</span>
                </span>
              </button>
            )}

            {canDeleteNode && onRequestEditPortalNode && (
              <button
                type="button"
                onClick={() => {
                  onRequestEditPortalNode(targetNode.id)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Edit3 size={13} className="text-sky-500 shrink-0" aria-hidden="true" />
                  <span>Change Destination Map…</span>
                </span>
              </button>
            )}

            {!isPlayerEdition && (
              <button
                type="button"
                aria-pressed={isDmOnlyPortal}
                title="Hidden from players & silences public-to-private audit warning"
                onClick={() => {
                  updateNodeData(
                    targetNode.id,
                    {
                      portalDmOnly: !isDmOnlyPortal || undefined,
                      ...(isDmOnlyPortal && targetNode.data.isHidden ? { isHidden: false } : {})
                    },
                    true
                  )
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <EyeOff
                    size={13}
                    className={
                      isDmOnlyPortal ? 'text-amber-500 shrink-0' : 'text-slate-400 shrink-0'
                    }
                    aria-hidden="true"
                  />
                  <span
                    className={
                      isDmOnlyPortal ? 'font-semibold text-amber-700 dark:text-amber-300' : ''
                    }
                  >
                    {isDmOnlyPortal ? 'DM-Only Shortcut: On' : 'Mark as DM-Only Shortcut'}
                  </span>
                </span>
                {isDmOnlyPortal && (
                  <Check size={12} className="text-amber-500 shrink-0" aria-hidden="true" />
                )}
              </button>
            )}

            <hr className="my-1 border-slate-200 dark:border-slate-700" />

            {canDeleteNode && (
              <button
                type="button"
                onClick={() => {
                  toggleNodeLock([menu.nodeId], !isLocked)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  {isLocked ? <Unlock size={13} className="shrink-0" /> : <Lock size={13} className="shrink-0" />}
                  {isLocked ? 'Unlock Position' : 'Lock Position'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                duplicateSelection(menu.nodeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Files size={13} className="shrink-0" /> Duplicate Portal
              </span>
              <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                Ctrl+D
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                copySelection(menu.nodeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Copy size={13} className="shrink-0" /> Copy
              </span>
              <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                Ctrl+C
              </span>
            </button>

            {canDeleteNode && (
              <button
                type="button"
                onClick={() => {
                  cutSelection(menu.nodeId)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Scissors size={13} className="shrink-0" /> Cut
                </span>
                <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                  Ctrl+X
                </span>
              </button>
            )}

            {canDeleteNode && (
              <>
                <hr className="my-1 border-slate-200 dark:border-slate-700" />
                <button
                  type="button"
                  onClick={() => {
                    onRequestDeleteNode(menu.nodeId)
                    onClose()
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 whitespace-nowrap text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
                >
                  <Trash2 size={13} className="shrink-0" /> Delete Portal
                </button>
              </>
            )}
          </>
        )
      } else {
        menuLabel = `Actions for ${targetNode.data.label}`
        const activeEntityBg = normalizeHexColor(targetNode.data?.bgColor)
        const parentGroup = targetNode.data?.groupId
          ? nodes.find((g) => g.id === targetNode.data.groupId)
          : undefined
        bodyContent = (
          <>
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate border-b border-slate-100 dark:border-slate-700/70 mb-1">
              {targetNode.data.label}
            </div>
            {renderNestedMapMenuItems(targetNode, canDeleteNode)}
            {canDeleteNode && (
              <div className="px-3 py-1 flex items-center justify-between gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                  Card Fill
                </span>
                <div className="flex items-center gap-1">
                  {QUICK_CARD_BG_SWATCHES.map((swatch) => {
                    const isActive = activeEntityBg === swatch.hex.toLowerCase()
                    const darkSwatch = isHexColorDark(swatch.hex)
                    return (
                      <button
                        key={swatch.key}
                        type="button"
                        title={`Set ${swatch.label} card background`}
                        aria-label={`Set ${swatch.label} card background`}
                        aria-pressed={isActive}
                        onClick={() => {
                          updateNodeData(menu.nodeId, { bgColor: swatch.hex }, true)
                          onClose()
                        }}
                        style={{ backgroundColor: swatch.hex }}
                        className={`dcc-color-swatch w-4 h-4 rounded-full border shadow-sm inline-flex items-center justify-center transition-transform cursor-pointer outline-none ${
                          isActive
                            ? 'ring-2 ring-blue-500 border-blue-600 scale-110'
                            : 'border-slate-400/80 dark:border-slate-500 hover:scale-110'
                        }`}
                      >
                        {isActive && (
                          <Check
                            size={9}
                            strokeWidth={3}
                            className={darkSwatch ? 'text-white' : 'text-slate-900'}
                          />
                        )}
                      </button>
                    )
                  })}
                  <input
                    type="color"
                    title="Custom card background color"
                    aria-label="Custom card background color"
                    value={activeEntityBg || '#fef3c7'}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={() => pushHistory(true)}
                    onChange={(e) =>
                      updateNodeData(menu.nodeId, { bgColor: e.target.value }, false)
                    }
                    className="dcc-color-swatch w-4.5 h-4.5 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent p-0"
                  />
                  {activeEntityBg && (
                    <button
                      type="button"
                      title="Reset card background to default"
                      aria-label="Reset card background to default"
                      onClick={() => {
                        updateNodeData(menu.nodeId, { bgColor: undefined }, true)
                        onClose()
                      }}
                      className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw size={12} />
                    </button>
                  )}
                </div>
              </div>
            )}
            {renderNodeLorePinSection(targetNode, canDeleteNode)}
            {renderSpotlightRow(menu.nodeId, Boolean(targetNode.data?.portrait), false)}
            {renderFocusWebRow(menu.nodeId)}

            {canDeleteNode && (
              <>
                <hr className="my-1 border-slate-200 dark:border-slate-700" />
                {renderStackingMenuItems([menu.nodeId], 'entity')}
                <hr className="my-1 border-slate-200 dark:border-slate-700" />
                {!isLocked && !parentGroup?.data?.isLocked && (
                  <button
                    type="button"
                    onClick={() => {
                      const geom = buildNodeBorderGeometry(targetNode, edges)
                      const created =
                        menu.flowX !== undefined && menu.flowY !== undefined
                          ? (() => {
                              const proj = projectPointToNodePerimeter(
                                menu.flowX,
                                menu.flowY,
                                geom,
                                {
                                  magneticSnap: false
                                }
                              )
                              return addCustomPort(menu.nodeId, {
                                side: proj.side,
                                offset: proj.offset
                              })
                            })()
                          : addCustomPort(menu.nodeId)
                      if (created) {
                        window.dispatchEvent(
                          new CustomEvent('dcc:announce', {
                            detail: {
                              message: `Added connection point on ${formatPerimeterAnchorDescription(created)}`
                            }
                          })
                        )
                      }
                      onClose()
                    }}
                    className={itemClass}
                  >
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <CircleDot size={13} className="text-amber-500 shrink-0" /> Add Connection Point on Edge
                    </span>
                  </button>
                )}
                {!isLocked &&
                  !parentGroup?.data?.isLocked &&
                  hasModifiedBuiltinPorts(targetNode.data, false) && (
                    <button
                      type="button"
                      onClick={() => {
                        resetBuiltinPorts(menu.nodeId)
                        onClose()
                      }}
                      className={itemClass}
                    >
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <RotateCcw size={13} className="text-amber-500 shrink-0" /> Restore Default Connection Points
                      </span>
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => {
                    toggleNodeLock([menu.nodeId], !isLocked)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    {isLocked ? <Unlock size={13} className="shrink-0" /> : <Lock size={13} className="shrink-0" />}
                    {isLocked ? 'Unlock Position' : 'Lock Position'}
                  </span>
                </button>
                {!isLocked &&
                  !parentGroup?.data?.isLocked &&
                  (targetNode.data?.entityWidth !== undefined ||
                    targetNode.data?.entityHeight !== undefined) && (
                    <button
                      type="button"
                      onClick={() => {
                        resetEntitySize([menu.nodeId])
                        onClose()
                      }}
                      className={itemClass}
                    >
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <RotateCcw size={13} className="shrink-0" /> Reset Card Size (Auto)
                      </span>
                    </button>
                  )}
              </>
            )}

            {parentGroup ? (
              <>
                {onSelectNode && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNode(parentGroup.id)
                      onClose()
                    }}
                    className={itemClass}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FolderKanban size={13} className="text-amber-600 shrink-0" />
                      <span className="truncate">Select Group &ldquo;{parentGroup.data.label}&rdquo;</span>
                    </span>
                  </button>
                )}
                {canDeleteNode && (
                  <button
                    type="button"
                    onClick={() => {
                      assignNodesToGroup([menu.nodeId], undefined)
                      onClose()
                    }}
                    className={itemClass}
                  >
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <FolderMinus size={13} className="shrink-0" /> Remove from Group
                    </span>
                  </button>
                )}
              </>
            ) : (
              canDeleteNode &&
              existingGroups.length > 0 && (
                <>
                  {existingGroups.slice(0, 3).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        assignNodesToGroup([menu.nodeId], g.id)
                        onClose()
                      }}
                      className={itemClass}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FolderKanban size={13} className="text-amber-600 shrink-0" />
                        <span className="truncate">Add to &ldquo;{g.data.label}&rdquo;</span>
                      </span>
                    </button>
                  ))}
                </>
              )
            )}

            <button
              type="button"
              onClick={() => {
                duplicateSelection(menu.nodeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Files size={13} className="shrink-0" /> {isPlayerEdition ? 'Duplicate as Theory Pin' : 'Duplicate'}
              </span>
              <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                Ctrl+D
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                copySelection(menu.nodeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Copy size={13} className="shrink-0" /> Copy
              </span>
              <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                Ctrl+C
              </span>
            </button>
            {canDeleteNode && (
              <button
                type="button"
                onClick={() => {
                  cutSelection(menu.nodeId)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Scissors size={13} className="shrink-0" /> Cut
                </span>
                <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                  Ctrl+X
                </span>
              </button>
            )}
            {!isPlayerEdition && (
              <button
                type="button"
                onClick={() => {
                  updateNodeData(menu.nodeId, { isHidden: !isHidden }, true)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  {isHidden ? <Eye size={13} className="shrink-0" /> : <EyeOff size={13} className="shrink-0" />}
                  {isHidden ? 'Reveal to Players' : 'Hide from Players'}
                </span>
              </button>
            )}
            {canDeleteNode && (
              <>
                <hr className="my-1 border-slate-200 dark:border-slate-700" />
                <button
                  type="button"
                  onClick={() => {
                    onRequestDeleteNode(menu.nodeId)
                    onClose()
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 whitespace-nowrap text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
                >
                  <Trash2 size={13} className="shrink-0" /> {isPlayerEdition ? 'Delete Theory Pin' : 'Delete Entity'}
                </button>
              </>
            )}
          </>
        )
      }
    }
  } else if (menu?.mode === 'edge') {
    const targetEdge = edges.find((e) => e.id === menu.edgeId)
    if (targetEdge) {
      widthClass = 'w-[284px]'
      const edgeData = targetEdge.data || {}
      menuLabel = `Actions for ${edgeData.label || 'Connection'}`
      const isHidden = Boolean(edgeData.isHidden)
      const hasWaypoints = Boolean(edgeData.waypoints?.length)
      const hasManualLabelPos =
        (edgeData.labelPos?.x || 0) !== 0 || (edgeData.labelPos?.y || 0) !== 0
      const hasCustomEndpoints = Boolean(
        edgeData.sourceAnchor ||
          edgeData.targetAnchor ||
          edgeData.sourceLoreSection ||
          edgeData.targetLoreSection ||
          targetEdge.sourceHandle?.startsWith('cp-') ||
          targetEdge.targetHandle?.startsWith('cp-')
      )
      const hasLabelOrVerb = Boolean(edgeData.label?.trim() || edgeData.metaVerb)
      const canModifyEdge = !isPlayerEdition || Boolean(edgeData.isPlayerCreated)
      const edgeProxyParentId = makeEdgeProxyParentId(menu.edgeId)
      const curDirection: EdgeDirection = edgeData.direction || 'none'
      const curLineStyle = edgeData.lineStyle || 'solid'
      const curPathStyle = edgeData.pathStyle || 'smooth'
      const curColor = edgeData.color || '#94a3b8'
      const resolveEndpointLabel = (endpointId: string, loreSection?: LoreSectionKey) => {
        let baseLabel = 'Entity'
        if (endpointId.startsWith('proxy-')) {
          const parentEdge = edges.find((e) => e.id === endpointId.slice(6))
          baseLabel =
            parentEdge?.data?.label?.trim() ||
            getMetaLinkVerbSpec(parentEdge?.data?.metaVerb, customMetaVerbs)?.label ||
            'Label Anchor'
        } else {
          baseLabel = nodes.find((n) => n.id === endpointId)?.data?.label || 'Entity'
        }
        return loreSection
          ? `${baseLabel} · ${LORE_SECTION_META[loreSection].shortLabel}`
          : baseLabel
      }
      const sourceDisplayLabel = resolveEndpointLabel(
        targetEdge.source,
        edgeData.sourceLoreSection
      )
      const targetDisplayLabel = resolveEndpointLabel(
        targetEdge.target,
        edgeData.targetLoreSection
      )
      const lorePinSections: LoreSectionKey[] = !isPlayerEdition
        ? ['public', 'rumors', 'party', 'dm']
        : canModifyEdge
          ? ['public', 'rumors', 'party']
          : ['party']
      const visiblePortalLinks = (edgeData.portalLinks || []).filter(
        (pl) =>
          !(isPlayerEdition && pl.dmOnly) &&
          (!isPlayerEdition ||
            pl.targetSubMapId === '__overmap__' ||
            subMaps[pl.targetSubMapId]?.playerVisible !== false)
      )
      const allMetaVerbs = getAllMetaLinkVerbs(customMetaVerbs)
      const hasAnyReset =
        hasManualLabelPos ||
        (hasLabelOrVerb && hasModifiedLabelBuiltinPorts(edgeData)) ||
        hasWaypoints ||
        hasCustomEndpoints

      bodyContent = (
        <>
          {/* Header: Inline Label Input + DM Secret Pill + Source -> Target + Flip */}
          <div className="border-b border-slate-100 dark:border-slate-700/70 mb-0.5">
            <div className="px-2.5 pt-1.5 pb-1 flex items-center justify-between gap-1.5">
              {canModifyEdge ? (
                <input
                  ref={edgeLabelInputRef}
                  type="text"
                  aria-label="Connection label"
                  placeholder="Label connection…"
                  value={edgeLabelDraft}
                  onFocus={() => {
                    edgeLabelHistoryPushedRef.current = false
                  }}
                  onBlur={() => {
                    edgeLabelHistoryPushedRef.current = false
                  }}
                  onChange={(e) => {
                    const nextVal = e.target.value
                    setEdgeLabelDraft(nextVal)
                    if (!edgeLabelHistoryPushedRef.current) {
                      pushHistory(true)
                      edgeLabelHistoryPushedRef.current = true
                    }
                    updateEdgeData(menu.edgeId, { label: nextVal }, false)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      e.stopPropagation()
                      e.nativeEvent.stopImmediatePropagation()
                      edgeLabelHistoryPushedRef.current = false
                      requestAnimationFrame(() => onClose())
                    }
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  title="Type to rename connection (Enter to close)"
                  className="flex-1 min-w-0 bg-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-500 rounded px-1.5 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none transition-colors"
                />
              ) : (
                <span className="flex-1 min-w-0 px-1 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {edgeData.label || 'Connection'}
                </span>
              )}
              {!isPlayerEdition && (
                <button
                  type="button"
                  aria-pressed={isHidden}
                  title={isHidden ? 'Reveal connection to Players' : 'Hide connection from Players (DM Secret)'}
                  onClick={() => updateEdgeData(menu.edgeId, { isHidden: !isHidden }, true)}
                  className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                    isHidden
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <EyeOff size={10} aria-hidden="true" />
                  <span>{isHidden ? 'DM Hidden' : 'Secret'}</span>
                </button>
              )}
            </div>
            <div className="px-2.5 pb-1.5 flex items-center justify-between gap-1.5">
              <div
                title={`${sourceDisplayLabel} → ${targetDisplayLabel}`}
                className="flex items-center gap-1 min-w-0 flex-1 text-[10px] text-slate-500 dark:text-slate-400"
              >
                <span className="truncate max-w-[100px]">{sourceDisplayLabel}</span>
                <ArrowRight size={10} className="shrink-0 opacity-70" aria-hidden="true" />
                <span className="truncate max-w-[100px]">{targetDisplayLabel}</span>
              </div>
              {canModifyEdge && (
                <button
                  type="button"
                  title="Swap Source & Target"
                  onClick={() => reverseEdgeDirection(menu.edgeId)}
                  className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/90 hover:bg-sky-50 dark:hover:bg-slate-700 text-[9.5px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                >
                  <ArrowLeftRight size={10} aria-hidden="true" />
                  <span>Flip</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Style: Color, Direction, Line Style, Curve Style */}
          {canModifyEdge && (
            <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-700/70 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                  Style
                </span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <span className="text-[9.5px] font-mono text-slate-400 uppercase">
                    {curColor}
                  </span>
                  <input
                    type="color"
                    aria-label="Connection line color"
                    title="Change connection line color"
                    value={normalizeHexColor(curColor) || '#94a3b8'}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => {
                      e.stopPropagation()
                      pushHistory(true)
                    }}
                    onChange={(e) =>
                      updateEdgeData(
                        menu.edgeId,
                        { color: e.target.value, preset: undefined },
                        false
                      )
                    }
                    className="dcc-color-swatch w-5 h-4 rounded border border-slate-300 dark:border-slate-600 cursor-pointer bg-transparent p-0"
                  />
                </label>
              </div>
              <div className="grid grid-cols-4 gap-1" role="group" aria-label="Arrow direction">
                {(
                  [
                    { val: 'none', text: '—', label: 'No arrowhead' },
                    { val: 'forward', text: 'A → B', label: 'Arrow A to B' },
                    { val: 'reverse', text: 'A ← B', label: 'Arrow B to A' },
                    { val: 'bidirectional', text: 'A ↔ B', label: 'Bidirectional arrows' }
                  ] as Array<{ val: EdgeDirection; text: string; label: string }>
                ).map((opt) => {
                  const active = curDirection === opt.val
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      aria-label={opt.label}
                      aria-pressed={active}
                      onClick={() => updateEdgeData(menu.edgeId, { direction: opt.val }, true)}
                      className={`py-0.5 min-h-6 rounded border text-[10px] font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {opt.text}
                    </button>
                  )
                })}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="grid grid-cols-3 gap-0.5 flex-1" role="group" aria-label="Line style">
                  {(['solid', 'dashed', 'dotted'] as const).map((lineKey) => {
                    const active = curLineStyle === lineKey
                    return (
                      <button
                        key={lineKey}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          updateEdgeData(
                            menu.edgeId,
                            { lineStyle: lineKey, preset: undefined },
                            true
                          )
                        }
                        className={`px-1 py-0.5 min-h-6 rounded border text-[9.5px] font-semibold capitalize cursor-pointer transition-colors ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {lineKey}
                      </button>
                    )
                  })}
                </div>
                <div className="grid grid-cols-2 gap-0.5 w-[104px] shrink-0" role="group" aria-label="Curve style">
                  {(['smooth', 'straight'] as const).map((pathKey) => {
                    const active = curPathStyle === pathKey
                    return (
                      <button
                        key={pathKey}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateEdgeData(menu.edgeId, { pathStyle: pathKey }, true)}
                        className={`px-1 py-0.5 min-h-6 rounded border text-[9.5px] font-semibold capitalize cursor-pointer transition-colors ${
                          active
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {pathKey}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Untruncated Wire Style Preset Chips */}
          {canModifyEdge && connectionPresets.length > 0 && (
            <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-700/70 flex flex-col gap-1">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                Wire Style (Presets)
              </span>
              <div className="flex flex-wrap gap-1">
                {connectionPresets.map((preset) => {
                  const active = edgeData.preset === preset.label
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      aria-pressed={active}
                      title={`Apply preset "${preset.label}"`}
                      onClick={() => {
                        const currentTrimmed = (edgeData.label || '').trim()
                        const shouldReplaceLabel =
                          !currentTrimmed ||
                          connectionPresets.some(
                            (p) => p.label.toLowerCase() === currentTrimmed.toLowerCase()
                          )
                        const nextLabel = shouldReplaceLabel ? preset.label : edgeData.label
                        const nextDirection: EdgeDirection = edgeData.metaVerb
                          ? preset.direction && preset.direction !== 'none'
                            ? preset.direction
                            : 'forward'
                          : preset.direction || 'none'
                        updateEdgeData(
                          menu.edgeId,
                          {
                            label: nextLabel,
                            preset: preset.label,
                            color: preset.color,
                            lineStyle: preset.lineStyle,
                            thickness: preset.thickness,
                            direction: nextDirection
                          },
                          true
                        )
                        if (shouldReplaceLabel) {
                          setEdgeLabelDraft(preset.label)
                        }
                      }}
                      className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: active ? '#ffffff' : preset.color }}
                      />
                      <span className="truncate max-w-24">{preset.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Semantic Verb Chips (DM-only, Sync Style Toggle, Click Active to Clear) */}
          {canModifyEdge && !isPlayerEdition && (
            <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-700/70 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                  Semantic Verb
                </span>
                <div className="flex items-center gap-2">
                  <label
                    className="inline-flex items-center gap-1 text-[9.5px] font-medium text-slate-500 dark:text-slate-300 cursor-pointer select-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={edgeSyncVerbStyle}
                      onChange={(e) => setEdgeSyncVerbStyle(e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                      className="rounded border-purple-300 dark:border-purple-700 accent-purple-600 w-3 h-3"
                    />
                    <span>Sync style</span>
                  </label>
                  {edgeData.metaVerb && (
                    <button
                      type="button"
                      onClick={() => updateEdgeData(menu.edgeId, { metaVerb: undefined }, true)}
                      className="text-[9.5px] font-semibold text-purple-600 dark:text-purple-300 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {allMetaVerbs.map((spec) => {
                  const active = edgeData.metaVerb === spec.verb
                  return (
                    <button
                      key={spec.verb}
                      type="button"
                      aria-pressed={active}
                      title={active ? `Remove "${spec.label}" verb` : spec.description}
                      onClick={() => {
                        if (active) {
                          updateEdgeData(menu.edgeId, { metaVerb: undefined }, true)
                          return
                        }
                        updateEdgeData(
                          menu.edgeId,
                          {
                            metaVerb: spec.verb,
                            ...(edgeSyncVerbStyle
                              ? {
                                  color: spec.color,
                                  lineStyle: spec.lineStyle,
                                  direction: 'forward'
                                }
                              : curDirection === 'none'
                                ? { direction: 'forward' }
                                : {})
                          },
                          true
                        )
                      }}
                      className={`px-1.5 py-0.5 rounded border text-[9.5px] font-bold inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
                        active
                          ? 'text-white'
                          : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                      style={
                        active
                          ? { backgroundColor: spec.color, borderColor: spec.color }
                          : { borderLeftWidth: 2.5, borderLeftColor: spec.color }
                      }
                    >
                      <span aria-hidden="true">{spec.shortSymbol}</span>
                      <span>{spec.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Pin Lore Box Pills */}
          <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-700/70 flex flex-col gap-1">
            <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
              Pin Lore Box
            </span>
            <div
              className={`grid gap-1 ${
                lorePinSections.length >= 4
                  ? 'grid-cols-2'
                  : lorePinSections.length === 3
                    ? 'grid-cols-3'
                    : lorePinSections.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1'
              }`}
            >
              {lorePinSections.map((sec) => {
                const pinned = isEdgeLoreCalloutVisible(targetEdge, sec, isPlayerEdition)
                const hasNote = Boolean(
                  sec === 'public'
                    ? edgeData.publicNotes?.trim()
                    : sec === 'rumors'
                      ? edgeData.rumorsNotes?.trim()
                      : sec === 'party'
                        ? edgeData.partyNotes?.trim()
                        : edgeData.dmNotes?.trim()
                )
                const SecIcon =
                  sec === 'public'
                    ? Globe
                    : sec === 'rumors'
                      ? MessageCircleQuestion
                      : sec === 'party'
                        ? MessageSquareText
                        : VenetianMask
                const secLabel =
                  sec === 'public'
                    ? 'Public'
                    : sec === 'rumors'
                      ? 'Rumors'
                      : sec === 'party'
                        ? 'Party'
                        : 'DM Secret'
                const activeCls =
                  sec === 'public'
                    ? 'bg-sky-600 text-white border-sky-500'
                    : sec === 'rumors'
                      ? 'bg-teal-600 text-white border-teal-500'
                      : sec === 'party'
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-amber-500 text-slate-950 border-amber-400'
                const dotCls =
                  sec === 'public'
                    ? pinned
                      ? 'bg-white'
                      : 'bg-sky-500'
                    : sec === 'rumors'
                      ? pinned
                        ? 'bg-white'
                        : 'bg-teal-500'
                      : sec === 'party'
                        ? pinned
                          ? 'bg-white'
                          : 'bg-indigo-500'
                        : pinned
                          ? 'bg-slate-900'
                          : 'bg-amber-500'
                return (
                  <button
                    key={sec}
                    type="button"
                    aria-pressed={pinned}
                    title={
                      pinned
                        ? `Unpin ${secLabel} Lore Box from map`
                        : `Pin ${secLabel} Lore Box onto map`
                    }
                    onClick={() => toggleLoreCallout(edgeProxyParentId, sec)}
                    className={`px-1.5 py-1 min-h-6 rounded border text-[9.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      pinned
                        ? activeCls
                        : 'bg-slate-50 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    <SecIcon size={11} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{secLabel}</span>
                    {hasNote && (
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* One-Shot Canvas Actions */}
          {!isPlayerEdition && onSpotlightEdge && (
            <button
              type="button"
              onClick={() => {
                onSpotlightEdge(menu.edgeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold">
                <Sparkles size={13} /> Spotlight on Player Screen
              </span>
            </button>
          )}
          {canModifyEdge && (
            <>
              <button
                type="button"
                onClick={() => {
                  addWaypoint(menu.edgeId, menu.flowX, menu.flowY)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2">
                  <GitCommitHorizontal size={13} /> Add Anchor Point Here
                </span>
              </button>
              {hasLabelOrVerb && onStartAttachMetaLink && (
                <button
                  type="button"
                  onClick={() => {
                    onStartAttachMetaLink(menu.edgeId)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <Link2 size={13} className="text-sky-500" /> Attach Meta-Link / Influence Here…
                  </span>
                </button>
              )}
              {hasLabelOrVerb && (
                <button
                  type="button"
                  onClick={() => {
                    addEdgeLabelPort(menu.edgeId, menu.labelAnchor)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <CircleDot size={13} className="text-amber-500" /> Add Connection Point on Label
                  </span>
                </button>
              )}
            </>
          )}

          {/* Existing Portal Quick-Jump Chips + Add Portal */}
          {visiblePortalLinks.length > 0 && (
            <div className="px-2.5 py-1 flex flex-wrap gap-1 border-t border-slate-100 dark:border-slate-700/70 mt-0.5">
              {visiblePortalLinks.map((pl) => {
                const sm =
                  pl.targetSubMapId !== '__overmap__' ? subMaps[pl.targetSubMapId] : undefined
                const titleText =
                  pl.label ||
                  (pl.targetSubMapId === '__overmap__'
                    ? 'Overmap'
                    : sm?.title || pl.targetSubMapId)
                return (
                  <button
                    key={pl.id}
                    type="button"
                    title={`Jump to ${titleText}`}
                    onClick={() => {
                      window.dispatchEvent(
                        new CustomEvent('dcc:warp-portal', {
                          detail: {
                            targetSubMapId: pl.targetSubMapId,
                            targetNodeId: pl.targetNodeId
                          }
                        })
                      )
                      onClose()
                    }}
                    className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-700/70 text-[10px] font-semibold text-indigo-700 dark:text-indigo-200 inline-flex items-center gap-1 cursor-pointer max-w-full"
                  >
                    <ArrowUpRight size={10} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{titleText}</span>
                  </button>
                )
              })}
            </div>
          )}
          {canModifyEdge && !isPlayerEdition && onRequestAddPortalChip && (
            <button
              type="button"
              onClick={() => {
                onRequestAddPortalChip({ kind: 'edge', id: menu.edgeId })
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <Compass size={13} className="text-indigo-500" /> Add Portal Chip to Sub-Map…
              </span>
            </button>
          )}

          {/* Conditional Resets */}
          {canModifyEdge && hasAnyReset && (
            <>
              <hr className="my-1 border-slate-200 dark:border-slate-700" />
              {hasManualLabelPos && (
                <button
                  type="button"
                  onClick={() => {
                    updateEdgeData(menu.edgeId, { labelPos: undefined }, true)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} className="text-amber-500" /> Reset Label Position
                  </span>
                </button>
              )}
              {hasLabelOrVerb && hasModifiedLabelBuiltinPorts(edgeData) && (
                <button
                  type="button"
                  onClick={() => {
                    resetEdgeLabelBuiltinPorts(menu.edgeId)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} className="text-amber-500" /> Restore Default Label Points
                  </span>
                </button>
              )}
              {hasWaypoints && (
                <button
                  type="button"
                  onClick={() => {
                    clearWaypoints(menu.edgeId)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} /> Reset Curve Routing
                  </span>
                </button>
              )}
              {hasCustomEndpoints && (
                <button
                  type="button"
                  onClick={() => {
                    resetEdgeEndpointAnchors(menu.edgeId)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} /> Reset Endpoint Positions
                  </span>
                </button>
              )}
            </>
          )}

          {/* Footer */}
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          {canModifyEdge ? (
            <button
              type="button"
              onClick={() => {
                onRequestDeleteEdge(menu.edgeId)
                onClose()
              }}
              className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
            >
              <Trash2 size={13} /> {isPlayerEdition ? 'Delete Theory Link' : 'Delete Connection'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onSelectEdge?.(menu.edgeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-semibold">
                <MessageSquareText size={13} /> Open Party Notes in Inspector
              </span>
            </button>
          )}
        </>
      )
    }
  } else if (menu?.mode === 'edge-anchor') {
    const targetEdge = edges.find((e) => e.id === menu.edgeId)
    const waypoints = targetEdge?.data?.waypoints || []
    const wpIndex = waypoints.findIndex((w) => w.id === menu.waypointId)
    const canModifyEdge = Boolean(
      targetEdge && (!isPlayerEdition || targetEdge.data?.isPlayerCreated)
    )
    if (targetEdge && wpIndex >= 0 && canModifyEdge) {
      widthClass = 'w-60'
      const isStraightCurve = targetEdge.data?.pathStyle === 'straight'
      menuLabel = `Curve Anchor ${wpIndex + 1} Options`
      bodyContent = (
        <>
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/70 mb-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Curve Anchor {wpIndex + 1} of {waypoints.length}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {targetEdge.data?.label || 'Connection'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              insertWaypointAdjacent(menu.edgeId, menu.waypointId, 'before')
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Plus size={13} className="text-blue-500" /> Insert Anchor Before
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              insertWaypointAdjacent(menu.edgeId, menu.waypointId, 'after')
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Plus size={13} className="text-blue-500" /> Insert Anchor After
            </span>
          </button>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <div className="px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Align Anchor
          </div>
          <button
            type="button"
            onClick={() => {
              alignWaypoint(menu.edgeId, menu.waypointId, 'horizontal')
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <AlignHorizontalJustifyCenter size={13} /> Align Horizontally
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              alignWaypoint(menu.edgeId, menu.waypointId, 'vertical')
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <AlignVerticalJustifyCenter size={13} /> Align Vertically
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              alignWaypoint(menu.edgeId, menu.waypointId, 'line')
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Minus size={13} /> Snap to Straight Line
            </span>
          </button>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              updateEdgeData(
                menu.edgeId,
                { pathStyle: isStraightCurve ? 'smooth' : 'straight' },
                true
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Spline size={13} />
              {isStraightCurve ? 'Switch to Smooth Curve' : 'Switch to Straight Segments'}
            </span>
          </button>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              removeWaypoint(menu.edgeId, menu.waypointId)
              onClose()
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center justify-between gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Trash2 size={13} /> Delete This Anchor
            </span>
            <span className="text-[10px] opacity-75" aria-hidden="true">
              Alt+Click
            </span>
          </button>
          {waypoints.length > 1 && (
            <button
              type="button"
              onClick={() => {
                clearWaypoints(menu.edgeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <RotateCcw size={13} /> Reset Curve Routing
              </span>
            </button>
          )}
        </>
      )
    }
  } else if (menu?.mode === 'edge-endpoint') {
    const targetEdge = edges.find((e) => e.id === menu.edgeId)
    const hostId = targetEdge
      ? menu.which === 'source'
        ? targetEdge.source
        : targetEdge.target
      : ''
    const isProxyHost = hostId.startsWith('proxy-')
    const hostParentEdge = isProxyHost ? edges.find((e) => e.id === hostId.slice(6)) : undefined
    const hostNode = !isProxyHost ? nodes.find((n) => n.id === hostId) : undefined
    const endpointLoreSection = targetEdge
      ? menu.which === 'source'
        ? targetEdge.data?.sourceLoreSection
        : targetEdge.data?.targetLoreSection
      : undefined
    const hasHost = Boolean(
      targetEdge &&
        (hostNode || (hostParentEdge && (hostParentEdge.data?.label || endpointLoreSection)))
    )
    const canModifyEdge = Boolean(
      hasHost && (!isPlayerEdition || targetEdge?.data?.isPlayerCreated)
    )
    if (targetEdge && canModifyEdge) {
      widthClass = 'w-64'
      const whichLabel = menu.which === 'source' ? 'Source Endpoint' : 'Target Endpoint'
      const handleId =
        menu.which === 'source' ? targetEdge.sourceHandle : targetEdge.targetHandle
      const explicitAnchor =
        menu.which === 'source' ? targetEdge.data?.sourceAnchor : targetEdge.data?.targetAnchor
      const fallbackSide: PerimeterSide = menu.which === 'source' ? 'right' : 'left'
      const isAttachedToVisibleLoreBox = Boolean(
        endpointLoreSection &&
          (hostParentEdge
            ? isEdgeLoreCalloutVisible(hostParentEdge, endpointLoreSection, isPlayerEdition)
            : hostNode &&
              isLoreCalloutVisible(
                hostNode,
                endpointLoreSection,
                isPlayerEdition,
                activeMapStack.length > 0
              ))
      )
      const attachedLoreCfg =
        isAttachedToVisibleLoreBox && endpointLoreSection
          ? hostParentEdge
            ? hostParentEdge.data?.loreCallouts?.[endpointLoreSection]
            : hostNode?.data?.loreCallouts?.[endpointLoreSection]
          : undefined
      const resolved = resolveEffectiveEdgePerimeterAnchor({
        handleId,
        explicitAnchor,
        nodeData: isAttachedToVisibleLoreBox ? undefined : hostNode?.data,
        edgeLabelData: isAttachedToVisibleLoreBox ? undefined : hostParentEdge?.data,
        loreCalloutConfig: attachedLoreCfg,
        fallbackSide
      })
      const geom = isAttachedToVisibleLoreBox && endpointLoreSection
        ? (hostParentEdge
            ? buildEdgeLoreCalloutBorderGeometry(
                hostParentEdge,
                endpointLoreSection,
                nodes,
                edges,
                { hideSecrets: isPlayerEdition, getLabelSize: getMeasuredEdgeLabelSize }
              )
            : buildLoreCalloutBorderGeometry(hostNode!, endpointLoreSection)) ||
          (hostParentEdge
            ? buildEdgeProxyBorderGeometry(hostParentEdge, nodes, edges, {
                hideSecrets: isPlayerEdition,
                getLabelSize: getMeasuredEdgeLabelSize
              })
            : buildNodeBorderGeometry(hostNode!, edges))
        : hostParentEdge
          ? buildEdgeProxyBorderGeometry(hostParentEdge, nodes, edges, {
              hideSecrets: isPlayerEdition,
              getLabelSize: getMeasuredEdgeLabelSize
            })
          : buildNodeBorderGeometry(hostNode!, edges)
      const currentPt = resolvePerimeterAnchorPoint(resolved.anchor, geom, 0)
      const activePorts = isAttachedToVisibleLoreBox
        ? resolveActiveLoreBoxPorts(attachedLoreCfg)
        : hostParentEdge
          ? resolveActiveEdgeLabelPorts(hostParentEdge.data)
          : resolveActivePerimeterPorts(
              hostNode!.data,
              hostNode!.type === 'groupRegion' || Boolean(hostNode!.data?.isGroup)
            )
      let closestPort = null as (typeof activePorts)[number] | null
      let closestDist = Infinity
      for (const port of activePorts) {
        const portPt = resolvePerimeterAnchorPoint({ side: port.side, offset: port.offset }, geom, 0)
        const dist = Math.hypot(portPt.x - currentPt.x, portPt.y - currentPt.y)
        if (dist < closestDist) {
          closestDist = dist
          closestPort = port
        }
      }
      const canSnapToClosestPort = Boolean(
        closestPort && (closestPort.id !== resolved.customPort?.id || closestDist > 4)
      )
      const hasAnyCustomEndpoint = Boolean(
        targetEdge.data?.sourceAnchor ||
          targetEdge.data?.targetAnchor ||
          targetEdge.data?.sourceLoreSection ||
          targetEdge.data?.targetLoreSection ||
          targetEdge.sourceHandle?.startsWith('cp-') ||
          targetEdge.targetHandle?.startsWith('cp-')
      )
      const hostDisplayLabel = isAttachedToVisibleLoreBox && endpointLoreSection
        ? `${
            hostParentEdge
              ? hostParentEdge.data?.label || 'Connection'
              : hostNode?.data?.label || 'Entity'
          } · ${LORE_SECTION_META[endpointLoreSection].shortLabel} Box`
        : hostParentEdge
          ? `Label "${hostParentEdge.data?.label || 'Connection'}"`
          : hostNode?.data?.label || 'Entity'

      menuLabel = `${whichLabel} Options`
      bodyContent = (
        <>
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/70 mb-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {whichLabel}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate font-medium">
              {hostDisplayLabel} ·{' '}
              {formatPerimeterAnchorDescription(resolved.anchor, resolved.customPort?.label)}
            </div>
          </div>
          {endpointLoreSection && (hostNode || hostParentEdge) && (
            <button
              type="button"
              onClick={() => {
                updateEdgeData(
                  menu.edgeId,
                  menu.which === 'source'
                    ? { sourceLoreSection: undefined, sourceAnchor: undefined }
                    : { targetLoreSection: undefined, targetAnchor: undefined },
                  true
                )
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-semibold">
                <MapPin size={13} />{' '}
                {hostParentEdge ? 'Move Endpoint to Parent Connection' : 'Move Endpoint to Parent Card'}
              </span>
            </button>
          )}
          <button
            type="button"
            disabled={!resolved.isExplicitOrCustom}
            onClick={() => {
              updateEdgeEndpointAnchor(menu.edgeId, menu.which, { anchor: null }, true)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <RotateCcw size={13} /> Reset to Default Side
            </span>
          </button>
          {closestPort && (
            <button
              type="button"
              disabled={!canSnapToClosestPort}
              onClick={() => {
                updateEdgeEndpointAnchor(
                  menu.edgeId,
                  menu.which,
                  {
                    anchor: { side: closestPort.side, offset: closestPort.offset },
                    customPortId:
                      !isAttachedToVisibleLoreBox &&
                      !hostParentEdge &&
                      isBuiltinPerimeterPortId(closestPort.id)
                        ? undefined
                        : closestPort.id
                  },
                  true
                )
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 truncate">
                <Crosshair size={13} className="text-amber-500 shrink-0" />
                <span className="truncate">
                  Snap to Closest Port ({resolvePortDisplayName(closestPort)})
                </span>
              </span>
            </button>
          )}
          {!resolved.customPort && (
            <button
              type="button"
              onClick={() => {
                const created =
                  isAttachedToVisibleLoreBox && endpointLoreSection
                    ? addLoreBoxPort(hostId, endpointLoreSection, {
                        side: resolved.anchor.side,
                        offset: resolved.anchor.offset
                      })
                    : hostParentEdge
                      ? addEdgeLabelPort(hostParentEdge.id, {
                          side: resolved.anchor.side,
                          offset: resolved.anchor.offset
                        })
                      : addCustomPort(hostNode!.id, {
                          side: resolved.anchor.side,
                          offset: resolved.anchor.offset
                        })
                if (created) {
                  updateEdgeEndpointAnchor(
                    menu.edgeId,
                    menu.which,
                    {
                      anchor: { side: created.side, offset: created.offset },
                      customPortId: created.id
                    },
                    false
                  )
                }
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <CircleDot size={13} className="text-amber-500" /> Create Custom Port Here
              </span>
            </button>
          )}
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              reverseEdgeDirection(menu.edgeId)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <ArrowLeftRight size={13} /> Swap Source &amp; Target
            </span>
          </button>
          {hasAnyCustomEndpoint && (
            <button
              type="button"
              onClick={() => {
                resetEdgeEndpointAnchors(menu.edgeId)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <RotateCcw size={13} /> Reset Both Endpoints
              </span>
            </button>
          )}
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              onRequestDeleteEdge(menu.edgeId)
              onClose()
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
          >
            <Trash2 size={13} /> {isPlayerEdition ? 'Delete Theory Link' : 'Delete Connection'}
          </button>
        </>
      )
    }
  } else if (menu?.mode === 'pane') {
    menuLabel = 'Canvas Actions'
    widthClass = 'w-[276px]'
    const paneTypes = [
      ...QUICK_ENTITY_TYPES,
      ...customEntityTypes.map((c) => ({ type: c.label, label: c.label }))
    ]
    const resolveTypeColor = (type: string) =>
      BUILTIN_TYPE_COLORS[type] ||
      customEntityTypes.find((c) => c.label === type)?.color ||
      '#6366f1'
    bodyContent = (
      <>
        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-700/70 mb-1">
          Canvas Actions
        </div>
        <div className="px-2 pb-1 grid grid-cols-2 gap-1">
          {paneTypes.map((t) => {
            const dotColor = resolveTypeColor(t.type)
            return (
              <button
                key={t.type}
                type="button"
                title={`Add ${t.label} here`}
                onClick={() => {
                  addNode({
                    id: crypto.randomUUID(),
                    type: 'entity',
                    position: { x: menu.flowX - 95, y: menu.flowY - 24 },
                    data: { label: `New ${t.type}`, entityType: t.type }
                  })
                  onClose()
                }}
                className="px-2 py-1.5 rounded-md text-left text-[11px] font-semibold flex items-center gap-1.5 text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-800/55 hover:bg-blue-50 dark:hover:bg-blue-950/50 border border-slate-200/70 dark:border-slate-700/70 cursor-pointer transition-colors min-w-0"
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: dotColor }}
                />
                <span className="truncate">{t.label}</span>
              </button>
            )
          })}
        </div>
        <hr className="my-1 border-slate-200 dark:border-slate-700" />
        <button
          type="button"
          onClick={() => {
            addNode({
              id: crypto.randomUUID(),
              type: 'groupRegion',
              position: { x: menu.flowX - 180, y: menu.flowY - 120 },
              data: {
                label: 'New Group',
                entityType: 'Group',
                isGroup: true,
                groupWidth: 360,
                groupHeight: 240,
                hasBackground: true,
                groupColor: 'blue',
                groupOpacity: 0.14,
                groupBorderStyle: 'solid',
                groupShape: 'rounded'
              }
            })
            onClose()
          }}
          className={itemClass}
        >
          <span className="flex items-center gap-2 font-medium">
            <FolderKanban size={13} className="text-sky-500" /> Add Group Frame Here
          </span>
        </button>
        {!isPlayerEdition && onRequestAddPortalNode && (
          <button
            type="button"
            onClick={() => {
              onRequestAddPortalNode({ x: menu.flowX, y: menu.flowY })
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-semibold">
              <Compass size={13} className="text-indigo-500" /> Add Cross-Map Portal Node…
            </span>
          </button>
        )}
        <button
          type="button"
          disabled={!clipboard || clipboard.nodes.length === 0}
          onClick={() => {
            pasteClipboard({ x: menu.flowX, y: menu.flowY })
            onClose()
          }}
          className={itemClass}
        >
          <span className="flex items-center gap-2">
            <ClipboardPaste size={13} /> Paste Here
          </span>
          <span className="text-[10px] text-slate-400" aria-hidden="true">
            Ctrl+V
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            onFitView()
            onClose()
          }}
          className={itemClass}
        >
          <span className="flex items-center gap-2">
            <Maximize2 size={13} /> Fit Entire Map
          </span>
        </button>
        <hr className="my-1 border-slate-200 dark:border-slate-700" />
        <div className="px-3 py-1.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Drag Snap
            </span>
            <span className="text-[10px] text-slate-400" aria-hidden="true">
              G · Alt-Drag
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {DRAG_SNAP_OPTIONS.map((opt: DragSnapOption) => {
              const activeOpt: DragSnapOption = dragSnapEnabled ? dragSnapSize : 0
              const isSelected = activeOpt === opt
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={isSelected}
                  title={`Set drag jump distance to ${DRAG_SNAP_LABELS[opt].full}`}
                  onClick={() => {
                    setDragSnapOption(opt)
                    onClose()
                  }}
                  className={`px-1.5 py-1 min-h-6 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {DRAG_SNAP_LABELS[opt].short}
                </button>
              )
            })}
          </div>
        </div>
      </>
    )
  } else if (menu?.mode === 'lore-callout') {
    const isEdgeParent = isEdgeProxyParentId(menu.parentId)
    const parentEdge = isEdgeParent
      ? edges.find((e) => e.id === getEdgeIdFromProxyParentId(menu.parentId))
      : undefined
    const parentNode = !isEdgeParent ? nodes.find((n) => n.id === menu.parentId) : undefined
    if (parentEdge || parentNode) {
      const sectionMeta = LORE_SECTION_META[menu.section]
      const callout = parentEdge
        ? parentEdge.data?.loreCallouts?.[menu.section]
        : parentNode?.data?.loreCallouts?.[menu.section]
      const showTether = callout?.showTether !== false
      const isParentLocked = parentNode ? isNodeEffectivelyLocked(parentNode, nodes) : false
      const canModify =
        !isParentLocked &&
        (!isPlayerEdition ||
          menu.section === 'party' ||
          Boolean(parentEdge?.data?.isPlayerCreated || parentNode?.data?.isPlayerCreated))
      const parentTitle = parentEdge
        ? parentEdge.data?.label || 'Connection'
        : parentNode?.data?.label || 'Entity'

      menuLabel = `${sectionMeta.shortLabel} Box Actions`
      bodyContent = (
        <>
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/70 mb-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Pinned {sectionMeta.shortLabel} Box
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate font-medium">
              {parentTitle}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedLoreBoxId(null)
              setSelectedLoreTetherId(null)
              if (parentEdge) {
                onSelectEdge?.(parentEdge.id)
              } else if (parentNode) {
                setNodes(nodes.map((n) => ({ ...n, selected: n.id === parentNode.id })))
                onSelectNode?.(parentNode.id)
              }
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <MousePointerClick size={13} className="text-sky-500 shrink-0" />
              <span>{parentEdge ? 'Select Parent Connection' : 'Select Parent Card'}</span>
            </span>
          </button>
          {canModify && !isPlayerView && activeSnapshotId === null && (
            <>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('dcc:edit-lore-box', {
                      detail: {
                        parentId: menu.parentId,
                        section: menu.section,
                        focusField: 'body'
                      }
                    })
                  )
                  closeWithoutFocusRestore()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Edit3 size={13} className="text-sky-500 shrink-0" />
                  <span>Edit Lore Text Inline</span>
                </span>
                <span className="text-[10px] text-slate-400 shrink-0" aria-hidden="true">
                  Dbl-Click
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('dcc:edit-lore-box', {
                      detail: {
                        parentId: menu.parentId,
                        section: menu.section,
                        focusField: 'attribution'
                      }
                    })
                  )
                  closeWithoutFocusRestore()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2 whitespace-nowrap">
                  <Quote size={13} className="text-teal-500 shrink-0" />
                  <span>
                    {callout?.attribution?.trim() ? 'Edit Attribution…' : 'Add Attribution…'}
                  </span>
                </span>
              </button>
              <hr className="my-1 border-slate-200 dark:border-slate-700" />
            </>
          )}
          {canModify && (
            <>
              <button
                type="button"
                onClick={() => {
                  let anchor: PerimeterAnchor = { side: 'right', offset: 0.5 }
                  const geom = parentEdge
                    ? buildEdgeLoreCalloutBorderGeometry(parentEdge, menu.section, nodes, edges, {
                        hideSecrets: isPlayerEdition,
                        getLabelSize: getMeasuredEdgeLabelSize
                      })
                    : parentNode
                      ? buildLoreCalloutBorderGeometry(parentNode, menu.section)
                      : null
                  if (geom && typeof menu.flowX === 'number' && typeof menu.flowY === 'number') {
                    const proj = projectPointToNodePerimeter(menu.flowX, menu.flowY, geom, {
                      magneticSnap: false
                    })
                    anchor = { side: proj.side, offset: proj.offset }
                  }
                  const created = addLoreBoxPort(menu.parentId, menu.section, anchor)
                  if (created) {
                    window.dispatchEvent(
                      new CustomEvent('dcc:announce', {
                        detail: { message: `Added connection point ${resolvePortDisplayName(created)}` }
                      })
                    )
                  }
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2">
                  <CircleDot size={13} className="text-amber-500" /> Add Connection Point Here
                </span>
              </button>
              {hasModifiedLoreBoxBuiltinPorts(callout) && (
                <button
                  type="button"
                  onClick={() => {
                    resetLoreBoxBuiltinPorts(menu.parentId, menu.section)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} className="text-amber-500" /> Restore Default Connection Points
                  </span>
                </button>
              )}
              <hr className="my-1 border-slate-200 dark:border-slate-700" />
              <button
                type="button"
                onClick={() => {
                  updateLoreCalloutConfig(
                    menu.parentId,
                    menu.section,
                    { showTether: !showTether },
                    true
                  )
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2">
                  {showTether ? <Unlink2 size={13} /> : <Link2 size={13} />}
                  <span>{showTether ? 'Hide Leader Line' : 'Show Leader Line'}</span>
                </span>
              </button>
              {showTether && (
                <button
                  type="button"
                  onClick={() => {
                    updateLoreCalloutConfig(
                      menu.parentId,
                      menu.section,
                      {
                        tetherPathStyle:
                          callout?.tetherPathStyle === 'straight' ? 'curved' : 'straight'
                      },
                      true
                    )
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <Spline size={13} />
                    <span>
                      {callout?.tetherPathStyle === 'straight'
                        ? 'Switch to Smooth Curve'
                        : 'Switch to Straight Line'}
                    </span>
                  </span>
                </button>
              )}
              {hasCustomLoreTetherRouting(callout) && (
                <button
                  type="button"
                  onClick={() => {
                    resetLoreTetherRouting(menu.parentId, menu.section)
                    onClose()
                  }}
                  className={itemClass}
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw size={13} className="text-sky-500" /> Reset Leader Line
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  resetLoreCalloutPlacement(menu.parentId, menu.section)
                  onClose()
                }}
                className={itemClass}
              >
                <span className="flex items-center gap-2">
                  <RotateCcw size={13} /> Reset Size &amp; Position
                </span>
              </button>
              <hr className="my-1 border-slate-200 dark:border-slate-700" />
              <button
                type="button"
                onClick={() => {
                  toggleLoreCallout(menu.parentId, menu.section, false)
                  onClose()
                }}
                className={`${itemClass} text-red-600 dark:text-red-400`}
              >
                <span className="flex items-center gap-2">
                  <EyeOff size={13} /> Hide Box From Map
                </span>
              </button>
            </>
          )}
        </>
      )
    }
  } else if (menu?.mode === 'lore-tether') {
    const isEdgeParent = isEdgeProxyParentId(menu.parentId)
    const parentEdge = isEdgeParent
      ? edges.find((e) => e.id === getEdgeIdFromProxyParentId(menu.parentId))
      : undefined
    const parentNode = !isEdgeParent ? nodes.find((n) => n.id === menu.parentId) : undefined
    const isParentLocked = parentNode ? isNodeEffectivelyLocked(parentNode, nodes) : false
    const canModify =
      Boolean(parentEdge || parentNode) &&
      !isParentLocked &&
      (!isPlayerEdition ||
        menu.section === 'party' ||
        Boolean(parentEdge?.data?.isPlayerCreated || parentNode?.data?.isPlayerCreated))
    const geo =
      parentEdge || parentNode
        ? resolveLoreTetherGeometry({
            parentNode,
            parentEdge,
            section: menu.section,
            nodes,
            edges,
            hideSecrets: isPlayerEdition,
            getLabelSize: getMeasuredEdgeLabelSize
          })
        : null
    if (geo && canModify) {
      const sectionMeta = LORE_SECTION_META[menu.section]
      const isStraight = geo.cfg.tetherPathStyle === 'straight'
      const curLineStyle: LoreTetherLineStyle = geo.cfg.tetherLineStyle || 'dashed'
      widthClass = 'w-60'
      menuLabel = 'Leader Line Options'
      bodyContent = (
        <>
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/70 mb-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Leader Line
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate font-medium">
              {parentEdge ? parentEdge.data?.label || 'Connection' : parentNode?.data?.label || 'Entity'} ·{' '}
              {sectionMeta.shortLabel} Box
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              addLoreTetherWaypoint(menu.parentId, menu.section, menu.flowX, menu.flowY)
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Plus size={13} className="text-blue-500" /> Add Bend Anchor Here
            </span>
          </button>
          <div className="px-3 py-1.5 flex flex-col gap-1.5 border-t border-slate-100 dark:border-slate-700/70">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Path Shape
            </span>
            <div className="grid grid-cols-2 gap-1">
              {(['curved', 'straight'] as const).map((styleKey) => {
                const active = styleKey === 'straight' ? isStraight : !isStraight
                return (
                  <button
                    key={styleKey}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updateLoreCalloutConfig(
                        menu.parentId,
                        menu.section,
                        { tetherPathStyle: styleKey },
                        true
                      )
                      onClose()
                    }}
                    className={`px-2 py-1 rounded border text-[10px] font-semibold cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {styleKey === 'curved' ? 'Smooth Curve' : 'Straight Line'}
                  </button>
                )
              })}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
              Line Style
            </span>
            <div className="grid grid-cols-3 gap-1">
              {(['dashed', 'solid', 'dotted'] as const).map((lineKey) => {
                const active = curLineStyle === lineKey
                return (
                  <button
                    key={lineKey}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updateLoreCalloutConfig(
                        menu.parentId,
                        menu.section,
                        { tetherLineStyle: lineKey },
                        true
                      )
                      onClose()
                    }}
                    className={`px-1.5 py-1 rounded border text-[10px] font-semibold capitalize cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lineKey}
                  </button>
                )
              })}
            </div>
          </div>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          {geo.canMoveParentEndpoint && (
            <button
              type="button"
              onClick={() => {
                setLoreTetherEndpoint(
                  menu.parentId,
                  menu.section,
                  'parent',
                  geo.isParentLocked
                    ? { anchor: null, portId: null }
                    : { anchor: geo.parentAnchor, portId: geo.parentPort?.id || null },
                  true
                )
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                {geo.isParentLocked ? <Unlock size={13} /> : <Lock size={13} />}
                <span>
                  {geo.isParentLocked
                    ? 'Unlock Parent Endpoint (Auto)'
                    : 'Lock Parent Endpoint Here'}
                </span>
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setLoreTetherEndpoint(
                menu.parentId,
                menu.section,
                'box',
                geo.isBoxLocked
                  ? { anchor: null, portId: null }
                  : { anchor: geo.boxAnchor, portId: geo.boxPort?.id || null },
                true
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              {geo.isBoxLocked ? <Unlock size={13} /> : <Lock size={13} />}
              <span>
                {geo.isBoxLocked ? 'Unlock Box Endpoint (Auto)' : 'Lock Box Endpoint Here'}
              </span>
            </span>
          </button>
          {hasCustomLoreTetherRouting(geo.cfg) && (
            <button
              type="button"
              onClick={() => {
                resetLoreTetherRouting(menu.parentId, menu.section)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <RotateCcw size={13} className="text-sky-500" /> Reset Leader Line
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              updateLoreCalloutConfig(menu.parentId, menu.section, { showTether: false }, true)
              setSelectedLoreTetherId(null)
              onClose()
            }}
            className={`${itemClass} text-red-600 dark:text-red-400`}
          >
            <span className="flex items-center gap-2">
              <Unlink2 size={13} /> Hide Leader Line
            </span>
          </button>
        </>
      )
    }
  } else if (menu?.mode === 'lore-tether-endpoint') {
    const isEdgeParent = isEdgeProxyParentId(menu.parentId)
    const parentEdge = isEdgeParent
      ? edges.find((e) => e.id === getEdgeIdFromProxyParentId(menu.parentId))
      : undefined
    const parentNode = !isEdgeParent ? nodes.find((n) => n.id === menu.parentId) : undefined
    const isParentLocked = parentNode ? isNodeEffectivelyLocked(parentNode, nodes) : false
    const canModify =
      Boolean(parentEdge || parentNode) &&
      !isParentLocked &&
      (!isPlayerEdition ||
        menu.section === 'party' ||
        Boolean(parentEdge?.data?.isPlayerCreated || parentNode?.data?.isPlayerCreated))
    const geo =
      parentEdge || parentNode
        ? resolveLoreTetherGeometry({
            parentNode,
            parentEdge,
            section: menu.section,
            nodes,
            edges,
            hideSecrets: isPlayerEdition,
            getLabelSize: getMeasuredEdgeLabelSize
          })
        : null
    if (geo && canModify) {
      const isParentWhich = menu.which === 'parent'
      const curAnchor = isParentWhich ? geo.parentAnchor : geo.boxAnchor
      const curPort = isParentWhich ? geo.parentPort : geo.boxPort
      const isLockedEndpoint = isParentWhich ? geo.isParentLocked : geo.isBoxLocked
      const geom = isParentWhich ? geo.parentGeom : geo.boxGeom
      const activePorts = isParentWhich
        ? parentEdge
          ? parentEdge.data?.label?.trim()
            ? resolveActiveEdgeLabelPorts(parentEdge.data)
            : []
          : resolveActivePerimeterPorts(
              parentNode!.data,
              parentNode!.type === 'groupRegion' || Boolean(parentNode!.data?.isGroup)
            )
        : resolveActiveLoreBoxPorts(geo.cfg)
      const currentPt = resolvePerimeterAnchorPoint(curAnchor, geom, 0)
      let closestPort = null as (typeof activePorts)[number] | null
      let closestDist = Infinity
      for (const p of activePorts) {
        const pt = resolvePerimeterAnchorPoint({ side: p.side, offset: p.offset }, geom, 0)
        const d = Math.hypot(pt.x - currentPt.x, pt.y - currentPt.y)
        if (d < closestDist) {
          closestDist = d
          closestPort = p
        }
      }
      const canSnap = Boolean(closestPort && (closestPort.id !== curPort?.id || closestDist > 4))
      widthClass = 'w-64'
      menuLabel = isParentWhich ? 'Leader Parent Endpoint' : 'Leader Box Endpoint'
      bodyContent = (
        <>
          <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-700/70 mb-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {menuLabel} ({isLockedEndpoint ? 'Locked' : 'Auto'})
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate font-medium">
              {formatPerimeterAnchorDescription(curAnchor, curPort?.label)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoreTetherEndpoint(
                menu.parentId,
                menu.section,
                menu.which,
                isLockedEndpoint
                  ? { anchor: null, portId: null }
                  : { anchor: curAnchor, portId: curPort?.id || null },
                true
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              {isLockedEndpoint ? <Unlock size={13} /> : <Lock size={13} />}
              <span>
                {isLockedEndpoint ? 'Unlock (Back to Auto)' : 'Lock at Current Point'}
              </span>
            </span>
          </button>
          {closestPort && (
            <button
              type="button"
              disabled={!canSnap}
              onClick={() => {
                setLoreTetherEndpoint(
                  menu.parentId,
                  menu.section,
                  menu.which,
                  {
                    anchor: { side: closestPort!.side, offset: closestPort!.offset },
                    portId: closestPort!.id
                  },
                  true
                )
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2 truncate">
                <Crosshair size={13} className="text-amber-500 shrink-0" />
                <span className="truncate">
                  Snap to Closest Port ({resolvePortDisplayName(closestPort)})
                </span>
              </span>
            </button>
          )}
          {hasCustomLoreTetherRouting(geo.cfg) && (
            <button
              type="button"
              onClick={() => {
                resetLoreTetherRouting(menu.parentId, menu.section)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <RotateCcw size={13} className="text-sky-500" /> Reset Leader Line
              </span>
            </button>
          )}
        </>
      )
    }
  } else if (menu?.mode === 'lore-tether-anchor') {
    const isEdgeParent = isEdgeProxyParentId(menu.parentId)
    const parentEdge = isEdgeParent
      ? edges.find((e) => e.id === getEdgeIdFromProxyParentId(menu.parentId))
      : undefined
    const parentNode = !isEdgeParent ? nodes.find((n) => n.id === menu.parentId) : undefined
    const cfg = parentEdge
      ? parentEdge.data?.loreCallouts?.[menu.section]
      : parentNode?.data?.loreCallouts?.[menu.section]
    const waypoints = cfg?.tetherWaypoints || []
    const isParentLocked = parentNode ? isNodeEffectivelyLocked(parentNode, nodes) : false
    const canModify =
      Boolean(cfg) &&
      !isParentLocked &&
      (!isPlayerEdition ||
        menu.section === 'party' ||
        Boolean(parentEdge?.data?.isPlayerCreated || parentNode?.data?.isPlayerCreated))
    if (cfg && canModify) {
      const isStraightCurve = cfg.tetherPathStyle === 'straight'
      widthClass = 'w-60'
      menuLabel = `Leader Anchor #${menu.waypointIndex + 1} Options`
      bodyContent = (
        <>
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-slate-100 dark:border-slate-700/70 mb-1">
            Leader Anchor #{menu.waypointIndex + 1}
          </div>
          <button
            type="button"
            onClick={() => {
              insertLoreTetherWaypointAdjacent(
                menu.parentId,
                menu.section,
                menu.waypointId,
                'before'
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Plus size={13} className="text-blue-500" /> Insert Anchor Before
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              insertLoreTetherWaypointAdjacent(
                menu.parentId,
                menu.section,
                menu.waypointId,
                'after'
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Plus size={13} className="text-blue-500" /> Insert Anchor After
            </span>
          </button>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              alignLoreTetherWaypoint(
                menu.parentId,
                menu.section,
                menu.waypointId,
                'horizontal'
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <AlignHorizontalJustifyCenter size={13} /> Align Horizontally
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              alignLoreTetherWaypoint(
                menu.parentId,
                menu.section,
                menu.waypointId,
                'vertical'
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <AlignVerticalJustifyCenter size={13} /> Align Vertically
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              alignLoreTetherWaypoint(menu.parentId, menu.section, menu.waypointId, 'line')
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Minus size={13} /> Align on Straight Line
            </span>
          </button>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              updateLoreCalloutConfig(
                menu.parentId,
                menu.section,
                { tetherPathStyle: isStraightCurve ? 'curved' : 'straight' },
                true
              )
              onClose()
            }}
            className={itemClass}
          >
            <span className="flex items-center gap-2">
              <Spline size={13} />
              {isStraightCurve ? 'Switch to Smooth Curve' : 'Switch to Straight Segments'}
            </span>
          </button>
          <hr className="my-1 border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => {
              removeLoreTetherWaypoint(menu.parentId, menu.section, menu.waypointId)
              onClose()
            }}
            className="w-full px-3 py-1.5 text-left text-xs font-semibold flex items-center justify-between gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 focus-visible:bg-red-50 dark:focus-visible:bg-red-900/30 outline-none transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Trash2 size={13} /> Delete This Anchor
            </span>
            <span className="text-[10px] opacity-75" aria-hidden="true">
              Alt+Click
            </span>
          </button>
          {(waypoints.length > 1 || hasCustomLoreTetherRouting(cfg)) && (
            <button
              type="button"
              onClick={() => {
                resetLoreTetherRouting(menu.parentId, menu.section)
                onClose()
              }}
              className={itemClass}
            >
              <span className="flex items-center gap-2">
                <RotateCcw size={13} /> Reset Leader Line
              </span>
            </button>
          )}
        </>
      )
    }
  }

  return (
    <>
      {/* Zero-size fixed placeholder directly before popover for point-anchored context menus */}
      <div
        ref={anchorRef}
        aria-hidden="true"
        className="no-export"
        style={{ position: 'fixed', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none' }}
      />
      <div
        ref={popoverRef}
        {...({ popover: 'auto' } as any)}
        className={`context-menu-popover no-export ${widthClass} rounded-xl border dcc-surface-panel dcc-scroll-y shadow-2xl p-0`}
      >
        <div
          ref={groupRef}
          {...({ focusgroup: 'menu nomemory' } as any)}
          aria-label={menuLabel}
          className="py-1.5"
        >
          {bodyContent}
        </div>
      </div>
    </>
  )
}
