import { memo, useState } from 'react'
import {
  EdgeProps,
  ViewportPortal,
  useInternalNode,
  useReactFlow,
  useStore as useReactFlowStore
} from '@xyflow/react'
import { useShallow } from 'zustand/react/shallow'
import {
  CustomPerimeterPort,
  DndEdge,
  LoreSectionKey,
  PerimeterAnchor,
  PerimeterSide
} from '../../types'
import { useStore } from '../../store/useStore'
import { getMeasuredEdgeLabelSize } from '../../utils/edgeLabelMetrics'
import {
  NodeBorderGeometryInput,
  computeHandleZoomScale,
  formatPerimeterAnchorDescription,
  projectPointToNodePerimeter,
  resolveActiveEdgeLabelPorts,
  resolveActiveLoreBoxPorts,
  resolveActivePerimeterPorts,
  resolveLoreTetherGeometry,
  resolvePortDisplayName,
  snapCoordinateToStep,
  stepPerimeterAnchor
} from '../../utils/graphPipeline'
import {
  LORE_SECTION_META,
  getEdgeIdFromProxyParentId,
  isEdgeProxyParentId,
  parseLoreTetherId
} from '../../utils/loreCalloutUtils'

export interface LoreTetherEdgeData {
  parentId?: string
  section?: LoreSectionKey
  isParentLocked?: boolean
  isFaded?: boolean
}

interface TetherDragPreview {
  which: 'parent' | 'box'
  x: number
  y: number
  matchedPortId?: string
}

interface SelectedTetherHandlesOverlayProps {
  parentLabel: string
  sectionLabel: string
  waypoints: Array<{ id: string; x: number; y: number }>
  startPt: { x: number; y: number }
  endPt: { x: number; y: number }
  parentAnchor: PerimeterAnchor
  boxAnchor: PerimeterAnchor
  isParentLocked: boolean
  isBoxLocked: boolean
  canMoveParentEndpoint: boolean
  parentPortLabel?: string
  boxPortLabel?: string
  parentIsPort: boolean
  boxIsPort: boolean
  dragPreview: TetherDragPreview | null
  onAnchorPointerDown: (
    e: React.PointerEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => void
  onAnchorContextMenu: (
    e: React.MouseEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number },
    idx: number
  ) => void
  onAnchorDoubleClick: (e: React.MouseEvent<HTMLButtonElement>, waypointId: string) => void
  onAnchorKeyDown: (
    e: React.KeyboardEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => void
  onEndpointPointerDown: (e: React.PointerEvent<HTMLButtonElement>, which: 'parent' | 'box') => void
  onEndpointContextMenu: (e: React.MouseEvent<HTMLButtonElement>, which: 'parent' | 'box') => void
  onEndpointDoubleClick: (e: React.MouseEvent<HTMLButtonElement>, which: 'parent' | 'box') => void
  onEndpointKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, which: 'parent' | 'box') => void
}

