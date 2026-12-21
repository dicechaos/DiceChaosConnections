import { ConnectionPreset, DndEdge } from '../types'
import { isMetaLinkEdge } from './metaLinkVerbs'

export const OTHER_EDGE_FILTER_KEY = '__other__'
export const META_LINK_FILTER_KEY = '__meta_link__'

/**
 * Resolves which Legend Connection Filter row controls a given edge:
 * 1. Explicit `edge.data.preset` (`META_LINK_FILTER_KEY`, `OTHER_EDGE_FILTER_KEY`, or matching preset)
 * 2. Edge-to-edge meta-links (`proxy-*` endpoints or `metaVerb`) -> `META_LINK_FILTER_KEY`
 * 3. Case-insensitive `edge.data.label` matching a saved preset
 * 4. Exact `(color, lineStyle)` visual match against a saved preset
 * 5. Unique `color` match when only one preset uses that color
 * 6. Fallback to `OTHER_EDGE_FILTER_KEY` ("Other / Custom") so 100% of map lines can be toggled
 */
export function resolveEdgeFilterKey(
  edge: DndEdge,
  connectionPresets: ConnectionPreset[]
): string {
  const d = edge.data || {}

  if (d.preset === META_LINK_FILTER_KEY) {
    return META_LINK_FILTER_KEY
  }

  if (d.preset === OTHER_EDGE_FILTER_KEY) {
    return OTHER_EDGE_FILTER_KEY
  }

  if (d.preset?.trim()) {
    const byPreset = connectionPresets.find(
      (p) => p.label.toLowerCase() === d.preset!.trim().toLowerCase()
    )
    if (byPreset) return byPreset.label
  }

  if (isMetaLinkEdge(edge)) {
    return META_LINK_FILTER_KEY
  }

  if (d.label?.trim()) {
    const byLabel = connectionPresets.find(
      (p) => p.label.toLowerCase() === d.label!.trim().toLowerCase()
    )
    if (byLabel) return byLabel.label
  }

  const edgeColor = (d.color || '#94a3b8').trim().toLowerCase()
  const edgeStyle = d.lineStyle || 'solid'

  const byColorAndStyle = connectionPresets.find(
    (p) =>
      p.color.trim().toLowerCase() === edgeColor && (p.lineStyle || 'solid') === edgeStyle
  )
  if (byColorAndStyle) return byColorAndStyle.label

  const sameColorPresets = connectionPresets.filter(
    (p) => p.color.trim().toLowerCase() === edgeColor
  )
  if (sameColorPresets.length === 1) {
    return sameColorPresets[0].label
  }

  return OTHER_EDGE_FILTER_KEY
}
