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
 * - Always `false` during PNG poster export so off-screen cards are captured cleanly.
 * - `auto`: enables automatically above 75 rendered nodes (avoids mid-pan mount/unmount churn
 *   on small/medium maps while keeping huge 100–400 node conspiracy boards smooth).
 * - `low-spec`: enables above 40 rendered nodes for weak integrated GPUs / older laptops.
 * - `quality`: enables only on extreme graphs (> 150 rendered nodes).
 */
export function shouldVirtualizeViewport(
  renderedNodeCount: number,
  perfMode: CanvasPerfMode,
  isExportingRender = false
): boolean {
  if (isExportingRender) return false
  if (perfMode === 'low-spec') return renderedNodeCount > 40
  if (perfMode === 'quality') return renderedNodeCount > 150
  return renderedNodeCount > 75
}
