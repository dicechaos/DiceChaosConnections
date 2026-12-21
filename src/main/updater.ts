import { app, BrowserWindow, ipcMain, net, shell } from 'electron'
import { autoUpdater, type ProgressInfo, type UpdateInfo } from 'electron-updater'
import * as fs from 'fs'
import { dirname, join, normalize } from 'path'
import {
  GITHUB_OWNER,
  GITHUB_REPO,
  GITHUB_RELEASES_BASE_URL,
  UpdateInstallMode,
  UpdateStateSnapshot,
  buildReleasePageUrl,
  isAllowedReleaseUrl,
  isNewerVersion,
  normalizeRawReleaseNotes,
  normalizeVersionString
} from '../shared/updaterUtils'

export interface RegisterUpdaterOptions {
  getMainWindow: () => BrowserWindow | null
  prepareForQuitAndInstall: () => void
}

interface DetectedInstallCapability {
  mode: UpdateInstallMode
  reason?: string
}

interface GitHubReleaseApiPayload {
  tag_name?: string
  name?: string
  body?: string
  published_at?: string
  html_url?: string
  draft?: boolean
  prerelease?: boolean
}

const GITHUB_API_LATEST_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`
const GITHUB_API_TAG_BASE = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/tags/`

function hasAppUpdateConfig(): boolean {
  try {
    return fs.existsSync(join(process.resourcesPath, 'app-update.yml'))
  } catch {
    return false
  }
}

function isWindowsNsisInstall(): boolean {
  if (process.env.PORTABLE_EXECUTABLE_DIR) return false
  try {
    const exePath = normalize(app.getPath('exe'))
    const exeDir = dirname(exePath)
    const entries = fs.readdirSync(exeDir)
    if (entries.some((name) => /^uninstall.*\.exe$/i.test(name))) {
      return true
    }

    const lowerDir = exeDir.toLowerCase()
    const localAppData = (process.env.LOCALAPPDATA || '').toLowerCase()
    const programFiles = (process.env.PROGRAMFILES || '').toLowerCase()
    const programFilesX86 = (process.env['PROGRAMFILES(X86)'] || '').toLowerCase()

    if (localAppData && lowerDir.startsWith(join(localAppData, 'programs').toLowerCase())) {
      return true
    }
    if (programFiles && lowerDir.startsWith(programFiles)) {
      return true
    }
    if (programFilesX86 && lowerDir.startsWith(programFilesX86)) {
      return true
    }
  } catch {
    // Fall through to portable/manual detection
  }
  return false
}

export function detectUpdateInstallMode(): DetectedInstallCapability {
  if (!app.isPackaged) {
    return {
      mode: 'dev',
      reason:
        'Development build — automatic self-install is disabled locally; open GitHub Releases to download packaged installers.'
    }
  }

  if (process.platform === 'win32') {
    if (hasAppUpdateConfig() && isWindowsNsisInstall()) {
      return { mode: 'auto' }
    }
    return {
      mode: 'manual-download',
      reason:
        'Portable ZIP edition — download the latest portable archive from GitHub to keep your folder self-contained.'
    }
  }

  if (process.platform === 'linux') {
    if (Boolean(process.env.APPIMAGE) && hasAppUpdateConfig()) {
      return { mode: 'auto' }
    }
    return {
      mode: 'manual-download',
      reason:
        'Linux package install — download the updated .deb or AppImage from GitHub Releases.'
    }
  }

  if (process.platform === 'darwin') {
    // NOTE: Squirrel.Mac requires Apple Developer ID signing + notarization for in-place updates.
    // Once macOS builds are signed & notarized, return `{ mode: 'auto' }` when `hasAppUpdateConfig()` is true.
    return {
      mode: 'manual-download',
      reason:
        'macOS builds are currently unsigned — download the latest .dmg installer directly from GitHub Releases.'
    }
  }

  return {
    mode: 'manual-download',
    reason: 'Download the latest build for your platform from GitHub Releases.'
  }
}

