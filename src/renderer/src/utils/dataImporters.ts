import {
  CustomPortShape,
  DndFields,
  EdgeDirection,
  EntityType,
  GroupTintKey,
  ItemRarity,
  PartyDisposition,
  PerimeterSide,
  QuestStatus
} from '../types'
import { normalizeHexColor } from './colorUtils'
import { parseWikiToken } from './wikiLinks'

function extractWikiLinkTargets(text: string): Array<{ targetName: string; displayText: string }> {
  const out: Array<{ targetName: string; displayText: string }> = []
  const matches = text.match(/\[\[([^\]]+)\]\]/g) || []
  for (const m of matches) {
    const { targetQuery, displayText } = parseWikiToken(m.slice(2, -2))
    if (targetQuery) out.push({ targetName: targetQuery, displayText })
  }
  return out
}

export type ImportSourceKind = 'obsidian' | 'canvas' | 'csv' | 'paste'
export type ImportLayoutMode = 'clusters' | 'layered' | 'grid' | 'preserve'

export type CsvColumnRole =
  | 'ignore'
  | 'label'
  | 'entityType'
  | 'group'
  | 'aliases'
  | 'tags'
  | 'disposition'
  | 'stats'
  | 'ac'
  | 'hp'
  | 'faction'
  | 'region'
  | 'classOrRole'
  | 'ancestry'
  | 'rarity'
  | 'questStatus'
  | 'publicNotes'
  | 'partyNotes'
  | 'dmNotes'
  | 'hidden'
  | 'source'
  | 'target'
  | 'edgeLabel'
  | 'direction'
  | 'lineStyle'
  | 'color'
  | 'edgeNotes'

export interface ImportedEntityDraft {
  tempId: string
  label: string
  entityType: EntityType
  aliases?: string[]
  tags?: string[]
  statusIcons?: string[]
  groupName?: string
  publicNotes?: string
  partyNotes?: string
  dmNotes?: string
  stats?: string
  dndFields?: DndFields
  isHidden?: boolean
  isPlayerCreated?: boolean
  bgColor?: string
  portraitDataUrl?: string
  x?: number
  y?: number
  width?: number
  height?: number
}

export interface ImportedGroupDraft {
  tempId: string
  label: string
  groupColor?: GroupTintKey
  groupCustomColor?: string
  x?: number
  y?: number
  width?: number
  height?: number
}

export interface ImportedEdgeDraft {
  tempId: string
  sourceTempId: string
  targetTempId: string
  label?: string
  direction?: EdgeDirection
  lineStyle?: 'solid' | 'dashed' | 'dotted'
  color?: string
  publicNotes?: string
  partyNotes?: string
  dmNotes?: string
  isHidden?: boolean
  sourceSide?: PerimeterSide
  targetSide?: PerimeterSide
  inferredFromWikiLink?: boolean
}

export interface ImportDraft {
  sourceKind: ImportSourceKind
  suggestedTitle: string
  entities: ImportedEntityDraft[]
  groups: ImportedGroupDraft[]
  edges: ImportedEdgeDraft[]
  warnings: string[]
  inlineWikiLinkCount: number
  defaultIncludeInlineWikiLinks: boolean
}

export interface ParsedCsvTable {
  fileName?: string
  headers: string[]
  rows: string[][]
  delimiter: ',' | '\t' | ';'
  detectedKind: 'entities' | 'connections'
  mapping: Record<number, CsvColumnRole>
}

export const CSV_ROLE_LABELS: Record<CsvColumnRole, string> = {
  ignore: '(Ignore Column)',
  label: 'Name / Label',
  entityType: 'Entity Type / Category',
  group: 'Group / Folder Frame',
  aliases: 'Aliases',
  tags: 'Tags',
  disposition: 'Disposition / Standing',
  stats: 'Quick Stats / Summary',
  ac: 'Armor Class (AC)',
  hp: 'Hit Points (HP)',
  faction: 'Faction / Allegiance',
  region: 'Region / Location',
  classOrRole: 'Class / Role / Title',
  ancestry: 'Ancestry / Species',
  rarity: 'Item Rarity',
  questStatus: 'Quest Status',
  publicNotes: 'Public Lore / Description',
  partyNotes: 'Party Notes / Theories',
  dmNotes: 'DM Secret Notes',
  hidden: 'DM Hidden Flag',
  source: 'Source / From',
  target: 'Target / To',
  edgeLabel: 'Relationship Label',
  direction: 'Arrow Direction',
  lineStyle: 'Line Style (Solid/Dashed)',
  color: 'Color',
  edgeNotes: 'Relationship Notes'
}

const VALID_DISPOSITIONS = new Set<PartyDisposition>([
  'Allied',
  'Friendly',
  'Neutral',
  'Suspicious',
  'Hostile',
  'Unknown',
  'Deceased'
])

const VALID_RARITIES = new Set<ItemRarity>([
  'Common',
  'Uncommon',
  'Rare',
  'Very Rare',
  'Legendary',
  'Artifact'
])

const VALID_QUEST_STATUSES = new Set<QuestStatus>(['Rumor', 'Active', 'Completed', 'Failed'])

const CANVAS_COLOR_PALETTE: Record<string, { hex: string; tint: GroupTintKey }> = {
  '1': { hex: '#ef4444', tint: 'rose' },
  '2': { hex: '#f59e0b', tint: 'amber' },
  '3': { hex: '#eab308', tint: 'gold' },
  '4': { hex: '#10b981', tint: 'emerald' },
  '5': { hex: '#06b6d4', tint: 'blue' },
  '6': { hex: '#a855f7', tint: 'purple' }
}

const BUILTIN_CATEGORIES: Record<string, string> = {
  pc: 'PC',
  pcs: 'PC',
  'player character': 'PC',
  'player characters': 'PC',
  player: 'PC',
  players: 'PC',
  hero: 'PC',
  heroes: 'PC',
  npc: 'NPC',
  npcs: 'NPC',
  character: 'NPC',
  characters: 'NPC',
  person: 'NPC',
  people: 'NPC',
  villain: 'NPC',
  villains: 'NPC',
  monster: 'NPC',
  creatures: 'NPC',
  location: 'Location',
  locations: 'Location',
  place: 'Location',
  places: 'Location',
  city: 'Location',
  cities: 'Location',
  town: 'Location',
  region: 'Location',
  regions: 'Location',
  dungeon: 'Location',
  dungeons: 'Location',
  item: 'Item',
  items: 'Item',
  artifact: 'Item',
  artifacts: 'Item',
  loot: 'Item',
  treasure: 'Item',
  gear: 'Item',
  weapon: 'Item',
  organization: 'Organization',
  organizations: 'Organization',
  org: 'Organization',
  faction: 'Organization',
  factions: 'Organization',
  guild: 'Organization',
  guilds: 'Organization',
  house: 'Organization',
  houses: 'Organization',
  groupregion: 'GroupRegion',
  event: 'Event',
  events: 'Event',
  quest: 'Event',
  quests: 'Event',
  session: 'Event',
  sessions: 'Event',
  plot: 'Event',
  lore: 'Event'
}

export function normalizeImportedCategory(raw?: string): string {
  const cleaned = (raw || '').trim()
  if (!cleaned) return 'NPC'
  const mapped = BUILTIN_CATEGORIES[cleaned.toLowerCase()]
  if (mapped) return mapped
  // Title-case unknown custom categories reasonably
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

function unquoteYamlScalar(raw: string): string {
  const s = raw.trim()
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\')
  }
  return s
}

