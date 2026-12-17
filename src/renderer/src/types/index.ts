import { Node, Edge } from '@xyflow/react'

export type EntityType = string

export type CanvasTheme = 'modern' | 'arcane' | 'parchment' | 'corkboard'

export type DragSnapSize = 4 | 8 | 16 | 24 | 32 | 48

export type DragSnapOption = 0 | DragSnapSize

export type PerimeterSide = 'top' | 'right' | 'bottom' | 'left'

export interface PerimeterAnchor {
  side: PerimeterSide
  /** Normalized offset along the side: left->right for top/bottom, top->bottom for left/right (clamped 0.05..0.95) */
  offset: number
}

export type BuiltinPortId = 't' | 'r' | 'b' | 'l' | 'tl' | 'tr' | 'bl' | 'br'

export type LabelBuiltinPortId = 'target' | 'source'

export type CustomPortShape = 'diamond' | 'circle' | 'ring' | 'square' | 'pill' | 'none'

export type CustomPortSize = 'sm' | 'md' | 'lg'

export type CustomPortVisibility = 'dm' | 'hover' | 'public'

export interface CustomPerimeterPort {
  id: string
  side: PerimeterSide
  offset: number
  label?: string
  /** Visual marker shape on the border ('circle' for pre-populated points, 'diamond' for added points) */
  shape?: CustomPortShape
  /** Hex color override (#rrggbb), or undefined to match the entity/group border */
  color?: string
  /** Visual marker size while keeping >=24x24px AA hit target */
  size?: CustomPortSize
  /** Visibility rule: 'dm', 'hover' (default for pre-populated points), or 'public' (also shown in Player View & Exports) */
  visibility?: CustomPortVisibility
  /** Render `label` as a compact micro-badge beside the port on the border */
  showLabel?: boolean
  /** True when a pre-populated built-in port has been removed/hidden by the user */
  disabled?: boolean
}

export type CampaignEdition = 'dm' | 'player'

export type DossierFormat = 'markdown' | 'obsidian' | 'pdf'

export type DossierScope = 'player' | 'dm'

export type PortraitMode = 'token' | 'card' | 'icon'

export type EdgeDirection = 'none' | 'forward' | 'reverse' | 'bidirectional'

export type PartyDisposition =
  | 'Allied'
  | 'Friendly'
  | 'Neutral'
  | 'Suspicious'
  | 'Hostile'
  | 'Unknown'
  | 'Deceased'

export type ItemRarity =
  | 'Common'
  | 'Uncommon'
  | 'Rare'
  | 'Very Rare'
  | 'Legendary'
  | 'Artifact'

export type QuestStatus = 'Rumor' | 'Active' | 'Completed' | 'Failed'

export type DiffStatus = 'added' | 'modified' | 'removed' | null

export type CustomArchetype = 'character' | 'location' | 'item' | 'organization' | 'event'

export type GroupTintKey = 'gold' | 'emerald' | 'blue' | 'rose' | 'purple' | 'amber' | 'slate'

export type GroupBorderStyle = 'dashed' | 'solid' | 'double'

export type GroupShape =
  | 'rounded'
  | 'sharp'
  | 'beveled'
  | 'arch'
  | 'circle'
  | 'hexagon'
  | 'octagon'

export type GroupHeaderAlign = 'left' | 'center'

export type GroupPortraitMode = 'badge' | 'banner' | 'hidden'

export type GroupBannerFit = 'cover' | 'contain'

export type GroupBannerPosition = 'top' | 'center' | 'bottom'

export interface CustomEntityType {
  label: string
  color: string
  icon: string
  borderStyle?: 'solid' | 'dashed' | 'dotted'
  archetype?: CustomArchetype
}

export interface CameraBookmark {
  id: string
  label: string
  centerX: number
  centerY: number
  zoom: number
  playerVisible?: boolean
}

export interface FieldDiffEntry {
  field: string
  before: string
  after: string
  isDmOnly?: boolean
}

export interface ConnectionPreset {
  label: string
  color: string
  lineStyle: 'solid' | 'dashed' | 'dotted'
  thickness?: number
  direction?: EdgeDirection
}

export interface DndFields {
  // PC / NPC
  ancestry?: string
  classOrRole?: string
  alignment?: string
  faction?: string
  disposition?: PartyDisposition | ''
  ac?: string
  hp?: string
  voiceCue?: string
  // Location
  region?: string
  locationType?: string
  dangerTier?: string
  // Item
  rarity?: ItemRarity | ''
  attunement?: boolean
  holder?: string
  // Organization
  influence?: string
  headquarters?: string
  goal?: string
  // Event / Quest
  questStatus?: QuestStatus | ''
  sessionDate?: string
}

