import {
  CameraBookmark,
  CampaignSnapshot,
  CanvasTheme,
  ConnectionPreset,
  CustomEntityType,
  DndEdge,
  DndNode
} from '../types'
import {
  ARKENSTONE_TOKEN_ART,
  BARD_BLACK_ARROW_TOKEN,
  BEORN_TOKEN_ART,
  BILBO_TOKEN_ART,
  BOLG_TOKEN_ART,
  DAIN_TOKEN_ART,
  ELROND_TOKEN_ART,
  EREBOR_BANNER_ART,
  EREBOR_GATE_CARD_ART,
  GANDALF_TOKEN_ART,
  GOLLUM_TOKEN_ART,
  GUNDABAD_WAR_BANNER,
  LONG_LAKE_DALE_BANNER,
  MIRKWOOD_LANTERNS_BANNER,
  MISTY_MOUNTAINS_BANNER,
  ONE_RING_TOKEN_ART,
  SHIRE_ROUND_DOOR_CREST,
  SMAUG_BANNER_ART,
  THORIN_TOKEN_ART,
  THRANDUIL_TOKEN_ART,
  WHITE_COUNCIL_SIGIL_ART
} from './hobbitArt'
export { STARTER_SUB_MAPS } from './hobbitSubMaps'

export const STARTER_CAMPAIGN_TITLE = 'The Hobbit: Eve of Five Armies'

export const STARTER_CANVAS_THEME: CanvasTheme = 'parchment'

/**
 * Showcases Custom Entity Categories right out of the box:
 * In DM View, Legend shows `Army / Host — 5` (all Five Armies!).
 * Toggling Player View drops the count to `3` (hiding the Goblins & Wild Wargs)!
 */
export const STARTER_CUSTOM_ENTITY_TYPES: CustomEntityType[] = [
  {
    label: 'Army / Host',
    color: '#b91c1c',
    icon: 'Flag',
    borderStyle: 'solid',
    archetype: 'organization'
  }
]

export const STARTER_CAMERA_BOOKMARKS: CameraBookmark[] = [
  {
    id: 'bm-shire-rivendell',
    label: 'The Shire & Rivendell',
    centerX: 385,
    centerY: 285,
    zoom: 0.86,
    playerVisible: true
  },
  {
    id: 'bm-misty-beorn',
    label: 'Misty Mts & Beorn',
    centerX: 1420,
    centerY: 500,
    zoom: 0.68,
    playerVisible: true
  },
  {
    id: 'bm-mirkwood-laketown',
    label: 'Mirkwood & Lake-town',
    centerX: 2070,
    centerY: 445,
    zoom: 0.64,
    playerVisible: true
  },
  {
    id: 'bm-siege-erebor',
    label: 'Siege of Erebor',
    centerX: 3320,
    centerY: 675,
    zoom: 0.6,
    playerVisible: true
  },
  {
    id: 'bm-northern-shadow',
    label: 'Northern Shadow Muster',
    centerX: 3120,
    centerY: -65,
    zoom: 0.74,
    playerVisible: false
  }
]

export const STARTER_CONNECTION_PRESETS: ConnectionPreset[] = [
  { label: 'Allied', color: '#10b981', lineStyle: 'solid', thickness: 2, direction: 'none' },
  { label: 'Commands', color: '#ef4444', lineStyle: 'solid', thickness: 3, direction: 'forward' },
  {
    label: 'Enemies / Siege',
    color: '#ef4444',
    lineStyle: 'dashed',
    thickness: 2,
    direction: 'bidirectional'
  },
  { label: 'Secret', color: '#8b5cf6', lineStyle: 'dashed', thickness: 2, direction: 'forward' },
  {
    label: 'Seeking / Claiming',
    color: '#3b82f6',
    lineStyle: 'solid',
    thickness: 2,
    direction: 'forward'
  },
  {
    label: 'Journey / Trail',
    color: '#eab308',
    lineStyle: 'dotted',
    thickness: 2,
    direction: 'forward'
  },
  {
    label: 'Possesses / Lore',
    color: '#64748b',
    lineStyle: 'solid',
    thickness: 2,
    direction: 'forward'
  }
]