function formatFriendlyUpdaterError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '')
  const lower = raw.toLowerCase()
  if (
    lower.includes('err_internet_disconnected') ||
    lower.includes('enotfound') ||
    lower.includes('eai_again') ||
    lower.includes('etimedout') ||
    lower.includes('econnrefused') ||
    lower.includes('econnreset') ||
    lower.includes('network') ||
    lower.includes('abort')
  ) {
    return 'Could not reach GitHub (offline or network timeout). Try again when connected or open GitHub Releases in your browser.'
  }
  if (lower.includes('404') || lower.includes('cannot find latest')) {
    return 'Update metadata was not found on the latest GitHub Release. You can still download the installer directly from GitHub Releases.'
  }
  if (lower.includes('403') || lower.includes('429') || lower.includes('rate limit')) {
    return 'GitHub temporarily rate-limited update checks. Wait a moment or open GitHub Releases directly.'
  }
  if (lower.includes('sha512') || lower.includes('checksum')) {
    return 'Downloaded installer failed SHA-512 integrity verification and was discarded. Please retry or download directly from GitHub Releases.'
  }
  const firstLine = raw.split('\n')[0]?.trim()
  return firstLine
    ? `Update check failed: ${firstLine.slice(0, 180)}`
    : 'Update check failed. Try again or download directly from GitHub Releases.'
}

async function fetchGitHubReleaseJson(
  url: string,
  userAgent: string,
  timeoutMs = 10_000
): Promise<GitHubReleaseApiPayload | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await net.fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': userAgent
      },
      signal: controller.signal
    })
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    return (await res.json()) as GitHubReleaseApiPayload
  } finally {
    clearTimeout(timer)
  }
}

