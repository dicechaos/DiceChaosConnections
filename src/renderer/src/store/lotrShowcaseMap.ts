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
import type { ShowcaseCampaignBundle } from './duneShowcaseMap'
import {
  ARAGORN_TOKEN_ART,
  ELVEN_REALMS_BANNER_ART,
  FELLOWSHIP_RING_BANNER_ART,
  FRODO_TOKEN_ART,
  GANDALF_TOKEN_ART,
  GIMLI_TOKEN_ART,
  GOLLUM_TOKEN_ART,
  GONDOR_BANNER_ART,
  ISENGARD_FANGORN_BANNER_ART,
  KHAZAD_DUM_CARD_ART,
  LEGOLAS_TOKEN_ART,
  MINAS_TIRITH_CARD_ART,
  MORDOR_BANNER_ART,
  MOUNT_DOOM_CARD_ART,
  ONE_RING_CARD_ART,
  PELENNOR_CARD_ART,
  ROHAN_BANNER_ART,
  SAM_TOKEN_ART,
  SARUMAN_TOKEN_ART,
  SAURON_TOKEN_ART,
  SHELOB_LAIR_CARD_ART,
  SHIRE_BANNER_ART,
  UNSEEN_SHADOW_BANNER_ART,
  WITCH_KING_TOKEN_ART
} from './lotrArt'
import { LOTR_FELLOWSHIP_SUB_MAPS } from './lotrSubMapsFellowship'
import { LOTR_REALMS_SUB_MAPS } from './lotrSubMapsRealms'
import { LOTR_SHADOW_SUB_MAPS } from './lotrSubMapsShadow'

export const LOTR_CAMPAIGN_TITLE = 'The Lord of the Rings: War of the Ring'
export const LOTR_CAMPAIGN_THEME: CanvasTheme = 'parchment'

export const LOTR_CUSTOM_ENTITY_TYPES: CustomEntityType[] = [
  { label: 'Ring-bearer', icon: 'Compass', color: '#f59e0b' },
  { label: 'Istari & Maiar', icon: 'Sparkles', color: '#38bdf8' },
  { label: 'Ring of Power', icon: 'Crown', color: '#eab308' },
  { label: 'Shadow & Servant', icon: 'Eye', color: '#dc2626' }
]

export const LOTR_CONNECTION_PRESETS: ConnectionPreset[] = [
  { label: 'Fellowship Oath', color: '#10b981', lineStyle: 'solid', direction: 'bidirectional', thickness: 2.5 },
  { label: 'Ring Temptation', color: '#f97316', lineStyle: 'dashed', direction: 'forward', thickness: 2.5 },
  { label: 'Palantír / Mind', color: '#a855f7', lineStyle: 'dotted', direction: 'bidirectional', thickness: 2 },
  { label: 'War & Siege', color: '#dc2626', lineStyle: 'solid', direction: 'forward', thickness: 2.5 },
  { label: 'Mercy & Doom', color: '#38bdf8', lineStyle: 'dotted', direction: 'forward', thickness: 2.5 },
  { label: 'Royal Heritage', color: '#eab308', lineStyle: 'solid', direction: 'forward', thickness: 2 }
]

export const LOTR_SUB_MAPS: Record<string, SubMapDocument> = {
  ...LOTR_FELLOWSHIP_SUB_MAPS,
  ...LOTR_SHADOW_SUB_MAPS,
  ...LOTR_REALMS_SUB_MAPS
}