export const STARTER_NODES: DndNode[] = [
  // ============================================================================
  // TERRITORIAL GROUP REGIONS (ALL 7 SHAPES + FULL-BLEED ART + GROUP SUB-MAP)
  // ============================================================================
  {
    id: 'grp-hobbit-west',
    type: 'groupRegion',
    position: { x: -25, y: 75 },
    data: {
      label: 'The West: Shire & Rivendell',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 815,
      groupHeight: 590,
      hasBackground: true,
      groupColor: 'emerald',
      groupOpacity: 0.14,
      groupBorderStyle: 'double',
      groupShape: 'circle',
      groupHeaderAlign: 'center',
      groupIcon: 'Compass',
      groupSubtitle: 'Hobbiton · Trollshaws · Last Homely House',
      portrait: SHIRE_ROUND_DOOR_CREST,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      publicNotes:
        'Safe western lands stretching from [[Bag End (The Shire)]] across the Trollshaws to [[Elrond]]\'s hidden refuge in [[Rivendell (Last Homely House)]].',
      dmNotes:
        'Demonstrates the **Circle / Oval** group frame with a full-bleed `100%` Bag End round-door backdrop while keeping the bottom-left Legend alcove unobstructed.'
    }
  },
  {
    id: 'grp-hobbit-misty',
    type: 'groupRegion',
    position: { x: 905, y: -60 },
    data: {
      label: 'Misty Mountains',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 520,
      groupHeight: 1010,
      hasBackground: true,
      groupColor: 'slate',
      groupOpacity: 0.16,
      groupBorderStyle: 'solid',
      groupShape: 'hexagon',
      groupHeaderAlign: 'center',
      groupIcon: 'Mountain',
      groupSubtitle: 'High Pass · Eagle Eyries · Deep Tunnels',
      portrait: MISTY_MOUNTAINS_BANNER,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'top',
      publicNotes:
        'Storm-swept crags of [[The Great Goblin]] and [[Goblin-town (Misty Mountains)]], bordered above by the high eyries of [[The Great Eagles]] and below by [[Gollum]]\'s subterranean lake.',
      dmNotes:
        'Demonstrates the **Hexagon** group frame with full-bleed mountain crags artwork fading smoothly into alpine mist (`100%` coverage).'
    }
  },
  {
    id: 'grp-hobbit-mirkwood',
    type: 'groupRegion',
    position: { x: 1455, y: 20 },
    data: {
      label: 'Mirkwood',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 440,
      groupHeight: 875,
      hasBackground: true,
      groupColor: 'emerald',
      groupOpacity: 0.14,
      groupBorderStyle: 'solid',
      groupShape: 'octagon',
      groupHeaderAlign: 'center',
      groupIcon: 'TreePine',
      groupSubtitle: 'Carrock · Elf-path · Forest River',
      portrait: MIRKWOOD_LANTERNS_BANNER,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      publicNotes:
        'From [[Beorn]]\'s oak hall east of the Anduin through the spider-haunted canopy of [[Mirkwood & Elvenking\'s Halls]], where [[Gandalf the Grey]] mysteriously parted ways.',
      dmNotes:
        'Demonstrates the **Octagon** group frame paired with full-bleed golden woodland lantern artwork (`100%` coverage).'
    }
  },
  {
    id: 'grp-hobbit-dolguldur',
    type: 'groupRegion',
    position: { x: 1455, y: 940 },
    data: {
      label: 'Dol Guldur',
      entityType: 'Group',
      isGroup: true,
      isHidden: true,
      groupWidth: 440,
      groupHeight: 225,
      hasBackground: true,
      groupColor: 'purple',
      groupOpacity: 0.18,
      groupBorderStyle: 'dashed',
      groupShape: 'arch',
      groupHeaderAlign: 'left',
      groupIcon: 'Eye',
      groupSubtitle: 'Hill of Sorcery · Expelled by the Council',
      portrait: WHITE_COUNCIL_SIGIL_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      publicNotes: 'Hidden fortress in southern Mirkwood.',
      dmNotes:
        'DM SECRET GROUP: Houses [[The Necromancer (Dol Guldur)]]. Uses the **Sanctuary Arch** frame with a full-bleed arcane tower backdrop and vanishes cleanly in **Viewing: Player**.'
    }
  },
  {
    id: 'grp-hobbit-dalecamp',
    type: 'groupRegion',
    position: { x: 1920, y: 465 },
    data: {
      label: 'Long Lake & Dale',
      entityType: 'Group',
      isGroup: true,
      subMapId: 'submap-hobbit-dalecamp',
      groupWidth: 375,
      groupHeight: 700,
      hasBackground: true,
      groupColor: 'blue',
      groupOpacity: 0.15,
      groupBorderStyle: 'solid',
      groupShape: 'rounded',
      groupHeaderAlign: 'left',
      groupIcon: 'Anchor',
      groupSubtitle: 'Esgaroth Survivors · Long Lake',
      portrait: LONG_LAKE_DALE_BANNER,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      publicNotes:
        'Lakeside relief camp where winter-starved survivors of [[Ruins of Lake-town (Esgaroth)]] rally behind [[Men of Lake-town]] and [[Bard the Bowman]] despite the [[Master of Lake-town]]\'s hoarding.',
      dmNotes:
        'Demonstrates the **Rounded Box** frame, **Astral Sapphire** palette, full-bleed `100%` lake harbor artwork, and a **Player-Visible Group Nested Map**.'
    }
  },
  {
    id: 'grp-hobbit-gundabad',
    type: 'groupRegion',
    position: { x: 2775, y: -315 },
    data: {
      label: 'Northern Threat: Mount Gundabad',
      entityType: 'Group',
      isGroup: true,
      isHidden: true,
      groupWidth: 1190,
      groupHeight: 255,
      hasBackground: true,
      groupColor: 'rose',
      groupCustomColor: '#991b1b',
      groupOpacity: 0.18,
      groupBorderStyle: 'double',
      groupShape: 'sharp',
      groupHeaderAlign: 'center',
      groupIcon: 'Skull',
      groupSubtitle: 'Forced March Beneath the Bat-Cloud · Armies #4 & #5',
      portrait: GUNDABAD_WAR_BANNER,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      customPorts: [
        {
          id: 'p-gund-march',
          side: 'bottom',
          offset: 0.285,
          label: 'Bat-Cloud Advance',
          shape: 'diamond',
          color: '#dc2626',
          showLabel: true,
          visibility: 'dm'
        }
      ],
      publicNotes: 'Dark muster in the northern grey wastes.',
      dmNotes:
        'DM SECRET GROUP: Masks Armies #4 and #5 under [[Bolg of the North]]. Uses the **Sharp Box** frame + full-bleed war banner (`100%` coverage) + custom perimeter port (`Bat-Cloud Advance`).'
    }
  },
  {
    id: 'grp-hobbit-erebor',
    type: 'groupRegion',
    position: { x: 2775, y: 75 },
    data: {
      label: 'Erebor & The Battleground',
      entityType: 'Group',
      isGroup: true,
      groupWidth: 1190,
      groupHeight: 1090,
      hasBackground: true,
      groupColor: 'gold',
      groupOpacity: 0.14,
      groupBorderStyle: 'double',
      groupShape: 'beveled',
      groupHeaderAlign: 'left',
      groupIcon: 'Castle',
      groupSubtitle: 'The Lonely Mountain · Dale Valley · Ravenhill',
      portrait: EREBOR_BANNER_ART,
      groupPortraitMode: 'banner',
      groupBannerCoverage: 100,
      groupBannerFit: 'cover',
      groupBannerPosition: 'center',
      customPorts: [
        {
          id: 'p-erebor-grp-north',
          side: 'top',
          offset: 0.285,
          label: 'Ravenhill Flank',
          shape: 'diamond',
          color: '#f59e0b',
          showLabel: true,
          visibility: 'public'
        }
      ],
      publicNotes:
        'The beleaguered slopes of [[The Lonely Mountain (Erebor)]], where [[Thorin Oakenshield]] awaits [[Dáin Ironfoot]] across the [[Siege of the Lonely Mountain]].',
      dmNotes:
        'At first goblin-horn across Ravenhill and the southern spurs, [[Thorin Oakenshield]] will tear down the stone gate-wall and lead [[Thorin & Company]] straight into the heart of the Dark Guard — shattering dragon-sickness at last.',
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: 830,
          offsetY: 880,
          width: 325,
          height: 158,
          tetherParentAnchor: { side: 'bottom', offset: 0.83 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'straight',
          tetherLineStyle: 'dashed'
        }
      }
    }
  },

  // ============================================================================
  // COLUMN 1 (x = 85) — THE SHIRE (FAR WEST — LEAVES BOTTOM-LEFT LEGEND COVE OPEN)
  // ============================================================================
  {
    id: 'node-map',
    type: 'entity',
    position: { x: 68, y: 205 },
    data: {
      label: "Thrór's Map & Silver Key",
      entityType: 'Item',
      shape: 'sticky',
      groupId: 'grp-hobbit-west',
      bgColor: '#fef9c3',
      statusIcons: ['Key', 'Scroll'],
      publicNotes:
        'Ancient parchment map of [[The Lonely Mountain (Erebor)]] paired with a small silver key, passed by [[Gandalf the Grey]] to [[Thorin Oakenshield]] at [[Bag End (The Shire)]]. [[Elrond]] revealed its Moon-letters pointing to the secret western door.',
      partyNotes:
        "Saved our lives when the thrush knocked on the cliffside at sunset on Durin's Day!",
      dmNotes:
        "Gandalf recovered both map and key from Thorin's dying father Thráin II in the dungeons of [[The Necromancer (Dol Guldur)]]—proof that southern Mirkwood is tied to Erebor's fate.",
      dndFields: {
        rarity: 'Rare',
        attunement: false,
        holder: 'Thorin Oakenshield'
      },
      loreCallouts: {
        public: {
          visible: true,
          offsetX: -52,
          offsetY: -365,
          width: 355,
          height: 186,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'straight',
          tetherLineStyle: 'solid'
        }
      }
    }
  },
  {
    id: 'node-bag-end',
    type: 'entity',
    position: { x: 68, y: 425 },
    data: {
      label: 'Bag End (The Shire)',
      entityType: 'Location',
      shape: 'arch',
      groupId: 'grp-hobbit-west',
      bgColor: '#ecfdf5',
      statusIcons: ['Sun'],
      publicNotes:
        'Comfortable, smoke-ringed hobbit-hole under the Hill in Hobbiton where [[Gandalf the Grey]] and [[Thorin & Company]] held their Unexpected Party and recruited [[Bilbo Baggins]].',
      partyNotes:
        'Bilbo still daydreams about his kettle, armchairs, and second breakfast whenever the cold mountain wind howls.',
      dmNotes:
        'Because Bilbo has been gone over a year, his Sackville-Baggins cousins already assume him dead and are measuring his rooms for auction.',
      dndFields: {
        region: 'The Shire (Eriador)',
        locationType: 'Hobbit-hole Homestead',
        dangerTier: 'Safe Haven'
      }
    }
  },

  // ============================================================================
  // COLUMN 2 (x = 440) — RIVENDELL
  // ============================================================================
  {
    id: 'node-elrond',
    type: 'entity',
    position: { x: 458, y: 205 },
    data: {
      label: 'Elrond',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-west',
      portrait: ELROND_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#eff6ff',
      aliases: ['Lord Elrond', 'Master of Rivendell'],
      tags: ['white-council'],
      stats: 'AC 18 | HP 165',
      statusIcons: ['Moon', 'Book'],
      publicNotes:
        "Wise Half-elven master of [[Rivendell (Last Homely House)]], lore-master who named Gondolin blades *Orcrist* and *Glamdring* and read the Moon-letters upon [[Thrór's Map & Silver Key]].",
      dmNotes:
        'Member of the White Council alongside [[Gandalf the Grey]]; privately aided the assault to drive [[The Necromancer (Dol Guldur)]] from southern Mirkwood.',
      dndFields: {
        ancestry: 'Half-elven',
        classOrRole: 'Lord of Rivendell / Lore-master',
        alignment: 'Neutral Good',
        faction: 'High Elves & White Council',
        disposition: 'Allied',
        ac: '18',
        hp: '165',
        voiceCue: 'Clear, ageless baritone; warm as starlight over water'
      }
    }
  },
  {
    id: 'node-rivendell',
    type: 'entity',
    position: { x: 458, y: 425 },
    data: {
      label: 'Rivendell (Last Homely House)',
      entityType: 'Location',
      shape: 'arch',
      groupId: 'grp-hobbit-west',
      bgColor: '#eff6ff',
      statusIcons: ['Sparkles'],
      publicNotes:
        'Hidden valley sanctuary of [[Elrond]] West of the Misty Mountains where [[Thorin & Company]] rested, healed, and resupplied in Midsummer.',
      dmNotes:
        'Safe waypoint for the return journey once the crisis at [[The Lonely Mountain (Erebor)]] concludes.',
      dndFields: {
        region: 'Foothills of the Misty Mountains',
        locationType: 'Hidden Elven Refuge',
        dangerTier: 'Sanctuary'
      }
    }
  },

  // ============================================================================
  // COLUMN 3 (x = 1045) — THE MISTY MOUNTAINS
  // ============================================================================
  {
    id: 'node-eagles',
    type: 'entity',
    position: { x: 1045, y: 35 },
    data: {
      label: 'The Great Eagles',
      entityType: 'Organization',
      shape: 'box',
      groupId: 'grp-hobbit-misty',
      bgColor: '#f8fafc',
      statusIcons: ['Feather', 'Crown'],
      publicNotes:
        'Proud, ancient eagles of the northern crags ruled by the Lord of the Eagles. Rescued [[Bilbo Baggins]], [[Gandalf the Grey]], and [[Thorin & Company]] from burning fir trees and bore them east toward [[Beorn]].',
      dmNotes:
        'Eagle scouts high above the passes have spotted [[Goblins of the North]] and [[Wild Wargs of the North]] mustering in secret! A great host of Eagles is already taking wing toward [[The Lonely Mountain (Erebor)]] and will arrive at the height of battle.',
      dndFields: {
        influence: 'Northern Misty Mountains',
        alignment: 'Neutral Good',
        headquarters: 'Eyries of the Misty Mountains',
        goal: 'Watch the mountain passes and thwart goblin cruelty'
      }
    }
  },
  {
    id: 'node-great-goblin',
    type: 'entity',
    position: { x: 1045, y: 255 },
    data: {
      label: 'The Great Goblin',
      entityType: 'NPC',
      shape: 'box',
      groupId: 'grp-hobbit-misty',
      bgColor: '#fef2f2',
      stats: 'AC 15 | HP 68',
      statusIcons: ['Skull'],
      publicNotes:
        'Massive-headed chieftain of [[Goblin-town (Misty Mountains)]] who interrogated [[Thorin & Company]], raged upon seeing the blade *Orcrist*, and was slain in a flash by [[Gandalf the Grey]].',
      dmNotes:
        "His death enraged every goblin tribe from Mount Gundabad to Moria—fueling [[Bolg of the North]]'s secret march of vengeance against [[Thorin Oakenshield]].",
      dndFields: {
        ancestry: 'Goblin',
        classOrRole: 'Under-mountain Tyrant',
        alignment: 'Chaotic Evil',
        faction: 'Goblins of the Misty Mountains',
        disposition: 'Deceased',
        ac: '15',
        hp: '68',
        voiceCue: 'Gnashing, booming snarl echoing off stone'
      }
    }
  },
  {
    id: 'node-goblin-town',
    type: 'entity',
    position: { x: 1035, y: 505 },
    data: {
      label: 'Goblin-town (Misty Mountains)',
      entityType: 'Location',
      shape: 'oval',
      groupId: 'grp-hobbit-misty',
      bgColor: '#f1f5f9',
      statusIcons: ['Mountain'],
      publicNotes:
        "Labyrinth of cavern halls and pitch-black abysses beneath the High Pass where goblins ambushed the Company's cave camp and [[Bilbo Baggins]] tumbled into the dark.",
      dmNotes:
        'Northern tunnels now stand emptied of warriors—nearly their entire fighting strength has joined [[Goblins of the North]].',
      dndFields: {
        region: 'High Pass, Misty Mountains',
        locationType: 'Subterranean Goblin Stronghold',
        dangerTier: 'High (Swarming Tunnels)'
      }
    }
  },
  {
    id: 'node-gollum',
    type: 'entity',
    position: { x: 1045, y: 760 },
    data: {
      label: 'Gollum',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-misty',
      portrait: GOLLUM_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#f1f5f9',
      aliases: ['Smeagol', 'Sméagol'],
      tags: ['ring-lore'],
      stats: 'AC 14 | HP 38',
      statusIcons: ['Eye'],
      publicNotes:
        'Pale, lamp-eyed creature paddling an underground lake beneath [[Goblin-town (Misty Mountains)]]. Played a deadly riddle-game with [[Bilbo Baggins]] before discovering his "Birthday Present" ([[Bilbo\'s "Magic" Ring]]) was missing.',
      partyNotes:
        "Bilbo originally told us Gollum promised him a present and apologized when he couldn't find it... why did Bilbo look so guilty telling that part?",
      dmNotes:
        'Obsessed with reclaiming [[Bilbo\'s "Magic" Ring]]. Remember the name he shrieked into the dark—"Thief! Baggins! Shire!"—a long-term hook if Sauron ever captures him.',
      dndFields: {
        ancestry: 'Stoor (Corrupted Hobbit-kin)',
        classOrRole: 'Subterranean Stalker',
        alignment: 'Neutral Evil',
        disposition: 'Hostile',
        ac: '14',
        hp: '38',
        voiceCue: 'Wet, sibilant whisper punctuated by "gollum!" throat-swallows'
      }
    }
  },

  // ============================================================================
  // COLUMN 4 (x = 1545) — WILDERLAND, MIRKWOOD & SOUTHERN SHADOW
  // ============================================================================
  {
    id: 'node-beorn',
    type: 'entity',
    position: { x: 1555, y: 160 },
    data: {
      label: 'Beorn',
      entityType: 'NPC',
      shape: 'box',
      groupId: 'grp-hobbit-mirkwood',
      portrait: BEORN_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#ecfdf5',
      stats: 'AC 16 | HP 148',
      statusIcons: ['Heart', 'Shield'],
      publicNotes:
        "Towering skin-changer who dwells in an oak hall between the Carrock and [[Mirkwood & Elvenking's Halls]], served by intelligent beasts. Sheltered the party and lent ponies to the forest gate.",
      partyNotes:
        'Fiercely hates goblins and wargs; warned us never to stray from the elf-path or drink the enchanted black stream in Mirkwood.',
      dmNotes:
        "Learned from captured goblin stragglers that [[Bolg of the North]] is marching on [[The Lonely Mountain (Erebor)]]! Already traveling east in giant bear-form and will crash into Bolg's bodyguard to turn the tide.",
      dndFields: {
        ancestry: 'Human Skin-changer',
        classOrRole: 'Berserker Warden',
        alignment: 'Chaotic Good',
        disposition: 'Allied',
        ac: '16',
        hp: '148',
        voiceCue: 'Deep, gruff rumble like distant thunder; abrupt but hospitable'
      }
    }
  },
  {
    id: 'node-mirkwood',
    type: 'entity',
    position: { x: 1545, y: 445 },
    data: {
      label: "Mirkwood & Elvenking's Halls",
      entityType: 'Location',
      shape: 'arch',
      groupId: 'grp-hobbit-mirkwood',
      bgColor: '#ecfdf5',
      customPorts: [
        {
          id: 'p-mirk-elves',
          side: 'right',
          offset: 0.28,
          label: 'Elf-path',
          shape: 'diamond',
          color: '#10b981',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'p-mirk-river',
          side: 'bottom',
          offset: 0.78,
          label: 'Forest River',
          shape: 'diamond',
          color: '#eab308',
          visibility: 'public',
          showLabel: true
        }
      ],
      statusIcons: ['TreePine', 'Lock'],
      publicNotes:
        'Vast, spider-choked woodland east of the Anduin and the subterranean river-palace where [[Thranduil (Elvenking)]] imprisoned [[Thorin & Company]] until [[Bilbo Baggins]] smuggled them out in empty wine-barrels.',
      dmNotes:
        'Though [[The Necromancer (Dol Guldur)]] was just driven from the southern fortress, giant spiders and dark enchantments still linger under the canopy.',
      dndFields: {
        region: 'Wilderland (Rhovanion)',
        locationType: 'Enchanted Forest & Elven Cavern Fortress',
        dangerTier: 'High (Spiders & Enchanted Waters)'
      }
    }
  },
  {
    id: 'node-theory-gandalf',
    type: 'entity',
    position: { x: 1545, y: 730 },
    data: {
      label: 'Where Did Gandalf Vanish To?',
      entityType: 'Event',
      shape: 'sticky',
      groupId: 'grp-hobbit-mirkwood',
      bgColor: '#f5f3ff',
      isPlayerCreated: true,
      statusIcons: ['HelpCircle'],
      publicNotes:
        'Gandalf abandoned us right at the gloomy border of [[Mirkwood & Elvenking\'s Halls]] muttering about "pressing business in the South," and only just reappeared in Dale tonight looking travel-worn.',
      partyNotes:
        "Party Theory: Back at [[Bag End (The Shire)]], [[Gandalf the Grey]] mentioned a shadowy Necromancer in southern Mirkwood where Thorin's father vanished. Did he ride south with [[Elrond]] to confront him—and what else did he learn on the road back?",
      dndFields: {
        questStatus: 'Active',
        sessionDate: 'Player Theory Pin'
      }
    }
  },
  {
    id: 'node-necromancer',
    type: 'entity',
    position: { x: 1545, y: 1035 },
    data: {
      label: 'The Necromancer (Dol Guldur)',
      entityType: 'NPC',
      shape: 'leaf',
      groupId: 'grp-hobbit-dolguldur',
      bgColor: '#f5f3ff',
      isHidden: true,
      aliases: ['Sauron', 'The Necromancer', 'Dol Guldur'],
      tags: ['white-council', 'ring-lore'],
      stats: 'AC 22 | HP 350',
      statusIcons: ['Eye', 'Flame'],
      publicNotes:
        'Dread sorcerer rumored in old tales to haunt the dark southern fastness of Mirkwood.',
      dmNotes:
        'DM SECRET: No mere mortal sorcerer, but **Sauron** himself! [[Gandalf the Grey]] and the White Council just stormed Dol Guldur, forcing him to feign retreat toward Mordor—yet [[Bilbo\'s "Magic" Ring]] is secretly his Ruling Ring.',
      dndFields: {
        ancestry: 'Maia (Dark Lord)',
        classOrRole: 'Shadow of Dol Guldur',
        alignment: 'Lawful Evil',
        headquarters: 'Dol Guldur (Southern Mirkwood)',
        disposition: 'Hostile',
        ac: '22',
        hp: '350',
        voiceCue: 'Ice-cold iron whisper felt behind the eyes rather than heard'
      }
    }
  },

  // ============================================================================
  // COLUMN 5 (x = 1950) — WOOD-ELVES, SMAUG (OPEN SKY) & LONG LAKE CAMP
  // ============================================================================
  {
    id: 'node-wood-elves',
    type: 'entity',
    position: { x: 1955, y: 25 },
    data: {
      label: 'Wood-elves of Mirkwood',
      entityType: 'Army / Host',
      shape: 'box',
      bgColor: '#ecfdf5',
      tags: ['five-armies', 'dale-parley'],
      statusIcons: ['TreePine', 'Flag'],
      publicNotes:
        "**Army #1 of the Five Armies** — Swift spearmen and deadly bowmen of [[Mirkwood & Elvenking's Halls]] led by [[Thranduil (Elvenking)]], who diverted their march to feed and shelter starving Lake-men.",
      dmNotes:
        'Roughly 1,000 elven warriors encamped in Dale; Thranduil is reluctant to spill blood over gold alone if [[Bard the Bowman]] can broker terms.',
      dndFields: {
        influence: 'Northern Mirkwood & Dale Camp',
        alignment: 'Chaotic Good',
        headquarters: "Elvenking's Halls",
        goal: 'Aid Lake-town survivors and claim ancient elven gems'
      }
    }
  },
  {
    id: 'node-smaug',
    type: 'entity',
    position: { x: 1945, y: 215 },
    data: {
      label: 'Smaug the Golden',
      entityType: 'NPC',
      shape: 'default',
      subMapId: 'submap-hobbit-smaug',
      entityWidth: 265,
      entityHeight: 185,
      bgColor: '#fee2e2',
      aliases: ['Smaug', 'Smaug the Magnificent'],
      tags: ['dragon-hoard'],
      portrait: SMAUG_BANNER_ART,
      portraitMode: 'card',
      stats: 'AC 22 | HP 546',
      statusIcons: ['Skull', 'Flame'],
      publicNotes:
        "Greatest fire-drake of the Third Age who usurped [[The Lonely Mountain (Erebor)]]. Enraged after [[Bilbo Baggins]] stole a two-handled cup and spotted the bare patch over his left breast, Smaug burned [[Ruins of Lake-town (Esgaroth)]] before falling to [[Bard the Bowman]]'s Black Arrow.",
      partyNotes:
        "Thank goodness the old thrush overheard Bilbo talking about that hollow spot in Smaug's diamond waistcoat!",
      dmNotes:
        'His jeweled skeleton glows beneath the shallows of the Long Lake—no boatman dares row over where he fell. His sudden death triggered a gold rush across all Wilderland.',
      dndFields: {
        ancestry: 'Great Winged Fire-drake',
        classOrRole: 'Chiefest Calamity of the Age',
        alignment: 'Chaotic Evil',
        disposition: 'Deceased',
        ac: '22',
        hp: '546',
        voiceCue: 'Velvet, hypnotic purr backed by the roar of a furnace'
      }
    }
  },
  {
    id: 'node-men-laketown',
    type: 'entity',
    position: { x: 1965, y: 540 },
    data: {
      label: 'Men of Lake-town',
      entityType: 'Army / Host',
      shape: 'box',
      groupId: 'grp-hobbit-dalecamp',
      bgColor: '#eff6ff',
      tags: ['five-armies', 'dale-parley'],
      statusIcons: ['Flag', 'Sword'],
      publicNotes:
        "**Army #2 of the Five Armies** — Able-bodied survivors of [[Ruins of Lake-town (Esgaroth)]] rallied by [[Bard the Bowman]], marching alongside [[Wood-elves of Mirkwood]] to seek winter relief from Smaug's hoard.",
      dmNotes:
        'Several hundred desperate militia armed with longbows, boat-hooks, and spears; fighting to keep their families from freezing before winter.',
      dndFields: {
        influence: 'Long Lake & Ruins of Dale',
        alignment: 'Lawful Neutral',
        headquarters: 'Siege Camp in Ruined Dale',
        goal: "Recover Girion's wealth to rebuild Esgaroth and Dale"
      }
    }
  },
  {
    id: 'node-laketown',
    type: 'entity',
    position: { x: 1950, y: 765 },
    data: {
      label: 'Ruins of Lake-town (Esgaroth)',
      entityType: 'Location',
      shape: 'oval',
      groupId: 'grp-hobbit-dalecamp',
      bgColor: '#e0f2fe',
      aliases: ['Lake-town', 'Esgaroth'],
      tags: ['dale-parley'],
      statusIcons: ['Flame', 'Anchor'],
      publicNotes:
        'Once a bustling timber trading town built on stilts over the Long Lake; reduced to charred pilings by [[Smaug the Golden]]. Elderly folk, women, and children huddle in lakeside tents aided by [[Wood-elves of Mirkwood]].',
      dmNotes:
        'Elven carpenters are already framing new huts on the shore while [[Master of Lake-town]] hoards emergency provisions for himself.',
      dndFields: {
        region: 'The Long Lake (Celduin)',
        locationType: 'Burned Lake Settlement',
        dangerTier: 'Harsh (Approaching Winter)'
      }
    }
  },
  {
    id: 'node-master-laketown',
    type: 'entity',
    position: { x: 1965, y: 1015 },
    data: {
      label: 'Master of Lake-town',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-dalecamp',
      bgColor: '#fef9c3',
      stats: 'AC 11 | HP 22',
      statusIcons: ['Coins'],
      publicNotes:
        "Calculating merchant-magistrate of [[Ruins of Lake-town (Esgaroth)]]. Tried to flee in his gilded boat during [[Smaug the Golden]]'s attack, then redirected the crowd's anger toward [[Thorin & Company]] to save his own skin.",
      partyNotes:
        "Do NOT let any chest of gold pass directly into this man's hands—he only cares about tolls and saving his title from [[Bard the Bowman]].",
      dmNotes:
        'Already succumbing to dragon-sickness from afar; if given reconstruction gold after the battle, he will abscond into the wild and perish of starvation.',
      dndFields: {
        ancestry: 'Human (Lake-man)',
        classOrRole: 'Elected Magistrate',
        alignment: 'Neutral Evil',
        faction: 'Men of Lake-town',
        disposition: 'Suspicious',
        ac: '11',
        hp: '22',
        voiceCue: "Oily, politician's cadence; quick to flatter or shift blame"
      }
    }
  },

  // ============================================================================
  // COLUMN 6 (x = 2370) — DALE SIEGE CAMP & BILBO'S MIDNIGHT GAMBIT
  // ============================================================================
  {
    id: 'node-thranduil',
    type: 'entity',
    position: { x: 2370, y: 12 },
    data: {
      label: 'Thranduil (Elvenking)',
      entityType: 'NPC',
      shape: 'pill',
      subMapId: 'submap-hobbit-thranduil',
      portrait: THRANDUIL_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#ecfdf5',
      aliases: ['Thranduil', 'Elvenking'],
      tags: ['dale-parley', 'five-armies'],
      stats: 'AC 18 | HP 152',
      statusIcons: ['Crown', 'TreePine'],
      publicNotes:
        "Golden-haired King of [[Wood-elves of Mirkwood]], crowned with autumn berries and red leaves. Aided [[Ruins of Lake-town (Esgaroth)]] in its hour of ruin and now commands the elven host alongside [[Bard the Bowman]], marveling at [[Bilbo Baggins]]'s midnight offer of [[The Arkenstone of Thráin]].",
      partyNotes:
        "Stern and fond of white gems, yet surprisingly gracious to Bilbo tonight—warned him gently not to return to Thorin's wrath.",
      dmNotes:
        'Despite ancient grudges over dwarven treasure, Thranduil states plainly: *"Long will I tarry, ere I begin this war for gold."* Will immediately pivot to fight [[Bolg of the North]] once Gandalf sounds the alarm.',
      dndFields: {
        ancestry: 'Sindarin Elf',
        classOrRole: 'King of the Woodland Realm',
        alignment: 'Chaotic Neutral',
        faction: 'Wood-elves of Mirkwood',
        disposition: 'Suspicious',
        ac: '18',
        hp: '152',
        voiceCue: 'Regal, cool, and musical; slow to anger over mere gold'
      }
    }
  },
  {
    id: 'node-bard',
    type: 'entity',
    position: { x: 2370, y: 250 },
    data: {
      label: 'Bard the Bowman',
      entityType: 'NPC',
      shape: 'box',
      subMapId: 'submap-hobbit-bard',
      portrait: BARD_BLACK_ARROW_TOKEN,
      portraitMode: 'token',
      bgColor: '#e0f2fe',
      aliases: ['Bard', 'Heir of Girion'],
      tags: ['dale-parley', 'five-armies'],
      baseScale: 1.06,
      stats: 'AC 17 | HP 92',
      statusIcons: ['Crosshair', 'Crown'],
      publicNotes:
        'Grim-voiced heir of Girion, Lord of Dale, who stood fast when others fled and slew [[Smaug the Golden]] with his ancestral Black Arrow. Leads [[Men of Lake-town]] at [[Siege of the Lonely Mountain]], demanding one-twelfth of the hoard—and now holds [[The Arkenstone of Thráin]] thanks to [[Bilbo Baggins]].',
      partyNotes:
        'Fair-minded and honorable; promised Bilbo the Arkenstone would be used strictly to bargain for peace rather than bloodshed.',
      dmNotes:
        "At dawn's parley, Bard will hold aloft [[The Arkenstone of Thráin]], forcing [[Thorin Oakenshield]] to promise a fourteenth share before [[Dáin Ironfoot]]'s arrival complicates the truce.",
      dndFields: {
        ancestry: 'Human (Heir of Dale)',
        classOrRole: 'Dragon-slayer & Captain',
        alignment: 'Lawful Good',
        faction: 'Men of Lake-town',
        disposition: 'Neutral',
        ac: '17',
        hp: '92',
        voiceCue: 'Somber, resonant bass; speaks plainly without boast'
      }
    }
  },
  {
    id: 'node-arkenstone',
    type: 'entity',
    position: { x: 2370, y: 520 },
    data: {
      label: 'The Arkenstone of Thráin',
      entityType: 'Item',
      shape: 'sticky',
      bgColor: '#f0f9ff',
      aliases: ['Arkenstone', 'Heart of the Mountain'],
      tags: ['dragon-hoard', 'dale-parley'],
      portrait: ARKENSTONE_TOKEN_ART,
      portraitMode: 'token',
      statusIcons: ['Gem', 'Sparkles'],
      publicNotes:
        '*The Heart of the Mountain* — Great globe-like multifaceted jewel shining with inner white fire dimmed by crimson and silver light. Secretly pocketed by [[Bilbo Baggins]] as his "fourteenth share" and handed at midnight to [[Bard the Bowman]] and [[Thranduil (Elvenking)]] to avert war.',
      partyNotes:
        'Thorin swore upon his beard to avenge anyone withholding this stone... morning parley at the Gate is going to be explosive!',
      dmNotes:
        "Ultimate diplomatic lever at [[Siege of the Lonely Mountain]]. Will eventually be laid upon [[Thorin Oakenshield]]'s breast in his tomb deep under [[The Lonely Mountain (Erebor)]].",
      dndFields: {
        rarity: 'Artifact',
        attunement: false,
        holder: 'Bard & Thranduil (Bargaining Chip)'
      }
    }
  },
  {
    id: 'node-bilbo',
    type: 'entity',
    position: { x: 2370, y: 765 },
    data: {
      label: 'Bilbo Baggins',
      entityType: 'PC',
      shape: 'pill',
      subMapId: 'submap-hobbit-bilbo',
      bgColor: '#ecfdf5',
      customPorts: [
        {
          id: 'p-bilbo-ring',
          side: 'bottom',
          offset: 0.2,
          label: 'Ring Pocket',
          shape: 'diamond',
          color: '#d97706',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'p-bilbo-sting',
          side: 'bottom',
          offset: 0.48,
          label: 'Scabbard',
          shape: 'diamond',
          color: '#64748b',
          visibility: 'public',
          showLabel: true
        }
      ],
      aliases: ['Bilbo', 'Burglar', 'Ring-winner'],
      tags: ['thorins-company', 'dale-parley', 'ring-lore'],
      portrait: BILBO_TOKEN_ART,
      portraitMode: 'token',
      baseScale: 1.08,
      stats: 'AC 17 | HP 35',
      statusIcons: ['Footprints', 'Key'],
      publicNotes:
        'Resourceful Hobbit "Burglar" of [[Thorin & Company]]. Rescued his friends from spiders and elven dungeons, uncovered [[Smaug the Golden]]\'s weak spot, and crept down from [[The Lonely Mountain (Erebor)]] tonight wearing [[Bilbo\'s "Magic" Ring]] to trade [[The Arkenstone of Thráin]] for peace—earning praise from the newly returned [[Gandalf the Grey]].',
      partyNotes:
        "Climbed back up the rope to relieve Bombur's watch so [[Balin]] and the dwarves won't know what he did until morning!",
      dmNotes:
        'AC 17 reflects [[Sting & Mithril Mail-Coat]]. When [[Thorin Oakenshield]] discovers Bilbo gave away the Arkenstone, Thorin will nearly hurl him from the wall until [[Gandalf the Grey]] intervenes in full wizardly majesty.',
      dndFields: {
        ancestry: 'Hobbit (Baggins & Took)',
        classOrRole: 'Expert Burglar (Rogue 5)',
        alignment: 'Neutral Good',
        faction: 'Thorin & Company',
        disposition: 'Allied',
        ac: '17',
        hp: '35',
        voiceCue: 'Polite Westron manners mixed with plucky Tookish wit'
      }
    }
  },
  {
    id: 'node-ring',
    type: 'entity',
    position: { x: 2370, y: 1015 },
    data: {
      label: 'Bilbo\'s "Magic" Ring',
      entityType: 'Item',
      shape: 'sticky',
      portrait: ONE_RING_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#fef3c7',
      aliases: ['Magic Ring', 'My Precious'],
      tags: ['ring-lore'],
      statusIcons: ['Eye', 'Sparkles'],
      publicNotes:
        "Plain golden ring found on the cold tunnel floor near [[Gollum]]'s lake, rendering [[Bilbo Baggins]] completely invisible save for a faint shadow in full noon sun.",
      partyNotes:
        'Kept secret from the dwarves until Mirkwood! Seems harmless enough, though Bilbo keeps fingering it inside his waistcoat pocket.',
      dmNotes:
        "DM SECRET: Truly **The One Ring** forged by [[The Necromancer (Dol Guldur)]] (Sauron)! [[Gandalf the Grey]] already harbors quiet unease about Bilbo's changing story of how [[Gollum]] parted with it.",
      dndFields: {
        rarity: 'Artifact',
        attunement: true,
        holder: 'Bilbo Baggins'
      }
    }
  },

  // ============================================================================
  // COLUMN 7 (x = 2825) — BEFORE THE GATE & NORTHERN THREAT
  // ============================================================================
  {
    id: 'node-bolg',
    type: 'entity',
    position: { x: 2815, y: -180 },
    data: {
      label: 'Bolg of the North',
      entityType: 'NPC',
      shape: 'box',
      groupId: 'grp-hobbit-gundabad',
      portrait: BOLG_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#ffe4e6',
      isHidden: true,
      aliases: ['Bolg', 'Son of Azog'],
      tags: ['five-armies'],
      stats: 'AC 18 | HP 142',
      statusIcons: ['Skull', 'Sword'],
      publicNotes: 'Dread goblin warlord of Mount Gundabad in the far North.',
      dmNotes:
        'DM SECRET: Son of Azog; marching forced-march by night at the head of [[Goblins of the North]] and [[Wild Wargs of the North]] to avenge [[The Great Goblin]] and seize [[The Lonely Mountain (Erebor)]]. Surrounded by a bodyguard of huge steel-scimitared goblins.',
      dndFields: {
        ancestry: 'Great Northern Goblin',
        classOrRole: 'Warlord of Gundabad',
        alignment: 'Chaotic Evil',
        faction: 'Goblins of the North',
        disposition: 'Hostile',
        ac: '18',
        hp: '142',
        voiceCue: 'Iron-throated war-cry over clashing shields'
      }
    }
  },
  {
    id: 'node-siege',
    type: 'entity',
    position: { x: 2815, y: 185 },
    data: {
      label: 'Siege of the Lonely Mountain',
      entityType: 'Event',
      shape: 'box',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#fef3c7',
      tags: ['dale-parley', 'five-armies'],
      baseScale: 1.08,
      statusIcons: ['AlertTriangle', 'Scale'],
      publicNotes:
        'Bitter standoff before the walled-up Front Gate of [[The Lonely Mountain (Erebor)]]: [[Bard the Bowman]] and [[Thranduil (Elvenking)]] blockade the valley demanding aid for [[Ruins of Lake-town (Esgaroth)]], while [[Thorin Oakenshield]] refuses parley under arms and awaits [[Dáin Ironfoot]].',
      partyNotes:
        'Dawn parley is our last chance to prevent Elves, Men, and Dwarves from slaughtering one another at the gate!',
      dmNotes:
        'Just as [[Dáin Ironfoot]] prepares to attack the blockade to reach [[Thorin Oakenshield]], the sky will blacken with bats and [[Gandalf the Grey]] will halt the battle-lines: *"Halt! Dread has come upon you all! The Goblins are upon you!"*',
      dndFields: {
        questStatus: 'Active',
        sessionDate: 'Late Autumn — Eve of Battle'
      }
    }
  },
  {
    id: 'node-roac',
    type: 'entity',
    position: { x: 2815, y: 470 },
    data: {
      label: 'Roäc the Raven',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#f8fafc',
      stats: 'AC 13 | HP 18',
      statusIcons: ['Feather'],
      publicNotes:
        "153-year-old chief raven of Ravenhill (son of Carc), slow of wing and bald-headed, able to speak Westron with [[Thorin & Company]]. Brought first word of [[Smaug the Golden]]'s death, urged [[Thorin Oakenshield]] to trust [[Bard the Bowman]], and sent swift ravens to summon [[Dáin Ironfoot]].",
      dmNotes:
        'Wise voice of conscience: warned Thorin *"Treasure is likely to be your death, though the dragon is no more!"*',
      dndFields: {
        ancestry: 'Ancient Talking Raven',
        classOrRole: 'Chief Messenger of Ravenhill',
        alignment: 'Lawful Good',
        faction: 'Ravens of Ravenhill',
        disposition: 'Allied',
        ac: '13',
        hp: '18',
        voiceCue: 'Croaking, dignified, ancient courtly cadence'
      }
    }
  },
  {
    id: 'node-gandalf',
    type: 'entity',
    position: { x: 2815, y: 765 },
    data: {
      label: 'Gandalf the Grey',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-erebor',
      subMapId: 'submap-hobbit-gandalf',
      bgColor: '#f5f3ff',
      aliases: ['Gandalf', 'Mithrandir', 'The Grey Pilgrim'],
      tags: ['thorins-company', 'white-council', 'five-armies'],
      portrait: GANDALF_TOKEN_ART,
      portraitMode: 'token',
      baseScale: 1.06,
      stats: 'AC 17 | HP 165',
      statusIcons: ['Wand2', 'Sparkles'],
      publicNotes:
        "Wandering Grey Pilgrim who launched the quest at [[Bag End (The Shire)]] and wields the elven blade *Glamdring*. Just revealed himself inside the Dale camp tonight, praising [[Bilbo Baggins]]'s courage with [[The Arkenstone of Thráin]] and hinting darkly that unpleasant news approaches.",
      partyNotes:
        'Finally back! Look at [[Where Did Gandalf Vanish To?]]—he told Bilbo *"There is an unpleasant time just in front of you"* with a very grave face.',
      dmNotes:
        "Returned from the White Council's expulsion of [[The Necromancer (Dol Guldur)]] and already suspects [[Bolg of the North]]'s northern muster. Will mediate between [[Thorin Oakenshield]], [[Bard the Bowman]], [[Thranduil (Elvenking)]], and [[Dáin Ironfoot]] the instant goblin horns sound.",
      dndFields: {
        ancestry: 'Istari (Wizard)',
        classOrRole: 'Grey Pilgrim & Strategist',
        alignment: 'Neutral Good',
        faction: 'White Council',
        disposition: 'Allied',
        ac: '17',
        hp: '165',
        voiceCue: 'Crackling authority softened by sudden, fond amusement'
      }
    }
  },
  {
    id: 'node-sting',
    type: 'entity',
    position: { x: 2815, y: 1015 },
    data: {
      label: 'Sting & Mithril Mail-Coat',
      entityType: 'Item',
      shape: 'sticky',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#f0f9ff',
      aliases: ['Sting', 'Mithril Coat'],
      tags: ['dragon-hoard', 'thorins-company'],
      statusIcons: ['Sword', 'Shield'],
      publicNotes:
        'Gondolin-forged elven short-blade that shines cold blue whenever goblins draw near, paired with the corset of silvered *mithril* rings [[Thorin Oakenshield]] gifted [[Bilbo Baggins]] as first payment from [[The Lonely Mountain (Erebor)]].',
      partyNotes:
        "Keep an eye on Sting's blade—if it starts glowing blue near the Mountain, goblins are close!",
      dmNotes:
        "Foreshadowing cue! Have *Sting* flare bright blue inside Bilbo's scabbard moments before [[Goblins of the North]] round the northern spurs of Erebor.",
      dndFields: {
        rarity: 'Very Rare',
        attunement: false,
        holder: 'Bilbo Baggins'
      }
    }
  },

  // ============================================================================
  // COLUMN 8 (x = 3210) — THE LONELY MOUNTAIN GATE & GOBLIN HOST
  // ============================================================================
  {
    id: 'node-goblins-north',
    type: 'entity',
    position: { x: 3235, y: -180 },
    data: {
      label: 'Goblins of the North',
      entityType: 'Army / Host',
      shape: 'box',
      groupId: 'grp-hobbit-gundabad',
      bgColor: '#ffe4e6',
      isHidden: true,
      tags: ['five-armies'],
      statusIcons: ['AlertTriangle', 'Skull'],
      publicNotes: 'Unseen goblin legions gathering at Mount Gundabad.',
      dmNotes:
        'DM SECRET: **Army #4 of the Five Armies** — Countless Goblins of Mount Gundabad, the Grey Mountains, and the Misty Mountains marching beneath a sun-blotting cloud of giant bats under [[Bolg of the North]]!',
      dndFields: {
        influence: 'Mount Gundabad & Grey Mountains',
        alignment: 'Chaotic Evil',
        headquarters: 'Mount Gundabad',
        goal: "Avenge the Great Goblin and conquer Erebor's halls"
      }
    }
  },
  {
    id: 'node-thorin',
    type: 'entity',
    position: { x: 3235, y: 185 },
    data: {
      label: 'Thorin Oakenshield',
      entityType: 'PC',
      shape: 'box',
      groupId: 'grp-hobbit-erebor',
      subMapId: 'submap-hobbit-thorin',
      bgColor: '#fef3c7',
      aliases: ['Thorin', 'King under the Mountain'],
      tags: ['thorins-company', 'dragon-hoard', 'five-armies'],
      portrait: THORIN_TOKEN_ART,
      portraitMode: 'token',
      baseScale: 1.08,
      stats: 'AC 19 | HP 112',
      statusIcons: ['Crown', 'Coins'],
      publicNotes:
        'Self-proclaimed King under the Mountain, grandson of Thrór. Clad in royal mail inside [[The Lonely Mountain (Erebor)]], consumed by fierce dragon-sickness over the hoard and searching obsessively for [[The Arkenstone of Thráin]] while awaiting [[Dáin Ironfoot]].',
      partyNotes:
        'Refuses to part with a single coin while armed hosts camp in Dale; even [[Balin]] and [[Fíli & Kíli]] walk on eggshells around him right now.',
      dmNotes:
        'Though blinded by gold-lust tonight, the sight of [[Goblins of the North]] and [[Wild Wargs of the North]] overrunning Dale will break his madness—he will charge forth crying *"To me! O my kinsfolk!"* in a heroic final stand.',
      dndFields: {
        ancestry: 'Longbeard Dwarf',
        classOrRole: 'King under the Mountain (Fighter 9)',
        alignment: 'Lawful Neutral',
        faction: 'Thorin & Company',
        disposition: 'Suspicious',
        ac: '19',
        hp: '112',
        voiceCue: 'Haughty, resonant royal formality strained by sleepless obsession'
      }
    }
  },
  {
    id: 'node-erebor',
    type: 'entity',
    position: { x: 3220, y: 425 },
    data: {
      label: 'The Lonely Mountain (Erebor)',
      entityType: 'Location',
      shape: 'arch',
      groupId: 'grp-hobbit-erebor',
      entityWidth: 270,
      entityHeight: 185,
      bgColor: '#fef3c7',
      customPorts: [
        {
          id: 'p-erebor-secret',
          side: 'bottom',
          offset: 0.22,
          label: 'Secret Door',
          shape: 'diamond',
          color: '#d97706',
          visibility: 'public',
          showLabel: true
        },
        {
          id: 'p-erebor-gate',
          side: 'bottom',
          offset: 0.72,
          label: 'Main Gate',
          shape: 'diamond',
          color: '#10b981',
          visibility: 'public',
          showLabel: true
        }
      ],
      aliases: ['Erebor', 'Lonely Mountain', 'The Lonely Mountain'],
      tags: ['dragon-hoard', 'five-armies'],
      portrait: EREBOR_GATE_CARD_ART,
      portraitMode: 'card',
      baseScale: 1.06,
      statusIcons: ['Mountain', 'Castle'],
      publicNotes:
        "Isolated peak rising above Wilderland and the ruined valley of Dale, housing the vast halls of Thrór and [[Smaug the Golden]]'s uncounted golden hoard. [[Thorin & Company]] have masoned a dry-stone wall across the Great Gate with a water-channel defense.",
      dmNotes:
        'Two great rocky spurs extend south framing the valley of Dale—key high ground (especially Ravenhill on the southwest spur) for the coming Battle of Five Armies.',
      dndFields: {
        region: 'Northeast Wilderland',
        locationType: 'Dwarven Kingdom & Dragon Hoard',
        dangerTier: 'Extreme (Imminent Five-Army Battleground)'
      }
    }
  },
  {
    id: 'node-company',
    type: 'entity',
    position: { x: 3235, y: 765 },
    data: {
      label: 'Thorin & Company',
      entityType: 'Organization',
      shape: 'box',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#fef3c7',
      tags: ['thorins-company', 'five-armies'],
      statusIcons: ['Shield', 'Users'],
      publicNotes:
        'The thirteen dwarven companions (*Thorin, Balin, Dwalin, Fíli, Kíli, Dori, Nori, Ori, Óin, Glóin, Bifur, Bofur, and Bombur*) fortified inside [[The Lonely Mountain (Erebor)]] alongside their burglar [[Bilbo Baggins]].',
      partyNotes:
        'Bombur was happy to let Bilbo take the chilly midnight watch on the gate-wall for a warm nap!',
      dmNotes:
        "Equipped in fine ancestral war-gear from Erebor's armories; several dwarves secretly wish Thorin would settle fairly with [[Bard the Bowman]] but will never betray their oath to Durin's heir.",
      dndFields: {
        influence: 'Gatehouse of Erebor',
        alignment: 'Lawful Good',
        headquarters: 'The Lonely Mountain (Erebor)',
        goal: 'Restore the Kingdom under the Mountain'
      }
    }
  },
  {
    id: 'node-balin',
    type: 'entity',
    position: { x: 3235, y: 1015 },
    data: {
      label: 'Balin',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#fef3c7',
      tags: ['thorins-company'],
      stats: 'AC 17 | HP 65',
      statusIcons: ['Users', 'Book'],
      publicNotes:
        'White-bearded elder statesman and keen-eyed lookout of [[Thorin & Company]]. Was the only dwarf willing to accompany [[Bilbo Baggins]] partway down the dark tunnel toward [[Smaug the Golden]].',
      partyNotes:
        "Bilbo's truest friend among the dwarves—quietly worried sick about [[Thorin Oakenshield]]'s mood.",
      dmNotes:
        'Will remain affectionate toward Bilbo no matter how angry Thorin grows tomorrow morning, and years later visits [[Bag End (The Shire)]] with Gandalf.',
      dndFields: {
        ancestry: 'Longbeard Dwarf',
        classOrRole: 'Elder Counselor & Watchman',
        alignment: 'Lawful Good',
        faction: 'Thorin & Company',
        disposition: 'Allied',
        ac: '17',
        hp: '65',
        voiceCue: 'Kindly, grandfatherly burr; thoughtful sigh before hard truths'
      },
      loreCallouts: {
        party: {
          visible: true,
          offsetX: -35,
          offsetY: 185,
          width: 315,
          height: 128,
          tetherParentAnchor: { side: 'bottom', offset: 0.5 },
          tetherBoxAnchor: { side: 'top', offset: 0.5 },
          tetherPathStyle: 'straight',
          tetherLineStyle: 'dotted'
        }
      }
    }
  },

  // ============================================================================
  // COLUMN 9 (x = 3595) — EASTERN FLANK, IRON HILLS & WILD WARGS
  // ============================================================================
  {
    id: 'node-wargs-north',
    type: 'entity',
    position: { x: 3665, y: -180 },
    data: {
      label: 'Wild Wargs of the North',
      entityType: 'Army / Host',
      shape: 'box',
      groupId: 'grp-hobbit-gundabad',
      bgColor: '#ffe4e6',
      isHidden: true,
      tags: ['five-armies'],
      statusIcons: ['AlertTriangle', 'Flame'],
      publicNotes: 'Ferocious demonic wolf-packs of the northern wastes.',
      dmNotes:
        'DM SECRET: **Army #5 of the Five Armies** — Savage grey Wild Wolves allied with [[Goblins of the North]] under [[Bolg of the North]], bearing goblin riders and pack-leaders into the valley of Dale!',
      dndFields: {
        influence: 'Wilderland & Northern Wastes',
        alignment: 'Chaotic Evil',
        headquarters: 'Foothills of Gundabad',
        goal: 'Hunt down fleeing Men, Elves, and Dwarves alongside the goblins'
      }
    }
  },
  {
    id: 'node-dain',
    type: 'entity',
    position: { x: 3665, y: 185 },
    data: {
      label: 'Dáin Ironfoot',
      entityType: 'NPC',
      shape: 'box',
      groupId: 'grp-hobbit-erebor',
      portrait: DAIN_TOKEN_ART,
      portraitMode: 'token',
      bgColor: '#f1f5f9',
      aliases: ['Dain', 'Dain Ironfoot', 'Lord of the Iron Hills'],
      tags: ['five-armies'],
      stats: 'AC 19 | HP 135',
      statusIcons: ['Shield', 'Crown'],
      publicNotes:
        "Grim, veteran Lord of the Iron Hills and second cousin to [[Thorin Oakenshield]]. Answered [[Roäc the Raven]]'s summons at breakneck speed at the head of [[Dwarves of the Iron Hills]]—now less than a morning's march from [[The Lonely Mountain (Erebor)]].",
      dmNotes:
        "Fiery in war yet honorable and wise in peace: once [[Thorin Oakenshield]] falls, Dáin becomes King under the Mountain and honors Bilbo's fourteenth-share bargain with [[Bard the Bowman]].",
      dndFields: {
        ancestry: 'Longbeard Dwarf',
        classOrRole: 'Lord of the Iron Hills',
        alignment: 'Lawful Good',
        faction: 'Dwarves of the Iron Hills',
        disposition: 'Suspicious',
        ac: '19',
        hp: '135',
        voiceCue: "Blunt, ironclad soldier's bark; fiercely loyal to kin"
      }
    }
  },
  {
    id: 'node-iron-hills',
    type: 'entity',
    position: { x: 3665, y: 470 },
    data: {
      label: 'Dwarves of the Iron Hills',
      entityType: 'Army / Host',
      shape: 'box',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#ffe4e6',
      tags: ['five-armies'],
      statusIcons: ['Shield', 'Sword'],
      publicNotes:
        '**Army #3 of the Five Armies** — Five hundred veteran dwarven heavy infantry led by [[Dáin Ironfoot]], clad in knee-length steel hauberks and bearing two-handed mattocks and broadswords after a forced march from the east.',
      dmNotes:
        'Arrive just after dawn parley; poised to clash with [[Men of Lake-town]] and [[Wood-elves of Mirkwood]] until [[Gandalf the Grey]] reveals [[Goblins of the North]] and [[Wild Wargs of the North]].',
      dndFields: {
        influence: 'Eastern Approaches to Erebor',
        alignment: 'Lawful Neutral',
        headquarters: 'The Iron Hills',
        goal: 'Break the siege and reinforce Thorin Oakenshield'
      }
    }
  },
  {
    id: 'node-fili-kili',
    type: 'entity',
    position: { x: 3665, y: 765 },
    data: {
      label: 'Fíli & Kíli',
      entityType: 'NPC',
      shape: 'pill',
      groupId: 'grp-hobbit-erebor',
      bgColor: '#fef3c7',
      aliases: ['Fili and Kili', 'Fili & Kili'],
      tags: ['thorins-company'],
      stats: 'AC 17 | HP 58',
      statusIcons: ['Sword'],
      publicNotes:
        'Youngest, sharpest-eyed nephews of [[Thorin Oakenshield]] in [[Thorin & Company]], golden-bearded violin players who scouted Ravenhill and helped [[Bilbo Baggins]] locate the hidden western door.',
      partyNotes: 'Always upbeat even in spider-webs or barrels—fiercely devoted to Uncle Thorin.',
      dmNotes:
        "Heirs presumptive to Thorin; during the climax against [[Bolg of the North]]'s bodyguard, both brothers will fight valiantly defending their fallen uncle with shield and body.",
      dndFields: {
        ancestry: 'Longbeard Dwarves',
        classOrRole: 'Royal Nephews & Outriders',
        alignment: 'Lawful Good',
        faction: 'Thorin & Company',
        disposition: 'Allied',
        ac: '17',
        hp: '58',
        voiceCue: 'Eager, energetic banter; quick laughter and fierce loyalty'
      }
    }
  }
]