export type EntityNodeData = {
  label: string
  entityType: EntityType | string
  /** Legacy v1 field — migrated automatically into publicNotes */
  description?: string
  publicNotes?: string
  dmNotes?: string
  partyNotes?: string
  isPlayerCreated?: boolean
  aliases?: string[]
  tags?: string[]
  stats?: string
  portrait?: string
  portraitMode?: PortraitMode
  dndFields?: DndFields
  isHidden?: boolean
  shape?: 'default' | 'box' | 'sticky' | 'pill' | 'leaf' | 'arch' | 'oval' | string
  bgColor?: string
  statusIcons?: string[]
  autoScale?: boolean
  baseScale?: number
  entityWidth?: number
  entityHeight?: number
  customPorts?: CustomPerimeterPort[]
  // Group Region & Lock properties
  isGroup?: boolean
  groupId?: string
  isLocked?: boolean
  groupWidth?: number
  groupHeight?: number
  hasBackground?: boolean
  groupColor?: GroupTintKey
  groupCustomColor?: string
  groupOpacity?: number
  groupBorderStyle?: GroupBorderStyle
  groupSubtitle?: string
  groupIcon?: string
  groupShape?: GroupShape
  groupHeaderAlign?: GroupHeaderAlign
  groupPortraitMode?: GroupPortraitMode
  groupBannerCoverage?: number
  groupBannerFit?: GroupBannerFit
  groupBannerPosition?: GroupBannerPosition
  /** Horizontal alignment / focal shift for group crest or banner (0 = Left, 50 = Center, 100 = Right) */
  groupBannerPositionX?: number
  /** Per-section on-canvas pinned Lore Boxes synced back to this canonical entity/group */
  loreCallouts?: EntityLoreCallouts
  // Stacked / Nested ("Inception") Sub-Map & Shared Identity properties
  /** Ordered list of attached nested sub-map document IDs stored in campaign `subMaps` registry */
  subMapIds?: string[]
  /** Primary/legacy attached nested sub-map document ID (mirrored to `subMapIds[0]`) */
  subMapId?: string
  /** Canonical entity ID on the Overmap (or ancestor map) that this card represents as the "same entity" */
  linkedEntityId?: string
  /** Sub-map local POV / personal character notes kept separate from the canonical Overmap entity */
  povNotes?: string
  // Transient runtime flags (never saved to disk)
  isSearchFaded?: boolean
  isDegreeFaded?: boolean
  isSpotlighted?: boolean
  diffStatus?: DiffStatus
  /** Precomputed autoScale visual multiplier stamped by computeVisibleGraph (O(1) read in nodes/edges) */
  _computedScale?: number
}

export type LoreSectionKey = 'public' | 'party' | 'dm' | 'pov'

export type LoreBoxBuiltinPortId = 't' | 'r' | 'b' | 'l'

export type LoreTetherPathStyle = 'curved' | 'straight'

export type LoreTetherLineStyle = 'dashed' | 'solid' | 'dotted'

export interface LoreTetherWaypoint {
  id: string
  /** Offset relative to parent node (or edge label box) origin `(x, y)` */
  dx: number
  dy: number
}

export interface LoreCalloutConfig {
  visible: boolean
  offsetX: number
  offsetY: number
  width?: number
  height?: number
  showTether?: boolean
  /** Custom or moved/styled built-in (`t`/`r`/`b`/`l`) perimeter ports on this Lore Box */
  customPorts?: CustomPerimeterPort[]
  /** Locked perimeter anchor on the parent card/group/label (undefined = Auto) */
  tetherParentAnchor?: PerimeterAnchor | null
  /** Optional parent port ID snapped by the leader line's parent endpoint */
  tetherParentPortId?: string | null
  /** Locked perimeter anchor on this Lore Box (undefined = Auto) */
  tetherBoxAnchor?: PerimeterAnchor | null
  /** Optional Lore Box port ID snapped by the leader line's box endpoint */
  tetherBoxPortId?: string | null
  /** Smooth curve (default) vs straight segment / crisp polyline */
  tetherPathStyle?: LoreTetherPathStyle
  /** Leader line stroke pattern (`dashed` default, `solid`, or `dotted`) */
  tetherLineStyle?: LoreTetherLineStyle
  /** Parent-relative bend anchors sculpting the leader line */
  tetherWaypoints?: LoreTetherWaypoint[]
}