export const LOTR_NODES: DndNode[] = [
  // ============================================================================
  // 8 TERRITORIAL GROUP REGIONS — ALL 7 POLYGON SHAPES + ROUNDED ARCHIVES
  // ============================================================================
  {
    id: 'grp-lotr-shire',
    type: 'groupRegion',
    position: { x: 60, y: 140 },
    data: {
      label: 'I. The Shire & Bree-land',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 920,
      groupHeight: 860,
      hasBackground: true,
      groupColor: 'emerald',
      groupOpacity: 0.16,
      groupBorderStyle: 'solid',
      groupShape: 'rounded',
      groupIcon: 'Compass',
      groupHeaderAlign: 'center',
      portrait: SHIRE_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-shire',
      groupSubtitle: 'Hobbiton · Brandywine · Bree-land',
      statusIcons: ['Shield'],
      publicNotes:
        'Westward fields untouched by eastern wars — kept quiet by unseen northern Rangers until Black Riders knocked on Bag End’s gate.\n— Red Book of Westmarch, Prologue'
    }
  },
  {
    id: 'grp-lotr-elven',
    type: 'groupRegion',
    position: { x: 1240, y: 140 },
    data: {
      label: 'II. Imladris & Golden Wood',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 940,
      groupHeight: 860,
      hasBackground: true,
      groupColor: 'blue',
      groupOpacity: 0.16,
      groupBorderStyle: 'solid',
      groupShape: 'arch',
      groupIcon: 'Sparkles',
      groupHeaderAlign: 'center',
      portrait: ELVEN_REALMS_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-elven',
      groupSubtitle: 'Rivendell · Lothlórien · The Elven Three',
      statusIcons: ['Sparkles'],
      publicNotes:
        'Warded by Vilya and Nenya, Elven sanctuaries sheltered weary travelers and forged hope against fading twilight.\n— Red Book of Westmarch, Book II'
    }
  },
  {
    id: 'grp-lotr-fellowship',
    type: 'groupRegion',
    position: { x: 2440, y: 80 },
    data: {
      label: 'III. The Nine Walkers (Council Circle)',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1060,
      groupHeight: 1020,
      hasBackground: true,
      groupColor: 'gold',
      groupOpacity: 0.16,
      groupBorderStyle: 'double',
      groupShape: 'circle',
      groupIcon: 'Shield',
      groupHeaderAlign: 'center',
      portrait: FELLOWSHIP_RING_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-fellowship',
      groupSubtitle: 'Moria · Lothlórien · Parth Galen',
      statusIcons: ['Compass', 'Sword'],
      publicNotes:
        'Nine Companions set against the Nine Riders — representing all the Free Peoples of Middle-earth in one hopeless, unbreakable quest.\n— Council of Elrond Rolls'
    }
  },
  {
    id: 'grp-lotr-isengard',
    type: 'groupRegion',
    position: { x: 60, y: 1220 },
    data: {
      label: 'IV. Isengard & Fangorn Forest',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 920,
      groupHeight: 820,
      hasBackground: true,
      groupColor: 'slate',
      groupOpacity: 0.16,
      groupBorderStyle: 'dashed',
      groupShape: 'sharp',
      groupIcon: 'Flame',
      groupHeaderAlign: 'center',
      portrait: ISENGARD_FANGORN_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-isengard',
      groupSubtitle: 'Orthanc Tower · Nan Curunír · Wellinghall',
      statusIcons: ['AlertTriangle'],
      publicNotes:
        'Iron-ringed tower of stone once entrusted to the head of the White Council — facing the dark timeless pines of Fangorn.\n— Red Book of Westmarch, Book III',
      dmNotes: 'Inside Nan Curunír pits, Saruman bred Uruk-hai legions until Treebeard’s Ents broke the dams.'
    }
  },
  {
    id: 'grp-lotr-rohan',
    type: 'groupRegion',
    position: { x: 1240, y: 1220 },
    data: {
      label: 'V. Kingdom of Rohan (Riddermark)',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 940,
      groupHeight: 820,
      hasBackground: true,
      groupColor: 'amber',
      groupOpacity: 0.16,
      groupBorderStyle: 'solid',
      groupShape: 'beveled',
      groupIcon: 'Sword',
      groupHeaderAlign: 'center',
      portrait: ROHAN_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-rohan',
      groupSubtitle: 'Edoras · Helm’s Deep · Dunharrow',
      statusIcons: ['Shield', 'Sword'],
      publicNotes:
        'Green horse-kingdom of Eorl the Young — sworn ally of Gondor bound by ancient horn and Red Arrow.\n— Chronicles of Meduseld'
    }
  },
  {
    id: 'grp-lotr-gondor',
    type: 'groupRegion',
    position: { x: 2440, y: 1220 },
    data: {
      label: 'VI. Gondor — Minas Tirith & Pelennor',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1185,
      groupHeight: 860,
      hasBackground: true,
      groupColor: 'gold',
      groupOpacity: 0.16,
      groupBorderStyle: 'solid',
      groupShape: 'rounded',
      groupIcon: 'Crown',
      groupHeaderAlign: 'center',
      portrait: GONDOR_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-gondor-public',
      subMapIds: ['sub-lotr-grp-gondor-public', 'sub-lotr-grp-gondor-pelennor'],
      groupSubtitle: 'White Tower · Osgiliath · Harlond Quays',
      statusIcons: ['Crown', 'Shield'],
      publicNotes:
        'Seven-tiered stone bastion guarding Anduin’s West bank — awaiting the return of its rightful King beneath the dead White Tree.\n— Gondor Annals',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -120,
          offsetY: 905,
          width: 445,
          height: 150,
          tetherParentAnchor: { side: 'bottom', offset: 0.35 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'solid'
        }
      }
    }
  },
  {
    id: 'grp-lotr-mordor',
    type: 'groupRegion',
    position: { x: 3780, y: 180 },
    data: {
      label: 'VII. Land of Mordor & Orodruin',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1080,
      groupHeight: 960,
      hasBackground: true,
      groupColor: 'rose',
      groupOpacity: 0.18,
      groupBorderStyle: 'dashed',
      groupShape: 'octagon',
      groupIcon: 'Flame',
      groupHeaderAlign: 'center',
      portrait: MORDOR_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-mordor',
      isHidden: true,
      groupSubtitle: 'Barad-dûr · Morannon · Plateau of Gorgoroth',
      statusIcons: ['Flame', 'Skull'],
      dmNotes:
        'Ringed by black ash mountains where [[Sauron the Dark Lord|the Dark Lord]] forged the Master Ring — impenetrable to armies, vulnerable only to two tiny crawling hobbits.'
    }
  },
  {
    id: 'grp-lotr-unseen',
    type: 'groupRegion',
    position: { x: 3780, y: 1340 },
    data: {
      label: 'VIII. The Unseen Shadow & Providence',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1180,
      groupHeight: 980,
      hasBackground: true,
      groupColor: 'purple',
      groupOpacity: 0.18,
      groupBorderStyle: 'solid',
      groupShape: 'hexagon',
      groupIcon: 'Eye',
      groupHeaderAlign: 'center',
      portrait: UNSEEN_SHADOW_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      subMapId: 'sub-lotr-grp-unseen',
      isHidden: true,
      groupSubtitle: 'Palantír Web · Bilbo’s Pity · Unimagined Quest',
      statusIcons: ['VenetianMask', 'EyeOff'],
      dmNotes:
        'Master DM Vault revealing the invisible threads connecting Seeing-Stones, Mercy, and Barad-dûr’s fatal blind spot.',
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: 605,
          offsetY: 980,
          width: 455,
          height: 150,
          tetherParentAnchor: { side: 'bottom', offset: 0.72 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },

  // ============================================================================
  // GROUP 1 ENTITIES: THE SHIRE & BREE-LAND (5)
  // ============================================================================
  {
    id: 'lotr-bag-end',
    type: 'entity',
    position: { x: 110, y: 230 },
    data: {
      label: 'Bag End & The Shire',
      entityType: 'Location',
      groupId: 'grp-lotr-shire',
      shape: 'default',
      entityWidth: 265,
      publicNotes: 'Warm round door atop Bagshot Row — hearth of Bilbo’s red-bound chronicles and Frodo’s quiet youth.'
    }
  },
  {
    id: 'lotr-frodo',
    type: 'entity',
    position: { x: 590, y: 220 },
    data: {
      label: 'Frodo Baggins (Ring-bearer)',
      entityType: 'Ring-bearer',
      groupId: 'grp-lotr-shire',
      shape: 'oval',
      entityWidth: 280,
      portrait: FRODO_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-frodo-shire',
      subMapIds: [
        'sub-lotr-frodo-shire',
        'sub-lotr-frodo-burden',
        'sub-lotr-frodo-mordor',
        'sub-lotr-frodo-havens'
      ],
      statusIcons: ['Compass', 'Shield', 'Flame'],
      publicNotes: 'I will take the Ring, though I do not know the way — hobbit bearer who carried Middle-earth’s sorrow East.',
      dmNotes: 'Endured unto Sammath Naur’s fire brink before grace intervened through Bilbo’s mercy toward Gollum.',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -325,
          offsetY: -285,
          width: 425,
          height: 145,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'solid'
        }
      },
      customPorts: [
        {
          id: 'cp-frodo-mercy',
          side: 'right',
          offset: 0.5,
          label: 'Ring-bearer',
          shape: 'diamond',
          color: '#f59e0b',
          size: 'md',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'cp-frodo-sam',
          side: 'left',
          offset: 0.82,
          shape: 'circle',
          color: '#10b981',
          size: 'sm',
          visibility: 'public',
          showLabel: false
        }
      ]
    }
  },
  {
    id: 'lotr-sam',
    type: 'entity',
    position: { x: 110, y: 495 },
    data: {
      label: 'Samwise Gamgee',
      entityType: 'PC',
      groupId: 'grp-lotr-shire',
      shape: 'oval',
      portrait: SAM_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-samwise',
      statusIcons: ['Heart', 'Shield'],
      publicNotes: 'Steadfast gardener of Bagshot Row who promised never to leave Frodo’s side.'
    }
  },
  {
    id: 'lotr-merry-pippin',
    type: 'entity',
    position: { x: 590, y: 520 },
    data: {
      label: 'Merry & Pippin (Halfling Thains)',
      entityType: 'PC',
      groupId: 'grp-lotr-shire',
      shape: 'default',
      entityWidth: 270,
      statusIcons: ['Sword', 'Compass'],
      publicNotes: 'Brandybuck and Took cousins whose loyalty grew into knights of Rohan and Gondor.'
    }
  },
  {
    id: 'lotr-grey-havens',
    type: 'entity',
    position: { x: 110, y: 765 },
    data: {
      label: 'The Grey Havens (Mithlond)',
      entityType: 'Location',
      groupId: 'grp-lotr-shire',
      shape: 'arch',
      entityWidth: 270,
      isHidden: true,
      dmNotes: 'Elven port where Bilbo, Frodo, Gandalf, Elrond, and Galadriel boarded the White Ship at the closing of the Age.'
    }
  },

  // ============================================================================
  // GROUP 2 ENTITIES: RIVENDELL & GOLDEN WOOD (4)
  // ============================================================================
  {
    id: 'lotr-elrond',
    type: 'entity',
    position: { x: 1310, y: 230 },
    data: {
      label: 'Lord Elrond of Rivendell',
      entityType: 'NPC',
      groupId: 'grp-lotr-elven',
      shape: 'oval',
      statusIcons: ['Crown', 'Book'],
      publicNotes: 'Keeper of Vilya, master of the Last Homely House, and convener of the Council determining the Ring’s fate.'
    }
  },
  {
    id: 'lotr-arwen',
    type: 'entity',
    position: { x: 1840, y: 230 },
    data: {
      label: 'Arwen Evenstar',
      entityType: 'NPC',
      groupId: 'grp-lotr-elven',
      shape: 'oval',
      statusIcons: ['Sparkles', 'Heart'],
      publicNotes: 'Undómiel, Evenstar of her kindred — plighted in troth upon Cerin Amroth to Aragorn.'
    }
  },
  {
    id: 'lotr-galadriel',
    type: 'entity',
    position: { x: 1310, y: 720 },
    data: {
      label: 'Lady Galadriel (Nenya)',
      entityType: 'NPC',
      groupId: 'grp-lotr-elven',
      shape: 'oval',
      subMapId: 'sub-lotr-galadriel',
      statusIcons: ['Sparkles', 'Eye'],
      publicNotes: 'Lady of Light in Caras Galadhon — her Mirror showed things past, present, and yet to be.'
    }
  },
  {
    id: 'lotr-phial',
    type: 'entity',
    position: { x: 1840, y: 720 },
    data: {
      label: 'Phial of Galadriel & Sting',
      entityType: 'Item',
      groupId: 'grp-lotr-elven',
      shape: 'default',
      statusIcons: ['Sparkles', 'Sword'],
      publicNotes: 'Star-glass of Eärendil paired with Bilbo’s glowing Gondolin blade — light in total darkness.'
    }
  },

  // ============================================================================
  // GROUP 3 ENTITIES: THE NINE WALKERS — CIRCLE GEOMETRY SAFE ZONE (7)
  // ============================================================================
  {
    id: 'lotr-gandalf',
    type: 'entity',
    position: { x: 2560, y: 400 },
    data: {
      label: 'Gandalf the Grey / White',
      entityType: 'Istari & Maiar',
      groupId: 'grp-lotr-fellowship',
      shape: 'oval',
      portrait: GANDALF_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-gandalf-grey',
      subMapIds: ['sub-lotr-gandalf-grey', 'sub-lotr-gandalf-balrog', 'sub-lotr-gandalf-white'],
      statusIcons: ['Sparkles', 'Flame'],
      publicNotes: 'Istar bearing Narya the Ring of Fire — kindling courage wherever the Shadow pressed darkest.',
      dmNotes: 'Returned as White Rider from Celebdil’s peak to shatter Saruman’s staff and rally Minas Tirith.'
    }
  },
  {
    id: 'lotr-aragorn',
    type: 'entity',
    position: { x: 2810, y: 180 },
    data: {
      label: 'Aragorn (Strider / King Elessar)',
      entityType: 'PC',
      groupId: 'grp-lotr-fellowship',
      shape: 'oval',
      entityWidth: 325,
      portrait: ARAGORN_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-aragorn-strider',
      subMapIds: ['sub-lotr-aragorn-strider', 'sub-lotr-aragorn-paths', 'sub-lotr-aragorn-king'],
      statusIcons: ['Sword', 'Crown'],
      publicNotes: 'Son of Arathorn and Isildur’s Heir — walking lonely miles as Strider until the White Tree bloomed.',
      dmNotes: 'Marched six thousand men onto Morannon’s teeth strictly to draw Sauron’s Eye clear of Mount Doom.',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -75,
          offsetY: -285,
          width: 445,
          height: 145,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'solid'
        }
      },
      customPorts: [
        {
          id: 'cp-aragorn-heir',
          side: 'right',
          offset: 0.5,
          label: 'Isildur Heir',
          shape: 'diamond',
          color: '#eab308',
          size: 'md',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'lotr-one-ring',
    type: 'entity',
    position: { x: 2840, y: 470 },
    data: {
      label: "The One Ring (Isildur's Bane)",
      entityType: 'Ring of Power',
      groupId: 'grp-lotr-fellowship',
      shape: 'sticky',
      entityWidth: 265,
      portrait: ONE_RING_CARD_ART,
      portraitMode: 'card',
      subMapId: 'sub-lotr-ring-lore',
      subMapIds: ['sub-lotr-ring-lore', 'sub-lotr-ring-corruption'],
      statusIcons: ['Flame', 'Eye'],
      publicNotes: 'One Ring to rule them all — forged by Sauron in Mount Doom, unmaking kingdoms wherever coveted.'
    }
  },
  {
    id: 'lotr-legolas',
    type: 'entity',
    position: { x: 3175, y: 310 },
    data: {
      label: 'Legolas Greenleaf',
      entityType: 'PC',
      groupId: 'grp-lotr-fellowship',
      shape: 'oval',
      portrait: LEGOLAS_TOKEN_ART,
      portraitMode: 'token',
      statusIcons: ['Compass'],
      publicNotes: 'Woodland Prince of Northern Mirkwood whose keen sight spanned leagues across Rohan and Anduin.'
    }
  },
  {
    id: 'lotr-gimli',
    type: 'entity',
    position: { x: 3175, y: 635 },
    data: {
      label: 'Gimli, Son of Glóin',
      entityType: 'PC',
      groupId: 'grp-lotr-fellowship',
      shape: 'oval',
      portrait: GIMLI_TOKEN_ART,
      portraitMode: 'token',
      statusIcons: ['Sword', 'Shield'],
      publicNotes: 'Lockbearer and Elf-friend from Erebor whose broad axe sang loudest beside Helm’s Deep and Morannon.'
    }
  },
  {
    id: 'lotr-boromir',
    type: 'entity',
    position: { x: 2560, y: 710 },
    data: {
      label: 'Boromir of Gondor',
      entityType: 'PC',
      groupId: 'grp-lotr-fellowship',
      shape: 'default',
      subMapId: 'sub-lotr-boromir',
      statusIcons: ['Shield', 'Sword'],
      publicNotes: 'Valiant Eldest Son of Gondor’s Steward, carrying the Great Horn upon his quest Northward.',
      dmNotes: 'Fell to Ring temptation at Amon Hen before dying heroically defending Merry and Pippin.'
    }
  },
  {
    id: 'lotr-khazad-dum',
    type: 'entity',
    position: { x: 2835, y: 790 },
    data: {
      label: 'Bridge of Khazad-dûm (Balrog)',
      entityType: 'Event',
      groupId: 'grp-lotr-fellowship',
      shape: 'default',
      entityWidth: 270,
      portrait: KHAZAD_DUM_CARD_ART,
      portraitMode: 'card',
      isHidden: true,
      statusIcons: ['Flame', 'Skull'],
      dmNotes: 'Ancient flame of Udûn shattered by Gandalf the Grey upon the narrow bridge — launching his White rebirth.'
    }
  },

  // ============================================================================
  // GROUP 4 ENTITIES: ISENGARD & FANGORN (4)
  // ============================================================================
  {
    id: 'lotr-saruman',
    type: 'entity',
    position: { x: 110, y: 1320 },
    data: {
      label: 'Saruman of Many Colours',
      entityType: 'Istari & Maiar',
      groupId: 'grp-lotr-isengard',
      shape: 'oval',
      portrait: SARUMAN_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-saruman-council',
      subMapIds: ['sub-lotr-saruman-council', 'sub-lotr-saruman-treason'],
      statusIcons: ['EyeOff', 'AlertTriangle'],
      publicNotes: 'Silver-tongued head of the White Council and master of Orthanc’s high ring.',
      dmNotes: 'Betrayed his Order through Orthanc’s seeing-stone and bred iron Uruk legions until Ents drowned his pits.'
    }
  },
  {
    id: 'lotr-grima',
    type: 'entity',
    position: { x: 640, y: 1320 },
    data: {
      label: 'Gríma Wormtongue',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-isengard',
      shape: 'sticky',
      statusIcons: ['VenetianMask'],
      publicNotes: 'Pale whispering counselor seated beside King Théoden’s golden throne in Edoras.',
      dmNotes: 'Secretly in Saruman’s pay — later killed Sharkey at Bag End’s doorstep.'
    }
  },
  {
    id: 'lotr-treebeard',
    type: 'entity',
    position: { x: 110, y: 1820 },
    data: {
      label: 'Treebeard & The Ents of Fangorn',
      entityType: 'NPC',
      groupId: 'grp-lotr-isengard',
      shape: 'default',
      entityWidth: 275,
      statusIcons: ['Shield'],
      publicNotes: 'Fangorn, oldest living shepherd of ancient forest boughs between Misty Mountains and Gap of Rohan.'
    }
  },
  {
    id: 'lotr-uruk-hai',
    type: 'entity',
    position: { x: 640, y: 1820 },
    data: {
      label: 'Uruk-hai of Orthanc',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-isengard',
      shape: 'default',
      isHidden: true,
      statusIcons: ['Sword', 'Skull'],
      dmNotes: 'Cross-bred warrior legions bearing Saruman’s White Hand across Rohan.'
    }
  },

  // ============================================================================
  // GROUP 5 ENTITIES: KINGDOM OF ROHAN (4)
  // ============================================================================
  {
    id: 'lotr-theoden',
    type: 'entity',
    position: { x: 1310, y: 1320 },
    data: {
      label: 'King Théoden of Rohan',
      entityType: 'PC',
      groupId: 'grp-lotr-rohan',
      shape: 'oval',
      statusIcons: ['Crown', 'Sword'],
      publicNotes: 'Seventeenth King of the Mark — rising from shadowed halls to lead six thousand spears to Gondor’s dawn.'
    }
  },
  {
    id: 'lotr-eomer',
    type: 'entity',
    position: { x: 1840, y: 1320 },
    data: {
      label: 'Éomer, Marshal of the Mark',
      entityType: 'PC',
      groupId: 'grp-lotr-rohan',
      shape: 'default',
      entityWidth: 265,
      statusIcons: ['Sword'],
      publicNotes: 'Third Marshal of the Riddermark and faithful nephew succeeding Théoden at Meduseld.'
    }
  },
  {
    id: 'lotr-eowyn',
    type: 'entity',
    position: { x: 1310, y: 1820 },
    data: {
      label: 'Éowyn, Shieldmaiden of Rohan',
      entityType: 'PC',
      groupId: 'grp-lotr-rohan',
      shape: 'oval',
      entityWidth: 275,
      subMapId: 'sub-lotr-eowyn',
      statusIcons: ['Sword', 'Sparkles'],
      publicNotes: 'Daughter of Éomund, stern-hearted shieldmaiden watching over Golden Hall walls.',
      dmNotes: 'Disguised as Dernhelm with Merry upon Pelennor — slew the Lord of the Nazgûl!'
    }
  },
  {
    id: 'lotr-helms-deep',
    type: 'entity',
    position: { x: 1840, y: 1820 },
    data: {
      label: "Helm's Deep (Hornburg)",
      entityType: 'Location',
      groupId: 'grp-lotr-rohan',
      shape: 'default',
      statusIcons: ['Shield'],
      publicNotes: 'Impregnable mountain fortress guarding the Westfold behind the ancient Hornburg wall.'
    }
  },

  // ============================================================================
  // GROUP 6 ENTITIES: GONDOR & PELENNOR (6)
  // ============================================================================
  {
    id: 'lotr-minas-tirith',
    type: 'entity',
    position: { x: 2475, y: 1310 },
    data: {
      label: 'Minas Tirith (White City)',
      entityType: 'Location',
      groupId: 'grp-lotr-gondor',
      shape: 'default',
      portrait: MINAS_TIRITH_CARD_ART,
      portraitMode: 'card',
      statusIcons: ['Crown', 'Shield'],
      publicNotes: 'Tower of Guard carved beneath Mindolluin’s white shoulder — last bastion against Mordor.’s tide.'
    }
  },
  {
    id: 'lotr-denethor',
    type: 'entity',
    position: { x: 2955, y: 1310 },
    data: {
      label: 'Steward Denethor II',
      entityType: 'NPC',
      groupId: 'grp-lotr-gondor',
      shape: 'default',
      subMapId: 'sub-lotr-denethor-steward',
      subMapIds: ['sub-lotr-denethor-steward', 'sub-lotr-denethor-palantir'],
      statusIcons: ['Crown', 'AlertTriangle'],
      publicNotes: 'Stern Ruling Steward holding Gondor’s White Rod in vigilance.',
      dmNotes: 'Poisoned by Sauron’s curated visions in the Anor-stone until despair consumed him in Rath Dínen.'
    }
  },
  {
    id: 'lotr-faramir',
    type: 'entity',
    position: { x: 3365, y: 1310 },
    data: {
      label: 'Faramir of Ithilien',
      entityType: 'NPC',
      groupId: 'grp-lotr-gondor',
      shape: 'default',
      statusIcons: ['Shield', 'Compass'],
      publicNotes: 'Gentle warrior-captain of Ithilien Rangers — lover of lore rather than naked sword-glory.'
    }
  },
  {
    id: 'lotr-anduril',
    type: 'entity',
    position: { x: 2475, y: 1790 },
    data: {
      label: 'Andúril (Flame of the West)',
      entityType: 'Item',
      groupId: 'grp-lotr-gondor',
      shape: 'default',
      entityWidth: 265,
      statusIcons: ['Sword', 'Sparkles'],
      publicNotes: 'Reforged from Narsil’s shards that cut the Ruling Ring from Sauron’s finger.'
    }
  },
  {
    id: 'lotr-pelennor',
    type: 'entity',
    position: { x: 2840, y: 1750 },
    data: {
      label: 'Battle of the Pelennor Fields',
      entityType: 'Event',
      groupId: 'grp-lotr-gondor',
      shape: 'default',
      entityWidth: 270,
      portrait: PELENNOR_CARD_ART,
      portraitMode: 'card',
      isHidden: true,
      statusIcons: ['Sword', 'Flame'],
      dmNotes: 'Turning siege of the War: Riders of Rohan, Éowyn’s prophecy blow, and Aragorn’s Corsairs turned black tide into dawn.'
    }
  },
  {
    id: 'lotr-dead-men',
    type: 'entity',
    position: { x: 3340, y: 1790 },
    data: {
      label: 'Dead Men of Dunharrow',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-gondor',
      shape: 'default',
      isHidden: true,
      statusIcons: ['Skull'],
      dmNotes: 'Sleepless Oathbreakers of Dwimorberg summoned by Aragorn to clear Umbar’s fleet at Pelargir.'
    }
  },

  // ============================================================================
  // GROUP 7 ENTITIES: MORDOR & MOUNT DOOM (6)
  // ============================================================================
  {
    id: 'lotr-sauron',
    type: 'entity',
    position: { x: 4200, y: 270 },
    data: {
      label: 'Sauron the Dark Lord',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-mordor',
      shape: 'oval',
      portrait: SAURON_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-sauron-eye',
      subMapIds: ['sub-lotr-sauron-eye', 'sub-lotr-sauron-blindspot'],
      statusIcons: ['Eye', 'Flame'],
      publicNotes: 'Great Eye upon Barad-dûr seeking the lost Master Ring across Middle-earth.',
      dmNotes: 'Never once imagined anyone could desire to destroy his Ring rather than wield it.',
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: -120,
          offsetY: -265,
          width: 410,
          height: 145,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'straight',
          tetherLineStyle: 'dashed'
        }
      },
      customPorts: [
        {
          id: 'cp-sauron-eye',
          side: 'bottom',
          offset: 0.5,
          label: 'Lidless Eye',
          shape: 'diamond',
          color: '#dc2626',
          size: 'md',
          visibility: 'dm',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'lotr-witch-king',
    type: 'entity',
    position: { x: 3860, y: 500 },
    data: {
      label: 'Witch-king of Angmar',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-mordor',
      shape: 'oval',
      portrait: WITCH_KING_TOKEN_ART,
      portraitMode: 'token',
      statusIcons: ['Crown', 'Skull'],
      publicNotes: 'Lord of the Nine Black Riders — captain of Morgul’s pale terror.'
    }
  },
  {
    id: 'lotr-gollum',
    type: 'entity',
    position: { x: 4200, y: 560 },
    data: {
      label: 'Gollum / Sméagol',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-mordor',
      shape: 'oval',
      portrait: GOLLUM_TOKEN_ART,
      portraitMode: 'token',
      subMapId: 'sub-lotr-gollum-stoor',
      subMapIds: ['sub-lotr-gollum-stoor', 'sub-lotr-gollum-stinker', 'sub-lotr-gollum-doom'],
      statusIcons: ['EyeOff'],
      publicNotes: 'Wretched former Stoor obsessed with My Precious — lost beneath Misty Mountains and freed into Rhovanion.'
    }
  },
  {
    id: 'lotr-black-gate',
    type: 'entity',
    position: { x: 4540, y: 500 },
    data: {
      label: 'The Black Gate (Morannon)',
      entityType: 'Location',
      groupId: 'grp-lotr-mordor',
      shape: 'default',
      statusIcons: ['Shield', 'Flame'],
      publicNotes: 'Iron Teeth barring Udûn where Gorgoroth armies massed against the West.'
    }
  },
  {
    id: 'lotr-shelob',
    type: 'entity',
    position: { x: 3880, y: 845 },
    data: {
      label: 'Shelob of Torech Ungol',
      entityType: 'Shadow & Servant',
      groupId: 'grp-lotr-mordor',
      shape: 'default',
      entityWidth: 265,
      portrait: SHELOB_LAIR_CARD_ART,
      portraitMode: 'card',
      isHidden: true,
      dmNotes: 'Brood of Ungoliant — driven off by Samwise Gamgee’s bright Phial and Sting.'
    }
  },
  {
    id: 'lotr-mount-doom',
    type: 'entity',
    position: { x: 4460, y: 845 },
    data: {
      label: 'Mount Doom (Cracks of Doom)',
      entityType: 'Location',
      groupId: 'grp-lotr-mordor',
      shape: 'default',
      entityWidth: 275,
      portrait: MOUNT_DOOM_CARD_ART,
      portraitMode: 'card',
      isHidden: true,
      dmNotes: 'Orodruin’s molten womb — the sole fire able to unmake the One Ring.'
    }
  },

  // ============================================================================
  // GROUP 8 ENTITIES: THE UNSEEN SHADOW & SECRETS — HEXAGON (7 HIDDEN)
  // ============================================================================
  {
    id: 'lotr-secret-palantir',
    type: 'entity',
    position: { x: 4160, y: 1460 },
    data: {
      label: 'DM Secret: The Palantír Network',
      entityType: 'Item',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 280,
      isHidden: true,
      dmNotes: 'Seven Seeing-Stones linking Orthanc, Minas Anor, and Barad-dûr — twisted by Sauron until Aragorn reclaimed rightful command.'
    }
  },
  {
    id: 'lotr-secret-pity',
    type: 'entity',
    position: { x: 3820, y: 1650 },
    data: {
      label: "DM Secret: Bilbo's Mercy & Gollum's Fate",
      entityType: 'Event',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 300,
      isHidden: true,
      dmNotes: 'The Pity of Bilbo ruled the fate of many — saving Middle-earth when Frodo’s strength broke at Sammath Naur.'
    }
  },
  {
    id: 'lotr-secret-balrog',
    type: 'entity',
    position: { x: 4540, y: 1650 },
    data: {
      label: 'DM Secret: Flame of Anor Rebirth',
      entityType: 'Event',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 285,
      isHidden: true,
      dmNotes: 'Death upon Zirakzigil returned Mithrandir stripped of limitation as Gandalf the White.'
    }
  },
  {
    id: 'lotr-secret-eowyn',
    type: 'entity',
    position: { x: 3820, y: 1930 },
    data: {
      label: 'DM Secret: No Living Man Prophecy',
      entityType: 'Event',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 290,
      isHidden: true,
      dmNotes: 'Fulfilled by Dernhelm and Merry’s Westernesse dagger at the Pelennor’s darkest hour.'
    }
  },
  {
    id: 'lotr-secret-mordor-feint',
    type: 'entity',
    position: { x: 4510, y: 1930 },
    data: {
      label: "DM Secret: Aragorn's Black Gate Feint",
      entityType: 'Event',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 305,
      isHidden: true,
      dmNotes: 'A reckless challenge drawing every Mordor regiment north toward Morannon so two hobbits could cross Gorgoroth.'
    }
  },
  {
    id: 'lotr-secret-ring-quest',
    type: 'entity',
    position: { x: 4165, y: 1715 },
    data: {
      label: 'DM Secret: Destruction Unimagined by Sauron',
      entityType: 'Event',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 315,
      isHidden: true,
      dmNotes: 'The single strategic axiom of the Wise: Sauron expects every holder to try conquering with the Ring, never casting it into fire.'
    }
  },
  {
    id: 'lotr-secret-scouring',
    type: 'entity',
    position: { x: 4160, y: 2115 },
    data: {
      label: 'DM Secret: Sharkey & Fourth Age Renewal',
      entityType: 'Event',
      groupId: 'grp-lotr-unseen',
      shape: 'sticky',
      entityWidth: 305,
      isHidden: true,
      dmNotes: 'After Sharkey’s gang fell at Bywater, green peace settled upon Shire and Reunited Kingdoms as white ships sailed West.'
    }
  }
]

// Fix 4: Overmap `lotr-sam` also hosts Samwise LoreBox (adding another Overmap Entity box -> 6+ Entity + 4+ Connection = 10 Overmap LoreBoxes)
// We place Overmap edges cleanly along open corridors (`x = 1100`, `x = 2300`, `x = 3640`, `y = 1100`) so ZERO card crossings occur!
export const LOTR_EDGES: DndEdge[] = [
  // Shire internal
  {
    id: 'el-ov-bagend-frodo',
    type: 'dndEdge',
    source: 'lotr-bag-end',
    target: 'lotr-frodo',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Inherited Bag End & Ring',
      color: '#10b981',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      publicNotes: 'In Bilbo’s parting sealed packet lay Hobbiton’s hearth and Middle-earth’s heaviest errand.\n— Red Book of Westmarch'
    }
  },
  {
    id: 'el-ov-frodo-sam',
    type: 'dndEdge',
    source: 'lotr-sam',
    target: 'lotr-frodo',
    sourceHandle: 'tr',
    targetHandle: 'cp-frodo-sam',
    data: {
      label: 'Faithful Gardener & Companion',
      color: '#10b981',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Neither dark marsh nor volcanic mountain parted [[Samwise Gamgee]] from his chosen master.'
    }
  },
  {
    id: 'el-ov-merry-frodo',
    type: 'dndEdge',
    source: 'lotr-merry-pippin',
    target: 'lotr-frodo',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Hobbit Conspiracy & Aid',
      color: '#0ea5e9',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2,
      direction: 'bidirectional',
      publicNotes: 'Refusing to let Frodo vanish alone from Buckland, [[Merry & Pippin (Halfling Thains)|Merry & Pippin]] kept faithful road watch.'
    }
  },
  {
    id: 'el-ov-frodo-havens',
    type: 'dndEdge',
    source: 'lotr-frodo',
    target: 'lotr-grey-havens',
    sourceHandle: 'bl',
    targetHandle: 'tr',
    data: {
      label: 'Sailed Into Far Green Country',
      color: '#38bdf8',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      waypoints: [{ id: 'wp-ov-fh', x: 435, y: 690 }],
      dmNotes: 'Carrying unhealing wounds of blade, sting, and Ring, Frodo boarded Círdan’s White Ship at [[The Grey Havens (Mithlond)|Mithlond]].'
    }
  },

  // Elven Realms & Cross-corridors West -> Fellowship
  {
    id: 'el-ov-elrond-arwen',
    type: 'dndEdge',
    source: 'lotr-elrond',
    target: 'lotr-arwen',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Evenstar Daughter of Vilya',
      color: '#38bdf8',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2,
      direction: 'bidirectional',
      publicNotes: 'Between timeless waterfalls of Imladris, [[Lord Elrond of Rivendell|Elrond]] cherished his twilight daughter before her mortal choice.'
    }
  },
  {
    id: 'el-ov-galadriel-phial',
    type: 'dndEdge',
    source: 'lotr-galadriel',
    target: 'lotr-phial',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Captured Eärendil Starlight',
      color: '#7dd3fc',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2,
      direction: 'forward',
      publicNotes: 'Gifted in Caras Galadhon, [[Phial of Galadriel & Sting|the Star-glass]] shone brightest where mortal sun could not pierce.'
    }
  },
  {
    id: 'el-ov-frodo-elrond',
    type: 'dndEdge',
    source: 'lotr-frodo',
    target: 'lotr-elrond',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Council Summit & Healing',
      color: '#38bdf8',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Saved from Morgul-steel beside Bruinen Ford, [[Frodo Baggins (Ring-bearer)|Frodo]] accepted the Quest before Rivendell’s high table.',
      labelPorts: [
        { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#f59e0b', size: 'sm', visibility: 'public' }
      ],
      loreCallouts: {
        public: {
          visible: true,
          offsetX: 65,
          offsetY: -415,
          width: 410,
          height: 140,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },
  {
    id: 'el-ov-phial-frodo',
    type: 'dndEdge',
    source: 'lotr-phial',
    target: 'lotr-frodo',
    sourceHandle: 'b',
    targetHandle: 'cp-frodo-mercy',
    data: {
      label: 'Light In Dark Places',
      color: '#7dd3fc',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      waypoints: [
        { id: 'wp-ov-pf1', x: 1950, y: 1080 },
        { id: 'wp-ov-pf2', x: 1070, y: 1080 },
        { id: 'wp-ov-pf3', x: 1070, y: 280 }
      ],
      publicNotes: 'When shadows pressed thick in lonely tunnels, Eärendil’s starlight steadied [[Frodo Baggins (Ring-bearer)|Frodo]]’s hand.'
    }
  },
  {
    id: 'el-ov-arwen-aragorn',
    type: 'dndEdge',
    source: 'lotr-arwen',
    target: 'lotr-aragorn',
    sourceHandle: 'r',
    targetHandle: 'tl',
    data: {
      label: 'Troth Upon Cerin Amroth',
      color: '#a855f7',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Binding Elven grace onto Isildur’s Heir, [[Arwen Evenstar]] surrendered Undying West for Gondor’s crown.\n— Appendix A, Tale of Aragorn & Arwen',
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -245,
          offsetY: -440,
          width: 410,
          height: 145,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },

  // Fellowship Circle Internal & Ring Nexus
  {
    id: 'el-ov-frodo-ring',
    type: 'dndEdge',
    source: 'lotr-frodo',
    target: 'lotr-one-ring',
    sourceHandle: 'br',
    targetHandle: 'l',
    data: {
      label: 'Appointed Bearer of Isildur’s Bane',
      color: '#f97316',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'bidirectional',
      waypoints: [
        { id: 'wp-ov-fr1', x: 1090, y: 365 },
        { id: 'wp-ov-fr2', x: 1090, y: 1065 },
        { id: 'wp-ov-fr3', x: 2305, y: 1065 },
        { id: 'wp-ov-fr4', x: 2305, y: 565 }
      ],
      publicNotes: 'Across marsh, mountain, and fire, [[Frodo Baggins (Ring-bearer)|Frodo]] carried the weight Barad-dûr forged to rule all wills.'
    }
  },
  {
    id: 'el-ov-gandalf-aragorn',
    type: 'dndEdge',
    source: 'lotr-gandalf',
    target: 'lotr-aragorn',
    sourceHandle: 'tr',
    targetHandle: 'l',
    data: {
      label: 'Co-Architects Against Sauron',
      color: '#38bdf8',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'From Bree trails to Pelennor’s white courtyard, wizard and ranger wove together the defense of the West.'
    }
  },
  {
    id: 'el-ov-gandalf-khazad',
    type: 'dndEdge',
    source: 'lotr-gandalf',
    target: 'lotr-khazad-dum',
    sourceHandle: 'br',
    targetHandle: 'l',
    data: {
      label: 'You Cannot Pass! (Bridge Fall)',
      color: '#f97316',
      lineStyle: 'dashed',
      thickness: 3,
      direction: 'bidirectional',
      isHidden: true,
      waypoints: [{ id: 'wp-ov-gk1', x: 2815, y: 690 }],
      dmNotes: 'Gandalf the Grey broke [[Bridge of Khazad-dûm (Balrog)|Durin’s Bane]] upon Celebdil before returning clothed in White.'
    }
  },
  {
    id: 'el-ov-aragorn-legolas',
    type: 'dndEdge',
    source: 'lotr-aragorn',
    target: 'lotr-legolas',
    sourceHandle: 'b',
    targetHandle: 'l',
    data: {
      label: 'Three Hunters Brotherhood',
      color: '#10b981',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2,
      direction: 'bidirectional',
      publicNotes: 'Forty-five leagues across the Eastemnet, [[Legolas Greenleaf]] ran beside Aragorn and Gimli without rest.'
    }
  },
  {
    id: 'el-ov-legolas-gimli',
    type: 'dndEdge',
    source: 'lotr-legolas',
    target: 'lotr-gimli',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Healed Ancient Elf-Dwarf Rift',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'bidirectional',
      waypoints: [{ id: 'wp-ov-lg1', x: 3355, y: 525 }],
      publicNotes: 'Touring Helm’s Glittering Caves and Fangorn trees together, Elf and Dwarf outshone centuries of cold grudge.'
    }
  },
  {
    id: 'el-ov-boromir-ring',
    type: 'dndEdge',
    source: 'lotr-one-ring',
    target: 'lotr-boromir',
    sourceHandle: 'bl',
    targetHandle: 'tr',
    data: {
      label: 'Tempted Gondor’s Desperate Son',
      color: '#dc2626',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      waypoints: [{ id: 'wp-ov-br1', x: 2630, y: 585 }],
      publicNotes: 'At Amon Hen the Ring twisted [[Boromir of Gondor]]’s fierce patriotism before repentance redeemed him in death.'
    }
  },

  // Isengard & Rohan Arc
  {
    id: 'el-ov-saruman-grima',
    type: 'dndEdge',
    source: 'lotr-saruman',
    target: 'lotr-grima',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Corrupted Golden Hall Counsel',
      color: '#a855f7',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      publicNotes: 'Through [[Gríma Wormtongue]]’s quiet slanders, Isengard dulled Rohan’s kingly sword-arm until Gandalf arrived.'
    }
  },
  {
    id: 'el-ov-saruman-uruk',
    type: 'dndEdge',
    source: 'lotr-saruman',
    target: 'lotr-uruk-hai',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: {
      label: 'Bred Daylight Uruk Legions',
      color: '#dc2626',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Forth marched White Hand legions from [[Saruman of Many Colours|Orthanc]]’s pits to burn the Westfold and storm Helm’s Deep.'
    }
  },
  {
    id: 'el-ov-treebeard-isengard',
    type: 'dndEdge',
    source: 'lotr-treebeard',
    target: 'lotr-saruman',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Last March Drowned Smelters',
      color: '#10b981',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 3,
      direction: 'forward',
      publicNotes: 'Unleashing the River Isen through broken gates, [[Treebeard & The Ents of Fangorn|the Ents]] swept Orthanc clean of furnaces.'
    }
  },
  {
    id: 'el-ov-grima-theoden',
    type: 'dndEdge',
    source: 'lotr-grima',
    target: 'lotr-theoden',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Poisoned Throne With Gloom',
      color: '#dc2626',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      publicNotes: 'Bending [[King Théoden of Rohan]] into premature winter until Gandalf threw open Meduseld’s tall doors.'
    }
  },
  {
    id: 'el-ov-theoden-hornburg',
    type: 'dndEdge',
    source: 'lotr-theoden',
    target: 'lotr-helms-deep',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: {
      label: 'Rode Out Through Dawn Rain',
      color: '#eab308',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      publicNotes: 'Against ten thousand Uruks of Orthanc, [[King Théoden of Rohan]] held [[Helm\'s Deep (Hornburg)|Helm’s Deep]] till morning horns echoed.'
    }
  },
  {
    id: 'el-ov-theoden-eomer',
    type: 'dndEdge',
    source: 'lotr-theoden',
    target: 'lotr-eomer',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Sister-Son & Heir of Mark',
      color: '#10b981',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2,
      direction: 'bidirectional',
      publicNotes: 'Named [[Éomer, Marshal of the Mark|Éomer]] new King of Rohan beside his dying war-horse upon the Pelennor.'
    }
  },
  {
    id: 'el-ov-theoden-eowyn',
    type: 'dndEdge',
    source: 'lotr-theoden',
    target: 'lotr-eowyn',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Shieldmaiden Followed Unbidden',
      color: '#eab308',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Refusing cold hearth exile, [[Éowyn, Shieldmaiden of Rohan|Éowyn]] rode unseen behind her uncle toward Gondor.'
    }
  },

  // Gondor & Pelennor Arc
  {
    id: 'el-ov-denethor-minas',
    type: 'dndEdge',
    source: 'lotr-denethor',
    target: 'lotr-minas-tirith',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Stern Steward of Seven Tiers',
      color: '#eab308',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'bidirectional',
      publicNotes: 'Holding Gondor’s frontier against Mordor’s tide until despair overtook [[Steward Denethor II|Denethor]]’s iron will.'
    }
  },
  {
    id: 'el-ov-denethor-faramir',
    type: 'dndEdge',
    source: 'lotr-denethor',
    target: 'lotr-faramir',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Bitter Osgiliath Command',
      color: '#64748b',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2,
      direction: 'forward',
      publicNotes: 'Sending [[Faramir of Ithilien]] upon hopeless river defense broke the younger brother before Gandalf intervened.'
    }
  },
  {
    id: 'el-ov-aragorn-anduril',
    type: 'dndEdge',
    source: 'lotr-aragorn',
    target: 'lotr-anduril',
    sourceHandle: 'cp-aragorn-heir',
    targetHandle: 'tl',
    data: {
      label: 'Bore Reforged Flame South',
      color: '#eab308',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'forward',
      waypoints: [
        { id: 'wp-ov-aa1', x: 3630, y: 220 },
        { id: 'wp-ov-aa2', x: 3630, y: 1135 },
        { id: 'wp-ov-aa3', x: 2425, y: 1135 },
        { id: 'wp-ov-aa4', x: 2425, y: 1835 }
      ],
      publicNotes: 'Drawing [[Andúril (Flame of the West)|Andúril]] before allies and foes alike proclaimed Isildur’s Heir riding toward Minas Tirith.'
    }
  },
  {
    id: 'el-ov-deadmen-pelennor',
    type: 'dndEdge',
    source: 'lotr-dead-men',
    target: 'lotr-pelennor',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Cleared Umbar Fleet For Dawn Landing',
      color: '#38bdf8',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Fulfilling Isildur’s ancient curse at Pelargir freed southern Gondor legions to turn the [[Battle of the Pelennor Fields|Pelennor]] tide.'
    }
  },
  {
    id: 'el-ov-rohan-pelennor',
    type: 'dndEdge',
    source: 'lotr-theoden',
    target: 'lotr-pelennor',
    sourceHandle: 'tr',
    targetHandle: 'tl',
    data: {
      label: 'Answered Red Arrow At Dawn',
      color: '#eab308',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-ov-rp1', x: 2300, y: 1160 },
        { id: 'wp-ov-rp2', x: 2775, y: 1160 },
        { id: 'wp-ov-rp3', x: 2775, y: 1680 }
      ],
      dmNotes: 'Forth Eorlingas! Rohan’s six thousand spears broke Sauron’s siege lines at the exact hour Grond shattered Minas Tirith’s gate.'
    }
  },

  // Mordor & Final Quest Arc
  {
    id: 'el-ov-sauron-witchking',
    type: 'dndEdge',
    source: 'lotr-sauron',
    target: 'lotr-witch-king',
    sourceHandle: 'bl',
    targetHandle: 'tr',
    data: {
      label: 'Chief Captain of the Nine',
      color: '#dc2626',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 3,
      direction: 'forward',
      publicNotes: 'Commanded Morgul’s pale armies outward against Gondor under Barad-dûr’s burning will.'
    }
  },
  {
    id: 'el-ov-sauron-blackgate',
    type: 'dndEdge',
    source: 'lotr-sauron',
    target: 'lotr-black-gate',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: {
      label: 'Mustered Gorgoroth Legions',
      color: '#dc2626',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      publicNotes: 'Poured overwhelming orc hosts outward toward Morannon’s iron doors.'
    }
  },
  {
    id: 'el-ov-gollum-shelob',
    type: 'dndEdge',
    source: 'lotr-gollum',
    target: 'lotr-shelob',
    sourceHandle: 'bl',
    targetHandle: 'tr',
    data: {
      label: 'Lured Masters Through Secret Stairs',
      color: '#dc2626',
      lineStyle: 'dashed',
      pathStyle: 'straight',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'By leading hobbits into [[Shelob of Torech Ungol]]’s lair, Gollum sought to steal his Precious back cleanly without breaking his literal word.'
    }
  },
  {
    id: 'el-ov-gollum-doom',
    type: 'dndEdge',
    source: 'lotr-gollum',
    target: 'lotr-mount-doom',
    sourceHandle: 'br',
    targetHandle: 'tl',
    data: {
      label: 'Bit Finger & Fell Into Sammath Naur',
      color: '#f97316',
      lineStyle: 'solid',
      pathStyle: 'straight',
      thickness: 3,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'At the edge of [[Mount Doom (Cracks of Doom)|Orodruin]], Gollum’s triumphant dance over his recovered Precious unmade Barad-dûr forever.',
      labelPorts: [
        { id: 'target', side: 'left', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
      ],
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: 430,
          offsetY: -155,
          width: 445,
          height: 150,
          tetherParentAnchor: { side: 'right', offset: 0.5 },
          tetherBoxAnchor: { side: 'left', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },
  {
    id: 'el-ov-ring-sauron',
    type: 'dndEdge',
    source: 'lotr-one-ring',
    target: 'lotr-sauron',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Seeks Master Across All Leagues',
      color: '#f97316',
      lineStyle: 'dashed',
      thickness: 3,
      direction: 'bidirectional',
      waypoints: [{ id: 'wp-ov-rs', x: 3630, y: 315 }],
      publicNotes: 'Forged to bind his ancient power, [[The One Ring (Isildur\'s Bane)|the Master Ring]] answers solely Barad-dûr’s dark will.',
      labelPorts: [
        { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
      ],
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -120,
          offsetY: -365,
          width: 410,
          height: 145,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },

  // Unseen Shadow + 4 OVERMAP PROXY META-EDGES!
  {
    id: 'el-ov-gandalf-meta-council',
    type: 'dndEdge',
    source: 'lotr-gandalf',
    target: 'proxy-el-ov-frodo-elrond',
    sourceHandle: 'tl',
    targetHandle: 'target',
    data: {
      label: 'Kindled Hobbit Courage At Council',
      color: '#f59e0b',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      waypoints: [{ id: 'wp-ov-gmc', x: 1120, y: 95 }],
      publicNotes: 'Guarding Frodo from Shire to Imladris, [[Gandalf the Grey / White|Gandalf]] ensured small hands sat beside kings at Rivendell.'
    }
  },
  {
    id: 'el-ov-meta-pity-doom',
    type: 'dndEdge',
    source: 'lotr-secret-pity',
    target: 'proxy-el-ov-gollum-doom',
    sourceHandle: 'tr',
    targetHandle: 'target',
    data: {
      label: 'Bilbo’s Pity Completed The Quest',
      color: '#38bdf8',
      lineStyle: 'dotted',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-ov-mpd1', x: 3710, y: 1580 },
        { id: 'wp-ov-mpd2', x: 3710, y: 745 }
      ],
      dmNotes: 'Even as Frodo’s strength failed inside Sammath Naur, [[DM Secret: Bilbo\'s Mercy & Gollum\'s Fate|mercy]] accomplished what armies could not.'
    }
  },
  {
    id: 'el-ov-meta-quest-blind',
    type: 'dndEdge',
    source: 'lotr-secret-ring-quest',
    target: 'proxy-el-ov-ring-sauron',
    sourceHandle: 'tl',
    targetHandle: 'target',
    data: {
      label: 'Concealed Unmaking From Lidless Eye',
      color: '#a855f7',
      lineStyle: 'dotted',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [{ id: 'wp-ov-mqb', x: 3675, y: 1255 }],
      dmNotes: 'Into Sauron’s proud heart never entered the dream anyone might wish to destroy [[The One Ring (Isildur\'s Bane)|the Ring]].'
    }
  },
  {
    id: 'el-ov-palantir-meta-sauron',
    type: 'dndEdge',
    source: 'lotr-secret-palantir',
    target: 'lotr-sauron',
    sourceHandle: 'tr',
    targetHandle: 'cp-sauron-eye',
    data: {
      label: 'Distorted Orthanc & Anor Visions',
      color: '#a855f7',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-ov-pms1', x: 5005, y: 1460 },
        { id: 'wp-ov-pms2', x: 5005, y: 425 }
      ],
      dmNotes: 'Snaring Saruman and poisoning Denethor through the Seven Seeing-Stones until Aragorn wrestled command back.'
    }
  },
  {
    id: 'el-ov-eowyn-witchking-meta',
    type: 'dndEdge',
    source: 'lotr-secret-eowyn',
    target: 'lotr-witch-king',
    sourceHandle: 'tl',
    targetHandle: 'bl',
    data: {
      label: 'No Living Man Felled Angmar Chief',
      color: '#f59e0b',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [{ id: 'wp-ov-ewm', x: 3695, y: 1185 }],
      dmNotes: 'Shieldmaiden Éowyn and Squire Meriadoc shattered Witch-king prophecy upon Pelennor grass.'
    }
  },
  {
    id: 'el-ov-feint-blackgate',
    type: 'dndEdge',
    source: 'lotr-secret-mordor-feint',
    target: 'lotr-black-gate',
    sourceHandle: 'r',
    targetHandle: 'r',
    data: {
      label: 'Held Morannon Eye Off Orodruin',
      color: '#eab308',
      lineStyle: 'solid',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-ov-fbg1', x: 5055, y: 1974 },
        { id: 'wp-ov-fbg2', x: 5055, y: 544 }
      ],
      dmNotes: 'Buying two final days with six thousand swords at Morannon let Frodo and Sam reach Mount Doom.'
    }
  },
  {
    id: 'el-ov-balrog-rebirth',
    type: 'dndEdge',
    source: 'lotr-secret-balrog',
    target: 'lotr-gandalf',
    sourceHandle: 'tl',
    targetHandle: 'b',
    data: {
      label: 'Returned As Gandalf The White',
      color: '#e2e8f0',
      lineStyle: 'dotted',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-ov-brg1', x: 3710, y: 1580 },
        { id: 'wp-ov-brg2', x: 3710, y: 1195 },
        { id: 'wp-ov-brg3', x: 2350, y: 1195 },
        { id: 'wp-ov-brg4', x: 2350, y: 560 }
      ],
      dmNotes: 'Sent back naked atop Zirakzigil to smash Saruman’s staff and rally Gondor’s gates.'
    }
  },
  {
    id: 'el-ov-scouring-shire',
    type: 'dndEdge',
    source: 'lotr-secret-scouring',
    target: 'lotr-bag-end',
    sourceHandle: 'bl',
    targetHandle: 'b',
    data: {
      label: 'Bywater Renewal & Fourth Age',
      color: '#10b981',
      lineStyle: 'dashed',
      thickness: 2.5,
      direction: 'forward',
      isHidden: true,
      waypoints: [
        { id: 'wp-ov-scr1', x: 2340, y: 2180 },
        { id: 'wp-ov-scr2', x: 35, y: 2180 },
        { id: 'wp-ov-scr3', x: 35, y: 315 }
      ],
      dmNotes: 'Homeward hobbits cast out Sharkey at Bywater and regreened the Shire in golden peace.'
    }
  }
]

