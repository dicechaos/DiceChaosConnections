import { SubMapLensColor } from '../types'

export interface SubMapLensPreset {
  label: string
  color: SubMapLensColor
}

export const SUBMAP_LENS_PRESETS: ReadonlyArray<SubMapLensPreset> = [
  { label: 'Public Mask', color: 'emerald' },
  { label: 'DM Truth', color: 'amber' },
  { label: 'Character POV', color: 'sky' },
  { label: 'Kill-Chain', color: 'rose' },
  { label: 'Faction Truth', color: 'indigo' },
  { label: 'Flashback', color: 'violet' },
  { label: 'Timeline Era', color: 'slate' }
]

const VALID_LENS_COLORS = new Set<SubMapLensColor>([
  'emerald',
  'amber',
  'sky',
  'rose',
  'indigo',
  'violet',
  'slate'
])

export function sanitizeLensTag(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined
  const trimmed = raw.trim().replace(/\s+/g, ' ')
  if (!trimmed) return undefined
  return trimmed.slice(0, 24)
}

export function sanitizeLensColor(raw?: unknown): SubMapLensColor | undefined {
  if (typeof raw !== 'string') return undefined
  const lowered = raw.trim().toLowerCase() as SubMapLensColor
  return VALID_LENS_COLORS.has(lowered) ? lowered : undefined
}

export function inferLensColorForTag(tag?: string): SubMapLensColor {
  const clean = (tag || '').trim().toLowerCase()
  const preset = SUBMAP_LENS_PRESETS.find((p) => p.label.toLowerCase() === clean)
  if (preset) return preset.color
  if (clean.includes('secret') || clean.includes('truth') || clean.includes('dm')) return 'amber'
  if (clean.includes('kill') || clean.includes('plot') || clean.includes('threat')) return 'rose'
  if (clean.includes('public') || clean.includes('mask') || clean.includes('cover')) return 'emerald'
  if (clean.includes('flash') || clean.includes('past') || clean.includes('memory')) return 'violet'
  if (clean.includes('faction') || clean.includes('guild') || clean.includes('house')) return 'indigo'
  if (clean.includes('era') || clean.includes('time')) return 'slate'
  return 'sky'
}

export function getLensBadgeClasses(color?: SubMapLensColor): string {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-100 text-emerald-800 border-emerald-300/80 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-700/70'
    case 'amber':
      return 'bg-amber-100 text-amber-900 border-amber-300/80 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700/70'
    case 'rose':
      return 'bg-rose-100 text-rose-800 border-rose-300/80 dark:bg-rose-950/70 dark:text-rose-200 dark:border-rose-700/70'
    case 'indigo':
      return 'bg-indigo-100 text-indigo-800 border-indigo-300/80 dark:bg-indigo-950/70 dark:text-indigo-200 dark:border-indigo-700/70'
    case 'violet':
      return 'bg-violet-100 text-violet-800 border-violet-300/80 dark:bg-violet-950/70 dark:text-violet-200 dark:border-violet-700/70'
    case 'slate':
      return 'bg-slate-200 text-slate-800 border-slate-300/90 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-600/80'
    case 'sky':
    default:
      return 'bg-sky-100 text-sky-800 border-sky-300/80 dark:bg-sky-950/70 dark:text-sky-200 dark:border-sky-700/70'
  }
}

export function getLensDotClass(color?: SubMapLensColor): string {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-500'
    case 'amber':
      return 'bg-amber-500'
    case 'rose':
      return 'bg-rose-500'
    case 'indigo':
      return 'bg-indigo-500'
    case 'violet':
      return 'bg-violet-500'
    case 'slate':
      return 'bg-slate-400'
    case 'sky':
    default:
      return 'bg-sky-500'
  }
}
