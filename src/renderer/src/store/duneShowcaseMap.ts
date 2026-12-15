import {
  CameraBookmark,
  CampaignSnapshot,
  CanvasTheme,
  ConnectionPreset,
  CustomEntityType,
  DndEdge,
  DndNode,
  SubMapDocument
} from '../types'
import {
  ARRAKEEN_BANNER_ART,
  ATREIDES_HAWK_BADGE_ART,
  BARON_TOKEN_ART,
  EMPEROR_TOKEN_ART,
  FREMEN_DESERT_BANNER_ART,
  GOLDEN_LION_BANNER_ART,
  JESSICA_TOKEN_ART,
  PAUL_TOKEN_ART,
  SHAI_HULUD_BANNER_ART,
  STILGAR_TOKEN_ART
} from './duneArt'
import { DUNE_SUB_MAPS } from './duneSubMaps'

export const DUNE_CAMPAIGN_TITLE = 'Dune: Imperium of Arrakis'

export const DUNE_CANVAS_THEME: CanvasTheme = 'parchment'

/**
 * Custom Entity Categories tailored to Frank Herbert's Dune (1965):
 * Showcases custom colors, icons, border styles, and structured TTRPG archetypes.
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
 * 5 Territory Camera Bookmarks (Alt+1..Alt+5) framing the full Arrakis Constellation.
 */
export const DUNE_CAMERA_BOOKMARKS: CameraBookmark[] = [
  {
    id: 'bm-dune-arrakeen',
    label: 'Arrakeen & Spice Hub',
    centerX: 2300,
    centerY: 1170,
    zoom: 0.78,
    playerVisible: true
  },
  {
    id: 'bm-dune-atreides',
    label: 'House Atreides',
    centerX: 1140,
    centerY: 445,
    zoom: 0.64,
    playerVisible: true
  },
  {
    id: 'bm-dune-harkonnen',
    label: 'House Harkonnen',
    centerX: 3220,
    centerY: 445,
    zoom: 0.72,
    playerVisible: true
  },
  {
    id: 'bm-dune-fremen',
    label: 'Fremen & Deep Desert',
    centerX: 1280,
    centerY: 1850,
    zoom: 0.56,
    playerVisible: true
  },
  {
    id: 'bm-dune-imperium',
    label: 'Imperium & Sisterhood',
    centerX: 3760,
    centerY: 1320,
    zoom: 0.54,
    playerVisible: true
  }
]

