export interface EdgeLabelSize {
  width: number
  height: number
}

const measuredLabelSizes = new Map<string, EdgeLabelSize>()
const listeners = new Set<() => void>()
let sizeVersion = 0

function notifyListeners() {
  for (const listener of listeners) {
    listener()
  }
}

/**
 * Records the live DOM size of a rendered `.edge-label-pill` in a non-persistent cache
 * so `EdgeLabelProxyNode` aligns flush with the pill's real border without mutating
 * campaign history or dirty state.
 */
export function reportEdgeLabelSize(edgeId: string, width: number, height: number): void {
  if (!edgeId || !Number.isFinite(width) || !Number.isFinite(height)) return
  if (width < 24 || height < 14) return
  const roundedW = Math.round(width * 2) / 2
  const roundedH = Math.round(height * 2) / 2
  const prev = measuredLabelSizes.get(edgeId)
  if (
    prev &&
    Math.abs(prev.width - roundedW) <= 0.5 &&
    Math.abs(prev.height - roundedH) <= 0.5
  ) {
    return
  }
  measuredLabelSizes.set(edgeId, { width: roundedW, height: roundedH })
  sizeVersion += 1
  notifyListeners()
}

export function getMeasuredEdgeLabelSize(edgeId: string): EdgeLabelSize | undefined {
  return measuredLabelSizes.get(edgeId)
}

export function clearMeasuredEdgeLabelSizes(): void {
  if (measuredLabelSizes.size === 0) return
  measuredLabelSizes.clear()
  sizeVersion += 1
  notifyListeners()
}

export function subscribeEdgeLabelSizes(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getEdgeLabelSizeVersion(): number {
  return sizeVersion
}
