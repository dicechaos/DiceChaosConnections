export type UpdateInstallMode = 'auto' | 'manual-download' | 'dev'

export type UpdatePhase =
  | 'idle'
  | 'checking'
  | 'available'
  | 'not-available'
  | 'downloading'
  | 'downloaded'
  | 'error'

export interface UpdateProgressInfo {
  percent: number
  bytesPerSecond: number
  transferred: number
  total: number
}

export interface UpdateStateSnapshot {
  phase: UpdatePhase
  currentVersion: string
  availableVersion?: string
  releaseName?: string
  releaseDate?: string
  releaseNotes?: string
  releaseUrl: string
  installMode: UpdateInstallMode
  installModeReason?: string
  progress?: UpdateProgressInfo
  errorMessage?: string
  checkedAt?: string
  lastCheckManual: boolean
}

export interface ReleaseNoteBlock {
  kind: 'heading' | 'bullet' | 'paragraph'
  text: string
}

export const GITHUB_OWNER = 'dicechaos'
export const GITHUB_REPO = 'DiceChaosConnections'
export const GITHUB_RELEASES_BASE_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`

export const UPDATE_AUTO_CHECK_STORAGE_KEY = 'dcc:update-auto-check'
export const UPDATE_SKIPPED_VERSION_STORAGE_KEY = 'dcc:update-skipped-version'

const SEMVER_TAG_PATTERN = /^[vV]?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/

export function normalizeVersionString(raw?: string | null): string {
  if (!raw) return ''
  return raw.trim().replace(/^[vV]+/, '')
}

interface ParsedSemver {
  major: number
  minor: number
  patch: number
  prerelease: string[]
}

function parseSemver(raw?: string | null): ParsedSemver | null {
  if (!raw) return null
  const match = raw.trim().match(SEMVER_TAG_PATTERN)
  if (!match) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.').filter(Boolean) : []
  }
}

/**
 * SemVer 2.0.0 comparator returning > 0 if `a > b`, < 0 if `a < b`, and 0 if equal.
 * Stable versions sort strictly higher than prereleases of the same core tuple
 * (e.g., `1.1.0` > `1.1.0-beta.1` > `1.0.1`).
 */
export function compareSemver(a?: string | null, b?: string | null): number {
  const pa = parseSemver(a)
  const pb = parseSemver(b)
  if (!pa && !pb) return 0
  if (!pa) return -1
  if (!pb) return 1

  if (pa.major !== pb.major) return pa.major - pb.major
  if (pa.minor !== pb.minor) return pa.minor - pb.minor
  if (pa.patch !== pb.patch) return pa.patch - pb.patch

  const aHasPre = pa.prerelease.length > 0
  const bHasPre = pb.prerelease.length > 0
  if (!aHasPre && !bHasPre) return 0
  if (!aHasPre && bHasPre) return 1
  if (aHasPre && !bHasPre) return -1

  const len = Math.max(pa.prerelease.length, pb.prerelease.length)
  for (let i = 0; i < len; i++) {
    const segA = pa.prerelease[i]
    const segB = pb.prerelease[i]
    if (segA === undefined) return -1
    if (segB === undefined) return 1
    const numA = /^\d+$/.test(segA) ? Number(segA) : null
    const numB = /^\d+$/.test(segB) ? Number(segB) : null
    if (numA !== null && numB !== null) {
      if (numA !== numB) return numA - numB
    } else if (numA !== null) {
      return -1
    } else if (numB !== null) {
      return 1
    } else if (segA !== segB) {
      return segA < segB ? -1 : 1
    }
  }
  return 0
}

export function isNewerVersion(candidate?: string | null, current?: string | null): boolean {
  if (!parseSemver(candidate) || !parseSemver(current)) return false
  return compareSemver(candidate, current) > 0
}

export function buildReleasePageUrl(version?: string | null): string {
  if (version && parseSemver(version)) {
    return `${GITHUB_RELEASES_BASE_URL}/tag/v${normalizeVersionString(version)}`
  }
  return `${GITHUB_RELEASES_BASE_URL}/latest`
}

export function isAllowedReleaseUrl(rawUrl?: string | null): boolean {
  if (!rawUrl) return false
  try {
    const parsed = new URL(rawUrl)
    if (parsed.protocol !== 'https:') return false
    if (parsed.hostname !== 'github.com') return false
    const expectedPrefix = `/${GITHUB_OWNER}/${GITHUB_REPO}/releases`
    return (
      parsed.pathname === expectedPrefix || parsed.pathname.startsWith(`${expectedPrefix}/`)
    )
  } catch {
    return false
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code)
      return Number.isFinite(n) && n >= 32 && n <= 126 ? String.fromCharCode(n) : ''
    })
}

function cleanInlineMarkdown(line: string): string {
  return line
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalizeRawReleaseNotes(
  raw: string | Array<{ version?: string; note?: string | null }> | null | undefined
): string {
  if (!raw) return ''
  if (Array.isArray(raw)) {
    return raw
      .map((entry) => {
        const header = entry?.version ? `## v${normalizeVersionString(entry.version)}\n` : ''
        return `${header}${entry?.note || ''}`.trim()
      })
      .filter(Boolean)
      .join('\n\n')
  }
  return String(raw)
}

