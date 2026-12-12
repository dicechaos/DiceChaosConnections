import { useEffect, useId, useRef } from 'react'
import { Download, RotateCcw, Sparkles, X } from 'lucide-react'

interface UpdateToastProps {
  open: boolean
  suppressed: boolean
  version: string
  phase: 'available' | 'downloaded'
  canSelfInstall: boolean
  onOpenModal: () => void
  onSkipVersion: () => void
  onDismiss: () => void
}

/**
 * Non-blocking, persistent update notification built on native `popover="manual"`
 * so it never steals focus mid-session, stays above canvas chrome in the Top Layer,
 * is suppressed whenever a modal dialog is open, and pairs with `ariaNotify()` + live region fallback.
 */
export function UpdateToast({
  open,
  suppressed,
  version,
  phase,
  canSelfInstall,
  onOpenModal,
  onSkipVersion,
  onDismiss
}: UpdateToastProps) {
  const toastId = useId()
  const popoverRef = useRef<HTMLDivElement>(null)
  const announcedKeyRef = useRef<string | null>(null)
  const shouldShow = open && !suppressed

  useEffect(() => {
    const el = popoverRef.current
    if (!el) return

    if (shouldShow) {
      try {
        if (!el.matches(':popover-open')) {
          el.showPopover()
        }
      } catch {
        // Fallback when Popover API is unavailable
      }

      const announceKey = `${phase}:${version}`
      if (announcedKeyRef.current !== announceKey) {
        announcedKeyRef.current = announceKey
        const message =
          phase === 'downloaded'
            ? `Dice Chaos Connections version ${version} is downloaded and ready to install. Actions available.`
            : `Dice Chaos Connections version ${version} is available on GitHub. Actions available.`
        const docAny = document as unknown as { ariaNotify?: (msg: string) => void }
        if (typeof docAny.ariaNotify === 'function') {
          try {
            docAny.ariaNotify(message)
          } catch {
            window.dispatchEvent(new CustomEvent('dcc:announce', { detail: { message } }))
          }
        } else {
          window.dispatchEvent(new CustomEvent('dcc:announce', { detail: { message } }))
        }
      }
    } else {
      try {
        if (el.matches(':popover-open')) {
          el.hidePopover()
        }
      } catch {
        // Ignore
      }
    }
  }, [shouldShow, phase, version])

  return (
    <div role="region" aria-label="Software update notifications" className="no-export">
      <div
        ref={popoverRef}
        id={toastId}
        {...({ popover: 'manual' } as any)}
        data-testid="dcc-update-toast"
        className={`dcc-update-toast no-export dcc-surface-panel border border-emerald-500/45 shadow-2xl rounded-xl p-3 text-xs text-slate-800 dark:text-slate-100 ${
          shouldShow ? 'dcc-update-toast-visible' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <span className="mt-0.5 p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
              {phase === 'downloaded' ? (
                <RotateCcw size={14} aria-hidden="true" />
              ) : (
                <Sparkles size={14} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 dark:text-white leading-snug">
                {phase === 'downloaded'
                  ? `Update v${version} Ready`
                  : `Update v${version} Available`}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                {phase === 'downloaded'
                  ? 'Downloaded and verified. Restart whenever you are ready.'
                  : canSelfInstall
                    ? 'A new Dice Chaos Connections release is on GitHub.'
                    : 'A new release is ready to download on GitHub.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            popoverTarget={toastId}
            popoverTargetAction="hide"
            onClick={onDismiss}
            aria-label="Close update notification"
            title="Dismiss notification"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors cursor-pointer shrink-0"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-1.5 mt-2.5">
          {phase === 'available' && (
            <button
              type="button"
              onClick={onSkipVersion}
              className="px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1f2e54] transition-colors cursor-pointer"
            >
              Skip v{version}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenModal}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            {phase === 'downloaded' ? (
              <>
                <RotateCcw size={11} aria-hidden="true" />
                Review &amp; Restart
              </>
            ) : (
              <>
                <Download size={11} aria-hidden="true" />
                View Update
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
