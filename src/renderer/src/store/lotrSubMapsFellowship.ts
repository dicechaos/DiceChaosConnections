import { SubMapDocument } from '../types'
import {
  ARAGORN_TOKEN_ART,
  FRODO_TOKEN_ART,
  GANDALF_TOKEN_ART,
  GIMLI_TOKEN_ART,
  GOLLUM_TOKEN_ART,
  KHAZAD_DUM_CARD_ART,
  LEGOLAS_TOKEN_ART,
  MINAS_TIRITH_CARD_ART,
  MOUNT_DOOM_CARD_ART,
  ONE_RING_CARD_ART,
  PELENNOR_CARD_ART,
  SAM_TOKEN_ART,
  SARUMAN_TOKEN_ART,
  SAURON_TOKEN_ART,
  SHELOB_LAIR_CARD_ART,
  SHIRE_BANNER_ART,
  WITCH_KING_TOKEN_ART
} from './lotrArt'

/**
 * 16 Hero & Character Multi-POV Sub-Maps for Lord of the Rings:
 *   - Frodo Baggins (4): Shire (Pub) -> Burden of the Ring (Pub) -> Shadow of Mordor (Priv -> L2 Inception) -> Grey Havens (Priv)
 *   - Aragorn (3): Strider (Pub) -> Paths of the Dead (Priv) -> King Elessar (Priv)
 *   - Gandalf (3): The Grey Pilgrim (Pub) -> Flame of Anor / Khazad-dum (Priv) -> Gandalf the White (Priv)
 *   - Gollum / Smeagol (3): Stoor of the River (Pub) -> Slinker & Stinker (Priv) -> Orodruin Fate (Priv)
 *   - Hero Spotlights (3): Samwise Gamgee (Pub), Boromir of Gondor (Priv), Lady Galadriel (Pub)
 */
