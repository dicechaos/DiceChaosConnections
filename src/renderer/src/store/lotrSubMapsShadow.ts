import { SubMapDocument } from '../types'
import {
  ARAGORN_TOKEN_ART,
  FRODO_TOKEN_ART,
  GANDALF_TOKEN_ART,
  GOLLUM_TOKEN_ART,
  MINAS_TIRITH_CARD_ART,
  MOUNT_DOOM_CARD_ART,
  ONE_RING_CARD_ART,
  SAM_TOKEN_ART,
  SARUMAN_TOKEN_ART,
  SAURON_TOKEN_ART,
  SHELOB_LAIR_CARD_ART,
  WITCH_KING_TOKEN_ART
} from './lotrArt'

/**
 * 12 Shadow, Palantir & 4-Level Climax Sub-Maps for Lord of the Rings:
 *   - Saruman (2): White Council Head (Pub) -> Treason of Isengard (Priv)
 *   - Denethor (2): Steward of Gondor (Pub) -> Palantir Despair & Pyre (Priv)
 *   - Sauron (2): Eye of Barad-dur (Priv) -> The Unimagined Blind Spot (Priv)
 *   - The One Ring (2): Lore & Forging (Pub) -> Mind & Temptation Web (Priv)
 *   - Eowyn (1): Shieldmaiden & Witch-king Prophecy (Priv)
 *   - 4-Level Inception Chain (chained from sub-lotr-frodo-mordor):
 *       L2. sub-lotr-cirith-ungol
 *       L3. sub-lotr-cracks-of-doom
 *       L4. sub-lotr-fourth-age
 */