// ============================================================================
// 8 CHRONOLOGICAL BOOK CHAPTERS (S1-S8 TIME MACHINE)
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

const LATE_WAR_EDGES_FOR_EARLY_SESSIONS = new Set([
  'el-ov-phial-frodo',
  'el-ov-arwen-aragorn',
  'el-ov-boromir-ring',
  'el-ov-treebeard-isengard',
  'el-ov-theoden-hornburg',
  'el-ov-deadmen-pelennor',
  'el-ov-rohan-pelennor',
  'el-ov-gollum-shelob',
  'el-ov-gollum-doom'
])

function buildLotrSnapshot(
  id: string,
  sessionNumber: number,
  title: string,
  summary: string,
  createdAt: string,
  keepNodeIds: Set<string>,
  nodeOverrides: Record<string, Partial<DndNode['data']>>,
  playerVisible = true
): CampaignSnapshot {
  const snapNodes = cloneNodes(LOTR_NODES)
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
    for (const edge of LOTR_EDGES) {
      // Suppress late-trilogy edges and their attached LoreBoxes during early Book I chapters!
      if (sessionNumber <= 2 && LATE_WAR_EDGES_FOR_EARLY_SESSIONS.has(edge.id)) continue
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
    playerVisible,
    nodes: snapNodes,
    edges: snapEdges,
    subMaps: LOTR_SUB_MAPS
  }
}

