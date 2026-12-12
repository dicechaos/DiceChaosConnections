import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles
} from 'lucide-react'
import { NativeModal } from './NativeModal'
import { AppLogoIcon } from './AppLogoIcon'
import {
  UpdateStateSnapshot,
  formatBytes,
  formatTransferSpeed,
  parseReleaseNotes
} from '../../../shared/updaterUtils'

interface UpdateModalProps {
  open: boolean
  onClose: () => void
  state: UpdateStateSnapshot
  isDirty: boolean
  autoCheckEnabled: boolean
  skippedVersion: string | null
  hasElectronUpdaterApi: boolean
  onToggleAutoCheck: (enabled: boolean) => void
  onCheckNow: () => void
  onDownloadNow: () => void
  onInstallNow: () => void
  onSaveAndInstall: () => Promise<void>
  onOpenReleasePage: (version?: string) => void
  onSkipVersion: (version: string | null) => void
}

function formatReleaseDate(raw?: string): string | null {
  if (!raw) return null
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function UpdateModal({
  open,
  onClose,
  state,
  isDirty,
  autoCheckEnabled,
  skippedVersion,
  hasElectronUpdaterApi,
  onToggleAutoCheck,
  onCheckNow,
  onDownloadNow,
  onInstallNow,
  onSaveAndInstall,
  onOpenReleasePage,
  onSkipVersion
}: UpdateModalProps) {
  const [isSavingBeforeInstall, setIsSavingBeforeInstall] = useState(false)

  const parsedNotes = useMemo(() => parseReleaseNotes(state.releaseNotes), [state.releaseNotes])
  const releaseDateLabel = useMemo(() => formatReleaseDate(state.releaseDate), [state.releaseDate])
  const checkedClock = useMemo(() => {
    if (!state.checkedAt) return null
    const d = new Date(state.checkedAt)
    if (Number.isNaN(d.getTime())) return null
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }, [state.checkedAt])

  const isChecking = state.phase === 'checking'
  const isAvailable = state.phase === 'available'
  const isDownloading = state.phase === 'downloading'
  const isDownloaded = state.phase === 'downloaded'
  const isUpToDate = state.phase === 'not-available'
  const isError = state.phase === 'error'
  const canSelfInstall = hasElectronUpdaterApi && state.installMode === 'auto'
  const isCurrentCandidateSkipped = Boolean(
    state.availableVersion && skippedVersion === state.availableVersion
  )

  const percent = state.progress?.percent ?? 0
  const speedText = formatTransferSpeed(state.progress?.bytesPerSecond)
  const transferredText =
    state.progress && state.progress.total > 0
      ? `${formatBytes(state.progress.transferred)} / ${formatBytes(state.progress.total)}`
      : null

  const handleSaveAndInstallClick = async () => {
    setIsSavingBeforeInstall(true)
    try {
      await onSaveAndInstall()
    } finally {
      setIsSavingBeforeInstall(false)
    }
  }

  return (
    <NativeModal
      open={open}
      onClose={onClose}
      title="Software Updates"
      maxWidthClass="max-w-lg"
      lightDismiss={true}
    >
      <div className="flex flex-col gap-3.5 text-xs">
        {/* Top App Version & Status Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-3 rounded-lg bg-slate-900 text-slate-100 border border-slate-700">
          <div className="flex items-center gap-2.5 min-w-0">
            <AppLogoIcon size={28} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[13px] font-bold tracking-tight">Dice Chaos Connections</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-bold tracking-wider bg-slate-800 text-slate-200 border border-slate-600">
                  v{state.currentVersion}
                </span>
                {state.availableVersion && (isAvailable || isDownloading || isDownloaded) && (
                  <>
                    <span className="text-slate-400" aria-hidden="true">
                      →
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      v{state.availableVersion}
                    </span>
                  </>
                )}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {releaseDateLabel && (isAvailable || isDownloading || isDownloaded)
                  ? `Released ${releaseDateLabel} on GitHub`
                  : checkedClock
                    ? `Last checked at ${checkedClock} via GitHub Releases`
                    : 'Checks official GitHub Releases (github.com/dicechaos/DiceChaosConnections)'}
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {isChecking && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/35 text-[10px] font-bold">
                <Loader2 size={11} className="animate-spin" aria-hidden="true" />
                Checking…
              </span>
            )}
            {isAvailable && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 text-[10px] font-bold">
                <Sparkles size={11} aria-hidden="true" />
                Update Available
              </span>
            )}
            {isDownloading && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/35 text-[10px] font-bold">
                <Download size={11} aria-hidden="true" />
                {Math.round(percent)}%
              </span>
            )}
            {isDownloaded && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 border border-emerald-400/45 text-[10px] font-bold">
                <CheckCircle2 size={11} aria-hidden="true" />
                Ready to Install
              </span>
            )}
            {isUpToDate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 text-[10px] font-bold">
                <CheckCircle2 size={11} aria-hidden="true" />
                Up to Date
              </span>
            )}
            {isError && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/35 text-[10px] font-bold">
                <AlertTriangle size={11} aria-hidden="true" />
                Check Failed
              </span>
            )}
          </div>
        </div>

        {/* Up-to-date message */}
        {isUpToDate && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <div>
              <div className="font-bold">You are running the latest version (v{state.currentVersion}).</div>
              <p className="text-[11px] opacity-85 mt-0.5">
                No newer stable release is currently published on GitHub.
              </p>
            </div>
          </div>
        )}

        {/* Idle / Browser Preview message */}
        {state.phase === 'idle' && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
            <Info size={15} className="shrink-0 mt-0.5 text-sky-500" aria-hidden="true" />
            <div>
              <div className="font-semibold">
                {hasElectronUpdaterApi
                  ? 'Ready to check GitHub for newer releases.'
                  : 'Desktop updater is active in the installed Electron app.'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {hasElectronUpdaterApi
                  ? 'Dice Chaos Connections only contacts GitHub Releases when checking or downloading an update you approve.'
                  : 'You are viewing the browser dev preview — open GitHub Releases to download packaged desktop builds.'}
              </p>
            </div>
          </div>
        )}

        {/* Error banner */}
        {isError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/12 border border-amber-500/40 text-amber-950 dark:text-amber-200"
          >
            <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <div className="min-w-0">
              <div className="font-bold">Could not complete update check</div>
              <p className="text-[11px] opacity-90 mt-0.5 break-words">
                {state.errorMessage || 'GitHub could not be reached. Please check your connection or open Releases manually.'}
              </p>
            </div>
          </div>
        )}

        {/* Live Download Progress */}
        {isDownloading && (
          <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-sky-500/10 border border-sky-500/30">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
              <span>Downloading v{state.availableVersion}…</span>
              <span>{percent.toFixed(0)}%</span>
            </div>
            <progress
              className="dcc-progress w-full"
              value={percent}
              max={100}
              aria-label="Update download progress"
            />
            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-600 dark:text-slate-400">
              <span>{transferredText || 'Verifying blocks with GitHub…'}</span>
              <span>{speedText || 'Working in background — you can close this window'}</span>
            </div>
          </div>
        )}

        {/* Platform capability note when in-app auto-install isn't available in Electron */}
        {hasElectronUpdaterApi &&
          !canSelfInstall &&
          (isAvailable || state.installMode !== 'auto') &&
          state.installModeReason && (
          <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-slate-100/90 dark:bg-[#172342] border border-slate-200/90 dark:border-slate-700/80 text-[11px] text-slate-600 dark:text-slate-300">
            <Info size={14} className="shrink-0 mt-0.5 text-sky-500" aria-hidden="true" />
            <span>{state.installModeReason}</span>
          </div>
        )}

        {/* XSS-Safe Structured Release Notes */}
        {(isAvailable || isDownloading || isDownloaded) && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                What&apos;s New in v{state.availableVersion}
              </h3>
              <button
                type="button"
                onClick={() => onOpenReleasePage(state.availableVersion)}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Full Notes on GitHub
                <ExternalLink size={11} aria-hidden="true" />
              </button>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0b1226] p-3 max-h-52 overflow-y-auto overscroll-contain dcc-scroll-y dcc-scroll-shadow flex flex-col gap-1.5 text-[11.5px] leading-relaxed text-slate-700 dark:text-slate-200">
              {parsedNotes.length > 0 ? (
                parsedNotes.map((block, idx) => {
                  if (block.kind === 'heading') {
                    return (
                      <h4
                        key={idx}
                        className="font-bold text-[12px] text-slate-900 dark:text-white mt-1.5 first:mt-0"
                      >
                        {block.text}
                      </h4>
                    )
                  }
                  if (block.kind === 'bullet') {
                    return (
                      <div key={idx} className="flex items-start gap-2 pl-1">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0"
                        />
                        <span>{block.text}</span>
                      </div>
                    )
                  }
                  return <p key={idx}>{block.text}</p>
                })
              ) : (
                <p className="text-slate-500 dark:text-slate-400 italic">
                  Open GitHub Releases to read the full release notes for v{state.availableVersion}.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Unsaved Campaign Safety Guard before Restart & Install */}
        {isDownloaded && isDirty && (
          <div
            role="alert"
            className="flex flex-col gap-2.5 p-3 rounded-lg bg-amber-500/15 border border-amber-500/45 text-amber-950 dark:text-amber-100"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <div>
                <div className="font-bold">You have unsaved campaign changes</div>
                <p className="text-[11px] opacity-90 mt-0.5">
                  Installing v{state.availableVersion} will restart Dice Chaos Connections (and close any open Player TV window). Save your map first so nothing is lost.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isSavingBeforeInstall}
                onClick={() => void handleSaveAndInstallClick()}
                className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save size={13} aria-hidden="true" />
                {isSavingBeforeInstall ? 'Saving…' : 'Save Campaign & Restart'}
              </button>
              <button
                type="button"
                disabled={isSavingBeforeInstall}
                onClick={onInstallNow}
                className="px-3 py-1.5 rounded-md bg-red-600/90 hover:bg-red-700 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw size={13} aria-hidden="true" />
                Discard Unsaved &amp; Restart
              </button>
            </div>
          </div>
        )}

        {/* Primary Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/80">
          <div className="flex items-center gap-2 flex-wrap">
            {isAvailable && state.availableVersion && (
              <button
                type="button"
                onClick={() =>
                  onSkipVersion(isCurrentCandidateSkipped ? null : state.availableVersion!)
                }
                className="px-2.5 py-1.5 rounded-md text-[11px] font-medium bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                {isCurrentCandidateSkipped
                  ? `Unskip v${state.availableVersion}`
                  : `Skip v${state.availableVersion}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenReleasePage(state.availableVersion)}
              className="px-2.5 py-1.5 rounded-md text-[11px] font-medium bg-slate-200/70 dark:bg-[#172342] hover:bg-slate-200 dark:hover:bg-[#1f2e54] text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink size={12} aria-hidden="true" />
              GitHub Releases
            </button>
          </div>

          <div className="flex items-center gap-2">
            {(state.phase === 'idle' || isUpToDate || isError) && hasElectronUpdaterApi && (
              <button
                type="button"
                onClick={onCheckNow}
                className="px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw size={13} aria-hidden="true" />
                {isUpToDate || isError ? 'Check Again' : 'Check for Updates'}
              </button>
            )}

            {isChecking && (
              <button
                type="button"
                disabled
                className="px-3 py-1.5 rounded-md bg-sky-600/70 text-white font-semibold inline-flex items-center gap-1.5 opacity-80 cursor-not-allowed"
              >
                <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                Checking GitHub…
              </button>
            )}

            {isAvailable && canSelfInstall && (
              <button
                type="button"
                onClick={onDownloadNow}
                className="px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download size={13} aria-hidden="true" />
                Download v{state.availableVersion}
              </button>
            )}

            {isAvailable && !canSelfInstall && (
              <button
                type="button"
                onClick={() => onOpenReleasePage(state.availableVersion)}
                className="px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ExternalLink size={13} aria-hidden="true" />
                Download v{state.availableVersion} from GitHub
              </button>
            )}

            {isDownloaded && !isDirty && (
              <button
                type="button"
                onClick={onInstallNow}
                className="px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw size={13} aria-hidden="true" />
                Restart &amp; Install v{state.availableVersion}
              </button>
            )}
          </div>
        </div>

        {/* Offline-First Startup Check Preference */}
        <label className="flex items-start gap-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/70 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoCheckEnabled}
            onChange={(e) => onToggleAutoCheck(e.target.checked)}
            className="mt-0.5 rounded border-slate-400 text-sky-600 focus:ring-sky-500 cursor-pointer"
          />
          <div>
            <div className="font-semibold text-slate-700 dark:text-slate-200">
              Automatically check GitHub for updates on startup
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              Read-only check · never downloads automatically · fails silently when offline · zero telemetry
            </div>
          </div>
        </label>
      </div>
    </NativeModal>
  )
}
