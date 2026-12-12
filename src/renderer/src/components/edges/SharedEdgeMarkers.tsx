import { memo, useMemo } from 'react'
import { DndEdge } from '../../types'

export function computeEdgeMarkerMetrics(
  baseThickness: number,
  selected?: boolean
): {
  effectiveStrokeWidth: number
  markerSizePx: number
  arrowOutsetPx: number
} {
  const effectiveStrokeWidth = selected ? baseThickness + 1.5 : baseThickness
  const markerSizePx = Math.max(10.5, 7.5 + effectiveStrokeWidth * 1.5)
  // Marker tip sits at x=11.2 in a 12-unit viewBox while refX=9.0 hides the stroke inside the triangle body;
  // pull back the path endpoint by that exact lead (minus 0.35px overlap) so the razor-sharp tip kisses the outer border flush.
  const arrowOutsetPx = (2.2 * markerSizePx) / 12 - 0.35
  return { effectiveStrokeWidth, markerSizePx, arrowOutsetPx }
}

export function buildSharedEdgeMarkerId(color: string, effectiveStrokeWidth: number): string {
  const colorSlug = (color || '#94a3b8')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  const sizeSlug = Math.round(effectiveStrokeWidth * 10)
  return `dcc-arrow-${colorSlug || 'slate'}-${sizeSlug}`
}

interface MarkerSpec {
  id: string
  color: string
  markerSizePx: number
}

/**
 * Single deduplicated SVG `<defs>` pool shared by all directional `CustomEdge` strokes.
 * Because `orient="auto-start-reverse"` handles both `markerStart` and `markerEnd`,
 * dozens or hundreds of edges share only ~6–12 GPU-cached marker definitions instead of
 * mounting separate `<defs><marker>` trees inside every single edge SVG.
 */
function SharedEdgeMarkersComponent({ edges }: { edges: DndEdge[] }) {
  const specs = useMemo<MarkerSpec[]>(() => {
    const byId = new Map<string, MarkerSpec>()
    for (const edge of edges) {
      const dir = edge.data?.direction || 'none'
      if (dir === 'none') continue
      const color = edge.data?.color || '#94a3b8'
      const baseThickness = edge.data?.thickness || 2
      const { effectiveStrokeWidth, markerSizePx } = computeEdgeMarkerMetrics(
        baseThickness,
        edge.selected
      )
      const id = buildSharedEdgeMarkerId(color, effectiveStrokeWidth)
      if (!byId.has(id)) {
        byId.set(id, { id, color, markerSizePx })
      }
    }
    return Array.from(byId.values())
  }, [edges])

  if (specs.length === 0) return null

  return (
    <svg
      aria-hidden="true"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none'
      }}
    >
      <defs>
        {specs.map((spec) => (
          <marker
            key={spec.id}
            id={spec.id}
            viewBox="0 0 12 12"
            refX="9"
            refY="6"
            markerUnits="userSpaceOnUse"
            markerWidth={spec.markerSizePx}
            markerHeight={spec.markerSizePx}
            orient="auto-start-reverse"
          >
            <path d="M 0.6 1.2 L 11.2 6 L 0.6 10.8 z" fill={spec.color} />
          </marker>
        ))}
      </defs>
    </svg>
  )
}

export const SharedEdgeMarkers = memo(SharedEdgeMarkersComponent)