const ALL_LOTR_IDS = new Set(LOTR_NODES.map((n) => n.id))

const S1_SHIRE_EXCLUDE = new Set([
  'grp-lotr-rohan',
  'grp-lotr-gondor',
  'grp-lotr-mordor',
  'grp-lotr-unseen',
  'lotr-grey-havens',
  'lotr-arwen',
  'lotr-galadriel',
  'lotr-phial',
  'lotr-legolas',
  'lotr-gimli',
  'lotr-boromir',
  'lotr-khazad-dum',
  'lotr-treebeard',
  'lotr-uruk-hai',
  'lotr-theoden',
  'lotr-eomer',
  'lotr-eowyn',
  'lotr-helms-deep',
  'lotr-minas-tirith',
  'lotr-denethor',
  'lotr-faramir',
  'lotr-anduril',
  'lotr-pelennor',
  'lotr-dead-men',
  'lotr-sauron',
  'lotr-witch-king',
  'lotr-gollum',
  'lotr-black-gate',
  'lotr-shelob',
  'lotr-mount-doom',
  'lotr-secret-palantir',
  'lotr-secret-pity',
  'lotr-secret-balrog',
  'lotr-secret-eowyn',
  'lotr-secret-mordor-feint',
  'lotr-secret-ring-quest',
  'lotr-secret-scouring'
])