function SelectedTetherHandlesOverlay({
  parentLabel,
  sectionLabel,
  waypoints,
  startPt,
  endPt,
  parentAnchor,
  boxAnchor,
  isParentLocked,
  isBoxLocked,
  canMoveParentEndpoint,
  parentPortLabel,
  boxPortLabel,
  parentIsPort,
  boxIsPort,
  dragPreview,
  onAnchorPointerDown,
  onAnchorContextMenu,
  onAnchorDoubleClick,
  onAnchorKeyDown,
  onEndpointPointerDown,
  onEndpointContextMenu,
  onEndpointDoubleClick,
  onEndpointKeyDown
}: SelectedTetherHandlesOverlayProps) {
  const zoom = useReactFlowStore((s) => s.transform[2])
  const handleScale = computeHandleZoomScale(zoom)

  const parentStateLabel = isParentLocked ? 'Locked' : 'Auto'
  const boxStateLabel = isBoxLocked ? 'Locked' : 'Auto'

  return (
    <ViewportPortal>
      {waypoints.map((w, idx) => (
        <button
          key={w.id}
          type="button"
          aria-label={`Leader anchor ${idx + 1} of ${waypoints.length} for ${parentLabel} ${sectionLabel} box`}
          title={`Leader Anchor ${idx + 1} — Drag to reshape • Alt+Drag toggles snap • Right-click for options • Alt+Click or Double-click to remove`}
          className="edge-anchor-handle nodrag nopan no-export"
          style={{
            left: 0,
            top: 0,
            transform: `translate(${w.x}px, ${w.y}px) translate(-50%, -50%) scale(${handleScale})`,
            zIndex: 3600
          }}
          onPointerDown={(e) => onAnchorPointerDown(e, w)}
          onContextMenu={(e) => onAnchorContextMenu(e, w, idx)}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => onAnchorDoubleClick(e, w.id)}
          onKeyDown={(e) => onAnchorKeyDown(e, w)}
        />
      ))}

      {canMoveParentEndpoint && (
        <button
          type="button"
          aria-label={`Leader parent endpoint (${parentStateLabel}, ${formatPerimeterAnchorDescription(
            parentAnchor,
            parentPortLabel
          )})`}
          title={`Parent endpoint (${parentStateLabel} · ${formatPerimeterAnchorDescription(
            parentAnchor,
            parentPortLabel
          )}) — Drag along border to move & lock • Double-click to toggle Lock/Auto • Right-click for options`}
          className={`edge-endpoint-handle nodrag nopan no-export ${
            parentIsPort ? 'is-custom-port' : !isParentLocked ? 'is-auto-endpoint' : ''
          }`}
          style={{
            left: 0,
            top: 0,
            transform: `translate(${startPt.x}px, ${startPt.y}px) translate(-50%, -50%) scale(${handleScale})`,
            zIndex: 3500
          }}
          onPointerDown={(e) => onEndpointPointerDown(e, 'parent')}
          onContextMenu={(e) => onEndpointContextMenu(e, 'parent')}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => onEndpointDoubleClick(e, 'parent')}
          onKeyDown={(e) => onEndpointKeyDown(e, 'parent')}
        />
      )}

      <button
        type="button"
        aria-label={`Leader box endpoint (${boxStateLabel}, ${formatPerimeterAnchorDescription(
          boxAnchor,
          boxPortLabel
        )})`}
        title={`Lore box endpoint (${boxStateLabel} · ${formatPerimeterAnchorDescription(
          boxAnchor,
          boxPortLabel
        )}) — Drag along border to move & lock • Double-click to toggle Lock/Auto • Right-click for options`}
        className={`edge-endpoint-handle nodrag nopan no-export ${
          boxIsPort ? 'is-custom-port' : !isBoxLocked ? 'is-auto-endpoint' : ''
        }`}
        style={{
          left: 0,
          top: 0,
          transform: `translate(${endPt.x}px, ${endPt.y}px) translate(-50%, -50%) scale(${handleScale})`,
          zIndex: 3500
        }}
        onPointerDown={(e) => onEndpointPointerDown(e, 'box')}
        onContextMenu={(e) => onEndpointContextMenu(e, 'box')}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => onEndpointDoubleClick(e, 'box')}
        onKeyDown={(e) => onEndpointKeyDown(e, 'box')}
      />

      {dragPreview?.matchedPortId && (
        <div
          aria-hidden="true"
          className="pointer-events-none no-export absolute rounded-full border-2 w-6 h-6 border-amber-500 bg-amber-400/20"
          style={{
            left: 0,
            top: 0,
            transform: `translate(${dragPreview.x}px, ${dragPreview.y}px) translate(-50%, -50%) scale(${handleScale})`,
            zIndex: 3499
          }}
        />
      )}
    </ViewportPortal>
  )
}

