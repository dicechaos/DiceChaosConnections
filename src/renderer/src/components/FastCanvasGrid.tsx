import { memo, useEffect, useRef } from 'react'
import { useStoreApi } from '@xyflow/react'

export interface FastCanvasGridProps {
  variant: 'dots' | 'lines'
  color: string
  gap: number
  size: number
}

const MIN_FRAME_INTERVAL_MS = 15.8 // Cap grid updates cleanly at ~60fps even on 120Hz/144Hz monitors

function computeGridVisuals(
  tx: number,
  ty: number,
  zoom: number,
  baseGap: number,
  variant: 'dots' | 'lines',
  color: string,
  dotSize: number
): {
  backgroundImage: string
  backgroundSize: string
  backgroundPosition: string
} {
  const safeZoom = Number.isFinite(zoom) && zoom > 0.01 ? zoom : 1
  let scaledGap = Math.max(1, baseGap) * safeZoom
  // Prevent sub-pixel moire rasterization stalls on weak GPUs when zoomed far out
  let guard = 0
  while (scaledGap < 10 && guard < 8) {
    scaledGap *= 2
    guard++
  }

  const sizePx = `${scaledGap.toFixed(2)}px ${scaledGap.toFixed(2)}px`
  const offsetX = ((tx % scaledGap) + scaledGap) % scaledGap
  const offsetY = ((ty % scaledGap) + scaledGap) % scaledGap
  const posPx = `${offsetX.toFixed(2)}px ${offsetY.toFixed(2)}px`

  if (variant === 'lines') {
    return {
      backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
      backgroundSize: sizePx,
      backgroundPosition: posPx
    }
  }

  const r = Math.max(0.55, Math.min(2.0, dotSize * 0.65 * Math.sqrt(Math.max(0.25, safeZoom))))
  return {
    backgroundImage: `radial-gradient(circle, ${color} ${r.toFixed(2)}px, transparent ${(r + 0.25).toFixed(2)}px)`,
    backgroundSize: sizePx,
    backgroundPosition: posPx
  }
}

/**
 * GPU-friendly, zero-React-render CSS background grid replacing React Flow's per-frame SVG `<Background />`.
 * Subscribes directly to React Flow's transform store and updates CSS background properties at most once per
 * 60fps frame (with trailing settle flush), avoiding full-viewport SVG `<pattern>` rebuilds on weak GPUs.
 */
function FastCanvasGridComponent({ variant, color, gap, size }: FastCanvasGridProps) {
  const store = useStoreApi()
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = layerRef.current
    if (!el) return

    let rafId: number | null = null
    let lastPaintAt = 0
    let lastBgImage = ''

    const applyTransform = (transform: [number, number, number]) => {
      const [tx, ty, zoom] = transform
      const visuals = computeGridVisuals(tx, ty, zoom, gap, variant, color, size)
      if (visuals.backgroundImage !== lastBgImage) {
        el.style.backgroundImage = visuals.backgroundImage
        lastBgImage = visuals.backgroundImage
      }
      el.style.backgroundSize = visuals.backgroundSize
      el.style.backgroundPosition = visuals.backgroundPosition
    }

    // Immediate initial paint
    applyTransform(store.getState().transform as [number, number, number])

    let pendingTransform: [number, number, number] | null = null

    const flush = (now: number) => {
      rafId = null
      if (!pendingTransform) return
      if (now - lastPaintAt < MIN_FRAME_INTERVAL_MS) {
        rafId = requestAnimationFrame(flush)
        return
      }
      lastPaintAt = now
      const next = pendingTransform
      pendingTransform = null
      applyTransform(next)
    }

    const unsubscribe = store.subscribe((state, prevState) => {
      const cur = state.transform
      const prev = prevState.transform
      if (cur[0] === prev[0] && cur[1] === prev[1] && cur[2] === prev[2]) return
      pendingTransform = [cur[0], cur[1], cur[2]]
      if (rafId === null) {
        rafId = requestAnimationFrame(flush)
      }
    })

    return () => {
      unsubscribe()
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [store, variant, color, gap, size])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-testid="dcc-fast-canvas-grid"
      className="react-flow__background pointer-events-none absolute inset-0"
      style={{ zIndex: 0, backgroundColor: 'transparent' }}
    />
  )
}

export const FastCanvasGrid = memo(FastCanvasGridComponent)