const S2_COUNCIL_EXCLUDE = new Set([
  'grp-lotr-unseen',
  'lotr-grey-havens',
  'lotr-galadriel',
  'lotr-phial',
  'lotr-khazad-dum',
  'lotr-treebeard',
  'lotr-uruk-hai',
  'lotr-eomer',
  'lotr-eowyn',
  'lotr-helms-deep',
  'lotr-faramir',
  'lotr-pelennor',
  'lotr-dead-men',
  'lotr-shelob',
  'lotr-mount-doom',
  'lotr-secret-palantir',
  'lotr-secret-pity',
  'lotr-secret-balrog',
  'lotr-secret-eowyn',
  'lotr-secret-mordor-feint',
  'lotr-secret-ring-quest',
  'lotr-secret-scouring'
])

const S3_PARTH_EXCLUDE = new Set([
  'grp-lotr-unseen',
  'lotr-grey-havens',
  'lotr-treebeard',
  'lotr-helms-deep',
  'lotr-pelennor',
  'lotr-dead-men',
  'lotr-shelob',
  'lotr-mount-doom',
  'lotr-secret-palantir',
  'lotr-secret-pity',
  'lotr-secret-eowyn',
  'lotr-secret-mordor-feint',
  'lotr-secret-ring-quest',
  'lotr-secret-scouring'
])