export const STARTER_EDGES: DndEdge[] = [
  // ============================================================================
  // A. WEST-TO-EAST EXPEDITION JOURNEY TRAIL (Dotted Gold)
  // ============================================================================
  {
    id: 'edge-trail-1',
    type: 'dndEdge',
    source: 'node-bag-end',
    target: 'node-rivendell',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'East Road',
      preset: 'Journey / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes: 'First leg of the expedition from Hobbiton through the Trollshaws.'
    }
  },
  {
    id: 'edge-trail-2',
    type: 'dndEdge',
    source: 'node-rivendell',
    target: 'node-goblin-town',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'High Pass Storm',
      preset: 'Journey / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes: "Stone-giants in the thunder drove the Company into the goblins' front porch.",
      labelPorts: [
        {
          id: 'lp-high-pass-ambush',
          side: 'top',
          offset: 0.38,
          label: 'Cave Ambush',
          shape: 'diamond',
          color: '#ef4444',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'edge-greatgoblin-proxy-trail2',
    type: 'dndEdge',
    source: 'node-great-goblin',
    target: 'proxy-edge-trail-2',
    sourceHandle: 'bl',
    targetHandle: 'lp-high-pass-ambush',
    data: {
      label: 'Ambushed Cave Camp',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Meta-link anchored directly to High Pass Storm's styled Cave Ambush label port."
    }
  },
  {
    id: 'edge-trail-3',
    type: 'dndEdge',
    source: 'node-goblin-town',
    target: 'node-beorn',
    sourceHandle: 'tr',
    targetHandle: 'bl',
    data: {
      label: 'Carrock Crossing',
      preset: 'Journey / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "[[The Great Eagles]] carried the bruised Company from the pine-glade above [[Goblin-town (Misty Mountains)]] onto the rocky eyrie of the Carrock before walking south to [[Beorn]].",
      labelPos: { x: 4, y: 12 }
    }
  },
  {
    id: 'edge-trail-4',
    type: 'dndEdge',
    source: 'node-beorn',
    target: 'node-mirkwood',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'To Forest Gate',
      preset: 'Journey / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Using ponies lent by [[Beorn]], the expedition reached the overgrown Elf-path gate of [[Mirkwood & Elvenking's Halls]], where [[Gandalf the Grey]] warned them never to stray off the trail."
    }
  },
  {
    id: 'edge-trail-5',
    type: 'dndEdge',
    source: 'node-mirkwood',
    target: 'node-laketown',
    sourceHandle: 'p-mirk-river',
    targetHandle: 'tl',
    data: {
      label: 'Barrels Out of Bond',
      preset: 'Journey / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "[[Bilbo Baggins|Bilbo]] floated the thirteen imprisoned dwarves inside empty wine-casks down the Forest River out of [[Mirkwood & Elvenking's Halls]] into Long Lake.",
      partyNotes:
        'Half-drowned and bruised inside apple-casks, yet somehow every single barrel washed ashore below [[Ruins of Lake-town (Esgaroth)|Esgaroth]]!',
      waypoints: [{ id: 'wp-trail-5', x: 1865, y: 668 }]
    }
  },
  {
    id: 'edge-trail-6',
    type: 'dndEdge',
    source: 'node-laketown',
    target: 'node-erebor',
    sourceHandle: 'tr',
    targetHandle: 'p-erebor-secret',
    data: {
      label: 'Up Running River',
      preset: 'Journey / Trail',
      color: '#eab308',
      lineStyle: 'dotted',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Rowed north from Lake-town up the Running River with ponies and provisions to camp on the western spur of [[The Lonely Mountain (Erebor)]].',
      waypoints: [
        { id: 'wp-trail-6a', x: 2295, y: 675 },
        { id: 'wp-trail-6b', x: 2740, y: 675 },
        { id: 'wp-trail-6c', x: 3095, y: 645 }
      ],
      labelPos: { x: 20, y: -12 }
    }
  },

  // ============================================================================
  // B. SHIRE, RIVENDELL & MISTY MOUNTAINS
  // ============================================================================
  {
    id: 'edge-map-bagend',
    type: 'dndEdge',
    source: 'node-map',
    target: 'node-bag-end',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Unfurled at Party',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "During the Unexpected Party at [[Bag End (The Shire)]], [[Gandalf the Grey]] placed [[Thrór's Map & Silver Key]] onto the table beside [[Bilbo Baggins]]'s supper dishes."
    }
  },
  {
    id: 'edge-elrond-map',
    type: 'dndEdge',
    source: 'node-elrond',
    target: 'node-map',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Read Moon-letters',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        '"Stand by the grey stone when the thrush knocks, and the setting sun with the last light of Durin\'s Day will shine upon the key-hole."',
      dmNotes:
        "[[Elrond]] read these silver runes under a crescent midsummer moon — the exact key that unlocked [[The Lonely Mountain (Erebor)|Erebor]]'s five-foot secret door.",
      loreCallouts: {
        public: {
          visible: true,
          offsetX: 145,
          offsetY: -295,
          width: 320,
          height: 150,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.25 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      },
      waypoints: [{ id: 'wp-elrond-map', x: 386, y: 158 }]
    }
  },
  {
    id: 'edge-elrond-rivendell',
    type: 'dndEdge',
    source: 'node-elrond',
    target: 'node-rivendell',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Master of',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        'Wise elf-lord and loremaster of [[Rivendell (Last Homely House)]], healer of weary travelers and reader of ancient runes and Gondolin-blades.'
    }
  },
  {
    id: 'edge-gg-goblintown',
    type: 'dndEdge',
    source: 'node-great-goblin',
    target: 'node-goblin-town',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Ruled (Slain)',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        'Enormous chieftain of [[Goblin-town (Misty Mountains)]] until [[Gandalf the Grey]] struck him down in a flash of white light beside the cavern fire.',
      dmNotes:
        'Word of his death by *Glamdring* (the "Beater") sparked fury from [[Northern Threat: Mount Gundabad|the northern peaks]] to the Grey Mountains.'
    }
  },
  {
    id: 'edge-gollum-goblintown',
    type: 'dndEdge',
    source: 'node-gollum',
    target: 'node-goblin-town',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Dark lake beneath',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Far beneath the shouting roots of [[Goblin-town (Misty Mountains)]], [[Gollum]] paddled his slimy flat-boat around a cold subterranean lake feeding on blind fish and stray goblins.'
    }
  },
  {
    id: 'edge-eagles-beorn',
    type: 'dndEdge',
    source: 'node-eagles',
    target: 'node-beorn',
    sourceHandle: 'r',
    targetHandle: 'tl',
    data: {
      label: 'Bore Company toward',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Returning an old debt to [[Gandalf the Grey]], the Lord of [[The Great Eagles]] flew the Company off the burning pine-slopes safely toward [[Beorn]]'s Carrock.",
      waypoints: [{ id: 'wp-eagles-beorn', x: 1432, y: 14 }],
      labelPos: { x: 0, y: 2 }
    }
  },
  {
    id: 'edge-gollum-ring',
    type: 'dndEdge',
    source: 'node-gollum',
    target: 'node-ring',
    sourceHandle: 'b',
    targetHandle: 'bl',
    data: {
      label: "Lost 'My Precious'",
      preset: 'Seeking / Claiming',
      color: '#3b82f6',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes: 'Outwitted in the riddle-game beneath the Misty Mountains.',
      partyNotes: 'Gollum screamed "Thief! Baggins! We hates it forever!" as Bilbo fled invisible.',
      dmNotes:
        "Worn for centuries until its will stirred anew — slipping from [[Gollum]]'s fingers straight into [[Bilbo Baggins]]'s path near the roots of the mountain.",
      waypoints: [
        { id: 'wp-gollum-ring-1', x: 1265, y: 1225 },
        { id: 'wp-gollum-ring-2', x: 2245, y: 1225 }
      ],
      labelPos: { x: -245, y: 0 }
    }
  },

  // ============================================================================
  // C. MIRKWOOD, PLAYER THEORY & NECROMANCER SECRETS
  // ============================================================================
  {
    id: 'edge-mirkwood-elves',
    type: 'dndEdge',
    source: 'node-mirkwood',
    target: 'node-wood-elves',
    sourceHandle: 'p-mirk-elves',
    targetHandle: 'bl',
    data: {
      label: 'Home realm of',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Deep woodland glades and pillared caves beneath the Forest River where [[Wood-elves of Mirkwood]] feasted by starlight before marching east with [[Thranduil (Elvenking)]].',
      waypoints: [{ id: 'wp-mirkwood-elves', x: 1852, y: 205 }]
    }
  },
  {
    id: 'edge-theory-mirkwood',
    type: 'dndEdge',
    source: 'node-theory-gandalf',
    target: 'node-mirkwood',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Parted ways at border',
      preset: 'Secret',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isPlayerCreated: true,
      publicNotes:
        "At the eaves of [[Mirkwood & Elvenking's Halls]], [[Gandalf the Grey]] spurred his white horse south with a stern warning not to leave the Elf-path.",
      partyNotes: 'Why ride south right when we needed our wizard most?'
    }
  },
  {
    id: 'edge-ring-necromancer',
    type: 'dndEdge',
    source: 'node-ring',
    target: 'node-necromancer',
    sourceHandle: 'bl',
    targetHandle: 'br',
    data: {
      label: 'The One Ring of Power',
      preset: 'Secret',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes:
        "Bound to the Dark Lord's spirit; slipped off Gollum's finger seeking a way back into the world.",
      waypoints: [{ id: 'wp-ring-necro', x: 2050, y: 1162 }]
    }
  },
  {
    id: 'edge-gandalf-necromancer',
    type: 'dndEdge',
    source: 'node-gandalf',
    target: 'node-necromancer',
    sourceHandle: 'bl',
    targetHandle: 'b',
    data: {
      label: 'White Council Assault',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Gandalf, Elrond, Galadriel, and Saruman drove the Necromancer out of Dol Guldur.',
      waypoints: [
        { id: 'wp-gandalf-necro-1', x: 2660, y: 1280 },
        { id: 'wp-gandalf-necro-2', x: 1825, y: 1280 }
      ],
      labelPos: { x: 60, y: 0 }
    }
  },

  // ============================================================================
  // D. LAKE-TOWN, SMAUG & THE DALE PARLEY
  // ============================================================================
  {
    id: 'edge-thranduil-elves',
    type: 'dndEdge',
    source: 'node-thranduil',
    target: 'node-wood-elves',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Commands Army #1',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        "[[Thranduil (Elvenking)]] led a swift spear-host out of [[Mirkwood & Elvenking's Halls]], bringing famine-relief to Long Lake before marching north to [[Siege of the Lonely Mountain|Erebor]].",
      waypoints: [{ id: 'wp-thranduil-elves', x: 2280, y: -36 }],
      labelPos: { x: 8, y: -4 }
    }
  },
  {
    id: 'edge-thranduil-bard',
    type: 'dndEdge',
    source: 'node-thranduil',
    target: 'node-bard',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Allied in Dale camp',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'none',
      publicNotes:
        'Elven spearmen and Dale bowmen share watch-fires across the ruined market-square, bound by gratitude after [[Thranduil (Elvenking)]] fed the survivors of [[Ruins of Lake-town (Esgaroth)|Esgaroth]].'
    }
  },
  {
    id: 'edge-bard-smaug',
    type: 'dndEdge',
    source: 'node-bard',
    target: 'node-smaug',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Slew with Black Arrow',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Standing knee-deep in freezing water as Esgaroth burned, [[Bard the Bowman]] heard the old thrush's secret and loosed Girion's Black Arrow into [[Smaug the Golden]]'s bare left breast.",
      waypoints: [{ id: 'wp-bard-smaug', x: 2290, y: 160 }]
    }
  },
  {
    id: 'edge-smaug-laketown',
    type: 'dndEdge',
    source: 'node-smaug',
    target: 'node-laketown',
    sourceHandle: 'br',
    targetHandle: 'tr',
    data: {
      label: 'Burned in Dragon-fire',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Descending like a tempest of green fire, [[Smaug the Golden]] torched the wooden bridges and market halls of [[Ruins of Lake-town (Esgaroth)]] before crashing down upon the town itself.',
      waypoints: [{ id: 'wp-smaug-lake', x: 2295, y: 626 }]
    }
  },
  {
    id: 'edge-bard-men',
    type: 'dndEdge',
    source: 'node-bard',
    target: 'node-men-laketown',
    sourceHandle: 'bl',
    targetHandle: 'r',
    data: {
      label: 'Leads Army #2',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        "By right of Girion's blood and the dragon-slaying deed, the townsfolk proclaimed [[Bard the Bowman]] captain of [[Men of Lake-town]] above the scheming [[Master of Lake-town]].",
      waypoints: [{ id: 'wp-bard-men', x: 2290, y: 455 }]
    }
  },
  {
    id: 'edge-men-laketown-home',
    type: 'dndEdge',
    source: 'node-men-laketown',
    target: 'node-laketown',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Survivors of',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Homeless fishers, guardsmen, and merchants displaced from [[Ruins of Lake-town (Esgaroth)]] into lakeside relief huts before winter closes Long Lake in ice.'
    }
  },
  {
    id: 'edge-master-laketown',
    type: 'dndEdge',
    source: 'node-master-laketown',
    target: 'node-laketown',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Clings to office in',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        'Refusing to abdicate after the blaze, the [[Master of Lake-town]] stays behind at Long Lake claiming trade rebuilding requires a cool political head.',
      partyNotes: 'Tried to row away with his gold while Bard defended the bridges!'
    }
  },
  {
    id: 'edge-bilbo-arkenstone',
    type: 'dndEdge',
    source: 'node-bilbo',
    target: 'node-arkenstone',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Midnight Handoff',
      preset: 'Secret',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Slipped down a rope from the Front Gate invisible to offer his fourteenth share for peace.',
      partyNotes: 'Riskiest—and noblest—burglary of the entire campaign!',
      dmNotes:
        'Left [[Thorin & Company]] believing he took his normal turn on watch so neither guard nor ally could stay his hand.',
      labelPos: { x: -14, y: 24 }
    }
  },
  {
    id: 'edge-arkenstone-bard',
    type: 'dndEdge',
    source: 'node-arkenstone',
    target: 'node-bard',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Held as Truce Lever',
      preset: 'Secret',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        '[[Bard the Bowman]] and [[Thranduil (Elvenking)]] now hold [[The Arkenstone of Thráin]] in trust until dawn parley, giving them the one treasure [[Thorin Oakenshield]] cannot ignore.'
    }
  },
  {
    id: 'edge-bilbo-ring',
    type: 'dndEdge',
    source: 'node-bilbo',
    target: 'node-ring',
    sourceHandle: 'p-bilbo-ring',
    targetHandle: 't',
    data: {
      label: 'Wears for invisibility',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        '[[Bilbo Baggins]] slips [[Bilbo\'s "Magic" Ring|his golden ring]] onto a finger whenever scouts, spiders, or watching sentries bar his path — even sneaking past Bombur on watch.',
      partyNotes:
        'Only [[Gandalf the Grey]] and [[Balin]] suspect how cleanly the burglar vanishes at will.',
      dmNotes:
        "Secretly bound to [[The Necromancer (Dol Guldur)]]; every slide onto Bilbo's finger deepens his private burden.",
      labelPos: { x: -48, y: 20 }
    }
  },
  {
    id: 'edge-bilbo-sting',
    type: 'dndEdge',
    source: 'node-bilbo',
    target: 'node-sting',
    sourceHandle: 'p-bilbo-sting',
    targetHandle: 'tl',
    data: {
      label: 'Bears blade & Mithril',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Even small hobbit burglars wear princely elf-mail and First Age Gondolin steel as dawn breaks over Dale.',
      waypoints: [{ id: 'wp-bilbo-sting', x: 2685, y: 966 }],
      labelPos: { x: 6, y: 0 }
    }
  },
  {
    id: 'edge-bilbo-gandalf',
    type: 'dndEdge',
    source: 'node-gandalf',
    target: 'node-bilbo',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: "'Well done, Mr. Baggins!'",
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'none',
      publicNotes:
        "Emerging softly from the shadows beside the Dale watch-fires, [[Gandalf the Grey]] clapped a hand on [[Bilbo Baggins]]'s shoulder after the midnight handoff of [[The Arkenstone of Thráin]].",
      partyNotes:
        'Whatever storm is breaking at dawn, having [[Gandalf the Grey|Gandalf]] back beside Bilbo feels like half an army on its own.',
      waypoints: [{ id: 'wp-bilbo-gandalf', x: 2695, y: 712 }]
    }
  },

  // ============================================================================
  // E. THE LONELY MOUNTAIN, SIEGE, IRON HILLS & EDGE-TO-LABEL SHOWCASE
  // ============================================================================
  {
    id: 'edge-thranduil-siege',
    type: 'dndEdge',
    source: 'node-thranduil',
    target: 'node-siege',
    sourceHandle: 'r',
    targetHandle: 'tl',
    data: {
      label: 'Encamped at Gate',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Silvan bowmen and spearmen hold the riverbanks before [[The Lonely Mountain (Erebor)]], demanding ancient white-gem heirlooms as well as winter aid for Dale.',
      dmNotes:
        '[[Thranduil (Elvenking)]] is fiercely reluctant to spill blood for gold: *"Long will I tarry, ere I begin this war for gold."* He will fight beside Dwarves at first goblin-horn.',
      waypoints: [{ id: 'wp-thranduil-siege', x: 2684, y: 156 }]
    }
  },
  {
    id: 'edge-bard-siege',
    type: 'dndEdge',
    source: 'node-bard',
    target: 'node-siege',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Demands 1/12th share',
      preset: 'Seeking / Claiming',
      color: '#3b82f6',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Speaking both as dragon-slayer and heir to Girion of Dale, [[Bard the Bowman]] claims one twelfth of [[The Lonely Mountain (Erebor)|Erebor]]'s hoard to rebuild both Dale and Esgaroth."
    }
  },
  {
    id: 'edge-siege-thorin',
    type: 'dndEdge',
    source: 'node-siege',
    target: 'node-thorin',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Armed Parley Standoff',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'bidirectional',
      waypoints: [{ id: 'wp-siege-thorin', x: 3165, y: 135 }],
      publicNotes:
        'Thorin refuses to bargain while armed hosts camp at his gate; Bard refuses to withdraw while Lake-men starve.',
      dmNotes:
        'At dawn parley [[Bard the Bowman]] holds aloft [[The Arkenstone of Thráin]], pushing [[Thorin Oakenshield]] to the brink of madness right before [[Dáin Ironfoot]] arrives.'
    }
  },
  {
    id: 'edge-thorin-erebor',
    type: 'dndEdge',
    source: 'node-thorin',
    target: 'node-erebor',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Fortified Front Gate',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        'Inside the Great Gate of [[The Lonely Mountain (Erebor)]], [[Thorin Oakenshield]] directed dwarven stonemasons to stack a thick dry-stone barricade crowned with shields and spears.',
      labelPorts: [
        {
          id: 'lp-front-gate',
          side: 'top',
          offset: 0.5,
          label: 'Parley Point',
          shape: 'diamond',
          color: '#f59e0b',
          visibility: 'public',
          showLabel: true
        }
      ]
    }
  },
  {
    id: 'edge-siege-proxy-gate',
    type: 'dndEdge',
    source: 'node-siege',
    target: 'proxy-edge-thorin-erebor',
    sourceHandle: 'br',
    targetHandle: 'lp-front-gate',
    data: {
      label: 'Blockading',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      labelPos: { x: -38, y: 18 },
      publicNotes:
        "Edge-to-Label link: Men and Wood-elves have sealed the valley directly against Thorin's fortified Front Gate Parley Point."
    }
  },
  {
    id: 'edge-roac-erebor',
    type: 'dndEdge',
    source: 'node-roac',
    target: 'node-erebor',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Ravenhill counselor to',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Perched upon the stony western crags of [[The Lonely Mountain (Erebor)]], ancient [[Roäc the Raven]] carries swift winged messages while urging peace over treasure.',
      waypoints: [{ id: 'wp-roac-erebor', x: 3092, y: 380 }]
    }
  },
  {
    id: 'edge-thorin-dain',
    type: 'dndEdge',
    source: 'node-thorin',
    target: 'node-dain',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Summoned via Roäc',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Dispatched by [[Roäc the Raven]]'s swift kin, messengers reached the Iron Hills summoning [[Dáin Ironfoot]] to relieve the Front Gate under arms.",
      dmNotes:
        "[[Thorin Oakenshield]] meant Dáin's army to break [[Bard the Bowman]]'s siege — unaware those five hundred heavy dwarves will soon hold the valley against [[Goblins of the North]].",
      waypoints: [{ id: 'wp-thorin-dain', x: 3562, y: 132 }]
    }
  },
  {
    id: 'edge-dain-ironhills',
    type: 'dndEdge',
    source: 'node-dain',
    target: 'node-iron-hills',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Commands Army #3',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      publicNotes:
        'Marching nonstop with baggage-packs and grim iron resolve, [[Dáin Ironfoot]] leads five hundred armored veterans of [[Dwarves of the Iron Hills]].'
    }
  },
  {
    id: 'edge-ironhills-erebor',
    type: 'dndEdge',
    source: 'node-iron-hills',
    target: 'node-erebor',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Forced march to relieve',
      preset: 'Seeking / Claiming',
      color: '#3b82f6',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Crossing the cold plains northeast of the Running River by night and grey dawn, [[Dwarves of the Iron Hills]] arrive before the eastern spur of [[The Lonely Mountain (Erebor)]].',
      waypoints: [{ id: 'wp-ironhills-erebor', x: 3610, y: 654 }]
    }
  },
  {
    id: 'edge-company-erebor',
    type: 'dndEdge',
    source: 'node-company',
    target: 'node-erebor',
    sourceHandle: 't',
    targetHandle: 'p-erebor-gate',
    data: {
      label: 'Holding Gatehouse',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        'Manning the stone parapet and arched gate-porch of [[The Lonely Mountain (Erebor)]], [[Thorin & Company]] keep watchfires burning night and day against the Dale camp.',
      labelPos: { x: 58, y: 28 }
    }
  },
  {
    id: 'edge-gandalf-company',
    type: 'dndEdge',
    source: 'node-gandalf',
    target: 'node-company',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Patron & Guide',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "Architect of [[Thorin & Company]]'s quest from the doorstep of Bag End to the doorstep of Erebor — and soon their herald of warning on the field."
    }
  },
  {
    id: 'edge-company-sting',
    type: 'dndEdge',
    source: 'node-company',
    target: 'node-sting',
    sourceHandle: 'bl',
    targetHandle: 'tr',
    data: {
      label: 'Gifted Mithril coat',
      preset: 'Possesses / Lore',
      color: '#64748b',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'forward',
      publicNotes:
        "[[Thorin Oakenshield]] placed a gleaming elven hauberk of *mithril*-steel from Erebor's royal armory upon [[Bilbo Baggins]] as earnest of [[Thorin & Company]]'s bond.",
      labelPos: { x: -24, y: 0 }
    }
  },
  {
    id: 'edge-balin-company',
    type: 'dndEdge',
    source: 'node-balin',
    target: 'node-company',
    sourceHandle: 't',
    targetHandle: 'b',
    data: {
      label: 'Elder watchman of',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'none',
      publicNotes:
        'Silver-bearded look-out man of [[Thorin & Company]], steady counsel in the dark and faithful steward of dwarven memory.',
      dmNotes:
        'Later leads an ill-fated expedition to Moria — his lifelong loyalty never wavers.'
    }
  },
  {
    id: 'edge-filikili-company',
    type: 'dndEdge',
    source: 'node-fili-kili',
    target: 'node-company',
    sourceHandle: 'l',
    targetHandle: 'r',
    data: {
      label: 'Vanguard scouts of',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'none',
      publicNotes:
        'Sharpest eyes and swiftest boots of [[Thorin & Company]], scouting the crags, river-fords, and upper ledges of Erebor ahead of their elder kin.'
    }
  },

  // ============================================================================
  // F. DM-HIDDEN NORTHERN AMBUSH (Armies #4 & #5 — Vanish in Player View!)
  // ============================================================================
  {
    id: 'edge-bolg-goblins',
    type: 'dndEdge',
    source: 'node-bolg',
    target: 'node-goblins-north',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Commands Army #4',
      preset: 'Commands',
      color: '#ef4444',
      lineStyle: 'solid',
      thickness: 3,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Gundabad & Misty Mountain goblin legions marching forced-march by night.'
    }
  },
  {
    id: 'edge-goblins-wargs',
    type: 'dndEdge',
    source: 'node-goblins-north',
    target: 'node-wargs-north',
    sourceHandle: 'r',
    targetHandle: 'l',
    data: {
      label: 'Allied Pack (Army #5)',
      preset: 'Allied',
      color: '#10b981',
      lineStyle: 'solid',
      thickness: 2,
      direction: 'bidirectional',
      isHidden: true,
      waypoints: [{ id: 'wp-goblins-wargs', x: 3555, y: -242 }],
      dmNotes: 'Goblins and Wild Wargs form the fourth and fifth armies of the coming battle.'
    }
  },
  {
    id: 'edge-bolg-siege',
    type: 'dndEdge',
    source: 'node-bolg',
    target: 'node-siege',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Descending unseen upon',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      labelPos: { x: -34, y: -34 },
      dmNotes: 'Will force Bard, Thranduil, and Dáin to unite at the last possible moment!'
    }
  },
  {
    id: 'edge-goblins-thorin',
    type: 'dndEdge',
    source: 'node-goblins-north',
    target: 'node-thorin',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Closing in under bat-cloud',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      labelPos: { x: 10, y: -26 },
      dmNotes:
        "A screaming swarm of vanguard goblins and giant bats pours round the northern ridges straight toward [[Thorin Oakenshield]]'s gatehouse."
    }
  },
  {
    id: 'edge-wargs-dain',
    type: 'dndEdge',
    source: 'node-wargs-north',
    target: 'node-dain',
    sourceHandle: 'b',
    targetHandle: 't',
    data: {
      label: 'Flanking from North',
      preset: 'Enemies / Siege',
      color: '#ef4444',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      labelPos: { x: 10, y: -26 },
      dmNotes:
        "Wolf-riders race along the eastern scree slopes beneath [[Wild Wargs of the North]] to slam into [[Dáin Ironfoot]]'s flank."
    }
  },
  {
    id: 'edge-eagles-bolg',
    type: 'dndEdge',
    source: 'node-eagles',
    target: 'node-bolg',
    sourceHandle: 'tr',
    targetHandle: 'tl',
    data: {
      label: 'Spotted northern muster',
      preset: 'Secret',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes: "Eagles will arrive from the West alongside Beorn at the battle's darkest hour.",
      loreCallouts: {
        dm: {
          visible: true,
          offsetX: -50,
          offsetY: -165,
          width: 320,
          height: 142,
          tetherParentAnchor: { side: 'top', offset: 0.5 },
          tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
          tetherPathStyle: 'curved',
          tetherLineStyle: 'dashed'
        }
      },
      waypoints: [{ id: 'wp-eagles-bolg', x: 1960, y: -175 }]
    }
  },
  {
    id: 'edge-beorn-bolg',
    type: 'dndEdge',
    source: 'node-beorn',
    target: 'node-bolg',
    sourceHandle: 'tr',
    targetHandle: 'tl',
    data: {
      label: 'Tracking in bear-form',
      preset: 'Secret',
      color: '#8b5cf6',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      dmNotes: 'Beorn will carry the mortally wounded Thorin out of the fray and crush Bolg himself.',
      waypoints: [
        { id: 'wp-beorn-bolg-1', x: 1815, y: -98 },
        { id: 'wp-beorn-bolg-2', x: 2395, y: -102 }
      ]
    }
  },
  {
    id: 'edge-gundabad-group-march',
    type: 'dndEdge',
    source: 'grp-hobbit-gundabad',
    target: 'grp-hobbit-erebor',
    sourceHandle: 'p-gund-march',
    targetHandle: 'p-erebor-grp-north',
    data: {
      label: 'Main Invasion Vector',
      preset: 'Enemies / Siege',
      color: '#991b1b',
      lineStyle: 'dashed',
      thickness: 2,
      direction: 'forward',
      isHidden: true,
      labelPos: { x: 4, y: 0 },
      dmNotes:
        'Connects custom perimeter ports directly across Group Frames—showing macro campaign armies threatening the valley of Erebor.'
    }
  }
]