/**
 * Safely converts untrusted GitHub release notes (HTML from Atom feeds or Markdown from
 * GitHub REST API) into structured plain-text blocks for XSS-free React rendering (zero innerHTML).
 */
export function parseReleaseNotes(
  raw: string | Array<{ version?: string; note?: string | null }> | null | undefined,
  maxBlocks = 80
): ReleaseNoteBlock[] {
  const source = normalizeRawReleaseNotes(raw)
  if (!source.trim()) return []

  // Strip executable/style containers completely before normalizing structural HTML tags
  let normalized = source
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '\n')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '\n')
    .replace(/<h[1-6]\b[^>]*>/gi, '\n## ')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|ul|ol|blockquote|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '')

  normalized = decodeHtmlEntities(normalized).replace(/\r\n?/g, '\n')

  const blocks: ReleaseNoteBlock[] = []
  for (const rawLine of normalized.split('\n')) {
    const trimmed = rawLine.trim()
    if (!trimmed) continue
    if (/^[-*_]{3,}$/.test(trimmed)) continue

    if (/^#{1,6}\s+/.test(trimmed)) {
      const text = cleanInlineMarkdown(trimmed.replace(/^#{1,6}\s+/, ''))
      if (text) blocks.push({ kind: 'heading', text })
    } else if (/^[-*•]\s+/.test(trimmed)) {
      const text = cleanInlineMarkdown(trimmed.replace(/^[-*•]\s+/, ''))
      if (text) blocks.push({ kind: 'bullet', text })
    } else if (/^\d+\.\s+/.test(trimmed)) {
      const text = cleanInlineMarkdown(trimmed.replace(/^\d+\.\s+/, ''))
      if (text) blocks.push({ kind: 'bullet', text })
    } else {
      const text = cleanInlineMarkdown(trimmed)
      if (text) blocks.push({ kind: 'paragraph', text })
    }

    if (blocks.length >= maxBlocks) break
  }

  return blocks
}

export function formatBytes(bytes?: number | null): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}

export function formatTransferSpeed(bytesPerSecond?: number | null): string {
  if (
    typeof bytesPerSecond !== 'number' ||
    !Number.isFinite(bytesPerSecond) ||
    bytesPerSecond <= 0
  ) {
    return ''
  }
  return `${formatBytes(bytesPerSecond)}/s`
}

export function loadAutoCheckEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true
    return window.localStorage.getItem(UPDATE_AUTO_CHECK_STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

export function persistAutoCheckEnabled(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(UPDATE_AUTO_CHECK_STORAGE_KEY, String(enabled))
  } catch {
    // Ignore storage errors
  }
}

export function loadSkippedVersion(): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    const raw = window.localStorage.getItem(UPDATE_SKIPPED_VERSION_STORAGE_KEY)
    return raw ? normalizeVersionString(raw) : null
  } catch {
    return null
  }
}

export function persistSkippedVersion(version: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    if (!version) {
      window.localStorage.removeItem(UPDATE_SKIPPED_VERSION_STORAGE_KEY)
    } else {
      window.localStorage.setItem(
        UPDATE_SKIPPED_VERSION_STORAGE_KEY,
        normalizeVersionString(version)
      )
    }
  } catch {
    // Ignore storage errors
  }
}
