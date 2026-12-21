import {
  CameraBookmark,
  CampaignSnapshot,
  CanvasTheme,
  ConnectionPreset,
  CustomEntityType,
  CustomMetaLinkVerb,
  DndEdge,
  DndNode,
  SubMapDocument
} from '../types'
import {
  ALIA_TOKEN_ART,
  ARRAKEEN_BANNER_ART,
  ATREIDES_HAWK_BADGE_ART,
  BARON_TOKEN_ART,
  BLIND_WALK_BANNER_ART,
  CALADAN_ATREIDES_BANNER_ART,
  CHANI_TOKEN_ART,
  EDRIC_TOKEN_ART,
  EMPEROR_TOKEN_ART,
  FREMEN_DESERT_BANNER_ART,
  GIEDI_PRIME_BANNER_ART,
  GOLDEN_LION_BANNER_ART,
  HAYT_TOKEN_ART,
  IRULAN_TOKEN_ART,
  JESSICA_TOKEN_ART,
  PAUL_TOKEN_ART,
  SCYTALE_TOKEN_ART,
  SHAI_HULUD_BANNER_ART,
  SISTERHOOD_BANNER_ART,
  STILGAR_TOKEN_ART,
  STONE_BURNER_BANNER_ART,
  TLEILAX_GUILD_BANNER_ART,
  WALLACH_CABAL_BANNER_ART
} from './duneArt'
import { DUNE_SUB_MAPS } from './duneSubMaps'

export const DUNE_CAMPAIGN_TITLE = "Dune: Chronicles of Muad'Dib (Dune & Messiah)"

export const DUNE_CANVAS_THEME: CanvasTheme = 'parchment'

/**
 * Custom Entity Categories tailored to Dune & Dune Messiah (1965–1969) + Dune: Part Three (Dec 2026):
 */
export const DUNE_CUSTOM_ENTITY_TYPES: CustomEntityType[] = [
  {
    label: 'Faction / Order',
    color: '#7c3aed',
    icon: 'Eye',
    borderStyle: 'solid',
    archetype: 'organization'
  },
  {
    label: 'Spice & Ecology',
    color: '#d97706',
    icon: 'Sparkles',
    borderStyle: 'dashed',
    archetype: 'location'
  }
]

export const DUNE_CUSTOM_META_VERBS: CustomMetaLinkVerb[] = [
  {
    verb: 'foresees',
    label: 'Foresees',
    shortSymbol: '👁',
    color: '#0ea5e9',
    lineStyle: 'dotted',
    markerVariant: 'reveals',
    description: 'Prescient vision pierces or traps a future branch along the Golden Path'
  },
  {
    verb: 'kanly',
    label: 'Kanly',
    shortSymbol: '⚔',
    color: '#dc2626',
    lineStyle: 'dashed',
    markerVariant: 'severs',
    description: 'Formal Great House blood-feud or sanctioned vendetta law'
  },
  {
    verb: 'conditions',
    label: 'Conditions',
    shortSymbol: '⛓',
    color: '#a855f7',
    lineStyle: 'dashed',
    markerVariant: 'corrupts',
    description: 'Bene Gesserit Voice, Missionaria myth, or Tleilaxu axolotl conditioning imprints a will'
  },
  {
    verb: 'water-bonds',
    label: 'Water-Bonds',
    shortSymbol: '💧',
    color: '#14b8a6',
    lineStyle: 'solid',
    markerVariant: 'amplifies',
    description: 'Sacred Fremen sietch oath, water-debt, or desert ecological covenant'
  }
]

export const DUNE_SPOILER_WATCHLIST: string[] = [
  'Contraceptive',
  'Blind Walk',
  'Harkonnen Bloodline',
  'Bijaz',
  'Face Dancer',
  'Abomination',
  'Wallach IX'
]

export const DUNE_CONNECTION_PRESETS: ConnectionPreset[] = [
  { label: 'Allied / Bound', color: '#10b981', lineStyle: 'solid', thickness: 2, direction: 'none' },
  {
    label: 'Commands / Rules',
    color: '#d97706',
    lineStyle: 'solid',
    thickness: 3,
    direction: 'forward'
  },
  {
    label: 'Kanly / War',
    color: '#dc2626',
    lineStyle: 'dashed',
    thickness: 2.5,
    direction: 'bidirectional'
  },
  {
    label: 'Secret Plot',
    color: '#8b5cf6',
    lineStyle: 'dashed',
    thickness: 2,
    direction: 'forward'
  },
  {
    label: 'Spice / Trade',
    color: '#eab308',
    lineStyle: 'solid',
    thickness: 2.5,
    direction: 'forward'
  },
  {
    label: 'Prophecy / Vision',
    color: '#38bdf8',
    lineStyle: 'dotted',
    thickness: 2,
    direction: 'forward'
  },
  {
    label: 'Betrayal / Trap',
    color: '#f43f5e',
    lineStyle: 'dashed',
    thickness: 2,
    direction: 'forward'
  }
]

/**
 * 6 Camera Bookmarks (Alt+1..Alt+6) across Arrakeen, Legacy Flanks, Fremen, Great Powers & Secret Climax.
 */
export const DUNE_CAMERA_BOOKMARKS: CameraBookmark[] = [
  {
    id: 'bm-dune-arrakeen',
    label: 'Arrakeen & Golden Throne',
    centerX: 2100,
    centerY: 640,
    zoom: 0.66,
    playerVisible: true
  },
  {
    id: 'bm-dune-atreides',
    label: 'Atreides & Giedi Prime',
    centerX: 540,
    centerY: 960,
    zoom: 0.56,
    playerVisible: true
  },
  {
    id: 'bm-dune-fremen',
    label: 'Fremen Sietches & Deep Erg',
    centerX: 1960,
    centerY: 1960,
    zoom: 0.7,
    playerVisible: true
  },
  {
    id: 'bm-dune-powers',
    label: 'Sisterhood, Guild & Tleilax',
    centerX: 3760,
    centerY: 1280,
    zoom: 0.52,
    playerVisible: true
  },
  {
    id: 'bm-dune-conspiracy',
    label: 'The Wallach IX Conspiracy',
    centerX: 3860,
    centerY: 1220,
    zoom: 0.68,
    playerVisible: false
  },
  {
    id: 'bm-dune-blind-walk',
    label: 'Stone Burner & Blind Walk',
    centerX: 2100,
    centerY: 940,
    zoom: 0.68,
    playerVisible: false
  }
]

/**
 * Overmap Constellations:
 *   - 7 Polygon Territorial Group Regions (beveled, sharp, arch, circle, rounded, octagon, hexagon)
 *   - 4 Group Nested Maps (Atreides Legacy, Imperial Keep, Wallach IX Conspiracy, Tleilax & Guild)
 *   - 50 Canonical Entities + 8 Overmap Pinned Lore Boxes (3 Public/Party, 2 Connection Lore Boxes, 3 DM Sealed)
 */