function splitListValue(raw: string): string[] {
  const trimmed = raw.trim()
  if (!trimmed) return []
  const unwrapped =
    trimmed.startsWith('[') && trimmed.endsWith(']') ? trimmed.slice(1, -1) : trimmed
  return unwrapped
    .split(/[,;|]/)
    .map((part) => unquoteYamlScalar(part).replace(/^#+/, '').trim())
    .filter(Boolean)
}

function parseTruthyFlag(val: unknown): boolean {
  if (typeof val === 'boolean') return val
  if (typeof val !== 'string') return false
  return ['true', 'yes', '1', 'y', 'hidden', 'secret', 'private'].includes(
    val.trim().toLowerCase()
  )
}

function parseCanvasColor(rawColor: unknown): { hex?: string; tint?: GroupTintKey } {
  if (typeof rawColor !== 'string') return {}
  const trimmed = rawColor.trim()
  if (!trimmed) return {}
  if (CANVAS_COLOR_PALETTE[trimmed]) return CANVAS_COLOR_PALETTE[trimmed]
  const hex = normalizeHexColor(trimmed)
  return hex ? { hex } : {}
}

export function extractFrontmatter(markdown: string): {
  frontmatter: Record<string, string | string[]>
  body: string
} {
  const normalized = markdown.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { frontmatter: {}, body: normalized }
  }
  const endIdx = normalized.indexOf('\n---', 4)
  if (endIdx === -1) {
    return { frontmatter: {}, body: normalized }
  }
  const yamlBlock = normalized.slice(4, endIdx)
  const afterClose = normalized.slice(endIdx + 4)
  const body = afterClose.startsWith('\n') ? afterClose.slice(1) : afterClose

  const frontmatter: Record<string, string | string[]> = {}
  const lines = yamlBlock.split('\n')
  let activeListKey: string | null = null

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const listItemMatch = line.match(/^\s*-\s+(.*)$/)
    if (listItemMatch && activeListKey) {
      const existing = Array.isArray(frontmatter[activeListKey])
        ? (frontmatter[activeListKey] as string[])
        : []
      const itemVal = unquoteYamlScalar(listItemMatch[1])
      if (itemVal) existing.push(itemVal)
      frontmatter[activeListKey] = existing
      continue
    }
    const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/)
    if (!kvMatch) {
      activeListKey = null
      continue
    }
    const key = kvMatch[1].trim().toLowerCase()
    const rawVal = kvMatch[2].trim()
    if (!rawVal) {
      frontmatter[key] = []
      activeListKey = key
      continue
    }
    activeListKey = null
    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      frontmatter[key] = splitListValue(rawVal)
    } else {
      frontmatter[key] = unquoteYamlScalar(rawVal)
    }
  }

  return { frontmatter, body }
}

interface ParsedMarkdownSections {
  title?: string
  publicNotes: string
  partyNotes: string
  dmNotes: string
  explicitRelationships: Array<{
    targetName: string
    label?: string
    direction: EdgeDirection
    isHidden?: boolean
    lineStyle?: 'solid' | 'dashed' | 'dotted'
  }>
  groupMembers: string[]
  inlineMetaFields: Partial<DndFields> & { stats?: string; voiceCue?: string }
  imageRefs: string[]
}

function parseRelationshipBullet(
  line: string
): ParsedMarkdownSections['explicitRelationships'][number] | null {
  const trimmed = line.replace(/^\s*[-*+]\s+/, '').trim()
  if (!trimmed || !trimmed.includes('[[')) return null

  const wikiMatches = extractWikiLinkTargets(trimmed)
  if (wikiMatches.length === 0) return null
  const targetName = wikiMatches[0].targetName
  const isHidden = /\b(dm hidden|secret|private)\b/i.test(trimmed)

  let direction: EdgeDirection = 'forward'
  if (trimmed.includes('↔') || trimmed.includes('<->')) direction = 'bidirectional'
  else if (trimmed.includes('←') || trimmed.includes('<-')) direction = 'reverse'
  else if (trimmed.includes('—') && !trimmed.includes('→') && !trimmed.includes('->')) {
    direction = 'none'
  }

  // Matches format exported by dossierExporter: "**Label** → [[Target]]"
  let label = ''
  const boldPrefix = trimmed.match(/^\*\*([^*]+)\*\*\s*(?:→|←|↔|->|<-|<->|—|-)?\s*\[\[/)
  if (boldPrefix) {
    label = boldPrefix[1].trim()
  } else {
    // Strip [[...]] and flags, use remaining descriptive text as label
    const stripped = trimmed
      .replace(/\[\[[^\]]+\]\]/g, '')
      .replace(/\*\([^)]+\)\*/g, '')
      .replace(/[→←↔]/g, '')
      .replace(/^(?:is|relates to|:|-|—)+\s*/i, '')
      .replace(/[:\-—]+$/, '')
      .trim()
    if (stripped && stripped.length <= 64) {
      label = stripped
    }
  }

  return {
    targetName,
    label: label || undefined,
    direction,
    isHidden,
    lineStyle: isHidden ? 'dashed' : undefined
  }
}

export function splitMarkdownBodyIntoSections(body: string): ParsedMarkdownSections {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  let title: string | undefined
  let currentSection:
    | 'public'
    | 'party'
    | 'dm'
    | 'relationships'
    | 'backlinks'
    | 'groupMembers' = 'public'

  const publicLines: string[] = []
  const partyLines: string[] = []
  const dmLines: string[] = []
  const explicitRelationships: ParsedMarkdownSections['explicitRelationships'] = []
  const groupMembers: string[] = []
  const imageRefs: string[] = []
  const inlineMetaFields: ParsedMarkdownSections['inlineMetaFields'] = {}
  let inCalloutQuote: 'none' | 'party' | 'dm' = 'none'

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    // Collect image embeds while stripping standalone dossier portrait line from prose
    const obsImg = trimmed.match(/^!\[\[([^\]|]+)(?:\|[^\]]+)?\]\]$/)
    if (obsImg) {
      imageRefs.push(obsImg[1].trim())
      continue
    }
    const mdImg = trimmed.match(/^!\[[^\]]*\]\(([^)]+)\)$/)
    if (mdImg) {
      imageRefs.push(mdImg[1].trim())
      continue
    }

    // First H1 becomes display label if note stem differed
    const h1Match = trimmed.match(/^#\s+(.+)$/)
    if (h1Match && !title && publicLines.length === 0) {
      title = h1Match[1].trim()
      continue
    }

    const h2Match = trimmed.match(/^##{1,2}\s+(.+)$/)
    if (h2Match) {
      inCalloutQuote = 'none'
      const heading = h2Match[1].toLowerCase()
      if (heading.includes('dm secret') || heading.includes('gm secret') || heading === 'secrets' || heading === 'gm notes') {
        currentSection = 'dm'
      } else if (heading.includes('party note')) {
        currentSection = 'party'
      } else if (heading.includes('relationship') || heading.includes('connections')) {
        currentSection = 'relationships'
      } else if (heading.includes('referenced in') || heading.includes('backlink')) {
        currentSection = 'backlinks'
      } else if (heading.includes('entities in group')) {
        currentSection = 'groupMembers'
      } else if (heading.includes('lore') || heading.includes('notes') || heading.includes('description')) {
        currentSection = 'public'
      } else {
        currentSection = 'public'
        publicLines.push(line)
      }
      continue
    }

    // Obsidian callout blocks for DM Secrets / Party Notes
    if (/^>\s*\[!(?:warning|secret|danger|gm)\]\s*(?:dm|gm|secret)?/i.test(trimmed)) {
      inCalloutQuote = 'dm'
      continue
    }
    if (/^>\s*\*\*party notes/i.test(trimmed)) {
      inCalloutQuote = 'party'
      continue
    }

    if (inCalloutQuote !== 'none') {
      if (trimmed.startsWith('>')) {
        const inner = line.replace(/^\s*>\s?/, '')
        const voiceMatch = inner.match(/^\*\*Voice\s*\/\s*Mannerism:\*\*\s*(.+)$/i)
        if (voiceMatch && inCalloutQuote === 'dm') {
          inlineMetaFields.voiceCue = voiceMatch[1].trim()
        } else {
          if (inCalloutQuote === 'dm') dmLines.push(inner)
          else partyLines.push(inner)
        }
        continue
      } else if (trimmed === '') {
        inCalloutQuote = 'none'
        continue
      }
      inCalloutQuote = 'none'
    }

    if (currentSection === 'relationships') {
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        const rel = parseRelationshipBullet(trimmed)
        if (rel) explicitRelationships.push(rel)
      }
      continue
    }

    if (currentSection === 'backlinks') {
      continue
    }

    if (currentSection === 'groupMembers') {
      const mTargets = extractWikiLinkTargets(trimmed)
      for (const t of mTargets) groupMembers.push(t.targetName)
      continue
    }

    if (currentSection === 'dm') {
      const voiceMatch = trimmed.match(/^>\s*\*\*Voice\s*\/\s*Mannerism:\*\*\s*(.+)$/i)
      if (voiceMatch) {
        inlineMetaFields.voiceCue = voiceMatch[1].trim()
      } else {
        dmLines.push(line.replace(/^\s*>\s?/, ''))
      }
      continue
    }

    if (currentSection === 'party') {
      partyLines.push(line)
      continue
    }

    // Skip placeholder italic line emitted by dossierExporter when public lore was empty
    if (trimmed === '*No public lore recorded yet.*') continue

    // Extract dossier bullet metadata `- **Key:** Value` inside initial section before prose
    const metaBullet = trimmed.match(/^-\s+\*\*([^*:]+):\*\*\s*(.+)$/)
    if (metaBullet && publicLines.filter((l) => l.trim()).length === 0) {
      const k = metaBullet[1].trim().toLowerCase()
      const v = metaBullet[2].trim()
      if (k === 'ancestry' || k === 'species' || k === 'race') inlineMetaFields.ancestry = v
      else if (k === 'class / role' || k === 'role' || k === 'class') inlineMetaFields.classOrRole = v
      else if (k === 'alignment') inlineMetaFields.alignment = v
      else if (k === 'ac') inlineMetaFields.ac = v
      else if (k === 'hp') inlineMetaFields.hp = v
      else if (k === 'danger tier') inlineMetaFields.dangerTier = v
      else if (k === 'faction') inlineMetaFields.faction = v
      else if (k === 'region' || k === 'location') inlineMetaFields.region = v
      else if (k === 'location type') inlineMetaFields.locationType = v
      else if (k === 'headquarters') inlineMetaFields.headquarters = v
      else if (k === 'influence') inlineMetaFields.influence = v
      else if (k === 'goal') inlineMetaFields.goal = v
      else if (k === 'holder' || k === 'owner') inlineMetaFields.holder = v
      else if (k === 'session date' || k === 'date') inlineMetaFields.sessionDate = v
      else if (k === 'stats') inlineMetaFields.stats = v
      else publicLines.push(line)
      continue
    }

    publicLines.push(line)
  }

  return {
    title,
    publicNotes: publicLines.join('\n').trim(),
    partyNotes: partyLines.join('\n').trim(),
    dmNotes: dmLines.join('\n').trim(),
    explicitRelationships,
    groupMembers,
    inlineMetaFields,
    imageRefs
  }
}