// ============================================================================
// 4 CHRONOLOGICAL CAMPAIGN TIMELINE SNAPSHOTS ("TIME MACHINE")
// ============================================================================
function buildSnapshotSubset(
  allowedNodeIds: Set<string>,
  nodeOverrides: Record<string, (node: DndNode) => DndNode> = {},
  extraEdges: DndEdge[] = [],
  excludedEdgeIds: Set<string> = new Set()
): { nodes: DndNode[]; edges: DndEdge[] } {
  const nodes = STARTER_NODES.filter((n) => allowedNodeIds.has(n.id)).map((n) => {
    const cleanGroupNode =
      n.data.groupId && !allowedNodeIds.has(n.data.groupId)
        ? { ...n, data: { ...n.data, groupId: undefined } }
        : n
    return nodeOverrides[n.id] ? nodeOverrides[n.id](cleanGroupNode) : cleanGroupNode
  })

  const candidateEdges = [
    ...STARTER_EDGES.filter((e) => !excludedEdgeIds.has(e.id)),
    ...extraEdges
  ]
  const validIds = new Set<string>(allowedNodeIds)
  const keptEdges: DndEdge[] = []

  let added = true
  while (added) {
    added = false
    for (const e of candidateEdges) {
      if (validIds.has(`proxy-${e.id}`)) continue
      if (validIds.has(e.source) && validIds.has(e.target)) {
        keptEdges.push(e)
        validIds.add(`proxy-${e.id}`)
        added = true
      }
    }
  }

  return { nodes, edges: keptEdges }
}

