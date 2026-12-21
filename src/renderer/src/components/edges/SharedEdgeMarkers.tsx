import { memo, useMemo } from 'react'
import { CustomMetaLinkVerb, DndEdge, MetaLinkMarkerVariant } from '../../types'
import { getMetaLinkVerbSpec } from '../../utils/metaLinkVerbs'

export type EdgeMarkerVariant = MetaLinkMarkerVariant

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

export function buildSharedEdgeMarkerId(
  color: string,
  effectiveStrokeWidth: number,
  variant: EdgeMarkerVariant = 'arrow'
): string {
  const colorSlug = (color || '#94a3b8')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  const sizeSlug = Math.round(effectiveStrokeWidth * 10)
  const variantSlug = variant && variant !== 'arrow' ? `-${variant}` : ''
  return `dcc-arrow-${colorSlug || 'slate'}-${sizeSlug}${variantSlug}`
}

interface MarkerSpec {
  id: string
  color: string
  markerSizePx: number
  variant: EdgeMarkerVariant
}

function renderMarkerGlyph(spec: MarkerSpec) {
  switch (spec.variant) {
    case 'severs':
      return (
        <g stroke={spec.color} strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M 3.2 2 L 5.8 10" />
          <path d="M 6.8 2 L 9.4 10" />
        </g>
      )
    case 'cloaks':
      return (
        <circle
          cx="6"
          cy="6"
          r="3.8"
          fill="#0f172a"
          fillOpacity="0.12"
          stroke={spec.color}
          strokeWidth="1.6"
        />
      )
    case 'corrupts':
      return (
        <path
          d="M 1.2 1.8 L 11 6 L 1.2 10.2 L 4.4 6 Z"
          fill={spec.color}
        />
      )
    case 'reveals':
      return (
        <path
          d="M 6 1.5 L 10.8 6 L 6 10.5 L 1.2 6 Z"
          fill="#0f172a"
          fillOpacity="0.08"
          stroke={spec.color}
          strokeWidth="1.5"
        />
      )
    case 'weaponizes':
      return <path d="M 0.5 3.1 L 11.4 6 L 0.5 8.9 L 2.8 6 Z" fill={spec.color} />
    case 'amplifies':
      return (
        <g stroke={spec.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 1.6 2.2 L 5.6 6 L 1.6 9.8" />
          <path d="M 6.2 2.2 L 10.2 6 L 6.2 9.8" />
        </g>
      )
    case 'arrow':
    default:
      return <path d="M 0.6 1.2 L 11.2 6 L 0.6 10.8 z" fill={spec.color} />
  }
}

/**
 * Single deduplicated SVG `<defs>` pool shared by all directional `CustomEdge` strokes
 * and semantic Meta-Link verb markers (`corrupts`, `severs`, `cloaks`, `reveals`, `weaponizes`, `amplifies`).
 */
function SharedEdgeMarkersComponent({
  edges,
  customMetaVerbs
}: {
  edges: DndEdge[]
  customMetaVerbs?: CustomMetaLinkVerb[]
}) {
  const specs = useMemo<MarkerSpec[]>(() => {
    const byId = new Map<string, MarkerSpec>()
    for (const edge of edges) {
      const dir = edge.data?.direction || 'none'
      const verbSpec = getMetaLinkVerbSpec(edge.data?.metaVerb, customMetaVerbs)
      const variant: EdgeMarkerVariant = verbSpec ? verbSpec.markerVariant : 'arrow'
      if (dir === 'none' && !verbSpec) continue
      const color = edge.data?.color || '#94a3b8'
      const baseThickness = edge.data?.thickness || 2
      const { effectiveStrokeWidth, markerSizePx } = computeEdgeMarkerMetrics(
        baseThickness,
        edge.selected
      )
      const id = buildSharedEdgeMarkerId(color, effectiveStrokeWidth, variant)
      if (!byId.has(id)) {
        byId.set(id, { id, color, markerSizePx, variant })
      }
    }
    return Array.from(byId.values())
  }, [edges, customMetaVerbs])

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
            {renderMarkerGlyph(spec)}
          </marker>
        ))}
      </defs>
    </svg>
  )
}

export const SharedEdgeMarkers = memo(SharedEdgeMarkersComponent)