function resolvePortraitAsset(
  imageRefs: string[],
  imageAssets?: Record<string, string>
): string | undefined {
  if (!imageAssets || imageRefs.length === 0) return undefined
  const entries = Object.entries(imageAssets)
  for (const ref of imageRefs) {
    const cleanRef = ref.replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase()
    const baseRef = cleanRef.split('/').pop() || cleanRef
    const exact = entries.find(([k]) => k.replace(/\\/g, '/').toLowerCase() === cleanRef)
    if (exact) return exact[1]
    const byName = entries.find(
      ([k]) => (k.replace(/\\/g, '/').split('/').pop() || '').toLowerCase() === baseRef
    )
    if (byName) return byName[1]
  }
  return undefined
}

function inferFolderCategory(folderSegments: string[]): string | undefined {
  for (let i = folderSegments.length - 1; i >= 0; i--) {
    const mapped = BUILTIN_CATEGORIES[folderSegments[i].trim().toLowerCase()]
    if (mapped && mapped !== 'GroupRegion') return mapped
  }
  return undefined
}

function readFmString(fm: Record<string, string | string[]>, ...keys: string[]): string | undefined {
  for (const k of keys) {
    const val = fm[k]
    if (typeof val === 'string' && val.trim()) return val.trim()
    if (Array.isArray(val) && val.length > 0) return val.join(', ')
  }
  return undefined
}

function readFmList(fm: Record<string, string | string[]>, ...keys: string[]): string[] {
  const out: string[] = []
  for (const k of keys) {
    const val = fm[k]
    if (Array.isArray(val)) out.push(...val.map((s) => s.trim()).filter(Boolean))
    else if (typeof val === 'string' && val.trim()) out.push(...splitListValue(val))
  }
  return Array.from(new Set(out))
}

function buildDndFieldsFromMeta(
  fm: Record<string, string | string[]>,
  inline: ParsedMarkdownSections['inlineMetaFields']
): DndFields | undefined {
  const fields: DndFields = { ...inline }
  delete (fields as any).stats
  const disp = readFmString(fm, 'disposition', 'standing')
  if (disp) {
    const match = Array.from(VALID_DISPOSITIONS).find((d) => d.toLowerCase() === disp.toLowerCase())
    if (match) fields.disposition = match
  }
  const rar = readFmString(fm, 'rarity')
  if (rar) {
    const match = Array.from(VALID_RARITIES).find((r) => r.toLowerCase() === rar.toLowerCase())
    if (match) fields.rarity = match
  }
  const qs = readFmString(fm, 'quest_status', 'queststatus', 'status')
  if (qs) {
    const match = Array.from(VALID_QUEST_STATUSES).find((q) => q.toLowerCase() === qs.toLowerCase())
    if (match) fields.questStatus = match
  }
  fields.faction = readFmString(fm, 'faction', 'allegiance') || fields.faction
  fields.region = readFmString(fm, 'region', 'location') || fields.region
  fields.classOrRole = readFmString(fm, 'class', 'role', 'class_or_role') || fields.classOrRole
  fields.ancestry = readFmString(fm, 'ancestry', 'race', 'species') || fields.ancestry
  fields.ac = readFmString(fm, 'ac', 'armor_class') || fields.ac
  fields.hp = readFmString(fm, 'hp', 'hit_points') || fields.hp
  fields.alignment = readFmString(fm, 'alignment') || fields.alignment
  fields.dangerTier = readFmString(fm, 'danger_tier', 'cr') || fields.dangerTier
  fields.voiceCue = readFmString(fm, 'voice_cue', 'voice') || fields.voiceCue

  const cleanedEntries = Object.entries(fields).filter(
    ([, v]) => v !== undefined && String(v).trim() !== ''
  )
  return cleanedEntries.length > 0 ? Object.fromEntries(cleanedEntries) : undefined
}

