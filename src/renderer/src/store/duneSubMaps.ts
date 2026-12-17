import { SubMapDocument } from '../types'
import {
  BARON_TOKEN_ART,
  BLIND_WALK_BANNER_ART,
  CALADAN_ATREIDES_BANNER_ART,
  CHANI_TOKEN_ART,
  EMPEROR_TOKEN_ART,
  FREMEN_DESERT_BANNER_ART,
  GIEDI_PRIME_BANNER_ART,
  HAYT_TOKEN_ART,
  IRULAN_TOKEN_ART,
  JESSICA_TOKEN_ART,
  PAUL_TOKEN_ART,
  SHAI_HULUD_BANNER_ART,
  STILGAR_TOKEN_ART
} from './duneArt'
import { DUNE_MESSIAH_SUB_MAPS } from './duneSubMapsMessiah'

/**
 * 17 Canonized Nested Sub-Maps for Dune: Chronicles of Muad'Dib (Dune & Messiah):
 *   Book I Upgraded + Level 2 & Level 3 Inception:
 *     1.  Paul Atreides / Emperor Muad'Dib (Player-Visible · Dark Arcane)
 *     1b. Level-2 Inception: Prescient Nexus — The Terrible Purpose (Private · Dark Arcane)
 *     1c. Level-3 Inception: The Blind Walk & Birth of the Twins (Private · Parchment & Ink)
 *     2.  Lady Jessica (Private · Dark Arcane)
 *     3.  Baron Vladimir Harkonnen — Kanly & Ghost in Alia (Private · Detective Corkboard)
 *     4.  Dr. Wellington Yueh (Private · Modern Studio)
 *     5.  Stilgar — Sietch Tabr & Guardianship (Player-Visible · Parchment & Ink)
 *     6.  Padishah Emperor Shaddam IV — Exile & Fall (Player-Visible · Modern Studio)
 *   Dune Messiah Character POVs (5) & Group Nested Maps (4) imported from duneSubMapsMessiah.ts:
 *     7.  Princess Irulan Corrino (Corkboard)   10. Alia Atreides (Arcane)
 *     8.  Chani (Parchment)                    11. Scytale (Corkboard)
 *     9.  Hayt / Duncan Ghola (Modern)        +4 Group Nested Maps (Atreides, Arrakeen, Wallach IX, Tleilax/Guild)
 */
