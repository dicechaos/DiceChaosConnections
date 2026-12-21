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
import { DUNE_MULTI_POV_SUB_MAPS } from './duneSubMapsMultiPov'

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
    title: "II. Muad'Dib — Prescience & Desert Command",
    canvasTheme: 'arcane',
    playerVisible: true,
    lensTag: 'Character POV',
    lensColor: 'sky',
    narratorSubtitle: 'Fremen Campaign Dispatch · Sietch Tabr to Arrakeen',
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
          rumorsNotes:
            'Sietch elders whisper that Muad’Dib hears the desert wind before storms even gather over the Shield Wall.\n— Sietch Tabr Campfire Song',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -820,
              offsetY: -340,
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
        position: { x: 1450, y: 300 },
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
        position: { x: 1450, y: 605 },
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
              offsetX: 300,
              offsetY: -15,
              width: 425,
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
      },
      {
        id: 'portal-paul-ecology',
        type: 'portal',
        position: { x: 2040, y: 310 },
        data: {
          label: 'Green Arrakis Cycle',
          entityType: 'Location',
          portalTargetSubMapId: 'sub-dune-grp-fremen-ecology',
          publicNotes:
            'Cross-map portal jumping into Dr. Liet-Kynes and the Fremen planetary ecology cycle beneath [[Sietch Tabr]].'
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
          waypoints: [{ id: 'wp-leto-p', x: 645, y: 295 }],
          publicNotes: 'Even after Arrakeen burned, [[Duke Leto Atreides]]’s parting rule — to lead without greed — pulsed beneath every green hawk seal [[Emperor Paul Muad\'Dib]] stamped.'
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
          thickness: 2,
          publicNotes: 'Prana-bindu breath, subtle Voice, and Bene Gesserit discipline forged inside [[Lady Jessica]]’s boy before a single drop of desert sand touched his boots.'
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
          waypoints: [{ id: 'wp-duncan-p', x: 1185, y: 245 }],
          publicNotes: 'In the flooded silence of the ecological testing station, [[Duncan Idaho (Book I)|Duncan Idaho]] bought Paul’s desert flight with nineteen dead Sardaukar.'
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
          thickness: 2,
          publicNotes: 'Reunited beside rocky smuggler caches, [[Gurney Halleck]] found not his lost Caladan lordling but a prophet commanding desert legions.'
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
          waypoints: [{ id: 'wp-gom-p', x: 540, y: 625 }],
          publicNotes: 'Every time storm wind howled across Arrakeen, the Litany Against Fear learned under [[The Gom Jabbar & Pain Box|the pain-box needle]] steadied Paul’s hand.'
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
          waypoints: [{ id: 'wp-jamis-p', x: 750, y: 735 }],
          publicNotes: 'In the cavern beneath [[Sietch Tabr]], Paul gave moisture for the dead man Jamis — shedding childhood innocence to take the Fremen name Usul.'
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
          thickness: 2.5,
          publicNotes:
            'Long before Arrakis knew Muad’Dib’s banners, [[Chani (Sayyadina)|Chani]] was the living anchor holding [[Emperor Paul Muad\'Dib|Paul]] back from prescient madness.',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: 305,
              width: 350,
              height: 135,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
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
          thickness: 2,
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
          publicNotes: 'Refusing tribal custom to slay his Naib, Paul raised [[Stilgar (Naib)|Stilgar]] as marshal — mournfully watching a friend harden into an acolyte.\n— Princess Irulan, Chronicles of the Desert'
        }
      },
      {
        id: 'spe-water-meta-fremen',
        type: 'dndEdge',
        source: 'sp-paul-water-life',
        target: 'proxy-spe-paul-stilgar',
        sourceHandle: 'bl',
        targetHandle: 'target',
        data: {
          label: 'Seals Lisan al-Gaib Reverence',
          metaVerb: 'amplifies',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          publicNotes:
            'Transmuting [[The Water of Life]] proved to [[Stilgar (Naib)|Stilgar]] that the promised Mahdi walked beside [[Sietch Tabr]].'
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
          waypoints: [{ id: 'wp-water-p', x: 1310, y: 405 }],
          publicNotes: 'Survival across three weeks of coma transmuting [[The Water of Life]] cracked open the locked male and female ancestral corridors of Muad’Dib’s skull.'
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
          thickness: 3,
          publicNotes: 'Across a thousand splintered futures, only narrow cliffs offered peace without setting [[The Jihad ("Peace of the Prophet")|the Jihad]] ablaze across inhabited space.'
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
          thickness: 2,
          publicNotes: 'Full prescience bestowed total horror: knowing the very religion freeing Arrakis would soak ninety planets in blood.\n— Princess Irulan, Analysis: The Arrakeen Crisis'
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
          labelPos: { x: -24, y: -26 },
          preset: 'Secret Plot',
          color: '#2dd4bf',
          lineStyle: 'dashed',
          direction: 'bidirectional',
          thickness: 2,
          publicNotes: 'Paul welcomed his dead swordmaster’s likeness back into palace halls — testing whether friendship could outlast Axolotl conditioning.'
        }
      },
      {
        id: 'e-portal-paul-eco',
        type: 'dndEdge',
        source: 'sp-paul-water-life',
        target: 'portal-paul-ecology',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Green Arrakis Dream',
          metaVerb: 'water-bonds',
          color: '#14b8a6',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes:
            'The desert ceremony links directly to [[Dr. Liet-Kynes]]’ three-century planetary cycle turning [[Spice Melange]] catchbasins green.'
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
    lensTag: 'Prescience',
    lensColor: 'violet',
    narratorSubtitle: 'Prescient Fragment · Unverified Future Branches',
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
              offsetX: -195,
              offsetY: 225,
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
        position: { x: 1075, y: 180 },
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
        position: { x: 1075, y: 460 },
        data: {
          label: 'Count Hasimir Fenring',
          entityType: 'NPC',
          shape: 'default',
          statusIcons: ['Crosshair', 'Eye'],
          povNotes:
            'A near-Kwisatz Haderach who recognizes Paul as a kindred soul and quietly refuses the Emperor’s kill order.',
          customPorts: [
            {
              id: 'cp-genetic-zero',
              side: 'left',
              offset: 0.45,
              label: 'Genetic Zero',
              shape: 'diamond',
              color: '#38bdf8',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      // LEVEL-3 INCEPTION BRIDGE -> sub-dune-blind-walk
      {
        id: 'sj-blind-walk-gate',
        type: 'entity',
        position: { x: 1075, y: 690 },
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
          thickness: 2.5,
          dmNotes: 'Once Fremen identity fused with messianic destiny, not even Paul’s own corpse could quench the [[Fedaykin Death Commandos]] war banners across the stars.'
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
          thickness: 2.5,
          dmNotes: 'Holding the Chain of Water of Death over all [[Spice Melange]] production gave Muad’Dib absolute checkmate over [[The Spacing Guild]] at Arrakeen.'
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
          thickness: 2,
          dmNotes: 'Whenever rival genetic singularities cross Paul’s horizon, clear gold rivers dissolve into dark fog inside the time-nexus.'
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
          thickness: 2,
          labelPorts: [
            {
              id: 'target',
              side: 'bottom',
              offset: 0.5,
              shape: 'diamond',
              color: '#a855f7',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'To seal the throne before Emperor [[Emperor Shaddam IV (Exiled)|Shaddam IV]], Paul had to defeat [[Feyd-Rautha Harkonnen]] single-handed — knowing one slip unmade everything.'
        }
      },
      {
        id: 'sje-blind-meta-throne',
        type: 'dndEdge',
        source: 'sj-blind-spot',
        target: 'proxy-sje-4',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Cannot Foresee Assassins',
          metaVerb: 'cloaks',
          color: '#a855f7',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'Every prescient blind spot around [[Count Hasimir Fenring]] meant even the duel for the throne carried an unseen knife beside it.'
        }
      },
      {
        id: 'sje-5',
        type: 'dndEdge',
        source: 'sj-blind-spot',
        target: 'sj-fenring',
        sourceHandle: 'r',
        targetHandle: 'cp-genetic-zero',
        data: {
          label: 'Refuses Emperor Order',
          preset: 'Prophecy / Vision',
          color: '#38bdf8',
          lineStyle: 'dotted',
          direction: 'forward',
          thickness: 2,
          dmNotes: 'Standing inside his own blind-spot, [[Count Hasimir Fenring]] saw a broken mirror of his own denied potential and silently sheathed his imperial dagger.'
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
          labelPos: { x: 55, y: -28 },
          preset: 'Prophecy / Vision',
          color: '#f59e0b',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2.5,
          dmNotes: 'Only through [[The Stone Burner]]’s loss of mortal sight did Muad’Dib finally locate the one honest exit leading onto [[The Blind Walk into the Erg]].'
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
    lensTag: 'DM Truth',
    lensColor: 'amber',
    narratorSubtitle: 'Bene Gesserit Breeding Ledger · Wallach IX',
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
            'Torn between 90 generations of Sisterhood obedience and fierce love for [[Duke Leto Atreides]].',
          customPorts: [
            {
              id: 'p-rebel-love',
              side: 'right',
              offset: 0.5,
              label: 'Defiant Love',
              shape: 'diamond',
              color: '#f43f5e',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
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
              offsetX: -35,
              offsetY: 155,
              width: 415,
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
          thickness: 2,
          dmNotes: 'Standing inside Wallach IX’s breeding hierarchy, [[Rev. Mother Gaius Helen Mohiam|Mohiam]] issued the strict chromosome edict to wed Atreides blood to [[Feyd-Rautha Harkonnen]].'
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
          thickness: 2,
          dmNotes: 'For the sake of [[Duke Leto Atreides]]’s unspoken grief, [[Lady Jessica]] altered embryonic sex by one prana-bindu breath and defied millennia of discipline.'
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
          thickness: 2.5,
          dmNotes: 'Extracted via spice agony’s unbroken blood memory: [[Baron Vladimir Harkonnen]] himself was the unnamed Wallach IX donor who sired [[Lady Jessica]].'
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
          thickness: 2,
          dmNotes: 'Remaining formally un-wed preserved political room around [[Duke Leto Atreides]] — while binding Jessica’s heart to his doom.'
        }
      },
      {
        id: 'sjese-5',
        type: 'dndEdge',
        source: 'sjes-core',
        target: 'sjes-paul',
        sourceHandle: 'p-rebel-love',
        targetHandle: 'l',
        data: {
          label: 'Bore the Unexpected Son',
          preset: 'Allied / Bound',
          color: '#10b981',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2.5,
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#f43f5e',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'By birthing [[Emperor Paul Muad\'Dib|Paul]] instead of the planned daughter, Jessica compressed Wallach IX’s timetable and loosed the Kwisatz Haderach untamed.'
        }
      },
      {
        id: 'sjese-leto-meta',
        type: 'dndEdge',
        source: 'sjes-leto',
        target: 'proxy-sjese-5',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Desire for a Ducal Son',
          metaVerb: 'severs',
          color: '#f43f5e',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'For [[Duke Leto Atreides]], [[Lady Jessica]] defied ninety generations of [[Rev. Mother Gaius Helen Mohiam|Sisterhood]] discipline and shattered the breeding schedule.'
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
          thickness: 2,
          dmNotes: 'Drinking the worm’s raw bile inside [[Sietch Tabr]] transmuted poison into nectar — proving a Sisterhood acolyte could master [[The Water of Life]].'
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
          thickness: 2.5,
          dmNotes: 'Each drop transmuted in her womb poured centuries of [[Lady Jessica]] and Reverend Mother Ramallo straight into unborn [[Alia Atreides (Imperial Regent)|Alia]]’s infant consciousness.'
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
    lensTag: 'Kill-Chain',
    lensColor: 'rose',
    narratorSubtitle: 'House Harkonnen Kanly Ledger · Giedi Prime',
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
          povNotes: 'Secret partner—supplied two legions of disguised Sardaukar in Harkonnen livery.',
          customPorts: [
            {
              id: 'p-sardaukar-bargain',
              side: 'right',
              offset: 0.5,
              label: 'Corrino Bargain',
              shape: 'diamond',
              color: '#8b5cf6',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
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
              offsetX: -545,
              offsetY: 145,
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
        sourceHandle: 'p-sardaukar-bargain',
        targetHandle: 'l',
        data: {
          label: 'Secret Sardaukar Loan',
          preset: 'Secret Plot',
          color: '#8b5cf6',
          lineStyle: 'dashed',
          direction: 'bidirectional',
          thickness: 2.5,
          dmNotes:
            'Dressing terror troops from [[Salusa Secundus]] in black-and-blue Harkonnen livery sealed Atreides’ doom while shielding the Golden Lion Throne.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -265,
              offsetY: -215,
              width: 360,
              height: 135,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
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
          thickness: 2,
          dmNotes: 'Twisted Mentat [[Piter de Vries]] drafted the night-raid logistics upon Arrakeen, promised Arrakis governorship he would never live to taste.'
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
          thickness: 3,
          dmNotes: 'Backed by disguised [[Imperial Sardaukar Legions|Sardaukar]] and broken Suk conditioning, Harkonnen assault ships dropped upon Atreides sleep before dawn.'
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
          metaVerb: 'kanly',
          color: '#f43f5e',
          lineStyle: 'dashed',
          direction: 'forward',
          thickness: 2.5,
          dmNotes: 'Every cannon and drop-troop hinged upon one broken man: [[Dr. Wellington Yueh]] cutting residence power to spare [[Baron Vladimir Harkonnen]]’s torture of Wanna.'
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
          thickness: 2,
          dmNotes: 'Keeping old Mentat [[Thufir Hawat]] chained to residual poison, the Baron wielded Atreides hatred as a weapon against Emperor [[Emperor Shaddam IV (Exiled)|Shaddam IV]].'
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
          labelPos: { x: 50, y: -14 },
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          direction: 'forward',
          thickness: 2,
          dmNotes: 'Phase One called for [[Glossu "Beast" Rabban]] to crush every Fremen settlement under unbearable taxes so hatred boiled sky-high.'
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
          thickness: 2,
          dmNotes: 'Phase Two planned to descend with golden-armored [[Feyd-Rautha Harkonnen]] as generous liberator, winning grateful Arrakis hearts forever.'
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
          thickness: 2,
          dmNotes: 'One brute brother drained the planet dry solely so his sleek nephew might wear the halo of deliverance.'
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
    lensTag: 'DM Truth',
    lensColor: 'amber',
    narratorSubtitle: 'Suk Conditioning Audit · Arrakeen Residence',
    nodes: [
      // Top Anchor — Wanna Marcus
      {
        id: 'sy-wanna',
        type: 'entity',
        position: { x: 615, y: 60 },
        data: {
          label: 'Wanna Marcus (Hostage Wife)',
          entityType: 'NPC',
          shape: 'oval',
          entityWidth: 270,
          bgColor: '#3b0764',
          statusIcons: ['Heart', 'Lock'],
          dmNotes:
            'Bene Gesserit wife tortured by [[Baron Vladimir Harkonnen]]—the sole lever able to crack Suk Imperial Conditioning.\n— Irulan’s Sealed Dossier',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -495,
              offsetY: -10,
              width: 410,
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
        position: { x: -10, y: 260 },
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
          povNotes: 'I know Wanna is already dead—I trade House Atreides for one clean shot at killing the Baron.',
          customPorts: [
            {
              id: 'p-sabotage-key',
              side: 'left',
              offset: 0.5,
              label: 'Sabotage Key',
              shape: 'diamond',
              color: '#f43f5e',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      // Left Group Members
      {
        id: 'sy-shields',
        type: 'entity',
        position: { x: 60, y: 365 },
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
        position: { x: 60, y: 590 },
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
          labelPos: { x: 38, y: -14 },
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2.5,
          dmNotes:
            '[[Baron Vladimir Harkonnen]] proved even Suk diamond-school conditioning breaks when love is tortured over open flame.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 310,
              offsetY: -175,
              width: 415,
              height: 135,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sye-2',
        type: 'dndEdge',
        source: 'sy-core',
        target: 'sy-shields',
        sourceHandle: 'p-sabotage-key',
        targetHandle: 'r',
        data: {
          label: 'Lowers Defenses',
          preset: 'Betrayal / Trap',
          color: '#f43f5e',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2,
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#f43f5e',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Moving quietly through the residence generator vaults, [[Dr. Wellington Yueh]] silenced Arrakeen’s defensive shields minutes before Harkonnen ordnance fell.'
        }
      },
      {
        id: 'sye-wanna-meta-shields',
        type: 'dndEdge',
        source: 'sy-wanna',
        target: 'proxy-sye-2',
        sourceHandle: 'bl',
        targetHandle: 'target',
        data: {
          label: 'Hostage Torture Forces Sabotage',
          labelPos: { x: 10, y: 24 },
          metaVerb: 'weaponizes',
          color: '#dc2626',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'It was never gold that lowered Arrakeen’s generators — only terror for [[Wanna Marcus (Hostage Wife)|Wanna]]’s fate.'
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
          thickness: 2,
          dmNotes: 'Without defensive shields overhead, paralyzed [[Duke Leto Atreides]] fell straight into Harkonnen chains — exactly as Yueh required for his vengeance.'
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
          thickness: 2.5,
          dmNotes: 'Replacing a fractured molar with a lethal poison-gas capsule, [[Dr. Wellington Yueh]] armed his dying Duke with one last breath of defiance.'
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
          waypoints: [{ id: 'wp-sye-5', x: 565, y: 545 }],
          dmNotes: 'Biting hard upon the implanted tooth opposite his captors, [[Duke Leto Atreides]] killed [[Piter de Vries]] while [[Baron Vladimir Harkonnen]] scrambled out of reach.'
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
          ],
          dmNotes: 'Even inside betrayal, [[Dr. Wellington Yueh]] left stocked desert survival packs and the [[Ducal Signet Ring]] aboard the decoy ornithopter so [[Emperor Paul Muad\'Dib|Paul]] might live.'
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
    lensTag: 'Character POV',
    lensColor: 'sky',
    narratorSubtitle: 'Fremen Oral Chronicle · Sietch Tabr Council',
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
              offsetX: -45,
              offsetY: 185,
              width: 415,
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
          thickness: 2,
          publicNotes: 'Witnessing Paul and Jessica’s combat mastery at Tuono Basin, [[Stilgar (Naib)|Stilgar]] granted refuge and the secret tribe-name Usul under Fremen law.'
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
          thickness: 2,
          publicNotes: 'Kin to Sayyadina [[Chani (Sayyadina)|Chani]] across deep desert bloodlines, Stilgar guarded her path from [[Sietch Tabr]] into the imperial court.'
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
          thickness: 2,
          publicNotes: 'By tribal combat law, Paul inherited Jamis’s household responsibility and measured moisture-rings alongside [[Harah & Water Rings]].'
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
          thickness: 2,
          publicNotes: 'Every stillsuit breath and salvaged moisture-ring fed [[Hidden Windtraps & Catchbasins|secret underground reservoirs]] locked against drought.\n— Princess Irulan, Chronicles of the Desert'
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
          waypoints: [
            { id: 'wp-kynes-wt-1', x: 890, y: 310 },
            { id: 'wp-kynes-wt-2', x: 890, y: 710 }
          ],
          publicNotes: '[[Dr. Liet-Kynes]]’s ecological ledger taught tribes to trap planetary humidity silently for three hundred years until dunes bloomed green.'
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
          thickness: 2,
          publicNotes: 'With rhythmic sand-thumper beats and curved Maker hooks, Fremen youths turned colossal [[Shai-Hulud (Great Makers)|Shai-Hulud]] into living desert mounts.'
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
          labelPos: { x: 26, y: 0 },
          publicNotes: 'Sealed water-pockets bursting through desert fungi ignite the lethal melange spice blows harvesting imperial wealth.'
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
          ],
          publicNotes: 'Raised beside windtraps and harsh dunes, [[Chani (Sayyadina)|Chani]] learned Arrakis’s living balance directly from her father [[Dr. Liet-Kynes]].'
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
    lensTag: 'Faction Truth',
    lensColor: 'indigo',
    narratorSubtitle: 'Imperial Court Record · Kaitain & Arrakeen',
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
          entityWidth: 265,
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
              offsetX: 395,
              offsetY: -105,
              width: 405,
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
        position: { x: 350, y: 235 },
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
        position: { x: 15, y: 565 },
        data: {
          label: 'Imperial Sardaukar Legions',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-sardaukar',
          shape: 'box',
          bgColor: '#1e1b4b',
          povNotes: 'Forged on hellworld [[Salusa Secundus]]—invincible until they meet Fremen Fedaykin.',
          customPorts: [
            {
              id: 'p-imperial-decree',
              side: 'right',
              offset: 0.5,
              label: 'Sardaukar Levy',
              shape: 'diamond',
              color: '#d97706',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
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
        position: { x: 1245, y: 565 },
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
        position: { x: 635, y: 375 },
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
              offsetX: -85,
              offsetY: 335,
              width: 415,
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
          thickness: 2,
          publicNotes: 'Eldest of five royal daughters, [[Princess Irulan Corrino]] carried House Corrino’s formal dynastic legitimacy to the Arrakeen peace parley.'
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
          thickness: 2,
          publicNotes: 'Deadliest assassin and childhood confidant to Emperor [[Emperor Shaddam IV (Exiled)|Shaddam IV]], Count Fenring executed dirty imperial errands in silence.'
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
            { id: 'wp-ssh-s1', x: 120, y: 155 },
            { id: 'wp-ssh-s2', x: 120, y: 445 }
          ],
          labelPorts: [
            {
              id: 'target',
              side: 'right',
              offset: 0.5,
              shape: 'diamond',
              color: '#8b5cf6',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          publicNotes: 'Forged in brutal crucible trials on [[Salusa Secundus]], [[Imperial Sardaukar Legions|the Sardaukar]] enforced Padishah supremacy across ten thousand worlds.'
        }
      },
      {
        id: 'sshe-9-meta',
        type: 'dndEdge',
        source: 'ssh-secret-pact',
        target: 'proxy-sshe-3',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Lent Legions in Secret',
          metaVerb: 'cloaks',
          color: '#8b5cf6',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          isHidden: true,
          waypoints: [{ id: 'wp-sshe-9', x: 215, y: 405 }],
          dmNotes:
            'If the Landsraad discovered [[Emperor Shaddam IV (Exiled)|Shaddam]] slipped two [[Imperial Sardaukar Legions|Sardaukar]] legions into Harkonnen battle-dress, every House would rise.'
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
            { id: 'wp-ssh-g1', x: 1355, y: 155 },
            { id: 'wp-ssh-g2', x: 1355, y: 445 }
          ],
          publicNotes: 'Monopolized foldspace charters bound Corrino decrees to [[The Spacing Guild]]’s Heighliner schedules across inhabited space.'
        }
      },
      {
        id: 'sshe-5',
        type: 'dndEdge',
        source: 'ssh-sardaukar',
        target: 'ssh-choam',
        sourceHandle: 'p-imperial-decree',
        targetHandle: 'l',
        data: {
          label: 'Enforces Imperial Decree',
          preset: 'Commands / Rules',
          color: '#d97706',
          lineStyle: 'solid',
          pathStyle: 'straight',
          direction: 'forward',
          thickness: 2,
          publicNotes:
            'Behind every [[CHOAM Directorate|CHOAM]] dividend and Great House fief stood the tacit shadow of [[Salusa Secundus]] troops.\n— Princess Irulan, In My Father’s House',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -320,
              offsetY: 115,
              width: 380,
              height: 135,
              tetherParentAnchor: { side: 'bottom', offset: 0.4 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          }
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
          thickness: 2.5,
          publicNotes: 'Every gram of off-world spice revenue flowed through balanced [[CHOAM Directorate|CHOAM]] and [[The Spacing Guild]] banking ledgers — until Arrakis revolted.'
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
          isHidden: true,
          dmNotes: 'Terrified of [[Duke Leto Atreides]]’s rising Landsraad prestige, Shaddam quietly forged an unrecorded alliance with [[Baron Vladimir Harkonnen]].'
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
          isHidden: true,
          waypoints: [{ id: 'wp-sshe-8', x: 445, y: 510 }],
          dmNotes: 'Stripped of Corrino eagles and dressed in Harkonnen battle-gear, two Sardaukar legions crossed imperial law on the night Arrakeen fell.'
        }
      }
    ]
  },
  ...DUNE_MESSIAH_SUB_MAPS,
  ...DUNE_MULTI_POV_SUB_MAPS
}