const earlyThorinCompanyEdge: DndEdge = {
  id: 'edge-early-thorin-company',
  type: 'dndEdge',
  source: 'node-thorin',
  target: 'node-company',
  sourceHandle: 'b',
  targetHandle: 't',
  data: {
    label: 'Leads Expedition',
    preset: 'Commands',
    color: '#ef4444',
    lineStyle: 'solid',
    thickness: 3,
    direction: 'forward',
    publicNotes:
      '[[Thorin Oakenshield]] leads the thirteen dwarves and [[Bilbo Baggins]] eastward under oak and storm toward Erebor.'
  }
}

const earlyRivendellCampEdge: DndEdge = {
  id: 'edge-early-rivendell-gandalf',
  type: 'dndEdge',
  source: 'node-rivendell',
  target: 'node-gandalf',
  sourceHandle: 'br',
  targetHandle: 'bl',
  data: {
    label: 'Council at Midsummer',
    preset: 'Allied',
    color: '#10b981',
    lineStyle: 'solid',
    thickness: 2,
    direction: 'none',
    publicNotes:
      'Respite beneath the birch-trees of [[Rivendell (Last Homely House)]], where [[Elrond]] named *Glamdring* and *Orcrist* and unveiled the Moon-letters.',
    waypoints: [{ id: 'wp-s1-riv-gan', x: 1700, y: 900 }]
  }
}

