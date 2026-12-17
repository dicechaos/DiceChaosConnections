export const CAMPAIGN_FILE_EXT = 'dcmind'
export const CAMPAIGN_FILE_DOT_EXT = '.dcmind'
export const LEGACY_CAMPAIGN_EXT = 'json'
export const CAMPAIGN_MIME_TYPE = 'application/vnd.dicechaos.mind+json'
export const CAMPAIGN_FILE_FORMAT_ID = 'dice-chaos-mind' as const
export const AUTOSAVE_RECOVERY_FILENAME = `autosave-recovery${CAMPAIGN_FILE_DOT_EXT}`

export interface CampaignFileFilter {
  name: string
  extensions: string[]
}

export const CAMPAIGN_SAVE_FILTERS: CampaignFileFilter[] = [
  { name: 'Dice Chaos Mind Map', extensions: [CAMPAIGN_FILE_EXT] },
  { name: 'Legacy Campaign JSON', extensions: [LEGACY_CAMPAIGN_EXT] }
]

export const PLAYER_HANDOUT_SAVE_FILTERS: CampaignFileFilter[] = [
  { name: 'Dice Chaos Player Mind Map', extensions: [CAMPAIGN_FILE_EXT] },
  { name: 'Legacy Campaign JSON', extensions: [LEGACY_CAMPAIGN_EXT] }
]

export const CAMPAIGN_OPEN_FILTERS: CampaignFileFilter[] = [
  { name: 'Dice Chaos Mind Maps', extensions: [CAMPAIGN_FILE_EXT, LEGACY_CAMPAIGN_EXT] },
  { name: 'Dice Chaos Mind Map (.dcmind)', extensions: [CAMPAIGN_FILE_EXT] },
  { name: 'Legacy Campaign JSON (.json)', extensions: [LEGACY_CAMPAIGN_EXT] }
]

const IGNORED_ARGV_CONFIG_NAMES = new Set([
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'tsconfig.node.json',
  'tsconfig.web.json',
  'manifest.json',
  'extensions.json',
  'launch.json',
  'settings.json'
])

export function sanitizeFileStem(name?: string, fallback = 'campaign'): string {
  const cleaned = (name || '')
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^\.+|\.+$/g, '')
    .trim()
  return cleaned || fallback
}

export function buildCampaignFileName(title?: string, fallback = 'campaign', suffix = ''): string {
  return `${sanitizeFileStem(title, fallback)}${suffix}${CAMPAIGN_FILE_DOT_EXT}`
}

export function buildSaveAsDefaultPath(
  activePath: string | null | undefined,
  suggestedTitle?: string
): string {
  if (activePath && activePath.trim()) {
    const trimmed = activePath.trim()
    if (/\.json$/i.test(trimmed)) {
      return trimmed.replace(/\.json$/i, CAMPAIGN_FILE_DOT_EXT)
    }
    if (/\.dcmind$/i.test(trimmed)) {
      return trimmed
    }
    return `${trimmed}${CAMPAIGN_FILE_DOT_EXT}`
  }
  return buildCampaignFileName(suggestedTitle, 'campaign')
}

export function isSupportedCampaignFilePath(filePath: string): boolean {
  return /\.(dcmind|json)$/i.test((filePath || '').trim())
}

export function extractCampaignFileFromArgv(
  argv: readonly string[],
  isDefaultApp = false
): string | null {
  const startIdx = isDefaultApp ? 2 : 1
  if (!Array.isArray(argv) || argv.length <= startIdx) return null

  let legacyJsonMatch: string | null = null
  for (let i = startIdx; i < argv.length; i++) {
    const raw = (argv[i] || '').trim().replace(/^"(.*)"$/, '$1')
    if (!raw || raw.startsWith('-')) continue
    if (/^(https?|file|devtools|about):/i.test(raw)) continue

    if (/\.dcmind$/i.test(raw)) {
      return raw
    }
    if (/\.json$/i.test(raw)) {
      const normalizedBase = raw.split(/[\\/]/).pop()?.toLowerCase() || ''
      if (!IGNORED_ARGV_CONFIG_NAMES.has(normalizedBase) && !legacyJsonMatch) {
        legacyJsonMatch = raw
      }
    }
  }
  return legacyJsonMatch
}

export function looksLikeCampaignPayload(parsed: unknown): boolean {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false
  const obj = parsed as Record<string, unknown>
  return Array.isArray(obj.nodes) && Array.isArray(obj.edges)
}
