import { SubMapDocument } from '../types'
import {
  ALIA_TOKEN_ART,
  ARRAKEEN_BANNER_ART,
  BARON_TOKEN_ART,
  BLIND_WALK_BANNER_ART,
  CALADAN_ATREIDES_BANNER_ART,
  CHANI_TOKEN_ART,
  EDRIC_TOKEN_ART,
  EMPEROR_TOKEN_ART,
  FREMEN_DESERT_BANNER_ART,
  GOLDEN_LION_BANNER_ART,
  HAYT_TOKEN_ART,
  IRULAN_TOKEN_ART,
  JESSICA_TOKEN_ART,
  PAUL_TOKEN_ART,
  SCYTALE_TOKEN_ART,
  STONE_BURNER_BANNER_ART,
  TLEILAX_GUILD_BANNER_ART,
  WALLACH_CABAL_BANNER_ART
} from './duneArt'

/**
 * 10 New Nested Sub-Maps expanding Dune into Dune Messiah & Dune: Part Three (Dec 2026):
 *   - 1 Level-3 Inception Map:
 *       1c. sub-dune-blind-walk (Parchment & Ink · DM-Only) — inside sub-dune-jihad-vision
 *   - 5 Character POV Sub-Maps:
 *       7.  sub-dune-irulan (Detective Corkboard · DM-Only)
 *       8.  sub-dune-chani (Parchment & Ink · Player-Visible)
 *       9.  sub-dune-hayt (Modern Studio · DM-Only)
 *       10. sub-dune-alia (Dark Arcane · DM-Only)
 *       11. sub-dune-scytale (Detective Corkboard · DM-Only)
 *   - 4 Group Nested Maps:
 *       G1. sub-dune-grp-atreides (Parchment & Ink · Player-Visible)
 *       G2. sub-dune-grp-arrakeen (Parchment & Ink · Player-Visible)
 *       G3. sub-dune-grp-conspiracy (Detective Corkboard · DM-Only)
 *       G4. sub-dune-grp-tleilax-guild (Modern Studio · DM-Only)
 *
 * Authored in the Three-Register Imperial Codex voice:
 *   - publicNotes = Princess Irulan's published histories & epigraphs
 *   - partyNotes  = Fremen / Jihad-veteran oral counter-testimony
 *   - dmNotes     = Irulan's Sealed Confessions & Bene Gesserit cipher dossiers
 */