export function parseObsidianMarkdownFiles(
  files: Array<{ relativePath: string; content: string }>,
  imageAssets?: Record<string, string>,
  vaultName = 'Imported Obsidian Vault'
): ImportDraft {
  const warnings: string[] = []
  const entities: ImportedEntityDraft[] = []
  const groupsMap = new Map<string, ImportedGroupDraft>()
  const groupMemberAssignments = new Map<string, string>()

  // Filter valid markdown notes cleanly
  const validMdFiles = files.filter((f) => {
    const norm = f.relativePath.replace(/\\/g, '/')
    if (!/\.md$/i.test(norm)) return false
    if (/(^|\/)\.(obsidian|trash|git)(\/|$)/i.test(norm)) return false
    if (/(^|\/)node_modules(\/|$)/i.test(norm)) return false
    const base = norm.split('/').pop()?.toLowerCase() || ''
    if (base === '00 - campaign index.md' || base === 'readme.md' || base === 'index.md') {
      return false
    }
    return true
  })

  if (validMdFiles.length === 0) {
    warnings.push('No Markdown (.md) entity notes were found in the selected folder.')
  }

  const parsedRecords: Array<{
    tempId: string
    stem: string
    label: string
    aliases: string[]
    explicitRelationships: ParsedMarkdownSections['explicitRelationships']
    rawTextForWikiLinks: string
    folderSegments: string[]
  }> = []

  for (let i = 0; i < validMdFiles.length; i++) {
    const file = validMdFiles[i]
    const normPath = file.relativePath.replace(/\\/g, '/').replace(/^\/+/, '')
    const parts = normPath.split('/')
    const fileName = parts[parts.length - 1]
    const stem = fileName.replace(/\.md$/i, '').trim()
    const folderSegments = parts.slice(0, -1)

    const { frontmatter, body } = extractFrontmatter(file.content)
    if (parseTruthyFlag(frontmatter.ignore) || readFmString(frontmatter, 'type')?.toLowerCase() === 'index') {
      continue
    }

    const sections = splitMarkdownBodyIntoSections(body)
    const label =
      readFmString(frontmatter, 'title', 'name', 'label') || sections.title || stem || `Note ${i + 1}`
    const fmType = readFmString(frontmatter, 'type', 'category', 'entity_type')
    const normalizedType = normalizeImportedCategory(fmType || inferFolderCategory(folderSegments))

    // Handle GroupRegion markdown notes exported by dossierExporter cleanly
    if (normalizedType === 'GroupRegion') {
      const gid = `imp-grp-${groupsMap.size + 1}`
      groupsMap.set(label.toLowerCase(), { tempId: gid, label })
      for (const mName of sections.groupMembers) {
        groupMemberAssignments.set(mName.toLowerCase(), label)
      }
      continue
    }

    const aliases = readFmList(frontmatter, 'aliases', 'alias')
    if (stem && stem.toLowerCase() !== label.toLowerCase() && !aliases.some((a) => a.toLowerCase() === stem.toLowerCase())) {
      aliases.push(stem)
    }

    const tags = readFmList(frontmatter, 'tags', 'tag')
    const statusIcons = readFmList(frontmatter, 'status_markers', 'statusicons')
    const isHidden = parseTruthyFlag(frontmatter.dm_hidden ?? frontmatter.secret ?? frontmatter.private)
    const isPlayerCreated = parseTruthyFlag(frontmatter.player_theory)

    // Choose group from explicit frontmatter or meaningful folder path (skipping Sub-Maps/<Owner>/)
    const meaningfulFolder =
      folderSegments.find((seg) => !/^(assets|entities|sub-maps)$/i.test(seg)) ||
      folderSegments[0]
    const groupName = readFmString(frontmatter, 'group', 'group_name') || meaningfulFolder

    if (groupName && !groupsMap.has(groupName.toLowerCase())) {
      groupsMap.set(groupName.toLowerCase(), {
        tempId: `imp-grp-${groupsMap.size + 1}`,
        label: groupName
      })
    }

    const tempId = `imp-ent-${entities.length + 1}`
    const portraitDataUrl = resolvePortraitAsset(sections.imageRefs, imageAssets)

    entities.push({
      tempId,
      label,
      entityType: normalizedType,
      aliases: aliases.length > 0 ? aliases : undefined,
      tags: tags.length > 0 ? tags : undefined,
      statusIcons: statusIcons.length > 0 ? statusIcons : undefined,
      groupName,
      publicNotes: sections.publicNotes || undefined,
      partyNotes: sections.partyNotes || undefined,
      dmNotes: sections.dmNotes || undefined,
      stats: sections.inlineMetaFields.stats || readFmString(frontmatter, 'stats'),
      dndFields: buildDndFieldsFromMeta(frontmatter, sections.inlineMetaFields),
      isHidden: isHidden || undefined,
      isPlayerCreated: isPlayerCreated || undefined,
      portraitDataUrl
    })

    parsedRecords.push({
      tempId,
      stem,
      label,
      aliases,
      explicitRelationships: sections.explicitRelationships,
      rawTextForWikiLinks: [sections.publicNotes, sections.partyNotes, sections.dmNotes]
        .filter(Boolean)
        .join('\n'),
      folderSegments
    })
  }

  // Apply explicit GroupRegion membership assignments found in exported GroupRegion notes
  for (const ent of entities) {
    const assigned =
      groupMemberAssignments.get(ent.label.toLowerCase()) ||
      (ent.aliases || []).map((a) => groupMemberAssignments.get(a.toLowerCase())).find(Boolean)
    if (assigned) {
      ent.groupName = assigned
    }
  }

  // Build fast lookup for resolving [[Wiki-Links]] & ## Relationships
  const targetLookup = new Map<string, ImportedEntityDraft>()
  for (const rec of parsedRecords) {
    const ent = entities.find((e) => e.tempId === rec.tempId)!
    targetLookup.set(rec.label.toLowerCase(), ent)
    if (rec.stem) targetLookup.set(rec.stem.toLowerCase(), ent)
    for (const a of rec.aliases) {
      if (!targetLookup.has(a.toLowerCase())) targetLookup.set(a.toLowerCase(), ent)
    }
  }

  const edges: ImportedEdgeDraft[] = []
  const seenEdgeKeys = new Set<string>()
  let inlineWikiLinkCount = 0

  for (const rec of parsedRecords) {
    for (const rel of rec.explicitRelationships) {
      const target = targetLookup.get(rel.targetName.toLowerCase())
      if (!target || target.tempId === rec.tempId) continue
      const key = `${rec.tempId}->${target.tempId}:${(rel.label || '').toLowerCase()}`
      if (seenEdgeKeys.has(key)) continue
      seenEdgeKeys.add(key)
      edges.push({
        tempId: `imp-ed-${edges.length + 1}`,
        sourceTempId: rec.tempId,
        targetTempId: target.tempId,
        label: rel.label,
        direction: rel.direction,
        lineStyle: rel.lineStyle,
        isHidden: rel.isHidden
      })
    }

    const wikiTokens = extractWikiLinkTargets(rec.rawTextForWikiLinks)
    for (const tok of wikiTokens) {
      const target = targetLookup.get(tok.targetName.toLowerCase())
      if (!target || target.tempId === rec.tempId) continue
      // Skip duplicating an already explicit directional link between the same pair
      const pairPrefix = `${rec.tempId}->${target.tempId}:`
      const alreadyExplicit = edges.some(
        (e) =>
          !e.inferredFromWikiLink &&
          ((e.sourceTempId === rec.tempId && e.targetTempId === target.tempId) ||
            (e.sourceTempId === target.tempId && e.targetTempId === rec.tempId))
      )
      const inlineKey = `${pairPrefix}wiki`
      if (alreadyExplicit || seenEdgeKeys.has(inlineKey)) continue
      seenEdgeKeys.add(inlineKey)
      inlineWikiLinkCount++
      edges.push({
        tempId: `imp-ed-${edges.length + 1}`,
        sourceTempId: rec.tempId,
        targetTempId: target.tempId,
        label: 'Mentioned',
        direction: 'forward',
        lineStyle: 'dashed',
        inferredFromWikiLink: true
      })
    }
  }

  return {
    sourceKind: 'obsidian',
    suggestedTitle: vaultName,
    entities,
    groups: Array.from(groupsMap.values()),
    edges,
    warnings,
    inlineWikiLinkCount,
    defaultIncludeInlineWikiLinks: entities.length <= 40
  }
}