export const DUNE_NODES: DndNode[] = [
  // ============================================================================
  // 5 CONNECTABLE TERRITORY GROUP REGIONS (ALL 4 SHAPES, 3 BORDERS, BADGE & BANNER ART)
  // ============================================================================
  {
    id: 'grp-atreides',
    type: 'groupRegion',
    position: { x: 620, y: 40 },
    data: {
      label: 'House Atreides',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1280,
      groupHeight: 790,
      hasBackground: true,
      groupColor: 'emerald',
      groupOpacity: 0.14,
      groupBorderStyle: 'solid',
      groupShape: 'beveled',
      groupIcon: 'Shield',
      groupHeaderAlign: 'left',
      portrait: ATREIDES_HAWK_BADGE_ART,
      groupPortraitMode: 'badge',
      groupSubtitle: 'Caladan → Arrakeen · Landsraad Great House',
      statusIcons: ['Shield', 'Flag'],
      publicNotes:
        'Noble Great House ordered by [[Padishah Emperor Shaddam IV]] to assume stewardship of [[Arrakeen & The Shield Wall]]—shattered in the Harkonnen coup, reborn in the desert.',
      dndFields: {
        disposition: 'Allied',
        influence: 'Great House (Reborn)',
        headquarters: 'Arrakeen Residency'
      },
      customPorts: [
        {
          id: 'cp-atr-kanly',
          side: 'right',
          offset: 0.32,
          label: 'Kanly',
          shape: 'diamond',
          color: '#dc2626',
          size: 'lg',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-atr-fief',
          side: 'bottom',
          offset: 0.82,
          label: 'Fief Charter',
          shape: 'circle',
          color: '#10b981',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'grp-harkonnen',
    type: 'groupRegion',
    position: { x: 2660, y: 40 },
    data: {
      label: 'House Harkonnen',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1120,
      groupHeight: 790,
      hasBackground: true,
      groupColor: 'rose',
      groupCustomColor: '#991b1b',
      groupOpacity: 0.15,
      groupBorderStyle: 'double',
      groupShape: 'sharp',
      groupIcon: 'Skull',
      groupHeaderAlign: 'center',
      groupSubtitle: 'Giedi Prime · Brutal Industrialist Rivals',
      statusIcons: ['Skull', 'Coins'],
      publicNotes:
        'Ruthless Siridar-Baron dynasty holding an ancient vendetta of Kanly against House Atreides and eighty years of spice wealth.',
      dndFields: {
        disposition: 'Hostile',
        influence: 'Great House (Siridar-Baron)',
        headquarters: 'Barony, Giedi Prime'
      },
      customPorts: [
        {
          id: 'cp-hk-kanly',
          side: 'left',
          offset: 0.32,
          label: 'Vendetta',
          shape: 'diamond',
          color: '#dc2626',
          size: 'lg',
          visibility: 'public',
          showLabel: false
        },
        {
          id: 'cp-hk-coup',
          side: 'bottom',
          offset: 0.2,
          label: 'Night Coup',
          shape: 'square',
          color: '#ef4444',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'grp-bene-gesserit',
    type: 'groupRegion',
    position: { x: 3920, y: 40 },
    data: {
      label: 'Bene Gesserit Sisterhood',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 820,
      groupHeight: 790,
      hasBackground: true,
      groupColor: 'purple',
      groupOpacity: 0.14,
      groupBorderStyle: 'dashed',
      groupShape: 'arch',
      groupIcon: 'Eye',
      groupHeaderAlign: 'center',
      groupSubtitle: 'Wallach IX · Breeding & Prophecy Order',
      statusIcons: ['Eye', 'Book'],
      publicNotes:
        'Ancient matriarchal order shaping Great House politics, Truthsayers, and religious myths across ten millennia.',
      dmNotes:
        'Secretly engineering the [[Kwisatz Haderach Program]] through 90 generations of controlled noble bloodlines.'
    }
  },
  {
    id: 'grp-fremen',
    type: 'groupRegion',
    position: { x: 520, y: 1500 },
    data: {
      label: 'Fremen & Deep Desert',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1840,
      groupHeight: 740,
      hasBackground: true,
      groupColor: 'amber',
      groupOpacity: 0.14,
      groupBorderStyle: 'dashed',
      groupShape: 'rounded',
      groupIcon: 'Tent',
      groupHeaderAlign: 'left',
      portrait: FREMEN_DESERT_BANNER_ART,
      groupPortraitMode: 'banner',
      groupSubtitle: 'Ichwan Bedwine · Sietch Tabr & The Open Erg',
      statusIcons: ['Sun', 'Droplet'],
      publicNotes:
        'Fierce desert people underestimated by the Imperium—masters of stillsuit discipline, sandworm riding, and silent desert warfare.',
      dndFields: {
        disposition: 'Allied',
        influence: 'Hidden Desert Nation',
        headquarters: 'Sietch Tabr'
      }
    }
  },
  {
    id: 'grp-imperium',
    type: 'groupRegion',
    position: { x: 2840, y: 1080 },
    data: {
      label: 'Imperial Court & Great Powers',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1820,
      groupHeight: 1160,
      hasBackground: true,
      groupColor: 'gold',
      groupOpacity: 0.13,
      groupBorderStyle: 'double',
      groupShape: 'arch',
      groupIcon: 'Crown',
      groupHeaderAlign: 'center',
      portrait: GOLDEN_LION_BANNER_ART,
      groupPortraitMode: 'banner',
      groupSubtitle: 'House Corrino · Spacing Guild · CHOAM Tripod',
      statusIcons: ['Crown', 'Scale'],
      publicNotes:
        'The tripartite power structure ruling the Known Universe—now orbiting Arrakis to crush the desert uprising.',
      dndFields: {
        disposition: 'Hostile',
        influence: 'Padishah Imperium',
        headquarters: 'Kaitain & Arrakeen Orbit'
      }
    }
  },

  // ============================================================================
  // FAR-LEFT ANCESTRAL ORIGIN (BELOW TOP-LEFT LEGEND COVE — KEEPS LEGEND 100% CLEAR)
  // ============================================================================
  {
    id: 'dune-caladan',
    type: 'entity',
    position: { x: 180, y: 1380 },
    data: {
      label: 'Caladan (Ancestral World)',
      entityType: 'Location',
      shape: 'arch',
      bgColor: '#0c4a6e',
      statusIcons: ['Anchor', 'Droplet'],
      tags: ['atreides', 'origin', 'book-1'],
      publicNotes:
        'Lush ocean world ruled by House Atreides for twenty-six generations before the Imperial decree forced relocation to Arrakis.',
      dndFields: { region: 'Delta Pavonis', locationType: 'Ocean Fief', dangerTier: 'Safe Haven' }
    }
  },

  // ============================================================================
  // GROUP 1 MEMBERS — HOUSE ATREIDES (NW: x 620..1900, y 60..830)
  // ============================================================================
  {
    id: 'dune-leto',
    type: 'entity',
    position: { x: 670, y: 180 },
    data: {
      label: 'Duke Leto Atreides',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'oval',
      bgColor: '#064e3b',
      statusIcons: ['Crown', 'Skull'],
      aliases: ['The Red Duke', 'Leto I'],
      tags: ['atreides', 'landsraad', 'book-1'],
      publicNotes:
        'Beloved Landsraad Duke who accepted Arrakis knowing it was a trap; slain during the Harkonnen coup in [[Arrakeen & The Shield Wall]].',
      dmNotes:
        'Broke [[Dr. Wellington Yueh]]’s false poison tooth in Baron Harkonnen’s chamber—killing [[Piter de Vries]] while the Baron escaped.',
      dndFields: {
        classOrRole: 'Duke of House Atreides',
        faction: 'House Atreides',
        disposition: 'Deceased'
      }
    }
  },
  {
    id: 'dune-jessica',
    type: 'entity',
    position: { x: 1120, y: 180 },
    data: {
      label: 'Lady Jessica',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'oval',
      portrait: JESSICA_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-jessica',
      statusIcons: ['Eye', 'Sparkles'],
      aliases: ['Sayyadina Jessica', 'Reverend Mother Jessica'],
      tags: ['atreides', 'bene-gesserit', 'fremen'],
      publicNotes:
        'Bound concubine of [[Duke Leto Atreides]], Bene Gesserit adept, mother of [[Paul Atreides (Muad\'Dib)]], and Reverend Mother of [[Sietch Tabr]].',
      dmNotes:
        'Defied [[Rev. Mother Gaius Helen Mohiam]] to bear a son; secretly the biological daughter of [[Baron Vladimir Harkonnen]].',
      dndFields: {
        classOrRole: 'Bene Gesserit / Reverend Mother',
        faction: 'House Atreides',
        disposition: 'Allied'
      }
    }
  },
  {
    id: 'dune-yueh',
    type: 'entity',
    position: { x: 1560, y: 180 },
    data: {
      label: 'Dr. Wellington Yueh',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      subMapId: 'sub-dune-yueh',
      statusIcons: ['AlertTriangle', 'Skull'],
      aliases: ['Suk Doctor Yueh'],
      tags: ['atreides', 'betrayal', 'book-1'],
      publicNotes:
        'Diamond-marked Suk physician whose supposedly unbreakable Imperial Conditioning failed on the night [[Arrakeen & The Shield Wall]] fell.',
      dmNotes:
        'Sub-map reveals both halves of his double game: dropping house shields for Wanna Marcus while planting [[Ducal Signet Ring & Tooth]] to kill the Baron and save Paul.',
      dndFields: {
        classOrRole: 'Suk Inner School Physician',
        faction: 'House Atreides',
        disposition: 'Deceased'
      }
    }
  },
  {
    id: 'dune-duncan',
    type: 'entity',
    position: { x: 670, y: 415 },
    data: {
      label: 'Duncan Idaho',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Sword', 'Skull'],
      aliases: ['Swordmaster of Ginaz'],
      tags: ['atreides', 'fremen', 'book-1'],
      publicNotes:
        'House Atreides envoy who forged first contact with [[Stilgar]] and fell defending [[Paul Atreides (Muad\'Dib)]] against nineteen [[Imperial Sardaukar Legions]].',
      dndFields: {
        classOrRole: 'Swordmaster of Ginaz',
        faction: 'House Atreides',
        disposition: 'Deceased'
      }
    }
  },
  {
    id: 'dune-paul',
    type: 'entity',
    position: { x: 1100, y: 405 },
    data: {
      label: "Paul Atreides (Muad'Dib)",
      entityType: 'PC',
      groupId: 'grp-atreides',
      shape: 'oval',
      portrait: PAUL_TOKEN_ART,
      portraitMode: 'token',
      baseScale: 1.08,
      subMapId: 'sub-dune-paul',
      statusIcons: ['Crown', 'Eye', 'Sparkles'],
      aliases: ["Muad'Dib", 'Usul', 'Lisan al-Gaib', 'Kwisatz Haderach'],
      tags: ['atreides', 'fremen', 'prophecy', 'climax'],
      publicNotes:
        'Heir of [[Duke Leto Atreides]] who survived exile among [[Sietch Tabr]], mastered [[Shai-Hulud (Sandworms)]], and now commands the Fremen assault at [[Battle of Arrakeen]].',
      partyNotes:
        'Double-click the purple sub-map pill on Paul to explore his Prescience Web—and drill one level deeper into The Terrible Purpose!',
      dmNotes:
        'Haunted by visions of a galactic Fremen Jihad he may no longer be able to stop; holds the Water of Death checkmate over [[The Spacing Guild]].',
      dndFields: {
        classOrRole: 'Duke / Fremen Mahdi / Kwisatz Haderach',
        faction: 'House Atreides & Fremen',
        disposition: 'Allied'
      }
    }
  },
  {
    id: 'dune-signet-ring',
    type: 'entity',
    position: { x: 1560, y: 415 },
    data: {
      label: 'Ducal Signet Ring & Tooth',
      entityType: 'Item',
      groupId: 'grp-atreides',
      shape: 'sticky',
      statusIcons: ['Key', 'Skull'],
      tags: ['atreides', 'artifact', 'betrayal'],
      publicNotes:
        'The black-and-gold Atreides hawk ring smuggled to Paul by [[Dr. Wellington Yueh]], sealing his claim as rightful Duke.',
      dmNotes:
        'Paired with the lethal gas-capsule false tooth Yueh implanted in [[Duke Leto Atreides]] to assassinate the Baron.',
      dndFields: { rarity: 'Artifact', holder: "Paul Atreides (Muad'Dib)" }
    }
  },
  {
    id: 'dune-gurney',
    type: 'entity',
    position: { x: 670, y: 655 },
    data: {
      label: 'Gurney Halleck',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Sword', 'Heart'],
      aliases: ['Warmaster', 'Troubadour-Warrior'],
      tags: ['atreides', 'climax'],
      publicNotes:
        'Ink-scarred Atreides Warmaster and baliset player who survived with spice smugglers before reuniting with [[Paul Atreides (Muad\'Dib)]] for [[Battle of Arrakeen]].',
      dndFields: {
        classOrRole: 'Warmaster & Troubadour',
        faction: 'House Atreides',
        disposition: 'Allied'
      }
    }
  },
  {
    id: 'dune-atomics',
    type: 'entity',
    position: { x: 1120, y: 655 },
    data: {
      label: 'Atreides Family Atomics',
      entityType: 'Item',
      groupId: 'grp-atreides',
      shape: 'box',
      bgColor: '#7c2d12',
      statusIcons: ['Flame', 'AlertTriangle'],
      tags: ['atreides', 'climax', 'weapon'],
      publicNotes:
        'Hidden House nuclear stockpile aimed strictly at the natural rock of [[Arrakeen & The Shield Wall]]—respecting the Great Convention against targeting humans.',
      dndFields: { rarity: 'Artifact', holder: "Paul Atreides (Muad'Dib)" }
    }
  },
  {
    id: 'dune-thufir',
    type: 'entity',
    position: { x: 1560, y: 655 },
    data: {
      label: 'Thufir Hawat',
      entityType: 'NPC',
      groupId: 'grp-atreides',
      shape: 'default',
      statusIcons: ['Book', 'Skull'],
      aliases: ['Master of Assassins'],
      tags: ['atreides', 'mentat', 'climax'],
      publicNotes:
        'Veteran Atreides Mentat captured by [[Baron Vladimir Harkonnen]] and forced into service—chooses death over assassinating [[Paul Atreides (Muad\'Dib)]].',
      dmNotes:
        'Poisoned with a residual toxin requiring daily Harkonnen antidotes; misdirected into suspecting [[Lady Jessica]].',
      dndFields: {
        classOrRole: 'Mentat Master of Assassins',
        faction: 'House Atreides',
        disposition: 'Deceased'
      }
    }
  },

  // ============================================================================
  // CENTERPIECE HUB: ARRAKIS — ARRAKEEN, SPICE MELANGE, BATTLE & THEORY PIN
  // ============================================================================
  {
    id: 'dune-arrakeen',
    type: 'entity',
    position: { x: 1960, y: 950 },
    data: {
      label: 'Arrakeen & The Shield Wall',
      entityType: 'Location',
      shape: 'arch',
      entityWidth: 280,
      entityHeight: 205,
      portrait: ARRAKEEN_BANNER_ART,
      portraitMode: 'card',
      statusIcons: ['Castle', 'Flame'],
      aliases: ['Arrakis Capital', 'The Residency', 'The Shield Wall'],
      tags: ['arrakis', 'climax', 'book-1'],
      publicNotes:
        'Fortified planetary capital sheltered behind the mountainous Shield Wall—seat of Atreides rule, site of the night coup, and ground zero of [[Battle of Arrakeen]].',
      dndFields: {
        region: 'Northern Arrakis',
        locationType: 'Imperial Fief Capital',
        dangerTier: 'Warzone'
      },
      customPorts: [
        {
          id: 'cp-arr-fief',
          side: 'top',
          offset: 0.24,
          label: 'Fief',
          shape: 'circle',
          color: '#10b981',
          size: 'md',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'cp-arr-coup',
          side: 'top',
          offset: 0.78,
          label: 'Coup',
          shape: 'diamond',
          color: '#ef4444',
          size: 'md',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'cp-arr-breach',
          side: 'bottom',
          offset: 0.34,
          label: 'Breach',
          shape: 'pill',
          color: '#f59e0b',
          size: 'md',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'cp-arr-throne',
          side: 'right',
          offset: 0.65,
          label: 'Throne',
          shape: 'ring',
          color: '#eab308',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'dune-spice',
    type: 'entity',
    position: { x: 2380, y: 1000 },
    data: {
      label: 'Spice Melange',
      entityType: 'Spice & Ecology',
      shape: 'leaf',
      bgColor: '#78350f',
      baseScale: 1.06,
      statusIcons: ['Sparkles', 'Coins'],
      aliases: ['Melange', 'The Spice'],
      tags: ['arrakis', 'spice', 'economy'],
      publicNotes:
        'Found only on Arrakis: extends human life, unlocks prescience, and fuels [[The Spacing Guild]] foldspace navigation. "He who can destroy a thing controls a thing."',
      dndFields: { region: 'Arrakis Open Erg', dangerTier: 'Priceless Monopoly' },
      customPorts: [
        {
          id: 'cp-spi-guild',
          side: 'right',
          offset: 0.45,
          label: 'Guild Price',
          shape: 'square',
          color: '#6366f1',
          size: 'md',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'cp-spi-maker',
          side: 'bottom',
          offset: 0.3,
          label: 'Maker Cycle',
          shape: 'diamond',
          color: '#f59e0b',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'dune-battle',
    type: 'entity',
    position: { x: 1975, y: 1295 },
    data: {
      label: 'Battle of Arrakeen',
      entityType: 'Event',
      shape: 'pill',
      bgColor: '#7f1d1d',
      statusIcons: ['Sword', 'Flame'],
      tags: ['climax', 'fremen', 'imperium'],
      publicNotes:
        'Under cover of a great Coriolis storm, [[Atreides Family Atomics]] breach the Shield Wall as [[Fedaykin Death Commandos]] ride [[Shai-Hulud (Sandworms)]] into the Imperial landing field.',
      dndFields: { questStatus: 'Active', sessionDate: 'Book III Climax' }
    }
  },
  {
    id: 'dune-theory-liet',
    type: 'entity',
    position: { x: 2405, y: 1295 },
    data: {
      label: 'Theory: Who Is "Liet"?',
      entityType: 'Event',
      shape: 'sticky',
      isPlayerCreated: true,
      statusIcons: ['HelpCircle', 'Compass'],
      tags: ['theory', 'fremen', 'ecology'],
      publicNotes:
        'Player Conspiracy Pin: Fremen speak of a hidden prophet named "Liet" who promised to turn Arrakis green.',
      partyNotes:
        'Stilgar and Chani both bowed to [[Dr. Liet-Kynes]] before the Imperium arrived—pretty sure the Imperial Planetologist IS their secret prophet!'
    }
  },

  // ============================================================================
  // GROUP 2 MEMBERS — HOUSE HARKONNEN (NE: x 2660..3780, y 60..830)
  // ============================================================================
  {
    id: 'dune-baron',
    type: 'entity',
    position: { x: 2740, y: 165 },
    data: {
      label: 'Baron Vladimir Harkonnen',
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'box',
      portrait: BARON_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#450a0a',
      baseScale: 1.06,
      subMapId: 'sub-dune-baron',
      statusIcons: ['Crown', 'Skull'],
      aliases: ['The Baron', 'Siridar-Baron'],
      tags: ['harkonnen', 'kanly', 'conspiracy'],
      publicNotes:
        'Brilliant, grotesque architect of the Atreides downfall—suspended by grav-harness and scheming to place his heir on the Golden Lion Throne.',
      dmNotes:
        'Open the Baron’s Private Detective Corkboard sub-map for his full red-string conspiracy; slain in Book III by [[Alia Atreides (Pre-Born)]] with a gom jabbar.',
      dndFields: {
        classOrRole: 'Siridar-Baron of House Harkonnen',
        faction: 'House Harkonnen',
        disposition: 'Hostile'
      }
    }
  },
  {
    id: 'dune-piter',
    type: 'entity',
    position: { x: 3320, y: 165 },
    data: {
      label: 'Piter de Vries',
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'default',
      statusIcons: ['Eye', 'Skull'],
      aliases: ['Twisted Mentat'],
      tags: ['harkonnen', 'mentat', 'book-1'],
      publicNotes:
        'Sadistic Tleilaxu-twisted Mentat who engineered the Arrakeen betrayal for [[Baron Vladimir Harkonnen]]; killed by [[Duke Leto Atreides]]’s poison breath.',
      dndFields: {
        classOrRole: 'Twisted Mentat Assassin',
        faction: 'House Harkonnen',
        disposition: 'Deceased'
      }
    }
  },
  {
    id: 'dune-rabban',
    type: 'entity',
    position: { x: 2740, y: 415 },
    data: {
      label: 'Glossu "Beast" Rabban',
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'box',
      statusIcons: ['Flame', 'Sword'],
      aliases: ['Beast Rabban'],
      tags: ['harkonnen', 'arrakis'],
      publicNotes:
        'Brutal Harkonnen governor ordered to squeeze Arrakis mercilessly for spice—unknowingly set up as the hated foil for [[Feyd-Rautha Harkonnen]].',
      dndFields: {
        classOrRole: 'Count of Lankiveil / Governor',
        faction: 'House Harkonnen',
        disposition: 'Hostile'
      }
    }
  },
  {
    id: 'dune-feyd',
    type: 'entity',
    position: { x: 3320, y: 415 },
    data: {
      label: 'Feyd-Rautha Harkonnen',
      entityType: 'NPC',
      groupId: 'grp-harkonnen',
      shape: 'oval',
      statusIcons: ['Sword', 'Crosshair'],
      aliases: ['na-Baron Feyd-Rautha'],
      tags: ['harkonnen', 'climax', 'kanly'],
      publicNotes:
        'Charismatic, lethal na-Baron groomed to replace [[Glossu "Beast" Rabban]] and champion [[Padishah Emperor Shaddam IV]] in ritual Kanly against [[Paul Atreides (Muad\'Dib)]].',
      dndFields: {
        classOrRole: 'na-Baron & Arena Duelist',
        faction: 'House Harkonnen',
        disposition: 'Hostile'
      }
    }
  },
  {
    id: 'dune-giedi',
    type: 'entity',
    position: { x: 2740, y: 655 },
    data: {
      label: 'Giedi Prime',
      entityType: 'Location',
      groupId: 'grp-harkonnen',
      shape: 'box',
      bgColor: '#1f2937',
      statusIcons: ['Castle', 'Flame'],
      tags: ['harkonnen', 'location'],
      publicNotes:
        'Smog-choked industrial homeworld of House Harkonnen, ruled through gladiatorial arenas and slave pits.',
      dndFields: { region: 'Ophiuchi B', locationType: 'Industrial Homeworld', dangerTier: 'Deadly' }
    }
  },
  {
    id: 'dune-secret-lineage',
    type: 'entity',
    position: { x: 3320, y: 655 },
    data: {
      label: "DM Secret: Baron's Bloodline",
      entityType: 'Event',
      groupId: 'grp-harkonnen',
      isHidden: true,
      shape: 'sticky',
      statusIcons: ['Eye', 'AlertTriangle'],
      tags: ['secret', 'bene-gesserit', 'bloodline'],
      dmNotes:
        '[[Baron Vladimir Harkonnen]] is secretly the biological father of [[Lady Jessica]]—making [[Paul Atreides (Muad\'Dib)]] his own grandson!'
    }
  },

  // ============================================================================
  // GROUP 3 MEMBERS — FREMEN & DEEP DESERT (S: x 520..2360, y 1500..2240)
  // ============================================================================
  {
    id: 'dune-stilgar',
    type: 'entity',
    position: { x: 570, y: 1615 },
    data: {
      label: 'Stilgar',
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'oval',
      portrait: STILGAR_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-dune-stilgar',
      statusIcons: ['Shield', 'Star'],
      aliases: ['Naib Stilgar', 'Stilgar Ben Fifrawi'],
      tags: ['fremen', 'sietch-tabr', 'climax'],
      publicNotes:
        'Respected Naib of [[Sietch Tabr]] who sheltered [[Paul Atreides (Muad\'Dib)]] and [[Lady Jessica]], becoming Paul’s staunchest desert commander.',
      dndFields: {
        classOrRole: 'Naib of Sietch Tabr',
        faction: 'Fremen',
        disposition: 'Allied'
      }
    }
  },
  {
    id: 'dune-chani',
    type: 'entity',
    position: { x: 990, y: 1615 },
    data: {
      label: 'Chani',
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'oval',
      statusIcons: ['Heart', 'Sword'],
      aliases: ['Sihaya'],
      tags: ['fremen', 'atreides', 'climax'],
      publicNotes:
        'Fierce Fremen warrior, daughter of [[Dr. Liet-Kynes]], and bound concubine of [[Paul Atreides (Muad\'Dib)]]—the girl from his Caladan dreams.',
      dndFields: {
        classOrRole: 'Fremen Warrior & Sayyadina',
        faction: 'Fremen',
        disposition: 'Allied'
      }
    }
  },
  {
    id: 'dune-alia',
    type: 'entity',
    position: { x: 1410, y: 1615 },
    data: {
      label: 'Alia Atreides (Pre-Born)',
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'oval',
      statusIcons: ['Sparkles', 'Eye'],
      aliases: ['St. Alia of the Knife', 'Abomination'],
      tags: ['atreides', 'fremen', 'bene-gesserit'],
      publicNotes:
        'Paul’s uncanny younger sister awakened in the womb by [[The Water of Life]]—captured in the Sardaukar raid and brought before the Emperor.',
      dmNotes:
        'In the chaos of [[Battle of Arrakeen]], four-year-old Alia stabs [[Baron Vladimir Harkonnen]] with an Atreides gom jabbar!',
      dndFields: {
        classOrRole: 'Pre-Born Reverend Mother',
        faction: 'House Atreides & Fremen',
        disposition: 'Allied'
      }
    }
  },
  {
    id: 'dune-fedaykin',
    type: 'entity',
    position: { x: 1875, y: 1615 },
    data: {
      label: 'Fedaykin Death Commandos',
      entityType: 'Faction / Order',
      groupId: 'grp-fremen',
      shape: 'box',
      bgColor: '#7c2d12',
      statusIcons: ['Sword', 'Flag'],
      tags: ['fremen', 'army', 'climax'],
      publicNotes:
        'Fanatical Fremen elite trained by [[Paul Atreides (Muad\'Dib)]] in the Weirding Way—matching and shattering the dreaded [[Imperial Sardaukar Legions]].',
      dndFields: { influence: 'Elite Desert Guard', headquarters: 'Sietch Tabr' }
    }
  },
  {
    id: 'dune-sietch-tabr',
    type: 'entity',
    position: { x: 570, y: 1945 },
    data: {
      label: 'Sietch Tabr',
      entityType: 'Location',
      groupId: 'grp-fremen',
      shape: 'arch',
      statusIcons: ['Mountain', 'Droplet'],
      tags: ['fremen', 'location'],
      publicNotes:
        'Concealed rock-cavern stronghold of [[Stilgar]]’s tribe housing hidden water catchbasins and Paul’s desert headquarters.',
      dndFields: { region: 'Deep Erg', locationType: 'Hidden Sietch', dangerTier: 'Fortified' }
    }
  },
  {
    id: 'dune-kynes',
    type: 'entity',
    position: { x: 990, y: 1945 },
    data: {
      label: 'Dr. Liet-Kynes',
      entityType: 'NPC',
      groupId: 'grp-fremen',
      shape: 'leaf',
      statusIcons: ['TreePine', 'Skull'],
      aliases: ['Liet', 'Judge of the Change'],
      tags: ['fremen', 'ecology', 'book-1'],
      publicNotes:
        'Imperial Planetologist and Judge of the Change who secretly led the Fremen ecological dream of turning Arrakis green; left to die in the desert by Harkonnen troopers.',
      dndFields: {
        classOrRole: 'Imperial Planetologist / Secret Fremen Leader',
        faction: 'Fremen & Imperium',
        disposition: 'Deceased'
      }
    }
  },
  {
    id: 'dune-water-life',
    type: 'entity',
    position: { x: 1410, y: 1945 },
    data: {
      label: 'The Water of Life',
      entityType: 'Item',
      groupId: 'grp-fremen',
      shape: 'leaf',
      bgColor: '#1e3a8a',
      statusIcons: ['Droplet', 'Sparkles'],
      tags: ['fremen', 'prophecy', 'artifact'],
      publicNotes:
        'Lethal bile of a drowned juvenile sandworm—transmuted by [[Lady Jessica]] and survived by [[Paul Atreides (Muad\'Dib)]] to awaken full prescience.',
      dndFields: { rarity: 'Artifact', holder: 'Sietch Tabr' }
    }
  },
  {
    id: 'dune-shai-hulud',
    type: 'entity',
    position: { x: 1875, y: 1885 },
    data: {
      label: 'Shai-Hulud (Sandworms)',
      entityType: 'Spice & Ecology',
      groupId: 'grp-fremen',
      shape: 'leaf',
      entityWidth: 280,
      entityHeight: 205,
      portrait: SHAI_HULUD_BANNER_ART,
      portraitMode: 'card',
      statusIcons: ['Flame', 'Compass'],
      aliases: ['Old Man of the Desert', 'The Makers'],
      tags: ['arrakis', 'ecology', 'spice'],
      publicNotes:
        'Colossal desert leviathans whose life cycle produces [[Spice Melange]]—worshiped by Fremen and ridden into [[Battle of Arrakeen]] with Maker Hooks.',
      dndFields: { region: 'Deep Desert Erg', dangerTier: 'Apex Leviathan' }
    }
  },

  // ============================================================================
  // GROUP 4 MEMBERS — BENE GESSERIT SISTERHOOD (EAST: x 3920..4660, y 60..830)
  // ============================================================================
  {
    id: 'dune-mohiam',
    type: 'entity',
    position: { x: 3970, y: 175 },
    data: {
      label: 'Rev. Mother Mohiam',
      entityType: 'NPC',
      groupId: 'grp-bene-gesserit',
      shape: 'oval',
      statusIcons: ['Eye', 'Crown'],
      aliases: ['Rev. Mother Gaius Helen Mohiam', 'Imperial Truthsayer'],
      tags: ['bene-gesserit', 'imperium'],
      publicNotes:
        'Truthsayer to [[Padishah Emperor Shaddam IV]] and mentor to [[Lady Jessica]] who tested Paul with [[The Gom Jabbar & Box]].',
      dndFields: {
        classOrRole: 'Imperial Truthsayer',
        faction: 'Bene Gesserit',
        disposition: 'Suspicious'
      }
    }
  },
  {
    id: 'dune-gom-jabbar',
    type: 'entity',
    position: { x: 4430, y: 175 },
    data: {
      label: 'The Gom Jabbar & Box',
      entityType: 'Item',
      groupId: 'grp-bene-gesserit',
      shape: 'sticky',
      statusIcons: ['AlertTriangle', 'Key'],
      tags: ['bene-gesserit', 'artifact'],
      publicNotes:
        'Meta-cyanide needle ("high-handed enemy") paired with the nerve-induction pain box used to separate human self-mastery from animal reflex.',
      dndFields: { rarity: 'Artifact', holder: 'Rev. Mother Gaius Helen Mohiam' }
    }
  },
  {
    id: 'dune-missionaria',
    type: 'entity',
    position: { x: 3970, y: 455 },
    data: {
      label: 'Missionaria Protectiva',
      entityType: 'Faction / Order',
      groupId: 'grp-bene-gesserit',
      shape: 'arch',
      bgColor: '#3b0764',
      statusIcons: ['Scroll', 'Sparkles'],
      tags: ['bene-gesserit', 'prophecy'],
      publicNotes:
        'Religious engineering arm that seeded the *Lisan al-Gaib* savior myth on Arrakis centuries ahead—giving [[Lady Jessica]] and Paul a survival lifeline among Fremen.',
      dndFields: { influence: 'Galactic Myth Engineering' }
    }
  },
  {
    id: 'dune-kwisatz',
    type: 'entity',
    position: { x: 3970, y: 675 },
    data: {
      label: 'Kwisatz Haderach Program',
      entityType: 'Event',
      groupId: 'grp-bene-gesserit',
      isHidden: true,
      shape: 'pill',
      statusIcons: ['Eye', 'Hourglass'],
      tags: ['secret', 'bene-gesserit', 'prophecy'],
      dmNotes:
        '90-generation breeding plan to create a male Bene Gesserit who bridges space and time—derailed one generation early by [[Lady Jessica]]’s defiance.'
    }
  },

  // ============================================================================
  // GROUP 5 MEMBERS — IMPERIAL COURT & GREAT POWERS (SE: x 2840..4660, y 1080..2240)
  // ============================================================================
  {
    id: 'dune-shaddam',
    type: 'entity',
    position: { x: 3250, y: 1270 },
    data: {
      label: 'Emperor Shaddam IV',
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'oval',
      portrait: EMPEROR_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#451a03',
      baseScale: 1.08,
      subMapId: 'sub-dune-shaddam',
      statusIcons: ['Crown', 'Scale'],
      aliases: ['Padishah Emperor Shaddam IV', 'Emperor Shaddam Corrino IV'],
      tags: ['imperium', 'corrino', 'climax'],
      publicNotes:
        'Ruler of the Known Universe who arrives above Arrakis with five legions of [[Imperial Sardaukar Legions]] to restore [[Spice Melange]] output.',
      dmNotes:
        'Fearing Leto’s rising popularity in the Landsraad, secretly loaned Sardaukar to [[Baron Vladimir Harkonnen]] to wipe out House Atreides.',
      dndFields: {
        classOrRole: 'Padishah Emperor of the Known Universe',
        faction: 'House Corrino',
        disposition: 'Hostile'
      }
    }
  },
  {
    id: 'dune-irulan',
    type: 'entity',
    position: { x: 3810, y: 1280 },
    data: {
      label: 'Princess Irulan Corrino',
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'oval',
      statusIcons: ['Book', 'Crown'],
      tags: ['imperium', 'bene-gesserit', 'climax'],
      publicNotes:
        'Eldest daughter of [[Padishah Emperor Shaddam IV]], Bene Gesserit chronicler, and dynastic key to legal accession to the Golden Lion Throne.',
      dndFields: {
        classOrRole: 'Imperial Princess & Historian',
        faction: 'House Corrino & Bene Gesserit',
        disposition: 'Neutral'
      }
    }
  },
  {
    id: 'dune-fenring',
    type: 'entity',
    position: { x: 4270, y: 1280 },
    data: {
      label: 'Count Hasimir Fenring',
      entityType: 'NPC',
      groupId: 'grp-imperium',
      shape: 'default',
      statusIcons: ['Crosshair', 'Eye'],
      tags: ['imperium', 'secret', 'climax'],
      publicNotes:
        'Emperor’s closest confidant and lethal assassin—a genetic near-Kwisatz Haderach who stays invisible to prescience.',
      dmNotes:
        'Refuses Shaddam’s direct order to kill an exhausted [[Paul Atreides (Muad\'Dib)]] after the Feyd-Rautha duel.',
      dndFields: {
        classOrRole: 'Imperial Assassin & Diplomat',
        faction: 'House Corrino',
        disposition: 'Unknown'
      }
    }
  },
  {
    id: 'dune-sardaukar',
    type: 'entity',
    position: { x: 2910, y: 1615 },
    data: {
      label: 'Imperial Sardaukar Legions',
      entityType: 'Faction / Order',
      groupId: 'grp-imperium',
      shape: 'box',
      bgColor: '#1e1b4b',
      statusIcons: ['Sword', 'Skull'],
      tags: ['imperium', 'army', 'climax'],
      publicNotes:
        'Feared warrior-fanatics raised on [[Salusa Secundus]]—unbeaten for millennia until clashing with [[Fedaykin Death Commandos]].',
      dndFields: { influence: 'Imperial Shock Troops', headquarters: 'Salusa Secundus' }
    }
  },
  {
    id: 'dune-guild',
    type: 'entity',
    position: { x: 3480, y: 1615 },
    data: {
      label: 'The Spacing Guild',
      entityType: 'Faction / Order',
      groupId: 'grp-imperium',
      shape: 'arch',
      bgColor: '#172554',
      statusIcons: ['Compass', 'Star'],
      tags: ['imperium', 'spice', 'economy'],
      publicNotes:
        'Absolute monopoly on interstellar foldspace transport—wholly dependent on [[Spice Melange]] and secretly bribed by Fremen to keep Arrakis skies satellite-free.',
      dndFields: { influence: 'Galactic Transport Monopoly' }
    }
  },
  {
    id: 'dune-choam',
    type: 'entity',
    position: { x: 4080, y: 1615 },
    data: {
      label: 'CHOAM Directorate',
      entityType: 'Organization',
      groupId: 'grp-imperium',
      shape: 'box',
      statusIcons: ['Coins', 'Scale'],
      tags: ['imperium', 'economy'],
      publicNotes:
        'Combine Honnete Ober Advancer Mercantiles—the galactic trade syndicate whose wealth rises and falls on Arrakis spice quotas.',
      dndFields: { influence: 'Galactic Trade Monopoly' }
    }
  },
  {
    id: 'dune-salusa',
    type: 'entity',
    position: { x: 2910, y: 1965 },
    data: {
      label: 'Salusa Secundus',
      entityType: 'Location',
      groupId: 'grp-imperium',
      shape: 'box',
      statusIcons: ['Flame', 'AlertTriangle'],
      tags: ['imperium', 'location'],
      publicNotes:
        'Imperial prison planet whose brutal conditions forge [[Imperial Sardaukar Legions]]—mirrored only by the harsh desert of Arrakis.',
      dndFields: { region: 'Gamma Waiping', locationType: 'Prison World', dangerTier: 'Extreme' }
    }
  },
  {
    id: 'dune-sardaukar-plot',
    type: 'entity',
    position: { x: 3650, y: 1965 },
    data: {
      label: 'DM Secret: Disguised Sardaukar Pact',
      entityType: 'Event',
      groupId: 'grp-imperium',
      isHidden: true,
      shape: 'sticky',
      bgColor: '#7f1d1d',
      statusIcons: ['Eye', 'Skull'],
      tags: ['secret', 'imperium', 'harkonnen'],
      dmNotes:
        'Emperor Shaddam IV covertly disguised two Sardaukar legions in Harkonnen uniforms to guarantee House Atreides fell in [[Arrakeen & The Shield Wall]].'
    }
  }
]

export const DUNE_EDGES: DndEdge[] = [
  // ============================================================================
  // 1. GROUP-TO-GROUP & GROUP-BORDER FACTION CONNECTIONS (SHOWCASES GROUP PORTS!)
  // ============================================================================
  {
    id: 'edge-kanly-houses',
    type: 'dndEdge',
    source: 'grp-atreides',
    target: 'grp-harkonnen',
    sourceHandle: 'cp-atr-kanly',
    targetHandle: 'cp-hk-kanly',
    data: {
      label: 'Ancient Kanly Vendetta',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'dashed',
      direction: 'bidirectional',
      thickness: 3.5
    }
  },
  {
    id: 'edge-caladan-atreides',
    type: 'dndEdge',
    source: 'dune-caladan',
    target: 'grp-atreides',
    sourceHandle: 't',
    targetHandle: 'l',
    data: {
      label: 'Relocates to Arrakis',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'dotted',
      direction: 'forward',
      thickness: 2.5,
      waypoints: [{ id: 'wp-cal-atr', x: 310, y: 610 }]
    }
  },
  {
    id: 'edge-atreides-arrakeen',
    type: 'dndEdge',
    source: 'grp-atreides',
    target: 'dune-arrakeen',
    sourceHandle: 'cp-atr-fief',
    targetHandle: 'cp-arr-fief',
    data: {
      label: 'Stewardship of Arrakis',
      preset: 'Commands / Rules',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5
    }
  },
  {
    id: 'edge-harkonnen-arrakeen',
    type: 'dndEdge',
    source: 'grp-harkonnen',
    target: 'dune-arrakeen',
    sourceHandle: 'cp-hk-coup',
    targetHandle: 'cp-arr-coup',
    data: {
      label: 'Seizes in Night Coup',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 3,
      waypoints: [{ id: 'wp-hk-arr', x: 2560, y: 925 }]
    }
  },

  // ============================================================================
  // 2. HOUSE ATREIDES INTERNAL WEB (CLEAN 3x3 CORRIDORS)
  // ============================================================================
  {
    id: 'edge-leto-jessica',
    type: 'dndEdge',
    source: 'dune-leto',
    target: 'dune-jessica',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Bound Concubine',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'bidirectional',
      thickness: 2
    }
  },
  {
    id: 'edge-leto-paul',
    type: 'dndEdge',
    source: 'dune-leto',
    target: 'dune-paul',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: {
      label: 'Heir',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-jessica-paul',
    type: 'dndEdge',
    source: 'dune-jessica',
    target: 'dune-paul',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Trains Weirding Way',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-duncan-paul',
    type: 'dndEdge',
    source: 'dune-duncan',
    target: 'dune-paul',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Died Protecting',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-gurney-paul',
    type: 'dndEdge',
    source: 'dune-gurney',
    target: 'dune-paul',
    sourceHandle: 'tr',
    targetHandle: 'bl',
    data: {
      label: 'Reunited Warmaster',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'bidirectional',
      thickness: 2
    }
  },
  {
    id: 'edge-yueh-leto',
    type: 'dndEdge',
    source: 'dune-yueh',
    target: 'dune-leto',
    sourceHandle: 't',
    targetHandle: 'tr',
    data: {
      label: 'Betrays & Arms w/ Tooth',
      preset: 'Betrayal / Trap',
      color: '#f43f5e',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2,
      waypoints: [{ id: 'wp-yueh-leto', x: 1240, y: 132 }]
    }
  },
  {
    id: 'edge-yueh-signet',
    type: 'dndEdge',
    source: 'dune-yueh',
    target: 'dune-signet-ring',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Smuggles Ring & Tooth',
      preset: 'Secret Plot',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-paul-signet',
    type: 'dndEdge',
    source: 'dune-paul',
    target: 'dune-signet-ring',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Claims Ducal Seal',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-paul-thufir',
    type: 'dndEdge',
    source: 'dune-thufir',
    target: 'dune-paul',
    sourceHandle: 'tl',
    targetHandle: 'br',
    data: {
      label: 'Refuses to Slay',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-paul-atomics',
    type: 'dndEdge',
    source: 'dune-paul',
    target: 'dune-atomics',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Deploys on Shield Wall',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5
    }
  },

  // ============================================================================
  // 3. HOUSE HARKONNEN INTERNAL WEB
  // ============================================================================
  {
    id: 'edge-baron-piter',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-piter',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Twisted Mentat',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-baron-rabban',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-rabban',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Orders Brutal Squeeze',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-baron-feyd',
    type: 'dndEdge',
    source: 'dune-baron',
    target: 'dune-feyd',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: {
      label: 'Grooms as Heir',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5
    }
  },
  {
    id: 'edge-rabban-feyd',
    type: 'dndEdge',
    source: 'dune-rabban',
    target: 'dune-feyd',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Rival Nephews',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'dashed',
      direction: 'bidirectional',
      thickness: 2
    }
  },
  {
    id: 'edge-rabban-giedi',
    type: 'dndEdge',
    source: 'dune-rabban',
    target: 'dune-giedi',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Industrial Base',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'none',
      thickness: 2
    }
  },
  {
    id: 'edge-secret-lineage-baron',
    type: 'dndEdge',
    source: 'dune-secret-lineage',
    target: 'dune-baron',
    sourceHandle: 'tl',
    targetHandle: 'br',
    data: {
      label: 'Hidden Father of Jessica',
      preset: 'Secret Plot',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2,
      isHidden: true,
      waypoints: [{ id: 'wp-sec-bar', x: 3145, y: 545 }]
    }
  },

  // ============================================================================
  // 4. CENTERPIECE ARRAKEEN & SPICE HUB CONNECTIONS + 2 EDGE-TO-EDGE META-LINKS!
  // ============================================================================
  {
    id: 'edge-atomics-arrakeen',
    type: 'dndEdge',
    source: 'dune-atomics',
    target: 'dune-arrakeen',
    sourceHandle: 'b',
    targetHandle: 'l',
    data: {
      label: 'Breaches Shield Wall',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5,
      waypoints: [{ id: 'wp-atom-arr', x: 1620, y: 1035 }]
    }
  },
  {
    id: 'edge-arrakeen-battle',
    type: 'dndEdge',
    source: 'dune-arrakeen',
    target: 'dune-battle',
    sourceHandle: 'cp-arr-breach',
    targetHandle: 't',
    data: {
      label: 'Coriolis Assault',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 3
    }
  },
  {
    id: 'edge-arrakeen-spice',
    type: 'dndEdge',
    source: 'dune-arrakeen',
    target: 'dune-spice',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Exports Quota',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'bidirectional',
      thickness: 2.5
    }
  },
  {
    id: 'edge-shai-spice',
    type: 'dndEdge',
    source: 'dune-shai-hulud',
    target: 'dune-spice',
    sourceHandle: 'r',
    targetHandle: 'cp-spi-maker',
    data: {
      label: 'Produces Melange',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5,
      waypoints: [{ id: 'wp-worm-spi', x: 2330, y: 1245 }]
    }
  },
  {
    id: 'edge-spice-guild',
    type: 'dndEdge',
    source: 'dune-spice',
    target: 'dune-guild',
    sourceHandle: 'cp-spi-guild',
    targetHandle: 't',
    data: {
      label: 'Fuels Foldspace Travel',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 3,
      waypoints: [
        { id: 'wp-spi-g1', x: 2770, y: 1365 },
        { id: 'wp-spi-g2', x: 3440, y: 1450 },
        { id: 'wp-spi-g3', x: 3560, y: 1510 }
      ]
    }
  },
  {
    id: 'edge-fedaykin-battle',
    type: 'dndEdge',
    source: 'dune-fedaykin',
    target: 'dune-battle',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Rides Sandworms Into Storm',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 3,
      waypoints: [{ id: 'wp-fed-bat', x: 2040, y: 1422 }]
    }
  },
  {
    id: 'edge-theory-kynes',
    type: 'dndEdge',
    source: 'dune-theory-liet',
    target: 'dune-kynes',
    sourceHandle: 'b',
    targetHandle: 'tr',
    data: {
      label: 'Suspected Identity?',
      preset: 'Prophecy / Vision',
      color: '#38bdf8',
      lineStyle: 'dotted',
      direction: 'forward',
      thickness: 2,
      isPlayerCreated: true,
      waypoints: [
        { id: 'wp-th-kyn-0', x: 2210, y: 1475 },
        { id: 'wp-th-kyn-1', x: 1325, y: 1475 },
        { id: 'wp-th-kyn-2', x: 1325, y: 1845 }
      ]
    }
  },

  // --- META-LINK #1 TARGET EDGE: EMPEROR GRANTS ARRAKIS FIEF ---
  {
    id: 'edge-imperium-fief',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-arrakeen',
    sourceHandle: 'l',
    targetHandle: 'cp-arr-throne',
    data: {
      label: 'Imperial Fief Decree',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5,
      waypoints: [{ id: 'wp-imp-fief', x: 2970, y: 1235 }]
    }
  },
  // --- META-LINK #1 (DM SECRET): DISGUISED SARDAUKAR TRAP HOOKED TO FIEF DECREE ---
  {
    id: 'edge-sardaukar-meta-fief',
    type: 'dndEdge',
    source: 'dune-sardaukar-plot',
    target: 'proxy-edge-imperium-fief',
    sourceHandle: 't',
    targetHandle: 'target',
    data: {
      label: 'Covert Sardaukar Trap',
      preset: 'Secret Plot',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2.5,
      isHidden: true,
      waypoints: [
        { id: 'wp-meta-f1', x: 3425, y: 1865 },
        { id: 'wp-meta-f2', x: 3325, y: 1795 },
        { id: 'wp-meta-f3', x: 3305, y: 1500 }
      ]
    }
  },

  // --- META-LINK #2 TARGET EDGE: FREMEN HAIL PAUL AS LISAN AL-GAIB ---
  {
    id: 'edge-fremen-messiah',
    type: 'dndEdge',
    source: 'dune-stilgar',
    target: 'dune-paul',
    sourceHandle: 't',
    targetHandle: 'bl',
    data: {
      label: 'Hails as Lisan al-Gaib',
      preset: 'Prophecy / Vision',
      color: '#38bdf8',
      lineStyle: 'dotted',
      direction: 'forward',
      thickness: 2.5,
      targetAnchor: { side: 'bottom', offset: 0.14 },
      waypoints: [
        { id: 'wp-fr-m1', x: 785, y: 1365 },
        { id: 'wp-fr-m2', x: 835, y: 1140 },
        { id: 'wp-fr-m3', x: 1015, y: 740 }
      ]
    }
  },
  // --- META-LINK #2: BENE GESSERIT MISSIONARIA PROTECTIVA SEEDED THE PROPHECY ---
  {
    id: 'edge-missionaria-meta-messiah',
    type: 'dndEdge',
    source: 'dune-missionaria',
    target: 'proxy-edge-fremen-messiah',
    sourceHandle: 'l',
    targetHandle: 'target',
    data: {
      label: 'Seeded Prophecy Centuries Ago',
      preset: 'Secret Plot',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2,
      waypoints: [
        { id: 'wp-miss-1', x: 3825, y: 865 },
        { id: 'wp-miss-2', x: 3320, y: 865 },
        { id: 'wp-miss-3', x: 1420, y: 865 }
      ]
    }
  },

  // ============================================================================
  // 5. FREMEN & DEEP DESERT INTERNAL WEB
  // ============================================================================
  {
    id: 'edge-stilgar-sietch',
    type: 'dndEdge',
    source: 'dune-stilgar',
    target: 'dune-sietch-tabr',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Leads Tribe',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-stilgar-chani',
    type: 'dndEdge',
    source: 'dune-stilgar',
    target: 'dune-chani',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Uncle & Guardian',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'none',
      thickness: 2
    }
  },
  {
    id: 'edge-kynes-chani',
    type: 'dndEdge',
    source: 'dune-kynes',
    target: 'dune-chani',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Father',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-water-alia',
    type: 'dndEdge',
    source: 'dune-water-life',
    target: 'dune-alia',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Awakens Pre-Born',
      preset: 'Prophecy / Vision',
      color: '#38bdf8',
      lineStyle: 'dotted',
      direction: 'forward',
      thickness: 2.5
    }
  },
  {
    id: 'edge-shai-water',
    type: 'dndEdge',
    source: 'dune-shai-hulud',
    target: 'dune-water-life',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Drowned Maker Bile',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-fedaykin-shai',
    type: 'dndEdge',
    source: 'dune-fedaykin',
    target: 'dune-shai-hulud',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Rides With Maker Hooks',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2.5
    }
  },
  {
    id: 'edge-chani-paul',
    type: 'dndEdge',
    source: 'dune-chani',
    target: 'dune-paul',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Bound Concubine (Sihaya)',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'bidirectional',
      thickness: 2.5,
      targetAnchor: { side: 'bottom', offset: 0.28 },
      waypoints: [
        { id: 'wp-ch-p1', x: 1125, y: 1415 },
        { id: 'wp-ch-p2', x: 1130, y: 1255 },
        { id: 'wp-ch-p3', x: 1045, y: 740 }
      ]
    }
  },

  // ============================================================================
  // 6. BENE GESSERIT & IMPERIAL COURT CONNECTIONS
  // ============================================================================
  {
    id: 'edge-mohiam-gom',
    type: 'dndEdge',
    source: 'dune-mohiam',
    target: 'dune-gom-jabbar',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Tests Humanity',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-mohiam-kwisatz',
    type: 'dndEdge',
    source: 'dune-mohiam',
    target: 'dune-kwisatz',
    sourceHandle: 'br',
    targetHandle: 'tr',
    data: {
      label: 'Oversees Breeding Plan',
      preset: 'Secret Plot',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2,
      isHidden: true,
      waypoints: [{ id: 'wp-moh-kw', x: 4460, y: 495 }]
    }
  },
  {
    id: 'edge-mohiam-shaddam',
    type: 'dndEdge',
    source: 'dune-mohiam',
    target: 'dune-shaddam',
    sourceHandle: 'l',
    targetHandle: 't',
    data: {
      label: 'Imperial Truthsayer',
      preset: 'Allied / Bound',
      color: '#10b981',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2,
      waypoints: [
        { id: 'wp-moh-sh1', x: 3855, y: 245 },
        { id: 'wp-moh-sh2', x: 3855, y: 315 },
        { id: 'wp-moh-sh3', x: 3855, y: 1015 }
      ]
    }
  },
  {
    id: 'edge-shaddam-irulan',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-irulan',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Dynastic Heir',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-irulan-fenring',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-fenring',
    sourceHandle: 'tr',
    targetHandle: 'tl',
    data: {
      label: 'Confidant & Assassin',
      preset: 'Secret Plot',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      direction: 'forward',
      thickness: 2,
      waypoints: [{ id: 'wp-sh-fen', x: 3940, y: 1200 }]
    }
  },
  {
    id: 'edge-shaddam-sardaukar',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-sardaukar',
    sourceHandle: 'bl',
    targetHandle: 't',
    data: {
      label: 'Deploys 5 Legions',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 3
    }
  },
  {
    id: 'edge-salusa-sardaukar',
    type: 'dndEdge',
    source: 'dune-salusa',
    target: 'dune-sardaukar',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Forges Terror Troops',
      preset: 'Commands / Rules',
      color: '#d97706',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  },
  {
    id: 'edge-sardaukar-battle',
    type: 'dndEdge',
    source: 'dune-sardaukar',
    target: 'dune-battle',
    sourceHandle: 'l',
    targetHandle: 'br',
    data: {
      label: 'Defends Landing Field',
      preset: 'Kanly / War',
      color: '#dc2626',
      lineStyle: 'dashed',
      direction: 'bidirectional',
      thickness: 2.5,
      waypoints: [{ id: 'wp-sard-bat', x: 2635, y: 1520 }]
    }
  },
  {
    id: 'edge-guild-choam',
    type: 'dndEdge',
    source: 'dune-guild',
    target: 'dune-choam',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Galactic Trade Axis',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'bidirectional',
      thickness: 2.5
    }
  },
  {
    id: 'edge-shaddam-choam',
    type: 'dndEdge',
    source: 'dune-shaddam',
    target: 'dune-choam',
    sourceHandle: 'br',
    targetHandle: 't',
    data: {
      label: 'Imperial Directorship',
      preset: 'Spice / Trade',
      color: '#eab308',
      lineStyle: 'solid',
      direction: 'forward',
      thickness: 2
    }
  }
]

// ============================================================================
// 4 PROGRESSIVE BOOK I–III SESSION TIMELINE SNAPSHOTS
// ============================================================================

function cloneNodes(nodes: DndNode[]): DndNode[] {
  return nodes.map((n) => ({
    ...n,
    position: { ...n.position },
    data: {
      ...n.data,
      dndFields: n.data.dndFields ? { ...n.data.dndFields } : undefined,
      statusIcons: n.data.statusIcons ? [...n.data.statusIcons] : undefined,
      aliases: n.data.aliases ? [...n.data.aliases] : undefined,
      tags: n.data.tags ? [...n.data.tags] : undefined,
      customPorts: n.data.customPorts ? n.data.customPorts.map((p) => ({ ...p })) : undefined
    }
  }))
}

function cloneEdges(edges: DndEdge[]): DndEdge[] {
  return edges.map((e) => ({
    ...e,
    data: e.data
      ? {
          ...e.data,
          waypoints: e.data.waypoints ? e.data.waypoints.map((w) => ({ ...w })) : undefined,
          labelPos: e.data.labelPos ? { ...e.data.labelPos } : undefined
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
  nodeOverrides: Record<string, Partial<DndNode['data']>>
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

  // Keep only edges whose endpoints (including proxy- chains) exist in this snapshot
  const validIds = new Set(snapNodes.map((n) => n.id))
  const snapEdges: DndEdge[] = []
  let added = true
  while (added) {
    added = false
    for (const edge of DUNE_EDGES) {
      if (validIds.has(`proxy-${edge.id}`)) continue
      if (validIds.has(edge.source) && validIds.has(edge.target)) {
        snapEdges.push(cloneEdges([edge])[0])
        validIds.add(`proxy-${edge.id}`)
        added = true
      }
    }
  }

  return {
    id,
    title,
    sessionNumber,
    summary,
    createdAt,
    playerVisible: true,
    nodes: snapNodes,
    edges: snapEdges,
    subMaps: DUNE_SUB_MAPS
  }
}

const ALL_DUNE_NODE_IDS = new Set(DUNE_NODES.map((n) => n.id))

const S1_EXCLUDE = new Set([
  'dune-battle',
  'dune-alia',
  'dune-fedaykin',
  'dune-water-life',
  'dune-atomics',
  'dune-irulan',
  'dune-fenring',
  'dune-salusa',
  'dune-feyd',
  'dune-secret-lineage'
])

const S2_EXCLUDE = new Set([
  'dune-battle',
  'dune-alia',
  'dune-fedaykin',
  'dune-water-life',
  'dune-atomics',
  'dune-irulan',
  'dune-fenring'
])

const S3_EXCLUDE = new Set(['dune-battle', 'dune-atomics', 'dune-irulan', 'dune-fenring'])

export const DUNE_SNAPSHOTS: CampaignSnapshot[] = [
  buildDuneSnapshot(
    'snap-dune-1',
    1,
    'Book I: Arrival on Arrakis',
    'House Atreides lands at Arrakeen under Imperial decree. Duke Leto, Duncan, Thufir, Gurney, Dr. Yueh, and Liet-Kynes are alive—while Baron Harkonnen’s trap waits in the dark.',
    '2026-01-10T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !S1_EXCLUDE.has(id))),
    {
      'dune-leto': {
        statusIcons: ['Crown', 'Shield'],
        dndFields: { disposition: 'Allied' }
      },
      'dune-duncan': {
        statusIcons: ['Sword', 'Shield'],
        dndFields: { disposition: 'Allied' }
      },
      'dune-yueh': {
        statusIcons: ['Heart'],
        dndFields: { disposition: 'Friendly' }
      },
      'dune-thufir': {
        statusIcons: ['Book', 'Shield'],
        dndFields: { disposition: 'Allied' }
      },
      'dune-kynes': {
        statusIcons: ['TreePine', 'Compass'],
        dndFields: { disposition: 'Neutral' }
      },
      'dune-piter': {
        statusIcons: ['Eye'],
        dndFields: { disposition: 'Hostile' }
      },
      'dune-paul': {
        label: 'Paul Atreides',
        statusIcons: ['Crown', 'Sparkles']
      }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-2',
    2,
    'Book I: The Harkonnen Betrayal',
    'Dr. Yueh drops Arrakeen’s shields. Duke Leto’s poison tooth kills Piter de Vries; Duncan falls holding the testing-station door; Paul and Jessica vanish into the desert storm.',
    '2026-01-24T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !S2_EXCLUDE.has(id))),
    {
      'dune-thufir': {
        statusIcons: ['Book', 'Lock'],
        dndFields: { disposition: 'Suspicious' }
      },
      'dune-paul': {
        label: 'Paul Atreides (Exiled)',
        statusIcons: ['Eye', 'Footprints']
      }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-3',
    3,
    'Book II: Desert Exile & Muad’Dib',
    'Stilgar welcomes Paul and Jessica into Sietch Tabr. Jessica survives the Water of Life, Alia is born pre-awakened, and Fedaykin raids bleed Beast Rabban dry.',
    '2026-02-14T19:00:00.000Z',
    new Set([...ALL_DUNE_NODE_IDS].filter((id) => !S3_EXCLUDE.has(id))),
    {
      'dune-thufir': {
        statusIcons: ['Book', 'Lock'],
        dndFields: { disposition: 'Suspicious' }
      }
    }
  ),
  buildDuneSnapshot(
    'snap-dune-4',
    4,
    'Book III: Eve of the Battle of Arrakeen',
    'Emperor Shaddam IV lands five Sardaukar legions at Arrakeen. Gurney Halleck reunites with Paul, Family Atomics target the Shield Wall, and the great Coriolis storm gathers.',
    '2026-03-01T19:00:00.000Z',
    ALL_DUNE_NODE_IDS,
    {}
  )
]

export interface ShowcaseCampaignBundle {
  id: 'hobbit' | 'dune'
  campaignTitle: string
  canvasTheme: CanvasTheme
  nodes: DndNode[]
  edges: DndEdge[]
  subMaps: Record<string, SubMapDocument>
  connectionPresets: ConnectionPreset[]
  customEntityTypes: CustomEntityType[]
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
  cameraBookmarks: DUNE_CAMERA_BOOKMARKS,
  snapshots: DUNE_SNAPSHOTS
}
