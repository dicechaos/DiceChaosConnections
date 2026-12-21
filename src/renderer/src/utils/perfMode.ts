export type CanvasPerfMode = 'auto' | 'low-spec' | 'quality'

export const PERF_MODE_STORAGE_KEY = 'dcc:perf-mode'

export const PERF_MODE_LABELS: Record<CanvasPerfMode, string> = {
  auto: 'Auto (60fps Balanced)',
  'low-spec': 'Low-Spec (Max FPS)',
  quality: 'High Quality'
}

export function sanitizePerfMode(raw: unknown): CanvasPerfMode {
  if (raw === 'low-spec' || raw === 'quality' || raw === 'auto') {
    return raw
  }
  return 'auto'
}

export function loadSavedPerfMode(): CanvasPerfMode {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'auto'
    return sanitizePerfMode(window.localStorage.getItem(PERF_MODE_STORAGE_KEY))
  } catch {
    return 'auto'
  }
}

export function persistPerfMode(mode: CanvasPerfMode): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(PERF_MODE_STORAGE_KEY, mode)
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}

export function applyPerfModeAttribute(mode: CanvasPerfMode): void {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.perfMode = mode
}

/**
 * Determines whether React Flow viewport virtualization (`onlyRenderVisibleElements`)
 * should be enabled for the active map.
 *
 * Always returns `false`: `@xyflow/react` v12's internal `isEdgeVisible` culls edges
 * solely by the bounding box of `sourceNode` and `targetNode`, ignoring custom
 * waypoints (`data.waypoints`), dragged label offsets (`data.labelPos`), curved
 * Bezier arches, and `EdgeLabelProxyNode` / Connection Lore Box attachments. Enabling
 * it causes visible connection labels and curves to disappear when zooming into
 * waypointed or curved arcs while leaving orphaned proxy handles and Lore tethers.
 *
 * Pan/zoom 60fps performance is instead handled outside React by `.dcc-viewport-moving`
 * compositor fast-path, `contain: layout style`, `FastCanvasGrid`, `SharedEdgeMarkers`,
 * `lazyEdgeProxies`, `Low-Spec` shadow/animation overrides, and Chromium's GPU tile culling.
 */
export function shouldVirtualizeViewport(
  _renderedNodeCount: number,
  _perfMode: CanvasPerfMode,
  _isExportingRender = false
): boolean {
  return false
}