export const LOTR_FELLOWSHIP_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // FRODO 1: FRODO OF THE SHIRE — COMFORT, PITY & INHERITANCE (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-frodo-shire': {
    id: 'sub-lotr-frodo-shire',
    title: 'I. Frodo of Bag End — Heritage & Quiet West',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lfs-grp',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Quiet Shire — Hills, Hearths & Unsuspected Peril',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1580,
          groupHeight: 880,
          hasBackground: true,
          groupColor: 'emerald',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupIcon: 'Compass',
          groupHeaderAlign: 'center',
          portrait: SHIRE_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Concerning Hobbits · Before the Black Riders Crossed the Brandywine',
          publicNotes:
            'In a green fold of the West, [[Frodo Baggins (Ring-bearer)|Frodo]] inherited Uncle Bilbo’s books, elven maps, and a strange golden heirloom whose shadow no hobbit could yet fathom.\n— Red Book of Westmarch, Prologue'
        }
      },
      {
        id: 'lfs-frodo',
        type: 'entity',
        position: { x: 640, y: 585 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          statusIcons: ['Shield', 'Compass'],
          povNotes:
            'Left warm hearthsmoke on [[Bag End & The Shire|Bag End]] hoping to save green fields I might never walk cleanly again.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: 530,
              offsetY: -125,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'left', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-hobbit-heir',
              side: 'top',
              offset: 0.5,
              label: 'Bag End Heir',
              shape: 'diamond',
              color: '#10b981',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lfs-bagend',
        type: 'entity',
        position: { x: 640, y: 175 },
        data: {
          label: 'Bag End & The Shire',
          entityType: 'Location',
          linkedEntityId: 'lotr-bag-end',
          shape: 'default',
          entityWidth: 265,
          povNotes: 'Under the Hill stood Bilbo’s red-bound journals, brass maps of Dale, and a locked brass coffer.'
        }
      },
      {
        id: 'lfs-sam',
        type: 'entity',
        position: { x: 145, y: 205 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Trimmed Bag End’s borders and eavesdropped beneath the parlor window until caught by Gandalf.'
        }
      },
      {
        id: 'lfs-merry-pippin',
        type: 'entity',
        position: { x: 145, y: 745 },
        data: {
          label: 'Merry & Pippin (Halfling Thains)',
          entityType: 'PC',
          linkedEntityId: 'lotr-merry-pippin',
          shape: 'default',
          entityWidth: 270,
          povNotes: 'Conspirators who saw through Frodo’s quiet selling of Bag End and insisted on walking into the Old Forest.'
        }
      },
      {
        id: 'lfs-gandalf',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Old conjurer of summer fireworks turned grave counselor beside a glowing hearth fire.'
        }
      },
      {
        id: 'lfs-ring',
        type: 'entity',
        position: { x: 1185, y: 695 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          povNotes: 'Warm unmarred gold when drawn from the hearth — blazing with fiery Elven letters of Mordor.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lfs-bagend',
        type: 'dndEdge',
        source: 'lfs-bagend',
        target: 'lfs-frodo',
        sourceHandle: 'b',
        targetHandle: 'p-hobbit-heir',
        data: {
          label: 'Adopted Orphan of the Hill',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes:
            'After his parents drowned on the Brandywine, Bilbo brought [[Frodo Baggins (Ring-bearer)|Frodo]] beneath the Hill as chosen heir.\n— Red Book of Westmarch, Ch. I',
          labelPorts: [
            { id: 'target', side: 'right', offset: 0.5, shape: 'diamond', color: '#f59e0b', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: 425,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lfs-gandalf-meta',
        type: 'dndEdge',
        source: 'lfs-gandalf',
        target: 'proxy-el-lfs-bagend',
        sourceHandle: 'l',
        targetHandle: 'target',
        data: {
          label: 'Tossed Heirloom Into Fire',
          color: '#f59e0b',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lfs-gm', x: 960, y: 315 }],
          publicNotes:
            'By testing Bilbo’s heirloom in Bag End’s coals, [[Gandalf the Grey / White|Gandalf]] turned a peaceful hobbit adoption into Middle-earth’s greatest errand.'
        }
      },
      {
        id: 'el-lfs-sam',
        type: 'dndEdge',
        source: 'lfs-sam',
        target: 'lfs-frodo',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Sworn Gardener & Companion',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Commanded never to leave his master’s side, [[Samwise Gamgee]] wept and smiled together at being chosen.'
        }
      },
      {
        id: 'el-lfs-conspiracy',
        type: 'dndEdge',
        source: 'lfs-merry-pippin',
        target: 'lfs-frodo',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Hobbit Fellowship Conspiracy',
          color: '#0ea5e9',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: '[[Merry & Pippin (Halfling Thains)|Merry & Pippin]] kept faithful watch from Crickhollow through Bree-land fog.'
        }
      },
      {
        id: 'el-lfs-ring',
        type: 'dndEdge',
        source: 'lfs-ring',
        target: 'lfs-frodo',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Secret Hearth Fire Awakening',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Fiery Ash Nazg script crawled across [[The One Ring (Isildur\'s Bane)|the golden band]] before quiet Shire curtains.'
        }
      },
      {
        id: 'el-lfs-gandalf-counsel',
        type: 'dndEdge',
        source: 'lfs-gandalf',
        target: 'lfs-frodo',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Reveals True Shadow Upon Shire',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-lfs-gc', x: 1030, y: 420 }],
          publicNotes: '[[Gandalf the Grey / White|Gandalf]] counseled mercy even toward wretched creatures entangled with the Enemy.'
        }
      }
    ]
  },

  // ==========================================================================
  // FRODO 2: FRODO THE RING-BEARER — WEIGHT OF THE NINE (MODERN · PUBLIC)
  // ==========================================================================
  'sub-lotr-frodo-burden': {
    id: 'sub-lotr-frodo-burden',
    title: 'II. The Heavy Chain — Council to Amon Hen',
    canvasTheme: 'modern',
    playerVisible: true,
    nodes: [
      {
        id: 'lfb-frodo',
        type: 'entity',
        position: { x: 685, y: 385 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          statusIcons: ['AlertTriangle', 'Shield'],
          povNotes:
            'At Rivendell’s high council table I whispered that I would take the Ring — though I did not know the way.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          customPorts: [
            {
              id: 'p-morgul-chill',
              side: 'left',
              offset: 0.5,
              label: 'Morgul Chill',
              shape: 'diamond',
              color: '#818cf8',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lfb-elrond',
        type: 'entity',
        position: { x: 130, y: 120 },
        data: {
          label: 'Lord Elrond of Rivendell',
          entityType: 'NPC',
          linkedEntityId: 'lotr-elrond',
          shape: 'oval',
          povNotes: 'Healed the splinter of Morgul-steel creeping toward Frodo’s heart after Weathertop.'
        }
      },
      {
        id: 'lfb-witchking',
        type: 'entity',
        position: { x: -65, y: 385 },
        data: {
          label: 'Witch-king of Angmar',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-witch-king',
          shape: 'oval',
          portrait: WITCH_KING_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Upon Weathertop’s dark crown his cold blade struck deep into Frodo’s left shoulder.'
        }
      },
      {
        id: 'lfb-aragorn',
        type: 'entity',
        position: { x: 1185, y: 120 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          entityWidth: 325,
          shape: 'oval',
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Guarded the Road East from Bree through Moria’s shadow after Gandalf fell.'
        }
      },
      {
        id: 'lfb-boromir',
        type: 'entity',
        position: { x: 1185, y: 660 },
        data: {
          label: 'Boromir of Gondor',
          entityType: 'PC',
          linkedEntityId: 'lotr-boromir',
          shape: 'default',
          povNotes: 'The Ring’s whispered promise of Gondor’s victory drove Boromir to Amon Hen’s tragedy.'
        }
      },
      {
        id: 'lfb-galadriel',
        type: 'entity',
        position: { x: 640, y: 685 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          povNotes: 'Passed the Mirror’s trial and gifted Eärendil’s Phial for darker lands ahead.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lfb-elrond',
        type: 'dndEdge',
        source: 'lfb-elrond',
        target: 'lfb-frodo',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Healed Splinter & Blessed Quest',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Beside Bruinen’s flood [[Lord Elrond of Rivendell|Elrond]] drew cold steel fragments from Frodo’s wound.\n— Red Book of Westmarch, Book II'
        }
      },
      {
        id: 'el-lfb-witchking',
        type: 'dndEdge',
        source: 'lfb-witchking',
        target: 'lfb-frodo',
        sourceHandle: 'r',
        targetHandle: 'p-morgul-chill',
        data: {
          label: 'Left Unhealing October Scar',
          color: '#818cf8',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Every sixth October thereafter, [[Witch-king of Angmar|the Black Captain]]’s cold wound ached through Frodo’s bone.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#f59e0b', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -395,
              offsetY: 165,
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
        id: 'el-lfb-aragorn',
        type: 'dndEdge',
        source: 'lfb-aragorn',
        target: 'lfb-frodo',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Ranger Shield on Lonely Trails',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'With kingsfoil and watchful vigil [[Aragorn (Strider / King Elessar)|Strider]] preserved Frodo’s life from Bree to Lothlórien.'
        }
      },
      {
        id: 'el-lfb-galadriel',
        type: 'dndEdge',
        source: 'lfb-galadriel',
        target: 'lfb-frodo',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Refused Ring · Starlight Gift',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Rejecting the Ring offered freely beside her Mirror, [[Lady Galadriel (Nenya)|Galadriel]] proved Elves could diminish with grace.'
        }
      },
      {
        id: 'el-lfb-boromir',
        type: 'dndEdge',
        source: 'lfb-boromir',
        target: 'lfb-frodo',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Fractured Nine at Amon Hen',
          color: '#e11d48',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Madness overtook [[Boromir of Gondor]] upon Amon Hen — forcing Frodo to slip away unseen across the Great River.'
        }
      },
      {
        id: 'el-lfb-elrond-meta',
        type: 'dndEdge',
        source: 'lfb-elrond',
        target: 'proxy-el-lfb-witchking',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Drew Morgul Splinter At Ford',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lfb-em', x: 505, y: 235 }],
          publicNotes: 'Elven lore stayed the black blade from reaching Frodo’s heart inside [[Lord Elrond of Rivendell|Elrond]]’s healing house.'
        }
      }
    ]
  },

  // ==========================================================================
  // FRODO 3: ASHES OF EMYN MUIL TO GORGOROTH (CORKBOARD · DM-ONLY · L2 INCEPTION BRIDGE!)
  // ==========================================================================
  'sub-lotr-frodo-mordor': {
    id: 'sub-lotr-frodo-mordor',
    title: 'III. Shadow of Mordor — Two Hobbits & Sméagol',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lfm-frodo',
        type: 'entity',
        position: { x: 685, y: 385 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          statusIcons: ['Flame', 'EyeOff'],
          dmNotes:
            'Crossing Dead Marshes and black ash wastes, Frodo felt the Wheel of Fire swell behind his eyelids — walking only by Sam’s hand and pity for Sméagol.',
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
              id: 'p-mercy-leash',
              side: 'left',
              offset: 0.5,
              label: 'Pity & Oath',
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
        id: 'lfm-gollum',
        type: 'entity',
        position: { x: -65, y: 385 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Bound on the Precious — torn between gentle master Sam-hate and treacherous cave plotting.'
        }
      },
      {
        id: 'lfm-sam',
        type: 'entity',
        position: { x: 640, y: 715 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Watched every waking hour of Sméagol’s split whispers and carried Frodo up volcanic slopes.'
        }
      },
      {
        id: 'lfm-faramir',
        type: 'entity',
        position: { x: 120, y: 120 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default',
          povNotes: 'Unlike Boromir, Ithilien’s captain refused the Ring lying inches from his fingers at Henneth Annûn.'
        }
      },
      {
        id: 'lfm-ring',
        type: 'entity',
        position: { x: 1185, y: 120 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          dmNotes: 'Every mile closer to Barad-dûr added crushing physical lead around Frodo’s throat.'
        }
      },
      // LEVEL-2 INCEPTION BRIDGE NODE -> sub-lotr-cirith-ungol!
      {
        id: 'lfm-cirith-gate',
        type: 'entity',
        position: { x: 1185, y: 580 },
        data: {
          label: "Cirith Ungol & Shelob's Webs",
          entityType: 'Event',
          linkedEntityId: 'lotr-shelob',
          subMapId: 'sub-lotr-cirith-ungol',
          shape: 'default',
          entityWidth: 280,
          portrait: SHELOB_LAIR_CARD_ART,
          portraitMode: 'card',
          statusIcons: ['AlertTriangle', 'Flame'],
          dmNotes:
            'Level-2 Inception Dive: Sméagol’s secret path through Torech Ungol — leading into Level-3 Cracks of Doom and Level-4 Fourth Age!'
        }
      }
    ],
    edges: [
      {
        id: 'el-lfm-gollum',
        type: 'dndEdge',
        source: 'lfm-gollum',
        target: 'lfm-frodo',
        sourceHandle: 'r',
        targetHandle: 'p-mercy-leash',
        data: {
          label: 'Sworn Guide by the Precious',
          color: '#38bdf8',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Frodo swore on [[The One Ring (Isildur\'s Bane)|the Ring]]: if Sméagol turned treacherous, it would cast him into fire.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#dc2626', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -415,
              offsetY: 225,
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
        id: 'el-lfm-sam-meta',
        type: 'dndEdge',
        source: 'lfm-sam',
        target: 'proxy-el-lfm-gollum',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Suspected Betrayal at Every Step',
          color: '#dc2626',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-lfm-sm', x: 350, y: 550 }],
          dmNotes: '[[Samwise Gamgee]] caught Slinker and Stinker whispering beside Dead Marshes pools.'
        }
      },
      {
        id: 'el-lfm-faramir',
        type: 'dndEdge',
        source: 'lfm-faramir',
        target: 'lfm-frodo',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Spared Ring & Released at Dawn',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Behind the falling curtain of Henneth Annûn, [[Faramir of Ithilien]] proved his nobility above Isildur’s snare.'
        }
      },
      {
        id: 'el-lfm-ring',
        type: 'dndEdge',
        source: 'lfm-ring',
        target: 'lfm-frodo',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Wheel of Fire Eats Memory',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Within Mordor’s shadow Frodo could no longer recall strawberry taste or Shire streams — only the Wheel of Flame.'
        }
      },
      {
        id: 'el-lfm-sam-carry',
        type: 'dndEdge',
        source: 'lfm-sam',
        target: 'lfm-frodo',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Carried Master Through Ash',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Cannot carry it for you, Mr. Frodo — but I can carry you and it as well.'
        }
      },
      {
        id: 'el-lfm-cirith',
        type: 'dndEdge',
        source: 'lfm-frodo',
        target: 'lfm-cirith-gate',
        sourceHandle: 'br',
        targetHandle: 'l',
        data: {
          label: 'Lured Into Spider Stairs',
          color: '#e11d48',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Descending toward the high dark pass of [[Shelob of Torech Ungol|Cirith Ungol]], Frodo stepped into Sméagol’s deadliest snare.'
        }
      }
    ]
  },

  // ==========================================================================
  // FRODO 4: GREY HAVENS — UNHEALING WOUNDS & WESTWARD SAILING (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-frodo-havens': {
    id: 'sub-lotr-frodo-havens',
    title: 'IV. Scouring & Mithlond — The White Shores',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lfh-frodo',
        type: 'entity',
        position: { x: 640, y: 385 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          bgColor: '#0f172a',
          statusIcons: ['Compass', 'Sparkles'],
          povNotes: 'We saved the Shire, Sam — but not for me; I have been too deeply wounded by knife and sting and long burden.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          },
          customPorts: [
            {
              id: 'p-westward-ship',
              side: 'top',
              offset: 0.72,
              label: 'White Ship',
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
        id: 'lfh-havens',
        type: 'entity',
        position: { x: 1185, y: 385 },
        data: {
          label: 'The Grey Havens (Mithlond)',
          entityType: 'Location',
          linkedEntityId: 'lotr-grey-havens',
          shape: 'arch',
          entityWidth: 270,
          bgColor: '#1e293b',
          povNotes: 'Tall Elven white ship riding beside Círdan’s quay until rain curtain drew back onto a far green country.'
        }
      },
      {
        id: 'lfh-sam',
        type: 'entity',
        position: { x: 140, y: 155 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Inherited Bag End, the last blank pages of the Red Book, and Golden Dust replanting the Party Tree.'
        }
      },
      {
        id: 'lfh-arwen',
        type: 'entity',
        position: { x: 140, y: 635 },
        data: {
          label: 'Arwen Evenstar',
          entityType: 'NPC',
          linkedEntityId: 'lotr-arwen',
          shape: 'oval',
          povNotes: 'Gave Frodo her white-gem necklace and her sea-passage West as queen of Gondor.'
        }
      },
      {
        id: 'lfh-gandalf',
        type: 'entity',
        position: { x: 640, y: 685 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Bore Narya openly upon the silver pier — waiting beside Bilbo for the final voyage.'
        }
      },
      {
        id: 'lfh-galadriel',
        type: 'entity',
        position: { x: 1185, y: 120 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          povNotes: 'Keeper of the Three Rings passing West as the Dominion of Men dawns.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lfh-havens',
        type: 'dndEdge',
        source: 'lfh-frodo',
        target: 'lfh-havens',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Sailed Beyond Mortal Seas',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'On September 29th of T.A. 3021, [[Frodo Baggins (Ring-bearer)|Frodo]] boarded the Elven white ship to seek healing upon Undying Shores.',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#eab308', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 25,
              offsetY: 265,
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
        id: 'el-lfh-sam',
        type: 'dndEdge',
        source: 'lfh-sam',
        target: 'lfh-frodo',
        sourceHandle: 'br',
        targetHandle: 'p-westward-ship',
        data: {
          label: 'Bequeathed Red Book Pages',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Frodo left the nearly completed chronicle to [[Samwise Gamgee]] — for he was meant to be whole and Mayor of the Shire.'
        }
      },
      {
        id: 'el-lfh-arwen',
        type: 'dndEdge',
        source: 'lfh-arwen',
        target: 'lfh-frodo',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Gifted White Sea Passage',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Choosing mortal love with Aragorn, [[Arwen Evenstar]] yielded her ship-berth across the Sundering Seas to wounded Frodo.'
        }
      },
      {
        id: 'el-lfh-gandalf',
        type: 'dndEdge',
        source: 'lfh-gandalf',
        target: 'lfh-frodo',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Here at the End of All Things',
          color: '#e2e8f0',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Having fulfilled his errand against Sauron, [[Gandalf the Grey / White|Gandalf]] sailed beside the Ring-bearers out of Middle-earth.'
        }
      },
      {
        id: 'el-lfh-galadriel',
        type: 'dndEdge',
        source: 'lfh-galadriel',
        target: 'lfh-havens',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Bearers of the Three Depart',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Elrond, [[Lady Galadriel (Nenya)|Galadriel]], and Gandalf carried the fading Three Rings into the Uttermost West.'
        }
      },
      {
        id: 'el-lfh-galadriel-meta',
        type: 'dndEdge',
        source: 'lfh-galadriel',
        target: 'proxy-el-lfh-havens',
        sourceHandle: 'bl',
        targetHandle: 'target',
        data: {
          label: 'End of the Elven Three',
          color: '#a855f7',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'With Nenya’s power dimming after Sammath Naur, [[Lady Galadriel (Nenya)|Galadriel]] summoned the grey ship waiting at Círdan’s pier.'
        }
      }
    ]
  },

  // ==========================================================================
  // ARAGORN 1: STRIDER OF THE NORTH (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-aragorn-strider': {
    id: 'sub-lotr-aragorn-strider',
    title: 'I. Strider the Dúnadan — Exile & Faithful Blade',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'las-aragorn',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          povNotes: 'Eighty-seven years of wandering mud-stained trails hid the broken shards of Narsil beneath a Ranger cloak.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          customPorts: [
            {
              id: 'p-broken-sword',
              side: 'right',
              offset: 0.5,
              label: 'Reforged Narsil',
              shape: 'diamond',
              color: '#38bdf8',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'las-elrond',
        type: 'entity',
        position: { x: 140, y: 155 },
        data: {
          label: 'Lord Elrond of Rivendell',
          entityType: 'NPC',
          linkedEntityId: 'lotr-elrond',
          shape: 'oval',
          povNotes: 'Foster-father Estel named Hope; withheld Arwen’s hand save to the King of Gondor and Arnor.'
        }
      },
      {
        id: 'las-arwen',
        type: 'entity',
        position: { x: 140, y: 635 },
        data: {
          label: 'Arwen Evenstar',
          entityType: 'NPC',
          linkedEntityId: 'lotr-arwen',
          shape: 'oval',
          povNotes: 'Plighted troth upon Cerin Amroth — binding Elven twilight onto mortal kingship.'
        }
      },
      {
        id: 'las-anduril',
        type: 'entity',
        position: { x: 1410, y: 395 },
        data: {
          label: 'Andúril (Flame of the West)',
          entityType: 'Item',
          linkedEntityId: 'lotr-anduril',
          shape: 'default',
          entityWidth: 265,
          povNotes: 'Elven smiths at Imladris reforged Isildur’s broken hilt-blade before the Nine marched South.'
        }
      },
      {
        id: 'las-frodo',
        type: 'entity',
        position: { x: 640, y: 695 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Swore sword and life at the Prancing Pony — proving all that is gold does not glitter.'
        }
      }
    ],
    edges: [
      {
        id: 'el-las-elrond',
        type: 'dndEdge',
        source: 'las-elrond',
        target: 'las-aragorn',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Foster-Father & Heavy Bargain',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'In Imladris [[Lord Elrond of Rivendell|Elrond]] raised Aragorn in secret and declared the steep price of Arwen’s love.'
        }
      },
      {
        id: 'el-las-arwen',
        type: 'dndEdge',
        source: 'las-arwen',
        target: 'las-aragorn',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Evenstar Jewel Betrothal',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'On golden Cerin Amroth [[Arwen Evenstar]] renounced immortality for the Chieftain of the Dúnedain.'
        }
      },
      {
        id: 'el-las-anduril',
        type: 'dndEdge',
        source: 'las-aragorn',
        target: 'las-anduril',
        sourceHandle: 'p-broken-sword',
        targetHandle: 'l',
        data: {
          label: 'Claims Reforged Heirloom',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Shining once again with Seven Stars, [[Andúril (Flame of the West)|Andúril]] proclaimed Isildur’s Heir walking openly at last.',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 80,
              offsetY: 265,
              width: 410,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-las-frodo',
        type: 'dndEdge',
        source: 'las-aragorn',
        target: 'las-frodo',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'If by Life or Death I Can Save You',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'From Bree’s parlor candle onward [[Aragorn (Strider / King Elessar)|Strider]] pledged his sword to Frodo’s desperate quest.'
        }
      }
    ]
  },

  // ==========================================================================
  // ARAGORN 2: PATHS OF THE DEAD & PALANTIR DUEL (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-aragorn-paths': {
    id: 'sub-lotr-aragorn-paths',
    title: 'II. The Sleepless Dead & Orthanc-Stone',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lap-aragorn',
        type: 'entity',
        position: { x: 640, y: 385 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          povNotes: 'Wrestled the Orthanc seeing-stone back to rightful command before riding beneath haunted Dwimorberg.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -285,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          },
          customPorts: [
            {
              id: 'p-stone-challenge',
              side: 'left',
              offset: 0.5,
              label: 'Rightful Stone',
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
        id: 'lap-sauron',
        type: 'entity',
        position: { x: -45, y: 385 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Struck with terror at seeing Andúril and Isildur’s Heir alive — rushing Gondor’s war too early!'
        }
      },
      {
        id: 'lap-dead',
        type: 'entity',
        position: { x: 1200, y: 205 },
        data: {
          label: 'Dead Men of Dunharrow',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-dead-men',
          shape: 'default',
          isHidden: true,
          dmNotes: 'Oathbreakers cursed since the Last Alliance until summoned at Erech Stone by Isildur’s Heir.'
        }
      },
      {
        id: 'lap-legolas',
        type: 'entity',
        position: { x: 1200, y: 580 },
        data: {
          label: 'Legolas Greenleaf',
          entityType: 'PC',
          linkedEntityId: 'lotr-legolas',
          shape: 'oval',
          portrait: LEGOLAS_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Fears neither living shadow nor dead ghost beside Aragorn and Gimli through the Dark Door.'
        }
      },
      {
        id: 'lap-pelennor',
        type: 'entity',
        position: { x: 640, y: 710 },
        data: {
          label: 'Battle of the Pelennor Fields',
          entityType: 'Event',
          linkedEntityId: 'lotr-pelennor',
          shape: 'default',
          entityWidth: 270,
          portrait: PELENNOR_CARD_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Black Corsair sails unfurled the White Tree banner at Harlond Quays — turning certain doom into dawn.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lap-stone',
        type: 'dndEdge',
        source: 'lap-aragorn',
        target: 'lap-sauron',
        sourceHandle: 'p-stone-challenge',
        targetHandle: 'r',
        data: {
          label: 'Wrestled Palantír & Showed Blade',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'Revealing himself as Isildur’s Heir in the Orthanc stone rattled [[Sauron the Dark Lord]] into premature attack.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -425,
              offsetY: 175,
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
        id: 'el-lap-dead',
        type: 'dndEdge',
        source: 'lap-aragorn',
        target: 'lap-dead',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Summoned Oathbreakers at Erech',
          color: '#38bdf8',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Sweeping fear across Pelargir harbor, [[Dead Men of Dunharrow]] scattered Corsair fleets before earning peace.'
        }
      },
      {
        id: 'el-lap-legolas',
        type: 'dndEdge',
        source: 'lap-legolas',
        target: 'lap-aragorn',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Walked Dark Door Unafraid',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Because Elves fear not mortal ghosts, [[Legolas Greenleaf]] and Gimli stood unflinching behind their captain.'
        }
      },
      {
        id: 'el-lap-pelennor',
        type: 'dndEdge',
        source: 'lap-aragorn',
        target: 'lap-pelennor',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Unfurled Star-Banner at Harlond',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Capturing the Umbar fleet carried Gondor’s Southern reinforcements straight onto the [[Battle of the Pelennor Fields]].'
        }
      }
    ]
  },

  // ==========================================================================
  // ARAGORN 3: KING ELESSAR — BLACK GATE FEINT & WHITE TREE (MODERN · DM-ONLY)
  // ==========================================================================
  'sub-lotr-aragorn-king': {
    id: 'sub-lotr-aragorn-king',
    title: 'III. King Elessar — Black Gate Feint & Crown',
    canvasTheme: 'modern',
    playerVisible: false,
    nodes: [
      {
        id: 'lak-aragorn',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          statusIcons: ['Crown', 'Sword'],
          povNotes: 'Marched six thousand swords openly up to the Black Gate solely so Frodo might gain two extra days to crawl toward Fire.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'lak-blackgate',
        type: 'entity',
        position: { x: 1185, y: 185 },
        data: {
          label: 'The Black Gate (Morannon)',
          entityType: 'Location',
          linkedEntityId: 'lotr-black-gate',
          shape: 'default',
          povNotes: 'Staked the entire Host of the West before Mordor’s iron teeth as living decoy bait.'
        }
      },
      {
        id: 'lak-feint',
        type: 'entity',
        position: { x: 1185, y: 605 },
        data: {
          label: "DM Secret: Aragorn's Black Gate Feint",
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-mordor-feint',
          shape: 'sticky',
          entityWidth: 305,
          isHidden: true,
          dmNotes: 'For Frodo! Sauron emptied Gorgoroth’s inner plains toward Morannon, leaving Sammath Naur’s road thin.'
        }
      },
      {
        id: 'lak-minas',
        type: 'entity',
        position: { x: 100, y: 385 },
        data: {
          label: 'Minas Tirith (White City)',
          entityType: 'Location',
          linkedEntityId: 'lotr-minas-tirith',
          shape: 'default',
          portrait: MINAS_TIRITH_CARD_ART,
          portraitMode: 'card',
          povNotes: 'Hands of the king are the hands of a healer: crowned Telcontar beneath the blooming White Sapling.'
        }
      },
      {
        id: 'lak-arwen',
        type: 'entity',
        position: { x: 640, y: 710 },
        data: {
          label: 'Arwen Evenstar',
          entityType: 'NPC',
          linkedEntityId: 'lotr-arwen',
          shape: 'oval',
          povNotes: 'Wedded at Midsummer on Mindolluin’s Citadel — uniting Elven starlight with Reunited Kingdoms.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lak-blackgate',
        type: 'dndEdge',
        source: 'lak-aragorn',
        target: 'lak-blackgate',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Led Six Thousand As Living Bait',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'At Morannon [[Aragorn (Strider / King Elessar)|King Elessar]] rejected Mouth of Sauron lies while mountains trembled behind.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#f59e0b', size: 'sm', visibility: 'dm' }
          ]
        }
      },
      {
        id: 'el-lak-feint-meta',
        type: 'dndEdge',
        source: 'lak-feint',
        target: 'proxy-el-lak-blackgate',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Bought Two Precious Days For Frodo',
          color: '#f59e0b',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'By convincing Sauron a proud new Ringlord marched recklessly to war, Aragorn drew Barad-dûr’s Lidless Eye away from Mount Doom.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -100,
              offsetY: 285,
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
        id: 'el-lak-minas',
        type: 'dndEdge',
        source: 'lak-aragorn',
        target: 'lak-minas',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Crowned High King of Reunited Realms',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'With Gandalf setting the winged silver crown atop his brow, [[Minas Tirith (White City)|the White City]] saw peace renewed.'
        }
      },
      {
        id: 'el-lak-arwen',
        type: 'dndEdge',
        source: 'lak-arwen',
        target: 'lak-aragorn',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Queen Undómiel at Midsummer',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Fulfilling Elrond’s steep covenant, [[Arwen Evenstar]] entered Minas Tirith beside King Elessar.'
        }
      }
    ]
  },

  // ==========================================================================
  // GANDALF 1: GANDALF THE GREY — SECRET FIRE & STEWARD OF TIME (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-gandalf-grey': {
    id: 'sub-lotr-gandalf-grey',
    title: 'I. Gandalf the Grey — Wanderer & Kindler',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lgg-gandalf',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          povNotes: 'Walked bent and dusty through Shire lanes and Gondor vaults alike, kindling courage against gathering storm.',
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
              id: 'p-fire-ring',
              side: 'top',
              offset: 0.72,
              label: 'Narya Flame',
              shape: 'diamond',
              color: '#f97316',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lgg-frodo',
        type: 'entity',
        position: { x: 110, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Chose humble hobbit hearts over great lords because the Enemy would never guess mercy could triumph.'
        }
      },
      {
        id: 'lgg-denethor',
        type: 'entity',
        position: { x: 1185, y: 160 },
        data: {
          label: 'Steward Denethor II',
          entityType: 'NPC',
          linkedEntityId: 'lotr-denethor',
          shape: 'default',
          povNotes: 'Searched Isildur’s yellowing scroll inside the cold archives of Minas Tirith beneath cold distrust.'
        }
      },
      {
        id: 'lgg-saruman',
        type: 'entity',
        position: { x: 110, y: 580 },
        data: {
          label: 'Saruman of Many Colours',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-saruman',
          shape: 'oval',
          portrait: SARUMAN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'White Council head turned proud — trapping Mithrandir atop freezing Orthanc until Gwaihir descended.'
        }
      },
      {
        id: 'lgg-gimli',
        type: 'entity',
        position: { x: 1165, y: 580 },
        data: {
          label: 'Gimli, Son of Glóin',
          entityType: 'PC',
          linkedEntityId: 'lotr-gimli',
          shape: 'oval',
          portrait: GIMLI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Debated Moria’s dark gates beside the Doors of Durin — Speak friend and enter.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgg-frodo',
        type: 'dndEdge',
        source: 'lgg-gandalf',
        target: 'lgg-frodo',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Entrusted Unlikely Errand',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'All we have to decide is what to do with the time that is given us — counsel guiding [[Frodo Baggins (Ring-bearer)|Frodo]] into Mordor’s shadow.\n— Red Book of Westmarch, Ch. II',
          labelPorts: [
            { id: 'target', side: 'right', offset: 0.5, shape: 'diamond', color: '#eab308', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: 365,
              width: 425,
              height: 155,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lgg-scroll',
        type: 'dndEdge',
        source: 'lgg-gandalf',
        target: 'lgg-denethor',
        sourceHandle: 'p-fire-ring',
        targetHandle: 'bl',
        data: {
          label: 'Discovered Isildur’s Fire-Scroll',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Inside Gondor’s locked archive [[Gandalf the Grey / White|Gandalf]] uncovered the exact fiery script test identifying the One Ring.'
        }
      },
      {
        id: 'el-lgg-scroll-meta',
        type: 'dndEdge',
        source: 'lgg-denethor',
        target: 'proxy-el-lgg-frodo',
        sourceHandle: 'l',
        targetHandle: 'target',
        data: {
          label: 'Vault Parchment Proved Fire Script',
          color: '#f59e0b',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lgg-sm', x: 960, y: 245 }],
          publicNotes: 'Isildur’s own faded hand confirmed the Ring’s molten script — triggering Frodo’s secret departure out of Shire woods.'
        }
      },
      {
        id: 'el-lgg-saruman',
        type: 'dndEdge',
        source: 'lgg-saruman',
        target: 'lgg-gandalf',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Imprisoned on Pinnacle of Orthanc',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Refusing to share power with [[Saruman of Many Colours|Saruman]], Mithrandir suffered betrayal atop the cold tower of Isengard.'
        }
      },
      {
        id: 'el-lgg-gimli',
        type: 'dndEdge',
        source: 'lgg-gandalf',
        target: 'lgg-gimli',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Led Nine Beneath Misty Mountains',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Guided Dwarves and Hobbits alike beneath Caradhras’s storm into deep Dwarven halls.'
        }
      }
    ]
  },

  // ==========================================================================
  // GANDALF 2: FLAME OF ANOR — KHAZAD-DUM TO SILVER PEAKS (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-gandalf-balrog': {
    id: 'sub-lotr-gandalf-balrog',
    title: 'II. Bridge of Khazad-dûm — Flame & Rebirth',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lgb-gandalf',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          dmNotes: 'Servant of the Secret Fire, wielder of the Flame of Anor — spent mortal life upon Zirakzigil before Valinor sent him back.',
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
              id: 'p-secret-fire',
              side: 'left',
              offset: 0.5,
              label: 'Flame of Anor',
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
        id: 'lgb-bridge',
        type: 'entity',
        position: { x: -85, y: 355 },
        data: {
          label: 'Bridge of Khazad-dûm (Balrog)',
          entityType: 'Event',
          linkedEntityId: 'lotr-khazad-dum',
          shape: 'default',
          entityWidth: 270,
          portrait: KHAZAD_DUM_CARD_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'You cannot pass! Ancient Morgoth terror broken across Durin’s Endless Stair and endless frost.'
        }
      },
      {
        id: 'lgb-secret-rebirth',
        type: 'entity',
        position: { x: 640, y: 715 },
        data: {
          label: 'DM Secret: Flame of Anor Rebirth',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-balrog',
          shape: 'sticky',
          entityWidth: 285,
          isHidden: true,
          dmNotes: 'Outside thought and time Eru returned Olórin clothed in unstained White — bearing the authority Saruman threw away.'
        }
      },
      {
        id: 'lgb-galadriel',
        type: 'entity',
        position: { x: 1185, y: 385 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          povNotes: 'Sent Windlord Gwaihir above Celebdil’s peak to carry the reborn White Wizard into Lórien.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgb-duel',
        type: 'dndEdge',
        source: 'lgb-bridge',
        target: 'lgb-gandalf',
        sourceHandle: 'r',
        targetHandle: 'p-secret-fire',
        data: {
          label: 'Fought Durin’s Bane Ten Days',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'From abyssal water to burning storm peaks, [[Gandalf the Grey / White|Gandalf]] smote Durin’s Bane atop Celebdil and perished in victory.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -365,
              offsetY: -315,
              width: 425,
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
        id: 'el-lgb-rebirth-meta',
        type: 'dndEdge',
        source: 'lgb-secret-rebirth',
        target: 'proxy-el-lgb-duel',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Eru Returned Him As White',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lgb-rb', x: 390, y: 580 }],
          dmNotes: 'Self-sacrifice against [[Bridge of Khazad-dûm (Balrog)|Durin’s Bane]] elevated Mithrandir beyond Saruman’s fallen rank.'
        }
      },
      {
        id: 'el-lgb-lorien',
        type: 'dndEdge',
        source: 'lgb-galadriel',
        target: 'lgb-gandalf',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Eagle Rescue & White Vestments',
          color: '#e2e8f0',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: '[[Lady Galadriel (Nenya)|Galadriel]] arrayed the reborn White Wizard in Silver and White before sending him onto Fangorn.'
        }
      }
    ]
  },

  // ==========================================================================
  // GANDALF 3: GANDALF THE WHITE — SHATTERER OF ORTHANC & MINAS TIRITH (MODERN · DM-ONLY)
  // ==========================================================================
  'sub-lotr-gandalf-white': {
    id: 'sub-lotr-gandalf-white',
    title: 'III. Gandalf the White — Steward Against Despair',
    canvasTheme: 'modern',
    playerVisible: false,
    nodes: [
      {
        id: 'lgw-gandalf',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          statusIcons: ['Sparkles', 'Crown'],
          povNotes: 'Kindled Narya against despair at Helm’s Deep, Edoras, and the shattered Gates of Minas Tirith.',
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
              id: 'p-white-rider',
              side: 'top',
              offset: 0.28,
              label: 'White Rider',
              shape: 'diamond',
              color: '#e2e8f0',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lgw-theoden',
        type: 'entity',
        position: { x: 140, y: 160 },
        data: {
          label: 'King Théoden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-theoden',
          shape: 'oval',
          povNotes: 'Drew poison out of Meduseld halls and stood beside the White Rider across the Hornburg dawn.'
        }
      },
      {
        id: 'lgw-saruman',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Saruman of Many Colours',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-saruman',
          shape: 'oval',
          portrait: SARUMAN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Saruman, your staff is broken — expelled from the Order beneath flooded Isengard stairs.'
        }
      },
      {
        id: 'lgw-witchking',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Witch-king of Angmar',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-witch-king',
          shape: 'oval',
          portrait: WITCH_KING_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Shadowfax stood motionless before Grond’s ruined arch until the horn of the Riddermark sang at cock-crow.'
        }
      },
      {
        id: 'lgw-denethor',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'Steward Denethor II',
          entityType: 'NPC',
          linkedEntityId: 'lotr-denethor',
          shape: 'default',
          povNotes: 'Fought the Steward’s suicide despair across the blazing Citadel — saving Faramir from burning pyre.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgw-theoden',
        type: 'dndEdge',
        source: 'lgw-gandalf',
        target: 'lgw-theoden',
        sourceHandle: 'p-white-rider',
        targetHandle: 'br',
        data: {
          label: 'Healed From Wormtongue’s Gloom',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Raising king and banner alike in Meduseld, [[Gandalf the Grey / White|Gandalf]] shattered Wormtongue’s whispering paralysis.'
        }
      },
      {
        id: 'el-lgw-saruman',
        type: 'dndEdge',
        source: 'lgw-gandalf',
        target: 'lgw-saruman',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Broke Treason’s Staff at Orthanc',
          color: '#e2e8f0',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Claiming the mantle Saruman forfeited, [[Gandalf the Grey / White|Gandalf]] snapped the traitor’s staff in one word.'
        }
      },
      {
        id: 'el-lgw-gate',
        type: 'dndEdge',
        source: 'lgw-gandalf',
        target: 'lgw-witchking',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Alone Held Shattered Great Gate',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Standing atop Shadowfax, Mithrandir barred [[Witch-king of Angmar|the Lord of the Nazgûl]] until Rohan’s horns sounded.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 365,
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
        id: 'el-lgw-theoden-meta',
        type: 'dndEdge',
        source: 'lgw-denethor',
        target: 'proxy-el-lgw-gate',
        sourceHandle: 't',
        targetHandle: 'target',
        data: {
          label: 'Cock-Crow Brought Rohan Horns',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'As Shadowfax held the arch against [[Witch-king of Angmar|Angmar]], silver horns upon the Pelennor turned back the darkness.'
        }
      },
      {
        id: 'el-lgw-denethor',
        type: 'dndEdge',
        source: 'lgw-gandalf',
        target: 'lgw-denethor',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Wrestled Faramir From Flames',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Summoned by Pippin, [[Gandalf the Grey / White|Gandalf]] snatched [[Faramir of Ithilien]] alive off Rath Dínen’s oil pyre.'
        }
      }
    ]
  },

  // ==========================================================================
  // GOLLUM 1: STOOR OF THE GLADDEN FIELDS (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-gollum-stoor': {
    id: 'sub-lotr-gollum-stoor',
    title: 'I. Sméagol — Five Centuries Under Stone',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lgs-gollum',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          povNotes: 'Once named Sméagol beside sunlit Gladden banks — five hundred years in cold roots erased almost everything save riddles and raw fish.',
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
              id: 'p-birthday-crime',
              side: 'left',
              offset: 0.5,
              label: 'Birthday Claim',
              shape: 'diamond',
              color: '#dc2626',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lgs-ring',
        type: 'entity',
        position: { x: -85, y: 355 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          povNotes: 'Picked from silted river mud by Déagol — claimed with murder on a sunny birthday.'
        }
      },
      {
        id: 'lgs-gandalf',
        type: 'entity',
        position: { x: 1185, y: 185 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Tracked Gollum with Aragorn into Mirkwood and unlocked the dark story beneath the Mountains.'
        }
      },
      {
        id: 'lgs-aragorn',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Caught the creeping hunter across Dead Marshes mud and bore him bound to Thranduil’s halls.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgs-ring',
        type: 'dndEdge',
        source: 'lgs-ring',
        target: 'lgs-gollum',
        sourceHandle: 'r',
        targetHandle: 'p-birthday-crime',
        data: {
          label: 'Slew Kin Déagol For My Birthday',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          publicNotes: 'Choking his river-kin Déagol began five centuries of rotting secrecy beneath Misty Mountain roots.\n— Red Book of Westmarch, Shadow of the Past',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#f59e0b', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: 165,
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
        id: 'el-lgs-gandalf-meta',
        type: 'dndEdge',
        source: 'lgs-gandalf',
        target: 'proxy-el-lgs-ring',
        sourceHandle: 'l',
        targetHandle: 'target',
        data: {
          label: 'Pieced Five-Century Trail Together',
          color: '#f59e0b',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lgs-gm', x: 520, y: 245 }],
          publicNotes: 'Confirming Gladden murder-lore proved Bilbo’s shiny riddle-prize was indeed [[The One Ring (Isildur\'s Bane)|the One Ring]].'
        }
      },
      {
        id: 'el-lgs-gandalf',
        type: 'dndEdge',
        source: 'lgs-gandalf',
        target: 'lgs-gollum',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Interrogated Dark Secret',
          color: '#f59e0b',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Among Mirkwood leaves [[Gandalf the Grey / White|Gandalf]] learned Sauron already knew two dread words: Shire and Baggins.'
        }
      },
      {
        id: 'el-lgs-aragorn',
        type: 'dndEdge',
        source: 'lgs-aragorn',
        target: 'lgs-gollum',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Hunted Across Rhovanion',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Tirelessly [[Aragorn (Strider / King Elessar)|Strider]] tracked the wretch hundreds of leagues to learn how Bilbo’s Ring had escaped.'
        }
      }
    ]
  },

  // ==========================================================================
  // GOLLUM 2: SLINKER & STINKER — SPLIT MIND (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-gollum-stinker': {
    id: 'sub-lotr-gollum-stinker',
    title: 'II. Slinker & Stinker — Split Psyche & Traps',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lgt-gollum',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          dmNotes: 'Two voices battled behind round pale eyes: whining Sméagol loving Master’s kindness, and cunning Stinker plotting murder through Shelob’s tunnels.',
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
          }
        }
      },
      {
        id: 'lgt-frodo',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Kindness almost redeemed Sméagol — until the Forbidden Pool capture and Sam’s sharp tongue tipped the scale.'
        }
      },
      {
        id: 'lgt-sam',
        type: 'entity',
        position: { x: 140, y: 605 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Labeled the creature Slinker and Stinker; one harsh rebuke near sleeping Frodo killed Sméagol’s brief repentance forever.'
        }
      },
      {
        id: 'lgt-shelob',
        type: 'entity',
        position: { x: 1185, y: 365 },
        data: {
          label: 'Shelob of Torech Ungol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-shelob',
          shape: 'default',
          entityWidth: 265,
          portrait: SHELOB_LAIR_CARD_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Ancient dark pact: feed her fat hobbit meat so she casts off golden trinkets left among gnawed bones.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgt-frodo',
        type: 'dndEdge',
        source: 'lgt-frodo',
        target: 'lgt-gollum',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Mercy Awoke Pale Slinker',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Calling him Sméagol without chains gave [[Gollum / Sméagol]] a fleeting dawn of real loyalty.'
        }
      },
      {
        id: 'el-lgt-sam',
        type: 'dndEdge',
        source: 'lgt-sam',
        target: 'lgt-gollum',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Sneak! Shattered Brief Grace',
          color: '#f97316',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Finding [[Gollum / Sméagol|Sméagol]] stroking Master’s knee, [[Samwise Gamgee]] snarled — driving the wretch irreversibly toward Stinker’s trap.'
        }
      },
      {
        id: 'el-lgt-shelob',
        type: 'dndEdge',
        source: 'lgt-gollum',
        target: 'lgt-shelob',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Worships & Feeds Her Fresh Prey',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Keeping his oath to the letter while breaking its soul, Gollum marched his masters into [[Shelob of Torech Ungol]]’s dark belly.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 185,
              offsetY: -320,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      }
    ]
  },

  // ==========================================================================
  // GOLLUM 3: CRACKS OF DOOM — PROVIDENCE OF BILBO'S PITY (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-gollum-doom': {
    id: 'sub-lotr-gollum-doom',
    title: 'III. Cracks of Doom — Unintended Deliverance',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lgd-gollum',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          dmNotes: 'Bit the Ring free when Frodo faltered — dancing blindly across Sammath Naur’s precipice straight into the fire.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -295,
              width: 425,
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
        id: 'lgd-pity',
        type: 'entity',
        position: { x: 100, y: 185 },
        data: {
          label: "DM Secret: Bilbo's Mercy & Gollum's Fate",
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-pity',
          shape: 'sticky',
          entityWidth: 300,
          isHidden: true,
          dmNotes: 'Gandalf was right: Bilbo’s pity in the dark ruled the fate of many when every Great Lord’s strength failed.'
        }
      },
      {
        id: 'lgd-frodo',
        type: 'entity',
        position: { x: 100, y: 605 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'At the very edge of Fire, willpower broke: The Ring is mine!'
        }
      },
      {
        id: 'lgd-doom',
        type: 'entity',
        position: { x: 1185, y: 365 },
        data: {
          label: 'Mount Doom (Cracks of Doom)',
          entityType: 'Location',
          linkedEntityId: 'lotr-mount-doom',
          shape: 'default',
          entityWidth: 275,
          portrait: MOUNT_DOOM_CARD_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Gold and finger tumbled into Orodruin’s womb — unmaking Barad-dûr in one roar.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgd-pity',
        type: 'dndEdge',
        source: 'lgd-pity',
        target: 'lgd-gollum',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Mercy Preserved The Final Instrument',
          color: '#38bdf8',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Spared three times by Bilbo, Faramir, and Frodo, [[Gollum / Sméagol]] reached Sammath Naur solely through pity.'
        }
      },
      {
        id: 'el-lgd-bite',
        type: 'dndEdge',
        source: 'lgd-gollum',
        target: 'lgd-frodo',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Bit Finger & Claimed Precious',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'As Frodo put on the Ring at the brink, [[Gollum / Sméagol]] tore it free — freeing Frodo even as blood flowed.'
        }
      },
      {
        id: 'el-lgd-fall',
        type: 'dndEdge',
        source: 'lgd-gollum',
        target: 'lgd-doom',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Danced Into Sammath Naur',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Clutching his Precious at last, Gollum slipped into [[Mount Doom (Cracks of Doom)|Orodruin’s furnace]], ending the Third Age.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -100,
              offsetY: 285,
              width: 420,
              height: 145,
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
  // SPOTLIGHT 1: SAMWISE THE BRAVE (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-samwise': {
    id: 'sub-lotr-samwise',
    title: 'Samwise the Brave — Rope, Elanor & Carry',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lsa-sam',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.08,
          povNotes: 'Carried cooking pots, elven rope, and steadfast Shire soil across despair — turning down the Ring’s dream of a world-sized garden.',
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
              id: 'p-gardener-heart',
              side: 'left',
              offset: 0.65,
              label: 'Shire Earth',
              shape: 'diamond',
              color: '#10b981',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lsa-frodo',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Frodo wouldn’t have got far without Sam — loyalty that swam Nen Hithoel despite fearing water.'
        }
      },
      {
        id: 'lsa-galadriel',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          povNotes: 'Gifted the gray box of silver mallorn-nut dust that regreened the Shire in one spring.'
        }
      },
      {
        id: 'lsa-phial',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Phial of Galadriel & Sting',
          entityType: 'Item',
          linkedEntityId: 'lotr-phial',
          shape: 'default',
          povNotes: 'Blazing Star-glass and Elven blade lifted by trembling hobbit hands inside total darkness.'
        }
      },
      {
        id: 'lsa-bagend',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'Bag End & The Shire',
          entityType: 'Location',
          linkedEntityId: 'lotr-bag-end',
          shape: 'default',
          entityWidth: 265,
          povNotes: 'Returned at last to Rosie Cotton, Elanor’s cradle, and seven terms as Mayor of Michel Delving.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lsa-frodo',
        type: 'dndEdge',
        source: 'lsa-sam',
        target: 'lsa-frodo',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Swore Unbreakable Fellowship',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          publicNotes: 'Refusing to let his master cross Anduin alone, [[Samwise Gamgee]] plunged shoulder-deep into the Great River.'
        }
      },
      {
        id: 'el-lsa-galadriel',
        type: 'dndEdge',
        source: 'lsa-galadriel',
        target: 'lsa-sam',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Gifted Shire Mallorn Seed',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Foreseeing dark times in the West, [[Lady Galadriel (Nenya)|Galadriel]] tucked Shire garden dust and a silver nut in Sam’s pocket.'
        }
      },
      {
        id: 'el-lsa-phial',
        type: 'dndEdge',
        source: 'lsa-phial',
        target: 'lsa-sam',
        sourceHandle: 'tr',
        targetHandle: 'p-gardener-heart',
        data: {
          label: 'Lifted Light In Deep Shadow',
          color: '#7dd3fc',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'When Frodo fell senseless, [[Samwise Gamgee]] lifted Sting and Star-glass alike as Ring-bearer for a fearful hour.',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#10b981', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 60,
              offsetY: 235,
              width: 410,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lsa-frodo-meta',
        type: 'dndEdge',
        source: 'lsa-frodo',
        target: 'proxy-el-lsa-phial',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Rose Again Beside Master’s Sword',
          color: '#10b981',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Even as shadow pressed closest, simple Shire devotion kept [[Frodo Baggins (Ring-bearer)|Frodo]]’s guard standing tall.'
        }
      },
      {
        id: 'el-lsa-home',
        type: 'dndEdge',
        source: 'lsa-sam',
        target: 'lsa-bagend',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Well, I’m Back — Hearth Renewed',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Returning from the Havens into lamplight, [[Samwise Gamgee]] carried hope home to [[Bag End & The Shire|Bag End]].'
        }
      }
    ]
  },

  // ==========================================================================
  // SPOTLIGHT 2: BOROMIR OF GONDOR — FALL & REDEMPTION (MODERN · DM-ONLY)
  // ==========================================================================
  'sub-lotr-boromir': {
    id: 'sub-lotr-boromir',
    title: 'Boromir of Gondor — White Horn & Amon Hen',
    canvasTheme: 'modern',
    playerVisible: false,
    nodes: [
      {
        id: 'lbo-boromir',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Boromir of Gondor',
          entityType: 'PC',
          linkedEntityId: 'lotr-boromir',
          shape: 'default',
          baseScale: 1.08,
          povNotes: 'Fierce captain of the White Tower crushed by love for fading Gondor — redeemed in dying defense of Merry and Pippin.',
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
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-white-horn',
              side: 'bottom',
              offset: 0.72,
              label: 'Gondor Horn',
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
        id: 'lbo-denethor',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Steward Denethor II',
          entityType: 'NPC',
          linkedEntityId: 'lotr-denethor',
          shape: 'default',
          povNotes: 'Favored eldest son sent north expecting he would seize any mighty weapon for Minas Tirith.'
        }
      },
      {
        id: 'lbo-faramir',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default',
          povNotes: 'Brotherhood untouched by father’s cruelty — shared Osgiliath’s broken bridges and dreamed the same riddle.'
        }
      },
      {
        id: 'lbo-ring',
        type: 'entity',
        position: { x: 1185, y: 185 },
        data: {
          label: "The One Ring (Isildur's Bane)",
          entityType: 'Ring of Power',
          linkedEntityId: 'lotr-one-ring',
          shape: 'sticky',
          entityWidth: 265,
          portrait: ONE_RING_CARD_ART,
          portraitMode: 'card',
          povNotes: 'Whispered armies and white banners into his weary warrior ear until madness struck.'
        }
      },
      {
        id: 'lbo-aragorn',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Conquered — Go to Minas Tirith and save my people! Boromir died owning Aragorn as his King.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lbo-denethor',
        type: 'dndEdge',
        source: 'lbo-denethor',
        target: 'lbo-boromir',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Expected Weapon For Gondor',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Heavy pride from [[Steward Denethor II]] pushed Boromir to treat the Ring as Gondor’s overdue savior.'
        }
      },
      {
        id: 'el-lbo-faramir',
        type: 'dndEdge',
        source: 'lbo-faramir',
        target: 'lbo-boromir',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Fierce Brotherly Devotion',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: '[[Faramir of Ithilien]] saw his cloven horn drift down Anduin and wept even as Gondor darkened.'
        }
      },
      {
        id: 'el-lbo-ring',
        type: 'dndEdge',
        source: 'lbo-ring',
        target: 'lbo-boromir',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Tempted Patriot With Glory',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Because Boromir loved his dying city above self, [[The One Ring (Isildur\'s Bane)|the Ring]] cracked his restraint cleanly at Amon Hen.'
        }
      },
      {
        id: 'el-lbo-aragorn',
        type: 'dndEdge',
        source: 'lbo-boromir',
        target: 'lbo-aragorn',
        sourceHandle: 'p-white-horn',
        targetHandle: 'tl',
        data: {
          label: 'Confessed & Owned His King',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Slain beneath Parth Galen’s trees defending two small hobbits, [[Boromir of Gondor]] died absolved in [[Aragorn (Strider / King Elessar)|Aragorn]]’s arms.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#10b981', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -545,
              offsetY: 235,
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
        id: 'el-lbo-faramir-meta',
        type: 'dndEdge',
        source: 'lbo-faramir',
        target: 'proxy-el-lbo-aragorn',
        sourceHandle: 'r',
        targetHandle: 'target',
        data: {
          label: 'Heard Cloven Horn Down Anduin',
          color: '#10b981',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-lbo-fm', x: 760, y: 690 }],
          dmNotes: 'Drifting past Osgiliath’s bank at dusk, his cloven horn revealed Boromir’s sacrifice before [[Faramir of Ithilien|Faramir]] met Frodo.'
        }
      }
    ]
  },

  // ==========================================================================
  // SPOTLIGHT 3: LADY GALADRIEL — MIRROR & NENYA (ARCANE · PUBLIC)
  // ==========================================================================
  'sub-lotr-galadriel': {
    id: 'sub-lotr-galadriel',
    title: 'Lady Galadriel — Caras Galadhon & Nenya',
    canvasTheme: 'arcane',
    playerVisible: true,
    nodes: [
      {
        id: 'lgl-galadriel',
        type: 'entity',
        position: { x: 640, y: 395 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          baseScale: 1.08,
          povNotes: 'I pass the test — I will diminish, and go into the West, and remain Galadriel.',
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
              id: 'p-nenya-mirror',
              side: 'left',
              offset: 0.6,
              label: 'Nenya Mirror',
              shape: 'diamond',
              color: '#7dd3fc',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'lgl-frodo',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Saw Nenya blazing clearly between stars atop the golden talan.'
        }
      },
      {
        id: 'lgl-phial',
        type: 'entity',
        position: { x: 140, y: 595 },
        data: {
          label: 'Phial of Galadriel & Sting',
          entityType: 'Item',
          linkedEntityId: 'lotr-phial',
          shape: 'default',
          povNotes: 'Captured living Star-water from Eärendil’s light — May it be a light in dark places.'
        }
      },
      {
        id: 'lgl-gimli',
        type: 'entity',
        position: { x: 1185, y: 205 },
        data: {
          label: 'Gimli, Son of Glóin',
          entityType: 'PC',
          linkedEntityId: 'lotr-gimli',
          shape: 'oval',
          portrait: GIMLI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Asked only one golden hair and received three — healing an age-old Dwarf-Elf rift.'
        }
      },
      {
        id: 'lgl-sauron',
        type: 'entity',
        position: { x: 1185, y: 595 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Fought a constant silent mental fence keeping the Golden Wood closed against Barad-dûr’s gaze.'
        }
      }
    ],
    edges: [
      {
        id: 'el-lgl-frodo',
        type: 'dndEdge',
        source: 'lgl-frodo',
        target: 'lgl-galadriel',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Offered Ring · Refused Temptation',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'In place of a Dark Lord you would have a Queen — yet [[Lady Galadriel (Nenya)|Galadriel]] laughed gently and grew small again.'
        }
      },
      {
        id: 'el-lgl-phial',
        type: 'dndEdge',
        source: 'lgl-galadriel',
        target: 'lgl-phial',
        sourceHandle: 'p-nenya-mirror',
        targetHandle: 'tr',
        data: {
          label: 'Bottled Eärendil Starlight',
          color: '#7dd3fc',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Among Swan-boats at Lórien’s silver dock [[Lady Galadriel (Nenya)|Galadriel]] gave the shining [[Phial of Galadriel & Sting|Phial]].',
          labelPorts: [
            { id: 'target', side: 'top', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 60,
              offsetY: 235,
              width: 410,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'el-lgl-frodo-meta',
        type: 'dndEdge',
        source: 'lgl-frodo',
        target: 'proxy-el-lgl-phial',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Earned Light After Offering Ring',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Rewarding [[Frodo Baggins (Ring-bearer)|Frodo]]’s selfless willingness to yield the Ring, Starlight followed him all way into dark stairs.'
        }
      },
      {
        id: 'el-lgl-gimli',
        type: 'dndEdge',
        source: 'lgl-galadriel',
        target: 'lgl-gimli',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Granted Three Strands of Gold',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Charmed by Dwarf courtesy surpassing Fëanor’s pride, [[Lady Galadriel (Nenya)|Galadriel]] bound [[Gimli, Son of Glóin|Gimli]]’s heart in silver friendship.'
        }
      },
      {
        id: 'el-lgl-sauron',
        type: 'dndEdge',
        source: 'lgl-galadriel',
        target: 'lgl-sauron',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Doors Closed Against Eye',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'I perceive the Dark Lord and know his mind — yet [[Lady Galadriel (Nenya)|Galadriel]] kept Lothlórien veiled from Barad-dûr’s gaze.'
        }
      }
    ]
  }
}