export function parseJsonCanvas(
  rawText: string,
  siblingFiles?: Record<string, string>,
  imageAssets?: Record<string, string>,
  titleFallback = 'Imported Canvas Map'
): ImportDraft {
  const warnings: string[] = []
  let parsed: any
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return {
      sourceKind: 'canvas',
      suggestedTitle: titleFallback,
      entities: [],
      groups: [],
      edges: [],
      warnings: ['File is not valid JSON Canvas (.canvas) syntax.'],
      inlineWikiLinkCount: 0,
      defaultIncludeInlineWikiLinks: false
    }
  }

  const rawNodes: any[] = Array.isArray(parsed?.nodes) ? parsed.nodes : []
  const rawEdges: any[] = Array.isArray(parsed?.edges) ? parsed.edges : []
  if (rawNodes.length === 0) {
    warnings.push('No nodes found inside this .canvas file.')
  }

  const groups: ImportedGroupDraft[] = []
  const entities: ImportedEntityDraft[] = []
  const idMap = new Map<string, string>()

  const siblingEntries = Object.entries(siblingFiles || {})

  // First pass: groups
  for (const n of rawNodes) {
    if (n?.type !== 'group' || typeof n.id !== 'string') continue
    const col = parseCanvasColor(n.color)
    const gid = `imp-grp-${groups.length + 1}`
    groups.push({
      tempId: gid,
      label: (typeof n.label === 'string' && n.label.trim()) || `Group ${groups.length + 1}`,
      groupColor: col.tint,
      groupCustomColor: !col.tint ? col.hex : undefined,
      x: Number(n.x) || 0,
      y: Number(n.y) || 0,
      width: Math.max(220, Number(n.width) || 360),
      height: Math.max(150, Number(n.height) || 240)
    })
  }

  // Second pass: cards (text / file / link)
  for (const n of rawNodes) {
    if (!n || typeof n.id !== 'string' || n.type === 'group') continue
    const nx = Number(n.x) || 0
    const ny = Number(n.y) || 0
    const nw = Math.min(640, Math.max(180, Number(n.width) || 245))
    const nh = Math.min(520, Math.max(88, Number(n.height) || 110))
    const col = parseCanvasColor(n.color)

    let label = ''
    let entityType = 'NPC'
    let publicNotes = ''
    let partyNotes = ''
    let dmNotes = ''
    let aliases: string[] | undefined
    let tags: string[] | undefined
    let isHidden = false
    let portraitDataUrl: string | undefined

    if (n.type === 'text') {
      const rawCardText = typeof n.text === 'string' ? n.text.replace(/\r\n/g, '\n').trim() : ''
      const sections = splitMarkdownBodyIntoSections(rawCardText)
      if (sections.title) {
        label = sections.title
        publicNotes = sections.publicNotes
      } else {
        const lines = rawCardText.split('\n')
        const firstLine = (lines[0] || '').replace(/^#+\s*/, '').trim()
        if (firstLine && firstLine.length <= 56 && lines.length > 1) {
          label = firstLine
          publicNotes = splitMarkdownBodyIntoSections(lines.slice(1).join('\n')).publicNotes
        } else {
          label = firstLine.slice(0, 48) || `Note ${entities.length + 1}`
          publicNotes = sections.publicNotes
        }
      }
      partyNotes = sections.partyNotes
      dmNotes = sections.dmNotes
      entityType = 'Event'
    } else if (n.type === 'file') {
      const fileRef = typeof n.file === 'string' ? n.file.replace(/\\/g, '/') : ''
      const baseName = (fileRef.split('/').pop() || 'File Card').replace(/\.[^.]+$/, '')
      label = baseName
      if (/\.(png|jpe?g|webp|gif|svg)$/i.test(fileRef)) {
        portraitDataUrl = resolvePortraitAsset([fileRef], imageAssets)
        entityType = 'Location'
      } else {
        const cleanRef = fileRef.replace(/^\.\//, '').toLowerCase()
        const matchedSibling = siblingEntries.find(([k]) => {
          const nk = k.replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase()
          return nk === cleanRef || nk.endsWith(`/${cleanRef}`)
        })
        if (matchedSibling) {
          const { frontmatter, body } = extractFrontmatter(matchedSibling[1])
          const sections = splitMarkdownBodyIntoSections(body)
          label = readFmString(frontmatter, 'title', 'name', 'label') || sections.title || baseName
          entityType = normalizeImportedCategory(readFmString(frontmatter, 'type', 'category'))
          publicNotes = sections.publicNotes
          partyNotes = sections.partyNotes
          dmNotes = sections.dmNotes
          const al = readFmList(frontmatter, 'aliases')
          if (al.length > 0) aliases = al
          const tg = readFmList(frontmatter, 'tags')
          if (tg.length > 0) tags = tg
          isHidden = parseTruthyFlag(frontmatter.dm_hidden ?? frontmatter.secret)
          portraitDataUrl = resolvePortraitAsset(sections.imageRefs, imageAssets)
        }
      }
    } else if (n.type === 'link') {
      const url = typeof n.url === 'string' ? n.url.trim() : ''
      label = url.replace(/^https?:\/\//i, '').slice(0, 48) || 'Web Link'
      publicNotes = url
      entityType = 'Item'
    }

    // Check containment inside any .canvas group frame
    const cx = nx + nw / 2
    const cy = ny + nh / 2
    const enclosingGroup = groups.find(
      (g) =>
        cx >= (g.x || 0) &&
        cx <= (g.x || 0) + (g.width || 0) &&
        cy >= (g.y || 0) &&
        cy <= (g.y || 0) + (g.height || 0)
    )

    const tempId = `imp-ent-${entities.length + 1}`
    idMap.set(n.id, tempId)
    entities.push({
      tempId,
      label: label || `Card ${entities.length + 1}`,
      entityType,
      aliases,
      tags,
      groupName: enclosingGroup?.label,
      publicNotes: publicNotes || undefined,
      partyNotes: partyNotes || undefined,
      dmNotes: dmNotes || undefined,
      isHidden: isHidden || undefined,
      bgColor: col.hex,
      portraitDataUrl,
      x: nx,
      y: ny,
      width: nw,
      height: nh
    })
  }

  const sideMap: Record<string, PerimeterSide> = {
    top: 'top',
    right: 'right',
    bottom: 'bottom',
    left: 'left'
  }

  const edges: ImportedEdgeDraft[] = []
  for (const e of rawEdges) {
    if (!e || typeof e.fromNode !== 'string' || typeof e.toNode !== 'string') continue
    const sourceTempId = idMap.get(e.fromNode)
    const targetTempId = idMap.get(e.toNode)
    if (!sourceTempId || !targetTempId || sourceTempId === targetTempId) continue

    const hasFromArrow = e.fromEnd === 'arrow'
    const hasToArrow = e.toEnd !== 'none' // JSON Canvas defaults toEnd to arrow unless 'none'
    const direction: EdgeDirection =
      hasFromArrow && hasToArrow
        ? 'bidirectional'
        : hasFromArrow
          ? 'reverse'
          : hasToArrow
            ? 'forward'
            : 'none'
    const col = parseCanvasColor(e.color)

    edges.push({
      tempId: `imp-ed-${edges.length + 1}`,
      sourceTempId,
      targetTempId,
      label: typeof e.label === 'string' && e.label.trim() ? e.label.trim() : undefined,
      direction,
      color: col.hex,
      sourceSide: sideMap[String(e.fromSide || '').toLowerCase()],
      targetSide: sideMap[String(e.toSide || '').toLowerCase()]
    })
  }

  return {
    sourceKind: 'canvas',
    suggestedTitle: titleFallback,
    entities,
    groups,
    edges,
    warnings,
    inlineWikiLinkCount: 0,
    defaultIncludeInlineWikiLinks: false
  }
}

export function detectDelimiter(rawText: string): ',' | '\t' | ';' {
  const firstLine = rawText.replace(/^\uFEFF/, '').split(/\r?\n/)[0] || ''
  const tabs = (firstLine.match(/\t/g) || []).length
  const commas = (firstLine.match(/,/g) || []).length
  const semis = (firstLine.match(/;/g) || []).length
  if (tabs >= commas && tabs > 0) return '\t'
  if (semis > commas && semis > 0) return ';'
  return ','
}

export function parseDelimitedText(
  rawText: string,
  explicitDelimiter?: ',' | '\t' | ';'
): { headers: string[]; rows: string[][]; delimiter: ',' | '\t' | ';' } {
  const clean = rawText.replace(/^\uFEFF/, '')
  const delimiter = explicitDelimiter || detectDelimiter(clean)
  const records: string[][] = []
  let currentRow: string[] = []
  let currentCell = ''
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    const next = clean[i + 1]

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        currentCell += ch
      }
      continue
    }

    if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      currentRow.push(currentCell.trim())
      currentCell = ''
    } else if (ch === '\r' && next === '\n') {
      currentRow.push(currentCell.trim())
      if (currentRow.some((c) => c !== '')) records.push(currentRow)
      currentRow = []
      currentCell = ''
      i++
    } else if (ch === '\n' || ch === '\r') {
      currentRow.push(currentCell.trim())
      if (currentRow.some((c) => c !== '')) records.push(currentRow)
      currentRow = []
      currentCell = ''
    } else {
      currentCell += ch
    }
  }
  currentRow.push(currentCell.trim())
  if (currentRow.some((c) => c !== '')) records.push(currentRow)

  if (records.length === 0) return { headers: [], rows: [], delimiter }
  const headers = records[0]
  const rows = records.slice(1)
  return { headers, rows, delimiter }
}