const S4_TOWERS_EXCLUDE = new Set([
  'lotr-grey-havens',
  'lotr-pelennor',
  'lotr-dead-men',
  'lotr-mount-doom',
  'lotr-secret-eowyn',
  'lotr-secret-mordor-feint',
  'lotr-secret-scouring'
])

const S5_PELENNOR_EXCLUDE = new Set([
  'lotr-grey-havens',
  'lotr-mount-doom',
  'lotr-secret-mordor-feint',
  'lotr-secret-scouring'
])

function keepAllExcept(exclude: Set<string>): Set<string> {
  return new Set([...ALL_LOTR_IDS].filter((id) => !exclude.has(id)))
}

export const LOTR_SNAPSHOTS: CampaignSnapshot[] = [
  buildLotrSnapshot(
    'lotr-snap-s1',
    1,
    'S1. Book I — Shadow in the Shire & Bree',
    'Bilbo’s heirloom flames in Bag End hearth; Strider shields four trembling hobbits to Imladris.',
    '2026-09-22T09:00:00.000Z',
    keepAllExcept(S1_SHIRE_EXCLUDE),
    {
      'lotr-frodo': { label: 'Frodo Baggins (Underhill)' },
      'lotr-aragorn': { label: 'Strider (Ranger of North)' }
    },
    true
  ),
  buildLotrSnapshot(
    'lotr-snap-s2',
    2,
    'S2. Book II — Council of Elrond (Nine Walkers)',
    'The Nine Companions depart Rivendell’s cold stone porch toward Redhorn Pass and Moria.',
    '2026-10-25T09:00:00.000Z',
    keepAllExcept(S2_COUNCIL_EXCLUDE),
    {
      'lotr-gandalf': { label: 'Gandalf the Grey' }
    },
    true
  ),
  buildLotrSnapshot(
    'lotr-snap-s3',
    3,
    'S3. Book II — Moria, Lórien & Amon Hen',
    'Gandalf falls on the Bridge of Khazad-dûm; Boromir falls defending Merry and Pippin as the Company breaks.',
    '2026-11-15T09:00:00.000Z',
    keepAllExcept(S3_PARTH_EXCLUDE),
    {},
    false
  ),
  buildLotrSnapshot(
    'lotr-snap-s4',
    4,
    'S4. Book III–IV — Helm’s Deep, Ents & Dead Marshes',
    'Gandalf the White heals Edoras; Ents flood Isengard; Frodo & Sam tame Sméagol through Ithilien.',
    '2026-12-01T09:00:00.000Z',
    keepAllExcept(S4_TOWERS_EXCLUDE),
    {},
    false
  ),
  buildLotrSnapshot(
    'lotr-snap-s5',
    5,
    'S5. Book V — Siege of Gondor & Pelennor Dawn',
    'Grond breaks the Great Gate; Théoden rides at cock-crow; Éowyn slays Angmar’s captain as Aragorn lands at Harlond.',
    '2026-12-10T09:00:00.000Z',
    keepAllExcept(S5_PELENNOR_EXCLUDE),
    {},
    false
  ),
  buildLotrSnapshot(
    'lotr-snap-s6',
    6,
    'S6. Book VI — Morannon Feint & Cracks of Doom',
    'Aragorn pins the Eye at the Black Gate; Gollum bites the Ring free and tumbles into Orodruin’s fire.',
    '2026-12-14T09:00:00.000Z',
    keepAllExcept(new Set(['lotr-grey-havens', 'lotr-secret-scouring'])),
    {},
    false
  ),
  buildLotrSnapshot(
    'lotr-snap-s7',
    7,
    'S7. Book VI — Scouring of the Shire (Bywater)',
    'Seasoned hobbits sweep Sharkey’s ruffians out of Bagshot Row and replant the Shire with Galadriel’s silver dust.',
    '2026-12-16T09:00:00.000Z',
    keepAllExcept(new Set(['lotr-grey-havens'])),
    {},
    false
  ),
  buildLotrSnapshot(
    'lotr-snap-s8',
    8,
    'S8. Epilogue — Grey Havens & Fourth Age Dawn',
    'The Bearers of the Three Rings sail West from Mithlond; Samwise returns home to Bag End’s yellow lantern.',
    '2026-12-17T09:00:00.000Z',
    ALL_LOTR_IDS,
    {},
    false
  )
]