const session1Ids = new Set([
  'grp-hobbit-west',
  'node-bag-end',
  'node-map',
  'node-rivendell',
  'node-elrond',
  'node-bilbo',
  'node-gandalf',
  'node-thorin',
  'node-company',
  'node-balin',
  'node-fili-kili',
  'node-sting'
])

const session1 = buildSnapshotSubset(
  session1Ids,
  {
    'node-bilbo': (n) => ({
      ...n,
      data: {
        ...n.data,
        stats: 'AC 14 | HP 24',
        statusIcons: ['Footprints'],
        publicNotes:
          'Reluctant Hobbit of [[Bag End (The Shire)]] recruited as "Burglar" for [[Thorin & Company]]. Survived the Trollshaws and now rests in [[Rivendell (Last Homely House)]].',
        partyNotes:
          'Still misses his pocket-handkerchiefs, but found a fine elven dagger in the troll cave!'
      }
    }),
    'node-thorin': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['Crown', 'Sword'],
        publicNotes:
          "Determined Dwarf-prince in exile leading [[Thorin & Company]] east with [[Thrór's Map & Silver Key]], newly aided by [[Elrond]]'s Moon-letter lore.",
        partyNotes: 'Stern and proud, yet deeply grateful to Elrond and Gandalf.',
        dndFields: { ...n.data.dndFields, disposition: 'Allied' }
      }
    }),
    'node-sting': (n) => ({
      ...n,
      data: {
        ...n.data,
        label: 'Sting (Troll-hoard Blade)',
        statusIcons: ['Sword'],
        publicNotes:
          "Elven short-blade recovered from the Three Trolls' hoard on the East Road and claimed by [[Bilbo Baggins]].",
        dndFields: { ...n.data.dndFields, rarity: 'Rare' }
      }
    }),
    'node-gandalf': (n) => ({
      ...n,
      data: {
        ...n.data,
        publicNotes:
          'Grey Wizard guiding [[Thorin & Company]] from [[Bag End (The Shire)]] to [[Rivendell (Last Homely House)]] after turning three stone-trolls to rock at dawn.'
      }
    })
  },
  [earlyThorinCompanyEdge, earlyRivendellCampEdge],
  new Set(['edge-company-sting'])
)