function guessHeaderRole(header: string): CsvColumnRole {
  const h = header.trim().toLowerCase().replace(/[_-]+/g, ' ')
  if (!h) return 'ignore'
  if (/^(from|source|source name|source id|origin)$/.test(h)) return 'source'
  if (/^(to|target|target name|target id|destination)$/.test(h)) return 'target'
  if (/^(relationship|relation|edge label|link|connection)$/.test(h)) return 'edgeLabel'
  if (/^(direction|arrow|directed)$/.test(h)) return 'direction'
  if (/^(line style|linestyle|stroke)$/.test(h)) return 'lineStyle'
  if (/^(name|label|entity|title|character)$/.test(h)) return 'label'
  if (/^(type|category|kind|entity type)$/.test(h)) return 'entityType'
  if (/^(group|cluster|group frame|chapter)$/.test(h)) return 'group'
  if (/^(alias|aliases|aka|nicknames?)$/.test(h)) return 'aliases'
  if (/^(tags?|keywords?|labels)$/.test(h)) return 'tags'
  if (/^(disposition|standing|attitude)$/.test(h)) return 'disposition'
  if (/^(stats?|summary|cr|level)$/.test(h)) return 'stats'
  if (/^(ac|armor class)$/.test(h)) return 'ac'
  if (/^(hp|hit points)$/.test(h)) return 'hp'
  if (/^(faction|allegiance|guild|house)$/.test(h)) return 'faction'
  if (/^(region|location|city|area)$/.test(h)) return 'region'
  if (/^(class|role|class role|occupation)$/.test(h)) return 'classOrRole'
  if (/^(ancestry|race|species)$/.test(h)) return 'ancestry'
  if (/^(rarity)$/.test(h)) return 'rarity'
  if (/^(quest status|quest)$/.test(h)) return 'questStatus'
  if (/^(public notes?|description|lore|notes?|bio)$/.test(h)) return 'publicNotes'
  if (/^(party notes?|theories)$/.test(h)) return 'partyNotes'
  if (/^(dm secrets?|dm notes?|gm notes?|secrets?)$/.test(h)) return 'dmNotes'
  if (/^(hidden|dm hidden|is hidden|secret)$/.test(h)) return 'hidden'
  if (/^(color|colour|hex)$/.test(h)) return 'color'
  return 'ignore'
}

export function inferCsvSchema(rawText: string, fileName?: string): ParsedCsvTable {
  const { headers, rows, delimiter } = parseDelimitedText(rawText)
  const mapping: Record<number, CsvColumnRole> = {}
  let hasSource = false
  let hasTarget = false
  let hasLabel = false

  headers.forEach((h, idx) => {
    const role = guessHeaderRole(h)
    mapping[idx] = role
    if (role === 'source') hasSource = true
    if (role === 'target') hasTarget = true
    if (role === 'label') hasLabel = true
  })

  const detectedKind: 'entities' | 'connections' = hasSource && hasTarget ? 'connections' : 'entities'
  // If edge-table has a "Label" column, map that to edgeLabel
  if (detectedKind === 'connections' && hasLabel) {
    headers.forEach((_, idx) => {
      if (mapping[idx] === 'label') mapping[idx] = 'edgeLabel'
    })
  }
  if (detectedKind === 'entities' && !hasLabel && headers.length > 0) {
    mapping[0] = 'label'
  }

  return { fileName, headers, rows, delimiter, detectedKind, mapping }
}