export const LoreTetherEdge = memo(function LoreTetherEdge({
  id,
  source,
  target,
  data,
  selected,
  isReadOnlyOverride = false
}: EdgeProps<DndEdge> & { isReadOnlyOverride?: boolean }) {
  const sourceInternalNode = useInternalNode(source)
  const targetInternalNode = useInternalNode(target)
  const { screenToFlowPosition } = useReactFlow()
  const [dragPreview, setDragPreview] = useState<TetherDragPreview | null>(null)

  const {
    nodes,
    edges,
    campaignEdition,
    isPlayerView,
    activeSnapshotId,
    dragSnapEnabled,
    dragSnapSize,
    selectedLoreTetherId,
    setLoreTetherEndpoint,
    updateLoreTetherWaypoint,
    removeLoreTetherWaypoint
  } = useStore(
    useShallow((s) => ({
      nodes: s.nodes,
      edges: s.edges,
      campaignEdition: s.campaignEdition,
      isPlayerView: s.isPlayerView,
      activeSnapshotId: s.activeSnapshotId,
      dragSnapEnabled: s.dragSnapEnabled,
      dragSnapSize: s.dragSnapSize,
      selectedLoreTetherId: s.selectedLoreTetherId,
      setLoreTetherEndpoint: s.setLoreTetherEndpoint,
      updateLoreTetherWaypoint: s.updateLoreTetherWaypoint,
      removeLoreTetherWaypoint: s.removeLoreTetherWaypoint
    }))
  )

  const tetherData = (data || {}) as LoreTetherEdgeData
  const parsedFromId = parseLoreTetherId(id)
  const parentId = tetherData.parentId || parsedFromId?.parentId || ''
  const section: LoreSectionKey = tetherData.section || parsedFromId?.section || 'public'
  const isEdgeParent = isEdgeProxyParentId(parentId)
  const parentNode = !isEdgeParent ? nodes.find((n) => n.id === parentId) : undefined
  const parentEdge = isEdgeParent
    ? edges.find((e) => e.id === getEdgeIdFromProxyParentId(parentId))
    : undefined

  const hideSecrets = isPlayerView || campaignEdition === 'player'
  const isCreator = isEdgeParent
    ? Boolean(parentEdge?.data?.isPlayerCreated)
    : Boolean(parentNode?.data?.isPlayerCreated)
  const isReadOnly =
    isReadOnlyOverride ||
    isPlayerView ||
    activeSnapshotId !== null ||
    Boolean(tetherData.isParentLocked) ||
    (campaignEdition === 'player' && section !== 'party' && !isCreator)

  const geo = resolveLoreTetherGeometry({
    parentNode,
    parentEdge,
    section,
    nodes,
    edges,
    hideSecrets,
    getLabelSize: getMeasuredEdgeLabelSize,
    liveParentPos: sourceInternalNode?.internals.positionAbsolute,
    liveBoxPos: targetInternalNode?.internals.positionAbsolute
  })

  if (!geo) return null

  const sectionMeta = LORE_SECTION_META[section]
  const strokeColor = sectionMeta.accentColor
  const isSelected = Boolean(selected || selectedLoreTetherId === id)
  const parentLabel = isEdgeParent
    ? parentEdge?.data?.label || 'Connection'
    : parentNode?.data?.label || 'Entity'
  const strokeDasharray =
    geo.cfg.tetherLineStyle === 'solid'
      ? undefined
      : geo.cfg.tetherLineStyle === 'dotted'
        ? '2 4'
        : '5 5'

  const resolveEndpointContext = (which: 'parent' | 'box') => {
    const st = useStore.getState()
    const currentParentNode = !isEdgeParent ? st.nodes.find((n) => n.id === parentId) : undefined
    const currentParentEdge = isEdgeParent
      ? st.edges.find((e) => e.id === getEdgeIdFromProxyParentId(parentId))
      : undefined
    const currentGeo = resolveLoreTetherGeometry({
      parentNode: currentParentNode,
      parentEdge: currentParentEdge,
      section,
      nodes: st.nodes,
      edges: st.edges,
      hideSecrets: st.isPlayerView || st.campaignEdition === 'player',
      getLabelSize: getMeasuredEdgeLabelSize,
      liveParentPos: sourceInternalNode?.internals.positionAbsolute,
      liveBoxPos: targetInternalNode?.internals.positionAbsolute
    })
    if (!currentGeo) return null
    let geom: NodeBorderGeometryInput = currentGeo.boxGeom
    let activePorts: CustomPerimeterPort[] = resolveActiveLoreBoxPorts(currentGeo.cfg)
    if (which === 'parent') {
      geom = currentGeo.parentGeom
      if (currentParentNode) {
        const isGrp = currentParentNode.type === 'groupRegion' || Boolean(currentParentNode.data?.isGroup)
        activePorts = resolveActivePerimeterPorts(currentParentNode.data, isGrp)
      } else if (currentParentEdge && currentParentEdge.data?.label?.trim()) {
        activePorts = resolveActiveEdgeLabelPorts(currentParentEdge.data)
      } else {
        activePorts = []
      }
    }
    return { geom, activePorts }
  }

  const handleEndpointPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    which: 'parent' | 'box'
  ) => {
    if (isReadOnly || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()

    const el = e.currentTarget
    const startClientX = e.clientX
    const startClientY = e.clientY
    let hasMoved = false
    let latestSide: PerimeterSide = which === 'parent' ? geo.parentAnchor.side : geo.boxAnchor.side
    let latestOffset = which === 'parent' ? geo.parentAnchor.offset : geo.boxAnchor.offset
    let latestPortLabel: string | undefined

    const onPointerMove = (moveEvent: PointerEvent) => {
      const distPx = Math.hypot(moveEvent.clientX - startClientX, moveEvent.clientY - startClientY)
      if (!hasMoved && distPx < 3) return

      const ctx = resolveEndpointContext(which)
      if (!ctx) return

      if (!hasMoved) {
        hasMoved = true
        el.classList.add('dragging')
        useStore.getState().pushHistory(true)
      }

      const flowPos = screenToFlowPosition({
        x: moveEvent.clientX,
        y: moveEvent.clientY
      })
      const proj = projectPointToNodePerimeter(flowPos.x, flowPos.y, ctx.geom, {
        customPorts: ctx.activePorts,
        magneticSnap: !moveEvent.altKey
      })
      const matchedPort = proj.matchedPortId
        ? ctx.activePorts.find((p) => p.id === proj.matchedPortId)
        : undefined
      latestSide = proj.side
      latestOffset = proj.offset
      latestPortLabel = matchedPort ? resolvePortDisplayName(matchedPort) : undefined

      setDragPreview({
        which,
        x: proj.x,
        y: proj.y,
        matchedPortId: proj.matchedPortId
      })
      setLoreTetherEndpoint(
        parentId,
        section,
        which,
        {
          anchor: { side: proj.side, offset: proj.offset },
          portId: proj.matchedPortId || null
        },
        false
      )
    }

    const finishDrag = (cancelled: boolean) => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('pointercancel', onPointerCancel)
      el.classList.remove('dragging')
      setDragPreview(null)
      if (!cancelled && hasMoved) {
        const desc = formatPerimeterAnchorDescription(
          { side: latestSide, offset: latestOffset },
          latestPortLabel
        )
        window.dispatchEvent(
          new CustomEvent('dcc:announce', {
            detail: { message: `Moved leader ${which} endpoint to ${desc}` }
          })
        )
      }
    }

    const onPointerUp = () => finishDrag(false)
    const onPointerCancel = () => finishDrag(true)

    document.addEventListener('pointermove', onPointerMove)
    document.addEventListener('pointerup', onPointerUp)
    document.addEventListener('pointercancel', onPointerCancel)
  }

  const handleEndpointContextMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    which: 'parent' | 'box'
  ) => {
    if (isReadOnly) return
    e.preventDefault()
    e.stopPropagation()
    window.dispatchEvent(
      new CustomEvent('dcc:lore-tether-endpoint-context-menu', {
        detail: {
          parentId,
          section,
          which,
          screenX: e.clientX,
          screenY: e.clientY
        }
      })
    )
  }

  const handleEndpointDoubleClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    which: 'parent' | 'box'
  ) => {
    if (isReadOnly) return
    e.preventDefault()
    e.stopPropagation()
    const currentlyLocked = which === 'parent' ? geo.isParentLocked : geo.isBoxLocked
    if (currentlyLocked) {
      setLoreTetherEndpoint(parentId, section, which, { anchor: null, portId: null }, true)
    } else {
      const anchor = which === 'parent' ? geo.parentAnchor : geo.boxAnchor
      const portId = (which === 'parent' ? geo.parentPort?.id : geo.boxPort?.id) || null
      setLoreTetherEndpoint(parentId, section, which, { anchor, portId }, true)
    }
  }

  const handleEndpointKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    which: 'parent' | 'box'
  ) => {
    if (isReadOnly) return
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      e.stopPropagation()
      setLoreTetherEndpoint(parentId, section, which, { anchor: null, portId: null }, true)
      return
    }
    if (
      e.key !== 'ArrowLeft' &&
      e.key !== 'ArrowRight' &&
      e.key !== 'ArrowUp' &&
      e.key !== 'ArrowDown'
    ) {
      return
    }
    e.preventDefault()
    e.stopPropagation()
    const currentAnchor = which === 'parent' ? geo.parentAnchor : geo.boxAnchor
    const curSide = currentAnchor.side
    const stepMag = e.shiftKey ? 0.01 : 0.05
    let clockwiseDelta = 0
    if (curSide === 'top') {
      clockwiseDelta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? stepMag : -stepMag
    } else if (curSide === 'bottom') {
      clockwiseDelta = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? -stepMag : stepMag
    } else if (curSide === 'right') {
      clockwiseDelta = e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? stepMag : -stepMag
    } else {
      clockwiseDelta = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? -stepMag : stepMag
    }
    const nextAnchor = stepPerimeterAnchor(currentAnchor, clockwiseDelta)
    useStore.getState().pushHistory(false)
    setLoreTetherEndpoint(parentId, section, which, { anchor: nextAnchor, portId: null }, false)
  }

  const handleAnchorPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => {
    if (isReadOnly || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()

    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const startClientX = e.clientX
    const startClientY = e.clientY
    const startedWithAlt = e.altKey
    let hasMoved = false

    const onPointerMove = (moveEvent: PointerEvent) => {
      const distPx = Math.hypot(moveEvent.clientX - startClientX, moveEvent.clientY - startClientY)
      if (!hasMoved && distPx < 3) return
      if (!hasMoved) {
        hasMoved = true
        el.classList.add('dragging')
        useStore.getState().pushHistory(true)
      }
      const st = useStore.getState()
      const flowPos = screenToFlowPosition({
        x: moveEvent.clientX,
        y: moveEvent.clientY
      })
      const effectiveSnap = moveEvent.altKey ? !st.dragSnapEnabled : st.dragSnapEnabled
      const snappedX = snapCoordinateToStep(flowPos.x, effectiveSnap, st.dragSnapSize)
      const snappedY = snapCoordinateToStep(flowPos.y, effectiveSnap, st.dragSnapSize)
      updateLoreTetherWaypoint(parentId, section, waypoint.id, snappedX, snappedY)
    }

    const onPointerUp = (upEvent: PointerEvent) => {
      if (el.hasPointerCapture(upEvent.pointerId)) el.releasePointerCapture(upEvent.pointerId)
      cleanup()
      if (!hasMoved && startedWithAlt) {
        removeLoreTetherWaypoint(parentId, section, waypoint.id)
      }
    }

    const onPointerCancel = (cancelEvent: PointerEvent) => {
      if (el.hasPointerCapture(cancelEvent.pointerId)) {
        el.releasePointerCapture(cancelEvent.pointerId)
      }
      cleanup()
    }

    const cleanup = () => {
      el.classList.remove('dragging')
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('pointercancel', onPointerCancel)
      el.removeEventListener('lostpointercapture', cleanup)
    }

    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerUp)
    el.addEventListener('pointercancel', onPointerCancel)
    el.addEventListener('lostpointercapture', cleanup)
  }

  const handleAnchorContextMenu = (
    e: React.MouseEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number },
    idx: number
  ) => {
    if (isReadOnly) return
    e.preventDefault()
    e.stopPropagation()
    window.dispatchEvent(
      new CustomEvent('dcc:lore-tether-anchor-context-menu', {
        detail: {
          parentId,
          section,
          waypointId: waypoint.id,
          waypointIndex: idx,
          screenX: e.clientX,
          screenY: e.clientY
        }
      })
    )
  }

  const handleAnchorKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    waypoint: { id: string; x: number; y: number }
  ) => {
    if (isReadOnly) return
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      e.stopPropagation()
      removeLoreTetherWaypoint(parentId, section, waypoint.id)
      return
    }
    const step = e.shiftKey ? 1 : dragSnapEnabled ? dragSnapSize : 8
    let dx = 0
    let dy = 0
    if (e.key === 'ArrowLeft') dx = -step
    else if (e.key === 'ArrowRight') dx = step
    else if (e.key === 'ArrowUp') dy = -step
    else if (e.key === 'ArrowDown') dy = step
    else return
    e.preventDefault()
    e.stopPropagation()
    useStore.getState().pushHistory(false)
    updateLoreTetherWaypoint(parentId, section, waypoint.id, waypoint.x + dx, waypoint.y + dy)
  }

  return (
    <>
      <g
        id={id}
        style={{
          pointerEvents: isReadOnly ? 'none' : 'auto',
          opacity: tetherData.isFaded ? 0.14 : isSelected ? 0.95 : 0.62
        }}
        aria-label={isReadOnly ? undefined : `Leader line for ${parentLabel} ${sectionMeta.shortLabel} box`}
      >
        {isSelected && !isReadOnly && (
          <path
            d={geo.pathD}
            fill="none"
            stroke="#3b82f6"
            strokeWidth={5}
            strokeOpacity={0.28}
            strokeLinecap="round"
            pointerEvents="none"
          />
        )}
        <path
          d={geo.pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={isSelected ? 2.25 : 1.75}
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          pointerEvents="none"
        />
        <circle cx={geo.startPt.x} cy={geo.startPt.y} r={isSelected ? 3.5 : 3} fill={strokeColor} pointerEvents="none" />
        {geo.isBoxLocked && (
          <circle cx={geo.endPt.x} cy={geo.endPt.y} r={2.75} fill={strokeColor} pointerEvents="none" />
        )}
        {!isReadOnly && (
          <path
            d={geo.pathD}
            fill="none"
            stroke="transparent"
            strokeWidth={16}
            className="react-flow__edge-interaction cursor-pointer"
            style={{ pointerEvents: 'stroke' }}
          />
        )}
      </g>

      {isSelected && !isReadOnly && (
        <SelectedTetherHandlesOverlay
          parentLabel={parentLabel}
          sectionLabel={sectionMeta.shortLabel}
          waypoints={geo.absWaypoints}
          startPt={geo.startPt}
          endPt={geo.endPt}
          parentAnchor={geo.parentAnchor}
          boxAnchor={geo.boxAnchor}
          isParentLocked={geo.isParentLocked}
          isBoxLocked={geo.isBoxLocked}
          canMoveParentEndpoint={geo.canMoveParentEndpoint}
          parentPortLabel={geo.parentPort?.label}
          boxPortLabel={geo.boxPort?.label}
          parentIsPort={Boolean(geo.parentPort)}
          boxIsPort={Boolean(geo.boxPort)}
          dragPreview={dragPreview}
          onAnchorPointerDown={handleAnchorPointerDown}
          onAnchorContextMenu={handleAnchorContextMenu}
          onAnchorDoubleClick={(e, waypointId) => {
            e.preventDefault()
            e.stopPropagation()
            removeLoreTetherWaypoint(parentId, section, waypointId)
          }}
          onAnchorKeyDown={handleAnchorKeyDown}
          onEndpointPointerDown={handleEndpointPointerDown}
          onEndpointContextMenu={handleEndpointContextMenu}
          onEndpointDoubleClick={handleEndpointDoubleClick}
          onEndpointKeyDown={handleEndpointKeyDown}
        />
      )}
    </>
  )
})

export default LoreTetherEdge