const session2Ids = new Set([
  ...session1Ids,
  'grp-hobbit-misty',
  'grp-hobbit-dolguldur',
  'node-goblin-town',
  'node-great-goblin',
  'node-gollum',
  'node-ring',
  'node-eagles',
  'node-beorn',
  'node-necromancer'
])

const session2 = buildSnapshotSubset(
  session2Ids,
  {
    'node-bilbo': (n) => ({
      ...n,
      data: {
        ...n.data,
        stats: 'AC 15 | HP 28',
        publicNotes:
          'Escaped [[Gollum]]\'s subterranean lake using [[Bilbo\'s "Magic" Ring]] and earned the respect of [[Thorin & Company]] before [[The Great Eagles]] carried the party toward [[Beorn]]\'s hall.'
      }
    }),
    'node-thorin': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['Crown', 'Sword'],
        dndFields: { ...n.data.dndFields, disposition: 'Allied' }
      }
    }),
    'node-sting': (n) => ({
      ...n,
      data: {
        ...n.data,
        label: 'Sting (Elven Blade)',
        statusIcons: ['Sword'],
        dndFields: { ...n.data.dndFields, rarity: 'Rare' }
      }
    }),
    'node-gandalf': (n) => ({
      ...n,
      data: {
        ...n.data,
        publicNotes:
          'Slew [[The Great Goblin]] beneath the Misty Mountains and introduced the Company to [[Beorn]], warning he must soon ride south on urgent business.'
      }
    })
  },
  [
    earlyThorinCompanyEdge,
    {
      id: 'edge-s2-beorn-gandalf',
      type: 'dndEdge',
      source: 'node-beorn',
      target: 'node-gandalf',
      sourceHandle: 'r',
      targetHandle: 't',
      data: {
        label: 'Hosted party at Oak Hall',
        preset: 'Allied',
        color: '#10b981',
        lineStyle: 'solid',
        thickness: 2,
        direction: 'forward',
        publicNotes:
          "Winning [[Beorn]]'s wary hospitality two pairs at a time, [[Gandalf the Grey]] secured ponies, honey-cakes, and wise counsel before the dark forest.",
        waypoints: [{ id: 'wp-s2-beorn-gan', x: 2560, y: 420 }]
      }
    }
  ],
  new Set(['edge-company-sting', 'edge-gandalf-necromancer'])
)