export function parseCsvTablesToDraft(params: {
  entitiesTable?: ParsedCsvTable | null
  connectionsTable?: ParsedCsvTable | null
  titleFallback?: string
}): ImportDraft {
  const { entitiesTable, connectionsTable, titleFallback = 'Imported Spreadsheet Map' } = params
  const warnings: string[] = []
  const entities: ImportedEntityDraft[] = []
  const groupsMap = new Map<string, ImportedGroupDraft>()
  const byName = new Map<string, ImportedEntityDraft>()

  const registerEntity = (ent: ImportedEntityDraft) => {
    entities.push(ent)
    byName.set(ent.label.toLowerCase(), ent)
    for (const a of ent.aliases || []) {
      if (!byName.has(a.toLowerCase())) byName.set(a.toLowerCase(), ent)
    }
  }

  if (entitiesTable) {
    const hasLabelCol = Object.values(entitiesTable.mapping).includes('label')
    if (!hasLabelCol) {
      warnings.push('Entities CSV has no column mapped to "Name / Label".')
    } else {
      for (const row of entitiesTable.rows) {
        let label = ''
        let entityType = 'NPC'
        let groupName: string | undefined
        let aliases: string[] = []
        let tags: string[] = []
        let publicNotes = ''
        let partyNotes = ''
        let dmNotes = ''
        let stats = ''
        let isHidden = false
        let bgColor: string | undefined
        const dndFields: DndFields = {}

        entitiesTable.headers.forEach((_, idx) => {
          const val = (row[idx] || '').trim()
          if (!val) return
          const role = entitiesTable.mapping[idx] || 'ignore'
          switch (role) {
            case 'label':
              label = val
              break
            case 'entityType':
              entityType = normalizeImportedCategory(val)
              break
            case 'group':
              groupName = val
              break
            case 'aliases':
              aliases.push(...splitListValue(val))
              break
            case 'tags':
              tags.push(...splitListValue(val))
              break
            case 'disposition': {
              const m = Array.from(VALID_DISPOSITIONS).find((d) => d.toLowerCase() === val.toLowerCase())
              if (m) dndFields.disposition = m
              break
            }
            case 'rarity': {
              const m = Array.from(VALID_RARITIES).find((r) => r.toLowerCase() === val.toLowerCase())
              if (m) dndFields.rarity = m
              break
            }
            case 'questStatus': {
              const m = Array.from(VALID_QUEST_STATUSES).find(
                (q) => q.toLowerCase() === val.toLowerCase()
              )
              if (m) dndFields.questStatus = m
              break
            }
            case 'stats':
              stats = val
              break
            case 'ac':
              dndFields.ac = val
              break
            case 'hp':
              dndFields.hp = val
              break
            case 'faction':
              dndFields.faction = val
              break
            case 'region':
              dndFields.region = val
              break
            case 'classOrRole':
              dndFields.classOrRole = val
              break
            case 'ancestry':
              dndFields.ancestry = val
              break
            case 'publicNotes':
              publicNotes = val
              break
            case 'partyNotes':
              partyNotes = val
              break
            case 'dmNotes':
              dmNotes = val
              break
            case 'hidden':
              isHidden = parseTruthyFlag(val)
              break
            case 'color':
              bgColor = normalizeHexColor(val)
              break
          }
        })

        if (!label) continue
        if (groupName && !groupsMap.has(groupName.toLowerCase())) {
          groupsMap.set(groupName.toLowerCase(), {
            tempId: `imp-grp-${groupsMap.size + 1}`,
            label: groupName
          })
        }

        registerEntity({
          tempId: `imp-ent-${entities.length + 1}`,
          label,
          entityType,
          aliases: aliases.length > 0 ? Array.from(new Set(aliases)) : undefined,
          tags: tags.length > 0 ? Array.from(new Set(tags)) : undefined,
          groupName,
          publicNotes: publicNotes || undefined,
          partyNotes: partyNotes || undefined,
          dmNotes: dmNotes || undefined,
          stats: stats || undefined,
          dndFields: Object.keys(dndFields).length > 0 ? dndFields : undefined,
          isHidden: isHidden || undefined,
          bgColor
        })
      }
    }
  }

  const edges: ImportedEdgeDraft[] = []
  if (connectionsTable) {
    const roles = Object.values(connectionsTable.mapping)
    if (!roles.includes('source') || !roles.includes('target')) {
      warnings.push('Connections CSV requires both a "Source / From" and a "Target / To" column.')
    } else {
      for (const row of connectionsTable.rows) {
        let sourceName = ''
        let targetName = ''
        let edgeLabel = ''
        let direction: EdgeDirection = 'forward'
        let lineStyle: 'solid' | 'dashed' | 'dotted' | undefined
        let color: string | undefined
        let edgeNotes = ''
        let dmNotes = ''
        let isHidden = false

        connectionsTable.headers.forEach((_, idx) => {
          const val = (row[idx] || '').trim()
          if (!val) return
          const role = connectionsTable.mapping[idx] || 'ignore'
          if (role === 'source') sourceName = val
          else if (role === 'target') targetName = val
          else if (role === 'edgeLabel' || role === 'label') edgeLabel = val
          else if (role === 'direction') {
            const dl = val.toLowerCase()
            if (dl.includes('bi') || dl.includes('both') || dl === '<->') direction = 'bidirectional'
            else if (dl.includes('rev') || dl === '<-') direction = 'reverse'
            else if (dl === 'none' || dl === 'undirected') direction = 'none'
            else direction = 'forward'
          } else if (role === 'lineStyle') {
            const sl = val.toLowerCase()
            if (sl === 'dashed' || sl === 'dotted' || sl === 'solid') lineStyle = sl
          } else if (role === 'color') color = normalizeHexColor(val)
          else if (role === 'edgeNotes' || role === 'publicNotes') edgeNotes = val
          else if (role === 'dmNotes') dmNotes = val
          else if (role === 'hidden') isHidden = parseTruthyFlag(val)
        })

        if (!sourceName || !targetName || sourceName.toLowerCase() === targetName.toLowerCase()) continue
        let src = byName.get(sourceName.toLowerCase())
        if (!src) {
          src = { tempId: `imp-ent-${entities.length + 1}`, label: sourceName, entityType: 'NPC' }
          registerEntity(src)
        }
        let tgt = byName.get(targetName.toLowerCase())
        if (!tgt) {
          tgt = { tempId: `imp-ent-${entities.length + 1}`, label: targetName, entityType: 'NPC' }
          registerEntity(tgt)
        }

        edges.push({
          tempId: `imp-ed-${edges.length + 1}`,
          sourceTempId: src.tempId,
          targetTempId: tgt.tempId,
          label: edgeLabel || undefined,
          direction,
          lineStyle,
          color,
          publicNotes: edgeNotes || undefined,
          dmNotes: dmNotes || undefined,
          isHidden: isHidden || undefined
        })
      }
    }
  }

  return {
    sourceKind: 'csv',
    suggestedTitle: titleFallback,
    entities,
    groups: Array.from(groupsMap.values()),
    edges,
    warnings,
    inlineWikiLinkCount: 0,
    defaultIncludeInlineWikiLinks: false
  }
}

export function buildCsvStarterTemplate(kind: 'entities' | 'connections'): string {
  if (kind === 'connections') {
    return [
      'Source,Target,Relationship,Direction,Line Style,Color,Notes,Hidden',
      'Gandalf the Grey,Bilbo Baggins,Recruited Burglar,forward,solid,#10b981,Met at Bag End,false',
      'Bilbo Baggins,"Bilbo\'s Magic Ring",Discovered in Gollum\'s Cave,forward,dashed,#7c3aed,Hides true nature from the Company,true',
      'Thorin Oakenshield,The Arkenstone,Swore to Reclaim,bidirectional,solid,#d97706,Center of the Erebor parley,false'
    ].join('\n')
  }
  return [
    'Name,Type,Group,Aliases,Tags,Disposition,AC,HP,Faction,Public Notes,DM Secrets,Hidden',
    'Elara Vance,NPC,Harbor Watch,"The Lantern, Lady Vance",intrigue;waterdeep,Suspicious,15,58,City Watch,Commands the night patrols on Pier 4.,Secretly smuggling Feywild glass for the Zhentarim.,false',
    'The Sunken Ledger,Item,Harbor Watch,Black Book,clue;artifact,Unknown,,,Zhentarim,Water-stained merchant logbook recovered from the wreck.,Contains ciphered bribes linking Captain Morrow.,false',
    'Obsidian Vault 9,Location,Undermountain,,dungeon;secret,Hostile,,,,Rumored sealed vault beneath the harbor.,Guarded by a clockwork beholder.,true'
  ].join('\n')
}

