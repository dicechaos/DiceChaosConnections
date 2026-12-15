import { SubMapDocument } from '../types'
import {
  ARKENSTONE_TOKEN_ART,
  BARD_BLACK_ARROW_TOKEN,
  BILBO_TOKEN_ART,
  GANDALF_TOKEN_ART,
  LONG_LAKE_DALE_BANNER,
  MIRKWOOD_LANTERNS_BANNER,
  SHIRE_ROUND_DOOR_CREST,
  SMAUG_BANNER_ART,
  THORIN_TOKEN_ART,
  WHITE_COUNCIL_SIGIL_ART
} from './hobbitArt'

/**
 * 7 Canonized Nested Sub-Maps for The Hobbit: Eve of Five Armies (1937):
 *   1. Bilbo Baggins (Player-Visible · Parchment & Ink · Shire vs. Burglar's Secrets)
 *      1b. Level-2 Inception inside Bilbo's map: The Shadow Beneath the Ring (Private · Dark Arcane)
 *   2. Gandalf the Grey (Private DM-Only · Dark Arcane · White Council [Circle] vs. Dol Guldur [Arch])
 *   3. Thorin Oakenshield (Player-Visible w/ Hidden DM Secret · Modern Studio · Straight-Line Schematic)
 *   4. Smaug the Golden (Private DM-Only · Detective Corkboard · Bare Hollow & Label-Port Meta-Link)
 *   5. Bard the Bowman (Player-Visible · Parchment & Ink · Esgaroth Survivors & Black Arrow)
 *   6. Thranduil (Private DM-Only · Dark Arcane · Octagon Woodland Halls & White Gems Feud)
 */