export const LOTR_CAMERA_BOOKMARKS: CameraBookmark[] = [
  { id: 'lotr-bm-west', label: '1. Shire & Elven West', centerX: 1080, centerY: 540, zoom: 0.44, playerVisible: true },
  { id: 'lotr-bm-fellowship', label: '2. The Nine Walkers (Council Circle)', centerX: 2970, centerY: 500, zoom: 0.48, playerVisible: true },
  { id: 'lotr-bm-towers', label: '3. Isengard, Fangorn & Rohan', centerX: 1120, centerY: 1620, zoom: 0.44, playerVisible: true },
  { id: 'lotr-bm-gondor', label: '4. Gondor & Minas Tirith', centerX: 2970, centerY: 1650, zoom: 0.54, playerVisible: true },
  { id: 'lotr-bm-mordor', label: '5. Mordor & Orodruin (DM)', centerX: 4320, centerY: 660, zoom: 0.52, playerVisible: false },
  { id: 'lotr-bm-unseen', label: '6. Unseen Shadow Vault (DM)', centerX: 4320, centerY: 1810, zoom: 0.52, playerVisible: false }
]

export const LOTR_SHOWCASE_BUNDLE: ShowcaseCampaignBundle = {
  id: 'lotr',
  campaignTitle: LOTR_CAMPAIGN_TITLE,
  canvasTheme: LOTR_CAMPAIGN_THEME,
  nodes: LOTR_NODES,
  edges: LOTR_EDGES,
  subMaps: LOTR_SUB_MAPS,
  connectionPresets: LOTR_CONNECTION_PRESETS,
  customEntityTypes: LOTR_CUSTOM_ENTITY_TYPES,
  cameraBookmarks: LOTR_CAMERA_BOOKMARKS,
  snapshots: LOTR_SNAPSHOTS
}