export const DUNE_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // SUB-MAP 1: PAUL ATREIDES (PLAYER-VISIBLE · DARK ARCANE · RADIAL COMMAND WEB)
  // ==========================================================================
  'sub-dune-paul': {
    id: 'sub-dune-paul',
    title: "Muad'Dib: Prescience & Desert Command",
    canvasTheme: 'arcane',
    playerVisible: true,
    nodes: [
      // Center Star Hub — Paul Atreides (linked to Overmap)
      {
        id: 'sp-paul-core',
        type: 'entity',
        position: { x: 860, y: 460 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          bgColor: '#0f172a',
          statusIcons: ['Crown', 'Eye', 'Sparkles'],
          povNotes:
            'Every path forward splits between avenging [[Duke Leto Atreides]], saving [[Chani (Sayyadina)|Chani]], and escaping the wildfire fanaticism of [[The Terrible Purpose (Jihad Vision)]].',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -395,
              offsetY: -220,
              width: 340,
              height: 145,
              tetherParentAnchor: { side: 'left', offset: 0.25 },
              tetherBoxAnchor: { side: 'right', offset: 0.6 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'cp-paul-vision',
              side: 'right',
              offset: 0.35,
              label: 'Prescience',
              shape: 'diamond',
              color: '#38bdf8',
              visibility: 'public',
              showLabel: true
            },
            {
              id: 'cp-paul-hayt',
              side: 'right',
              offset: 0.78,
              label: 'Ghola Gift',
              shape: 'ring',
              color: '#2dd4bf',
              visibility: 'dm',
              showLabel: false
            },
            {
              id: 'cp-paul-blood',
              side: 'top',
              offset: 0.5,
              label: 'Lineage',
              shape: 'circle',
              color: '#10b981',
              visibility: 'public',
              showLabel: false
            }
          ]
        }
      },
      // Top Arc — Mentors & Parents (Linked to Overmap)
      {
        id: 'sp-paul-leto',
        type: 'entity',
        position: { x: 430, y: 120 },
        data: {
          label: 'Duke Leto Atreides',
          entityType: 'NPC',
          linkedEntityId: 'dune-leto',
          shape: 'oval',
          statusIcons: ['Crown', 'Skull'],
          povNotes:
            'Father taught me that a ruler commands through loyalty, not fear—his murder lit the fire across Arrakis.'
        }
      },
      {
        id: 'sp-paul-jessica',
        type: 'entity',
        position: { x: 880, y: 100 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'Trained me in the Voice and prana-bindu; in the desert tent I finally saw the horrifying truth of her bloodline.'
        }
      },
      {
        id: 'sp-paul-duncan',
        type: 'entity',
        position: { x: 1320, y: 120 },
        data: {
          label: 'Duncan Idaho',
          entityType: 'NPC',
          linkedEntityId: 'dune-duncan',
          shape: 'default',
          statusIcons: ['Sword', 'Skull'],
          povNotes:
            'Held the testing-station door against nineteen Sardaukar so Mother and I could escape into the storm.'
        }
      },
      // Left Wing — Brothers in Arms & Ordeals
      {
        id: 'sp-paul-gurney',
        type: 'entity',
        position: { x: 140, y: 360 },
        data: {
          label: 'Gurney Halleck',
          entityType: 'NPC',
          linkedEntityId: 'dune-gurney',
          shape: 'default',
          statusIcons: ['Sword', 'Heart'],
          povNotes:
            'Thought dead for two years until his smuggler band crossed our ambush; nearly killed [[Lady Jessica]] thinking her the traitor.'
        }
      },
      {
        id: 'sp-paul-gom-jabbar',
        type: 'entity',
        position: { x: 140, y: 630 },
        data: {
          label: 'Gom Jabbar Ordeal',
          entityType: 'Event',
          shape: 'pill',
          bgColor: '#312e81',
          statusIcons: ['Flame', 'AlertTriangle'],
          publicNotes:
            'The pain-box trial on [[Caladan (Ancestral World)]] where [[Rev. Mother Gaius Helen Mohiam]] tested whether Paul was human enough to override animal instinct.',
          dndFields: { questStatus: 'Completed' }
        }
      },
      {
        id: 'sp-paul-jamis',
        type: 'entity',
        position: { x: 380, y: 810 },
        data: {
          label: "Jamis's Debt (Amtal Duel)",
          entityType: 'Event',
          shape: 'sticky',
          statusIcons: ['Sword', 'Droplet'],
          publicNotes:
            'Paul slew Jamis in ritual combat at the Cave of Ridges, giving water to the dead and winning his place among [[Sietch Tabr]].',
          dndFields: { questStatus: 'Completed' }
        }
      },
      // Bottom Arc — Fremen Bonds & Trials
      {
        id: 'sp-paul-chani',
        type: 'entity',
        position: { x: 870, y: 820 },
        data: {
          label: 'Chani',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          statusIcons: ['Heart', 'Sword'],
          povNotes:
            'The girl from my earliest prescient dreams on Caladan—my anchor when the spice visions threaten to swallow time.'
        }
      },
      {
        id: 'sp-paul-stilgar',
        type: 'entity',
        position: { x: 1300, y: 810 },
        data: {
          label: 'Stilgar',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'I refused to challenge him for leadership—watched with quiet grief as a proud friend became a worshipper.'
        }
      },
      // Right Wing — Prescient Awakening & LEVEL-2 INCEPTION OWNER!
      {
        id: 'sp-paul-water-life',
        type: 'entity',
        position: { x: 1450, y: 340 },
        data: {
          label: 'The Water of Life',
          entityType: 'Item',
          linkedEntityId: 'dune-water-life',
          shape: 'leaf',
          bgColor: '#1e3a8a',
          statusIcons: ['Droplet', 'Sparkles'],
          povNotes:
            'Drank a drop of pure drowned-worm bile and survived a three-week coma to unlock the masculine and feminine ancestral memories.'
        }
      },
      {
        id: 'sp-paul-terrible-purpose',
        type: 'entity',
        position: { x: 1450, y: 585 },
        data: {
          label: 'The Terrible Purpose (Jihad Vision)',
          entityType: 'Event',
          shape: 'arch',
          bgColor: '#4c1d95',
          statusIcons: ['Eye', 'Flame', 'Hourglass'],
          subMapId: 'sub-dune-jihad-vision',
          publicNotes:
            'A terrifying nexus of future timelines: Fremen legions sweeping across sixty-one billion lives beneath the green Atreides banner.\n— Princess Irulan, Manual of Muad’Dib',
          dmNotes:
            'Hosts a Level-2 Private Inception sub-map breaking down prescient branches, blind spots ([[Count Hasimir Fenring]]), and leading onward to Level-3 [[The Blind Walk & Birth of the Twins]].',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 310,
              offsetY: -15,
              width: 345,
              height: 145,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          },
          dndFields: { questStatus: 'Active' }
        }
      },
      {
        id: 'sp-paul-hayt',
        type: 'entity',
        position: { x: 1620, y: 145 },
        data: {
          label: 'Hayt (Duncan Idaho Ghola)',
          entityType: 'NPC',
          linkedEntityId: 'dune-hayt',
          shape: 'default',
          portrait: HAYT_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'A Tleilaxu resurrection of [[Duncan Idaho (Book I)|Duncan Idaho]] sent to fracture my prescient stillness — yet his silver eyes anchor my humanity.'
        }
      }
    ],
    edges: [
      {
        id: 'spe-leto-paul',
        type: 'dndEdge',
        source: 'sp-paul-leto',
        target: 'sp-paul-core',
        sourceHandle: 'b',
        targetHandle: 'tl',
        data: {
          label: 'Legacy & Signet',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2,
          waypoints: [{ id: 'wp-leto-p', x: 645, y: 295 }]
        }
      },
      {
        id: 'spe-jessica-paul',
        type: 'dndEdge',
        source: 'sp-paul-jessica',
        target: 'sp-paul-core',
        sourceHandle: 'b',
        targetHandle: 'cp-paul-blood',
        data: {
          label: 'Bene Gesserit Training',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'spe-duncan-paul',
        type: 'dndEdge',
        source: 'sp-paul-duncan',
        target: 'sp-paul-core',
        sourceHandle: 'b',
        targetHandle: 'tr',
        data: {
          label: 'Last Stand Sacrifice',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2,
          waypoints: [{ id: 'wp-duncan-p', x: 1185, y: 245 }]
        }
      },
      {
        id: 'spe-gurney-paul',
        type: 'dndEdge',
        source: 'sp-paul-gurney',
        target: 'sp-paul-core',
        sourceHandle: 'r',
        targetHandle: 'l',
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
        id: 'spe-gom-paul',
        type: 'dndEdge',
        source: 'sp-paul-gom-jabbar',
        target: 'sp-paul-core',
        sourceHandle: 'r',
        targetHandle: 'bl',
        data: {
          label: 'Litany Against Fear',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2,
          waypoints: [{ id: 'wp-gom-p', x: 540, y: 625 }]
        }
      },
      {
        id: 'spe-jamis-paul',
        type: 'dndEdge',
        source: 'sp-paul-core',
        target: 'sp-paul-jamis',
        sourceHandle: 'bl',
        targetHandle: 't',
        data: {
          label: 'First Kill · Water Given',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2,
          waypoints: [{ id: 'wp-jamis-p', x: 750, y: 735 }]
        }
      },
      {
        id: 'spe-paul-chani',
        type: 'dndEdge',
        source: 'sp-paul-core',
        target: 'sp-paul-chani',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Sihaya (Desert Spring)',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'bidirectional',
          thickness: 2.5
        }
      },
      {
        id: 'spe-paul-stilgar',
        type: 'dndEdge',
        source: 'sp-paul-core',
        target: 'sp-paul-stilgar',
        sourceHandle: 'br',
        targetHandle: 't',
        data: {
          label: 'Spared & Elevated',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'spe-water-paul',
        type: 'dndEdge',
        source: 'sp-paul-water-life',
        target: 'sp-paul-core',
        sourceHandle: 'l',
        targetHandle: 'tr',
        data: {
          label: 'Awakens Kwisatz Haderach',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2.5,
          waypoints: [{ id: 'wp-water-p', x: 1310, y: 405 }]
        }
      },
      {
        id: 'spe-paul-jihad',
        type: 'dndEdge',
        source: 'sp-paul-core',
        target: 'sp-paul-terrible-purpose',
        sourceHandle: 'cp-paul-vision',
        targetHandle: 'l',
        data: {
          label: 'Sees Narrow Path',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 3
        }
      },
      {
        id: 'spe-water-jihad',
        type: 'dndEdge',
        source: 'sp-paul-water-life',
        target: 'sp-paul-terrible-purpose',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Unlocks Full Prescience',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'spe-hayt-paul',
        type: 'dndEdge',
        source: 'sp-paul-hayt',
        target: 'sp-paul-core',
        sourceHandle: 'l',
        targetHandle: 'cp-paul-hayt',
        data: {
          label: 'Ghola Gift & Broken Trigger',
          preset: 'Secret Plot',
          color: '#2dd4bf',
          lineStyle: 'dashed',
          direction: 'bidirectional',
          thickness: 2
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 1b (LEVEL-2 INCEPTION!): THE TERRIBLE PURPOSE (PRIVATE · DARK ARCANE)
  // ==========================================================================
  'sub-dune-jihad-vision': {
    id: 'sub-dune-jihad-vision',
    title: 'Prescient Nexus: The Terrible Purpose (Level 2)',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'sj-nexus',
        type: 'entity',
        position: { x: 100, y: 310 },
        data: {
          label: 'Arrakeen Time-Nexus',
          entityType: 'Event',
          shape: 'arch',
          bgColor: '#3b0764',
          statusIcons: ['Eye', 'Hourglass'],
          publicNotes: 'The storm-shrouded point where thousands of futures converge around [[Battle of Arrakeen (Ascension)|Battle of Arrakeen]].\n— Princess Irulan, Analysis: The Arrakeen Crisis',
          dmNotes: 'Every sight-line of the Golden Lion Throne converges toward a single terrible exit: sacrificing eyes and crown in [[The Blind Walk & Birth of the Twins]].',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 165,
              width: 345,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'cp-nex-top',
              side: 'right',
              offset: 0.22,
              shape: 'diamond',
              color: '#ef4444',
              visibility: 'public'
            },
            {
              id: 'cp-nex-mid',
              side: 'right',
              offset: 0.5,
              shape: 'circle',
              color: '#eab308',
              visibility: 'public'
            },
            {
              id: 'cp-nex-bot',
              side: 'right',
              offset: 0.78,
              shape: 'ring',
              color: '#8b5cf6',
              visibility: 'public'
            }
          ]
        }
      },
      {
        id: 'sj-jihad',
        type: 'entity',
        position: { x: 560, y: 100 },
        data: {
          label: 'Galactic Fremen Jihad',
          entityType: 'Event',
          shape: 'pill',
          bgColor: '#7f1d1d',
          statusIcons: ['Flame', 'Skull'],
          dmNotes:
            'Even if Paul dies now, martyrdom will unleash the [[Fedaykin Death Commandos]] across the stars in his name.'
        }
      },
      {
        id: 'sj-guild-checkmate',
        type: 'entity',
        position: { x: 560, y: 310 },
        data: {
          label: 'Water of Death Ultimatum',
          entityType: 'Event',
          shape: 'box',
          bgColor: '#1e3a8a',
          statusIcons: ['Droplet', 'Coins'],
          dmNotes:
            'Threatening to trigger a chain reaction destroying [[Spice Melange]] forces [[The Spacing Guild]] to kneel instantly.'
        }
      },
      {
        id: 'sj-blind-spot',
        type: 'entity',
        position: { x: 560, y: 520 },
        data: {
          label: 'Prescient Blind Spot',
          entityType: 'Event',
          shape: 'sticky',
          bgColor: '#312e81',
          statusIcons: ['HelpCircle', 'Eye'],
          dmNotes:
            'Prescience goes opaque around fellow genetic anomalies—Paul cannot see [[Count Hasimir Fenring]] or rooms cloaked by [[Guild Navigator Edric]] until they stand face to face.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 175,
              width: 345,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.35 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sj-feyd-duel',
        type: 'entity',
        position: { x: 1030, y: 180 },
        data: {
          label: 'Kanly Duel: Feyd-Rautha',
          entityType: 'NPC',
          linkedEntityId: 'dune-feyd',
          shape: 'oval',
          statusIcons: ['Sword', 'Crosshair'],
          povNotes: 'Blade hidden with poison spur—one mistake ends the Atreides line.'
        }
      },
      {
        id: 'sj-fenring',
        type: 'entity',
        position: { x: 1030, y: 460 },
        data: {
          label: 'Count Hasimir Fenring',
          entityType: 'NPC',
          shape: 'default',
          statusIcons: ['Crosshair', 'Eye'],
          povNotes:
            'A near-Kwisatz Haderach who recognizes Paul as a kindred soul and quietly refuses the Emperor’s kill order.'
        }
      },
      // LEVEL-3 INCEPTION BRIDGE -> sub-dune-blind-walk
      {
        id: 'sj-blind-walk-gate',
        type: 'entity',
        position: { x: 1030, y: 690 },
        data: {
          label: 'The Blind Walk & Birth of the Twins',
          entityType: 'Event',
          linkedEntityId: 'dune-blind-walk',
          subMapId: 'sub-dune-blind-walk',
          shape: 'default',
          entityWidth: 260,
          entityHeight: 185,
          portrait: BLIND_WALK_BANNER_ART,
          portraitMode: 'card',
          statusIcons: ['Footprints', 'Crown', 'Eye'],
          isHidden: true,
          dmNotes:
            'Level-3 Inception Bridge: Once [[The Stone Burner]] burns away his flesh-sight, Paul follows the last clean golden thread — birthing [[Leto II & Ghanima]] and walking blind into the open desert.'
        }
      }
    ],
    edges: [
      {
        id: 'sje-1',
        type: 'dndEdge',
        source: 'sj-nexus',
        target: 'sj-jihad',
        sourceHandle: 'cp-nex-top',
        targetHandle: 'l',
        data: {
          label: 'Unstoppable Wave',
          preset: 'Kanly / War',
          color: '#dc2626',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sje-2',
        type: 'dndEdge',
        source: 'sj-nexus',
        target: 'sj-guild-checkmate',
        sourceHandle: 'cp-nex-mid',
        targetHandle: 'l',
        data: {
          label: 'Controls the Spice',
          preset: 'Spice / Trade',
          color: '#eab308',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sje-3',
        type: 'dndEdge',
        source: 'sj-nexus',
        target: 'sj-blind-spot',
        sourceHandle: 'cp-nex-bot',
        targetHandle: 'l',
        data: {
          label: 'Hidden From Sight',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sje-4',
        type: 'dndEdge',
        source: 'sj-guild-checkmate',
        target: 'sj-feyd-duel',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Throne Challenge',
          preset: 'Kanly / War',
          color: '#dc2626',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sje-5',
        type: 'dndEdge',
        source: 'sj-blind-spot',
        target: 'sj-fenring',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Refuses Emperor Order',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sje-6-level3',
        type: 'dndEdge',
        source: 'sj-blind-spot',
        target: 'sj-blind-walk-gate',
        sourceHandle: 'b',
        targetHandle: 'l',
        data: {
          label: 'Prescient Exit — Refused Godhood',
          preset: 'Prophecy / Vision',
          color: '#f59e0b',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2.5
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 2: LADY JESSICA (PRIVATE DM-ONLY · DARK ARCANE · DUAL-COLUMN LINEAGE)
  // ==========================================================================
  'sub-dune-jessica': {
    id: 'sub-dune-jessica',
    title: 'Jessica: Bene Gesserit & Secret Bloodline',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      // Center Anchor — Lady Jessica
      {
        id: 'sjes-core',
        type: 'entity',
        position: { x: 640, y: 360 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          bgColor: '#2e1065',
          povNotes:
            'Torn between 90 generations of Sisterhood obedience and fierce love for [[Duke Leto Atreides]].'
        }
      },
      // Left Column — Bene Gesserit Mandate & Secret Parentage
      {
        id: 'sjes-mohiam',
        type: 'entity',
        position: { x: 120, y: 120 },
        data: {
          label: 'Rev. Mother Mohiam',
          entityType: 'NPC',
          linkedEntityId: 'dune-mohiam',
          shape: 'oval',
          povNotes: 'Condemned my defiance in bearing a son one generation early.'
        }
      },
      {
        id: 'sjes-breeding',
        type: 'entity',
        position: { x: 120, y: 375 },
        data: {
          label: 'Order: Bear a Daughter',
          entityType: 'Event',
          shape: 'sticky',
          bgColor: '#3b0764',
          statusIcons: ['Scroll', 'AlertTriangle'],
          dmNotes:
            'The Sisterhood commanded Jessica to bear Leto a daughter to wed [[Feyd-Rautha Harkonnen]] and unite the bloodlines.'
        }
      },
      {
        id: 'sjes-baron-father',
        type: 'entity',
        position: { x: 120, y: 635 },
        data: {
          label: 'Baron Vladimir Harkonnen',
          entityType: 'NPC',
          linkedEntityId: 'dune-baron',
          shape: 'box',
          portrait: BARON_TOKEN_ART,
          portraitMode: 'token',
          bgColor: '#450a0a',
          povNotes:
            'Hidden biological father—neither he nor I knew until Paul uncovered the genetic truth in his desert awakening!',
          dmNotes:
            'In the sealed Sisterhood archive, this single Harkonnen blood-knot explains both Muad’Dib’s existence and the terrifying shadow haunting [[Alia Atreides (Imperial Regent)|Alia]] years later.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -15,
              offsetY: 165,
              width: 345,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      // Right Column — Defiance, Love & Fremen Reverend Motherhood
      {
        id: 'sjes-leto',
        type: 'entity',
        position: { x: 1170, y: 120 },
        data: {
          label: 'Duke Leto Atreides',
          entityType: 'NPC',
          linkedEntityId: 'dune-leto',
          shape: 'oval',
          povNotes: 'He wanted a son; I defied the Sisterhood to give him [[Paul Atreides (Muad\'Dib)]].'
        }
      },
      {
        id: 'sjes-paul',
        type: 'entity',
        position: { x: 1170, y: 375 },
        data: {
          label: "Paul Atreides (Muad'Dib)",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Taught him the Weirding Way; watched him outgrow every lesson.'
        }
      },
      {
        id: 'sjes-alia',
        type: 'entity',
        position: { x: 1170, y: 635 },
        data: {
          label: 'Alia Atreides (Pre-Born)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          statusIcons: ['Sparkles', 'Eye'],
          povNotes:
            'Unborn in my womb when I transmuted [[The Water of Life]]—awakened with full ancestral memory before birth ("Abomination").'
        }
      },
      // Bottom Center — Fremen Sayyadina Rite
      {
        id: 'sjes-ramallo',
        type: 'entity',
        position: { x: 640, y: 685 },
        data: {
          label: 'Reverend Mother Ramallo Rite',
          entityType: 'Event',
          shape: 'leaf',
          bgColor: '#1e3a8a',
          statusIcons: ['Droplet', 'Sparkles'],
          publicNotes:
            'Passed the Other Memory of [[Sietch Tabr]] into Jessica when she survived the Spice Agony.\n— Princess Irulan, Chronicles of the Desert',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 0,
              offsetY: 155,
              width: 340,
              height: 135,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          }
        }
      }
    ],
    edges: [
      {
        id: 'sjese-1',
        type: 'dndEdge',
        source: 'sjes-mohiam',
        target: 'sjes-breeding',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Issues Mandate',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sjese-2',
        type: 'dndEdge',
        source: 'sjes-breeding',
        target: 'sjes-core',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Defied Out of Love',
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sjese-3',
        type: 'dndEdge',
        source: 'sjes-baron-father',
        target: 'sjes-core',
        sourceHandle: 'r',
        targetHandle: 'bl',
        data: {
          label: 'Secret Biological Father',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sjese-4',
        type: 'dndEdge',
        source: 'sjes-core',
        target: 'sjes-leto',
        sourceHandle: 'tr',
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
        id: 'sjese-5',
        type: 'dndEdge',
        source: 'sjes-core',
        target: 'sjes-paul',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Bore the Unexpected Son',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sjese-6',
        type: 'dndEdge',
        source: 'sjes-core',
        target: 'sjes-ramallo',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Survives Water of Life',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sjese-7',
        type: 'dndEdge',
        source: 'sjes-ramallo',
        target: 'sjes-alia',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Awakens Pre-Born',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2.5
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 3: BARON VLADIMIR HARKONNEN (PRIVATE · DETECTIVE CORKBOARD · RED-STRING)
  // ==========================================================================
  'sub-dune-baron': {
    id: 'sub-dune-baron',
    title: "Baron's Kanly Conspiracy Board",
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'sbar-core',
        type: 'entity',
        position: { x: 660, y: 100 },
        data: {
          label: 'Baron Vladimir Harkonnen',
          entityType: 'NPC',
          linkedEntityId: 'dune-baron',
          shape: 'box',
          portrait: BARON_TOKEN_ART,
          portraitMode: 'token',
          bgColor: '#450a0a',
          baseScale: 1.06,
          povNotes: 'Plans within plans: destroy Atreides, drain Rabban, crown Feyd-Rautha as savior.',
          dmNotes:
            'Though slain by four-year-old [[Alia Atreides (Imperial Regent)|Alia]]’s gom jabbar at Arrakeen, the Baron’s cunning ego lingers like poison inside her pre-born Other Memory.\n— Irulan’s Sealed Confession',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -10,
              offsetY: -185,
              width: 350,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sbar-shaddam',
        type: 'entity',
        position: { x: 140, y: 110 },
        data: {
          label: 'Emperor Shaddam IV',
          entityType: 'NPC',
          linkedEntityId: 'dune-shaddam',
          shape: 'oval',
          portrait: EMPEROR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Secret partner—supplied two legions of disguised Sardaukar in Harkonnen livery.'
        }
      },
      {
        id: 'sbar-piter',
        type: 'entity',
        position: { x: 1200, y: 110 },
        data: {
          label: 'Piter de Vries',
          entityType: 'NPC',
          shape: 'sticky',
          povNotes: 'Twisted Mentat architect of the Arrakeen trap; expendable—slain by Leto’s tooth.'
        }
      },
      {
        id: 'sbar-coup',
        type: 'entity',
        position: { x: 660, y: 420 },
        data: {
          label: 'The Arrakeen Night Coup',
          entityType: 'Event',
          shape: 'sticky',
          bgColor: '#7f1d1d',
          statusIcons: ['Flame', 'Skull'],
          dmNotes:
            'House shields dropped from within; artillery seals Atreides troops in caves; Duke Leto captured alive.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -430,
              offsetY: 120,
              width: 340,
              height: 135,
              tetherParentAnchor: { side: 'left', offset: 0.7 },
              tetherBoxAnchor: { side: 'top', offset: 0.6 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sbar-yueh-leverage',
        type: 'entity',
        position: { x: 140, y: 420 },
        data: {
          label: 'Dr. Wellington Yueh',
          entityType: 'NPC',
          linkedEntityId: 'dune-yueh',
          shape: 'sticky',
          povNotes: 'Broken Suk conditioning via his captive wife Wanna Marcus—eliminated once shields fell.'
        }
      },
      {
        id: 'sbar-thufir-trap',
        type: 'entity',
        position: { x: 1200, y: 420 },
        data: {
          label: 'Thufir Hawat',
          entityType: 'NPC',
          linkedEntityId: 'dune-thufir',
          shape: 'sticky',
          povNotes:
            'Captured replacement Mentat bound by latent poison requiring daily antidote; fed suspicion against Lady Jessica.'
        }
      },
      {
        id: 'sbar-rabban',
        type: 'entity',
        position: { x: 320, y: 740 },
        data: {
          label: 'Glossu "Beast" Rabban',
          entityType: 'NPC',
          linkedEntityId: 'dune-rabban',
          shape: 'box',
          povNotes: 'Ordered to "squeeze" Arrakis ruthlessly so the populace despises him.'
        }
      },
      {
        id: 'sbar-feyd',
        type: 'entity',
        position: { x: 1000, y: 740 },
        data: {
          label: 'Feyd-Rautha Harkonnen',
          entityType: 'NPC',
          linkedEntityId: 'dune-feyd',
          shape: 'oval',
          povNotes: 'Heir groomed to depose Rabban as beloved savior—and eventually claim the Golden Lion Throne.'
        }
      }
    ],
    edges: [
      {
        id: 'sbare-emp-baron',
        type: 'dndEdge',
        source: 'sbar-shaddam',
        target: 'sbar-core',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Secret Sardaukar Loan',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          direction: 'bidirectional',
          thickness: 2.5
        }
      },
      {
        id: 'sbare-baron-piter',
        type: 'dndEdge',
        source: 'sbar-core',
        target: 'sbar-piter',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Designs Trap',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sbare-baron-coup',
        type: 'dndEdge',
        source: 'sbar-core',
        target: 'sbar-coup',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Executes Kanly Strike',
          preset: 'Kanly / War',
          color: '#dc2626',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 3
        }
      },
      // EDGE-TO-EDGE RED-STRING CONSPIRACY LINK ON BARON'S CORKBOARD!
      {
        id: 'sbare-yueh-meta',
        type: 'dndEdge',
        source: 'sbar-yueh-leverage',
        target: 'proxy-sbare-baron-coup',
        sourceHandle: 'r',
        targetHandle: 'target',
        data: {
          label: 'Drops Shields (Wanna)',
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sbare-baron-thufir',
        type: 'dndEdge',
        source: 'sbar-core',
        target: 'sbar-thufir-trap',
        sourceHandle: 'br',
        targetHandle: 't',
        data: {
          label: 'Latent Poison Collar',
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sbare-coup-rabban',
        type: 'dndEdge',
        source: 'sbar-coup',
        target: 'sbar-rabban',
        sourceHandle: 'bl',
        targetHandle: 't',
        data: {
          label: 'Phase 1: Brutal Squeeze',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sbare-coup-feyd',
        type: 'dndEdge',
        source: 'sbar-coup',
        target: 'sbar-feyd',
        sourceHandle: 'br',
        targetHandle: 't',
        data: {
          label: 'Phase 2: Groomed Savior',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sbare-rabban-feyd',
        type: 'dndEdge',
        source: 'sbar-rabban',
        target: 'sbar-feyd',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Planned Replacement',
          preset: 'Kanly / War',
          color: '#dc2626',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 4: DR. WELLINGTON YUEH (PRIVATE · MODERN STUDIO · STRAIGHT SCHEMATIC)
  // ==========================================================================
  'sub-dune-yueh': {
    id: 'sub-dune-yueh',
    title: 'Yueh: The Betrayal & Counter-Trap',
    canvasTheme: 'modern',
    playerVisible: false,
    nodes: [
      // Top Anchor — Wanna Marcus
      {
        id: 'sy-wanna',
        type: 'entity',
        position: { x: 625, y: 60 },
        data: {
          label: 'Wanna Marcus (Hostage Wife)',
          entityType: 'NPC',
          shape: 'oval',
          bgColor: '#3b0764',
          statusIcons: ['Heart', 'Lock'],
          dmNotes:
            'Bene Gesserit wife tortured by [[Baron Vladimir Harkonnen]]—the sole lever able to crack Suk Imperial Conditioning.\n— Irulan’s Sealed Dossier',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -405,
              offsetY: -10,
              width: 345,
              height: 135,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      // Left Interior Group — The Forced Betrayal
      {
        id: 'sy-grp-betrayal',
        type: 'groupRegion',
        position: { x: 60, y: 260 },
        data: {
          label: 'Left Hand: The Forced Betrayal',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 420,
          groupHeight: 500,
          hasBackground: true,
          groupColor: 'rose',
          groupOpacity: 0.14,
          groupBorderStyle: 'dashed',
          groupShape: 'sharp',
          groupIcon: 'AlertTriangle',
          portrait: GIEDI_PRIME_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Delivered to Baron Harkonnen'
        }
      },
      // Right Interior Group — The Hidden Counter-Trap
      {
        id: 'sy-grp-redemption',
        type: 'groupRegion',
        position: { x: 1020, y: 260 },
        data: {
          label: 'Right Hand: The Counter-Trap',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 440,
          groupHeight: 500,
          hasBackground: true,
          groupColor: 'emerald',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'beveled',
          groupIcon: 'Key',
          portrait: CALADAN_ATREIDES_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Secret Vengeance & Escape'
        }
      },
      // Center Pivot — Dr. Yueh
      {
        id: 'sy-core',
        type: 'entity',
        position: { x: 635, y: 350 },
        data: {
          label: 'Dr. Wellington Yueh',
          entityType: 'NPC',
          linkedEntityId: 'dune-yueh',
          shape: 'default',
          bgColor: '#1e293b',
          statusIcons: ['AlertTriangle', 'Skull'],
          povNotes: 'I know Wanna is already dead—I trade House Atreides for one clean shot at killing the Baron.'
        }
      },
      // Left Group Members
      {
        id: 'sy-shields',
        type: 'entity',
        position: { x: 130, y: 365 },
        data: {
          label: 'House Shields Sabotaged',
          entityType: 'Event',
          groupId: 'sy-grp-betrayal',
          shape: 'box',
          statusIcons: ['Zap', 'Flame'],
          dmNotes: 'Drops the defensive generator network around Arrakeen Residency.'
        }
      },
      {
        id: 'sy-leto-capture',
        type: 'entity',
        position: { x: 130, y: 590 },
        data: {
          label: 'Duke Leto Atreides',
          entityType: 'NPC',
          linkedEntityId: 'dune-leto',
          groupId: 'sy-grp-betrayal',
          shape: 'oval',
          povNotes: 'Paralyzed with a dart and delivered alive directly across the table from Baron Harkonnen.'
        }
      },
      // Right Group Members
      {
        id: 'sy-tooth',
        type: 'entity',
        position: { x: 1110, y: 365 },
        data: {
          label: 'The Poison Tooth',
          entityType: 'Item',
          linkedEntityId: 'dune-signet-ring',
          groupId: 'sy-grp-redemption',
          shape: 'sticky',
          statusIcons: ['Skull', 'Key'],
          povNotes:
            'False molar filled with lethal gas capsule—"Remember the tooth!" Kills [[Piter de Vries]], narrowly misses Baron.',
          dmNotes:
            'Imperial historians speak gently of Wellington Yueh only in whispers; my father kept his secret dossier burned.\n— Princess Irulan, In My Father’s House',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 395,
              offsetY: -15,
              width: 345,
              height: 145,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sy-fremkit',
        type: 'entity',
        position: { x: 1110, y: 590 },
        data: {
          label: "Paul Atreides (Muad'Dib)",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          groupId: 'sy-grp-redemption',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Hid a stocked Fremkit and the Ducal Signet Ring aboard the ornithopter so Paul & Jessica survive.'
        }
      }
    ],
    edges: [
      {
        id: 'sye-1',
        type: 'dndEdge',
        source: 'sy-wanna',
        target: 'sy-core',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Breaks Imperial Conditioning',
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sye-2',
        type: 'dndEdge',
        source: 'sy-core',
        target: 'sy-shields',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Lowers Defenses',
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sye-3',
        type: 'dndEdge',
        source: 'sy-shields',
        target: 'sy-leto-capture',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Enables Capture',
          preset: 'Kanly / War',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sye-4',
        type: 'dndEdge',
        source: 'sy-core',
        target: 'sy-tooth',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Implants Gas Molar',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2.5
        }
      },
      {
        id: 'sye-5',
        type: 'dndEdge',
        source: 'sy-tooth',
        target: 'sy-leto-capture',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: '"Remember the Tooth!"',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2,
          waypoints: [{ id: 'wp-sye-5', x: 565, y: 545 }]
        }
      },
      {
        id: 'sye-6',
        type: 'dndEdge',
        source: 'sy-core',
        target: 'sy-fremkit',
        sourceHandle: 'b',
        targetHandle: 'l',
        data: {
          label: 'Fremkit & Signet Ring',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2.5,
          waypoints: [
            { id: 'wp-sye-6a', x: 745, y: 632 },
            { id: 'wp-sye-6b', x: 920, y: 632 },
            { id: 'wp-sye-6c', x: 1050, y: 632 }
          ]
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 5: STILGAR (PLAYER-VISIBLE · PARCHMENT & INK · SIETCH & ECOLOGY)
  // ==========================================================================
  'sub-dune-stilgar': {
    id: 'sub-dune-stilgar',
    title: 'Sietch Tabr & Deep Desert Ecology',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      // Left Group — Sietch Tabr Tribe
      {
        id: 'sst-grp-tribe',
        type: 'groupRegion',
        position: { x: 80, y: 80 },
        data: {
          label: 'Sietch Tabr Tribe',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 740,
          groupHeight: 780,
          hasBackground: true,
          groupColor: 'amber',
          groupOpacity: 0.14,
          groupBorderStyle: 'dashed',
          groupShape: 'rounded',
          groupIcon: 'Tent',
          portrait: FREMEN_DESERT_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Water Discipline & Naib Leadership'
        }
      },
      // Right Group — The Desert Spice Cycle
      {
        id: 'sst-grp-ecology',
        type: 'groupRegion',
        position: { x: 960, y: 80 },
        data: {
          label: 'Deep Desert Spice Cycle',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 960,
          groupHeight: 780,
          hasBackground: true,
          groupColor: 'gold',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'arch',
          groupIcon: 'Compass',
          portrait: SHAI_HULUD_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: "Liet-Kynes's Ecological Dream"
        }
      },
      // Sietch Tabr Members
      {
        id: 'sst-core',
        type: 'entity',
        position: { x: 130, y: 195 },
        data: {
          label: 'Stilgar',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          groupId: 'sst-grp-tribe',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'Naib of Sietch Tabr—water belongs to the tribe, and every Fremen blade guards Arrakis and Muad’Dib’s true desert household.',
          dmNotes:
            'Secret Vow: When [[Emperor Paul Muad\'Dib|Usul]] vanished blind into the erg, Stilgar swore before [[Alia Atreides (Imperial Regent)|Alia]] to shield [[Leto II & Ghanima]] with every knife in the Sietch.',
          publicNotes:
            'Of all Fremen naibs, Stilgar alone remembered both the water-law of the desert and the weight of an emperor’s sorrow.\n— Princess Irulan, Chronicles of the Desert',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -60,
              offsetY: -265,
              width: 345,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'sst-paul',
        type: 'entity',
        position: { x: 500, y: 195 },
        data: {
          label: "Paul Atreides (Muad'Dib)",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          groupId: 'sst-grp-tribe',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Named Usul ("base of the pillar") within the sietch; rides the Old Man of the Desert.'
        }
      },
      {
        id: 'sst-chani',
        type: 'entity',
        position: { x: 130, y: 485 },
        data: {
          label: 'Chani',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          groupId: 'sst-grp-tribe',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'My niece, daughter of [[Dr. Liet-Kynes]], fierce Fedaykin fighter.'
        }
      },
      {
        id: 'sst-harah',
        type: 'entity',
        position: { x: 500, y: 485 },
        data: {
          label: 'Harah & Water Rings',
          entityType: 'Item',
          groupId: 'sst-grp-tribe',
          shape: 'sticky',
          statusIcons: ['Droplet', 'Coins'],
          publicNotes:
            'Measured metal water-counters tracking the hidden catchbasins beneath [[Sietch Tabr]]; Harah tends Paul’s household after Jamis’s death.'
        }
      },
      {
        id: 'sst-windtraps',
        type: 'entity',
        position: { x: 300, y: 705 },
        data: {
          label: 'Hidden Windtraps & Catchbasins',
          entityType: 'Location',
          groupId: 'sst-grp-tribe',
          shape: 'arch',
          statusIcons: ['Droplet', 'Mountain'],
          publicNotes:
            'Millions of decaliters saved across generations to one day transform Arrakis into a green world.',
          partyNotes:
            'Twelve years into the Jihad, old Fremen weep quietly as grass spreads over rock and [[Shai-Hulud (Great Makers)|the Great Makers]] flee deeper toward the sterile southern erg.',
          loreCallouts: {
            party: {
              visible: true,
              offsetX: -20,
              offsetY: 185,
              width: 355,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          }
        }
      },
      // Ecology Members
      {
        id: 'sst-kynes',
        type: 'entity',
        position: { x: 1020, y: 195 },
        data: {
          label: 'Dr. Liet-Kynes',
          entityType: 'NPC',
          linkedEntityId: 'dune-kynes',
          groupId: 'sst-grp-ecology',
          shape: 'leaf',
          povNotes: 'Our secret prophet "Liet"—showed us how desert plants and water basins can remake the planet.'
        }
      },
      {
        id: 'sst-hooks',
        type: 'entity',
        position: { x: 1470, y: 195 },
        data: {
          label: 'Thumper & Maker Hooks',
          entityType: 'Item',
          groupId: 'sst-grp-ecology',
          shape: 'box',
          statusIcons: ['Compass', 'Key'],
          publicNotes:
            'Rhythmic desert thumper summons [[Shai-Hulud (Sandworms)]]; long hooks pry ring-segments open to steer.'
        }
      },
      {
        id: 'sst-worm',
        type: 'entity',
        position: { x: 1020, y: 425 },
        data: {
          label: 'Shai-Hulud (Sandworms)',
          entityType: 'Spice & Ecology',
          linkedEntityId: 'dune-shai-hulud',
          groupId: 'sst-grp-ecology',
          shape: 'leaf',
          entityWidth: 270,
          entityHeight: 195,
          portrait: SHAI_HULUD_BANNER_ART,
          portraitMode: 'card',
          povNotes: 'Bless the Maker and His water; riders travel hundreds of leagues across the erg.',
          customPorts: [
            {
              id: 'cp-sst-spice',
              side: 'right',
              offset: 0.5,
              label: 'Pre-Spice',
              shape: 'diamond',
              color: '#f59e0b',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sst-spice',
        type: 'entity',
        position: { x: 1615, y: 505 },
        data: {
          label: 'Spice Melange',
          entityType: 'Spice & Ecology',
          linkedEntityId: 'dune-spice',
          groupId: 'sst-grp-ecology',
          shape: 'leaf',
          bgColor: '#78350f',
          povNotes: 'Paid in secret bribes to [[The Spacing Guild]] so no weather satellites ever watch the southern desert!'
        }
      }
    ],
    edges: [
      {
        id: 'sste-1',
        type: 'dndEdge',
        source: 'sst-core',
        target: 'sst-paul',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Adopts as Usul',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sste-2',
        type: 'dndEdge',
        source: 'sst-core',
        target: 'sst-chani',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Protects Niece',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sste-3',
        type: 'dndEdge',
        source: 'sst-paul',
        target: 'sst-harah',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Inherits Water Rings',
          preset: 'Spice / Trade',
          color: '#eab308',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sste-4',
        type: 'dndEdge',
        source: 'sst-harah',
        target: 'sst-windtraps',
        sourceHandle: 'b',
        targetHandle: 'tr',
        data: {
          label: 'Stores Water Tithe',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sste-5',
        type: 'dndEdge',
        source: 'sst-kynes',
        target: 'sst-windtraps',
        sourceHandle: 'bl',
        targetHandle: 'r',
        data: {
          label: 'Terraforming Plan',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2,
          waypoints: [{ id: 'wp-kynes-wt', x: 890, y: 710 }]
        }
      },
      {
        id: 'sste-6',
        type: 'dndEdge',
        source: 'sst-hooks',
        target: 'sst-worm',
        sourceHandle: 'bl',
        targetHandle: 't',
        data: {
          label: 'Summons & Steers',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sste-7',
        type: 'dndEdge',
        source: 'sst-worm',
        target: 'sst-spice',
        sourceHandle: 'cp-sst-spice',
        targetHandle: 'l',
        data: {
          label: 'Spice Blow Cycle',
          preset: 'Spice / Trade',
          color: '#eab308',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2.5,
          labelPos: { x: 26, y: 0 }
        }
      },
      {
        id: 'sste-8',
        type: 'dndEdge',
        source: 'sst-kynes',
        target: 'sst-chani',
        sourceHandle: 'l',
        targetHandle: 'tr',
        data: {
          label: 'Father',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2,
          waypoints: [
            { id: 'wp-kynes-c1', x: 935, y: 355 },
            { id: 'wp-kynes-c2', x: 885, y: 355 },
            { id: 'wp-kynes-c3', x: 420, y: 355 }
          ]
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 6: EMPEROR SHADDAM IV (PLAYER-VISIBLE · MODERN STUDIO · POWER TRIAD)
  // ==========================================================================
  'sub-dune-shaddam': {
    id: 'sub-dune-shaddam',
    title: 'Imperium Power Triad & Throne Machinations',
    canvasTheme: 'modern',
    playerVisible: true,
    nodes: [
      // Apex — Emperor Shaddam IV
      {
        id: 'ssh-core',
        type: 'entity',
        position: { x: 628, y: 80 },
        data: {
          label: 'Emperor Shaddam IV',
          entityType: 'NPC',
          linkedEntityId: 'dune-shaddam',
          shape: 'oval',
          portrait: EMPEROR_TOKEN_ART,
          portraitMode: 'token',
          bgColor: '#451a03',
          baseScale: 1.08,
          povNotes: 'Eighty-first Padishah Emperor of House Corrino—confined to golden exile upon [[Salusa Secundus]] after Muad’Dib claimed my daughter and my throne.',
          publicNotes:
            'My father spent his final years pacing the marble balconies of Salusa Secundus, watching his Sardaukar reduced to brass-parade bodyguards.\n— Princess Irulan, In My Father’s House',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 345,
              offsetY: -95,
              width: 350,
              height: 145,
              tetherParentAnchor: { side: 'right', offset: 0.45 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      // Inner Court — Irulan & Fenring
      {
        id: 'ssh-irulan',
        type: 'entity',
        position: { x: 315, y: 265 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Eldest daughter and Bene Gesserit scholar; key to any legitimate claim upon the Golden Lion Throne.'
        }
      },
      {
        id: 'ssh-fenring',
        type: 'entity',
        position: { x: 965, y: 265 },
        data: {
          label: 'Count Hasimir Fenring',
          entityType: 'NPC',
          shape: 'default',
          povNotes: 'Closest confidant and deadliest Imperial assassin; former Imperial Agent on Arrakis.'
        }
      },
      // Base of the Tripod — Sardaukar · CHOAM · Spacing Guild
      {
        id: 'ssh-sardaukar',
        type: 'entity',
        position: { x: 90, y: 565 },
        data: {
          label: 'Imperial Sardaukar Legions',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-sardaukar',
          shape: 'box',
          bgColor: '#1e1b4b',
          povNotes: 'Forged on hellworld [[Salusa Secundus]]—invincible until they meet Fremen Fedaykin.'
        }
      },
      {
        id: 'ssh-choam',
        type: 'entity',
        position: { x: 635, y: 565 },
        data: {
          label: 'CHOAM Directorate',
          entityType: 'Organization',
          linkedEntityId: 'dune-choam',
          shape: 'box',
          povNotes: 'House Corrino holds the decisive voting block alongside the Landsraad Great Houses.'
        }
      },
      {
        id: 'ssh-guild',
        type: 'entity',
        position: { x: 1170, y: 565 },
        data: {
          label: 'The Spacing Guild',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-guild',
          shape: 'arch',
          bgColor: '#172554',
          povNotes: 'Controls all foldspace transport—demands immediate restoration of Spice flow above all politics.'
        }
      },
      // Hidden DM Secret Node inside a Player-Visible Sub-Map! (Shows mixed privacy granularity!)
      {
        id: 'ssh-secret-pact',
        type: 'entity',
        position: { x: 635, y: 345 },
        data: {
          label: 'DM Secret: Harkonnen Collusion',
          entityType: 'Event',
          isHidden: true,
          shape: 'sticky',
          bgColor: '#7f1d1d',
          statusIcons: ['Eye', 'AlertTriangle'],
          dmNotes:
            'If the Landsraad discovers Shaddam lent Sardaukar to [[Baron Vladimir Harkonnen]], the Great Houses will revolt.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -50,
              offsetY: 365,
              width: 340,
              height: 135,
              tetherParentAnchor: { side: 'bottom', offset: 0.2 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      }
    ],
    edges: [
      {
        id: 'sshe-1',
        type: 'dndEdge',
        source: 'ssh-core',
        target: 'ssh-irulan',
        sourceHandle: 'l',
        targetHandle: 't',
        data: {
          label: 'Dynastic Heir',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sshe-2',
        type: 'dndEdge',
        source: 'ssh-core',
        target: 'ssh-fenring',
        sourceHandle: 'r',
        targetHandle: 't',
        data: {
          label: 'Errand-Boy & Killer',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sshe-3',
        type: 'dndEdge',
        source: 'ssh-core',
        target: 'ssh-sardaukar',
        sourceHandle: 'tl',
        targetHandle: 't',
        data: {
          label: 'Commands Terror Legions',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2.5,
          waypoints: [
            { id: 'wp-ssh-s1', x: 195, y: 155 },
            { id: 'wp-ssh-s2', x: 195, y: 445 }
          ]
        }
      },
      {
        id: 'sshe-4',
        type: 'dndEdge',
        source: 'ssh-core',
        target: 'ssh-guild',
        sourceHandle: 'tr',
        targetHandle: 't',
        data: {
          label: 'Highliner Transport',
          preset: 'Spice / Trade',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'bidirectional',
          thickness: 2,
          waypoints: [
            { id: 'wp-ssh-g1', x: 1295, y: 155 },
            { id: 'wp-ssh-g2', x: 1295, y: 445 }
          ]
        }
      },
      {
        id: 'sshe-5',
        type: 'dndEdge',
        source: 'ssh-sardaukar',
        target: 'ssh-choam',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Enforces Imperial Decree',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2
        }
      },
      {
        id: 'sshe-6',
        type: 'dndEdge',
        source: 'ssh-choam',
        target: 'ssh-guild',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Spice Revenue Split',
          preset: 'Spice / Trade',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'bidirectional',
          thickness: 2.5
        }
      },
      {
        id: 'sshe-7',
        type: 'dndEdge',
        source: 'ssh-core',
        target: 'ssh-secret-pact',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Covert Atreides Plot',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2,
          isHidden: true
        }
      },
      {
        id: 'sshe-8',
        type: 'dndEdge',
        source: 'ssh-secret-pact',
        target: 'ssh-sardaukar',
        sourceHandle: 'l',
        targetHandle: 'tr',
        data: {
          label: 'Disguised in Harkonnen Livery',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2,
          isHidden: true
        }
      }
    ]
  },
  ...DUNE_MESSIAH_SUB_MAPS
}