async function fetchLatestTagViaRedirect(
  userAgent: string,
  timeoutMs = 10_000
): Promise<{ version: string; releaseUrl: string } | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await net.fetch(`${GITHUB_RELEASES_BASE_URL}/latest`, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': userAgent },
      signal: controller.signal
    })
    const finalUrl = res.url || ''
    const match = finalUrl.match(/\/releases\/tag\/([^/?#]+)/i)
    if (!match?.[1]) return null
    const cleanVer = normalizeVersionString(decodeURIComponent(match[1]))
    if (!cleanVer) return null
    return {
      version: cleanVer,
      releaseUrl: buildReleasePageUrl(cleanVer)
    }
  } finally {
    clearTimeout(timer)
  }
}

export function registerUpdaterIpc({
  getMainWindow,
  prepareForQuitAndInstall
}: RegisterUpdaterOptions): void {
  const currentVersion = normalizeVersionString(app.getVersion()) || '1.4.0'
  const userAgent = `DiceChaosConnections/${currentVersion}`
  const capability = detectUpdateInstallMode()

  let state: UpdateStateSnapshot = {
    phase: 'idle',
    currentVersion,
    releaseUrl: buildReleasePageUrl(),
    installMode: capability.mode,
    installModeReason: capability.reason,
    lastCheckManual: false
  }

  let checkInFlight: Promise<UpdateStateSnapshot> | null = null
  let downloadInFlight = false
  let lastProgressEmitAt = 0

  const broadcastState = (): void => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) {
      win.webContents.send('updater:stateChange', state)
    }
  }

  const patchState = (patch: Partial<UpdateStateSnapshot>): UpdateStateSnapshot => {
    state = { ...state, ...patch }
    broadcastState()
    return state
  }

  const enrichReleaseNotesFromGitHub = async (version: string): Promise<void> => {
    try {
      const clean = normalizeVersionString(version)
      if (!clean) return
      const data = await fetchGitHubReleaseJson(`${GITHUB_API_TAG_BASE}v${clean}`, userAgent, 4500)
      if (!data) return
      const body = typeof data.body === 'string' ? data.body.trim() : ''
      if (state.availableVersion === clean && body && !state.releaseNotes?.trim()) {
        patchState({
          releaseNotes: body,
          releaseName: data.name || state.releaseName,
          releaseDate: data.published_at || state.releaseDate,
          releaseUrl:
            data.html_url && isAllowedReleaseUrl(data.html_url)
              ? data.html_url
              : buildReleasePageUrl(clean)
        })
      }
    } catch {
      // Best-effort enrichment only; never fail an already discovered update
    }
  }

  // Configure electron-updater strictly when the runtime supports native in-place self-updates
  if (capability.mode === 'auto') {
    autoUpdater.autoDownload = false
    autoUpdater.autoInstallOnAppQuit = false
    autoUpdater.allowPrerelease = false
    autoUpdater.allowDowngrade = false
    autoUpdater.fullChangelog = false

    autoUpdater.on('checking-for-update', () => {
      patchState({
        phase: 'checking',
        errorMessage: undefined
      })
    })

    autoUpdater.on('update-available', (info: UpdateInfo) => {
      const nextVersion = normalizeVersionString(info.version)
      const rawNotes = normalizeRawReleaseNotes(info.releaseNotes as any)
      patchState({
        phase: 'available',
        availableVersion: nextVersion,
        releaseName: info.releaseName || `Dice Chaos Connections v${nextVersion}`,
        releaseDate: info.releaseDate,
        releaseNotes: rawNotes || undefined,
        releaseUrl: buildReleasePageUrl(nextVersion),
        progress: undefined,
        errorMessage: undefined,
        checkedAt: new Date().toISOString()
      })
      if (!rawNotes && nextVersion) {
        void enrichReleaseNotesFromGitHub(nextVersion)
      }
    })

    autoUpdater.on('update-not-available', (info: UpdateInfo) => {
      patchState({
        phase: 'not-available',
        availableVersion: undefined,
        releaseNotes: undefined,
        progress: undefined,
        errorMessage: undefined,
        releaseUrl: buildReleasePageUrl(info?.version || currentVersion),
        checkedAt: new Date().toISOString()
      })
    })

    autoUpdater.on('download-progress', (progress: ProgressInfo) => {
      const now = Date.now()
      const pct = Number.isFinite(progress.percent)
        ? Math.max(0, Math.min(100, Math.round(progress.percent * 10) / 10))
        : 0
      if (pct < 100 && now - lastProgressEmitAt < 100) return
      lastProgressEmitAt = now
      patchState({
        phase: 'downloading',
        progress: {
          percent: pct,
          bytesPerSecond: Math.max(0, Math.round(progress.bytesPerSecond || 0)),
          transferred: Math.max(0, Math.round(progress.transferred || 0)),
          total: Math.max(0, Math.round(progress.total || 0))
        }
      })
    })

    autoUpdater.on('update-downloaded', (info: UpdateInfo) => {
      downloadInFlight = false
      const nextVersion = normalizeVersionString(info.version) || state.availableVersion
      const rawNotes = normalizeRawReleaseNotes(info.releaseNotes as any)
      patchState({
        phase: 'downloaded',
        availableVersion: nextVersion,
        releaseNotes: rawNotes || state.releaseNotes,
        releaseUrl: buildReleasePageUrl(nextVersion),
        progress: {
          percent: 100,
          bytesPerSecond: 0,
          transferred: state.progress?.total || state.progress?.transferred || 0,
          total: state.progress?.total || state.progress?.transferred || 0
        },
        errorMessage: undefined
      })
    })

    autoUpdater.on('error', (err: Error) => {
      downloadInFlight = false
      if (!state.lastCheckManual && state.phase === 'checking') {
        // Silent fail for offline background startup checks
        patchState({
          phase: 'idle',
          errorMessage: undefined,
          progress: undefined
        })
        return
      }
      patchState({
        phase: 'error',
        errorMessage: formatFriendlyUpdaterError(err),
        progress: undefined
      })
    })
  }

  const runManualGitHubReleaseCheck = async (manual: boolean): Promise<UpdateStateSnapshot> => {
    patchState({
      phase: 'checking',
      lastCheckManual: manual,
      errorMessage: undefined
    })

    try {
      let latestVersion = ''
      let releaseName: string | undefined
      let releaseDate: string | undefined
      let releaseNotes: string | undefined
      let releaseUrl = buildReleasePageUrl()

      try {
        const data = await fetchGitHubReleaseJson(GITHUB_API_LATEST_URL, userAgent, 10_000)
        if (data && !data.draft && !data.prerelease && data.tag_name) {
          latestVersion = normalizeVersionString(data.tag_name)
          releaseName = data.name || `Dice Chaos Connections v${latestVersion}`
          releaseDate = data.published_at
          releaseNotes = typeof data.body === 'string' ? data.body.trim() : undefined
          releaseUrl =
            data.html_url && isAllowedReleaseUrl(data.html_url)
              ? data.html_url
              : buildReleasePageUrl(latestVersion)
        }
      } catch (apiErr) {
        // Fallback to redirect-based /releases/latest check when GitHub REST API is rate-limited
        const fallback = await fetchLatestTagViaRedirect(userAgent, 10_000).catch(() => null)
        if (!fallback) throw apiErr
        latestVersion = fallback.version
        releaseName = `Dice Chaos Connections v${latestVersion}`
        releaseUrl = fallback.releaseUrl
      }

      const checkedAt = new Date().toISOString()
      if (latestVersion && isNewerVersion(latestVersion, currentVersion)) {
        return patchState({
          phase: 'available',
          availableVersion: latestVersion,
          releaseName,
          releaseDate,
          releaseNotes,
          releaseUrl,
          checkedAt,
          errorMessage: undefined
        })
      }

      return patchState({
        phase: 'not-available',
        availableVersion: undefined,
        releaseNotes: undefined,
        releaseUrl: latestVersion ? buildReleasePageUrl(latestVersion) : buildReleasePageUrl(),
        checkedAt,
        errorMessage: undefined
      })
    } catch (err) {
      if (!manual) {
        return patchState({
          phase: 'idle',
          errorMessage: undefined
        })
      }
      return patchState({
        phase: 'error',
        errorMessage: formatFriendlyUpdaterError(err)
      })
    }
  }

  const performCheck = async (manual: boolean): Promise<UpdateStateSnapshot> => {
    if (downloadInFlight || state.phase === 'downloading' || state.phase === 'downloaded') {
      return state
    }
    if (checkInFlight) {
      if (manual && !state.lastCheckManual) {
        patchState({ lastCheckManual: true })
      }
      return checkInFlight
    }

    const runner = (async () => {
      if (capability.mode !== 'auto') {
        return runManualGitHubReleaseCheck(manual)
      }

      patchState({
        phase: 'checking',
        lastCheckManual: manual,
        errorMessage: undefined
      })

      try {
        await autoUpdater.checkForUpdates()
        return state
      } catch (err) {
        if (!manual) {
          return patchState({
            phase: 'idle',
            errorMessage: undefined
          })
        }
        return patchState({
          phase: 'error',
          errorMessage: formatFriendlyUpdaterError(err)
        })
      }
    })()

    checkInFlight = runner
    try {
      return await runner
    } finally {
      checkInFlight = null
    }
  }

  ipcMain.handle('updater:getState', () => state)

  ipcMain.handle('updater:check', async (_event, options?: { manual?: boolean }) => {
    const manual = Boolean(options?.manual)
    return performCheck(manual)
  })

  ipcMain.handle('updater:download', async () => {
    if (capability.mode !== 'auto') {
      return {
        started: false,
        error: capability.reason || 'In-app automatic download is not supported on this build.'
      }
    }
    if (state.phase === 'downloaded') {
      return { started: true }
    }
    if (downloadInFlight || state.phase === 'downloading') {
      return { started: true }
    }
    if (state.phase !== 'available') {
      return { started: false, error: 'Check for updates before starting a download.' }
    }

    downloadInFlight = true
    lastProgressEmitAt = 0
    patchState({
      phase: 'downloading',
      lastCheckManual: true,
      errorMessage: undefined,
      progress: {
        percent: 0,
        bytesPerSecond: 0,
        transferred: 0,
        total: 0
      }
    })

    try {
      await autoUpdater.downloadUpdate()
      return { started: true }
    } catch (err) {
      downloadInFlight = false
      const msg = formatFriendlyUpdaterError(err)
      patchState({
        phase: 'error',
        errorMessage: msg,
        progress: undefined
      })
      return { started: false, error: msg }
    }
  })

  ipcMain.handle('updater:install', async () => {
    if (capability.mode !== 'auto' || state.phase !== 'downloaded') {
      return {
        launched: false,
        error: 'No downloaded update is ready to install.'
      }
    }

    // Bypass unsaved-changes close intercept (already confirmed/saved in renderer) & close Player TV
    prepareForQuitAndInstall()

    // Defer 1 tick so the IPC response resolves cleanly before quitAndInstall terminates the process
    setTimeout(() => {
      autoUpdater.quitAndInstall(false, true)
    }, 80)

    return { launched: true }
  })

  ipcMain.handle('updater:openReleasePage', async (_event, version?: string) => {
    const targetUrl = version
      ? buildReleasePageUrl(version)
      : isAllowedReleaseUrl(state.releaseUrl)
        ? state.releaseUrl
        : buildReleasePageUrl(state.availableVersion)

    if (!isAllowedReleaseUrl(targetUrl)) {
      return { opened: false }
    }
    await shell.openExternal(targetUrl)
    return { opened: true, url: targetUrl }
  })
}