export const DUNE_MESSIAH_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // LEVEL 3 INCEPTION: THE BLIND WALK & BIRTH OF THE TWINS (PARCHMENT · DM-ONLY)
  // ==========================================================================
  'sub-dune-blind-walk': {
    id: 'sub-dune-blind-walk',
    title: 'The Blind Walk & Birth of the Twins (Level 3)',
    canvasTheme: 'parchment',
    playerVisible: false,
    lensTag: 'DM Truth',
    lensColor: 'amber',
    narratorSubtitle: 'Final Sietch Witness · Birth of the Twins',
    nodes: [
      {
        id: 'sbw-grp-chamber',
        type: 'groupRegion',
        position: { x: 40, y: 80 },
        data: {
          label: 'Sietch Tabr Birth Chamber & The Open Erg',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1460,
          groupHeight: 740,
          hasBackground: true,
          groupColor: 'gold',
          groupOpacity: 0.14,
          groupBorderStyle: 'double',
          groupShape: 'arch',
          groupIcon: 'Crown',
          groupHeaderAlign: 'center',
          portrait: FREMEN_DESERT_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'End of the Golden Lion Reign · Twelve Years After Arrakeen',
          publicNotes:
            'We record only that Emperor Muad’Dib met his fate in the deep desert according to ancient Fremen law. Of the hour inside the rock-vaulted birthing room, few dared speak aloud.\n— Princess Irulan, The Humanity of Muad’Dib'
        }
      },
      {
        id: 'sbw-paul',
        type: 'entity',
        position: { x: 110, y: 290 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          statusIcons: ['Eye', 'Crown'],
          povNotes:
            'My eyes are charred sockets from [[The Stone Burner]], yet through the unblinking gaze of my newborn son [[Leto II & Ghanima]], I still see the exact arc of the crysknife.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -10,
              offsetY: -365,
              width: 340,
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
        id: 'sbw-chani',
        type: 'entity',
        position: { x: 520, y: 270 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          statusIcons: ['Heart', 'Skull'],
          povNotes:
            'She gave our line two sovereign heirs at the cost of her breath, refusing both the Qizarate altar and a Tleilaxu shadow-copy.'
        }
      },
      {
        id: 'sbw-twins',
        type: 'entity',
        position: { x: 960, y: 270 },
        data: {
          label: 'Leto II & Ghanima',
          entityType: 'NPC',
          linkedEntityId: 'dune-twins',
          shape: 'default',
          bgColor: '#fef3c7',
          statusIcons: ['Crown', 'Eye', 'Sparkles'],
          isHidden: true,
          povNotes:
            'Pre-born twins carrying the terrible clarity of spice-awakened blood. Through [[Leto II & Ghanima|Leto II]]’s eyes, the blind Emperor throws true.',
          customPorts: [
            {
              id: 'cp-sbw-twin-sight',
              side: 'bottom',
              offset: 0.5,
              label: 'Shared Sight',
              shape: 'diamond',
              color: '#0ea5e9',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sbw-scytale-lichna',
        type: 'entity',
        position: { x: 520, y: 580 },
        data: {
          label: 'Scytale (Tleilaxu Face Dancer)',
          entityType: 'NPC',
          linkedEntityId: 'dune-scytale',
          shape: 'sticky',
          portrait: SCYTALE_TOKEN_ART,
          portraitMode: 'token',
          statusIcons: ['Skull', 'VenetianMask'],
          isHidden: true,
          povNotes:
            'Disguised as [[Lichna (Otheym\'s Daughter)|Lichna]], offering a ghola resurrection of [[Chani (Sayyadina)|Chani]] in exchange for Atreides surrender — slain by a crysknife hurled by blind hands.'
        }
      },
      {
        id: 'sbw-hayt-awaken',
        type: 'entity',
        position: { x: 110, y: 580 },
        data: {
          label: 'Hayt (Duncan Idaho Ghola)',
          entityType: 'NPC',
          linkedEntityId: 'dune-hayt',
          shape: 'default',
          portrait: HAYT_TOKEN_ART,
          portraitMode: 'token',
          statusIcons: ['Sword', 'Sparkles'],
          povNotes:
            'Grief for his fallen Duke shattered Tleilaxu conditioning; Duncan Idaho stood witness at the end, silver eyes unblinking.'
        }
      },
      {
        id: 'sbw-walk',
        type: 'entity',
        position: { x: 960, y: 560 },
        data: {
          label: 'The Blind Walk into the Erg',
          entityType: 'Event',
          linkedEntityId: 'dune-blind-walk',
          shape: 'default',
          entityWidth: 260,
          entityHeight: 185,
          portrait: BLIND_WALK_BANNER_ART,
          portraitMode: 'card',
          statusIcons: ['Footprints', 'Eye'],
          isHidden: true,
          povNotes:
            'Better the honest emptiness of Shai-Hulud’s sand than becoming an immortal idol upon the Golden Lion Throne.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 350,
              offsetY: -25,
              width: 405,
              height: 170,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed',
              customPorts: [
                {
                  id: 'cp-sbw-vow-port',
                  side: 'top',
                  offset: 0.5,
                  label: 'Oath of Care',
                  shape: 'diamond',
                  color: '#f59e0b',
                  visibility: 'dm',
                  showLabel: true
                }
              ]
            }
          }
        }
      },
      {
        id: 'sbw-irulan-repent',
        type: 'entity',
        position: { x: 1625, y: 265 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          statusIcons: ['Book', 'Heart'],
          povNotes:
            'My conspiracy lay broken on the stone floor. I swore before [[Alia Atreides (Imperial Regent)|Alia]] and [[Stilgar (Naib)|Stilgar]] to renounce the Sisterhood and shelter his children with my life.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sbw-twins-birth',
        type: 'dndEdge',
        source: 'sbw-chani',
        target: 'sbw-twins',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Died Giving Birth to',
          color: '#e11d48',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'In the hour she birthed the royal twins, Chani of the Fremen slipped into the sands of memory.'
        }
      },
      {
        id: 'e-sbw-twin-sight',
        type: 'dndEdge',
        source: 'sbw-twins',
        target: 'sbw-scytale-lichna',
        sourceHandle: 'cp-sbw-twin-sight',
        targetHandle: 'tr',
        data: {
          label: 'Lent Eyes to Throw Crysknife',
          color: '#0ea5e9',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Blind Muad’Dib aligned his strike solely through the infant gaze of [[Leto II & Ghanima|Leto II]], piercing [[Scytale (Tleilaxu Face Dancer)|Scytale]] before the dagger touched Chani’s children.',
          waypoints: [{ id: 'wp-sbw-sight', x: 880, y: 505 }]
        }
      },
      {
        id: 'e-sbw-scytale-bargain',
        type: 'dndEdge',
        source: 'sbw-scytale-lichna',
        target: 'sbw-paul',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Offered False Chani Ghola',
          color: '#a855f7',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sbw-scy', x: 525, y: 465 }],
          dmNotes: 'Paul rejected the Tleilaxu mockery of love; freedom meant letting [[Chani (Sayyadina)|Chani]] remain uncorrupted in death.'
        }
      },
      {
        id: 'e-sbw-hayt-witness',
        type: 'dndEdge',
        source: 'sbw-hayt-awaken',
        target: 'sbw-paul',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Stood Witness Reborn as Duncan',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'When [[Emperor Paul Muad\'Dib]] spoke his final farewell, it was the true Duncan Idaho who answered.'
        }
      },
      {
        id: 'e-sbw-walk-depart',
        type: 'dndEdge',
        source: 'sbw-paul',
        target: 'sbw-walk',
        sourceHandle: 'r',
        targetHandle: 'tl',
        data: {
          label: 'Refused Godhood; Walked Blind',
          color: '#d97706',
          lineStyle: 'solid',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'By embracing the blind Fremen exile, Muad’Dib broke the prescient trap closing around his family.',
          waypoints: [
            { id: 'wp-sbw-walk-1', x: 465, y: 410 },
            { id: 'wp-sbw-walk-2', x: 840, y: 445 }
          ]
        }
      },
      {
        id: 'e-sbw-irulan-oath',
        type: 'dndEdge',
        source: 'sbw-walk',
        target: 'sbw-irulan-repent',
        sourceHandle: 'cp-sbw-vow-port',
        targetHandle: 'bl',
        data: {
          label: 'Entrusted Royal Twins to Care',
          color: '#f59e0b',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'bidirectional',
          sourceLoreSection: 'dm',
          dmNotes: 'Wired from the DM Sealed Folio port to [[Princess Irulan Corrino]], marking her transformation from conspirator to guardian chronicler.'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 7: PRINCESS IRULAN CORRINO (DETECTIVE CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-irulan': {
    id: 'sub-dune-irulan',
    title: 'II. Secret Conspirator & Contraceptive Plot',
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'DM Truth',
    lensColor: 'amber',
    narratorSubtitle: 'Locked Private Diary · Eyes-Only Conspiracy Notes',
    nodes: [
      {
        id: 'sir-core',
        type: 'entity',
        position: { x: 640, y: 360 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.1,
          statusIcons: ['Crown', 'Book', 'EyeOff'],
          povNotes:
            'By day I compose the official histories that canonize [[Emperor Paul Muad\'Dib]]. By night I slip contraband herbs into his concubine’s bowl and meet conspirators in the dark.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 435,
              offsetY: -35,
              width: 340,
              height: 155,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-sealed-vial',
              side: 'left',
              offset: 0.68,
              label: 'Sealed Vial',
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
        id: 'sir-shaddam',
        type: 'entity',
        position: { x: 180, y: 120 },
        data: {
          label: 'Emperor Shaddam IV (Exiled)',
          entityType: 'NPC',
          linkedEntityId: 'dune-shaddam',
          shape: 'default',
          portrait: EMPEROR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Father’s pride shattered on the plain of Arrakeen; my marriage was the parchment sealing his surrender.'
        }
      },
      {
        id: 'sir-mohiam',
        type: 'entity',
        position: { x: 640, y: 90 },
        data: {
          label: 'Rev. Mother Gaius Helen Mohiam',
          entityType: 'NPC',
          linkedEntityId: 'dune-mohiam',
          shape: 'default',
          bgColor: '#f3e8ff',
          povNotes: 'My Bene Gesserit Proctor demands an Atreides heir under Sisterhood control — or Paul’s ruin.'
        }
      },
      {
        id: 'sir-chronicles',
        type: 'entity',
        position: { x: 1120, y: 120 },
        data: {
          label: "Manual of Muad'Dib (Chronicles)",
          entityType: 'Item',
          shape: 'sticky',
          bgColor: '#fef9c3',
          statusIcons: ['Book', 'Sparkles'],
          publicNotes:
            'Every chapter preface carved into Imperial memory bears my seal — shaping how centuries will remember a prophet before he ever died.\n— Princess Irulan, Private Reflections on Muad’Dib'
        }
      },
      {
        id: 'sir-poison',
        type: 'entity',
        position: { x: 185, y: 650 },
        data: {
          label: "DM Secret: Irulan's Contraceptive Treason",
          entityType: 'Event',
          linkedEntityId: 'dune-secret-irulan-poison',
          shape: 'sticky',
          bgColor: '#ffe4e6',
          isHidden: true,
          statusIcons: ['VenetianMask', 'Skull'],
          dmNotes:
            'Confession: For years I secretly administered Bene Gesserit abortifacients to [[Chani (Sayyadina)|Chani]], desperate to deny House Atreides a Fremen-born heir — until the desert fertility diet broke my poison.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 165,
              width: 465,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.45 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sir-chani',
        type: 'entity',
        position: { x: 640, y: 640 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'We were locked in a silent war beneath one roof — yet when I saw her fierce refusal to become an idol’s ornament, part of me respected her.'
        }
      },
      {
        id: 'sir-twins',
        type: 'entity',
        position: { x: 1120, y: 630 },
        data: {
          label: 'Leto II & Ghanima',
          entityType: 'NPC',
          linkedEntityId: 'dune-twins',
          shape: 'default',
          bgColor: '#fef3c7',
          isHidden: true,
          povNotes: 'In the hour [[Emperor Paul Muad\'Dib|Paul]] walked blind into the desert, I renounced Wallach IX and became guardian of his twins.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sir-shaddam',
        type: 'dndEdge',
        source: 'sir-shaddam',
        target: 'sir-core',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Dynastic Daughter', color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Torn between [[Emperor Shaddam IV (Exiled)|her father]]’s fallen pride and Atreides survival, [[Princess Irulan Corrino|Irulan]] traded her hand in loveless marriage.' }
      },
      {
        id: 'e-sir-mohiam',
        type: 'dndEdge',
        source: 'sir-mohiam',
        target: 'sir-core',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Ordered Royal Treason',
          color: '#7c3aed',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          labelPorts: [
            {
              id: 'lp-sir-cipher',
              side: 'right',
              offset: 0.5,
              label: 'Cipher Order',
              shape: 'diamond',
              color: '#dc2626',
              visibility: 'dm',
              showLabel: true
            }
          ],
          dmNotes: 'Inside Wallach IX corridors, [[Rev. Mother Gaius Helen Mohiam|Mohiam]] commanded [[Princess Irulan Corrino|Irulan]] to ensure [[Chani (Sayyadina)|Chani]] bore no heir while seeking a Corrino-Atreides line.'
        }
      },
      {
        id: 'e-sir-auth',
        type: 'dndEdge',
        source: 'sir-core',
        target: 'sir-chronicles',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: { label: 'Authored Imperial Canon', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Shut out of Paul’s council chamber and bed, [[Princess Irulan Corrino|Irulan]] poured solitary nights into carving Muad’Dib’s sacred chronicles for posterity.' }
      },
      {
        id: 'e-sir-poison-link',
        type: 'dndEdge',
        source: 'sir-core',
        target: 'sir-poison',
        sourceHandle: 'p-sealed-vial',
        targetHandle: 'tr',
        data: { label: 'Confessed Secretly', color: '#dc2626', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Confessed only in sealed parchment: [[Princess Irulan Corrino|Irulan]] crossed from historian to desperate poisoner to preserve Corrino relevance.' }
      },
      {
        id: 'e-sir-dosed',
        type: 'dndEdge',
        source: 'sir-poison',
        target: 'sir-chani',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Laced Diet Silently', color: '#e11d48', lineStyle: 'dotted', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Month after month [[Princess Irulan Corrino|Irulan]] laced [[Chani (Sayyadina)|Chani]]’s imperial food with contraband Bene Gesserit anti-fertility infusions.' }
      },
      {
        id: 'e-sir-twins-vow',
        type: 'dndEdge',
        source: 'sir-core',
        target: 'sir-twins',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Renounced Plot to Protect', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Watching Chani die and blind [[Emperor Paul Muad\'Dib|Paul]] turn away, [[Princess Irulan Corrino|Irulan]] broke cleanly with Wallach IX to become guardian of [[Leto II & Ghanima]].' }
      },
      {
        id: 'e-sir-chani-heirs',
        type: 'dndEdge',
        source: 'sir-chani',
        target: 'sir-twins',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Bore Sovereign Twins',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          labelPorts: [
            {
              id: 'target',
              side: 'bottom',
              offset: 0.5,
              shape: 'diamond',
              color: '#dc2626',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Turning to rich desert spice diets after uncovering treason, [[Chani (Sayyadina)|Chani]] finally conceived the pre-aware royal twins [[Leto II & Ghanima]].'
        }
      },
      {
        id: 'e-sir-meta-sever',
        type: 'dndEdge',
        source: 'sir-poison',
        target: 'proxy-e-sir-chani-heirs',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Contraceptive Plot Delayed Royal Heirs',
          metaVerb: 'severs',
          color: '#dc2626',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sir-sever', x: 640, y: 805 }],
          dmNotes: 'Had [[Chani (Sayyadina)|Chani]] not escaped imperial cuisine for Fremen fare, Irulan’s herbs would have severed House Atreides from all future heirs.'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 8: CHANI — SAYYADINA & RESISTANCE (PARCHMENT · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-chani': {
    id: 'sub-dune-chani',
    title: 'Chani: Desert Conscience & Sayyadina',
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Character POV',
    lensColor: 'sky',
    narratorSubtitle: 'Sayyadina’s Song · Desert Household Record',
    nodes: [
      {
        id: 'sch-core',
        type: 'entity',
        position: { x: 640, y: 340 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.12,
          statusIcons: ['Heart', 'Shield'],
          publicNotes:
            'Tell me of your homeworld, Usul — even when the throne of a billion stars hung between us, she remained Fremen to her marrow.\n— Princess Irulan, Private Reflections on Muad’Dib',
          partyNotes:
            'Among the outer sieitches and veteran cells, Chani never bowed to the Qizarate priests; she resisted turning Arrakis into an imperial temple.',
          rumorsNotes:
            'Arrakeen spice-sellers murmur that Chani refuses every palace banquet and drinks only Sietch water drawn from the deep wells.',
          loreCallouts: {
            party: {
              visible: true,
              offsetX: -465,
              offsetY: -35,
              width: 345,
              height: 150,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dotted'
            },
            rumors: {
              visible: true,
              offsetX: -60,
              offsetY: -220,
              width: 340,
              height: 125,
              attribution: 'Arrakeen Spice Market',
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sch-paul',
        type: 'entity',
        position: { x: 180, y: 140 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'My Beloved, my Usul — trapped inside a golden cage of visions I cannot break.'
        }
      },
      {
        id: 'sch-kynes',
        type: 'entity',
        position: { x: 1120, y: 140 },
        data: {
          label: 'Dr. Liet-Kynes',
          entityType: 'NPC',
          linkedEntityId: 'dune-kynes',
          shape: 'default',
          statusIcons: ['TreePine', 'Skull'],
          povNotes: 'Father’s green dream of a living desert — now twisted by Imperial bureaucracy into water-parks for foreigners.'
        }
      },
      {
        id: 'sch-resistance',
        type: 'entity',
        position: { x: 1120, y: 420 },
        data: {
          label: 'Fremen Ecological Resistance',
          entityType: 'Organization',
          shape: 'pill',
          bgColor: '#fef3c7',
          statusIcons: ['Compass', 'Flag'],
          partyNotes:
            'Veteran cells aligned with [[Chani (Sayyadina)|Chani]] oppose [[Korba & The Qizarate]] and fight to preserve Sietch austerity rather than worshiping an Emperor.',
          loreCallouts: {
            party: {
              visible: true,
              offsetX: -45,
              offsetY: 165,
              width: 415,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dotted'
            }
          }
        }
      },
      {
        id: 'sch-sietch',
        type: 'entity',
        position: { x: 200, y: 580 },
        data: {
          label: 'Sietch Tabr',
          entityType: 'Location',
          linkedEntityId: 'dune-sietch-tabr',
          shape: 'default',
          povNotes: 'The deep rock sanctuary where spice, stillsuit discipline, and blood-kin remain honest.'
        }
      },
      {
        id: 'sch-twins',
        type: 'entity',
        position: { x: 640, y: 620 },
        data: {
          label: 'Leto II & Ghanima',
          entityType: 'NPC',
          linkedEntityId: 'dune-twins',
          shape: 'default',
          bgColor: '#fef3c7',
          isHidden: true,
          dmNotes: 'Hidden in Player View: Chani dies in childbirth bringing the twin heirs into the world.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sch-paul',
        type: 'dndEdge',
        source: 'sch-core',
        target: 'sch-paul',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Unbroken Love vs. Imperial Myth',
          color: '#f59e0b',
          lineStyle: 'solid',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Though [[Princess Irulan Corrino]] held the state title, [[Chani (Sayyadina)|Chani]] held every waking devotion of Muad’Dib.'
        }
      },
      {
        id: 'e-sch-kynes',
        type: 'dndEdge',
        source: 'sch-kynes',
        target: 'sch-core',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Inherited Desert Dream', color: '#10b981', lineStyle: 'solid', thickness: 2, direction: 'forward', publicNotes: 'From her father [[Dr. Liet-Kynes]], Sayyadina Chani inherited fierce devotion to keeping Arrakis alive rather than worshipped.\n— Princess Irulan, Chronicles of the Desert' }
      },
      {
        id: 'e-sch-resist',
        type: 'dndEdge',
        source: 'sch-core',
        target: 'sch-resistance',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Spoke Truth Against Priesthood', labelPos: { x: 0, y: -54 }, color: '#d97706', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Chani stood openly with [[Fremen Ecological Resistance|desert traditionalists]] protesting temples that traded living Fremen law for bureaucratic incense.' }
      },
      {
        id: 'e-sch-sietch',
        type: 'dndEdge',
        source: 'sch-core',
        target: 'sch-sietch',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Sayyadina of', color: '#10b981', lineStyle: 'solid', thickness: 2, direction: 'forward', publicNotes: 'Before golden palaces claimed Muad’Dib, [[Chani (Sayyadina)|Chani]] served [[Sietch Tabr]] as Sayyadina — keeper of spice rites and desert birth.' }
      },
      {
        id: 'e-sch-twins',
        type: 'dndEdge',
        source: 'sch-core',
        target: 'sch-twins',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Gave Life for Heirs', color: '#e11d48', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Sacrificing her own exhausted body in the sietch birthing chamber, Chani left living heirs to carry forward [[Emperor Paul Muad\'Dib|Muad’Dib]]’s blood.\n— Princess Irulan, Songs of Muad’Dib', dmNotes: 'Giving birth to [[Leto II & Ghanima]] broke Chani forever — freeing Paul to execute Scytale and refuse Tleilaxu resurrection traps.' }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 9: HAYT / DUNCAN IDAHO GHOLA (MODERN STUDIO · DM-ONLY)
  // ==========================================================================
  'sub-dune-hayt': {
    id: 'sub-dune-hayt',
    title: "II. Tleilaxu Conditioning — Bijaz's Trigger",
    canvasTheme: 'modern',
    playerVisible: false,
    lensTag: 'DM Truth',
    lensColor: 'amber',
    narratorSubtitle: 'Tleilaxu Conditioning File · Bijaz Cipher',
    nodes: [
      {
        id: 'shy-core',
        type: 'entity',
        position: { x: 640, y: 340 },
        data: {
          label: 'Hayt (Duncan Idaho Ghola)',
          entityType: 'NPC',
          linkedEntityId: 'dune-hayt',
          shape: 'default',
          portrait: HAYT_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.1,
          statusIcons: ['Sword', 'Eye', 'Book'],
          publicNotes:
            'Presented to the Golden Lion Throne as a masterwork of Tleilaxu flesh-craft, wearing silver eyes and Mentat-Zensufi discipline.\n— Princess Irulan, Analysis: The Arrakeen Crisis',
          dmNotes:
            'Engineered to split [[Emperor Paul Muad\'Dib]]’s mind between ancient loyalty and lethal suspicion — with a subconscious kill-command primed for the hour of grief.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: 225,
              width: 405,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-voice-trigger',
              side: 'right',
              offset: 0.28,
              label: 'Voice Trigger',
              shape: 'diamond',
              color: '#ef4444',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'shy-duncan-past',
        type: 'entity',
        position: { x: 180, y: 120 },
        data: {
          label: 'Duncan Idaho (Book I)',
          entityType: 'NPC',
          linkedEntityId: 'dune-duncan',
          shape: 'default',
          statusIcons: ['Sword', 'Skull'],
          povNotes: 'Fell defending the testing-station door against nineteen Sardaukar; flesh recovered by Tleilaxu scouts.'
        }
      },
      {
        id: 'shy-tleilaxu',
        type: 'entity',
        position: { x: 640, y: 65 },
        data: {
          label: 'Bene Tleilax Masters',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-tleilaxu',
          shape: 'default',
          povNotes: 'Raised this ghola inside Axolotl Tanks, adding Mentat logic and Zensufi philosophy as bait for Paul.'
        }
      },
      {
        id: 'shy-bijaz',
        type: 'entity',
        position: { x: 1120, y: 120 },
        data: {
          label: 'Bijaz (Tleilaxu Dwarf)',
          entityType: 'NPC',
          linkedEntityId: 'dune-bijaz',
          shape: 'sticky',
          bgColor: '#f3e8ff',
          isHidden: true,
          dmNotes: 'Carries the exact humming phonetic trigger intended to compel Hayt to strike at Muad’Dib when Chani’s death arrives.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 25,
              offsetY: -185,
              width: 335,
              height: 135,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'shy-paul',
        type: 'entity',
        position: { x: 200, y: 580 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Paul accepted the poison-wrapped gift with open eyes, waiting to see if his old friend’s soul could survive.'
        }
      },
      {
        id: 'shy-alia',
        type: 'entity',
        position: { x: 1120, y: 580 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Drawn to Hayt’s Mentat stillness amid the screaming ancestral voices inside her skull.'
        }
      },
      {
        id: 'portal-hayt-scytale',
        type: 'portal',
        position: { x: 625, y: -185 },
        data: {
          label: "Scytale's Face Masks",
          entityType: 'NPC',
          portalTargetSubMapId: 'sub-dune-scytale',
          isHidden: true,
          dmNotes:
            'Cross-map portal jumping to [[Scytale (Tleilaxu Face Dancer)]], handler of the axolotl ghola conditioning program.'
        }
      }
    ],
    edges: [
      {
        id: 'e-shy-cells',
        type: 'dndEdge',
        source: 'shy-duncan-past',
        target: 'shy-core',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Grown from Original Flesh', color: '#38bdf8', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Retrieved off the scorched floor of the testing station, lifeless tissue of [[Duncan Idaho (Book I)|Duncan Idaho]] was frozen and shipped to Bene Tleilax.' }
      },
      {
        id: 'e-shy-tleilax',
        type: 'dndEdge',
        source: 'shy-tleilaxu',
        target: 'shy-core',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Conditioned as Weapon', color: '#a855f7', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Trained inside Axolotl tanks as a Mentat-Zensufi logician, Hayt returned wired to shatter Muad’Dib’s inner certainty.' }
      },
      {
        id: 'e-shy-bijaz',
        type: 'dndEdge',
        source: 'shy-bijaz',
        target: 'shy-core',
        sourceHandle: 'bl',
        targetHandle: 'p-voice-trigger',
        data: {
          label: 'Humming Kill Trigger',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'When Bijaz triggered the command, grief for Paul shattered the ghola wall — restoring full cellular memory instead!'
        }
      },
      {
        id: 'e-shy-paul-awaken',
        type: 'dndEdge',
        source: 'shy-core',
        target: 'shy-paul',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Grief Shattered Conditioning',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          labelPorts: [
            {
              id: 'target',
              side: 'right',
              offset: 0.5,
              shape: 'diamond',
              color: '#ef4444',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Ordered to strike [[Emperor Paul Muad\'Dib|Paul]] in the instant of bereavement, overwhelming loyalty cracked the amnesia wall — awakening original Duncan Idaho!'
        }
      },
      {
        id: 'e-shy-meta-weaponize',
        type: 'dndEdge',
        source: 'shy-bijaz',
        target: 'proxy-e-shy-paul-awaken',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Sleeper Trigger Weaponized Bond',
          metaVerb: 'conditions',
          color: '#ef4444',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-shy-weaponize', x: 1020, y: 420 }],
          dmNotes: 'Dwarf courier [[Bijaz (Tleilaxu Dwarf)|Bijaz]] held the exact acoustic syllable tuned to turn deep human grief into a sudden dagger.'
        }
      },
      {
        id: 'e-shy-alia-bond',
        type: 'dndEdge',
        source: 'shy-core',
        target: 'shy-alia',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Mentat Counsel & Bond', labelPos: { x: 40, y: 26 }, color: '#c084fc', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'bidirectional', dmNotes: 'Through countless midnight Zensufi debates, [[Hayt (Duncan Idaho Ghola)|Hayt]] kept lonely [[Alia Atreides (Imperial Regent)|Alia]] anchored before ancestral ghosts crowded closer.' }
      },
      {
        id: 'e-portal-hayt-scytale',
        type: 'dndEdge',
        source: 'shy-tleilaxu',
        target: 'portal-hayt-scytale',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Face Dancer Handler',
          metaVerb: 'conditions',
          color: '#a855f7',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'Tleilaxu masters delegated ghola activation oversight directly to [[Scytale (Tleilaxu Face Dancer)]] inside Arrakeen.'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 10: ALIA ATREIDES — ST. ALIA & THE ANCESTRAL STORM (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-dune-alia': {
    id: 'sub-dune-alia',
    title: 'II. The Ancestral Storm — Abomination & Baron',
    canvasTheme: 'arcane',
    playerVisible: false,
    lensTag: 'DM Truth',
    lensColor: 'amber',
    narratorSubtitle: 'Regency Inner-Voice Ledger · High Temple',
    nodes: [
      {
        id: 'sal-core',
        type: 'entity',
        position: { x: 650, y: 340 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          entityWidth: 280,
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.12,
          bgColor: '#2e1065',
          statusIcons: ['Crown', 'Sparkles', 'VenetianMask'],
          publicNotes:
            'Before her temple altars in Arrakeen, pilgrims wept for the favor of St. Alia of the Knife — sister to the Messiah and shield of his throne.\n— Princess Irulan, The Arrakeen Regency',
          dmNotes:
            'Pre-born consciousness leaves Alia without a defensive ego-barrier. Within the roaring chorus of ancestral Other Memory, one sly voice grows louder than the rest: her murdered grandfather.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -325,
              width: 420,
              height: 155,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-ancestral-rift',
              side: 'top',
              offset: 0.58,
              label: 'Ancestral Rift',
              shape: 'diamond',
              color: '#a855f7',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sal-baron-ghost',
        type: 'entity',
        position: { x: 1165, y: 95 },
        data: {
          label: "DM Secret: Alia's Baron Possession",
          entityType: 'Event',
          linkedEntityId: 'dune-secret-alia-baron',
          shape: 'sticky',
          portrait: BARON_TOKEN_ART,
          portraitMode: 'token',
          bgColor: '#7f1d1d',
          isHidden: true,
          statusIcons: ['Skull', 'Eye'],
          dmNotes:
            'She struck down [[Baron Vladimir Harkonnen]] in the Battle of Arrakeen — yet his ego-memory survived inside her Atreides-Harkonnen blood, whispering through spice trances.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 25,
              offsetY: -200,
              width: 430,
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
        id: 'sal-water-life',
        type: 'entity',
        position: { x: 190, y: 120 },
        data: {
          label: 'Water of Life & Ecological Crisis',
          entityType: 'Event',
          linkedEntityId: 'dune-water-life',
          shape: 'pill',
          bgColor: '#1e1b4b',
          povNotes: 'Awakened inside the womb when [[Lady Jessica]] drank the Worm’s bile — cursed as Abomination by Bene Gesserit law.'
        }
      },
      {
        id: 'sal-korba',
        type: 'entity',
        position: { x: 180, y: 580 },
        data: {
          label: 'Korba & The Qizarate',
          entityType: 'Organization',
          linkedEntityId: 'dune-korba',
          shape: 'default',
          povNotes: 'Priesthood exploiting Alia’s divine stature while secretly betraying the throne.'
        }
      },
      {
        id: 'sal-hayt',
        type: 'entity',
        position: { x: 650, y: 620 },
        data: {
          label: 'Hayt (Duncan Idaho Ghola)',
          entityType: 'NPC',
          linkedEntityId: 'dune-hayt',
          shape: 'default',
          portrait: HAYT_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Only Hayt saw past the temple incense to the terrified young woman wrestling thousands of ancestors.'
        }
      },
      {
        id: 'sal-paul',
        type: 'entity',
        position: { x: 1120, y: 600 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'When Paul walked into the desert, he left Alia as Imperial Regent over [[Leto II & Ghanima]].'
        }
      },
      {
        id: 'portal-alia-harkonnen',
        type: 'portal',
        position: { x: 1560, y: 125 },
        data: {
          label: 'Shadow of Giedi Prime',
          entityType: 'Organization',
          portalTargetSubMapId: 'sub-dune-grp-harkonnen-shadow',
          isHidden: true,
          dmNotes:
            'Cross-map portal jumping into the secret Harkonnen bloodline archive tracing [[Baron Vladimir Harkonnen]]’s ancestral echo.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sal-womb',
        type: 'dndEdge',
        source: 'sal-water-life',
        target: 'sal-core',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Pre-Born Awakening', color: '#38bdf8', lineStyle: 'solid', thickness: 2.5, direction: 'forward', dmNotes: 'Awakened by [[Lady Jessica]]’s Spice Agony while still unborn, infant [[Alia Atreides (Imperial Regent)|Alia]] absorbed vast lifetimes with zero defensive ego.' }
      },
      {
        id: 'e-sal-baron',
        type: 'dndEdge',
        source: 'sal-baron-ghost',
        target: 'sal-core',
        sourceHandle: 'bl',
        targetHandle: 'p-ancestral-rift',
        data: { label: 'Whispers Within Other Memory', color: '#ef4444', lineStyle: 'dashed', thickness: 2.5, direction: 'forward', dmNotes: 'Killed physically by her own child-needle at Arrakeen, [[Baron Vladimir Harkonnen]] survived inside shared blood memory as a coaxing parasite.' }
      },
      {
        id: 'e-sal-korba',
        type: 'dndEdge',
        source: 'sal-korba',
        target: 'sal-core',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Worships & Betrays', color: '#eab308', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'While [[Korba & The Qizarate]] praised St. Alia aloud before trembling pilgrims, he secretly plotted to strip her dynasty’s power.' }
      },
      {
        id: 'e-sal-hayt',
        type: 'dndEdge',
        source: 'sal-hayt',
        target: 'sal-core',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Anchors Humanity', color: '#2dd4bf', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'bidirectional', dmNotes: 'Seeing through temple incense to the frightened young woman underneath, [[Hayt (Duncan Idaho Ghola)|Duncan]] stayed to steady Alia’s embattled mind.' }
      },
      {
        id: 'e-sal-regency',
        type: 'dndEdge',
        source: 'sal-paul',
        target: 'sal-core',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Named Imperial Regent',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#a855f7',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Walking blind toward death in the erg, [[Emperor Paul Muad\'Dib|Paul]] left his younger sister supreme Regent over both Empire and children.'
        }
      },
      {
        id: 'e-sal-meta-corrupt',
        type: 'dndEdge',
        source: 'sal-baron-ghost',
        target: 'proxy-e-sal-regency',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: "Parasitizes Regent's Voice",
          metaVerb: 'corrupts',
          color: '#a855f7',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Every bitter decree passed under the Regency seal carried the hidden grin of [[Baron Vladimir Harkonnen|Grandfather Vladimir]] whispering inside [[Alia Atreides (Imperial Regent)|Alia]]’s skull.'
        }
      },
      {
        id: 'e-portal-alia-hk',
        type: 'dndEdge',
        source: 'sal-baron-ghost',
        target: 'portal-alia-harkonnen',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Ancestral Bloodline',
          metaVerb: 'corrupts',
          color: '#9333ea',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'Traces how [[Baron Vladimir Harkonnen]]’s secret line crept out of Giedi Prime ruins into the Regent’s waking mind.'
        }
      }
    ]
  },

  // ==========================================================================
  // SUB-MAP 11: SCYTALE — FACE DANCER MASTER OF MASKS (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-scytale': {
    id: 'sub-dune-scytale',
    title: 'Scytale: Face Dancer & Master of Masks',
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'Kill-Chain',
    lensColor: 'rose',
    narratorSubtitle: 'Guild-Tank Operative File · Face Dancer Mask',
    nodes: [
      {
        id: 'ssc-core',
        type: 'entity',
        position: { x: 640, y: 340 },
        data: {
          label: 'Scytale (Tleilaxu Face Dancer)',
          entityType: 'NPC',
          linkedEntityId: 'dune-scytale',
          shape: 'oval',
          entityWidth: 280,
          portrait: SCYTALE_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.1,
          isHidden: true,
          statusIcons: ['VenetianMask', 'Eye', 'Skull'],
          dmNotes:
            'A Tleilaxu shapeshifter is no mere mimic; Scytale absorbs speech, posture, and secret fear until even friends swear by the counterfeit.\n— Irulan’s Sealed Confession',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -315,
              width: 415,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-face-thief',
              side: 'left',
              offset: 0.25,
              label: 'Face Thief',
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
        id: 'ssc-lichna',
        type: 'entity',
        position: { x: 120, y: 100 },
        data: {
          label: "Lichna (Otheym's Daughter)",
          entityType: 'NPC',
          linkedEntityId: 'dune-lichna',
          shape: 'default',
          isHidden: true,
          dmNotes: 'Murdered and impersonated by Scytale to gain entry past Sietch guards into Chani’s birthing room.'
        }
      },
      {
        id: 'ssc-stone-burner',
        type: 'entity',
        position: { x: 1120, y: 120 },
        data: {
          label: 'The Stone Burner',
          entityType: 'Item',
          linkedEntityId: 'dune-stone-burner',
          shape: 'default',
          entityWidth: 260,
          entityHeight: 185,
          portrait: STONE_BURNER_BANNER_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Forbidden nuclear weapon detonated at Otheym’s clay dwelling — calculated to blind Paul and break Fremen reverence.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 280,
              offsetY: 15,
              width: 330,
              height: 140,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'ssc-bijaz',
        type: 'entity',
        position: { x: 200, y: 600 },
        data: {
          label: 'Bijaz (Tleilaxu Dwarf)',
          entityType: 'NPC',
          linkedEntityId: 'dune-bijaz',
          shape: 'default',
          isHidden: true,
          dmNotes: 'Master of mnemonic triggers planted inside Otheym’s household as a living key to [[Hayt (Duncan Idaho Ghola)|Hayt]].'
        }
      },
      {
        id: 'ssc-edric',
        type: 'entity',
        position: { x: 640, y: 620 },
        data: {
          label: 'Guild Navigator Edric',
          entityType: 'NPC',
          linkedEntityId: 'dune-edric',
          shape: 'oval',
          portrait: EDRIC_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          dmNotes: 'Provides prescient blindness shielding Scytale’s movements from Muad’Dib until the hour of ambush.'
        }
      },
      {
        id: 'ssc-twins',
        type: 'entity',
        position: { x: 1120, y: 590 },
        data: {
          label: 'Leto II & Ghanima',
          entityType: 'NPC',
          linkedEntityId: 'dune-twins',
          shape: 'default',
          isHidden: true,
          dmNotes: 'Held hostage at knifepoint until blind Paul saw through [[Leto II & Ghanima|Leto II]]’s eyes and ended Scytale’s masquerade forever.'
        }
      }
    ],
    edges: [
      {
        id: 'e-ssc-lichna',
        type: 'dndEdge',
        source: 'ssc-core',
        target: 'ssc-lichna',
        sourceHandle: 'p-face-thief',
        targetHandle: 'br',
        data: {
          label: 'Replaced & Stole Face',
          color: '#dc2626',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          dmNotes:
            'By murdering [[Lichna (Otheym\'s Daughter)|Lichna]] and assuming her voice and gait, [[Scytale (Tleilaxu Face Dancer)|Scytale]] crossed Sietch thresholds unchallenged.',
          labelPorts: [
            {
              id: 'target',
              side: 'bottom',
              offset: 0.5,
              shape: 'diamond',
              color: '#38bdf8',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -505,
              offsetY: 110,
              width: 390,
              height: 135,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'e-ssc-edric-meta-mask',
        type: 'dndEdge',
        source: 'ssc-edric',
        target: 'proxy-e-ssc-lichna',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Cloaks Face Dancer Infiltration',
          metaVerb: 'cloaks',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'Even after wearing stolen flesh, [[Scytale (Tleilaxu Face Dancer)|Scytale]] walked undetected only because [[Guild Navigator Edric]] drowned the precinct in prescient fog.'
        }
      },
      {
        id: 'e-ssc-stone',
        type: 'dndEdge',
        source: 'ssc-core',
        target: 'ssc-stone-burner',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: { label: 'Smuggled & Primed', color: '#f97316', lineStyle: 'dashed', thickness: 2, direction: 'forward', dmNotes: 'Guided past orbital patrols by Guild manifests, [[Scytale (Tleilaxu Face Dancer)|Scytale]] planted [[The Stone Burner]] beneath Otheym’s clay courtyard.' }
      },
      {
        id: 'e-ssc-bijaz',
        type: 'dndEdge',
        source: 'ssc-core',
        target: 'ssc-bijaz',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Issued Humming Code', color: '#a855f7', lineStyle: 'solid', thickness: 2, direction: 'bidirectional', dmNotes: 'As fellow Tleilaxu instruments, Scytale and master-hypnotist [[Bijaz (Tleilaxu Dwarf)|Bijaz]] synchronized the exact phonetic trigger targeting Muad’Dib.' }
      },
      {
        id: 'e-ssc-edric',
        type: 'dndEdge',
        source: 'ssc-edric',
        target: 'ssc-core',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Shielded from Prescience', color: '#38bdf8', lineStyle: 'dotted', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Shrouded inside [[Guild Navigator Edric]]’s melange gas static, [[Scytale (Tleilaxu Face Dancer)|Scytale]] escaped prescient sight until the final birth-room confrontation.' }
      },
      {
        id: 'e-ssc-twins',
        type: 'dndEdge',
        source: 'ssc-core',
        target: 'ssc-twins',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Held Hostage (Slain)', color: '#dc2626', lineStyle: 'solid', thickness: 2.5, direction: 'forward', dmNotes: 'Holding newborn [[Leto II & Ghanima]] beneath a raised blade to extort Paul’s surrender, [[Scytale (Tleilaxu Face Dancer)|Scytale]] fell instantly to blind Paul’s unseen throw.' }
      }
    ]
  },

  // ==========================================================================
  // GROUP NESTED MAP G1: HOUSE ATREIDES — CALADAN & LEGACY (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-dune-grp-atreides': {
    id: 'sub-dune-grp-atreides',
    title: 'House Atreides: Caladan & Book I Legacy',
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Flashback',
    lensColor: 'violet',
    narratorSubtitle: 'Recorded by Princess Irulan · House Atreides Memorial',
    nodes: [
      {
        id: 'sg-atr-banner',
        type: 'groupRegion',
        position: { x: 40, y: 80 },
        data: {
          label: 'Castle Caladan & Fallen Atreides Vanguard',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1280,
          groupHeight: 720,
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
          groupSubtitle: 'Book I Memorial Archive · From Sea-Worlds to the Throne',
          publicNotes:
            'Every triumph of Emperor Muad’Dib grew from seeds planted on emerald [[Caladan (Ancestral World)|Caladan]] by his father and fallen counselors.\n— Princess Irulan, In My Father’s House'
        }
      },
      {
        id: 'sg-atr-caladan',
        type: 'entity',
        position: { x: 110, y: 240 },
        data: {
          label: 'Caladan (Ancestral World)',
          entityType: 'Location',
          linkedEntityId: 'dune-caladan',
          shape: 'default',
          publicNotes: 'Twenty-six generations of Atreides rule; now sanctuary for [[Lady Jessica]] and [[Gurney Halleck]].'
        }
      },
      {
        id: 'sg-atr-leto',
        type: 'entity',
        position: { x: 520, y: 220 },
        data: {
          label: 'Duke Leto Atreides',
          entityType: 'NPC',
          linkedEntityId: 'dune-leto',
          shape: 'oval',
          statusIcons: ['Crown', 'Skull'],
          publicNotes: 'My father feared Duke Leto’s integrity far more than any legion.\n— Princess Irulan, In My Father’s House',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -60,
              offsetY: -295,
              width: 340,
              height: 135,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'sg-atr-jessica',
        type: 'entity',
        position: { x: 960, y: 230 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Returned to Caladan’s sea mist, unable to halt the wildfire religion sparked by her son.'
        }
      },
      {
        id: 'sg-atr-thufir',
        type: 'entity',
        position: { x: 110, y: 540 },
        data: {
          label: 'Thufir Hawat',
          entityType: 'NPC',
          linkedEntityId: 'dune-thufir',
          shape: 'default',
          statusIcons: ['Book', 'Skull'],
          povNotes: 'Master of Assassins who died in Muad’Dib’s arms rather than betray [[Emperor Paul Muad\'Dib|Paul]] to the Baron.'
        }
      },
      {
        id: 'sg-atr-gurney',
        type: 'entity',
        position: { x: 520, y: 540 },
        data: {
          label: 'Gurney Halleck',
          entityType: 'NPC',
          linkedEntityId: 'dune-gurney',
          shape: 'default',
          statusIcons: ['Sword', 'Shield'],
          povNotes: 'Loyal troubadour-warrior governing Caladan beside [[Lady Jessica]] after Arrakeen fell.',
          publicNotes: 'Baliset songs whispered on tranquil Caladan long after Muad’Dib claimed the stars.\n— Princess Irulan, Chronicles of the House',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -55,
              offsetY: 225,
              width: 335,
              height: 130,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'sg-atr-duncan',
        type: 'entity',
        position: { x: 960, y: 540 },
        data: {
          label: 'Duncan Idaho (Book I)',
          entityType: 'NPC',
          linkedEntityId: 'dune-duncan',
          shape: 'default',
          statusIcons: ['Sword', 'Skull'],
          povNotes: 'Fell at the desert testing station — reborn years later in steel-eyed [[Hayt (Duncan Idaho Ghola)|Hayt]].'
        }
      }
    ],
    edges: [
      {
        id: 'e-sg-atr-ruled',
        type: 'dndEdge',
        source: 'sg-atr-leto',
        target: 'sg-atr-caladan',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: { label: 'Ruled in Justice', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Among emerald cliffs of [[Caladan (Ancestral World)|Caladan]], [[Duke Leto Atreides]] earned fierce popular devotion rarely seen among Great Houses.\n— Princess Irulan, In My Father’s House' }
      },
      {
        id: 'e-sg-atr-bound',
        type: 'dndEdge',
        source: 'sg-atr-leto',
        target: 'sg-atr-jessica',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Bound in Heart', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'bidirectional', publicNotes: 'Refusing cold marriage politics, [[Duke Leto Atreides]] kept [[Lady Jessica]] at his side with unbroken affection until the night Arrakeen fell.' }
      },
      {
        id: 'e-sg-atr-retreat',
        type: 'dndEdge',
        source: 'sg-atr-jessica',
        target: 'sg-atr-gurney',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Returned to Caladan With',
          color: '#10b981',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'bidirectional',
          waypoints: [{ id: 'wp-atr-retreat', x: 880, y: 465 }],
          publicNotes: 'Once the Golden Lion Throne settled, [[Lady Jessica]] and faithful [[Gurney Halleck]] governed sea-mist [[Caladan (Ancestral World)|Caladan]] together.'
        }
      },
      {
        id: 'e-sg-atr-mentat',
        type: 'dndEdge',
        source: 'sg-atr-thufir',
        target: 'sg-atr-leto',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: { label: 'Mentat Master', color: '#38bdf8', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Master of Assassins [[Thufir Hawat]] spent every waking breath shielding [[Duke Leto Atreides]] from Harkonnen knives and palace spies.' }
      },
      {
        id: 'e-sg-atr-blade',
        type: 'dndEdge',
        source: 'sg-atr-duncan',
        target: 'sg-atr-leto',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Swordmaster unto Death',
          color: '#d97706',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-atr-blade', x: 785, y: 325 }],
          publicNotes: 'Peerless swordmaster [[Duncan Idaho (Book I)|Duncan Idaho]] swore his blade to [[Duke Leto Atreides]] — honoring that vow unto his nineteenth slain Sardaukar.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP NESTED MAP G2: IMPERIAL KEEP & THE QIZARATE (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-dune-grp-arrakeen': {
    id: 'sub-dune-grp-arrakeen',
    title: 'I. Throne & Qizarate — The Official Empire',
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Public Mask',
    lensColor: 'emerald',
    narratorSubtitle: 'Official Qizarate Annals · Arrakeen Citadel',
    nodes: [
      {
        id: 'sga-frame',
        type: 'groupRegion',
        position: { x: 40, y: 80 },
        data: {
          label: 'The Grand Keep of Arrakeen — Largest Man-Made Structure Ever Raised',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1460,
          groupHeight: 740,
          hasBackground: true,
          groupColor: 'gold',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'arch',
          groupIcon: 'Crown',
          groupHeaderAlign: 'center',
          portrait: GOLDEN_LION_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Golden Lion Throne · Twelve-Year Jihad Headquarters',
          publicNotes:
            'So vast was Muad’Dib’s palace citadel that entire mountain ridges might have been swallowed inside its audience hall.\n— Princess Irulan, Manual of Muad’Dib'
        }
      },
      {
        id: 'sga-paul',
        type: 'entity',
        position: { x: 560, y: 240 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Imprisoned inside a citadel ten thousand meters wide, surrounded by sycophants wearing the Fremen robe.'
        }
      },
      {
        id: 'sga-arrakeen',
        type: 'entity',
        position: { x: 110, y: 260 },
        data: {
          label: 'Arrakeen & The Grand Citadel',
          entityType: 'Location',
          linkedEntityId: 'dune-arrakeen',
          shape: 'default',
          entityWidth: 260,
          entityHeight: 185,
          portrait: ARRAKEEN_BANNER_ART,
          portraitMode: 'card',
          publicNotes: 'Center of an empire stretching across uncounted worlds — yet crumbling inward from palace intrigue.\n— Princess Irulan, Manual of Muad’Dib',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -70,
              offsetY: -335,
              width: 415,
              height: 140,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'sga-korba',
        type: 'entity',
        position: { x: 1020, y: 250 },
        data: {
          label: 'Korba & The Qizarate',
          entityType: 'Organization',
          linkedEntityId: 'dune-korba',
          shape: 'default',
          statusIcons: ['Crown', 'VenetianMask'],
          publicNotes: 'Pan-imperial bureaucracy of missionary priests turning Fremen faith into tax, ceremony, and inquisition.',
          partyNotes:
            'Veterans returning from off-world campaigns murmur that Korba’s priests trade water and martyr-relics while forgetting the simple desert law of [[Sietch Tabr]].',
          dmNotes: 'Korba secretly joins the [[The Stone Burner]] treason, plotting to martyr Paul so the priesthood rules unhindered.',
          loreCallouts: {
            party: {
              visible: true,
              offsetX: 335,
              offsetY: 10,
              width: 315,
              height: 140,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dotted'
            }
          }
        }
      },
      {
        id: 'sga-jihad',
        type: 'entity',
        position: { x: 140, y: 570 },
        data: {
          label: 'The Jihad ("Peace of the Prophet")',
          entityType: 'Event',
          linkedEntityId: 'dune-jihad',
          shape: 'pill',
          bgColor: '#fee2e2',
          statusIcons: ['Flame', 'Sword'],
          publicNotes: 'Sixty-one billion dead across ninety sterilized worlds — carried out beneath the green Atreides banner.',
          partyNotes: 'Returning veterans call it the "Peace of the Prophet" with hollow irony, nursing scarred eyes and shattered kin.'
        }
      },
      {
        id: 'sga-otheym',
        type: 'entity',
        position: { x: 560, y: 570 },
        data: {
          label: 'Otheym & Blind Jihad Veterans',
          entityType: 'NPC',
          linkedEntityId: 'dune-otheym',
          shape: 'default',
          statusIcons: ['EyeOff', 'Shield'],
          partyNotes: 'Old Fedaykin who quietly warned [[Emperor Paul Muad\'Dib|Paul]] that treason rotted beneath [[Korba & The Qizarate]]’s own gilded altars.',
          dmNotes: 'It was inside Otheym’s clay warren that [[The Stone Burner]] detonated, tearing away his street and blinding Paul.'
        }
      },
      {
        id: 'sga-stone-burner',
        type: 'entity',
        position: { x: 1020, y: 560 },
        data: {
          label: 'The Stone Burner',
          entityType: 'Item',
          linkedEntityId: 'dune-stone-burner',
          shape: 'default',
          entityWidth: 260,
          entityHeight: 185,
          portrait: STONE_BURNER_BANNER_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Hidden in Player View: J-ray atomic trap detonated inside Otheym’s clay district, scorching Paul’s eyes.'
        }
      },
      {
        id: 'portal-arrakeen-chronicle',
        type: 'portal',
        position: { x: 545, y: -95 },
        data: {
          label: "Irulan's Official Chronicle",
          entityType: 'Event',
          portalTargetSubMapId: 'sub-dune-irulan-chronicle',
          publicNotes:
            'Cross-map portal jumping into the published Imperial Chronicles recorded by [[Princess Irulan Corrino]].'
        }
      }
    ],
    edges: [
      {
        id: 'e-sga-throne',
        type: 'dndEdge',
        source: 'sga-paul',
        target: 'sga-arrakeen',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: { label: 'Reigns From', color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'From the stone height of [[Arrakeen & The Grand Citadel|Arrakeen]]’s audience hall, [[Emperor Paul Muad\'Dib]] presided over a hundred subdued Landsraad worlds.' }
      },
      {
        id: 'e-sga-korba-rule',
        type: 'dndEdge',
        source: 'sga-korba',
        target: 'sga-paul',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: { label: 'Priesthood & Hidden Treason', labelPos: { x: 0, y: -54 }, color: '#eab308', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'By day [[Korba & The Qizarate]] drafted glowing state panegyrics for the throne — while murmurs spread of ambition eating the church from within.', dmNotes: 'Inside Qizarate treasuries, Korba actively financed treason alongside [[Scytale (Tleilaxu Face Dancer)|Scytale]] and [[Guild Navigator Edric]].' }
      },
      {
        id: 'e-sga-jihad-name',
        type: 'dndEdge',
        source: 'sga-paul',
        target: 'sga-jihad',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Waged in His Name', color: '#dc2626', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Across ninety conquered star systems, armies wept and burned under the Atreides green banner in the name of their unwilling Emperor.\n— Princess Irulan, Analysis: The Arrakeen Crisis' }
      },
      {
        id: 'e-sga-otheym-warn',
        type: 'dndEdge',
        source: 'sga-otheym',
        target: 'sga-paul',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Warned of Palace Treason', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Worn blind from imperial campaigns, veteran [[Otheym & Blind Jihad Veterans|Otheym]] crawled to warn Muad’Dib that treason lurked in Arrakeen’s mud alleys.' }
      },
      {
        id: 'e-sga-stone-trap',
        type: 'dndEdge',
        source: 'sga-korba',
        target: 'sga-stone-burner',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Funded Atomic Ambush', color: '#dc2626', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Even whispered gossip within Arrakeen barracks told of black-market weaponry moving beneath priestly protection to crack the citadel.', dmNotes: 'Korba quietly bankrolled smuggling the illegal [[The Stone Burner|atomic device]] into Otheym’s district to blind the Emperor.' }
      },
      {
        id: 'e-portal-arrakeen-chron',
        type: 'dndEdge',
        source: 'sga-paul',
        target: 'portal-arrakeen-chronicle',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Official Court Record',
          labelPos: { x: 0, y: -56 },
          metaVerb: 'reveals',
          color: '#0ea5e9',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes:
            'Direct jump to the public histories curated for the Known Universe by [[Princess Irulan Corrino]].'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP NESTED MAP G3: FOUR-POWER CONSPIRACY (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-grp-conspiracy': {
    id: 'sub-dune-grp-conspiracy',
    title: 'The Four-Power Conspiracy (Wallach IX)',
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'Kill-Chain',
    lensColor: 'rose',
    narratorSubtitle: 'Eyes-Only Conspiracy Dossier · Guild Navigators’ Tank',
    nodes: [
      {
        id: 'sgc-board',
        type: 'groupRegion',
        position: { x: 40, y: 80 },
        data: {
          label: 'Wallach IX Clandestine Cabal — Sealed Imperial Cipher Dossier',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1460,
          groupHeight: 740,
          hasBackground: true,
          groupColor: 'purple',
          groupOpacity: 0.16,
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
          groupSubtitle: 'Bene Gesserit · Spacing Guild · Bene Tleilax · House Corrino',
          dmNotes:
            'In that cold chamber on Wallach IX, four mortal enemies sat around one table united by a single terror: the golden prescience of [[Emperor Paul Muad\'Dib]].\n— Irulan’s Sealed Confession'
        }
      },
      {
        id: 'sgc-mohiam',
        type: 'entity',
        position: { x: 140, y: 260 },
        data: {
          label: 'Rev. Mother Gaius Helen Mohiam',
          entityType: 'NPC',
          linkedEntityId: 'dune-mohiam',
          shape: 'default',
          bgColor: '#f3e8ff',
          dmNotes: 'Architect of the Sisterhood’s desperate demand: secure the Atreides-Harkonnen seed or crush the Emperor.'
        }
      },
      {
        id: 'sgc-edric',
        type: 'entity',
        position: { x: 615, y: 240 },
        data: {
          label: 'Guild Navigator Edric',
          entityType: 'NPC',
          linkedEntityId: 'dune-edric',
          shape: 'oval',
          portrait: EDRIC_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          dmNotes: 'Living blind-spot: no oracle can penetrate a room touched by a Guild Navigator’s muddied prescience.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -50,
              offsetY: -315,
              width: 345,
              height: 135,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sgc-scytale',
        type: 'entity',
        position: { x: 1085, y: 240 },
        data: {
          label: 'Scytale (Tleilaxu Face Dancer)',
          entityType: 'NPC',
          linkedEntityId: 'dune-scytale',
          shape: 'oval',
          entityWidth: 280,
          portrait: SCYTALE_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          dmNotes: 'Field executioner delivering [[Hayt (Duncan Idaho Ghola)|Hayt]] and springing the Arrakeen trap.'
        }
      },
      {
        id: 'sgc-irulan',
        type: 'entity',
        position: { x: 140, y: 560 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Palace sleeper agent sabotaging Chani’s womb — yet refusing to countenance outright assassination.'
        }
      },
      {
        id: 'sgc-stone',
        type: 'entity',
        position: { x: 1085, y: 560 },
        data: {
          label: 'The Stone Burner',
          entityType: 'Item',
          linkedEntityId: 'dune-stone-burner',
          shape: 'default',
          entityWidth: 260,
          entityHeight: 185,
          portrait: STONE_BURNER_BANNER_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Secret backup weapon engineered to break Fremen awe through nuclear blinding.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 220,
              width: 340,
              height: 130,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'portal-conspiracy-killchain',
        type: 'portal',
        position: { x: 1580, y: 610 },
        data: {
          label: 'Otheym Kill-Chain',
          entityType: 'Event',
          portalTargetSubMapId: 'sub-dune-grp-arrakeen-killchain',
          isHidden: true,
          dmNotes:
            'Cross-map portal jumping straight from the Wallach IX conspiracy table into the operational [[The Stone Burner]] ambush kill-chain.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sgc-shield',
        type: 'dndEdge',
        source: 'sgc-edric',
        target: 'sgc-mohiam',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Cloaks Plot from Prescience',
          color: '#38bdf8',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes:
            'Without [[Guild Navigator Edric|Edric]]’s prescient interference, [[Emperor Paul Muad\'Dib|Muad’Dib]] would have read every plotter’s breath before their Highliner left [[The Four-Power Conspiracy (Wallach IX)|Wallach IX]].',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 545,
              width: 410,
              height: 135,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          }
        }
      },
      {
        id: 'e-sgc-task',
        type: 'dndEdge',
        source: 'sgc-mohiam',
        target: 'sgc-scytale',
        sourceHandle: 'br',
        targetHandle: 'bl',
        data: {
          label: 'Dispatches to Arrakis',
          color: '#a855f7',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sgc-task-arc', x: 725, y: 415 }],
          dmNotes: '[[Rev. Mother Gaius Helen Mohiam|Mohiam]] dispatched Face Dancer [[Scytale (Tleilaxu Face Dancer)|Scytale]] to Arrakis with Tleilaxu orders to fracture Muad’Dib’s Fremen guard from within.'
        }
      },
      {
        id: 'e-sgc-irulan-link',
        type: 'dndEdge',
        source: 'sgc-irulan',
        target: 'sgc-mohiam',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Inside Palace Eyes',
          color: '#eab308',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          labelPorts: [
            {
              id: 'lp-sgc-hesitation',
              side: 'right',
              offset: 0.5,
              label: 'Refused Murder',
              shape: 'diamond',
              color: '#f43f5e',
              visibility: 'dm',
              showLabel: true
            }
          ],
          dmNotes: 'Placed directly beside the Emperor as formal wife, [[Princess Irulan Corrino|Irulan]] transmitted intelligence back to [[Rev. Mother Gaius Helen Mohiam|Mohiam]] — halting short of bloodshed.'
        }
      },
      {
        id: 'e-sgc-meta-weapon',
        type: 'dndEdge',
        source: 'proxy-e-sgc-irulan-link',
        target: 'sgc-stone',
        sourceHandle: 'lp-sgc-hesitation',
        targetHandle: 'l',
        data: {
          label: 'Bypassed Irulan to Detonate',
          metaVerb: 'weaponizes',
          color: '#dc2626',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sgc-meta-arc', x: 700, y: 545 }],
          dmNotes: 'Meta-link: when [[Princess Irulan Corrino]] balked at killing Muad’Dib outright, [[Scytale (Tleilaxu Face Dancer)|Scytale]] pushed ahead with [[The Stone Burner]].'
        }
      },
      {
        id: 'e-portal-consp-kill',
        type: 'dndEdge',
        source: 'sgc-stone',
        target: 'portal-conspiracy-killchain',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Deploy Kill-Chain',
          metaVerb: 'weaponizes',
          color: '#ea580c',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            'Operationalizes [[The Stone Burner]] from Wallach IX theory straight into the Arrakeen ambush blueprint.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP NESTED MAP G4: BENE TLEILAX & SPACING GUILD (MODERN STUDIO · DM-ONLY)
  // ==========================================================================
  'sub-dune-grp-tleilax-guild': {
    id: 'sub-dune-grp-tleilax-guild',
    title: 'Bene Tleilax & The Spacing Guild',
    canvasTheme: 'modern',
    playerVisible: false,
    lensTag: 'Faction Truth',
    lensColor: 'indigo',
    narratorSubtitle: 'Guild & Bene Tleilax Commerce Ledger',
    nodes: [
      {
        id: 'sgt-frame',
        type: 'groupRegion',
        position: { x: 40, y: 80 },
        data: {
          label: 'Heighliner Fold-Space & Axolotl Vat Consortium',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1440,
          groupHeight: 720,
          hasBackground: true,
          groupColor: 'blue',
          groupOpacity: 0.16,
          groupBorderStyle: 'solid',
          groupShape: 'hexagon',
          groupIcon: 'Eye',
          groupHeaderAlign: 'center',
          portrait: TLEILAX_GUILD_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Commerce, Heighliner Monopoly & Prohibited Flesh-Craft',
          dmNotes:
            'Because Muad’Dib held an absolute chokehold over [[Spice Melange]], the [[The Spacing Guild]] grew desperate enough to gamble upon [[Bene Tleilax Masters|Tleilaxu]] horrors.'
        }
      },
      {
        id: 'sgt-guild',
        type: 'entity',
        position: { x: 240, y: 240 },
        data: {
          label: 'The Spacing Guild',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-guild',
          shape: 'default',
          publicNotes: 'Controls all interstellar Heighliner transport, yet terrified of Muad’Dib’s threat to destroy the spice cycle forever.\n— Princess Irulan, Economic Registers',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -100,
              offsetY: -320,
              width: 345,
              height: 140,
              tetherParentAnchor: { side: 'top', offset: 0.45 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.65 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          },
          customPorts: [
            {
              id: 'p-heighliner-tax',
              side: 'right',
              offset: 0.5,
              label: 'Guild Toll',
              shape: 'diamond',
              color: '#eab308',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sgt-choam',
        type: 'entity',
        position: { x: 940, y: 240 },
        data: {
          label: 'CHOAM Directorate',
          entityType: 'Organization',
          linkedEntityId: 'dune-choam',
          shape: 'default',
          publicNotes: 'Vast economic cartel now dominated by Atreides Imperial shares.'
        }
      },
      {
        id: 'sgt-edric',
        type: 'entity',
        position: { x: 195, y: 495 },
        data: {
          label: 'Guild Navigator Edric',
          entityType: 'NPC',
          linkedEntityId: 'dune-edric',
          shape: 'oval',
          portrait: EDRIC_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          dmNotes: 'Ambassador-steersman hovering in warm melange gas, hiding conspirators inside his prescient static.'
        }
      },
      {
        id: 'sgt-tleilaxu',
        type: 'entity',
        position: { x: 605, y: 495 },
        data: {
          label: 'Bene Tleilax Masters',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-tleilaxu',
          shape: 'default',
          povNotes: 'Secretive geneticists who perfected ghola resurrection and Face Dancer infiltration.',
          dmNotes:
            'Secret Masters: Beneath Zensufi courtesy, the Bene Tleilax engineered both [[Hayt (Duncan Idaho Ghola)|Hayt]] and [[The Stone Burner]] to break Muad’Dib’s prescient grip and ransom a living Atreides throne.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -50,
              offsetY: 165,
              width: 350,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sgt-worm-scheme',
        type: 'entity',
        position: { x: 1015, y: 495 },
        data: {
          label: 'Off-World Sandworm Plot',
          entityType: 'Event',
          shape: 'sticky',
          bgColor: '#1e1b4b',
          isHidden: true,
          dmNotes: 'If the conspiracy could smuggle one living [[Shai-Hulud (Great Makers)|Shai-Hulud]] off Arrakis, the [[Emperor Paul Muad\'Dib|Emperor]]’s spice monopoly would die.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sgt-nav',
        type: 'dndEdge',
        source: 'sgt-edric',
        target: 'sgt-guild',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Steers Heighliners For', color: '#38bdf8', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Mutant steersman [[Guild Navigator Edric]] represented [[The Spacing Guild]]’s highfold monopoly — trading survival against Atreides spice chokeholds.' }
      },
      {
        id: 'e-sgt-choam',
        type: 'dndEdge',
        source: 'sgt-guild',
        target: 'sgt-choam',
        sourceHandle: 'p-heighliner-tax',
        targetHandle: 'l',
        data: { label: 'Taxes Interstellar Freight', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Levying ruinous freight tariffs on every Great House barge kept [[The Spacing Guild]] silent partner atop [[CHOAM Directorate|CHOAM]] dividends.' }
      },
      {
        id: 'e-sgt-pact',
        type: 'dndEdge',
        source: 'sgt-edric',
        target: 'sgt-tleilaxu',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Commissioned Ghola Trap', labelPos: { x: 0, y: -54 }, color: '#a855f7', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'bidirectional', dmNotes: 'Desperate to neutralize Muad’Dib, [[Guild Navigator Edric]] commissioned [[Bene Tleilax Masters]] to fashion [[Hayt (Duncan Idaho Ghola)|Hayt]] as a psychic blade.' }
      },
      {
        id: 'e-sgt-worm',
        type: 'dndEdge',
        source: 'sgt-tleilaxu',
        target: 'sgt-worm-scheme',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Backed Ecological Theft',
          labelPos: { x: 0, y: -54 },
          color: '#f59e0b',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#38bdf8',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Tleilaxu biologists secretly financed abducting a living sandworm off Arrakis to break Muad’Dib’s single-planet [[Spice Melange]] monopoly.'
        }
      },
      {
        id: 'e-sgt-edric-meta-worm',
        type: 'dndEdge',
        source: 'sgt-edric',
        target: 'proxy-e-sgt-worm',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Ferrying Illegal Sandtrout Tank',
          metaVerb: 'cloaks',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sgt-tank', x: 695, y: 385 }],
          dmNotes:
            '[[The Spacing Guild]] smuggled living Arrakeen dune fauna off-world to break Muad’Dib’s sole ecological chokehold on [[Spice Melange]].'
        }
      }
    ]
  }
}