export const LOTR_SHADOW_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // SARUMAN 1: WHITE COUNCIL SCHOLAR — ORTHANC KEEPER (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-saruman-council': {
    id: 'sub-lotr-saruman-council',
    title: 'I. Curunír — Head of the White Council',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lsc-saruman',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Saruman of Many Colours',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-saruman',
          shape: 'oval',
          portrait: SARUMAN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          povNotes: 'Chief of the Five Wizards, master of Rings of Power lore and steward of ancient Númenórean Orthanc.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          customPorts: [
            {
              id: 'p-white-hand',
              side: 'bottom',
              offset: 0.72,
              label: 'Council Seal',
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
        id: 'lsc-gandalf',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Trusted senior colleague of the White Order across three centuries before Orthanc’s doors locked.'
        }
      },
      {
        id: 'lsc-elrond',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Lord Elrond of Rivendell',
          entityType: 'NPC',
          linkedEntityId: 'lotr-elrond',
          shape: 'oval',
          povNotes: 'Debated Dol Guldur’s rising Necromancer beside Saruman at White Council sittings.'
        }
      },
      {
        id: 'lsc-galadriel',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          povNotes: 'Desired Gandalf to lead the Council — sparking ancient jealousy in Curunír’s heart.'
        }
      },
      {
        id: 'lsc-ring',
        type: 'entity',
        position: { x: 1185, y: 575 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          povNotes: 'Declared swept safely down the Anduin to the Sea forever — a soothing counsel to delay action.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lsc-gandalf',
        type: 'dndEdge',
        source: 'lsc-gandalf',
        target: 'lsc-saruman',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Chief of the Istari Order',
          color: '#64748b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'For centuries [[Gandalf the Grey / White|Gandalf]] deferred to [[Saruman of Many Colours|Saruman]]’s unmatched scholarship in Ring-craft.'
        }
      },
      {
        id: 'el-lsc-elrond',
        type: 'dndEdge',
        source: 'lsc-elrond',
        target: 'lsc-saruman',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'White Council Debates',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Together with [[Lord Elrond of Rivendell|Elrond]], the White Wizard weighed Sauron’s re-emergence at Dol Guldur.'
        }
      },
      {
        id: 'el-lsc-galadriel',
        type: 'dndEdge',
        source: 'lsc-galadriel',
        target: 'lsc-saruman',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Quiet Distrust From Lórien',
          color: '#a855f7',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Never quite at ease beneath his honeyed voice, [[Lady Galadriel (Nenya)|Galadriel]] questioned Curunír’s secret designs.'
        }
      },
      {
        id: 'el-lsc-ring',
        type: 'dndEdge',
        source: 'lsc-saruman',
        target: 'lsc-ring',
        sourceHandle: 'p-white-hand',
        targetHandle: 'tl',
        data: {
          label: 'Claimed Lost In Deep Sea',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'By soothing the Council that [[The One Ring (Isildur\'s Bane)|the Ruling Ring]] lay rolled away down Anduin, Saruman secretly searched Gladden Fields alone.',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -500,
              offsetY: 275,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lsc-elrond-meta',
        type: 'dndEdge',
        source: 'lsc-elrond',
        target: 'proxy-el-lsc-ring',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Trusted Senior Wizard Counsel',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Believing Saruman’s assurance at council table, [[Lord Elrond of Rivendell|Elrond]] postponed moving openly against Dol Guldur.'
        }
      }
    ]
  },

  // ==========================================================================
  // SARUMAN 2: TREASON OF ISENGARD & URUK FORGES (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-saruman-treason': {
    id: 'sub-lotr-saruman-treason',
    title: 'II. Saruman the Traitor — Orthanc & White Hand',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lst-saruman',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Saruman of Many Colours',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-saruman',
          shape: 'oval',
          portrait: SARUMAN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          dmNotes: 'Abandoning white for shifting multi-coloured robes, Curunír forged Ring-lore, industrial smelters, and Uruk legions to claim Middle-earth himself.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-orthanc-eye',
              side: 'right',
              offset: 0.5,
              label: 'Orthanc Stone',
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
        id: 'lst-sauron',
        type: 'entity',
        position: { x: 1340, y: 395 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Snared his proud rival wizard directly inside the Orthanc Palantír — turning plotter into servant!'
        }
      },
      {
        id: 'lst-uruk',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Uruk-hai of Orthanc',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-uruk-hai',
          shape: 'default',
          isHidden: true,
          dmNotes: 'Sun-striding half-orcs bred in deep Isengard pits to kidnap hobbits and storm Helm’s Deep.'
        }
      },
      {
        id: 'lst-grima',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Gríma Wormtongue',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-grima',
          shape: 'sticky',
          dmNotes: 'Poisoned Théoden’s ear at Edoras, slipped the Orthanc-stone off a balcony, and later slit Sharkey’s throat in the Shire!'
        }
      },
      {
        id: 'lst-treebeard',
        type: 'entity',
        position: { x: 640, y: 715 },
        data: {
          label: 'Treebeard & The Ents of Fangorn',
          entityType: 'NPC',
          linkedEntityId: 'lotr-treebeard',
          shape: 'default',
          entityWidth: 275,
          povNotes: 'He has a mind of metal and wheels! Awakened shepherds of Fangorn drowned his pits beneath the Isen.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lst-palantir',
        type: 'dndEdge',
        source: 'lst-saruman',
        target: 'lst-sauron',
        sourceHandle: 'p-orthanc-eye',
        targetHandle: 'l',
        data: {
          label: 'Snared By Dark Lord’s Gaze',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'Thinking himself clever enough to double-cross Mordor, [[Saruman of Many Colours|Saruman]] fell straight under [[Sauron the Dark Lord]]’s Orthanc-stone thrall.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#dc2626', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 165,
              offsetY: -315,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lst-uruk',
        type: 'dndEdge',
        source: 'lst-saruman',
        target: 'lst-uruk',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Bred Daylight Assault Legions',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Bearing White Hand iron helms, [[Uruk-hai of Orthanc]] stormed Amon Hen and the Hornburg alike.'
        }
      },
      {
        id: 'el-lst-grima-meta',
        type: 'dndEdge',
        source: 'lst-grima',
        target: 'proxy-el-lst-palantir',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Whispered Poison Unto Orthanc Plan',
          color: '#a855f7',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lst-gm', x: 740, y: 555 }],
          dmNotes: 'Spying from Meduseld’s high throne, [[Gríma Wormtongue]] kept Rohan numb while Saruman answered Barad-dûr.'
        }
      },
      {
        id: 'el-lst-grima',
        type: 'dndEdge',
        source: 'lst-saruman',
        target: 'lst-grima',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Bribed Snake In Rohan’s Hall',
          color: '#eab308',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Controlled [[Gríma Wormtongue]] with false promises of Éowyn — until Wormtongue snapped upon Bag End’s doorstep.'
        }
      },
      {
        id: 'el-lst-treebeard',
        type: 'dndEdge',
        source: 'lst-treebeard',
        target: 'lst-saruman',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Drowned Smelters & Caged Wizard',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Heedless axe-fires on Fangorn’s borders woke [[Treebeard & The Ents of Fangorn|Treebeard]] to smash Isengard’s ring wall flat.'
        }
      }
    ]
  },

  // ==========================================================================
  // DENETHOR 1: STEWARD OF THE WHITE TOWER (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-denethor-steward': {
    id: 'sub-lotr-denethor-steward',
    title: 'I. Denethor II — Watchful Shield of Gondor',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lds-denethor',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Steward Denethor II',
          entityType: 'NPC',
          linkedEntityId: 'lotr-denethor',
          shape: 'default',
          baseScale: 1.08,
          povNotes: 'Noble, high-born Ruling Steward carrying long memories of Númenor — guarding Gondor’s frontier against the East.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'lds-minas',
        type: 'entity',
        position: { x: 80, y: 355 },
        data: {
          label: 'Minas Tirith (White City)',
          entityType: 'Location',
          linkedEntityId: 'lotr-minas-tirith',
          shape: 'default',
          portrait: MINAS_TIRITH_CARD_ART,
          portraitMode: 'card',
          povNotes: 'Held Osgiliath crossings and Rammas Echor outer rings through years of darkening war.'
        }
      },
      {
        id: 'lds-boromir',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Boromir of Gondor',
          entityType: 'PC',
          linkedEntityId: 'lotr-boromir',
          shape: 'default',
          povNotes: 'Eldest son and banner-champion sent Northward upon dream-warnings.'
        }
      },
      {
        id: 'lds-faramir',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default',
          povNotes: 'Scholar-captain leading Ithilien Rangers beneath Gondor’s shadow.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lds-minas',
        type: 'dndEdge',
        source: 'lds-denethor',
        target: 'lds-minas',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Holds White Rod Until King Returns',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Sitting below the empty King’s throne upon a black stone chair, [[Steward Denethor II|Denethor]] ruled [[Minas Tirith (White City)|Gondor]] with iron vigilance.',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: 165,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lds-boromir',
        type: 'dndEdge',
        source: 'lds-denethor',
        target: 'lds-boromir',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Favored Captain of White Tower',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'To [[Steward Denethor II|Denethor]], warrior-son [[Boromir of Gondor]] embodied every fierce hope of the West.'
        }
      },
      {
        id: 'el-lds-faramir',
        type: 'dndEdge',
        source: 'lds-denethor',
        target: 'lds-faramir',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Grudged Wizard’s Gentle Pupil',
          color: '#64748b',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Wounded by [[Faramir of Ithilien]]’s reverence for Gandalf, the Steward coldly weighed his surviving son’s worth.'
        }
      }
    ]
  },

  // ==========================================================================
  // DENETHOR 2: ANOR-STONE DESPAIR & RATH DINEN PYRE (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-denethor-palantir': {
    id: 'sub-lotr-denethor-palantir',
    title: 'II. The Anor-Stone — Poisoned Sight & Pyre',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'ldp-denethor',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Steward Denethor II',
          entityType: 'NPC',
          linkedEntityId: 'lotr-denethor',
          shape: 'default',
          baseScale: 1.08,
          dmNotes: 'Unlike Saruman he resisted Sauron’s will in the Anor-stone — yet Sauron filtered every vision toward hopelessness until pride snapped into madness.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-anor-stone',
              side: 'right',
              offset: 0.5,
              label: 'Anor Stone',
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
        id: 'ldp-palantir',
        type: 'entity',
        position: { x: 1320, y: 395 },
        data: {
          label: 'DM Secret: The Palantír Network',
          entityType: 'Item',
          linkedEntityId: 'lotr-secret-palantir',
          shape: 'sticky',
          entityWidth: 280,
          isHidden: true,
          dmNotes: 'Secretly gripped in the topmost White Tower chamber — showing black Corsair sails before Aragorn captured them!'
        }
      },
      {
        id: 'ldp-sauron',
        type: 'entity',
        position: { x: 1205, y: 155 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Aged Denethor prematurely by forcing terrible duels of will across Ithil and Anor stones.'
        }
      },
      {
        id: 'ldp-faramir',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default',
          dmNotes: 'Do you wish our places exchanged? Sent to fatal Osgiliath retreat and laid still-breathing upon an oil pyre.'
        }
      },
      {
        id: 'ldp-gandalf',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Rescued Faramir as Denethor clasped the glowing Anor-stone inside burning Rath Dínen!'
        }
      }
    ],
    edges: [
      {
        id: 'el-ldp-anor',
        type: 'dndEdge',
        source: 'ldp-denethor',
        target: 'ldp-palantir',
        sourceHandle: 'p-anor-stone',
        targetHandle: 'l',
        data: {
          label: 'Contested Secret Stone Alone',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'Every night in his locked pinnacle, [[Steward Denethor II|Denethor]] wrestled the dark crystal until grief over Boromir shattered his poise.',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#dc2626', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -545,
              offsetY: 285,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-ldp-sauron-meta',
        type: 'dndEdge',
        source: 'ldp-sauron',
        target: 'proxy-el-ldp-anor',
        sourceHandle: 'bl',
        targetHandle: 'target',
        data: {
          label: 'Curated Visions of Unbeatable Doom',
          color: '#dc2626',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Unable to bend Denethor into treason, [[Sauron the Dark Lord]] showed only half-truths magnifying hopeless Mordor odds.'
        }
      },
      {
        id: 'el-ldp-faramir',
        type: 'dndEdge',
        source: 'ldp-denethor',
        target: 'ldp-faramir',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Ordered Fatal Causeway & Pyre',
          color: '#e11d48',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Believing all lost, Denethor bore wounded [[Faramir of Ithilien]] into the silent Stewards’ tomb with torch and oil.'
        }
      },
      {
        id: 'el-ldp-gandalf',
        type: 'dndEdge',
        source: 'ldp-gandalf',
        target: 'ldp-denethor',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Refused Kingly Supplanter',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'I will not be your dotard to be set down as a steward of no account! Denethor broke his white rod inside flames.'
        }
      }
    ]
  },

  // ==========================================================================
  // SAURON 1: EYE OF BARAD-DUR (MODERN · DM-ONLY)
  // ==========================================================================
  'sub-lotr-sauron-eye': {
    id: 'sub-lotr-sauron-eye',
    title: 'I. Dark Tower of Barad-dûr — Lidless Eye',
    canvasTheme: 'modern',
    playerVisible: false,
    nodes: [
      {
        id: 'lse-sauron',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          dmNotes: 'Lord of the Rings, rebuilding Barad-dûr’s dark iron towers while hunting one lost band of gold across Middle-earth.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-barad-eye',
              side: 'top',
              offset: 0.28,
              label: 'Dark Eye',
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
        id: 'lse-witchking',
        type: 'entity',
        position: { x: 140, y: 155 },
        data: {
          label: 'Witch-king of Angmar',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-witch-king',
          shape: 'oval',
          portrait: WITCH_KING_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Chief of the Nine Slaves — enslaved totally through the Nine Rings of Mortal Men.'
        }
      },
      {
        id: 'lse-saruman',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Saruman of Many Colours',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-saruman',
          shape: 'oval',
          portrait: SARUMAN_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Valued only as useful hound until Pipe-weed shipments proved Saruman was playing double!'
        }
      },
      {
        id: 'lse-ring',
        type: 'entity',
        position: { x: 1185, y: 365 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          dmNotes: 'Contains the better part of his ancient Maia power — bound to his tower foundations.'
        }
      },
      {
        id: 'lse-blackgate',
        type: 'entity',
        position: { x: 640, y: 715 },
        data: {
          label: 'The Black Gate (Morannon)',
          entityType: 'Location',
          linkedEntityId: 'lotr-black-gate',
          shape: 'default',
          povNotes: 'Vast orc-armies gathered from Harad, Rhûn, and Minas Morgul awaiting the final crush of Gondor.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lse-nine',
        type: 'dndEdge',
        source: 'lse-sauron',
        target: 'lse-witchking',
        sourceHandle: 'p-barad-eye',
        targetHandle: 'br',
        data: {
          label: 'Enslaved Nine Ringwraiths',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Deadliest servants of Barad-dûr, [[Witch-king of Angmar|the Nine]] cannot resist one command of the Dark Lord’s will.'
        }
      },
      {
        id: 'el-lse-saruman',
        type: 'dndEdge',
        source: 'lse-sauron',
        target: 'lse-saruman',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Dominated Rival Wizard',
          color: '#a855f7',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Laughing behind the Orthanc stone, [[Sauron the Dark Lord]] let [[Saruman of Many Colours|Saruman]] exhaust Rohan before planning his ruin.'
        }
      },
      {
        id: 'el-lse-ring',
        type: 'dndEdge',
        source: 'lse-sauron',
        target: 'lse-ring',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Foundation of His Very Being',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'Cruelty, malice, and will to dominate all life — bound eternally to Barad-dûr’s survival.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#dc2626', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 110,
              offsetY: 215,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lse-gate',
        type: 'dndEdge',
        source: 'lse-sauron',
        target: 'lse-blackgate',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Swept Legions Out From Ash',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Through [[The Black Gate (Morannon)|Morannon]] poured armies tenfold greater than Gondor could muster.'
        }
      },
      {
        id: 'el-lse-gate-meta',
        type: 'dndEdge',
        source: 'lse-blackgate',
        target: 'proxy-el-lse-ring',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Empty Gorgoroth Waited For Ringlord',
          color: '#eab308',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Expecting a human general to declare the Ring, Sauron stripped inner Gorgoroth of patrols to amass before [[The Black Gate (Morannon)|Morannon]].'
        }
      }
    ]
  },

  // ==========================================================================
  // SAURON 2: THE UNIMAGINED BLIND SPOT (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-sauron-blindspot': {
    id: 'sub-lotr-sauron-blindspot',
    title: 'II. The Fatal Blind Spot — Destruction Unimagined',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lsb-sauron',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          dmNotes: 'Measuring all hearts by his own lust for mastery, the Wise knew he could never conceive anyone seeking to unmake his Ring.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-blind-pride',
              side: 'right',
              offset: 0.5,
              label: 'Fatal Blind Spot',
              shape: 'diamond',
              color: '#38bdf8',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lsb-secret-quest',
        type: 'entity',
        position: { x: 1350, y: 395 },
        data: {
          label: 'DM Secret: Destruction Unimagined by Sauron',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-ring-quest',
          shape: 'sticky',
          entityWidth: 315,
          isHidden: true,
          dmNotes: 'That we should wish to cast it down — into that thought his terrible mind never once entered until Frodo claimed it!'
        }
      },
      {
        id: 'lsb-aragorn',
        type: 'entity',
        position: { x: 120, y: 205 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Baiting the trap: made Sauron certain the proud new Ringlord was marching openly to Morannon.'
        }
      },
      {
        id: 'lsb-frodo',
        type: 'entity',
        position: { x: 120, y: 595 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Two ragged hobbits crawling unnoticed right past empty Gorgoroth camps toward Fire.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lsb-blind',
        type: 'dndEdge',
        source: 'lsb-sauron',
        target: 'lsb-secret-quest',
        sourceHandle: 'p-blind-pride',
        targetHandle: 'l',
        data: {
          label: 'Unable to Conceive Mercy or Renunciation',
          color: '#38bdf8',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Leaving the Sammath Naur fissure unguarded exposed the single catastrophic flaw of Barad-dûr’s omnipotent pride.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#f59e0b', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 110,
              offsetY: 205,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lsb-aragorn',
        type: 'dndEdge',
        source: 'lsb-aragorn',
        target: 'lsb-sauron',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Monopolized Lidless Eye At Morannon',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Stung by Andúril in the stone, Barad-dûr locked its entire gaze upon [[Aragorn (Strider / King Elessar)|Aragorn]]’s thin vanguard.'
        }
      },
      {
        id: 'el-lsb-frodo',
        type: 'dndEdge',
        source: 'lsb-frodo',
        target: 'lsb-sauron',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Suddenly Pierced In Moment of Claim',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'When Frodo at last whispered Claim, the whole magnitude of his folly exploded upon Sauron’s awareness too late.'
        }
      }
    ]
  },

  // ==========================================================================
  // THE ONE RING 1: LORE OF THE RINGS (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-ring-lore': {
    id: 'sub-lotr-ring-lore',
    title: 'I. One Ring to Rule Them All — Forging & Song',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lrl-ring',
        type: 'entity',
        position: { x: 640, y: 365 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          baseScale: 1.05,
          publicNotes: 'Three Rings for the Elven-kings under the sky, Seven for the Dwarf-lords, Nine for Mortal Men, One for the Dark Lord.',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -85,
              offsetY: -275,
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
              id: 'p-ruling-gold',
              side: 'bottom',
              offset: 0.72,
              label: 'Master Gold',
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
        id: 'lrl-sauron',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Forged in secret upon Orodruin’s fires to dominate every other Great Ring.'
        }
      },
      {
        id: 'lrl-gollum',
        type: 'entity',
        position: { x: 140, y: 605 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Held Isildur’s Bane in cold cavern darkness for nearly five centuries.'
        }
      },
      {
        id: 'lrl-frodo',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Chosen custodian carrying the Master Ring from hobbit-holes toward fire.'
        }
      },
      {
        id: 'lrl-galadriel',
        type: 'entity',
        position: { x: 1185, y: 690 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          povNotes: 'Kept the Elven Three hidden — though if the One falls, Lórien’s timeless song fades into history.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lrl-sauron',
        type: 'dndEdge',
        source: 'lrl-sauron',
        target: 'lrl-ring',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Poured Malice & Mastery Into Gold',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          publicNotes: 'In Second Age Mount Doom, [[Sauron the Dark Lord]] poured his own native strength into the Master Ring.'
        }
      },
      {
        id: 'el-lrl-gollum',
        type: 'dndEdge',
        source: 'lrl-ring',
        target: 'lrl-gollum',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Slipping Away In Dark Tunnels',
          color: '#818cf8',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Wishing to return to its master, the Ring slipped off [[Gollum / Sméagol]]’s finger to be picked up by Bilbo Baggins!'
        }
      },
      {
        id: 'el-lrl-frodo',
        type: 'dndEdge',
        source: 'lrl-ring',
        target: 'lrl-frodo',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Grows Heavier Each Mile East',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Drawn southward like iron toward magnet, [[The One Ring (Isildur\'s Bane)|the Ring]] strained [[Frodo Baggins (Ring-bearer)|Frodo]]’s spirit.',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#dc2626', size: 'sm', visibility: 'public' }
          ]
        }
      },
      {
        id: 'el-lrl-galadriel',
        type: 'dndEdge',
        source: 'lrl-ring',
        target: 'lrl-galadriel',
        sourceHandle: 'p-ruling-gold',
        targetHandle: 'tl',
        data: {
          label: 'Bound Unto Fate of Three Rings',
          color: '#38bdf8',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Whether destroyed or reclaimed, [[The One Ring (Isildur\'s Bane)|the One]] decrees the end of [[Lady Galadriel (Nenya)|Galadriel]]’s Third Age realm.',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -545,
              offsetY: 235,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lrl-sauron-meta',
        type: 'dndEdge',
        source: 'lrl-sauron',
        target: 'proxy-el-lrl-frodo',
        sourceHandle: 'r',
        targetHandle: 'target',
        data: {
          label: 'Pulls Back Toward Orodruin Fire',
          color: '#dc2626',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lrl-sm', x: 1020, y: 125 }],
          publicNotes: 'Every stride closer to Gorgoroth woke [[Sauron the Dark Lord]]’s hungry call inside Frodo’s bronze chain.'
        }
      }
    ]
  },

  // ==========================================================================
  // THE ONE RING 2: CORRUPTION & TEMPTATION WEB (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-ring-corruption': {
    id: 'sub-lotr-ring-corruption',
    title: 'II. Anatomy of Temptation — Will & Illusion',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lrc-ring',
        type: 'entity',
        position: { x: 640, y: 365 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          baseScale: 1.05,
          dmNotes: 'Mirrors each heart’s loftiest virtue into tyrannical hunger — gardening for Sam, Gondor’s armies for Boromir, beauty for Galadriel.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -275,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'lrc-boromir',
        type: 'entity',
        position: { x: 140, y: 185 },
        data: {
          label: 'Boromir of Gondor',
          entityType: 'PC',
          linkedEntityId: 'lotr-boromir',
          shape: 'default',
          dmNotes: 'Fell fastest because desperation for Minas Tirith’s safety left an open gate.'
        }
      },
      {
        id: 'lrc-sam',
        type: 'entity',
        position: { x: 140, y: 605 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Saw himself turning Gorgoroth into flowers — then laughed off the delusion with plain hobbit sense.'
        }
      },
      {
        id: 'lrc-faramir',
        type: 'entity',
        position: { x: 1185, y: 185 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default',
          dmNotes: 'Not even if I found it on the highway would I take it — purest mortal refusal beside Aragorn.'
        }
      },
      {
        id: 'lrc-frodo',
        type: 'entity',
        position: { x: 1185, y: 605 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Endured further than any mortal could — breaking only at the exact threshold where power peaks infinitely.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lrc-boromir',
        type: 'dndEdge',
        source: 'lrc-ring',
        target: 'lrc-boromir',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Weaponized Gondor’s Despair',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Promised armies rallying behind White Banners to overwhelm Mordor — shattering Fellowship unity at Amon Hen.'
        }
      },
      {
        id: 'el-lrc-sam',
        type: 'dndEdge',
        source: 'lrc-ring',
        target: 'lrc-sam',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Offered Samwise the Great Garden',
          color: '#10b981',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Because [[Samwise Gamgee]] wanted only one backyard garden to tend with his own two hands, the illusion collapsed cleanly.'
        }
      },
      {
        id: 'el-lrc-faramir',
        type: 'dndEdge',
        source: 'lrc-ring',
        target: 'lrc-faramir',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Spurned Beneath Falling Water',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: '[[Faramir of Ithilien]] valued beauty and wisdom above glory by weapon, letting the Ring pass East un-touched.'
        }
      },
      {
        id: 'el-lrc-frodo',
        type: 'dndEdge',
        source: 'lrc-ring',
        target: 'lrc-frodo',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Claimed Master At Zero Distance',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'Where Sauron forged it, the Ring’s gravity became total — proving no mortal could willingly toss it into Sammath Naur.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -545,
              offsetY: 255,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      }
    ]
  },

  // ==========================================================================
  // SPOTLIGHT 4: EOWYN — NO LIVING MAN PROPHECY (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-eowyn': {
    id: 'sub-lotr-eowyn',
    title: 'Éowyn — Dernhelm & No Living Man Prophecy',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'leo-eowyn',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Éowyn, Shieldmaiden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-eowyn',
          shape: 'oval',
          entityWidth: 275,
          baseScale: 1.08,
          dmNotes: 'But no living man am I! Riding masked as Dernhelm with Merry upon Windfola, she hewed down fell beast and Angmar Captain alike.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-dernhelm-helm',
              side: 'right',
              offset: 0.5,
              label: 'Dernhelm Strike',
              shape: 'diamond',
              color: '#f59e0b',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'leo-witchking',
        type: 'entity',
        position: { x: 1380, y: 395 },
        data: {
          label: 'Witch-king of Angmar',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-witch-king',
          shape: 'oval',
          portrait: WITCH_KING_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Glorfindel foretold a thousand years prior: Not by the hand of man will he fall!'
        }
      },
      {
        id: 'leo-theoden',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'King Théoden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-theoden',
          shape: 'oval',
          povNotes: 'Fell beneath Snowmane upon Pelennor — shielded unto his last breath by his niece.'
        }
      },
      {
        id: 'leo-merry',
        type: 'entity',
        position: { x: 640, y: 715 },
        data: {
          label: 'Merry & Pippin (Halfling Thains)',
          entityType: 'PC',
          linkedEntityId: 'lotr-merry-pippin',
          shape: 'default',
          entityWidth: 270,
          povNotes: 'Meriadoc crept beneath her cloak — driving a Barrow-blade straight through Nazgûl sinew!'
        }
      },
      {
        id: 'leo-faramir',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default',
          dmNotes: 'In the Houses of Healing, the cold shieldmaiden’s war-winter thawed beside Ithilien’s gentle captain.'
        }
      }
    ],
    edges: [
      {
        id: 'el-leo-strike',
        type: 'dndEdge',
        source: 'leo-eowyn',
        target: 'leo-witchking',
        sourceHandle: 'p-dernhelm-helm',
        targetHandle: 'l',
        data: {
          label: 'Shattered Crown of Angmar',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Between iron mace blows shattering her shield-arm, [[Éowyn, Shieldmaiden of Rohan|Éowyn]] drove her bright sword between crown and mantle.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 165,
              offsetY: -315,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-leo-merry-meta',
        type: 'dndEdge',
        source: 'leo-merry',
        target: 'proxy-el-leo-strike',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Barrow-Blade Broke Undead Spell',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-leo-mm', x: 935, y: 595 }],
          dmNotes: 'Westernesse runes forged against Angmar severed the Wraith’s invulnerability an instant before Éowyn’s fatal blow.'
        }
      },
      {
        id: 'el-leo-theoden',
        type: 'dndEdge',
        source: 'leo-eowyn',
        target: 'leo-theoden',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Shielded Fallen King At Dawn',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Rather than linger behind golden bars, Dernhelm rode beside [[King Théoden of Rohan]] into glory.'
        }
      },
      {
        id: 'el-leo-faramir',
        type: 'dndEdge',
        source: 'leo-eowyn',
        target: 'leo-faramir',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Healed Beneath White City Sun',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'I will be a shieldmaiden no longer, nor vie with the great Riders — choosing healing and Ithilien’s green hills beside [[Faramir of Ithilien|Faramir]].'
        }
      }
    ]
  },

  // ==========================================================================
  // LEVEL 2 INCEPTION: CIRITH UNGOL & SHELOB'S LAIR (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-cirith-ungol': {
    id: 'sub-lotr-cirith-ungol',
    title: "L2. Cirith Ungol — Shelob's Lair & Tower Rescue",
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lcu-shelob',
        type: 'entity',
        position: { x: 640, y: 365 },
        data: {
          label: 'Shelob of Torech Ungol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-shelob',
          shape: 'default',
          entityWidth: 265,
          portrait: SHELOB_LAIR_CARD_ART,
          portraitMode: 'card',
          baseScale: 1.05,
          dmNotes: 'Last child of Ungoliant — bloated, venomous, older than Sauron’s walls — felled from underneath by Samwise Gamgee’s desperate thrust.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -275,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-ungoliant-brood',
              side: 'left',
              offset: 0.45,
              label: 'Dark Web',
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
        id: 'lcu-gollum',
        type: 'entity',
        position: { x: 140, y: 185 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Guided the Ring-bearers into darkness expecting Her to spit the Ring back out upon gnawed bones.'
        }
      },
      {
        id: 'lcu-sam',
        type: 'entity',
        position: { x: 140, y: 605 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Let him go, you filth! Wounded Shelob horribly with Sting and Star-glass, then stormed the Orc Tower!'
        }
      },
      {
        id: 'lcu-frodo',
        type: 'entity',
        position: { x: 1185, y: 185 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Stung and bound in spider-cord; stripped by Orcs and rescued cleanly by Sam before Barad-dûr learned.'
        }
      },
      // LEVEL-3 INCEPTION BRIDGE NODE -> sub-lotr-cracks-of-doom!
      {
        id: 'lcu-doom-gate',
        type: 'entity',
        position: { x: 1185, y: 580 },
        data: {
          label: 'Mount Doom (Cracks of Doom)',
          entityType: 'Location',
          linkedEntityId: 'lotr-mount-doom',
          subMapId: 'sub-lotr-cracks-of-doom',
          shape: 'default',
          entityWidth: 275,
          portrait: MOUNT_DOOM_CARD_ART,
          portraitMode: 'card',
          isHidden: true,
          statusIcons: ['Flame', 'Compass'],
          dmNotes: 'Level-3 Inception Dive: Escaping Cirith Ungol Tower in Orc armor toward Sammath Naur and Eru’s Providence.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lcu-gollum',
        type: 'dndEdge',
        source: 'lcu-gollum',
        target: 'lcu-shelob',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Broke Oath Into Tunnel Trap',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Leading hobbits straight through the stinking lair, [[Gollum / Sméagol]] bowed before Her hunger.'
        }
      },
      {
        id: 'el-lcu-sam',
        type: 'dndEdge',
        source: 'lcu-sam',
        target: 'lcu-shelob',
        sourceHandle: 'tr',
        targetHandle: 'p-ungoliant-brood',
        data: {
          label: 'Blinded Eyes With Phial & Sting',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'A small gardener drove the terror of Beleriand howling backward down her black tunnel.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 65,
              offsetY: 220,
              width: 415,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lcu-frodo',
        type: 'dndEdge',
        source: 'lcu-shelob',
        target: 'lcu-frodo',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Poisoned Sting Before Sam Rescued',
          color: '#e11d48',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Mithril saved Frodo’s chest from Orc spears while Sam wore the Ring briefly at the Orc-tower threshold.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#f97316', size: 'sm', visibility: 'dm' }
          ]
        }
      },
      {
        id: 'el-lcu-escape',
        type: 'dndEdge',
        source: 'lcu-frodo',
        target: 'lcu-doom-gate',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Marched Eastward Across Gorgoroth',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Clad in ragged Orc gear beneath choking ash, [[Frodo Baggins (Ring-bearer)|Frodo]] and [[Samwise Gamgee|Sam]] climbed Orodruin.'
        }
      },
      {
        id: 'el-lcu-escape-meta',
        type: 'dndEdge',
        source: 'lcu-doom-gate',
        target: 'proxy-el-lcu-frodo',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Tower Shagrat Squabble Freed Escape',
          color: '#eab308',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Gorbag and Shagrat’s orc civil war inside Cirith Ungol cleared the stairs for [[Samwise Gamgee|Sam]] to rescue Frodo untouched.'
        }
      }
    ]
  },

  // ==========================================================================
  // LEVEL 3 INCEPTION: CRACKS OF DOOM (ARCANE · DM-ONLY -> L4 FOURTH AGE!)
  // ==========================================================================
  'sub-lotr-cracks-of-doom': {
    id: 'sub-lotr-cracks-of-doom',
    title: 'L3. Sammath Naur — Cracks of Doom & Unmaking',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lcd-doom',
        type: 'entity',
        position: { x: 640, y: 365 },
        data: {
          label: 'Mount Doom (Cracks of Doom)',
          entityType: 'Location',
          linkedEntityId: 'lotr-mount-doom',
          shape: 'default',
          entityWidth: 275,
          portrait: MOUNT_DOOM_CARD_ART,
          portraitMode: 'card',
          baseScale: 1.05,
          isHidden: true,
          dmNotes: 'Where Sauron forged the Ring — and where Gollum’s final lunge unmade Barad-dûr, Nazgûl, and the Three Rings’ anchor in one white roar.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -275,
              width: 430,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-sammath-naur',
              side: 'left',
              offset: 0.45,
              label: 'Fire Brink',
              shape: 'diamond',
              color: '#f97316',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lcd-frodo',
        type: 'entity',
        position: { x: 140, y: 185 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Claimed it at the edge — redeemed only because Mercy kept Gollum breathing.'
        }
      },
      {
        id: 'lcd-gollum',
        type: 'entity',
        position: { x: 140, y: 605 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Bit finger clean off, screamed Precious, and toppled directly into molten fire!'
        }
      },
      {
        id: 'lcd-sauron',
        type: 'entity',
        position: { x: 1185, y: 185 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          dmNotes: 'Reduced instantly to a harmless shadow-cloud blown away by Western wind — Barad-dûr shattered!'
        }
      },
      // LEVEL-4 INCEPTION BRIDGE NODE -> sub-lotr-fourth-age!!
      {
        id: 'lcd-fourth-age-gate',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'DM Secret: Sharkey & Fourth Age Renewal',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-scouring',
          subMapId: 'sub-lotr-fourth-age',
          shape: 'sticky',
          entityWidth: 305,
          isHidden: true,
          statusIcons: ['Sparkles', 'Crown'],
          dmNotes: 'Level-4 Inception Epilogue: Cormallen Field, Coronation of King Elessar, Scouring of the Shire & Grey Havens!'
        }
      }
    ],
    edges: [
      {
        id: 'el-lcd-frodo',
        type: 'dndEdge',
        source: 'lcd-frodo',
        target: 'lcd-doom',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Put On Ring At Fire Brink',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Unable to willingly destroy it, [[Frodo Baggins (Ring-bearer)|Frodo]] chose mastery — triggering Sauron’s sudden terror.'
        }
      },
      {
        id: 'el-lcd-gollum',
        type: 'dndEdge',
        source: 'lcd-gollum',
        target: 'lcd-doom',
        sourceHandle: 'tr',
        targetHandle: 'p-sammath-naur',
        data: {
          label: 'Precious! Fell Into Magma Womb',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Screaming with mad joy over his stolen prize, [[Gollum / Sméagol]] plunged down — unmaking the Ring in flame.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 65,
              offsetY: 220,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lcd-sauron',
        type: 'dndEdge',
        source: 'lcd-doom',
        target: 'lcd-sauron',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Shattered Barad-dûr & Eight Nazgûl',
          color: '#eab308',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'As Sammath Naur erupted, Eagles descended to lift two hobbits clear while Mordor’s dark towers collapsed.'
        }
      },
      {
        id: 'el-lcd-fourth',
        type: 'dndEdge',
        source: 'lcd-doom',
        target: 'lcd-fourth-age-gate',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Dawn of the Fourth Age',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'With the Dark Lord unmade, the Third Age closed into Cormallen’s songs and Westward Ships.'
        }
      },
      {
        id: 'el-lcd-frodo-meta',
        type: 'dndEdge',
        source: 'lcd-frodo',
        target: 'proxy-el-lcd-gollum',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Claiming Woke Sauron · Pity Saved',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lcd-fm', x: 350, y: 465 }],
          dmNotes: 'Only when Frodo put on the Ring did Barad-dûr comprehend its doom — an instant before [[Gollum / Sméagol]]’s oath-curse snapped shut.'
        }
      }
    ]
  },

  // ==========================================================================
  // LEVEL 4 INCEPTION: CORMALLEN, SCOURING & FOURTH AGE (PARCHMENT · DM-ONLY)
  // ==========================================================================
  'sub-lotr-fourth-age': {
    id: 'sub-lotr-fourth-age',
    title: 'L4. Epilogue — Cormallen, Scouring & Fourth Age',
    canvasTheme: 'parchment',
    playerVisible: false,
    nodes: [
      {
        id: 'lfa-renewal',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'DM Secret: Sharkey & Fourth Age Renewal',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-scouring',
          shape: 'sticky',
          entityWidth: 305,
          isHidden: true,
          baseScale: 1.06,
          dmNotes: 'Homeward hobbits swept Sharkey’s ruffians clean at Bywater before white ships carried the Elder Kindred beyond Sea.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 435,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-fourth-dawn',
              side: 'left',
              offset: 0.55,
              label: 'New Age',
              shape: 'diamond',
              color: '#10b981',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lfa-aragorn',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Knelt before four little Shire travelers on Cormallen Field: My friends, you bow to no one.'
        }
      },
      {
        id: 'lfa-merry-pippin',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Merry & Pippin (Halfling Thains)',
          entityType: 'PC',
          linkedEntityId: 'lotr-merry-pippin',
          shape: 'default',
          entityWidth: 270,
          povNotes: 'Horn-call of Buckland roused every hobbit-village at Bywater — ending Sharkey without Frodo drawing a blade.'
        }
      },
      {
        id: 'lfa-sam',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Blessed every Shire sapling with Lórien dust until 1420 bloomed with golden Mallorn and Elanor!'
        }
      },
      {
        id: 'lfa-havens',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'The Grey Havens (Mithlond)',
          entityType: 'Location',
          linkedEntityId: 'lotr-grey-havens',
          shape: 'arch',
          entityWidth: 270,
          isHidden: true,
          povNotes: 'Silver ship crossed the straight road West — closing the Red Book of Westmarch at last.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lfa-aragorn',
        type: 'dndEdge',
        source: 'lfa-aragorn',
        target: 'lfa-renewal',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Restored Reunited Kingdoms & Shire Peace',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'King Elessar forbade any Big Folk from entering the Shire Free Land under ancient Crown decree.'
        }
      },
      {
        id: 'el-lfa-bywater',
        type: 'dndEdge',
        source: 'lfa-merry-pippin',
        target: 'lfa-renewal',
        sourceHandle: 'tr',
        targetHandle: 'p-fourth-dawn',
        data: {
          label: 'Battle of Bywater Cast Out Sharkey',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Returned as tall seasoned captains of Rohan and Gondor, [[Merry & Pippin (Halfling Thains)|Merry & Pippin]] led Shire-folk to victory.',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#eab308', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 65,
              offsetY: 230,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lfa-sam',
        type: 'dndEdge',
        source: 'lfa-renewal',
        target: 'lfa-sam',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Golden Year of Shire Blossom',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Replanted with Galadriel’s silver seed-box, [[Samwise Gamgee]] raised a golden Mallorn where the felled Party Tree once stood.'
        }
      },
      {
        id: 'el-lfa-havens',
        type: 'dndEdge',
        source: 'lfa-renewal',
        target: 'lfa-havens',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Three Rings & Bearers Sail West',
          color: '#a855f7',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'With Frodo, Bilbo, Gandalf, Elrond, and Galadriel departing [[The Grey Havens (Mithlond)|Mithlond]], the Dominion of Men began.'
        }
      },
      {
        id: 'el-lfa-aragorn-meta',
        type: 'dndEdge',
        source: 'lfa-aragorn',
        target: 'proxy-el-lfa-bywater',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Free Land Ban Protected Hobbit Peace',
          color: '#eab308',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'King Elessar’s royal decree sealed Hobbiton’s borders forever once Bywater’s ruffians were broken.'
        }
      }
    ]
  }
}