function parseNodeDecl(token: string): { id: string; label: string; entityType: string } {
  let working = token.trim()
  let prefixType: string | undefined
  const leadingTag = working.match(/^\[([^\]]+)\]\s+(.+)$/)
  if (leadingTag) {
    prefixType = normalizeImportedCategory(leadingTag[1])
    working = leadingTag[2].trim()
  }

  // e.g. A[Text], A(Text), A{Text}, A((Text)), A([Text]), or bare Label
  const shapes: Array<{ regex: RegExp; type: string }> = [
    { regex: /^([A-Za-z0-9_.-]+)\(\((.+)\)\)$/, type: 'Organization' },
    { regex: /^([A-Za-z0-9_.-]+)\(\[(.+)\]\)$/, type: 'Event' },
    { regex: /^([A-Za-z0-9_.-]+)\{(.+)\}$/, type: 'Item' },
    { regex: /^([A-Za-z0-9_.-]+)\((.+)\)$/, type: 'Location' },
    { regex: /^([A-Za-z0-9_.-]+)\[(.+)\]$/, type: 'NPC' }
  ]
  for (const s of shapes) {
    const m = working.match(s.regex)
    if (m) {
      let lbl = m[2].trim().replace(/^["']|["']$/g, '')
      let explicitType = prefixType || s.type
      const tagM = lbl.match(/^\[([^\]]+)\]\s*(.+)$/)
      if (tagM) {
        explicitType = normalizeImportedCategory(tagM[1])
        lbl = tagM[2].trim()
      }
      return { id: m[1], label: lbl || m[1], entityType: explicitType }
    }
  }
  const clean = working.replace(/^["']|["']$/g, '')
  return { id: clean.toLowerCase(), label: clean, entityType: prefixType || 'NPC' }
}

function parseInlineEdgeArrow(line: string): {
  source: string
  target: string
  label?: string
  direction: EdgeDirection
  lineStyle?: 'solid' | 'dashed'
} | null {
  // Pattern 1: A -- Label --> B  or  A -. Label .-> B  or  A == Label ==> B
  const midLabelMatch = line.match(
    /^(.+?)\s+(?:(--|-\.|==)\s*"?([^"\n-]+?)"?\s*(-->|<-->|---|\.->|==>))\s+(.+?)$/
  )
  if (midLabelMatch) {
    const arrow = midLabelMatch[4]
    return {
      source: midLabelMatch[1].trim(),
      label: midLabelMatch[3].trim(),
      target: midLabelMatch[5].trim(),
      direction: arrow === '<-->' ? 'bidirectional' : arrow === '---' ? 'none' : 'forward',
      lineStyle: midLabelMatch[2] === '-.' || arrow === '.->' ? 'dashed' : undefined
    }
  }

  // Pattern 2: A -->|Label| B  or  A --> B  or  A -.-> B  or  A <--> B
  const arrowMatch = line.match(
    /^(.+?)\s*(<-->|-\.->|-->|==>|---)\s*(?:\|([^|]+)\|)?\s*(.+?)$/
  )
  if (arrowMatch) {
    const arrow = arrowMatch[2]
    return {
      source: arrowMatch[1].trim(),
      target: arrowMatch[4].trim(),
      label: arrowMatch[3]?.trim() || undefined,
      direction: arrow === '<-->' ? 'bidirectional' : arrow === '---' ? 'none' : 'forward',
      lineStyle: arrow === '-.->' ? 'dashed' : undefined
    }
  }

  return null
}

export function parseQuickBuildText(
  rawText: string,
  titleFallback = 'Quick-Build Mind Map'
): ImportDraft {
  const lines = rawText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n')
  const nonEmpty = lines.map((l) => l.trimEnd()).filter((l) => l.trim().length > 0)
  const firstMeaningful = nonEmpty[0]?.trim().toLowerCase() || ''

  const entities: ImportedEntityDraft[] = []
  const groupsMap = new Map<string, ImportedGroupDraft>()
  const edges: ImportedEdgeDraft[] = []
  const byKey = new Map<string, ImportedEntityDraft>()

  const ensureNode = (rawToken: string, activeGroup?: string): ImportedEntityDraft => {
    const decl = parseNodeDecl(rawToken)
    const key = decl.id.toLowerCase()
    const existing = byKey.get(key) || byKey.get(decl.label.toLowerCase())
    if (existing) {
      if (activeGroup && !existing.groupName) existing.groupName = activeGroup
      return existing
    }
    const ent: ImportedEntityDraft = {
      tempId: `imp-ent-${entities.length + 1}`,
      label: decl.label,
      entityType: decl.entityType,
      groupName: activeGroup
    }
    entities.push(ent)
    byKey.set(key, ent)
    byKey.set(decl.label.toLowerCase(), ent)
    return ent
  }

  const ensureGroup = (name: string) => {
    const clean = name.trim().replace(/^["']|["']$/g, '')
    if (!clean) return undefined
    if (!groupsMap.has(clean.toLowerCase())) {
      groupsMap.set(clean.toLowerCase(), {
        tempId: `imp-grp-${groupsMap.size + 1}`,
        label: clean
      })
    }
    return clean
  }

  const isMermaidFlow = /^(?:flowchart|graph)\s+(?:td|tb|lr|rl|bt)\b/i.test(firstMeaningful)
  const isMermaidMindmap = /^mindmap\b/i.test(firstMeaningful)

  if (isMermaidFlow) {
    const subgraphStack: string[] = []
    for (let i = 1; i < lines.length; i++) {
      const trimmed = lines[i].trim()
      if (!trimmed || trimmed.startsWith('%%')) continue
      if (/^(?:classDef|class|style|linkStyle|click)\b/i.test(trimmed)) continue

      const subM = trimmed.match(/^subgraph\s+(?:[A-Za-z0-9_-]+\s*\[(.+)\]|(.+))$/i)
      if (subM) {
        const gName = ensureGroup((subM[1] || subM[2] || '').trim())
        if (gName) subgraphStack.push(gName)
        continue
      }
      if (/^end$/i.test(trimmed)) {
        subgraphStack.pop()
        continue
      }
      const activeGroup = subgraphStack[subgraphStack.length - 1]

      const arrow = parseInlineEdgeArrow(trimmed)
      if (arrow) {
        const src = ensureNode(arrow.source, activeGroup)
        const tgt = ensureNode(arrow.target, activeGroup)
        if (src.tempId !== tgt.tempId) {
          edges.push({
            tempId: `imp-ed-${edges.length + 1}`,
            sourceTempId: src.tempId,
            targetTempId: tgt.tempId,
            label: arrow.label,
            direction: arrow.direction,
            lineStyle: arrow.lineStyle
          })
        }
        continue
      }

      // Single standalone node line inside or outside subgraph
      ensureNode(trimmed, activeGroup)
    }
  } else {
    // Indented outline / Markdown bullets / Mermaid mindmap
    const stack: Array<{ indent: number; entity: ImportedEntityDraft; topGroup?: string }> = []
    const startIdx = isMermaidMindmap ? 1 : 0

    for (let i = startIdx; i < lines.length; i++) {
      const rawLine = lines[i]
      const trimmed = rawLine.trim()
      if (!trimmed || trimmed.startsWith('%%')) continue

      const expandedTabs = rawLine.replace(/\t/g, '  ')
      const indent = expandedTabs.length - expandedTabs.trimStart().length
      const content = trimmed.replace(/^(?:[-*+]|\d+[.)])\s+/, '').trim()
      if (!content) continue

      const inlineArrow = parseInlineEdgeArrow(content)
      if (inlineArrow) {
        const activeGroup = stack[stack.length - 1]?.topGroup
        const src = ensureNode(inlineArrow.source, activeGroup)
        const tgt = ensureNode(inlineArrow.target, activeGroup)
        if (src.tempId !== tgt.tempId) {
          edges.push({
            tempId: `imp-ed-${edges.length + 1}`,
            sourceTempId: src.tempId,
            targetTempId: tgt.tempId,
            label: inlineArrow.label,
            direction: inlineArrow.direction,
            lineStyle: inlineArrow.lineStyle
          })
        }
        continue
      }

      while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
        stack.pop()
      }

      const parentFrame = stack[stack.length - 1]
      const topGroup =
        parentFrame?.topGroup ||
        (stack.length === 1 && !isMermaidMindmap ? ensureGroup(parentFrame.entity.label) : undefined)
      if (parentFrame && !parentFrame.entity.groupName && topGroup) {
        parentFrame.entity.groupName = topGroup
        parentFrame.topGroup = topGroup
      }

      const ent = ensureNode(content, parentFrame ? topGroup : undefined)
      if (parentFrame && parentFrame.entity.tempId !== ent.tempId) {
        edges.push({
          tempId: `imp-ed-${edges.length + 1}`,
          sourceTempId: parentFrame.entity.tempId,
          targetTempId: ent.tempId,
          label: 'Connected to',
          direction: 'forward'
        })
      }
      stack.push({ indent, entity: ent, topGroup })
    }
  }

  return {
    sourceKind: 'paste',
    suggestedTitle: titleFallback,
    entities,
    groups: Array.from(groupsMap.values()),
    edges,
    warnings: [],
    inlineWikiLinkCount: 0,
    defaultIncludeInlineWikiLinks: false
  }
}

export const MERMAID_QUICK_EXAMPLE = `flowchart LR
  subgraph Waterdeep Dock Ward
    [NPC] ElaraVance[Elara Vance] -->|Owns| DrownedMermaid(The Drowned Mermaid)
    ElaraVance -. Suspicious Pact .-> [Organization] Zhentarim[Zhentarim Cell]
    [Item] SunkenLedger{The Sunken Ledger} -->|Hidden Beneath| DrownedMermaid
  end
  subgraph Castle Ward
    [NPC] LaeralSilverhand[Laeral Silverhand] -->|Investigates| Zhentarim
    [PC] Party((Adventuring Party)) -->|Hired By| LaeralSilverhand
  end`

export const OUTLINE_QUICK_EXAMPLE = `- [Organization] The Ironbound Syndicate
  - [NPC] Captain Marrow
  - [Location] Blackwater Drydock
  - [Item] Smuggled Mithril Crates
- [Organization] Circle of Ash
  - [NPC] Archdruid Vaelen
  - [Location] Whispering Barrow
- Captain Marrow -- "Secretly supplies" --> Archdruid Vaelen`

export function resolvePortShapeImport(_raw?: string): CustomPortShape {
  return 'diamond'
}