export const STARTER_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // SUB-MAP 1: BILBO BAGGINS (PLAYER-VISIBLE · PARCHMENT & INK)
  // ==========================================================================
  'submap-hobbit-bilbo': {
    id: 'submap-hobbit-bilbo',
    title: "Bilbo Baggins — A Burglar's Conscience",
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'grp-sb-bilbo-shire',
        type: 'groupRegion',
        position: { x: 80, y: 110 },
        data: {
          label: 'Bag End Comforts',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 360,
          groupHeight: 500,
          hasBackground: true,
          groupColor: 'emerald',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupHeaderAlign: 'left',
          groupPortraitMode: 'badge',
          portrait: SHIRE_ROUND_DOOR_CREST,
          groupIcon: 'Compass',
          groupSubtitle: 'Tooks & Bagginses',
          publicNotes: 'The quiet Hobbit-hole and morning seed-cakes Bilbo left behind on [[Bag End (The Shire)]].'
        }
      },
      {
        id: 'sb-bilbo-bag-end',
        type: 'entity',
        position: { x: 135, y: 205 },
        data: {
          label: 'Bag End (The Shire)',
          entityType: 'Location',
          linkedEntityId: 'node-bag-end',
          groupId: 'grp-sb-bilbo-shire',
          shape: 'arch',
          povNotes: 'My kettle, my armchair, and my tobacco jar wait quietly back west beyond the Water.'
        }
      },
      {
        id: 'sb-bilbo-contract',
        type: 'entity',
        position: { x: 135, y: 425 },
        data: {
          label: 'Contract & Handkerchiefs',
          entityType: 'Item',
          groupId: 'grp-sb-bilbo-shire',
          shape: 'sticky',
          statusIcons: ['Scroll'],
          publicNotes:
            'Signed letter from [[Thorin Oakenshield]] promising one-fourteenth of net profit — left on the mantelpiece in haste without a single pocket-handkerchief!',
          partyNotes: 'Still tucked inside his coat lining beneath the mithril mail-coat.'
        }
      },
      {
        id: 'sb-bilbo-gandalf',
        type: 'entity',
        position: { x: 615, y: 80 },
        data: {
          label: 'Gandalf the Grey',
          entityType: 'NPC',
          linkedEntityId: 'node-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'If he says "There is more about you than you guess," I have learned to fear for my waistcoat buttons.'
        }
      },
      {
        id: 'sb-bilbo-self',
        type: 'entity',
        position: { x: 615, y: 300 },
        data: {
          label: 'Bilbo Baggins',
          entityType: 'PC',
          linkedEntityId: 'node-bilbo',
          shape: 'oval',
          portrait: BILBO_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          bgColor: '#ecfdf5',
          povNotes:
            'Two secrets weigh heavily in my coat pockets: the invisible ring won from [[Gollum]] and [[The Arkenstone of Thráin]].',
          customPorts: [
            {
              id: 'cp-bilbo-sb-pocket',
              side: 'right',
              offset: 0.5,
              label: 'Pocket',
              shape: 'diamond',
              color: '#d97706',
              size: 'sm',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sb-bilbo-sting',
        type: 'entity',
        position: { x: 615, y: 545 },
        data: {
          label: 'Sting & Mithril Mail-Coat',
          entityType: 'Item',
          linkedEntityId: 'node-sting',
          shape: 'sticky',
          povNotes: 'The elf-blade gave me courage in Mirkwood; the coat may keep Thorin’s anger at bay.'
        }
      },
      {
        id: 'sb-bilbo-ring',
        type: 'entity',
        position: { x: 1090, y: 110 },
        data: {
          label: 'Bilbo\'s "Magic" Ring',
          entityType: 'Item',
          linkedEntityId: 'node-ring',
          subMapId: 'submap-hobbit-ring',
          shape: 'sticky',
          bgColor: '#fef3c7',
          povNotes:
            'Best kept secret from the dwarves—yet every time I slip it on, a cold shadow watches through the dark.'
        }
      },
      {
        id: 'sb-bilbo-arkenstone',
        type: 'entity',
        position: { x: 1090, y: 315 },
        data: {
          label: 'The Arkenstone of Thráin',
          entityType: 'Item',
          linkedEntityId: 'node-arkenstone',
          shape: 'oval',
          portrait: ARKENSTONE_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'Worth more than a river of gold — and the only card that can ransom peace without bloodshed before dawn.'
        }
      },
      {
        id: 'sb-bilbo-bard',
        type: 'entity',
        position: { x: 1090, y: 535 },
        data: {
          label: 'Bard the Bowman',
          entityType: 'NPC',
          linkedEntityId: 'node-bard',
          shape: 'box',
          portrait: BARD_BLACK_ARROW_TOKEN,
          portraitMode: 'token',
          povNotes: 'If an honorable man holds my fourteenth share in escrow, perhaps siege lines can part.'
        }
      },
      {
        id: 'sb-bilbo-thorin',
        type: 'entity',
        position: { x: 1570, y: 315 },
        data: {
          label: 'Thorin Oakenshield',
          entityType: 'NPC',
          linkedEntityId: 'node-thorin',
          shape: 'box',
          portrait: THORIN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'When he learns I gave the jewel away at midnight, his rage will be terrible to face.'
        }
      }
    ],
    edges: [
      {
        id: 'edge-sbilbo-home',
        type: 'dndEdge',
        source: 'sb-bilbo-bag-end',
        target: 'sb-bilbo-self',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Longs for Kettle',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'reverse'
        }
      },
      {
        id: 'edge-sbilbo-contract',
        type: 'dndEdge',
        source: 'sb-bilbo-contract',
        target: 'sb-bilbo-self',
        sourceHandle: 'r',
        targetHandle: 'bl',
        data: {
          label: 'Fourteenth Share',
          preset: 'Possesses / Lore',
          color: '#d97706',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbilbo-gandalf',
        type: 'dndEdge',
        source: 'sb-bilbo-gandalf',
        target: 'sb-bilbo-self',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Chose as Burglar',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbilbo-sting',
        type: 'dndEdge',
        source: 'sb-bilbo-self',
        target: 'sb-bilbo-sting',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Wears Secretly',
          preset: 'Possesses / Lore',
          color: '#64748b',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbilbo-ring',
        type: 'dndEdge',
        source: 'sb-bilbo-self',
        target: 'sb-bilbo-ring',
        sourceHandle: 'cp-bilbo-sb-pocket',
        targetHandle: 'l',
        data: {
          label: 'Kept Unspoken',
          preset: 'Secret',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sbilbo-ring', x: 930, y: 155 }]
        }
      },
      {
        id: 'edge-sbilbo-arken',
        type: 'dndEdge',
        source: 'sb-bilbo-self',
        target: 'sb-bilbo-arkenstone',
        sourceHandle: 'cp-bilbo-sb-pocket',
        targetHandle: 'l',
        data: {
          label: 'Hid Beneath Pillow',
          preset: 'Secret',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbilbo-bard',
        type: 'dndEdge',
        source: 'sb-bilbo-arkenstone',
        target: 'sb-bilbo-bard',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Night Parley Pledge',
          preset: 'Seeking / Claiming',
          color: '#3b82f6',
          lineStyle: 'solid',
          thickness: 2.5,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbilbo-thorin',
        type: 'dndEdge',
        source: 'sb-bilbo-arkenstone',
        target: 'sb-bilbo-thorin',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Obsessive Search',
          preset: 'Enemies / Siege',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'reverse'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 1B (LEVEL-2 INCEPTION): THE SHADOW BENEATH THE RING (PRIVATE · ARCANE)
  // ==========================================================================
  'submap-hobbit-ring': {
    id: 'submap-hobbit-ring',
    title: 'The Shadow Beneath the Ring',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'sb-ring-riddle',
        type: 'entity',
        position: { x: 615, y: 75 },
        data: {
          label: 'Riddles in the Dark',
          entityType: 'Event',
          shape: 'pill',
          statusIcons: ['HelpCircle', 'Moon'],
          publicNotes: 'The desperate riddle-game beneath the Goblin tunnels where the Ring changed hands.',
          dmNotes: 'Wait for a tabletop moment when Bilbo asks himself whether it was luck or intent that the Ring slipped off Gollum.'
        }
      },
      {
        id: 'sb-ring-gollum',
        type: 'entity',
        position: { x: 145, y: 120 },
        data: {
          label: 'Gollum',
          entityType: 'NPC',
          linkedEntityId: 'node-gollum',
          shape: 'oval',
          povNotes: 'Five centuries of lonely obsession shaped his whisper: "My birthday present..."'
        }
      },
      {
        id: 'sb-ring-pity',
        type: 'entity',
        position: { x: 145, y: 495 },
        data: {
          label: "Bilbo's Pity in the Dark",
          entityType: 'Event',
          shape: 'arch',
          bgColor: '#064e3b',
          statusIcons: ['Heart', 'Sparkles'],
          publicNotes: 'Unseen with Sting in hand, Bilbo stayed his blade and vaulted over Gollum rather than slay him in the dark.',
          dmNotes: 'This single act of mercy weakens the Ring’s malice upon Bilbo’s soul and sets up Frodo’s eventual fate at Mount Doom.'
        }
      },
      {
        id: 'sb-ring-core',
        type: 'entity',
        position: { x: 615, y: 310 },
        data: {
          label: 'Bilbo\'s "Magic" Ring',
          entityType: 'Item',
          linkedEntityId: 'node-ring',
          shape: 'oval',
          baseScale: 1.1,
          bgColor: '#1e1b4b',
          statusIcons: ['Flame', 'Eye'],
          povNotes: 'A plain band of gold that grows heavier near dark forces and resists every impulse to give it away.',
          dmNotes: 'The One Ruling Ring forged in Orodruin—quietly awakening as its Master retreats from Dol Guldur.',
          customPorts: [
            {
              id: 'cp-ring-invis',
              side: 'top',
              offset: 0.5,
              label: 'Unseen Veil',
              shape: 'circle',
              color: '#38bdf8',
              size: 'sm',
              visibility: 'dm',
              showLabel: true
            },
            {
              id: 'cp-ring-pity',
              side: 'left',
              offset: 0.5,
              label: 'Possession',
              shape: 'diamond',
              color: '#f59e0b',
              size: 'sm',
              visibility: 'dm',
              showLabel: true
            },
            {
              id: 'cp-ring-master',
              side: 'right',
              offset: 0.5,
              label: "Master's Call",
              shape: 'diamond',
              color: '#ef4444',
              size: 'sm',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sb-ring-dolguldur',
        type: 'entity',
        position: { x: 1095, y: 120 },
        data: {
          label: 'The Necromancer (Dol Guldur)',
          entityType: 'NPC',
          linkedEntityId: 'node-necromancer',
          shape: 'arch',
          bgColor: '#2e1065',
          povNotes: 'Unknown to Bilbo, the shadow haunting southern Mirkwood is the Ring’s true creator.'
        }
      },
      {
        id: 'sb-ring-weight',
        type: 'entity',
        position: { x: 1095, y: 495 },
        data: {
          label: 'Cold Weight in the Pocket',
          entityType: 'Item',
          shape: 'sticky',
          bgColor: '#312e81',
          statusIcons: ['AlertTriangle'],
          dmNotes: 'Each use stretches Bilbo thinner and deepens Gandalf’s unspoken unease on the return journey west.'
        }
      }
    ],
    edges: [
      {
        id: 'edge-sring-riddle',
        type: 'dndEdge',
        source: 'sb-ring-gollum',
        target: 'sb-ring-riddle',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Desperate Wager',
          preset: 'Secret',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'bidirectional'
        }
      },
      {
        id: 'edge-sring-found',
        type: 'dndEdge',
        source: 'sb-ring-riddle',
        target: 'sb-ring-core',
        sourceHandle: 'b',
        targetHandle: 'cp-ring-invis',
        data: {
          label: 'Slipped on Finger',
          preset: 'Possesses / Lore',
          color: '#38bdf8',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sring-pity',
        type: 'dndEdge',
        source: 'sb-ring-gollum',
        target: 'sb-ring-pity',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Bound Destiny',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sring-resist',
        type: 'dndEdge',
        source: 'sb-ring-pity',
        target: 'sb-ring-core',
        sourceHandle: 'r',
        targetHandle: 'cp-ring-pity',
        data: {
          label: 'Tempered Malice',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sring-master',
        type: 'dndEdge',
        source: 'sb-ring-core',
        target: 'sb-ring-dolguldur',
        sourceHandle: 'cp-ring-master',
        targetHandle: 'l',
        data: {
          label: 'Secret True Master',
          preset: 'Secret',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'bidirectional',
          waypoints: [{ id: 'wp-sring-master', x: 960, y: 205 }]
        }
      },
      {
        id: 'edge-sring-weight',
        type: 'dndEdge',
        source: 'sb-ring-core',
        target: 'sb-ring-weight',
        sourceHandle: 'cp-ring-master',
        targetHandle: 'l',
        data: {
          label: 'Clings to Bearer',
          preset: 'Secret',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sring-weight', x: 955, y: 450 }]
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 2: GANDALF THE GREY (PRIVATE DM-ONLY · DARK ARCANE · CIRCLE VS ARCH)
  // ==========================================================================
  'submap-hobbit-gandalf': {
    id: 'submap-hobbit-gandalf',
    title: 'Gandalf — White Council & Dol Guldur',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'grp-sb-white-council',
        type: 'groupRegion',
        position: { x: 50, y: 60 },
        data: {
          label: 'The White Council',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 840,
          groupHeight: 750,
          hasBackground: true,
          groupColor: 'blue',
          groupCustomColor: '#4f46e5',
          groupOpacity: 0.16,
          groupBorderStyle: 'solid',
          groupShape: 'circle',
          groupHeaderAlign: 'center',
          groupPortraitMode: 'badge',
          portrait: WHITE_COUNCIL_SIGIL_ART,
          groupIcon: 'Sparkles',
          groupSubtitle: 'Hidden Strike in the South'
        }
      },
      {
        id: 'grp-sb-dol-guldur',
        type: 'groupRegion',
        position: { x: 1030, y: 80 },
        data: {
          label: 'Fortress of Dol Guldur',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 460,
          groupHeight: 660,
          hasBackground: true,
          groupColor: 'purple',
          groupBorderStyle: 'dashed',
          groupShape: 'arch',
          groupHeaderAlign: 'center',
          groupIcon: 'Skull',
          groupSubtitle: 'Hill of Sorcery'
        }
      },
      {
        id: 'sb-gan-galadriel',
        type: 'entity',
        position: { x: 320, y: 155 },
        data: {
          label: 'Lady Galadriel',
          entityType: 'NPC',
          groupId: 'grp-sb-white-council',
          shape: 'oval',
          bgColor: '#1e1b4b',
          statusIcons: ['Star', 'Sparkles'],
          publicNotes: 'Lady of Lórien and bearer of Nenya, summoning the Council to cast down the southern shadow.'
        }
      },
      {
        id: 'sb-gan-self',
        type: 'entity',
        position: { x: 135, y: 355 },
        data: {
          label: 'Gandalf the Grey',
          entityType: 'NPC',
          linkedEntityId: 'node-gandalf',
          groupId: 'grp-sb-white-council',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'For years I urged this assault; if we fail to drive Him east, no northern victory at Erebor endures.'
        }
      },
      {
        id: 'sb-gan-elrond',
        type: 'entity',
        position: { x: 545, y: 355 },
        data: {
          label: 'Elrond',
          entityType: 'NPC',
          linkedEntityId: 'node-elrond',
          groupId: 'grp-sb-white-council',
          shape: 'oval',
          povNotes: 'Brought the strength of Rivendell south while trusting the dwarves beyond the Forest.'
        }
      },
      {
        id: 'sb-gan-saruman',
        type: 'entity',
        position: { x: 355, y: 595 },
        data: {
          label: 'Saruman the White',
          entityType: 'NPC',
          groupId: 'grp-sb-white-council',
          shape: 'box',
          statusIcons: ['Wand2', 'AlertTriangle'],
          dmNotes: 'Finally consents to the attack only because he secretly covets the Ring along the Anduin.'
        }
      },
      {
        id: 'sb-gan-necro',
        type: 'entity',
        position: { x: 1135, y: 175 },
        data: {
          label: 'The Necromancer (Dol Guldur)',
          entityType: 'NPC',
          linkedEntityId: 'node-necromancer',
          groupId: 'grp-sb-dol-guldur',
          shape: 'arch',
          bgColor: '#1e1b4b',
          povNotes: 'Unmasked as Sauron the Deceiver; driven from Mirkwood only to retreat east to Mordor.'
        }
      },
      {
        id: 'sb-gan-thrain',
        type: 'entity',
        position: { x: 1135, y: 390 },
        data: {
          label: 'Thráin II in the Dungeons',
          entityType: 'NPC',
          groupId: 'grp-sb-dol-guldur',
          shape: 'box',
          statusIcons: ['Key', 'Skull'],
          dmNotes: 'Mad and dying in the pits of Dol Guldur, Thorin’s father entrusted [[Thrór\'s Map & Silver Key]] to Gandalf.'
        }
      },
      {
        id: 'sb-gan-map',
        type: 'entity',
        position: { x: 1135, y: 585 },
        data: {
          label: "Thrór's Map & Silver Key",
          entityType: 'Item',
          linkedEntityId: 'node-map',
          groupId: 'grp-sb-dol-guldur',
          shape: 'sticky',
          povNotes: 'Snatched from the darkest cell in Middle-earth and delivered back to [[Thorin Oakenshield]].'
        }
      }
    ],
    edges: [
      {
        id: 'edge-sgan-summon',
        type: 'dndEdge',
        source: 'sb-gan-galadriel',
        target: 'sb-gan-self',
        sourceHandle: 'bl',
        targetHandle: 't',
        data: {
          label: 'Allied Counsel',
          preset: 'Allied',
          color: '#38bdf8',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'none'
        }
      },
      {
        id: 'edge-sgan-elrond',
        type: 'dndEdge',
        source: 'sb-gan-galadriel',
        target: 'sb-gan-elrond',
        sourceHandle: 'br',
        targetHandle: 't',
        data: {
          label: 'Three Rings Concord',
          preset: 'Allied',
          color: '#38bdf8',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'none'
        }
      },
      {
        id: 'edge-sgan-delay',
        type: 'dndEdge',
        source: 'sb-gan-self',
        target: 'sb-gan-saruman',
        sourceHandle: 'b',
        targetHandle: 'l',
        data: {
          label: 'Long Overruled by',
          preset: 'Secret',
          color: '#f59e0b',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          labelPos: { x: -35, y: 10 }
        }
      },
      {
        id: 'edge-sgan-assault',
        type: 'dndEdge',
        source: 'sb-gan-elrond',
        target: 'sb-gan-necro',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Assailed & Drove Out',
          preset: 'Enemies / Siege',
          color: '#ef4444',
          lineStyle: 'solid',
          thickness: 3,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sgan-cell',
        type: 'dndEdge',
        source: 'sb-gan-necro',
        target: 'sb-gan-thrain',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Took Last Dwarven Ring',
          preset: 'Secret',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sgan-relic',
        type: 'dndEdge',
        source: 'sb-gan-thrain',
        target: 'sb-gan-map',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Pressed into Hands',
          preset: 'Possesses / Lore',
          color: '#d97706',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 3: THORIN OAKENSHIELD (PUBLIC + HIDDEN SECRET · MODERN STUDIO · STRAIGHT)
  // ==========================================================================
  'submap-hobbit-thorin': {
    id: 'submap-hobbit-thorin',
    title: 'Thorin Oakenshield — Heir of Durin',
    canvasTheme: 'modern',
    playerVisible: true,
    nodes: [
      {
        id: 'sb-tho-thror',
        type: 'entity',
        position: { x: 290, y: 85 },
        data: {
          label: 'King Thrór under Mountain',
          entityType: 'NPC',
          shape: 'box',
          statusIcons: ['Crown', 'Skull'],
          publicNotes: 'Grandfather of [[Thorin Oakenshield]] driven from [[The Lonely Mountain (Erebor)]] when dragon-fire fell, later slain in Moria.'
        }
      },
      {
        id: 'sb-tho-thrain',
        type: 'entity',
        position: { x: 860, y: 85 },
        data: {
          label: 'Thráin II (Lost Father)',
          entityType: 'NPC',
          shape: 'box',
          statusIcons: ['Key', 'Skull'],
          publicNotes: 'Vanished wandering east while seeking to reclaim Durin’s ancient kingdom.'
        }
      },
      {
        id: 'sb-tho-self',
        type: 'entity',
        position: { x: 575, y: 315 },
        data: {
          label: 'Thorin Oakenshield',
          entityType: 'NPC',
          linkedEntityId: 'node-thorin',
          shape: 'box',
          baseScale: 1.08,
          bgColor: '#172554',
          portrait: THORIN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'The gold is ours by blood and toil—no robber of Dale or Elven jailer shall dictate terms while our banners stand.'
        }
      },
      {
        id: 'sb-tho-erebor',
        type: 'entity',
        position: { x: 1090, y: 315 },
        data: {
          label: 'The Lonely Mountain (Erebor)',
          entityType: 'Location',
          linkedEntityId: 'node-erebor',
          shape: 'arch',
          povNotes: 'Now that our halls are won back, every stone cries out for Durin’s crown.'
        }
      },
      {
        id: 'sb-tho-filikili',
        type: 'entity',
        position: { x: 165, y: 560 },
        data: {
          label: 'Fíli & Kíli',
          entityType: 'NPC',
          linkedEntityId: 'node-fili-kili',
          shape: 'pill',
          povNotes: 'Sister-sons sworn to guard the flanks until death.'
        }
      },
      {
        id: 'sb-tho-dain',
        type: 'entity',
        position: { x: 575, y: 560 },
        data: {
          label: 'Dáin Ironfoot',
          entityType: 'NPC',
          linkedEntityId: 'node-dain',
          shape: 'box',
          povNotes: 'My steel cousin from the Iron Hills marches with five hundred dwarves to shatter the parley.'
        }
      },
      {
        id: 'sb-tho-sickness',
        type: 'entity',
        position: { x: 1110, y: 575 },
        data: {
          label: 'DM Secret: Dragon-Sickness & Rage',
          entityType: 'Event',
          shape: 'sticky',
          isHidden: true,
          bgColor: '#450a0a',
          statusIcons: ['Flame', 'AlertTriangle'],
          dmNotes:
            'Smaug’s brooding curse poisons Thorin’s mind: when [[Bilbo Baggins]] confesses giving away [[The Arkenstone of Thráin]], Thorin nearly hurls him from the Gate before [[Gandalf the Grey]] intervenes.'
        }
      }
    ],
    edges: [
      {
        id: 'edge-stho-father',
        type: 'dndEdge',
        source: 'sb-tho-thror',
        target: 'sb-tho-thrain',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Passed Birthright',
          preset: 'Possesses / Lore',
          color: '#d97706',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-stho-heir',
        type: 'dndEdge',
        source: 'sb-tho-thrain',
        target: 'sb-tho-self',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Heir of Durin',
          preset: 'Commands',
          color: '#d97706',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-stho-heir', x: 845, y: 245 }]
        }
      },
      {
        id: 'edge-stho-claim',
        type: 'dndEdge',
        source: 'sb-tho-self',
        target: 'sb-tho-erebor',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Rules Under Mountain',
          preset: 'Commands',
          color: '#ef4444',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward'
        }
      },
      {
        id: 'edge-stho-nephews',
        type: 'dndEdge',
        source: 'sb-tho-self',
        target: 'sb-tho-filikili',
        sourceHandle: 'bl',
        targetHandle: 't',
        data: {
          label: 'Royal Heirs',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'none'
        }
      },
      {
        id: 'edge-stho-cousin',
        type: 'dndEdge',
        source: 'sb-tho-self',
        target: 'sb-tho-dain',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Summoned by Raven',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-stho-madness',
        type: 'dndEdge',
        source: 'sb-tho-self',
        target: 'sb-tho-sickness',
        sourceHandle: 'br',
        targetHandle: 't',
        data: {
          label: 'Consumed by Hoard',
          preset: 'Secret',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          isHidden: true,
          waypoints: [{ id: 'wp-stho-madness', x: 1005, y: 505 }]
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 4: SMAUG THE GOLDEN (PRIVATE DM-ONLY · CORKBOARD · RED-STRING META-LINK)
  // ==========================================================================
  'submap-hobbit-smaug': {
    id: 'submap-hobbit-smaug',
    title: 'Smaug — The Hoard & Bare Hollow',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'sb-smaug-self',
        type: 'entity',
        position: { x: 610, y: 75 },
        data: {
          label: 'Smaug the Golden',
          entityType: 'NPC',
          linkedEntityId: 'node-smaug',
          shape: 'box',
          bgColor: '#3b0d11',
          portrait: SMAUG_BANNER_ART,
          portraitMode: 'card',
          povNotes: 'Wait for the Barrel-Rider in Lake-town—nobody steals one cup from My hoard without town turning to ash.'
        }
      },
      {
        id: 'sb-smaug-cup',
        type: 'entity',
        position: { x: 130, y: 360 },
        data: {
          label: 'Stolen Two-Handled Cup',
          entityType: 'Item',
          shape: 'sticky',
          statusIcons: ['Trophy', 'Flame'],
          dmNotes: 'Snatched by invisible [[Bilbo Baggins]] during his first foray—waking two centuries of dragon-wrath.'
        }
      },
      {
        id: 'sb-smaug-patch',
        type: 'entity',
        position: { x: 610, y: 375 },
        data: {
          label: 'Bare Hollow of Left Breast',
          entityType: 'Event',
          shape: 'oval',
          bgColor: '#450a0a',
          statusIcons: ['Crosshair', 'AlertTriangle'],
          dmNotes: 'One bare unarmored patch amidst Smaug’s diamond waistcoat—spied by Bilbo’s sharp eyes while boasting.'
        }
      },
      {
        id: 'sb-smaug-thrush',
        type: 'entity',
        position: { x: 1090, y: 465 },
        data: {
          label: 'Old Thrush of Erebor',
          entityType: 'NPC',
          shape: 'leaf',
          statusIcons: ['Feather', 'Eye'],
          dmNotes: 'Cracked snails on the doorstep stone, overheard Bilbo describe the bare patch to the dwarves, and flew south to Lake-town.'
        }
      },
      {
        id: 'sb-smaug-bard',
        type: 'entity',
        position: { x: 610, y: 655 },
        data: {
          label: 'Bard the Bowman',
          entityType: 'NPC',
          linkedEntityId: 'node-bard',
          shape: 'box',
          portrait: BARD_BLACK_ARROW_TOKEN,
          portraitMode: 'token',
          povNotes: 'Understood the tongue of the Thrush as heir of Girion and loosed his last Black Arrow.'
        }
      },
      {
        id: 'sb-smaug-laketown',
        type: 'entity',
        position: { x: 1140, y: 710 },
        data: {
          label: 'Ruins of Lake-town (Esgaroth)',
          entityType: 'Location',
          linkedEntityId: 'node-laketown',
          shape: 'pill',
          povNotes: 'Crushed under the fallen dragon’s corpse in the reed-shallows of Long Lake.'
        }
      }
    ],
    edges: [
      {
        id: 'edge-smaug-cup',
        type: 'dndEdge',
        source: 'sb-smaug-cup',
        target: 'sb-smaug-self',
        sourceHandle: 't',
        targetHandle: 'l',
        data: {
          label: 'Woke Dragon Fury',
          preset: 'Enemies / Siege',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-smaug-hollow',
        type: 'dndEdge',
        source: 'sb-smaug-self',
        target: 'sb-smaug-patch',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Boasted Too Soon',
          preset: 'Secret',
          color: '#dc2626',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-smaug-weakness',
        type: 'dndEdge',
        source: 'sb-smaug-patch',
        target: 'sb-smaug-bard',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Fatal Shot at Hollow',
          preset: 'Enemies / Siege',
          color: '#dc2626',
          lineStyle: 'solid',
          thickness: 3,
          direction: 'reverse',
          labelPorts: [
            {
              id: 'source',
              side: 'right',
              offset: 0.5,
              shape: 'diamond',
              color: '#f59e0b',
              size: 'sm',
              visibility: 'dm',
              showLabel: false
            }
          ]
        }
      },
      {
        id: 'edge-smaug-thrush-meta',
        type: 'dndEdge',
        source: 'sb-smaug-thrush',
        target: 'proxy-edge-smaug-weakness',
        sourceHandle: 'l',
        targetHandle: 'source',
        data: {
          label: 'Whispered Secret',
          preset: 'Secret',
          color: '#3b82f6',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-smaug-burned',
        type: 'dndEdge',
        source: 'sb-smaug-self',
        target: 'sb-smaug-laketown',
        sourceHandle: 'r',
        targetHandle: 't',
        data: {
          label: 'Fell into Long Lake',
          preset: 'Enemies / Siege',
          color: '#f97316',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-smaug-lake', x: 1345, y: 315 }]
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 5: BARD THE BOWMAN (PLAYER-VISIBLE · PARCHMENT & INK)
  // ==========================================================================
  'submap-hobbit-bard': {
    id: 'submap-hobbit-bard',
    title: 'Bard the Bowman — Heir of Girion',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'grp-sb-esgaroth',
        type: 'groupRegion',
        position: { x: 80, y: 80 },
        data: {
          label: 'Esgaroth After the Fire',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 830,
          groupHeight: 580,
          hasBackground: true,
          groupColor: 'blue',
          groupOpacity: 0.12,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupHeaderAlign: 'left',
          groupIcon: 'Anchor',
          groupSubtitle: 'Survivors on Long Lake'
        }
      },
      {
        id: 'sb-bard-laketown',
        type: 'entity',
        position: { x: 125, y: 175 },
        data: {
          label: 'Ruins of Lake-town (Esgaroth)',
          entityType: 'Location',
          linkedEntityId: 'node-laketown',
          groupId: 'grp-sb-esgaroth',
          shape: 'pill',
          povNotes: 'Timber bridges burned to waterline; widows and children shiver along the northern shore.'
        }
      },
      {
        id: 'sb-bard-men',
        type: 'entity',
        position: { x: 605, y: 175 },
        data: {
          label: 'Men of Lake-town',
          entityType: 'Army / Host',
          linkedEntityId: 'node-men-laketown',
          groupId: 'grp-sb-esgaroth',
          shape: 'box',
          povNotes: 'Two hundred grim bowmen and spear-bearers marching north behind Dale’s true heir.'
        }
      },
      {
        id: 'sb-bard-master',
        type: 'entity',
        position: { x: 125, y: 455 },
        data: {
          label: 'Master of Lake-town',
          entityType: 'NPC',
          linkedEntityId: 'node-master-laketown',
          groupId: 'grp-sb-esgaroth',
          shape: 'box',
          povNotes: 'Pushes blame onto the dwarves even as his private gold chest sits guarded near camp.'
        }
      },
      {
        id: 'sb-bard-arrow',
        type: 'entity',
        position: { x: 605, y: 455 },
        data: {
          label: "Girion's Black Arrow",
          entityType: 'Item',
          groupId: 'grp-sb-esgaroth',
          shape: 'sticky',
          statusIcons: ['Crosshair', 'Trophy'],
          publicNotes: 'Forged in Dale under Thrór; recovered from the Great Dragon’s chest where Smaug plunged into Long Lake.'
        }
      },
      {
        id: 'sb-bard-self',
        type: 'entity',
        position: { x: 1120, y: 300 },
        data: {
          label: 'Bard the Bowman',
          entityType: 'NPC',
          linkedEntityId: 'node-bard',
          shape: 'box',
          baseScale: 1.08,
          portrait: BARD_BLACK_ARROW_TOKEN,
          portraitMode: 'token',
          povNotes: 'All we ask is our share for Dale’s ancient ruins and Esgaroth’s winter relief—not war.'
        }
      },
      {
        id: 'sb-bard-thranduil',
        type: 'entity',
        position: { x: 1535, y: 155 },
        data: {
          label: 'Thranduil (Elvenking)',
          entityType: 'NPC',
          linkedEntityId: 'node-thranduil',
          shape: 'oval',
          povNotes: 'Brought food and timber boats to starving survivors before marching with Bard to the Gate.'
        }
      },
      {
        id: 'sb-bard-arkenstone',
        type: 'entity',
        position: { x: 1535, y: 455 },
        data: {
          label: 'The Arkenstone of Thráin',
          entityType: 'Item',
          linkedEntityId: 'node-arkenstone',
          shape: 'oval',
          portrait: ARKENSTONE_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Delivered out of darkness by [[Bilbo Baggins]] to ransom peace before steel meets steel.'
        }
      }
    ],
    edges: [
      {
        id: 'edge-sbard-rallied',
        type: 'dndEdge',
        source: 'sb-bard-laketown',
        target: 'sb-bard-men',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Mustering Survivors',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbard-arrow',
        type: 'dndEdge',
        source: 'sb-bard-arrow',
        target: 'sb-bard-self',
        sourceHandle: 'r',
        targetHandle: 'bl',
        data: {
          label: 'Heirloom Shaft',
          preset: 'Possesses / Lore',
          color: '#64748b',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbard-commands',
        type: 'dndEdge',
        source: 'sb-bard-self',
        target: 'sb-bard-men',
        sourceHandle: 'tl',
        targetHandle: 'r',
        data: {
          label: 'Chosen Captain',
          preset: 'Commands',
          color: '#ef4444',
          lineStyle: 'solid',
          thickness: 2.5,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sbard-scorn',
        type: 'dndEdge',
        source: 'sb-bard-master',
        target: 'sb-bard-self',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Fears True Heir',
          preset: 'Enemies / Siege',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'reverse'
        }
      },
      {
        id: 'edge-sbard-pact',
        type: 'dndEdge',
        source: 'sb-bard-self',
        target: 'sb-bard-thranduil',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Allied at Dale Gate',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2.5,
          direction: 'none'
        }
      },
      {
        id: 'edge-sbard-pledge',
        type: 'dndEdge',
        source: 'sb-bard-self',
        target: 'sb-bard-arkenstone',
        sourceHandle: 'br',
        targetHandle: 'l',
        data: {
          label: 'Holds Bargaining Chip',
          preset: 'Possesses / Lore',
          color: '#3b82f6',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 6: THRANDUIL (PRIVATE DM-ONLY · DARK ARCANE · OCTAGON WOODLAND HALLS)
  // ==========================================================================
  'submap-hobbit-thranduil': {
    id: 'submap-hobbit-thranduil',
    title: 'Thranduil — Halls of the Woodland Realm',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'grp-sb-woodland',
        type: 'groupRegion',
        position: { x: 80, y: 80 },
        data: {
          label: 'Elvenking’s Cavern-Halls',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 880,
          groupHeight: 650,
          hasBackground: true,
          groupColor: 'emerald',
          groupCustomColor: '#0f766e',
          groupOpacity: 0.16,
          groupBorderStyle: 'double',
          groupShape: 'octagon',
          groupHeaderAlign: 'center',
          groupPortraitMode: 'banner',
          portrait: MIRKWOOD_LANTERNS_BANNER,
          groupBannerCoverage: 26,
          groupBannerFit: 'cover',
          groupBannerPosition: 'top',
          groupIcon: 'Crown',
          groupSubtitle: 'Northern Mirkwood'
        }
      },
      {
        id: 'sb-thr-self',
        type: 'entity',
        position: { x: 390, y: 295 },
        data: {
          label: 'Thranduil (Elvenking)',
          entityType: 'NPC',
          linkedEntityId: 'node-thranduil',
          groupId: 'grp-sb-woodland',
          shape: 'oval',
          baseScale: 1.08,
          bgColor: '#064e3b',
          povNotes: '"Long will I tarry, ere I begin this war for gold." Yet silver, white gems, and Esgaroth’s relief still bind me to the Mountain.'
        }
      },
      {
        id: 'sb-thr-dwarves',
        type: 'entity',
        position: { x: 165, y: 520 },
        data: {
          label: 'Thorin & Company',
          entityType: 'Organization',
          linkedEntityId: 'node-company',
          groupId: 'grp-sb-woodland',
          shape: 'box',
          povNotes: 'Twelve silent prisoners refused to declare their quest; vanished down the Forest River overnight.'
        }
      },
      {
        id: 'sb-thr-host',
        type: 'entity',
        position: { x: 615, y: 520 },
        data: {
          label: 'Wood-elves of Mirkwood',
          entityType: 'Army / Host',
          linkedEntityId: 'node-wood-elves',
          groupId: 'grp-sb-woodland',
          shape: 'box',
          povNotes: 'A thousand tall spearmen and woodland archers camped cleanly in the Dale ruins.'
        }
      },
      {
        id: 'sb-thr-gems',
        type: 'entity',
        position: { x: 1150, y: 295 },
        data: {
          label: 'White Gems of Lasgalen',
          entityType: 'Item',
          shape: 'sticky',
          statusIcons: ['Gem', 'Scale'],
          dmNotes: 'Starlight gems fashioned for Thranduil by ancient dwarves—never fully paid back, fueling distrust between Elf and Dwarf.'
        }
      },
      {
        id: 'sb-thr-barrels',
        type: 'entity',
        position: { x: 1150, y: 520 },
        data: {
          label: "Galion's Empty Wine Barrels",
          entityType: 'Event',
          shape: 'pill',
          statusIcons: ['Droplet', 'Footprints'],
          dmNotes: 'Dorwinion vintage put cellarer Galion to sleep, letting Bilbo float the dwarves through the water-gate toward Long Lake.'
        }
      }
    ],
    edges: [
      {
        id: 'edge-sthr-imprisoned',
        type: 'dndEdge',
        source: 'sb-thr-self',
        target: 'sb-thr-dwarves',
        sourceHandle: 'bl',
        targetHandle: 't',
        data: {
          label: 'Locked Under Guard',
          preset: 'Enemies / Siege',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sthr-commands',
        type: 'dndEdge',
        source: 'sb-thr-self',
        target: 'sb-thr-host',
        sourceHandle: 'br',
        targetHandle: 't',
        data: {
          label: 'Leads Spear Host',
          preset: 'Commands',
          color: '#ef4444',
          lineStyle: 'solid',
          thickness: 3,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sthr-gems',
        type: 'dndEdge',
        source: 'sb-thr-self',
        target: 'sb-thr-gems',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Ancient Claim Held',
          preset: 'Seeking / Claiming',
          color: '#3b82f6',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sthr-barrels',
        type: 'dndEdge',
        source: 'sb-thr-dwarves',
        target: 'sb-thr-barrels',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Barrel-Rider Escape',
          preset: 'Journey / Trail',
          color: '#eab308',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sthr-barrels', x: 1020, y: 650 }]
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 8 (GROUP NESTED MAP): LONG LAKE & DALE CAMP (PLAYER-VISIBLE · PARCHMENT)
  // ==========================================================================
  'submap-hobbit-dalecamp': {
    id: 'submap-hobbit-dalecamp',
    title: 'Long Lake & Dale — Siege Relief & Harbor',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'grp-sb-dale-shore',
        type: 'groupRegion',
        position: { x: 70, y: 70 },
        data: {
          label: 'Long Lake Relief Shore',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 810,
          groupHeight: 500,
          hasBackground: true,
          groupColor: 'blue',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupHeaderAlign: 'left',
          groupIcon: 'Anchor',
          groupSubtitle: 'Winter Tents · Elven Grain-Barges',
          portrait: LONG_LAKE_DALE_BANNER,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          publicNotes:
            'Lakeside camp where starving survivors of [[Ruins of Lake-town (Esgaroth)]] shelter in newly built timber huts aided by [[Wood-elves of Mirkwood]].'
        }
      },
      {
        id: 'sb-dale-laketown',
        type: 'entity',
        position: { x: 115, y: 170 },
        data: {
          label: 'Ruins of Lake-town (Esgaroth)',
          entityType: 'Location',
          linkedEntityId: 'node-laketown',
          groupId: 'grp-sb-dale-shore',
          shape: 'oval',
          bgColor: '#e0f2fe',
          povNotes: 'Charred wooden pilings jut from the Long Lake above Smaug’s sunken bones.'
        }
      },
      {
        id: 'sb-dale-elven-tents',
        type: 'entity',
        position: { x: 115, y: 410 },
        data: {
          label: 'Elven Relief Tents & Carpenters',
          entityType: 'Location',
          groupId: 'grp-sb-dale-shore',
          shape: 'arch',
          bgColor: '#ecfdf5',
          statusIcons: ['TreePine', 'Heart'],
          publicNotes:
            'Warm timber huts and grain stores erected by elven wrights sent ahead by [[Thranduil (Elvenking)]] to shelter Lake-town elders and children before winter snows.'
        }
      },
      {
        id: 'sb-dale-bargemen',
        type: 'entity',
        position: { x: 585, y: 170 },
        data: {
          label: 'Lake-town Bargemen & Raft-elves',
          entityType: 'Organization',
          groupId: 'grp-sb-dale-shore',
          shape: 'box',
          bgColor: '#eff6ff',
          statusIcons: ['Anchor'],
          publicNotes:
            'Poling flat-bottomed supply barges along the Forest River to ferry bread, dried fish, and medicine from Mirkwood into Dale.'
        }
      },
      {
        id: 'sb-dale-master',
        type: 'entity',
        position: { x: 585, y: 410 },
        data: {
          label: 'Master of Lake-town',
          entityType: 'NPC',
          linkedEntityId: 'node-master-laketown',
          groupId: 'grp-sb-dale-shore',
          shape: 'pill',
          bgColor: '#fef9c3',
          povNotes:
            'Skulks beside his gilded chest while blaming the dwarves so nobody checks his own supply ledgers.'
        }
      },
      {
        id: 'sb-dale-bard',
        type: 'entity',
        position: { x: 1030, y: 170 },
        data: {
          label: 'Bard the Bowman',
          entityType: 'NPC',
          linkedEntityId: 'node-bard',
          shape: 'box',
          portrait: BARD_BLACK_ARROW_TOKEN,
          portraitMode: 'token',
          bgColor: '#e0f2fe',
          povNotes:
            'Organizes winter rations and leads the northern march to Parley with [[Thorin Oakenshield]].'
        }
      },
      {
        id: 'sb-dale-men',
        type: 'entity',
        position: { x: 1030, y: 410 },
        data: {
          label: 'Men of Lake-town',
          entityType: 'Organization',
          linkedEntityId: 'node-men-laketown',
          shape: 'box',
          bgColor: '#eff6ff',
          povNotes:
            'Able-bodied bowmen & boatmen camping at Ruined Dale beside [[Wood-elves of Mirkwood]].'
        }
      }
    ],
    edges: [
      {
        id: 'edge-sdale-tents',
        type: 'dndEdge',
        source: 'sb-dale-laketown',
        target: 'sb-dale-elven-tents',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Sheltered in',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sdale-bargemen',
        type: 'dndEdge',
        source: 'sb-dale-bargemen',
        target: 'sb-dale-laketown',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Ferries Grain to',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sdale-hoard-skim',
        type: 'dndEdge',
        source: 'sb-dale-elven-tents',
        target: 'sb-dale-master',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Skims Provisions',
          preset: 'Enemies / Siege',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'reverse'
        }
      },
      {
        id: 'edge-sdale-bard-supplies',
        type: 'dndEdge',
        source: 'sb-dale-bard',
        target: 'sb-dale-bargemen',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Directs Relief',
          preset: 'Commands',
          color: '#ef4444',
          lineStyle: 'solid',
          thickness: 2.5,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sdale-bard-men',
        type: 'dndEdge',
        source: 'sb-dale-bard',
        target: 'sb-dale-men',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Musters Militia',
          preset: 'Commands',
          color: '#ef4444',
          lineStyle: 'solid',
          thickness: 3,
          direction: 'forward'
        }
      },
      {
        id: 'edge-sdale-men-shore',
        type: 'dndEdge',
        source: 'sb-dale-men',
        target: 'sb-dale-laketown',
        sourceHandle: 'l',
        targetHandle: 'br',
        data: {
          label: 'Protects Kin at',
          preset: 'Allied',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward',
          waypoints: [
            { id: 'wp-sdale-men-shore-1', x: 910, y: 330 },
            { id: 'wp-sdale-men-shore-2', x: 510, y: 315 }
          ]
        }
      }
    ]
  }
}