export const DUNE_NODES: DndNode[] = [
  // ============================================================================
  // 1. HOUSE ATREIDES — CALADAN & BOOK I LEGACY (BEVELED · GROUP NESTED MAP G1)
  // ============================================================================
  {
    id: 'grp-atreides',
    type: 'groupRegion',
    position: { x: 40, y: 80 },
    data: {
      label: 'House Atreides (Caladan & Legacy)',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 975,
      groupHeight: 780,
      hasBackground: true,
      groupColor: 'emerald',
      groupOpacity: 0.14,
      groupBorderStyle: 'solid',
      groupShape: 'beveled',
      groupIcon: 'Shield',
      groupHeaderAlign: 'left',
      portrait: CALADAN_ATREIDES_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-dune-grp-atreides',
      portalLinks: [
        {
          id: 'pl-grp-atr-caladan',
          targetSubMapId: 'sub-dune-paul-caladan',
          label: 'I. Paul of Caladan'
        },
        {
          id: 'pl-grp-atr-conspiracy-dm',
          targetSubMapId: 'sub-dune-grp-conspiracy',
          label: 'Four-Power Cabal',
          dmOnly: true
        }
      ],
      groupSubtitle: 'Book I Roots · Caladan Sanctuary & Fallen Companions',
      statusIcons: ['Shield', 'Flag'],
      publicNotes:
        'From green [[Caladan (Ancestral World)|Caladan]] my husband’s father brought twenty-six generations of honor into an Imperial trap — and out of that ruin rose the Golden Lion Throne.\n— Princess Irulan, In My Father’s House',
      dndFields: {
        disposition: 'Allied',
        influence: 'Imperial House (Atreides)',
        headquarters: 'Castle Caladan / Arrakeen'
      },
      customPorts: [
        {
          id: 'cp-atr-kanly',
          side: 'bottom',
          offset: 0.5,
          label: 'Kanly Ruin',
          shape: 'diamond',
          color: '#dc2626',
          size: 'lg',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-atr-fief',
          side: 'right',
          offset: 0.64,
          label: 'Imperial Mantle',
          shape: 'circle',
          color: '#10b981',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },

  // ============================================================================
  // 2. FALLEN HOUSE HARKONNEN — GIEDI PRIME (SHARP POLYGON)
  // ============================================================================
  {
    id: 'grp-harkonnen',
    type: 'groupRegion',
    position: { x: 40, y: 980 },
    data: {
      label: 'Fallen House Harkonnen (Giedi Prime)',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 940,
      groupHeight: 660,
      hasBackground: true,
      groupColor: 'rose',
      groupCustomColor: '#991b1b',
      groupOpacity: 0.14,
      groupBorderStyle: 'double',
      groupShape: 'sharp',
      groupIcon: 'Skull',
      groupHeaderAlign: 'center',
      portrait: GIEDI_PRIME_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-dune-grp-harkonnen-shadow',
      subMapIds: ['sub-dune-grp-harkonnen-shadow'],
      portalLinks: [
        {
          id: 'pl-grp-hk-baron-dm',
          targetSubMapId: 'sub-dune-baron',
          label: 'Kanly Board',
          dmOnly: true
        }
      ],
      groupSubtitle: 'Giedi Prime (Renamed Gammu) · Shattered Vendetta Dynasty',
      customPorts: [
        {
          id: 'cp-hk-top',
          side: 'top',
          offset: 0.5,
          label: 'Kanly Feud',
          shape: 'diamond',
          color: '#dc2626',
          size: 'md',
          visibility: 'public',
          showLabel: false
        }
      ],
      statusIcons: ['Skull', 'Flame'],
      publicNotes:
        'Eight decades of Harkonnen spice hoarding ended beneath the knives of Arrakeen; only the grim industrial basalt of [[Giedi Prime]] remains as monument to their hubris.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      dmNotes:
        'Though the House fell in Book I, the Baron’s biological line runs quietly through both [[Emperor Paul Muad\'Dib]] and [[Alia Atreides (Imperial Regent)]] — an echo waiting to wake inside the Regent’s mind.',
      dndFields: {
        disposition: 'Hostile',
        influence: 'Extinct Great House',
        headquarters: 'Giedi Prime'
      }
    }
  },

  // ============================================================================
  // 3. IMPERIAL KEEP OF ARRAKEEN & GOLDEN LION THRONE (ARCH · GROUP NESTED MAP G2)
  // ============================================================================
  {
    id: 'grp-imperium',
    type: 'groupRegion',
    position: { x: 1180, y: 120 },
    data: {
      label: 'Imperial Keep of Arrakeen & Golden Lion Throne',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1820,
      groupHeight: 1140,
      hasBackground: true,
      groupColor: 'gold',
      groupOpacity: 0.13,
      groupBorderStyle: 'solid',
      groupShape: 'arch',
      groupIcon: 'Crown',
      groupHeaderAlign: 'center',
      portrait: GOLDEN_LION_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-dune-grp-arrakeen',
      subMapIds: ['sub-dune-grp-arrakeen', 'sub-dune-grp-arrakeen-killchain'],
      portalLinks: [
        {
          id: 'pl-grp-imp-paul',
          targetSubMapId: 'sub-dune-paul',
          label: "II. Muad'Dib Prescience"
        }
      ],
      groupSubtitle: 'Year 12 of the Jihad · Capital of the Known Universe',
      statusIcons: ['Crown', 'Sparkles'],
      publicNotes:
        'Within the towering audience chamber of Arrakeen, ambassadors of ten thousand worlds knelt beneath green and black banners while the Shadow of Muad’Dib swallowed the stars.\n— Princess Irulan, Manual of Muad’Dib',
      dndFields: {
        disposition: 'Allied',
        influence: 'Supreme Galactic Imperium',
        headquarters: 'Grand Citadel, Arrakeen'
      },
      customPorts: [
        {
          id: 'cp-imp-mantle',
          side: 'left',
          offset: 0.25,
          label: 'Atreides Root',
          shape: 'circle',
          color: '#10b981',
          size: 'md',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-imp-conspiracy',
          side: 'right',
          offset: 0.56,
          label: 'Shadow Intrigue',
          shape: 'diamond',
          color: '#a855f7',
          size: 'lg',
          visibility: 'dm',
          showLabel: false
        },
        {
          id: 'cp-imp-desert',
          side: 'bottom',
          offset: 0.5,
          label: 'Desert Root',
          shape: 'circle',
          color: '#d97706',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },

  // ============================================================================
  // 4. FREMEN SIETCHES & THE DEEP DESERT (CIRCLE POLYGON)
  // ============================================================================
  {
    id: 'grp-fremen',
    type: 'groupRegion',
    position: { x: 1280, y: 1500 },
    data: {
      label: 'Fremen Sietches & The Deep Desert',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1620,
      groupHeight: 1000,
      hasBackground: true,
      groupColor: 'amber',
      groupCustomColor: '#b45309',
      groupOpacity: 0.14,
      groupBorderStyle: 'dashed',
      groupShape: 'circle',
      groupIcon: 'Compass',
      groupHeaderAlign: 'center',
      groupHeaderPosition: 'bottom',
      portrait: FREMEN_DESERT_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-dune-grp-fremen-ecology',
      subMapIds: ['sub-dune-grp-fremen-ecology', 'sub-dune-grp-fremen-schism'],
      portalLinks: [
        {
          id: 'pl-grp-fr-tabr',
          targetSubMapId: 'sub-dune-stilgar',
          label: 'Sietch Tabr Ecology'
        }
      ],
      groupSubtitle: 'Sietch Tabr · Fedaykin Veterans · Dying Sand & Shrinking Erg',
      statusIcons: ['Compass', 'Flame'],
      publicNotes:
        'As green canals spread north from the windtraps, old desert-born Fremen found themselves strangers in an empire built on their own blood.\n— Princess Irulan, Chronicles of the Desert',
      partyNotes:
        'Returning veterans call the conquest "the Peace of the Prophet" with bitter mouths — their sons come home blinded by off-world suns or broken by Qizarate taxes.',
      dndFields: {
        disposition: 'Allied',
        influence: 'Imperial Spearhead & Desert Conscience',
        headquarters: 'Sietch Tabr'
      },
      customPorts: [
        {
          id: 'cp-fremen-ecology',
          side: 'right',
          offset: 0.5,
          label: 'Spice Flow',
          shape: 'diamond',
          color: '#eab308',
          size: 'lg',
          visibility: 'public',
          showLabel: false
        }
      ]
    }
  },

  // ============================================================================
  // 5. BENE GESSERIT SISTERHOOD (ROUNDED POLYGON)
  // ============================================================================
  {
    id: 'grp-bene-gesserit',
    type: 'groupRegion',
    position: { x: 3220, y: 80 },
    data: {
      label: 'Bene Gesserit Sisterhood (Chapterhouse)',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1120,
      groupHeight: 660,
      hasBackground: true,
      groupColor: 'purple',
      groupOpacity: 0.14,
      groupBorderStyle: 'solid',
      groupShape: 'rounded',
      groupIcon: 'Eye',
      groupHeaderAlign: 'left',
      portrait: SISTERHOOD_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-dune-grp-bg-public',
      subMapIds: ['sub-dune-grp-bg-public', 'sub-dune-grp-bg-breeding'],
      groupSubtitle: 'Ninety-Generation Breeding Program · Defied by Love',
      statusIcons: ['Eye', 'Book'],
      publicNotes:
        'For millennia the Sisterhood wove bloodlines in silence, only to watch one defiant concubine turn their golden harvest into a wildfire they could neither guide nor quench.\n— Princess Irulan, The Motherhood of Fear',
      dndFields: {
        disposition: 'Suspicious',
        influence: 'Galactic Hidden Order',
        headquarters: 'Wallach IX'
      }
    }
  },

  // ============================================================================
  // 6. THE FOUR-POWER CONSPIRACY — WALLACH IX (OCTAGON · DM-ONLY · GROUP SUB-MAP G3)
  // ============================================================================
  {
    id: 'grp-conspiracy',
    type: 'groupRegion',
    position: { x: 3220, y: 860 },
    data: {
      label: 'The Four-Power Conspiracy (Wallach IX)',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1140,
      groupHeight: 720,
      hasBackground: true,
      groupColor: 'rose',
      groupCustomColor: '#9f1239',
      groupOpacity: 0.17,
      groupBorderStyle: 'dashed',
      groupShape: 'octagon',
      groupIcon: 'VenetianMask',
      groupHeaderAlign: 'center',
      portrait: WALLACH_CABAL_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      isHidden: true,
      subMapId: 'sub-dune-grp-conspiracy',
      portalLinks: [
        {
          id: 'pl-grp-consp-kill',
          targetSubMapId: 'sub-dune-grp-arrakeen-killchain',
          label: 'Assassination Kill-Chain'
        },
        {
          id: 'pl-grp-consp-baron',
          targetSubMapId: 'sub-dune-baron',
          label: "Baron's Kanly Board"
        }
      ],
      groupSubtitle: 'Bene Gesserit · Spacing Guild · Bene Tleilax · Corrino Sleeper',
      statusIcons: ['VenetianMask', 'EyeOff'],
      dmNotes:
        'Irulan’s Sealed Confession: On Wallach IX, [[Rev. Mother Gaius Helen Mohiam]], [[Guild Navigator Edric]], [[Scytale (Tleilaxu Face Dancer)|Scytale]], and I forged an unthinkable compact — shielded from [[Emperor Paul Muad\'Dib|Muad’Dib]]’s visions by Edric’s prescient static.\n— Sealed Dossier IV',
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: 1235,
          offsetY: 215,
          width: 445,
          height: 165,
          tetherParentAnchor: { side: 'right', offset: 0.42 },
          tetherBoxAnchor: { side: 'left', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed',
          customPorts: [
            {
              id: 'cp-conspiracy-veil-port',
              side: 'left',
              offset: 0.78,
              label: 'Prescience Veil',
              shape: 'diamond',
              color: '#a855f7',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      customPorts: [
        {
          id: 'cp-consp-left',
          side: 'left',
          offset: 0.38,
          label: 'Covert Strike',
          shape: 'diamond',
          color: '#8b5cf6',
          size: 'lg',
          visibility: 'dm',
          showLabel: false
        }
      ],
      dndFields: {
        disposition: 'Hostile',
        influence: 'Clandestine Cabal',
        headquarters: 'Wallach IX Council Hall'
      }
    }
  },

  // ============================================================================
  // 7. BENE TLEILAX & THE SPACING GUILD (HEXAGON · GROUP NESTED MAP G4)
  // ============================================================================
  {
    id: 'grp-tleilax-guild',
    type: 'groupRegion',
    position: { x: 3200, y: 1700 },
    data: {
      label: 'Bene Tleilax & The Spacing Guild',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1220,
      groupHeight: 760,
      hasBackground: true,
      groupColor: 'blue',
      groupOpacity: 0.14,
      groupBorderStyle: 'solid',
      groupShape: 'hexagon',
      groupIcon: 'Compass',
      groupHeaderAlign: 'center',
      groupHeaderPosition: 'bottom',
      portrait: TLEILAX_GUILD_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-dune-grp-tleilax-guild',
      customPorts: [
        {
          id: 'cp-tg-spice',
          side: 'left',
          offset: 0.5,
          label: 'Spice Leverage',
          shape: 'diamond',
          color: '#eab308',
          size: 'md',
          visibility: 'public',
          showLabel: false
        }
      ],
      groupSubtitle: 'Heighliner Monopoly · CHOAM Shares · Axolotl Bio-Craft',
      statusIcons: ['Coins', 'Eye'],
      publicNotes:
        'Stripped of sovereignty by Muad’Dib’s threat against [[Spice Melange]], [[The Spacing Guild]] turned covertly toward the banned genetic laboratories of [[Bene Tleilax Masters|Bene Tleilax]].\n— Princess Irulan, Economic Registers of the Jihad',
      dndFields: {
        disposition: 'Suspicious',
        influence: 'Monopolistic Cartels',
        headquarters: 'Junction / Bandalong'
      }
    }
  },

  // ============================================================================
  // GROUP 1 ENTITIES: HOUSE ATREIDES (8 NODES)
  // ============================================================================
  {
    id: 'dune-caladan',
    type: 'entity',
    position: { x: 80, y: 200 },
    data: {
      label: 'Caladan (Ancestral World)',
      aliases: ['Caladan'],
      entityType: 'Location',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Castle', 'Sparkles'],
      publicNotes:
        'Verdant ocean world where [[Lady Jessica]] and [[Gurney Halleck]] retired in quiet grief once the Jihad slipped beyond any Atreides hand.\n— Princess Irulan, In My Father’s House',
      dndFields: { region: 'Delta Pavonis', locationType: 'Fief Sanctuary', dangerTier: 'Low' }
    }
  },
  {
    id: 'dune-leto',
    type: 'entity',
    position: { x: 415, y: 195 },
    data: {
      label: 'Duke Leto Atreides',
      aliases: ['Duke Leto'],
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'oval',
      bgColor: '#ecfdf5',
      statusIcons: ['Crown', 'Skull'],
      publicNotes:
        'My father never met a peer with cleaner hands; even poisoned and dying in Arrakeen, Duke Leto died like a sovereign.\n— Princess Irulan, In My Father’s House',
      dndFields: { ancestry: 'Human (Noble)', classOrRole: 'Martyred Duke', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-jessica',
    type: 'entity',
    position: { x: 750, y: 195 },
    data: {
      label: 'Lady Jessica',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'oval',
      portrait: JESSICA_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-jessica',
      statusIcons: ['Eye', 'Book'],
      publicNotes:
        'Reverend Mother of the desert and widow-concubine of [[Duke Leto Atreides]], brooding far from Arrakis upon the harvest her defiance sowed.\n— Princess Irulan, Private Reflections',
      dmNotes:
        'Biological daughter of [[Baron Vladimir Harkonnen]]. Unlocks her private DM-Only Bene Gesserit & Lineage Sub-Map.',
      dndFields: { ancestry: 'Human (Bene Gesserit)', classOrRole: 'Reverend Mother', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-signet-ring',
    type: 'entity',
    position: { x: 80, y: 440 },
    data: {
      label: 'Ducal Signet Ring',
      aliases: ['Ducal Signet Ring & Tooth'],
      entityType: 'Item',
      groupId: 'grp-atreides',
      shape: 'pill',
      portrait: ATREIDES_HAWK_BADGE_ART,
      portraitMode: 'token',
      statusIcons: ['Crown', 'Key'],
      publicNotes: 'Iron hawk crest passed from [[Duke Leto Atreides]] to [[Emperor Paul Muad\'Dib]].',
      dndFields: { rarity: 'Artifact', holder: "Emperor Paul Muad'Dib" }
    }
  },
  {
    id: 'dune-thufir',
    type: 'entity',
    position: { x: 415, y: 440 },
    data: {
      label: 'Thufir Hawat',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Book', 'Skull'],
      publicNotes:
        'Aged Mentat Master of Assassins who died forgiving Paul inside [[Baron Vladimir Harkonnen]]’s fallen hall.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      dndFields: { ancestry: 'Human (Mentat)', classOrRole: 'Fallen Master of Assassins', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-yueh',
    type: 'entity',
    position: { x: 750, y: 440 },
    data: {
      label: 'Dr. Wellington Yueh',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'sticky',
      subMapId: 'sub-dune-yueh',
      statusIcons: ['AlertTriangle', 'Skull'],
      publicNotes:
        'Suk physician whose broken conditioning brought down Arrakeen’s shields — yet left the poison tooth that slew [[Baron Vladimir Harkonnen|the Baron]]’s Mentat.',
      dmNotes: 'Includes Yueh’s private Betrayal & Counter-Trap schematic sub-map.',
      dndFields: { ancestry: 'Human (Suk School)', classOrRole: 'Traitor / Savior', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-duncan',
    type: 'entity',
    position: { x: 245, y: 675 },
    data: {
      label: 'Duncan Idaho (Book I)',
      aliases: ['Duncan Idaho'],
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Sword', 'Skull'],
      publicNotes:
        'Cut down defending the testing-station door against nineteen Sardaukar so Paul and Jessica might reach the desert storm.',
      dmNotes: 'Flesh quietly recovered by Harkonnen scouts and sold to [[Bene Tleilax Masters]] to grow [[Hayt (Duncan Idaho Ghola)|Hayt]].',
      dndFields: { ancestry: 'Human', classOrRole: 'Fallen Swordmaster', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-gurney',
    type: 'entity',
    position: { x: 590, y: 675 },
    data: {
      label: 'Gurney Halleck',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Sword', 'Shield'],
      publicNotes:
        'Baliset-playing War-Master governing tranquil [[Caladan (Ancestral World)|Caladan]] beside [[Lady Jessica]], loyal even when hearts turn to ash.\n— Princess Irulan, Chronicles of the House',
      dndFields: { ancestry: 'Human', classOrRole: 'Earl of Caladan', disposition: 'Allied' }
    }
  },

  // ============================================================================
  // GROUP 2 ENTITIES: FALLEN HOUSE HARKONNEN (5 NODES)
  // ============================================================================
  {
    id: 'dune-giedi',
    type: 'entity',
    position: { x: 95, y: 1185 },
    data: {
      label: 'Giedi Prime',
      entityType: 'Location',
      groupId: 'grp-harkonnen',
      shape: 'box',
      bgColor: '#18181b',
      statusIcons: ['Flame', 'Skull'],
      publicNotes: 'Stripped of Harkonnen seals after Arrakeen and slowly purged beneath Atreides administration.',
      dndFields: { region: 'Ophiuchi B', locationType: 'Industrial World', dangerTier: 'High' }
    }
  },
  {
    id: 'dune-baron',
    type: 'entity',
    position: { x: 400, y: 1185 },
    data: {
      label: 'Baron Vladimir Harkonnen',
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'box',
      portrait: BARON_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-baron',
      statusIcons: ['Skull', 'VenetianMask'],
      publicNotes:
        'Slain in the throne hall of Arrakeen by child-[[Alia Atreides (Imperial Regent)|Alia]]’s poisoned needle; remembered as the final face of Old Empire tyranny.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      dmNotes:
        'Though dead in flesh, his ego-memory haunts [[Alia Atreides (Imperial Regent)|Alia]]’s pre-born mind! Hosts Baron’s Red-String Conspiracy sub-map.',
      dndFields: { ancestry: 'Human (Harkonnen)', classOrRole: 'Deceased Tyrant / Ego-Ghost', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-feyd',
    type: 'entity',
    position: { x: 705, y: 1185 },
    data: {
      label: 'Feyd-Rautha Harkonnen',
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'oval',
      statusIcons: ['Sword', 'Skull'],
      publicNotes:
        'Fell in formal Kanly single combat before my father and the Great Houses on the floor of Arrakeen.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      dndFields: { ancestry: 'Human (Harkonnen)', classOrRole: 'Slain Na-Baron', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-rabban',
    type: 'entity',
    position: { x: 205, y: 1445 },
    data: {
      label: 'Glossu "Beast" Rabban',
      aliases: ['Beast Rabban'],
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'box',
      statusIcons: ['Skull', 'Flame'],
      publicNotes: 'Torn apart when Fremen mobs reclaimed Arrakeen in the opening hour of the storm.',
      dndFields: { ancestry: 'Human (Harkonnen)', classOrRole: 'Slain Governor', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-secret-lineage',
    type: 'entity',
    position: { x: 585, y: 1445 },
    data: {
      label: 'DM Secret: Harkonnen Bloodline',
      entityType: 'Event',
      groupId: 'grp-harkonnen',
      shape: 'sticky',
      bgColor: '#7f1d1d',
      isHidden: true,
      statusIcons: ['VenetianMask', 'EyeOff'],
      dmNotes:
        'Secret Imperial Dossier: [[Baron Vladimir Harkonnen]] sired [[Lady Jessica]], making [[Emperor Paul Muad\'Dib|Paul]] and [[Alia Atreides (Imperial Regent)|Alia]] his direct grandchildren — the very key that lets his voice torment Alia!',
      dndFields: { questStatus: 'Completed' }
    }
  },

  // ============================================================================
  // GROUP 3 ENTITIES: IMPERIAL KEEP OF ARRAKEEN & GOLDEN LION THRONE (12 NODES)
  // ============================================================================
  {
    id: 'dune-arrakeen',
    type: 'entity',
    position: { x: 1245, y: 370 },
    data: {
      label: 'Arrakeen & The Grand Citadel',
      aliases: ['Arrakeen', 'Arrakeen & The Shield Wall'],
      entityType: 'Location',
      groupId: 'grp-imperium',
      shape: 'default',
      entityWidth: 260,
      entityHeight: 185,
      portrait: ARRAKEEN_BANNER_ART,
      portraitMode: 'card',
      statusIcons: ['Crown', 'Castle'],
      publicNotes:
        'A city swallowed by pilgrimage: granite battlements larger than mountain ranges overshadow the mud-brick alleys where blind veterans beg.\n— Princess Irulan, Manual of Muad’Dib',
      dndFields: { region: 'Northern Hemisphere', locationType: 'Imperial Capital', dangerTier: 'High' }
    }
  },
  {
    id: 'dune-jihad',
    type: 'entity',
    position: { x: 1685, y: 350 },
    data: {
      label: 'The Jihad ("Peace of the Prophet")',
      aliases: ['The Jihad', 'Muad\'Dib\'s Jihad', 'Peace of the Prophet'],
      entityType: 'Event',
      groupId: 'grp-imperium',
      shape: 'pill',
      bgColor: '#7f1d1d',
      statusIcons: ['Flame', 'Sword', 'Skull'],
      portalLinks: [
        {
          id: 'pl-jihad-chronicle',
          targetSubMapId: 'sub-dune-irulan-chronicle',
          label: 'Imperial Chronicle'
        }
      ],
      publicNotes:
        'Sixty-one billion dead, ninety planets sterilized, five hundred worlds broken to the Atreides hawk — yet the Emperor himself watches his own myth with horror.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      partyNotes:
        'Whispered in tavern shadows: Fremen survivors of the "Peace of the Prophet" march home blinded by stone burners on distant stars, doubting the Lisan al-Gaib.',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -385,
          offsetY: -505,
          width: 425,
          height: 155,
          tetherParentAnchor: { side: 'top', offset: 0.45 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      },
      dndFields: { questStatus: 'Active', sessionDate: 'Years 1–12' }
    }
  },
  {
    id: 'dune-korba',
    type: 'entity',
    position: { x: 2145, y: 390 },
    data: {
      label: 'Korba & The Qizarate',
      aliases: ['Korba', 'The Qizarate'],
      entityType: 'Organization',
      groupId: 'grp-imperium',
      shape: 'default',
      statusIcons: ['Book', 'AlertTriangle'],
      publicNotes:
        'Once a Fedaykin fighter, Panegyrist Korba now commands millions of chanting missionaries whose bureaucracy taxes water and memory alike.\n— Princess Irulan, The Arrakeen Regency',
      partyNotes:
        'Veterans returning from off-world campaigns murmur that Korba’s priests trade water and martyr-relics while forgetting the simple desert law of [[Sietch Tabr]].',
      dmNotes:
        'Treason: Korba quietly conspires with [[Scytale (Tleilaxu Face Dancer)|Scytale]] and [[Guild Navigator Edric]], smuggling [[The Stone Burner]] to shatter Paul rather than lose priestly power.',
      dndFields: { disposition: 'Hostile', influence: 'State Priesthood', headquarters: 'Grand Temple of Alia' }
    }
  },
  {
    id: 'dune-irulan',
    type: 'entity',
    position: { x: 2600, y: 375 },
    data: {
      label: 'Princess Irulan Corrino',
      aliases: ['Princess Irulan'],
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'oval',
      portrait: IRULAN_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-irulan-chronicle',
      subMapIds: ['sub-dune-irulan-chronicle', 'sub-dune-irulan'],
      statusIcons: ['Crown', 'Book', 'EyeOff'],
      publicNotes:
        'Consecrated consort in name alone, historian of the Golden Lion Throne, and author of the sacred commentaries bearing Muad’Dib’s seal.\n— Princess Irulan, In My Father’s House',
      dmNotes:
        'Sealed Confession: A sworn agent inside [[The Four-Power Conspiracy (Wallach IX)]], silently drugging [[Chani (Sayyadina)|Chani]]’s fertility while praying [[Emperor Paul Muad\'Dib|Paul]] will survive.',
      dndFields: {
        ancestry: 'Human (Corrino / Bene Gesserit)',
        classOrRole: 'Empress Consort & Conspirator',
        disposition: 'Suspicious',
        voiceCue: 'Measured, aristocratic, haunted by guilt'
      }
    }
  },
  {
    id: 'dune-hayt',
    type: 'entity',
    position: { x: 1265, y: 695 },
    data: {
      label: 'Hayt (Duncan Idaho Ghola)',
      aliases: ['Hayt'],
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'default',
      portrait: HAYT_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-hayt-court',
      subMapIds: ['sub-dune-hayt-court', 'sub-dune-hayt', 'sub-dune-hayt-awakened'],
      statusIcons: ['Sword', 'Eye', 'Book'],
      publicNotes:
        'Tleilaxu Mentat-Zensufi gift laid before the Golden Lion Throne, wearing silver metallic eyes upon the reconstructed flesh of [[Duncan Idaho (Book I)|Duncan Idaho]].\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      partyNotes:
        'Orthodox Fremen spit when he passes — calling the Axolotl ghola unclean flesh inside the palace.',
      dmNotes:
        'Activated by [[Bijaz (Tleilaxu Dwarf)|Bijaz]]’s humming trigger to slay [[Emperor Paul Muad\'Dib|Paul]] at Chani’s death — yet grief shatters his conditioning and restores the true Duncan Idaho!',
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: 210,
          offsetY: 595,
          width: 390,
          height: 165,
          tetherParentAnchor: { side: 'bottom', offset: 0.35 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'straight',
          tetherLineStyle: 'dashed'
        }
      },
      dndFields: { ancestry: 'Tleilaxu Ghola (Mentat)', classOrRole: 'Trojan Counselor / Reborn Swordmaster', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-paul',
    type: 'entity',
    position: { x: 1755, y: 635 },
    data: {
      label: "Emperor Paul Muad'Dib",
      aliases: ["Paul Atreides", "Paul Atreides (Muad'Dib)", "Muad'Dib", "Usul"],
      entityType: 'PC',
      groupId: 'grp-imperium',
      shape: 'oval',
      portrait: PAUL_TOKEN_ART,
      portraitMode: 'token',
      baseScale: 1.15,
      bgColor: '#0f172a',
      subMapId: 'sub-dune-paul-caladan',
      subMapIds: [
        'sub-dune-paul-caladan',
        'sub-dune-paul',
        'sub-dune-paul-golden-trap',
        'sub-dune-paul-preacher'
      ],
      statusIcons: ['Crown', 'Eye', 'Flame'],
      publicNotes:
        'Twelve years upon the Golden Lion Throne taught Muad’Dib the cruelest truth of power: to possess total foresight is to become its prisoner.\n— Princess Irulan, Manual of Muad’Dib',
      rumorsNotes:
        'Pilgrims landing at Arrakeen whisper that the Emperor never sleeps without a stillsuit blade under his pillow — and that his vision cuts straight through stone walls.\n— Arrakeen Pilgrim Gossip',
      partyNotes:
        'Even his closest Fedaykin sense how deeply the Emperor loathes the Qizarate worshipers chanting his name.',
      dmNotes:
        'Paul foresees [[Chani (Sayyadina)|Chani]]’s death and chooses the bitter road through [[The Stone Burner]] to avoid worse centuries of sterility — freeing himself through [[The Blind Walk into the Erg]].',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: 5,
          offsetY: -770,
          width: 350,
          height: 155,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'straight',
          tetherLineStyle: 'solid'
        }
      },
      customPorts: [
        {
          id: 'cp-paul-citadel',
          side: 'top',
          offset: 0.22,
          label: 'Seat',
          shape: 'circle',
          color: '#d97706',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-irulan',
          side: 'top',
          offset: 0.78,
          label: 'Throne Pact',
          shape: 'circle',
          color: '#eab308',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-hayt',
          side: 'left',
          offset: 0.3,
          label: 'Ghola',
          shape: 'circle',
          color: '#2dd4bf',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-chani',
          side: 'left',
          offset: 0.74,
          label: 'Beloved',
          shape: 'circle',
          color: '#10b981',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-alia',
          side: 'right',
          offset: 0.32,
          label: 'Regency',
          shape: 'circle',
          color: '#a855f7',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-battle',
          side: 'right',
          offset: 0.72,
          label: 'Ascension',
          shape: 'circle',
          color: '#d97706',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-otheym',
          side: 'bottom',
          offset: 0.22,
          label: 'Warning',
          shape: 'circle',
          color: '#d97706',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-paul-blind',
          side: 'bottom',
          offset: 0.78,
          label: 'Golden Thread',
          shape: 'diamond',
          color: '#f59e0b',
          size: 'md',
          visibility: 'dm',
          showLabel: false
        }
      ],
      dndFields: {
        ancestry: 'Kwisatz Haderach',
        classOrRole: 'Padishah Emperor / Prophet',
        disposition: 'Allied',
        ac: '20',
        hp: '190'
      }
    }
  },
  {
    id: 'dune-alia',
    type: 'entity',
    position: { x: 2255, y: 675 },
    data: {
      label: 'Alia Atreides (Imperial Regent)',
      aliases: ['Alia Atreides', 'Alia Atreides (Pre-Born)', 'St. Alia of the Knife'],
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'oval',
      portrait: ALIA_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-alia-temple',
      subMapIds: ['sub-dune-alia-temple', 'sub-dune-alia'],
      statusIcons: ['Crown', 'Sparkles', 'VenetianMask'],
      publicNotes:
        'Worshiped across a thousand worlds as St. Alia of the Knife; trusted to govern the Regency of Arrakeen when Muad’Dib’s vigil closed.\n— Princess Irulan, The Arrakeen Regency',
      dmNotes:
        'Possession peril: Unshielded Other Memory leaves Alia vulnerable to [[Baron Vladimir Harkonnen]]’s whispering ghost.',
      dndFields: { ancestry: 'Pre-Born Bene Gesserit', classOrRole: 'Imperial Regent', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-battle',
    type: 'entity',
    position: { x: 2630, y: 685 },
    data: {
      label: 'Battle of Arrakeen (Ascension)',
      aliases: ['Battle of Arrakeen'],
      entityType: 'Event',
      groupId: 'grp-imperium',
      shape: 'sticky',
      bgColor: '#fef3c7',
      statusIcons: ['Zap', 'Crown'],
      publicNotes:
        'Atomic breach of the Shield Wall, worm-riders pouring through the dust, and Shaddam IV’s abdication — the hinge on which Imperial history turned.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
      dndFields: { questStatus: 'Completed', sessionDate: 'End of Book I' }
    }
  },
  {
    id: 'dune-chani',
    type: 'entity',
    position: { x: 1260, y: 1020 },
    data: {
      label: 'Chani (Sayyadina)',
      aliases: ['Chani'],
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'oval',
      portrait: CHANI_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-chani',
      statusIcons: ['Heart', 'Shield'],
      publicNotes:
        'My beloved enemy and the only woman who held Muad’Dib’s heart unchained from statecraft; history owes her gentle remembrance.\n— Princess Irulan, Private Reflections on Muad’Dib',
      rumorsNotes:
        'Bazaar water-sellers claim Chani refuses every spice delicacy from the Imperial kitchens and eats only flatbread baked in Sietch Tabr.',
      partyNotes:
        'In Fremen hearts she never surrendered to the Messiah cult — keeping faith with the desert rather than the priests.',
      dmNotes:
        'Poisoned invisibly by [[Princess Irulan Corrino|Irulan]], yet she conquers sterility to birth [[Leto II & Ghanima]] at the cost of her life.',
      loreCallouts: {
        rumors: {
          visible: true,
          offsetX: -195,
          offsetY: 475,
          width: 350,
          height: 150,
          attribution: 'Arrakeen Bazaar Whispers',
          tetherParentAnchor: { side: 'bottom', offset: 0.25 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      },
      dndFields: { ancestry: 'Human (Fremen)', classOrRole: 'Sayyadina & Imperial Concubine', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-twins',
    type: 'entity',
    position: { x: 1695, y: 1020 },
    data: {
      label: 'Leto II & Ghanima',
      aliases: ['Leto II', 'Ghanima'],
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'default',
      bgColor: '#fef3c7',
      isHidden: true,
      statusIcons: ['Crown', 'Eye', 'Sparkles'],
      dmNotes:
        'Pre-born twins born in Sietch Tabr as [[Chani (Sayyadina)|Chani]] died. Through infant Leto II’s eyes, blind Paul threw the crysknife that slew [[Scytale (Tleilaxu Face Dancer)|Scytale]].',
      dndFields: { ancestry: 'Pre-Born Atreides', classOrRole: 'Imperial Heirs', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-stone-burner',
    type: 'entity',
    position: { x: 2135, y: 985 },
    data: {
      label: 'The Stone Burner',
      entityType: 'Item',
      groupId: 'grp-imperium',
      shape: 'default',
      entityWidth: 260,
      entityHeight: 185,
      portrait: STONE_BURNER_BANNER_ART,
      portraitMode: 'card',
      isHidden: true,
      statusIcons: ['Flame', 'EyeOff'],
      portalLinks: [
        {
          id: 'pl-stone-kill',
          targetSubMapId: 'sub-dune-grp-arrakeen-killchain',
          label: 'Kill-Chain Blueprint'
        },
        {
          id: 'pl-stone-vision',
          targetSubMapId: 'sub-dune-jihad-vision',
          label: 'Terrible Purpose (L2)'
        },
        {
          id: 'pl-stone-blind',
          targetSubMapId: 'sub-dune-blind-walk',
          label: 'Desert Reckoning (L3)'
        }
      ],
      dmNotes:
        'Hidden in Player View: Forbidden Tleilaxu J-ray atomic device detonated in Otheym’s clay warren, burning away [[Emperor Paul Muad\'Dib|Paul]]’s eyes in white-gold fire.',
      dndFields: { rarity: 'Artifact', holder: 'Four-Power Conspiracy' }
    }
  },
  {
    id: 'dune-blind-walk',
    type: 'entity',
    position: { x: 2645, y: 985 },
    data: {
      label: 'The Blind Walk into the Erg',
      aliases: ['The Blind Walk & Birth of the Twins'],
      entityType: 'Event',
      groupId: 'grp-imperium',
      shape: 'default',
      entityWidth: 260,
      entityHeight: 185,
      portrait: BLIND_WALK_BANNER_ART,
      portraitMode: 'card',
      isHidden: true,
      statusIcons: ['Footprints', 'EyeOff'],
      dmNotes:
        'Irulan’s Final Folio: Having named his twins and shattered the conspiracy, blind Muad’Dib walked alone into the open desert by Fremen law — leaving [[Alia Atreides (Imperial Regent)|Alia]] and me to shield his children.\n— Irulan’s Sealed Confession',
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: -55,
          offsetY: 315,
          width: 400,
          height: 155,
          tetherParentAnchor: { side: 'bottom', offset: 0.5 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      },
      dndFields: { questStatus: 'Completed', sessionDate: 'Finale of Dune Messiah' }
    }
  },

  // ============================================================================
  // GROUP 4 ENTITIES: FREMEN SIETCHES & DEEP DESERT (9 NODES INSIDE CIRCLE)
  // ============================================================================
  {
    id: 'dune-stilgar',
    type: 'entity',
    position: { x: 1545, y: 1730 },
    data: {
      label: 'Stilgar (Naib)',
      aliases: ['Stilgar'],
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'oval',
      portrait: STILGAR_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-stilgar',
      statusIcons: ['Shield', 'Crown'],
      publicNotes:
        'Devoted Marshal of the Imperial Council and Naib of [[Sietch Tabr]] — torn silently between Fremen simplicity and court marble.\n— Princess Irulan, Chronicles of the Desert',
      rumorsNotes:
        'Young Fedaykin joke in the sietch tunnels that Stilgar still weighs every Imperial envoy’s water debt before shaking their hand.\n— Sietch Tabr Oral Tradition',
      dndFields: { ancestry: 'Human (Fremen)', classOrRole: 'Naib & First Minister', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-otheym',
    type: 'entity',
    position: { x: 1965, y: 1730 },
    data: {
      label: 'Otheym & Blind Jihad Veterans',
      aliases: ['Otheym'],
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'default',
      statusIcons: ['EyeOff', 'AlertTriangle'],
      publicNotes:
        'Old Fedaykin war-comrade dwelling in Arrakeen’s dust, warning the palace of conspirators hiding inside his own house.',
      partyNotes:
        'Veteran whisper: Across the clay districts, blind Jihad fighters return with burned eyes and bitter songs — questioning why the desert itself had to bleed for foreigners.',
      loreCallouts: {
        party: {
          visible: true,
          offsetX: -150,
          offsetY: 805,
          width: 410,
          height: 155,
          tetherParentAnchor: { side: 'bottom', offset: 0.5 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dotted'
        }
      },
      dndFields: { ancestry: 'Human (Fremen)', classOrRole: 'Fedaykin Veteran', disposition: 'Allied' }
    }
  },
  {
    id: 'dune-fedaykin',
    type: 'entity',
    position: { x: 2365, y: 1730 },
    data: {
      label: 'Fedaykin Death Commandos',
      entityType: 'Organization',
      groupId: 'grp-fremen',
      shape: 'pill',
      bgColor: '#fef3c7',
      statusIcons: ['Sword', 'Flame'],
      publicNotes: 'Muad’Dib’s fanatical bodyguard legion forged in desert combat.',
      dndFields: { disposition: 'Allied', influence: 'Imperial Elite Guard', headquarters: 'Arrakeen / Sietch Tabr' }
    }
  },
  {
    id: 'dune-sietch-tabr',
    type: 'entity',
    position: { x: 1410, y: 1975 },
    data: {
      label: 'Sietch Tabr',
      entityType: 'Location',
      groupId: 'grp-fremen',
      shape: 'default',
      statusIcons: ['Mountain', 'Droplet'],
      publicNotes: 'Sacred cavern stronghold where Muad’Dib first drank the desert’s water and where his bloodline finds refuge.',
      dndFields: { region: 'Northern Bled', locationType: 'Fremen Sietch', dangerTier: 'Moderate' }
    }
  },
  {
    id: 'dune-spice',
    type: 'entity',
    position: { x: 1875, y: 1975 },
    data: {
      label: 'Spice Melange',
      entityType: 'Spice & Ecology',
      groupId: 'grp-fremen',
      shape: 'leaf',
      bgColor: '#78350f',
      statusIcons: ['Sparkles', 'Coins'],
      publicNotes:
        'He who can destroy a thing controls a thing — melange fuels Foldspace, prescience, and every conspiracy arrayed against House Atreides.\n— Princess Irulan, Manual of Muad’Dib',
      customPorts: [
        {
          id: 'cp-spi-guild',
          side: 'right',
          offset: 0.45,
          label: 'Guild Supply',
          shape: 'diamond',
          color: '#eab308',
          size: 'md',
          visibility: 'public',
          showLabel: false
        }
      ],
      dndFields: { region: 'Dune', locationType: 'Geriatric Narcotic', dangerTier: 'Priceless' }
    }
  },
  {
    id: 'dune-shai-hulud',
    type: 'entity',
    position: { x: 2350, y: 1955 },
    data: {
      label: 'Shai-Hulud (Great Makers)',
      aliases: ['Shai-Hulud', 'Shai-Hulud (Sandworms)'],
      entityType: 'Spice & Ecology',
      groupId: 'grp-fremen',
      shape: 'default',
      entityWidth: 260,
      entityHeight: 185,
      portrait: SHAI_HULUD_BANNER_ART,
      portraitMode: 'card',
      statusIcons: ['Flame', 'Compass'],
      publicNotes:
        'Bless the Maker and His water — yet as moisture traps green the northern sands, the Great Makers retreat southward and conspirators scheme to steal one off-world.',
      dndFields: { region: 'Open Erg', locationType: 'Apex Ecological Deity', dangerTier: 'Lethal' }
    }
  },
  {
    id: 'dune-kynes',
    type: 'entity',
    position: { x: 1545, y: 2225 },
    data: {
      label: 'Dr. Liet-Kynes',
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'leaf',
      statusIcons: ['TreePine', 'Skull'],
      publicNotes: 'Fremen prophet "Liet" and father to [[Chani (Sayyadina)|Chani]], whose dream of a green Arrakis now alters the planet’s soul.',
      dndFields: { ancestry: 'Human (Planetologist)', classOrRole: 'Late Judge of the Change', disposition: 'Deceased' }
    }
  },
  {
    id: 'dune-water-life',
    type: 'entity',
    position: { x: 1955, y: 2225 },
    data: {
      label: 'Water of Life & Ecological Crisis',
      aliases: ['The Water of Life', 'Water of Life'],
      entityType: 'Event',
      groupId: 'grp-fremen',
      shape: 'leaf',
      bgColor: '#1e3a8a',
      statusIcons: ['Droplet', 'Sparkles'],
      portalLinks: [
        {
          id: 'pl-water-eco',
          targetSubMapId: 'sub-dune-grp-fremen-ecology',
          label: 'Green Arrakis Cycle'
        }
      ],
      publicNotes: 'Deadly worm-bile transmuted to unlock Other Memory; also emblem of water reshaping the desert.',
      dndFields: { questStatus: 'Completed' }
    }
  },
  {
    id: 'dune-lichna',
    type: 'entity',
    position: { x: 2335, y: 2225 },
    data: {
      label: "Lichna (Otheym's Daughter)",
      aliases: ['Lichna'],
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'sticky',
      bgColor: '#ffe4e6',
      isHidden: true,
      statusIcons: ['Skull', 'VenetianMask'],
      dmNotes:
        'Slain secretly and replaced by Face Dancer [[Scytale (Tleilaxu Face Dancer)|Scytale]] to slip inside Sietch Tabr undetected.',
      dndFields: { ancestry: 'Human (Fremen)', classOrRole: 'Murdered Impersonation Target', disposition: 'Deceased' }
    }
  },

  // ============================================================================
  // GROUP 5 ENTITIES: BENE GESSERIT SISTERHOOD (4 NODES)
  // ============================================================================
  {
    id: 'dune-mohiam',
    type: 'entity',
    position: { x: 3310, y: 285 },
    data: {
      label: 'Rev. Mother Gaius Helen Mohiam',
      aliases: ['Rev. Mother Mohiam', 'Reverend Mother Mohiam', 'Gaius Helen Mohiam'],
      entityType: 'NPC',
      groupId: 'grp-bene-gesserit',
      shape: 'oval',
      bgColor: '#f3e8ff',
      statusIcons: ['Eye', 'AlertTriangle'],
      portalLinks: [
        {
          id: 'pl-mohiam-public',
          targetSubMapId: 'sub-dune-grp-bg-public',
          label: 'I. Truthsayers & Advisors'
        }
      ],
      publicNotes:
        'Imperial Truthsayer who survived Arrakeen’s fall only to spend her final decade seeking to bring Muad’Dib’s wild bloodline back beneath the Sisterhood’s control.\n— Princess Irulan, The Motherhood of Fear',
      dmNotes: 'Leads the Sisterhood faction inside [[The Four-Power Conspiracy (Wallach IX)]]; executed quietly by [[Stilgar (Naib)|Stilgar]] at Alia’s word.',
      dndFields: { ancestry: 'Human (Bene Gesserit)', classOrRole: 'Imperial Truthsayer & Plotter', disposition: 'Hostile' }
    }
  },
  {
    id: 'dune-kwisatz',
    type: 'entity',
    position: { x: 3880, y: 285 },
    data: {
      label: 'Kwisatz Haderach Program',
      entityType: 'Faction / Order',
      groupId: 'grp-bene-gesserit',
      shape: 'arch',
      bgColor: '#2e1065',
      statusIcons: ['Sparkles', 'Book'],
      publicNotes: 'Ninety-generation genetic crucible — fulfilled in Paul Atreides, lost forever to the Sisterhood’s control.',
      dndFields: { influence: 'Millennial Breeding Plan', headquarters: 'Wallach IX' }
    }
  },
  {
    id: 'dune-missionaria',
    type: 'entity',
    position: { x: 3310, y: 530 },
    data: {
      label: 'Missionaria Protectiva',
      entityType: 'Faction / Order',
      groupId: 'grp-bene-gesserit',
      shape: 'default',
      statusIcons: ['Book', 'Compass'],
      publicNotes: 'Religious myths planted centuries ago on Arrakis — harvested involuntarily by the Jihad.',
      dndFields: { influence: 'Psychosocial Engineering', headquarters: 'Wallach IX' }
    }
  },
  {
    id: 'dune-gom-jabbar',
    type: 'entity',
    position: { x: 3880, y: 530 },
    data: {
      label: 'The Gom Jabbar & Pain Box',
      aliases: ['The Gom Jabbar & Box'],
      entityType: 'Item',
      groupId: 'grp-bene-gesserit',
      shape: 'pill',
      statusIcons: ['AlertTriangle', 'Key'],
      publicNotes: 'Needle of metacyanide testing whether a human possesses higher awareness than a trapped beast.',
      dndFields: { rarity: 'Artifact', holder: 'Reverend Mothers' }
    }
  },

  // ============================================================================
  // GROUP 6 ENTITIES: FOUR-POWER CONSPIRACY — OCTAGON (4 HIDDEN NODES)
  // ============================================================================
  {
    id: 'dune-scytale',
    type: 'entity',
    position: { x: 3330, y: 1085 },
    data: {
      label: 'Scytale (Tleilaxu Face Dancer)',
      aliases: ['Scytale'],
      entityType: 'NPC',
      groupId: 'grp-conspiracy',
      shape: 'oval',
      portrait: SCYTALE_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-scytale',
      isHidden: true,
      statusIcons: ['VenetianMask', 'Skull'],
      dmNotes:
        'Shapeshifting Tleilaxu Master sent to Arrakeen to corner Paul into abdication — ends slain by a crysknife thrown through infant [[Leto II & Ghanima|Leto II]]’s eyes.',
      dndFields: { ancestry: 'Tleilaxu Face Dancer', classOrRole: 'Conspiracy Field Assassin', disposition: 'Hostile' }
    }
  },
  {
    id: 'dune-secret-irulan-poison',
    type: 'entity',
    position: { x: 3885, y: 1085 },
    data: {
      label: "DM Secret: Irulan's Contraceptive Treason",
      entityType: 'Event',
      groupId: 'grp-conspiracy',
      shape: 'sticky',
      bgColor: '#7f1d1d',
      isHidden: true,
      statusIcons: ['VenetianMask', 'AlertTriangle'],
      dmNotes:
        'Irulan’s Sealed Confession: My private shame — lacing Chani’s meals under Sisterhood orders to prevent an Atreides birth.',
      dndFields: { questStatus: 'Failed' }
    }
  },
  {
    id: 'dune-secret-edric-cloak',
    type: 'entity',
    position: { x: 3360, y: 1350 },
    data: {
      label: "DM Secret: Edric's Prescience Cloak",
      entityType: 'Event',
      groupId: 'grp-conspiracy',
      shape: 'sticky',
      bgColor: '#1e1b4b',
      isHidden: true,
      statusIcons: ['EyeOff', 'Shield'],
      dmNotes: 'Because two oracles muddy one another’s water, [[Guild Navigator Edric]] blinds Paul to every meeting he attends.',
      dndFields: { questStatus: 'Active' }
    }
  },
  {
    id: 'dune-secret-alia-baron',
    type: 'entity',
    position: { x: 3885, y: 1350 },
    data: {
      label: "DM Secret: Alia's Baron Possession",
      entityType: 'Event',
      groupId: 'grp-conspiracy',
      shape: 'sticky',
      bgColor: '#450a0a',
      isHidden: true,
      statusIcons: ['Skull', 'Eye'],
      dmNotes: 'In spice-trances of statecraft, [[Baron Vladimir Harkonnen]]’s cunning voice creeps closer to seizing the Imperial Regent’s mind.',
      dndFields: { questStatus: 'Active' }
    }
  },

  // ============================================================================
  // GROUP 7 ENTITIES: BENE TLEILAX & SPACING GUILD — HEXAGON (5 NODES)
  // ============================================================================
  {
    id: 'dune-guild',
    type: 'entity',
    position: { x: 3440, y: 1920 },
    data: {
      label: 'The Spacing Guild',
      entityType: 'Faction / Order',
      groupId: 'grp-tleilax-guild',
      shape: 'default',
      statusIcons: ['Compass', 'Coins'],
      publicNotes:
        'Humbled lords of Foldspace navigation, paying spice tribute to Arrakeen while praying for an alternative to Muad’Dib.\n— Princess Irulan, Economic Registers',
      rumorsNotes:
        'Landsraad dockmasters claim Guild Navigators never set foot outside sealed spice-gas chambers — and vanish whenever Muad’Dib’s green hawks enter orbit.\n— Junction Wharf Gossip',
      dndFields: { disposition: 'Suspicious', influence: 'Foldspace Monopoly', headquarters: 'Junction' }
    }
  },
  {
    id: 'dune-choam',
    type: 'entity',
    position: { x: 3960, y: 1920 },
    data: {
      label: 'CHOAM Directorate',
      entityType: 'Organization',
      groupId: 'grp-tleilax-guild',
      shape: 'default',
      statusIcons: ['Coins', 'Book'],
      publicNotes: 'Imperial commerce combine now dominated by Atreides royal shares.',
      dndFields: { disposition: 'Neutral', influence: 'Galactic Commerce', headquarters: 'Arrakeen / Kaitain' }
    }
  },
  {
    id: 'dune-edric',
    type: 'entity',
    position: { x: 3385, y: 2150 },
    data: {
      label: 'Guild Navigator Edric',
      aliases: ['Edric'],
      entityType: 'NPC',
      groupId: 'grp-tleilax-guild',
      shape: 'oval',
      portrait: EDRIC_TOKEN_ART,
      portraitMode: 'token',
      isHidden: true,
      statusIcons: ['EyeOff', 'Compass'],
      dmNotes: 'Ambassador-Navigator swimming inside an orange melange-gas tank to mask conspirators from Muad’Dib’s sight.',
      dndFields: { ancestry: 'Mutated Guild Navigator', classOrRole: 'Conspiracy Shield', disposition: 'Hostile' }
    }
  },
  {
    id: 'dune-tleilaxu',
    type: 'entity',
    position: { x: 3695, y: 2150 },
    data: {
      label: 'Bene Tleilax Masters',
      aliases: ['Bene Tleilax'],
      entityType: 'Faction / Order',
      groupId: 'grp-tleilax-guild',
      shape: 'default',
      statusIcons: ['Sparkles', 'VenetianMask'],
      publicNotes: 'Secretive bio-crafters whose gift of [[Hayt (Duncan Idaho Ghola)|Hayt]] sparked uneasy wonder across the Imperial Court.',
      dmNotes:
        'Secret Masters: Beneath Zensufi courtesy, the Bene Tleilax engineered both [[Hayt (Duncan Idaho Ghola)|Hayt]] and [[The Stone Burner]] to break Muad’Dib’s prescient grip and ransom a living Atreides throne.',
      dndFields: { disposition: 'Hostile', influence: 'Clandestine Geneticists', headquarters: 'Tleilax / Bandalong' }
    }
  },
  {
    id: 'dune-bijaz',
    type: 'entity',
    position: { x: 4005, y: 2150 },
    data: {
      label: 'Bijaz (Tleilaxu Dwarf)',
      aliases: ['Bijaz'],
      entityType: 'NPC',
      groupId: 'grp-tleilax-guild',
      shape: 'sticky',
      bgColor: '#f3e8ff',
      isHidden: true,
      statusIcons: ['Key', 'VenetianMask'],
      dmNotes: 'Living mnemonic key planted inside Otheym’s household to whisper the activation trigger into [[Hayt (Duncan Idaho Ghola)|Hayt]].',
      dndFields: { ancestry: 'Tleilaxu Construct', classOrRole: 'Sleeper Trigger', disposition: 'Hostile' }
    }
  },

  // ============================================================================
  // BOTTOM-LEFT CORRINO EXILE FLANK (3 UNGROUPED ENTITIES FOR CLEAN SYMMETRY)
  // ============================================================================
  {
    id: 'dune-shaddam',
    type: 'entity',
    position: { x: 110, y: 1840 },
    data: {
      label: 'Emperor Shaddam IV (Exiled)',
      aliases: ['Emperor Shaddam IV', 'Padishah Emperor Shaddam IV', 'Shaddam IV'],
      entityType: 'NPC',
      shape: 'oval',
      portrait: EMPEROR_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-shaddam',
      statusIcons: ['Crown', 'Lock'],
      publicNotes:
        'My fallen father lives out silent years on [[Salusa Secundus]], stripped of the Golden Lion Throne while his bloodline lingers only in my barren marriage.\n— Princess Irulan, In My Father’s House',
      dndFields: { ancestry: 'Human (Corrino)', classOrRole: 'Deposed Padishah Emperor', disposition: 'Neutral' }
    }
  },
  {
    id: 'dune-salusa',
    type: 'entity',
    position: { x: 540, y: 1840 },
    data: {
      label: 'Salusa Secundus',
      entityType: 'Location',
      shape: 'box',
      bgColor: '#292524',
      statusIcons: ['Castle', 'Shield'],
      publicNotes: 'Harsh prison world turned gilded exile estate for [[Emperor Shaddam IV (Exiled)|House Corrino]].',
      dndFields: { region: 'Gamma Waiping', locationType: 'Exile Citadel', dangerTier: 'Moderate' }
    }
  },
  {
    id: 'dune-sardaukar',
    type: 'entity',
    position: { x: 325, y: 2130 },
    data: {
      label: 'Imperial Sardaukar Legions',
      entityType: 'Organization',
      shape: 'default',
      statusIcons: ['Sword', 'Shield'],
      publicNotes: 'Broken at Arrakeen and confined to ceremonial honor-guard quotas on [[Salusa Secundus]].',
      dndFields: { disposition: 'Neutral', influence: 'Decommissioned Guard', headquarters: 'Salusa Secundus' }
    }
  }
]

// ============================================================================
// OVERMAP EDGES (54 CONNECTIONS · 100% EXPLICIT HANDLES & CLEAN ROUTING CORRIDORS)
// ============================================================================
export const DUNE_EDGES: DndEdge[] = [
  // Group-level Diplomacy & Territorial Anchors
  {
    id: 'ed-grp-atr-hk',
    type: 'dndEdge',
    source: 'grp-atreides',
    target: 'grp-harkonnen',
    sourceHandle: 'cp-atr-kanly',
    targetHandle: 'cp-hk-top',
    data: {
      label: 'Kanly (Ancient Blood Feud)',
      preset: 'Kanly / War',
      metaVerb: 'kanly',
      portalLinks: [
        {
          id: 'pl-ed-atr-legacy',
          targetSubMapId: 'sub-dune-grp-atreides',
          label: 'House Atreides Legacy'
        }
      ],
      color: '#dc2626',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'A centuries-old feud consummated in Arrakeen’s night betrayal and purged in Muad’Dib’s triumph.'
    }
  },
  {
    id: 'ed-grp-atr-imp',
    type: 'dndEdge',
    source: 'grp-atreides',
    target: 'grp-imperium',
    sourceHandle: 'cp-atr-fief',
    targetHandle: 'cp-imp-mantle',
    data: {
      label: 'Ascended to Golden Throne',
      preset: 'Commands / Rules',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes: 'From a ruined ducal seat rose the supreme dynasty of the Known Universe.'
    }
  },
  {
    id: 'ed-grp-fremen-imp',
    type: 'dndEdge',
    source: 'grp-fremen',
    target: 'grp-imperium',
    sourceHandle: 't',
    targetHandle: 'cp-imp-desert',
    data: {
      label: 'Desert Spine & Fedaykin Guard',
      preset: 'Allied / Bound',
      metaVerb: 'water-bonds',
      portalLinks: [
        {
          id: 'pl-ed-fremen-eco',
          targetSubMapId: 'sub-dune-grp-fremen-ecology',
          label: 'Green Arrakis Cycle'
        }
      ],
      color: '#d97706',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 3,
      direction: 'bidirectional',
      publicNotes: 'The desert made Muad’Dib — yet his empire threatens to wash away the desert itself.'
    }
  },
  {
    id: 'ed-grp-fremen-guild',
    type: 'dndEdge',
    source: 'grp-fremen',
    target: 'grp-tleilax-guild',
    sourceHandle: 'cp-fremen-ecology',
    targetHandle: 'cp-tg-spice',
    data: {
      label: 'Spice Ultimatum',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'forward',
      publicNotes: 'Muad’Dib holds absolute veto over [[The Spacing Guild]]’s survival through [[Spice Melange]].'
    }
  },
  {
    id: 'ed-grp-consp-imp',
    type: 'dndEdge',
    source: 'grp-conspiracy',
    target: 'grp-imperium',
    sourceHandle: 'cp-consp-left',
    targetHandle: 'cp-imp-conspiracy',
    data: {
      label: 'Four-Power Strike Against Throne',
      preset: 'Secret Plot',
      metaVerb: 'weaponizes',
      portalLinks: [
        {
          id: 'pl-ed-consp-kill',
          targetSubMapId: 'sub-dune-grp-arrakeen-killchain',
          label: 'Kill-Chain Blueprint'
        }
      ],
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Covert coalition uniting [[Rev. Mother Gaius Helen Mohiam|Mohiam]], [[Guild Navigator Edric|Edric]], [[Scytale (Tleilaxu Face Dancer)|Scytale]], and [[Princess Irulan Corrino|Irulan]].'
    }
  },

  // Lore-Box Custom Port Wire -> Stone Burner!
  {
    id: 'ed-lore-consp-stone',
    type: 'dndEdge',
    source: 'grp-conspiracy',
    target: 'dune-stone-burner',
    sourceHandle: 'cp-conspiracy-veil-port',
    targetHandle: 'br',
    data: {
      label: 'Cloaked Nuclear Trap',
      preset: 'Betrayal / Trap',
      metaVerb: 'cloaks',
      color: '#a855f7',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      sourceLoreSection: 'dm',
      dmNotes:
        'Routed directly off the Wallach IX Sealed Confession box via `Prescience Veil`: Edric’s presence hid [[The Stone Burner]] until its blinding flash!',
      labelPos: { x: 245, y: 0 },
      waypoints: [
        { id: 'wp-consp-stone-1', x: 3090, y: 1225 },
        { id: 'wp-consp-stone-2', x: 2450, y: 1225 }
      ]
    }
  },

  // House Atreides Internal (Duke Leto 5-point clean spoke fan!)
  {
    id: 'ed-leto-caladan',
    type: 'dndEdge',
    source: 'dune-leto',
    target: 'dune-caladan',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: { label: 'Ruled in Justice', labelPos: { x: 0, y: -62 }, color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'For twenty-six generations House Atreides ruled emerald [[Caladan (Ancestral World)|Caladan]] by sea and honor until Emperor [[Emperor Shaddam IV (Exiled)|Shaddam IV]]’s poisoned gift tore them from their ancestral home.\n— Princess Irulan, In My Father’s House' }
  },
  {
    id: 'ed-leto-ring',
    type: 'dndEdge',
    source: 'dune-leto',
    target: 'dune-signet-ring',
    sourceHandle: 'bl',
    targetHandle: 't',
    data: { label: 'Bequeathed Crest', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'When the bull’s head hawk signet passed from [[Duke Leto Atreides]]’s finger to [[Emperor Paul Muad\'Dib|Paul]], the survival of House Atreides became an unbreakable sacred oath.\n— Princess Irulan, Songs of Muad’Dib' }
  },
  {
    id: 'ed-leto-jessica',
    type: 'dndEdge',
    source: 'dune-leto',
    target: 'dune-jessica',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: { label: 'Bound Concubine', labelPos: { x: 0, y: -54 }, color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'bidirectional', publicNotes: 'Never crowned Duchess by state ink, yet bound to [[Duke Leto Atreides]] in deeper fidelity than any Landsraad treaty could counterfeit.\n— Princess Irulan, In My Father’s House' }
  },
  {
    id: 'ed-jessica-gurney',
    type: 'dndEdge',
    source: 'dune-jessica',
    target: 'dune-gurney',
    sourceHandle: 'bl',
    targetHandle: 't',
    data: {
      label: 'Shared Caladan Exile',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'bidirectional',
      waypoints: [{ id: 'wp-jes-gur', x: 678, y: 565 }],
      publicNotes: 'Together [[Lady Jessica]] and warmaster [[Gurney Halleck]] governed sea-swept [[Caladan (Ancestral World)|Caladan]] in exile while their young sovereign wrestled the storm on Arrakis.'
    }
  },
  {
    id: 'ed-thufir-leto',
    type: 'dndEdge',
    source: 'dune-thufir',
    target: 'dune-leto',
    sourceHandle: 't',
    targetHandle: 'b',
    data: { label: 'Mentat Counsel', labelPos: { x: -34, y: 14 }, color: '#38bdf8', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Half a century of Mentat vigilance bound [[Thufir Hawat]] to three Atreides dukes — torn only when Harkonnen guile forged false suspicion against [[Lady Jessica]].' }
  },
  {
    id: 'ed-yueh-leto',
    type: 'dndEdge',
    source: 'dune-yueh',
    target: 'dune-leto',
    sourceHandle: 'tl',
    targetHandle: 'br',
    data: { label: 'Betrayed Yet Armed Tooth', labelPos: { x: 36, y: -14 }, metaVerb: 'kanly', color: '#f43f5e', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'History remembers [[Dr. Wellington Yueh]] as the black traitor whose Suk seal snapped; few dared ask what final desperate gift he tucked into his Duke’s jaw.', dmNotes: 'Breaking Suk conditioning to save his dead wife’s memory, Yueh dropped Arrakeen’s shields — yet armed [[Duke Leto Atreides]] with the poison gas molar aimed at [[Baron Vladimir Harkonnen]].' }
  },
  {
    id: 'ed-duncan-hayt-rebirth',
    type: 'dndEdge',
    source: 'dune-duncan',
    target: 'dune-hayt',
    sourceHandle: 'br',
    targetHandle: 'bl',
    data: {
      label: 'Original Flesh → Ghola Rebirth',
      color: '#2dd4bf',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes: 'Cells recovered after Book I’s testing-station stand returned years later wearing silver eyes.',
      waypoints: [{ id: 'wp-dun-hayt', x: 760, y: 810 }]
    }
  },

  // Fallen House Harkonnen & Secret Lineage
  {
    id: 'ed-baron-giedi',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-giedi',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: { label: 'Former Barony', labelPos: { x: 0, y: -54 }, color: '#dc2626', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Black smoke stacks and gladiatorial arenas fed House Harkonnen’s coffers until imperial conquest stripped their blackened industrial barony away.\n— Princess Irulan, Arrakis Awakening' }
  },
  {
    id: 'ed-baron-feyd',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-feyd',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: { label: 'Groomed Heir', labelPos: { x: 0, y: -54 }, color: '#dc2626', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Coldly groomed in obsidian slave-rings, [[Feyd-Rautha Harkonnen]] was sculpted to replace Rabban as false savior — until [[Emperor Paul Muad\'Dib|Paul]]’s crysknife ended the illusion.' }
  },
  {
    id: 'ed-baron-rabban',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-rabban',
    sourceHandle: 'bl',
    targetHandle: 't',
    data: { label: 'Squeezed Arrakis', color: '#dc2626', lineStyle: 'dashed', thickness: 2, direction: 'forward', publicNotes: 'Sent forth to bleed Arrakis dry of melange and mercy, [[Glossu "Beast" Rabban]] unknowingly played the cruel scapegoat in his uncle’s long game.' }
  },
  {
    id: 'ed-lineage-jessica',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-secret-lineage',
    sourceHandle: 'br',
    targetHandle: 't',
    data: {
      label: 'Hidden Siring',
      metaVerb: 'reveals',
      portalLinks: [
        {
          id: 'pl-ed-lineage-breed',
          targetSubMapId: 'sub-dune-grp-bg-breeding',
          label: '90-Gen Breeding Program'
        },
        {
          id: 'pl-ed-lineage-hk',
          targetSubMapId: 'sub-dune-grp-harkonnen-shadow',
          label: 'Shadow of Giedi Prime'
        }
      ],
      color: '#a855f7',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Buried inside Bene Gesserit genetic ledgers: [[Lady Jessica]] was sired by [[Baron Vladimir Harkonnen]], binding the golden blood of Atreides to the very monster they hated.'
    }
  },
  {
    id: 'ed-lineage-alia',
    type: 'dndEdge',
    source: 'dune-secret-lineage',
    target: 'dune-secret-alia-baron',
    sourceHandle: 'r',
    targetHandle: 'bl',
    data: {
      label: 'Grandfather’s Ego Awakes',
      metaVerb: 'corrupts',
      portalLinks: [
        {
          id: 'pl-ed-alia-storm',
          targetSubMapId: 'sub-dune-alia',
          label: 'II. Ancestral Storm'
        }
      ],
      color: '#ef4444',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Bloodline echoes allow the dead Baron to creep into [[Alia Atreides (Imperial Regent)|Alia]]’s unguarded mind.',
      waypoints: [{ id: 'wp-lin-alia', x: 2950, y: 1500 }]
    }
  },

  // Imperial Keep of Arrakeen Core Web (100% Compass-Rose Ports on Emperor Paul!)
  {
    id: 'ed-paul-arrakeen',
    type: 'dndEdge',
    source: 'dune-paul',
    target: 'dune-arrakeen',
    sourceHandle: 'cp-paul-citadel',
    targetHandle: 'r',
    data: { label: 'Reigns From Citadel', labelPos: { x: -24, y: 18 }, color: '#d97706', lineStyle: 'solid', thickness: 2.5, direction: 'forward', publicNotes: 'Inside a citadel vast enough to dwarf mountain peaks, [[Emperor Paul Muad\'Dib]] ruled a hundred suns while trapped behind palace stone.\n— Princess Irulan, Analysis: The Arrakeen Crisis' }
  },
  {
    id: 'ed-paul-jihad',
    type: 'dndEdge',
    source: 'dune-paul',
    target: 'dune-jihad',
    sourceHandle: 't',
    targetHandle: 'b',
    data: { label: 'Trapped by Own Myth', labelPos: { x: 28, y: 16 }, metaVerb: 'foresees', color: '#dc2626', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2.5, direction: 'bidirectional', publicNotes: 'To sixty billion pilgrims [[Emperor Paul Muad\'Dib]] was the living storm; to the Emperor himself, [[The Jihad ("Peace of the Prophet")|the Jihad]] was a wildfire outrunning every rein.\n— Princess Irulan, Manual of Muad’Dib' }
  },
  {
    id: 'ed-korba-jihad',
    type: 'dndEdge',
    source: 'dune-korba',
    target: 'dune-jihad',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: { label: 'Fanatic Missionary Machine', labelPos: { x: 0, y: -28 }, color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Former desert fighters became salaried clerks as [[Korba & The Qizarate]] spun conquest fervor into temples, relics, and interstellar tithes.', partyNotes: 'Veteran patrols whisper that Korba’s priests prize gold-trimmed liturgies above the ancient water-discipline of the dunes.' }
  },
  {
    id: 'ed-korba-alia',
    type: 'dndEdge',
    source: 'dune-korba',
    target: 'dune-alia',
    sourceHandle: 'b',
    targetHandle: 't',
    data: { label: 'Venerates & Plots Against', metaVerb: 'corrupts', color: '#f43f5e', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'In public liturgy Panegyrist Korba bows low before [[Alia Atreides (Imperial Regent)|St. Alia of the Knife]], trading upon her awe to command the Qizarate.' }
  },
  {
    id: 'ed-paul-alia',
    type: 'dndEdge',
    source: 'dune-paul',
    target: 'dune-alia',
    sourceHandle: 'cp-paul-alia',
    targetHandle: 'l',
    data: {
      label: 'Siblings · Named Imperial Regent',
      color: '#a855f7',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Born with ancestral memory before seeing daylight, [[Alia Atreides (Imperial Regent)|Alia]] stood beside [[Emperor Paul Muad\'Dib]] as sole confidante and appointed Imperial Regent.\n— Princess Irulan, The Arrakeen Regency'
    }
  },
  {
    id: 'ed-alia-battle',
    type: 'dndEdge',
    source: 'dune-battle',
    target: 'dune-paul',
    sourceHandle: 'bl',
    targetHandle: 'cp-paul-battle',
    data: {
      label: 'Crowned Emperor of Universe',
      color: '#d97706',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'forward',
      waypoints: [{ id: 'wp-bat-paul', x: 2295, y: 810 }],
      publicNotes: 'From the dust of [[Battle of Arrakeen (Ascension)|Arrakeen]] where Emperor Shaddam’s legions broke, Muad’Dib rose to demand both the Imperium and the Spacing Guild’s obedience.'
    }
  },
  {
    id: 'ed-shaddam-irulan-state',
    type: 'dndEdge',
    source: 'dune-irulan',
    target: 'dune-paul',
    sourceHandle: 'l',
    targetHandle: 'cp-paul-irulan',
    data: {
      label: 'Dynastic State Marriage (Unconsummated)',
      color: '#eab308',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'bidirectional',
      waypoints: [{ id: 'wp-iru-paul', x: 2150, y: 515 }],
      publicNotes: 'Bound before Landsraad heralds in cold parchment, [[Princess Irulan Corrino]] brought the Lion Throne’s legal seal yet never once entered the royal bed.\n— Princess Irulan, In My Father’s House'
    }
  },

  // CONNECTION LORE BOX #1 (PUBLIC): CHANI -> PAUL
  {
    id: 'ed-chani-paul',
    type: 'dndEdge',
    source: 'dune-chani',
    target: 'dune-paul',
    sourceHandle: 'tr',
    targetHandle: 'cp-paul-chani',
    data: {
      label: 'Beloved Consort vs. Messiah Myth',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'bidirectional',
      publicNotes:
        'She never sought the silk titles I wore; while I kept history’s cold pen, Chani held the living pulse of Muad’Dib.\n— Princess Irulan, Private Reflections on Muad’Dib',
      partyNotes:
        'Chani defied the Qizarate altars to the last — refusing to let desert devotion be fenced inside stone temples.',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -415,
          offsetY: 465,
          width: 390,
          height: 155,
          tetherParentAnchor: { side: 'bottom', offset: 0.4 },
          tetherBoxAnchor: { side: 'top', offset: 0.55 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      },
      waypoints: [{ id: 'wp-chani-paul', x: 1470, y: 845 }]
    }
  },

  // CONNECTION LORE BOX #2 (DM SECRET): IRULAN -> CHANI
  {
    id: 'ed-irulan-chani-poison',
    type: 'dndEdge',
    source: 'dune-irulan',
    target: 'dune-chani',
    sourceHandle: 'tl',
    targetHandle: 'l',
    data: {
      label: 'Secretly Laced Diet (Contraceptive)',
      preset: 'Betrayal / Trap',
      metaVerb: 'severs',
      portalLinks: [
        {
          id: 'pl-ed-irulan-plot',
          targetSubMapId: 'sub-dune-irulan',
          label: 'II. Secret Poison Plot'
        }
      ],
      color: '#e11d48',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes:
        'Irulan’s Sealed Confession: I slipped Sisterhood barren-herbs into Chani’s spice tea month after month, terrified an Atreides heir would erase House Corrino — until her desert diet overcame me.',
      waypoints: [
        { id: 'wp-icp-1', x: 2450, y: 48 },
        { id: 'wp-icp-2', x: 1105, y: 48 },
        { id: 'wp-icp-3', x: 1105, y: 1055 }
      ],
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: -395,
          offsetY: -215,
          width: 435,
          height: 155,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },

  // Hayt, Twins, Stone Burner & Blind Walk Climax Edges (ZERO card-crossing!)
  {
    id: 'ed-hayt-paul',
    type: 'dndEdge',
    source: 'dune-hayt',
    target: 'dune-paul',
    sourceHandle: 'r',
    targetHandle: 'cp-paul-hayt',
    data: {
      label: 'Trojan Ghola → Reborn Swordmaster',
      labelPos: { x: 0, y: -26 },
      color: '#2dd4bf',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Courtiers watched a silver-eyed Mentat-philosopher debate eternity at [[Emperor Paul Muad\'Dib]]’s side, wondering why the Emperor kept such a dangerous Tleilaxu gift close.'
    }
  },
  {
    id: 'ed-hayt-alia',
    type: 'dndEdge',
    source: 'dune-hayt',
    target: 'dune-alia',
    sourceHandle: 'tr',
    targetHandle: 'tl',
    data: {
      label: 'Anchors Regent’s Humanity',
      metaVerb: 'amplifies',
      color: '#a855f7',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'bidirectional',
      waypoints: [{ id: 'wp-hayt-alia', x: 1755, y: 495 }],
      publicNotes: 'Between Zensufi parables and regency weight, [[Hayt (Duncan Idaho Ghola)|Hayt]] offered [[Alia Atreides (Imperial Regent)|Alia]] the one steady mirror she dared trust.'
    }
  },
  {
    id: 'ed-otheym-stone-ambush',
    type: 'dndEdge',
    source: 'dune-otheym',
    target: 'dune-paul',
    sourceHandle: 't',
    targetHandle: 'cp-paul-otheym',
    data: {
      label: 'Warned of Treason at Ambush House',
      labelPos: { x: -45, y: 65 },
      color: '#d97706',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      waypoints: [
        { id: 'wp-oth-amb-1', x: 1945, y: 1215 },
        { id: 'wp-oth-amb-2', x: 1945, y: 945 }
      ],
      labelPorts: [
        {
          id: 'lp-stone-detonation',
          side: 'top',
          offset: 0.72,
          label: 'J-Ray Flash',
          shape: 'diamond',
          color: '#f97316',
          visibility: 'dm',
          showLabel: true
        }
      ],
      publicNotes: 'On the evening of reckoning, old Fedaykin [[Otheym & Blind Jihad Veterans|Otheym]] whispered to his Muad’Dib of traitors coiled within Arrakeen’s mud alleys.'
    }
  },
  {
    id: 'ed-stone-meta-blind',
    type: 'dndEdge',
    source: 'proxy-ed-otheym-stone-ambush',
    target: 'dune-stone-burner',
    sourceHandle: 'lp-stone-detonation',
    targetHandle: 'tl',
    data: {
      label: 'Blinded Muad’Dib’s Eyes',
      metaVerb: 'severs',
      color: '#f97316',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [{ id: 'wp-stone-blind', x: 2070, y: 915 }],
      dmNotes: 'Using [[Otheym & Blind Jihad Veterans|Otheym]]’s honest summon as bait, [[Scytale (Tleilaxu Face Dancer)|Scytale]] and [[Korba & The Qizarate]] detonated [[The Stone Burner]] to sear away [[Emperor Paul Muad\'Dib]]’s eyes.'
    }
  },
  {
    id: 'ed-stone-to-walk',
    type: 'dndEdge',
    source: 'dune-stone-burner',
    target: 'dune-blind-walk',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Fulfilled Blind Fremen Law',
      labelPos: { x: 0, y: -32 },
      color: '#d97706',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'When J-ray blindness stripped away flesh-sight, Fremen tradition left only one honorable road across the sands: [[The Blind Walk into the Erg]].'
    }
  },
  {
    id: 'ed-chani-births-twins',
    type: 'dndEdge',
    source: 'dune-chani',
    target: 'dune-twins',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Died Birthing Heirs',
      color: '#e11d48',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Accelerated pregnancy following years of [[Princess Irulan Corrino|Irulan]]’s contraband herbs cost [[Chani (Sayyadina)|Chani]] her life — leaving [[Leto II & Ghanima]] orphaned in their first hour.'
    }
  },
  {
    id: 'ed-twins-paul-eyes',
    type: 'dndEdge',
    source: 'dune-twins',
    target: 'dune-paul',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Leto II Lent Eyes for Crysknife Throw',
      metaVerb: 'foresees',
      color: '#38bdf8',
      lineStyle: 'dotted',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'When [[Scytale (Tleilaxu Face Dancer)|Scytale]] poised a blade over newborn throats, blind Muad’Dib borrowed infant [[Leto II & Ghanima|Leto II]]’s eyes across shared mind to drive one true crysknife home.'
    }
  },
  {
    id: 'ed-paul-walks-blind',
    type: 'dndEdge',
    source: 'dune-paul',
    target: 'dune-blind-walk',
    sourceHandle: 'cp-paul-blind',
    targetHandle: 'tl',
    data: {
      label: 'Walked Blind into the Erg',
      color: '#f59e0b',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      isHidden: true,
      waypoints: [{ id: 'wp-paul-walk', x: 2450, y: 880 }],
      dmNotes: 'Free at last of prescient tyranny after the birth of [[Leto II & Ghanima]], [[Emperor Paul Muad\'Dib]] walked unguarded into [[Shai-Hulud (Great Makers)|the desert]] as an ordinary blind man.'
    }
  },
  {
    id: 'ed-irulan-renounces-twins',
    type: 'dndEdge',
    source: 'dune-irulan',
    target: 'dune-twins',
    sourceHandle: 'bl',
    targetHandle: 'tr',
    data: {
      label: 'Renounced Plot; Swore Guardianship',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-iru-tw1', x: 2115, y: 575 },
        { id: 'wp-iru-tw2', x: 2070, y: 915 }
      ],
      dmNotes: 'In the grief of Arrakeen’s finale, [[Princess Irulan Corrino]] tore off Wallach IX’s allegiance and swore her remaining breath to guard [[Leto II & Ghanima]].'
    }
  },

  // Fremen Sietch & Ecology Internal
  {
    id: 'ed-stilgar-sietch',
    type: 'dndEdge',
    source: 'dune-stilgar',
    target: 'dune-sietch-tabr',
    sourceHandle: 'b',
    targetHandle: 't',
    data: { label: 'Naib of', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Among cavern shadows and sealed moisture-locks of [[Sietch Tabr]], [[Stilgar (Naib)|Stilgar]] held the Naib’s ancient mantle before empire reshaped desert law.' }
  },
  {
    id: 'ed-stilgar-fedaykin',
    type: 'dndEdge',
    source: 'dune-stilgar',
    target: 'dune-fedaykin',
    sourceHandle: 'tr',
    targetHandle: 'tl',
    data: {
      label: 'Fremen Warlord',
      metaVerb: 'water-bonds',
      color: '#d97706',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      waypoints: [{ id: 'wp-sti-fed', x: 2060, y: 1620 }],
      labelPorts: [
        {
          id: 'target',
          side: 'top',
          offset: 0.5,
          shape: 'diamond',
          color: '#38bdf8',
          size: 'sm',
          visibility: 'public'
        }
      ],
      publicNotes: 'From cavern raiders of [[Sietch Tabr]] into death commandos feared across a thousand worlds, [[Stilgar (Naib)|Stilgar]] led the [[Fedaykin Death Commandos|Fedaykin]] behind the green hawk.\n— Princess Irulan, Chronicles of the Desert',
      rumorsNotes: 'Outer-world garrisons swear Fedaykin strike silently from dry dust storms and leave only a single water-ring etched into brass.'
    }
  },
  {
    id: 'ed-missionaria-meta-fedaykin',
    type: 'dndEdge',
    source: 'dune-missionaria',
    target: 'proxy-ed-stilgar-fedaykin',
    sourceHandle: 'l',
    targetHandle: 'target',
    data: {
      label: 'Pre-Seeded Lisan al-Gaib Myth',
      metaVerb: 'conditions',
      color: '#38bdf8',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Centuries of planted [[Missionaria Protectiva]] prophecy primed [[Stilgar (Naib)|Stilgar]] and his [[Fedaykin Death Commandos|Fedaykin]] to hail an offworlder as Lisan al-Gaib.',
      waypoints: [
        { id: 'wp-mis-fed-1', x: 3040, y: 575 },
        { id: 'wp-mis-fed-2', x: 3040, y: 1475 }
      ]
    }
  },
  {
    id: 'ed-spice-worm',
    type: 'dndEdge',
    source: 'dune-shai-hulud',
    target: 'dune-spice',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: { label: 'Generates Pre-Spice Mass', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Within the deep subterranean furnace of [[Shai-Hulud (Great Makers)|Shai-Hulud]], sandtrout water-locks brew the violet pre-spice blows that dictate all galactic power.' }
  },
  {
    id: 'ed-kynes-water',
    type: 'dndEdge',
    source: 'dune-kynes',
    target: 'dune-water-life',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: { label: 'Seeded Green Arrakis', labelPos: { x: 0, y: -28 }, metaVerb: 'water-bonds', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Imperial planetologist [[Dr. Liet-Kynes]] measured Arrakis across three centuries — trading short-term harvest for slow greening buried inside Fremen windtraps.' }
  },
  {
    id: 'ed-kynes-chani',
    type: 'dndEdge',
    source: 'dune-kynes',
    target: 'dune-chani',
    sourceHandle: 'l',
    targetHandle: 'bl',
    data: {
      label: 'Father to',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      waypoints: [
        { id: 'wp-kc-1', x: 1190, y: 2180 },
        { id: 'wp-kc-2', x: 995, y: 1585 }
      ],
      publicNotes: 'The daughter of [[Dr. Liet-Kynes]] carried her father’s desert realism into the heart of Muad’Dib’s sietch court.\n— Princess Irulan, Arrakis Awakening'
    }
  },
  {
    id: 'ed-scytale-lichna',
    type: 'dndEdge',
    source: 'dune-scytale',
    target: 'dune-lichna',
    sourceHandle: 'bl',
    targetHandle: 'r',
    data: {
      label: 'Murdered & Stole Face',
      labelPos: { x: -24, y: -24 },
      metaVerb: 'cloaks',
      color: '#dc2626',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      waypoints: [{ id: 'wp-scytale-lichna', x: 3060, y: 1845 }],
      dmNotes: 'In an obscure clay corridor, Face Dancer [[Scytale (Tleilaxu Face Dancer)|Scytale]] slew [[Lichna (Otheym\'s Daughter)|Lichna]] and poured his own flesh into her voice to disarm Fremen guards.'
    }
  },

  // Sisterhood, Conspiracy & Guild/Tleilax Cross-Links
  {
    id: 'ed-mohiam-kwisatz',
    type: 'dndEdge',
    source: 'dune-mohiam',
    target: 'dune-kwisatz',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: { label: 'Proctor of Breeding Line', color: '#7c3aed', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Truthsayer [[Rev. Mother Gaius Helen Mohiam|Mohiam]] guarded ninety generations of chromosome ledgers for the Sisterhood — horrified when Atreides pride unleashed its prize early.\n— Princess Irulan, Manual of Muad’Dib' }
  },
  {
    id: 'ed-mohiam-gom',
    type: 'dndEdge',
    source: 'dune-mohiam',
    target: 'dune-gom-jabbar',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: { label: 'Tested Muad’Dib With', color: '#a855f7', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'With poison needle hovering beside his throat, [[Rev. Mother Gaius Helen Mohiam|Mohiam]] administered the Agony test that revealed [[Emperor Paul Muad\'Dib|Paul]]’s terrifying endurance.' }
  },
  {
    id: 'ed-missionaria-jihad',
    type: 'dndEdge',
    source: 'dune-missionaria',
    target: 'dune-jihad',
    sourceHandle: 'tl',
    targetHandle: 'tr',
    data: {
      label: 'Planted Lisan al-Gaib Myth',
      metaVerb: 'conditions',
      color: '#38bdf8',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      waypoints: [{ id: 'wp-mis-jih', x: 2450, y: 205 }],
      publicNotes: 'Long before House Atreides landed on Arrakis, [[Missionaria Protectiva]] cantors wove prophecies of an offworld Voice from the Outer World into tribal memory.'
    }
  },
  {
    id: 'ed-mohiam-irulan',
    type: 'dndEdge',
    source: 'dune-mohiam',
    target: 'dune-irulan',
    sourceHandle: 'l',
    targetHandle: 'tr',
    data: { label: 'Bene Gesserit Proctor', color: '#7c3aed', lineStyle: 'dashed', thickness: 2, direction: 'forward', publicNotes: 'Before the Lion Throne fell, Reverend Mother Mohiam shaped [[Princess Irulan Corrino]] in the Mother School’s severest histories and statecraft.', dmNotes: 'In sealed dispatches Mohiam ordered [[Princess Irulan Corrino|Irulan]] to drug Chani’s womb — a command Irulan later wept over and abandoned.' }
  },
  {
    id: 'ed-edric-cloak',
    type: 'dndEdge',
    source: 'dune-edric',
    target: 'dune-secret-edric-cloak',
    sourceHandle: 'tl',
    targetHandle: 'bl',
    data: {
      label: 'Projects Blind-Spot Static',
      labelPos: { x: 24, y: 18 },
      metaVerb: 'cloaks',
      color: '#38bdf8',
      lineStyle: 'dotted',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-edr-clk-1', x: 3300, y: 2060 },
        { id: 'wp-edr-clk-2', x: 3300, y: 1620 }
      ],
      dmNotes: 'Floating in orange spice vapor, [[Guild Navigator Edric]] bends causal time into static haze so Muad’Dib’s oracle cannot spy upon Wallach IX conspirators.'
    }
  },
  {
    id: 'ed-bijaz-hayt',
    type: 'dndEdge',
    source: 'dune-bijaz',
    target: 'dune-hayt',
    sourceHandle: 'b',
    targetHandle: 'bl',
    data: {
      label: 'Humming Kill Trigger (Failed)',
      metaVerb: 'conditions',
      portalLinks: [
        {
          id: 'pl-ed-hayt-trigger',
          targetSubMapId: 'sub-dune-hayt',
          label: 'II. Tleilaxu Trigger'
        }
      ],
      color: '#dc2626',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Designed to force Hayt to kill Paul — instead snapped Duncan Idaho’s true memory awake!',
      waypoints: [
        { id: 'wp-bijaz-1', x: 4115, y: 2735 },
        { id: 'wp-bijaz-2', x: 1010, y: 2735 },
        { id: 'wp-bijaz-3', x: 1010, y: 840 }
      ]
    }
  },
  {
    id: 'ed-tleilax-hayt-gift',
    type: 'dndEdge',
    source: 'dune-tleilaxu',
    target: 'dune-hayt',
    sourceHandle: 't',
    targetHandle: 'l',
    data: {
      label: 'Sent Ghola "Gift" to Court',
      color: '#2dd4bf',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      waypoints: [
        { id: 'wp-tlx-h1', x: 3805, y: 1645 },
        { id: 'wp-tlx-h2', x: 3040, y: 1475 },
        { id: 'wp-tlx-h3', x: 1045, y: 1475 },
        { id: 'wp-tlx-h4', x: 1045, y: 765 }
      ],
      publicNotes: 'Born inside forbidden Axolotl vats from recovered battlefield cells, [[Hayt (Duncan Idaho Ghola)|Hayt]] arrived wrapped in Zensufi courtesy and diplomatic Guild seals.'
    }
  },
  {
    id: 'ed-guild-choam',
    type: 'dndEdge',
    source: 'dune-guild',
    target: 'dune-choam',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: { label: 'Logistics Monopoly', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'bidirectional', publicNotes: 'Even Great Houses count cargo in [[The Spacing Guild]] tonnage rates while [[CHOAM Directorate|CHOAM]] seals bind imperial commerce onto one foldspace spine.' }
  },
  {
    id: 'ed-spice-guild-flow',
    type: 'dndEdge',
    source: 'dune-spice',
    target: 'dune-guild',
    sourceHandle: 'cp-spi-guild',
    targetHandle: 'l',
    data: {
      label: 'Lifeblood of Foldspace',
      color: '#eab308',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'forward',
      waypoints: [
        { id: 'wp-spi-gld-1', x: 2240, y: 1850 },
        { id: 'wp-spi-gld-2', x: 2720, y: 1860 }
      ],
      publicNotes: 'Without concentrated [[Spice Melange]] to widen prescient navigation, every Guild Heighliner hangs blind and useless in deep interstellar dark.\n— Princess Irulan, Economic Registers'
    }
  },

  // Corrino Exile Flank
  {
    id: 'ed-shaddam-salusa',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-salusa',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: { label: 'Confined in Exile on', labelPos: { x: 0, y: -26 }, color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Behind gilt banisters upon [[Salusa Secundus]], eighty-first Padishah Emperor [[Emperor Shaddam IV (Exiled)|Shaddam IV]] watched his grandchildren inherit the ruins of his throne.' }
  },
  {
    id: 'ed-shaddam-sardaukar',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-sardaukar',
    sourceHandle: 'b',
    targetHandle: 't',
    data: { label: 'Reduced Honor Guard', color: '#64748b', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Broken once at [[Battle of Arrakeen (Ascension)|Arrakeen]], the remnant [[Imperial Sardaukar Legions|Sardaukar]] were curtailed to ceremonial palace guard beside their fallen sovereign.' }
  },
  {
    id: 'ed-shaddam-irulan-father',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-irulan',
    sourceHandle: 'l',
    targetHandle: 't',
    data: {
      label: 'Sovereign Daughter',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      waypoints: [
        { id: 'wp-shi-1', x: -25, y: 1897 },
        { id: 'wp-shi-2', x: -25, y: -215 },
        { id: 'wp-shi-3', x: 2710, y: -215 }
      ],
      publicNotes: 'Though [[Emperor Shaddam IV (Exiled)|Shaddam IV]] mourned his lost crown, his eldest daughter [[Princess Irulan Corrino]] stepped forward to become both his peace-hostage and family chronicler.'
    }
  }
]

// ============================================================================
// 7-CHAPTER CAMPAIGN TIMELINE ("TIME MACHINE") — ARRIVAL TO THE BLIND WALK
// ============================================================================
function cloneNodes(nodes: DndNode[]): DndNode[] {
  return nodes.map((n) => ({
    ...n,
    position: { ...n.position },
    data: {
      ...n.data,
      dndFields: n.data.dndFields ? { ...n.data.dndFields } : undefined,
      statusIcons: n.data.statusIcons ? [...n.data.statusIcons] : undefined
    }
  }))
}

function cloneEdges(edges: DndEdge[]): DndEdge[] {
  return edges.map((e) => ({
    ...e,
    data: e.data
      ? {
          ...e.data,
          waypoints: e.data.waypoints ? e.data.waypoints.map((w) => ({ ...w })) : undefined
        }
      : undefined
  }))
}

function buildDuneSnapshot(
  id: string,
  sessionNumber: number,
  title: string,
  summary: string,
  createdAt: string,
  keepNodeIds: Set<string>,
  nodeOverrides: Record<string, Partial<DndNode['data']>>,
  playerVisible = true
): CampaignSnapshot {
  const snapNodes = cloneNodes(DUNE_NODES)
    .filter((n) => keepNodeIds.has(n.id))
    .map((n) => {
      const patch = nodeOverrides[n.id]
      if (!patch) return n
      return {
        ...n,
        data: {
          ...n.data,
          ...patch,
          dndFields: patch.dndFields
            ? { ...(n.data.dndFields || {}), ...patch.dndFields }
            : n.data.dndFields
        }
      }
    })

  const validIds = new Set(snapNodes.map((n) => n.id))
  const snapEdges: DndEdge[] = []
  let added = true
  while (added) {
    added = false
    for (const edge of DUNE_EDGES) {
      if (sessionNumber <= 2 && edge.id === 'ed-chani-paul') continue
      if (sessionNumber <= 4 && edge.id === 'ed-irulan-chani-poison') continue
      if (validIds.has(`proxy-${edge.id}`)) continue
      if (validIds.has(edge.source) && validIds.has(edge.target)) {
        snapEdges.push(cloneEdges([edge])[0])
        validIds.add(`proxy-${edge.id}`)
        added = true
      }
    }
  }

  const snapSubMaps: Record<string, SubMapDocument> = {}
  const messiahOnlyIds = new Set([
    'sub-dune-hayt',
    'sub-dune-hayt-court',
    'sub-dune-hayt-awakened',
    'sub-dune-scytale',
    'sub-dune-grp-conspiracy',
    'sub-dune-paul-golden-trap',
    'sub-dune-paul-preacher',
    'sub-dune-blind-walk',
    'sub-dune-irulan',
    'sub-dune-irulan-chronicle',
    'sub-dune-alia',
    'sub-dune-alia-temple'
  ])
  for (const [smId, smDoc] of Object.entries(DUNE_SUB_MAPS)) {
    if (sessionNumber <= 4 && messiahOnlyIds.has(smId)) continue
    if (
      sessionNumber === 5 &&
      (smId === 'sub-dune-hayt' ||
        smId === 'sub-dune-scytale' ||
        smId === 'sub-dune-grp-conspiracy' ||
        smId === 'sub-dune-blind-walk')
    ) {
      continue
    }
    if (sessionNumber === 6 && smId === 'sub-dune-blind-walk') continue
    if (smId === 'sub-dune-paul' && sessionNumber <= 3) {
      const earlyNodes = smDoc.nodes.slice(0, Math.min(smDoc.nodes.length, 6 + sessionNumber))
      const earlyIds = new Set(earlyNodes.map((n) => n.id))
      snapSubMaps[smId] = {
        ...smDoc,
        title: `II. Muad'Dib — Early Command (Ch. ${sessionNumber})`,
        nodes: earlyNodes.map((n) =>
          n.id === 'sp-paul-core'
            ? {
                ...n,
                data: {
                  ...n.data,
                  label: sessionNumber <= 2 ? 'Paul Atreides (Exiled)' : "Muad'Dib of the Fremen"
                }
              }
            : n
        ),
        edges: smDoc.edges.filter((e) => earlyIds.has(e.source) && earlyIds.has(e.target))
      }
      continue
    }
    if (smId === 'sub-dune-hayt' && sessionNumber === 6) {
      snapSubMaps[smId] = {
        ...smDoc,
        title: "II. Tleilaxu Conditioning — Arrakeen Arrival",
        nodes: smDoc.nodes.map((n) =>
          n.id === 'shy-core'
            ? {
                ...n,
                data: {
                  ...n.data,
                  label: 'Hayt (Newly Arrived Ghola)',
                  statusIcons: ['Book', 'AlertTriangle']
                }
              }
            : n
        )
      }
      continue
    }
    snapSubMaps[smId] = smDoc
  }

  return {
    id,
    title,
    sessionNumber,
    summary,
    createdAt,
    playerVisible,
    nodes: snapNodes,
    edges: snapEdges,
    subMaps: snapSubMaps
  }
}

const ALL_DUNE_NODE_IDS = new Set(DUNE_NODES.map((n) => n.id))

const C1_ARRIVAL_EXCLUDE = new Set([
  'grp-conspiracy',
  'dune-jihad',
  'dune-korba',
  'dune-hayt',
  'dune-alia',
  'dune-battle',
  'dune-stone-burner',
  'dune-twins',
  'dune-blind-walk',
  'dune-otheym',
  'dune-fedaykin',
  'dune-water-life',
  'dune-lichna',
  'dune-scytale',
  'dune-secret-irulan-poison',
  'dune-secret-edric-cloak',
  'dune-secret-alia-baron',
  'dune-edric',
  'dune-bijaz',
  'dune-secret-lineage'
])

const C2_BETRAYAL_EXCLUDE = new Set([
  'grp-conspiracy',
  'dune-jihad',
  'dune-korba',
  'dune-hayt',
  'dune-alia',
  'dune-battle',
  'dune-stone-burner',
  'dune-twins',
  'dune-blind-walk',
  'dune-otheym',
  'dune-fedaykin',
  'dune-water-life',
  'dune-lichna',
  'dune-scytale',
  'dune-secret-irulan-poison',
  'dune-secret-edric-cloak',
  'dune-secret-alia-baron',
  'dune-edric',
  'dune-bijaz'
])

const C3_EXILE_EXCLUDE = new Set([
  'grp-conspiracy',
  'dune-jihad',
  'dune-korba',
  'dune-hayt',
  'dune-battle',
  'dune-stone-burner',
  'dune-twins',
  'dune-blind-walk',
  'dune-otheym',
  'dune-lichna',
  'dune-scytale',
  'dune-secret-irulan-poison',
  'dune-secret-edric-cloak',
  'dune-secret-alia-baron',
  'dune-edric',
  'dune-bijaz'
])

const C4_ASCENSION_EXCLUDE = new Set([
  'grp-conspiracy',
  'dune-jihad',
  'dune-korba',
  'dune-hayt',
  'dune-stone-burner',
  'dune-twins',
  'dune-blind-walk',
  'dune-otheym',
  'dune-lichna',
  'dune-scytale',
  'dune-secret-irulan-poison',
  'dune-secret-edric-cloak',
  'dune-secret-alia-baron',
  'dune-edric',
  'dune-bijaz'
])

const C5_JIHAD_EXCLUDE = new Set([
  'grp-conspiracy',
  'dune-hayt',
  'dune-stone-burner',
  'dune-twins',
  'dune-blind-walk',
  'dune-lichna',
  'dune-scytale',
  'dune-secret-irulan-poison',
  'dune-secret-edric-cloak',
  'dune-edric',
  'dune-bijaz'
])

const C6_CONSPIRACY_EXCLUDE = new Set([
  'dune-stone-burner',
  'dune-twins',
  'dune-blind-walk'
])

export const DUNE_SNAPSHOTS: CampaignSnapshot[] = [
  buildDuneSnapshot(
    'snap-dune-1',
    1,
    'Ch. I — Arrival on Arrakis',
    'House Atreides descends upon Arrakeen under my father’s poisoned decree. Leto, Duncan, Thufir, and Dr. Yueh live — yet Harkonnen knives already wait beneath the plaster.\n— Princess Irulan, In My Father’s House',
    '2026-01-10T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !C1_ARRIVAL_EXCLUDE.has(id))),
    {
      'dune-leto': { statusIcons: ['Crown', 'Shield'], dndFields: { disposition: 'Allied', classOrRole: 'Ruling Duke' } },
      'dune-duncan': { statusIcons: ['Sword', 'Shield'], dndFields: { disposition: 'Allied', classOrRole: 'Swordmaster' } },
      'dune-yueh': { statusIcons: ['Heart'], dndFields: { disposition: 'Friendly', classOrRole: 'House Physician' } },
      'dune-thufir': { statusIcons: ['Book', 'Shield'], dndFields: { disposition: 'Allied', classOrRole: 'Master of Assassins' } },
      'dune-kynes': { statusIcons: ['TreePine', 'Compass'], dndFields: { disposition: 'Neutral', classOrRole: 'Judge of the Change' } },
      'dune-baron': { statusIcons: ['Coins', 'Skull'], dndFields: { disposition: 'Hostile', classOrRole: 'Siridar-Baron' } },
      'dune-feyd': { statusIcons: ['Sword'], dndFields: { disposition: 'Hostile', classOrRole: 'Na-Baron Heir' } },
      'dune-rabban': { statusIcons: ['Flame'], dndFields: { disposition: 'Hostile', classOrRole: 'Governor of Arrakis' } },
      'dune-shaddam': { label: 'Padishah Emperor Shaddam IV', statusIcons: ['Crown', 'Sword'], dndFields: { disposition: 'Neutral', classOrRole: 'Padishah Emperor' } },
      'dune-paul': { label: 'Paul Atreides', statusIcons: ['Crown', 'Sparkles'], dndFields: { classOrRole: 'Atreides Heir' } }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-2',
    2,
    'Ch. II — The Harkonnen Betrayal',
    'Arrakeen’s house shields fall in darkness. Duke Leto’s poison tooth miscarries, Duncan Idaho falls holding the testing-station door, and Paul vanishes with Jessica into the Coriolis storm.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
    '2026-01-24T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !C2_BETRAYAL_EXCLUDE.has(id))),
    {
      'dune-baron': { statusIcons: ['Coins', 'Skull'], dndFields: { disposition: 'Hostile', classOrRole: 'Victorious Baron' } },
      'dune-feyd': { statusIcons: ['Sword'], dndFields: { disposition: 'Hostile' } },
      'dune-rabban': { statusIcons: ['Flame'], dndFields: { disposition: 'Hostile', classOrRole: 'Plundering Governor' } },
      'dune-shaddam': { label: 'Padishah Emperor Shaddam IV', statusIcons: ['Crown'], dndFields: { classOrRole: 'Complicit Sovereign' } },
      'dune-paul': { label: 'Paul Atreides (Exiled)', statusIcons: ['Eye', 'Footprints'], dndFields: { classOrRole: 'Desert Fugitive' } }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-3',
    3,
    'Ch. III — Sietch Tabr & Muad’Dib',
    'Stilgar shelters fugitive mother and son inside Sietch Tabr. Jessica drinks the Water of Life, pre-born Alia awakens in the womb, and Fedaykin storm-raids shatter Harkonnen spice harvests.\n— Princess Irulan, Chronicles of the Desert',
    '2026-02-07T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !C3_EXILE_EXCLUDE.has(id))),
    {
      'dune-baron': { statusIcons: ['Coins'], dndFields: { disposition: 'Hostile', classOrRole: 'Scheme-Weaver' } },
      'dune-feyd': { statusIcons: ['Sword'], dndFields: { disposition: 'Hostile' } },
      'dune-shaddam': { label: 'Padishah Emperor Shaddam IV', statusIcons: ['Crown', 'AlertTriangle'] },
      'dune-alia': { label: 'Alia Atreides (Pre-Born Child)', statusIcons: ['Sparkles', 'Eye'], dndFields: { classOrRole: 'Awakened Child' } },
      'dune-paul': { label: "Muad'Dib of the Fremen", statusIcons: ['Eye', 'Compass'], dndFields: { classOrRole: 'Desert Prophet' } }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-4',
    4,
    'Ch. IV — Battle of Arrakeen & Ascension',
    'Atreides Family Atomics tear open the Shield Wall. Baron Harkonnen and Feyd-Rautha fall; my father Shaddam IV yields his Lion Throne to exile, and my state marriage begins a cold vigil.\n— Princess Irulan, In My Father’s House',
    '2026-02-21T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !C4_ASCENSION_EXCLUDE.has(id))),
    {
      'dune-paul': { label: "Emperor Paul Muad'Dib", statusIcons: ['Crown', 'Sword'], dndFields: { classOrRole: 'Newly Crowned Emperor' } },
      'dune-alia': { label: 'Alia of the Knife', statusIcons: ['Sparkles'], dndFields: { classOrRole: 'Baron-Slayer' } }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-5',
    5,
    'Ch. V — The Jihad ("Peace of the Prophet")',
    'Twelve bitter years sweep the Known Universe. Sixty-one billion perish, Qizarate temples rise across Arrakeen, Chani resists the priestly cult, and blind Fremen veterans limp home disillusioned.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
    '2026-03-07T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !C5_JIHAD_EXCLUDE.has(id))),
    {
      'dune-irulan': { statusIcons: ['Crown', 'Book'], dndFields: { disposition: 'Neutral', classOrRole: 'Chronicler Consort' } }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-6',
    6,
    'Ch. VI — The Tleilaxu Gift & Palace Unrest',
    'A Tleilaxu ghola wearing dead Duncan Idaho’s face enters the Grand Citadel as veteran unrest and Qizarate intrigue darken the Golden Lion court.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
    '2026-03-21T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !C6_CONSPIRACY_EXCLUDE.has(id))),
    {
      'dune-hayt': { statusIcons: ['Book', 'AlertTriangle'], dndFields: { disposition: 'Suspicious', classOrRole: 'Conditioned Tleilaxu Gift' } },
      'dune-paul': { statusIcons: ['Crown', 'Eye', 'AlertTriangle'], dndFields: { classOrRole: 'Trapped Sovereign' } }
    },
    true
  ),
  buildDuneSnapshot(
    'snap-dune-7',
    7,
    'Ch. VII — Stone Burner & The Blind Walk (Live)',
    'The Stone Burner blinds Muad’Dib; Chani dies birthing Leto II and Ghanima; Paul slays Scytale through his infant son’s eyes and walks blind into the open desert as Irulan vows to guard his heirs.\n— Princess Irulan, The Humanity of Muad’Dib',
    '2026-04-04T19:00:00.000Z',
    ALL_DUNE_NODE_IDS,
    {},
    false
  )
]

export interface ShowcaseCampaignBundle {
  id: 'hobbit' | 'dune' | 'lotr'
  campaignTitle: string
  canvasTheme: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
  customMetaVerbs?: CustomMetaLinkVerb[]
  spoilerWatchlist?: string[]
  cameraBookmarks: CameraBookmark[]
  snapshots: CampaignSnapshot[]
}

export const DUNE_SHOWCASE_BUNDLE: ShowcaseCampaignBundle = {
  id: 'dune',
  campaignTitle: DUNE_CAMPAIGN_TITLE,
  canvasTheme: DUNE_CANVAS_THEME,
  nodes: DUNE_NODES,
  edges: DUNE_EDGES,
  subMaps: DUNE_SUB_MAPS,
  connectionPresets: DUNE_CONNECTION_PRESETS,
  customEntityTypes: DUNE_CUSTOM_ENTITY_TYPES,
  customMetaVerbs: DUNE_CUSTOM_META_VERBS,
  spoilerWatchlist: DUNE_SPOILER_WATCHLIST,
  cameraBookmarks: DUNE_CAMERA_BOOKMARKS,
  snapshots: DUNE_SNAPSHOTS
}