const session3Ids = new Set([
  ...session2Ids,
  'grp-hobbit-mirkwood',
  'grp-hobbit-dalecamp',
  'grp-hobbit-erebor',
  'node-mirkwood',
  'node-theory-gandalf',
  'node-wood-elves',
  'node-thranduil',
  'node-laketown',
  'node-master-laketown',
  'node-bard',
  'node-erebor',
  'node-smaug'
])

const session3 = buildSnapshotSubset(
  session3Ids,
  {
    'node-smaug': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['Flame', 'Eye'],
        publicNotes:
          'Colossal golden-red dragon brooding atop the treasure of [[The Lonely Mountain (Erebor)]]! Stirred to fury after [[Bilbo Baggins]] crept down the secret passage.',
        partyNotes:
          'Bilbo spotted a single unarmored hollow under his left breast—how do we ever reach it?!',
        dndFields: { ...n.data.dndFields, disposition: 'Hostile' }
      }
    }),
    'node-laketown': (n) => ({
      ...n,
      data: {
        ...n.data,
        label: 'Lake-town (Esgaroth)',
        statusIcons: ['Anchor', 'Coins'],
        publicNotes:
          'Prosperous wooden trading town upon the Long Lake that welcomed [[Thorin & Company]] with songs of the returning King under the Mountain.',
        dndFields: {
          ...n.data.dndFields,
          locationType: 'Stilt-built Lake Port',
          dangerTier: 'Low (Festive)'
        }
      }
    }),
    'node-bard': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['Crosshair'],
        publicNotes:
          'Watchful captain of archers in [[Lake-town (Esgaroth)]] descended from Girion of Dale; wary of waking the dragon.'
      }
    }),
    'node-thorin': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['Crown'],
        publicNotes:
          "Unlocked the secret western door of [[The Lonely Mountain (Erebor)]] on Durin's Day and sent [[Bilbo Baggins]] down into [[Smaug the Golden]]'s lair.",
        dndFields: { ...n.data.dndFields, disposition: 'Allied' }
      }
    }),
    'node-gandalf': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['HelpCircle', 'Wand2'],
        publicNotes:
          "Still missing in the South since parting at the edge of [[Mirkwood & Elvenking's Halls]]."
      }
    })
  },
  [
    {
      id: 'edge-s3-bard-laketown',
      type: 'dndEdge',
      source: 'node-bard',
      target: 'node-laketown',
      sourceHandle: 'bl',
      targetHandle: 'tr',
      data: {
        label: 'Captain of Archers in',
        preset: 'Allied',
        color: '#10b981',
        lineStyle: 'solid',
        thickness: 2,
        direction: 'forward',
        publicNotes:
          'Grim-voiced captain of the eastern bridge company guarding [[Lake-town (Esgaroth)]] against fire and mountain rumor.',
        waypoints: [{ id: 'wp-s3-bard-lake', x: 2295, y: 600 }]
      }
    },
    {
      id: 'edge-s3-smaug-erebor',
      type: 'dndEdge',
      source: 'node-smaug',
      target: 'node-erebor',
      sourceHandle: 'r',
      targetHandle: 'tl',
      data: {
        label: 'Brooding over hoard in',
        preset: 'Commands',
        color: '#ef4444',
        lineStyle: 'solid',
        thickness: 3,
        direction: 'forward',
        publicNotes:
          'Coiled atop mounds of gems and dwarven mail inside [[The Lonely Mountain (Erebor)]], [[Smaug the Golden]] awakens in wrath at the theft of a golden cup.',
        waypoints: [
          { id: 'wp-s3-smaug-erebor-1', x: 2530, y: 180 },
          { id: 'wp-s3-smaug-erebor-2', x: 2890, y: 260 }
        ]
      }
    }
  ],
  new Set([
    'edge-bard-smaug',
    'edge-smaug-laketown',
    'edge-thranduil-bard',
    'edge-company-sting',
    'edge-bilbo-gandalf'
  ])
)

const session4Ids = new Set([
  ...session3Ids,
  'node-men-laketown',
  'node-roac',
  'node-arkenstone'
])

const session4 = buildSnapshotSubset(
  session4Ids,
  {
    'node-arkenstone': (n) => ({
      ...n,
      data: {
        ...n.data,
        publicNotes:
          '*The Heart of the Mountain* — Discovered atop the dark treasure-mound by [[Bilbo Baggins]] and secretly tucked inside his rolled-up pillow.',
        partyNotes: "Bilbo hasn't dared tell [[Thorin Oakenshield]] he has it!",
        dndFields: { ...n.data.dndFields, holder: 'Bilbo Baggins (Hidden in Pocket)' }
      }
    }),
    'node-gandalf': (n) => ({
      ...n,
      data: {
        ...n.data,
        statusIcons: ['HelpCircle', 'Wand2'],
        publicNotes:
          'Whereabouts still unknown while [[Men of Lake-town]] and [[Wood-elves of Mirkwood]] march north toward Erebor.'
      }
    })
  },
  [],
  new Set(['edge-arkenstone-bard', 'edge-bilbo-gandalf'])
)

export const STARTER_SNAPSHOTS: CampaignSnapshot[] = [
  {
    id: 'snap-session-1',
    title: 'An Unexpected Party & Rivendell',
    sessionNumber: 1,
    createdAt: '2026-10-04T20:00:00.000Z',
    summary:
      "Gandalf and thirteen dwarves recruited Bilbo at Bag End, survived the Three Trolls with Sting, and learned the Moon-letter secret of Thrór's Map from Elrond in Rivendell.",
    playerVisible: true,
    nodes: session1.nodes,
    edges: session1.edges
  },
  {
    id: 'snap-session-2',
    title: 'Over Hill and Under Hill',
    sessionNumber: 2,
    createdAt: '2026-10-11T20:00:00.000Z',
    summary:
      "Captured in Goblin-town! Gandalf slew the Great Goblin, Bilbo won a riddle-game against Gollum and escaped with a mysterious golden ring, and the Great Eagles bore the party toward Beorn's hall.",
    playerVisible: true,
    nodes: session2.nodes,
    edges: session2.edges
  },
  {
    id: 'snap-session-3',
    title: 'Barrels Out of Bond & Doorstep of Erebor',
    sessionNumber: 3,
    createdAt: '2026-10-18T20:00:00.000Z',
    summary:
      "Gandalf rode south while Bilbo freed the dwarves from giant spiders and Thranduil's dungeons in barrels, reached Lake-town, unlocked Erebor's hidden door on Durin's Day, and woke Smaug the Golden!",
    playerVisible: true,
    nodes: session3.nodes,
    edges: session3.edges
  },
  {
    id: 'snap-session-4',
    title: 'Fire and Water — Fall of Smaug',
    sessionNumber: 4,
    createdAt: '2026-10-25T20:00:00.000Z',
    summary:
      "Smaug burned Lake-town in wrath before falling to Bard's Black Arrow! Roäc brought tidings to Erebor, Bilbo hid the Arkenstone, and dragon-sickness gripped Thorin as survivors marched on the Mountain.",
    playerVisible: true,
    nodes: session4.nodes,
    edges: session4.edges
  }
]