export type EntityLoreCallouts = Partial<Record<LoreSectionKey, LoreCalloutConfig>>

export type DndNode = Node<EntityNodeData, 'entity' | 'groupRegion'>

export type DndEdgeData = {
  label?: string
  preset?: string
  color?: string
  lineStyle?: 'solid' | 'dashed' | 'dotted'
  pathStyle?: 'smooth' | 'straight'
  direction?: EdgeDirection
  publicNotes?: string
  dmNotes?: string
  partyNotes?: string
  isPlayerCreated?: boolean
  isHidden?: boolean
  waypoints?: { id: string; x: number; y: number }[]
  thickness?: number
  labelPos?: { x: number; y: number }
  sourceAnchor?: PerimeterAnchor | null
  targetAnchor?: PerimeterAnchor | null
  /** Optional visual routing pointing an entity-true edge endpoint onto a visible Lore Box */
  sourceLoreSection?: LoreSectionKey
  targetLoreSection?: LoreSectionKey
  /** Per-section on-canvas pinned Lore Boxes synced back to this canonical connection edge */
  loreCallouts?: EntityLoreCallouts
  /** Optional perimeter connection points anchored around this edge's label pill */
  labelPorts?: CustomPerimeterPort[]
  // Transient runtime flags (never saved to disk)
  isSearchFaded?: boolean
  isDegreeFaded?: boolean
  isSpotlighted?: boolean
  diffStatus?: DiffStatus
}

export type DndEdge = Edge<DndEdgeData, 'dndEdge'>

export interface SubMapDocument {
  id: string
  /** Optional custom title; defaults to `<Owner Label>'s Map` */
  title?: string
  /** Optional canvas theme override; falls back to campaign canvasTheme */
  canvasTheme?: CanvasTheme
  /** Privacy gate: false/undefined = Private (DM-Only); true = Player-Visible */
  playerVisible?: boolean
  nodes: DndNode[]
  edges: DndEdge[]
  cameraBookmarks?: CameraBookmark[]
}

export interface MapStackFrame {
  subMapId: string
  ownerNodeId: string
  ownerLabel: string
  ownerIsGroup?: boolean
  ownerGroupIcon?: string
}

export interface GlobalNodeRef {
  node: DndNode
  /** null for Overmap, or SubMapDocument.id */
  mapId: string | null
  mapPath: MapStackFrame[]
  /** Human-readable scope label, e.g. 'Overmap' or "Bilbo Baggins" */
  mapLabel: string
}

export interface SubMapImportMatch {
  importedNodeId: string
  importedLabel: string
  importedType: string
  targetNodeId: string
  targetLabel: string
  targetType: string
  targetMapLabel: string
  matchReason: 'name' | 'alias'
  importedNotesPreview?: string
}

export interface CampaignSnapshot {
  id: string
  title: string
  sessionNumber?: number
  createdAt: string
  summary?: string
  playerVisible?: boolean
  nodes: DndNode[]
  edges: DndEdge[]
  subMaps?: Record<string, SubMapDocument>
}

export interface CampaignFileV2 {
  version: 2
  format?: 'dice-chaos-mind'
  edition?: CampaignEdition
  campaignTitle?: string
  canvasTheme?: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  snapshots: CampaignSnapshot[]
  cameraBookmarks?: CameraBookmark[]
  subMaps?: Record<string, SubMapDocument>
}

export interface PlayerWindowStatePayload {
  campaignTitle: string
  canvasTheme: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  snapshots: CampaignSnapshot[]
  cameraBookmarks?: CameraBookmark[]
  subMaps?: Record<string, SubMapDocument>
}

export type PlayerWindowCommand =
  | { type: 'syncCenter'; centerX: number; centerY: number; zoom: number }
  | { type: 'spotlight'; targetType: 'node' | 'edge'; id: string }
  | {
      type: 'mysteryPortrait'
      portrait: string
      subtitle?: string
      centerX?: number
      centerY?: number
    }
  | { type: 'clearSpotlight' }
  | { type: 'navigateMap'; mapStack: MapStackFrame[] }

export interface ObsidianVaultEntry {
  relativePath: string
  content: string
  encoding?: 'utf8' | 'base64'
}
