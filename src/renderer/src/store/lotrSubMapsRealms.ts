import { SubMapDocument } from '../types'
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
  LEGOLAS_TOKEN_ART,
  MINAS_TIRITH_CARD_ART,
  MORDOR_BANNER_ART,
  MOUNT_DOOM_CARD_ART,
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

/**
 * 9 Territorial Group Nested Maps covering ALL 8/8 Overmap Groups:
 *   1. sub-lotr-grp-shire (Parchment · Public)
 *   2. sub-lotr-grp-elven (Parchment · Public)
 *   3. sub-lotr-grp-fellowship (Modern · Public)
 *   4. sub-lotr-grp-isengard (Corkboard · Private)
 *   5. sub-lotr-grp-rohan (Modern · Public)
 *   6. sub-lotr-grp-gondor-public (Parchment · Public)
 *   7. sub-lotr-grp-gondor-pelennor (Corkboard · Private)
 *   8. sub-lotr-grp-mordor (Corkboard · Private)
 *   9. sub-lotr-grp-unseen (Arcane · Private)
 */
export const LOTR_REALMS_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // GROUP 1: THE SHIRE & BREE-LAND (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-grp-shire': {
    id: 'sub-lotr-grp-shire',
    title: 'Realm I: The Shire & Brandywine Watch',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lgs-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Four Farthings & Bree — Quiet Border Kept By Hidden Rangers',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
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
          groupSubtitle: 'Hobbiton · Buckland · Barrow-downs · Prancing Pony',
          publicNotes:
            'Peace in [[Bag End & The Shire|the Shire]] lasted centuries solely because northern [[Aragorn (Strider / King Elessar)|Rangers]] bled unseen along Sarn Ford and Weather Hills.'
        }
      },
      {
        id: 'lgs-g-bagend',
        type: 'entity',
        position: { x: 75, y: 215 },
        data: {
          label: 'Bag End & The Shire',
          entityType: 'Location',
          linkedEntityId: 'lotr-bag-end',
          shape: 'default',
          entityWidth: 265,
          povNotes: 'Green hearth of hobbits — undisturbed by wars of kings until autumn riders asked after Baggins.'
        }
      },
      {
        id: 'lgs-g-frodo',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Chose exile out of Bag End so Nazgûl steel would not burn Hobbiton lanes.'
        }
      },
      {
        id: 'lgs-g-sam',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Samwise Gamgee',
          entityType: 'PC',
          linkedEntityId: 'lotr-sam',
          shape: 'oval',
          portrait: SAM_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Left Gaffer’s taters and Bagshot Row behind at Gandalf’s solemn charge.'
        }
      },
      {
        id: 'lgs-g-merry',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'Merry & Pippin (Halfling Thains)',
          entityType: 'PC',
          linkedEntityId: 'lotr-merry-pippin',
          shape: 'default',
          entityWidth: 270,
          povNotes: 'Led flight through Old Forest fog past Tom Bombadil into Bree’s warm parlor.'
        }
      },
      {
        id: 'lgs-g-aragorn',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Kept unseen northern vigil around Shire borders until stepping forward at the Prancing Pony.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -75,
              offsetY: 225,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          customPorts: [
            {
              id: 'p-ranger-vigil',
              side: 'top',
              offset: 0.5,
              label: 'Ranger Vigil',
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
        id: 'lgs-g-witchking',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Witch-king of Angmar',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-witch-king',
          shape: 'oval',
          portrait: WITCH_KING_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Hunted Buckland hedges and Bree inn-beds until weathered swords intervened at Weathertop.'
        }
      }
    ],
    edges: [
      {
        id: 'el-rsh-home',
        type: 'dndEdge',
        source: 'lgs-g-bagend',
        target: 'lgs-g-frodo',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Quiet Homestead Guarded In Secret',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Peace across Hobbiton rested on unseen Ranger shields guarding Sarn Ford.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: -325,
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
        id: 'el-rsh-vigil-meta',
        type: 'dndEdge',
        source: 'lgs-g-aragorn',
        target: 'proxy-el-rsh-home',
        sourceHandle: 'p-ranger-vigil',
        targetHandle: 'target',
        data: {
          label: 'Bought Centuries Of Shire Peace',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-rsh-vm', x: 545, y: 460 }],
          publicNotes: 'Though Shire-folk mocked dusty Rangers as queer wanderers, [[Aragorn (Strider / King Elessar)|Strider]]’s kinsmen kept Black Shadows at bay.'
        }
      },
      {
        id: 'el-rsh-sam',
        type: 'dndEdge',
        source: 'lgs-g-frodo',
        target: 'lgs-g-sam',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Departed Hobbiton Before Dawn',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Shoulder to shoulder, master and gardener stepped past Brandywine Bridge into wide Middle-earth.'
        }
      },
      {
        id: 'el-rsh-conspiracy',
        type: 'dndEdge',
        source: 'lgs-g-merry',
        target: 'lgs-g-aragorn',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Guided Safe From Bree Shadows',
          color: '#0ea5e9',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Through Midgewater Marshes [[Aragorn (Strider / King Elessar)|Strider]] led four stunned hobbits off beaten roads.'
        }
      },
      {
        id: 'el-rsh-hunt',
        type: 'dndEdge',
        source: 'lgs-g-witchking',
        target: 'lgs-g-aragorn',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Stalked Hobbits To Weathertop',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Driven briefly off Amon Sûl’s ruined ring by blazing torches, [[Witch-king of Angmar|the Nine]] pursued relentlessly to Bruinen Ford.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 2: ELVEN SANCTUARIES — RIVENDELL & LOTHLORIEN (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-grp-elven': {
    id: 'sub-lotr-grp-elven',
    title: 'Realm II: Imladris & Lórien — Sanctuaries of the Three',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lge-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Houses of Vilya & Nenya — Timeless Memory & White Counsel',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'blue',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'arch',
          groupIcon: 'Sparkles',
          groupHeaderAlign: 'center',
          portrait: ELVEN_REALMS_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Rivendell Council · Caras Galadhon · Gift-Giving',
          publicNotes:
            'Between Rivendell’s waterfalls and [[Lady Galadriel (Nenya)|Lórien]]’s silver Mallorn boughs, the Elder Kindred held back Sauron’s decay until the Third Age closed.'
        }
      },
      {
        id: 'lge-g-elrond',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'Lord Elrond of Rivendell',
          entityType: 'NPC',
          linkedEntityId: 'lotr-elrond',
          shape: 'oval',
          customPorts: [
            {
              id: 'p-vilya-ward',
              side: 'right',
              offset: 0.5,
              label: 'Vilya Ward',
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
        id: 'lge-g-arwen',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'Arwen Evenstar',
          entityType: 'NPC',
          linkedEntityId: 'lotr-arwen',
          shape: 'oval',
          povNotes: 'Wove the white banner of Gondor’s star-crown in quiet Imladris twilight.'
        }
      },
      {
        id: 'lge-g-galadriel',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Lady Galadriel (Nenya)',
          entityType: 'NPC',
          linkedEntityId: 'lotr-galadriel',
          shape: 'oval',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -85,
              offsetY: -315,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          publicNotes: 'Wielder of Nenya, Ring of Adamant — even tiny gifts of cloaks, lembas, and Star-glass tipped the scales of Mordor.'
        }
      },
      {
        id: 'lge-g-aragorn',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token'
        }
      },
      {
        id: 'lge-g-phial',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Phial of Galadriel & Sting',
          entityType: 'Item',
          linkedEntityId: 'lotr-phial',
          shape: 'default',
          povNotes: 'Elven craftsmanship forged for light in the dark places when all other lights go out.'
        }
      },
      {
        id: 'lge-g-frodo',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token'
        }
      }
    ],
    edges: [
      {
        id: 'el-rel-council',
        type: 'dndEdge',
        source: 'lge-g-elrond',
        target: 'lge-g-arwen',
        sourceHandle: 'p-vilya-ward',
        targetHandle: 'l',
        data: {
          label: 'Father & Twilight Daughter',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Facing the bitter parting beyond the circles of the world, father and daughter held Imladris’s peace together.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#a855f7', size: 'sm', visibility: 'public' }
          ],
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -120,
              offsetY: 165,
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
        id: 'el-rel-choice-meta',
        type: 'dndEdge',
        source: 'lge-g-aragorn',
        target: 'proxy-el-rel-council',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Mortal Love Cost Elrond His Daughter',
          color: '#a855f7',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-rel-cm', x: 380, y: 470 }],
          publicNotes: 'Winning the Reunited Crown meant [[Lord Elrond of Rivendell|Elrond]] must sail West while [[Arwen Evenstar]] stayed behind unto mortal death.'
        }
      },
      {
        id: 'el-rel-grandmother',
        type: 'dndEdge',
        source: 'lge-g-galadriel',
        target: 'lge-g-arwen',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Blessed Lórien Troth With Kin',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Grandmother [[Lady Galadriel (Nenya)|Galadriel]] clothed Aragorn in silver and saw Arwen’s fate mirror Lúthien’s.'
        }
      },
      {
        id: 'el-rel-gifts',
        type: 'dndEdge',
        source: 'lge-g-galadriel',
        target: 'lge-g-frodo',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Bestowed Elven Cloaks & Waybread',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Lembas, rope, and grey twilight cloaks kept the broken Fellowship alive across stone and marsh.'
        }
      },
      {
        id: 'el-rel-phial',
        type: 'dndEdge',
        source: 'lge-g-phial',
        target: 'lge-g-frodo',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Starlight Carried In Mordor Dark',
          color: '#7dd3fc',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'When Frodo and Sam stood in black tunnels far from stars, the [[Phial of Galadriel & Sting|Phial]] burned unbroken.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 3: THE NINE WALKERS (MODERN · PUBLIC)
  // ==========================================================================
  'sub-lotr-grp-fellowship': {
    id: 'sub-lotr-grp-fellowship',
    title: 'Realm III: The Nine Walkers — Moria & Breaking',
    canvasTheme: 'modern',
    playerVisible: true,
    nodes: [
      {
        id: 'lgf-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Company of the Ring — Nine Companions Versus the Nine Riders',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'gold',
          groupOpacity: 0.14,
          groupBorderStyle: 'double',
          groupShape: 'beveled',
          groupIcon: 'Shield',
          groupHeaderAlign: 'center',
          portrait: FELLOWSHIP_RING_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Rivendell Departure · Khazad-dûm · Parth Galen Breaking',
          publicNotes:
            'Nine walkers set against the Nine Riders — united not by oath or law, yet holding faith across fire and breaking.'
        }
      },
      {
        id: 'lgf-g-gandalf',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token',
          customPorts: [
            {
              id: 'p-guide-loss',
              side: 'right',
              offset: 0.5,
              label: 'Bridge Fall',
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
        id: 'lgf-g-aragorn',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token'
        }
      },
      {
        id: 'lgf-g-frodo',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token'
        }
      },
      {
        id: 'lgf-g-legolas',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'Legolas Greenleaf',
          entityType: 'PC',
          linkedEntityId: 'lotr-legolas',
          shape: 'oval',
          portrait: LEGOLAS_TOKEN_ART,
          portraitMode: 'token'
        }
      },
      {
        id: 'lgf-g-gimli',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Gimli, Son of Glóin',
          entityType: 'PC',
          linkedEntityId: 'lotr-gimli',
          shape: 'oval',
          portrait: GIMLI_TOKEN_ART,
          portraitMode: 'token',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -85,
              offsetY: 225,
              width: 410,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          publicNotes: 'Forged unlikely kinship with Woodland Prince [[Legolas Greenleaf]] after bitter centuries of Dwarf-Elf estrangement.'
        }
      },
      {
        id: 'lgf-g-boromir',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Boromir of Gondor',
          entityType: 'PC',
          linkedEntityId: 'lotr-boromir',
          shape: 'default',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -70,
              offsetY: 225,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          publicNotes: 'Fell defending Hobbit companions beside Parth Galen — blown down Great River Anduin in Elven boat.'
        }
      }
    ],
    edges: [
      {
        id: 'el-rfl-mantle',
        type: 'dndEdge',
        source: 'lgf-g-gandalf',
        target: 'lgf-g-aragorn',
        sourceHandle: 'p-guide-loss',
        targetHandle: 'l',
        data: {
          label: 'Lost Wizard Passed Command South',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Fly, you fools! Gandalf’s fall in Moria placed heavy leadership of the Nine squarely upon [[Aragorn (Strider / King Elessar)|Aragorn]]’s shoulders.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#e11d48', size: 'sm', visibility: 'public' }
          ]
        }
      },
      {
        id: 'el-rfl-elf-dwarf',
        type: 'dndEdge',
        source: 'lgf-g-legolas',
        target: 'lgf-g-gimli',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Dwarf-Elf Unbreakable Friendship',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'From blindfold walk beneath Lórien trees onward, [[Legolas Greenleaf]] and [[Gimli, Son of Glóin|Gimli]] rode double on Arod through every battle.'
        }
      },
      {
        id: 'el-rfl-break',
        type: 'dndEdge',
        source: 'lgf-g-aragorn',
        target: 'lgf-g-frodo',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Respected Frodo’s Eastward Choice',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'With Boromir dead and Orcs seizing Merry and Pippin, [[Aragorn (Strider / King Elessar)|Aragorn]] let Frodo slip toward Mordor un-pursued.'
        }
      },
      {
        id: 'el-rfl-boromir-split-meta',
        type: 'dndEdge',
        source: 'lgf-g-boromir',
        target: 'proxy-el-rfl-mantle',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Fierce Hope Split At Parth Galen',
          color: '#e11d48',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-rfl-bs', x: 960, y: 460 }],
          publicNotes: 'Bereft of Gandalf’s steady counsel after Moria, the Company fractured over Minas Tirith versus Mount Doom.'
        }
      },
      {
        id: 'el-rfl-hunt',
        type: 'dndEdge',
        source: 'lgf-g-gimli',
        target: 'lgf-g-boromir',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Laid Fallen Captain Upon Great River',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Three Hunters sang lament beside Rauros Falls before running 45 leagues across Rohan to rescue captive friends.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 4: ISENGARD & FANGORN (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-grp-isengard': {
    id: 'sub-lotr-grp-isengard',
    title: 'Realm IV: Orthanc Smelters & Last March of the Ents',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lgi-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Ring of Isengard & Deep Fangorn — Metal & Wheels Against Living Root',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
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
          groupSubtitle: 'Nan Curunír · Wellinghall · Broken Dams of the Isen',
          dmNotes: 'For years [[Saruman of Many Colours|Saruman]] burned ancient [[Treebeard & The Ents of Fangorn|Fangorn]] groves to feed Uruk furnaces — forgetting how terribly slow wrath wakes when old trees decide.'
        }
      },
      {
        id: 'lgi-g-saruman',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'Saruman of Many Colours',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-saruman',
          shape: 'oval',
          portrait: SARUMAN_TOKEN_ART,
          portraitMode: 'token',
          customPorts: [
            {
              id: 'p-smelter-iron',
              side: 'right',
              offset: 0.5,
              label: 'Iron Forges',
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
        id: 'lgi-g-uruk',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'Uruk-hai of Orthanc',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-uruk-hai',
          shape: 'default',
          isHidden: true
        }
      },
      {
        id: 'lgi-g-grima',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Gríma Wormtongue',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-grima',
          shape: 'sticky'
        }
      },
      {
        id: 'lgi-g-merry',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'Merry & Pippin (Halfling Thains)',
          entityType: 'PC',
          linkedEntityId: 'lotr-merry-pippin',
          shape: 'default',
          entityWidth: 270
        }
      },
      {
        id: 'lgi-g-treebeard',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Treebeard & The Ents of Fangorn',
          entityType: 'NPC',
          linkedEntityId: 'lotr-treebeard',
          shape: 'default',
          entityWidth: 275,
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -75,
              offsetY: 215,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          dmNotes: 'Small hobbits proved the rushing pebbles starting an Entmoot avalanche that flooded Isengard clean.'
        }
      },
      {
        id: 'lgi-g-gandalf',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token'
        }
      }
    ],
    edges: [
      {
        id: 'el-ris-uruk',
        type: 'dndEdge',
        source: 'lgi-g-saruman',
        target: 'lgi-g-uruk',
        sourceHandle: 'p-smelter-iron',
        targetHandle: 'l',
        data: {
          label: 'Forged Ten Thousand Pikes',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Unemptying deep breeding caverns, Saruman hurled an army straight toward Helm’s Deep leaving Orthanc unguarded behind.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#10b981', size: 'sm', visibility: 'dm' }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: -325,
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
        id: 'el-ris-ents-meta',
        type: 'dndEdge',
        source: 'lgi-g-treebeard',
        target: 'proxy-el-ris-uruk',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Awakened Forests Smashed Ring Wall',
          color: '#10b981',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-ris-em', x: 545, y: 455 }],
          dmNotes: 'Marching out as Saruman’s Uruks emptied Nan Curunír, Huorns and Ents crushed Isengard’s iron war engine.'
        }
      },
      {
        id: 'el-ris-spark',
        type: 'dndEdge',
        source: 'lgi-g-merry',
        target: 'lgi-g-treebeard',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Kindled Hastiness Of Old Ent',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Drinking tall Ent-draughts and showing tree-stumps broke Fangorn’s long silence.'
        }
      },
      {
        id: 'el-ris-grima',
        type: 'dndEdge',
        source: 'lgi-g-uruk',
        target: 'lgi-g-grima',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Opened Edoras Door By Guile',
          color: '#eab308',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: '[[Gríma Wormtongue]] stalled Gondor-Rohan riders until Gandalf and Théoden broke his grip.'
        }
      },
      {
        id: 'el-ris-gandalf',
        type: 'dndEdge',
        source: 'lgi-g-gandalf',
        target: 'lgi-g-treebeard',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Summoned Huorn Wall To Helm’s Deep',
          color: '#e2e8f0',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'While Ents broke Isengard’s dams, [[Gandalf the Grey / White|Gandalf]] sped Huorn shadows down to swallow retreating Orcs.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 5: KINGDOM OF ROHAN — HORNBURG & RED ARROW (MODERN · PUBLIC)
  // ==========================================================================
  'sub-lotr-grp-rohan': {
    id: 'sub-lotr-grp-rohan',
    title: 'Realm V: Kingdom of Rohan — Meduseld & Hornburg',
    canvasTheme: 'modern',
    playerVisible: true,
    nodes: [
      {
        id: 'lgr-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Eorl’s Children & The Golden Hall — Riders of the Riddermark',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'amber',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'beveled',
          groupIcon: 'Sword',
          groupHeaderAlign: 'center',
          portrait: ROHAN_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Edoras · Helm’s Deep · Dunharrow Muster',
          publicNotes:
            'Healed from Wormtongue’s whisper by [[Gandalf the Grey / White|the White Rider]], [[King Théoden of Rohan]] held the Hornburg through black rain and answered Gondor’s Red Arrow.'
        }
      },
      {
        id: 'lgr-g-theoden',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'King Théoden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-theoden',
          shape: 'oval',
          customPorts: [
            {
              id: 'p-red-arrow',
              side: 'right',
              offset: 0.5,
              label: 'Oath of Eorl',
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
        id: 'lgr-g-hornburg',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: "Helm's Deep (Hornburg)",
          entityType: 'Location',
          linkedEntityId: 'lotr-helms-deep',
          shape: 'default',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -85,
              offsetY: -315,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          publicNotes: 'Never has the Hornburg fallen while Men defended it — holding firm through blasting fire until Erkenbrand rode at dawn.'
        }
      },
      {
        id: 'lgr-g-eomer',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Éomer, Marshal of the Mark',
          entityType: 'PC',
          linkedEntityId: 'lotr-eomer',
          shape: 'default',
          entityWidth: 265
        }
      },
      {
        id: 'lgr-g-grima',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'Gríma Wormtongue',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-grima',
          shape: 'sticky'
        }
      },
      {
        id: 'lgr-g-eowyn',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Éowyn, Shieldmaiden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-eowyn',
          shape: 'oval',
          entityWidth: 275,
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -75,
              offsetY: 225,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          publicNotes: 'Guarded Edoras civilians at Dunharrow while secretly aching to escape a gilded cage and win honor beside Rohan’s spears.'
        }
      },
      {
        id: 'lgr-g-aragorn',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token'
        }
      }
    ],
    edges: [
      {
        id: 'el-rro-hornburg',
        type: 'dndEdge',
        source: 'lgr-g-theoden',
        target: 'lgr-g-hornburg',
        sourceHandle: 'p-red-arrow',
        targetHandle: 'l',
        data: {
          label: 'Rode With Horn & Golden Banner',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Out from the Deeping Coomb gates [[King Théoden of Rohan]] led the last sun-lit cavalry charge of Hornburg night.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#dc2626', size: 'sm', visibility: 'public' }
          ]
        }
      },
      {
        id: 'el-rro-grima-meta',
        type: 'dndEdge',
        source: 'lgr-g-grima',
        target: 'proxy-el-rro-hornburg',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Nearly Left Westfold Defense Empty',
          color: '#dc2626',
          lineStyle: 'dashed',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-rro-gm', x: 425, y: 455 }],
          publicNotes: 'Years of [[Gríma Wormtongue]]’s subtle poison nearly stranded Rohan’s Marshals scattered when Isengard struck.'
        }
      },
      {
        id: 'el-rro-eomer',
        type: 'dndEdge',
        source: 'lgr-g-hornburg',
        target: 'lgr-g-eomer',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Held Caves & Battlements Together',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'Fighting back-to-back beside Aragorn and Gimli upon the Deeping Wall, [[Éomer, Marshal of the Mark|Éomer]] proved fierce loyalty.'
        }
      },
      {
        id: 'el-rro-eowyn',
        type: 'dndEdge',
        source: 'lgr-g-eowyn',
        target: 'lgr-g-aragorn',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Bittersweet Shadow At Dunharrow',
          color: '#a855f7',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Seeing Aragorn depart into Dwimorberg’s dark door broke [[Éowyn, Shieldmaiden of Rohan|Éowyn]] toward desperate courage in armor.'
        }
      },
      {
        id: 'el-rro-kin',
        type: 'dndEdge',
        source: 'lgr-g-theoden',
        target: 'lgr-g-eowyn',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Raised Niece Like Own Daughter',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          waypoints: [{ id: 'wp-rro-kin', x: 545, y: 495 }],
          publicNotes: 'Named Éowyn ruler of Edoras in the Riders’ absence before the hosts turned toward Gondor’s aid.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 6A: GONDOR PUBLIC — WHITE CITY & BEACONS (PARCHMENT · PUBLIC)
  // ==========================================================================
  'sub-lotr-grp-gondor-public': {
    id: 'sub-lotr-grp-gondor-public',
    title: 'Realm VI.A: Minas Tirith & Lighting of the Beacons',
    canvasTheme: 'parchment',
    playerVisible: true,
    nodes: [
      {
        id: 'lggp-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Kingdom of Gondor — Seven Tiers, Beacons & Ithilien Watch',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'gold',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupIcon: 'Crown',
          groupHeaderAlign: 'center',
          portrait: GONDOR_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Amon Dîn · Minas Tirith · Rangers of Henneth Annûn',
          publicNotes: 'Along Mindolluin’s white walls, beacons burned across seven peaks summoning Rohan to Gondor’s darkest hour.'
        }
      },
      {
        id: 'lggp-g-minas',
        type: 'entity',
        position: { x: 75, y: 195 },
        data: {
          label: 'Minas Tirith (White City)',
          entityType: 'Location',
          linkedEntityId: 'lotr-minas-tirith',
          shape: 'default',
          portrait: MINAS_TIRITH_CARD_ART,
          portraitMode: 'card',
          customPorts: [
            {
              id: 'p-beacons-lit',
              side: 'right',
              offset: 0.5,
              label: 'Beacon Fire',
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
        id: 'lggp-g-denethor',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'Steward Denethor II',
          entityType: 'NPC',
          linkedEntityId: 'lotr-denethor',
          shape: 'default',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -85,
              offsetY: -315,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'solid'
            }
          },
          publicNotes: 'Sent the ancient Red Arrow Northward even as darkness crept along Anduin’s gray current.'
        }
      },
      {
        id: 'lggp-g-faramir',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Faramir of Ithilien',
          entityType: 'NPC',
          linkedEntityId: 'lotr-faramir',
          shape: 'default'
        }
      },
      {
        id: 'lggp-g-gandalf',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'Gandalf the Grey / White',
          entityType: 'Istari & Maiar',
          linkedEntityId: 'lotr-gandalf',
          shape: 'oval',
          portrait: GANDALF_TOKEN_ART,
          portraitMode: 'token'
        }
      },
      {
        id: 'lggp-g-merry',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Merry & Pippin (Halfling Thains)',
          entityType: 'PC',
          linkedEntityId: 'lotr-merry-pippin',
          shape: 'default',
          entityWidth: 270,
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -75,
              offsetY: 215,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          publicNotes: 'Sworn into Citadel Guard service, Peregrin Took walked white stone battlements wearing silver-and-sable livery.'
        }
      },
      {
        id: 'lggp-g-anduril',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Andúril (Flame of the West)',
          entityType: 'Item',
          linkedEntityId: 'lotr-anduril',
          shape: 'default',
          entityWidth: 265
        }
      }
    ],
    edges: [
      {
        id: 'el-rgp-beacons',
        type: 'dndEdge',
        source: 'lggp-g-minas',
        target: 'lggp-g-denethor',
        sourceHandle: 'p-beacons-lit',
        targetHandle: 'l',
        data: {
          label: 'Seven Warning Fires Across Peaks',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes: 'From Amon Dîn to Halifirien, flame raced west across cloud-veiled peaks summoning Eorl’s sons.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'public' }
          ]
        }
      },
      {
        id: 'el-rgp-gandalf-meta',
        type: 'dndEdge',
        source: 'lggp-g-gandalf',
        target: 'proxy-el-rgp-beacons',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Rode Shadowfax Through Darkness',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-rgp-gm', x: 545, y: 465 }],
          publicNotes: 'Rushing ahead of storm-clouds with Peregrin Took, [[Gandalf the Grey / White|Gandalf]] rallied outer garrisons before siege gates shut.'
        }
      },
      {
        id: 'el-rgp-faramir',
        type: 'dndEdge',
        source: 'lggp-g-denethor',
        target: 'lggp-g-faramir',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Commanded Forward River Watch',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes: 'Though heart-cold, [[Steward Denethor II|Denethor]] entrusted eastern Anduin crossings to dutiful [[Faramir of Ithilien|Faramir]].'
        }
      },
      {
        id: 'el-rgp-pippin',
        type: 'dndEdge',
        source: 'lggp-g-gandalf',
        target: 'lggp-g-merry',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Fool of a Took Became Knight',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Swearing fealty for Boromir’s debt, Pippin earned his honorable place in Minas Tirith’s Tower Guard.'
        }
      },
      {
        id: 'el-rgp-king-return',
        type: 'dndEdge',
        source: 'lggp-g-merry',
        target: 'lggp-g-anduril',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'White Sapling & Heir’s Sword',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Old verses foretold the White City enduring until [[Andúril (Flame of the West)|the Sword]] and its rightful King returned.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 6B: BATTLE OF THE PELENNOR FIELDS (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-grp-gondor-pelennor': {
    id: 'sub-lotr-grp-gondor-pelennor',
    title: 'Realm VI.B: Pelennor Fields — Grond, Dawn & Prophecy',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lggx-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Great Battle of Our Time — Grond, Rohirrim Dawn & Harlond Ships',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'rose',
          groupOpacity: 0.16,
          groupBorderStyle: 'dashed',
          groupShape: 'beveled',
          groupIcon: 'Sword',
          groupHeaderAlign: 'center',
          portrait: PELENNOR_CARD_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Shattered Great Gate · Ride of the Rohirrim · Threefold Turn of Battle',
          dmNotes: 'At dawn’s blackest brink [[King Théoden of Rohan|Théoden]]’s horns blew, [[Éowyn, Shieldmaiden of Rohan|Éowyn]] felled Angmar’s Lord, and [[Aragorn (Strider / King Elessar)|Aragorn]] stepped off Harlond ships.'
        }
      },
      {
        id: 'lggx-g-witchking',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'Witch-king of Angmar',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-witch-king',
          shape: 'oval',
          portrait: WITCH_KING_TOKEN_ART,
          portraitMode: 'token',
          customPorts: [
            {
              id: 'p-grond-breach',
              side: 'right',
              offset: 0.5,
              label: 'Great Gate',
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
        id: 'lggx-g-pelennor',
        type: 'entity',
        position: { x: 825, y: 185 },
        data: {
          label: 'Battle of the Pelennor Fields',
          entityType: 'Event',
          linkedEntityId: 'lotr-pelennor',
          shape: 'default',
          entityWidth: 270,
          portrait: PELENNOR_CARD_ART,
          portraitMode: 'card',
          isHidden: true,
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
          },
          dmNotes: 'Three mighty waves collided on green Pelennor grass: Rohirrim spears from the North, Witch-king darkness, and Aragorn’s Grey Company from the South.'
        }
      },
      {
        id: 'lggx-g-eowyn',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: 'Éowyn, Shieldmaiden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-eowyn',
          shape: 'oval',
          entityWidth: 275
        }
      },
      {
        id: 'lggx-g-theoden',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'King Théoden of Rohan',
          entityType: 'PC',
          linkedEntityId: 'lotr-theoden',
          shape: 'oval'
        }
      },
      {
        id: 'lggx-g-aragorn',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Aragorn (Strider / King Elessar)',
          entityType: 'PC',
          linkedEntityId: 'lotr-aragorn',
          shape: 'oval',
          entityWidth: 325,
          portrait: ARAGORN_TOKEN_ART,
          portraitMode: 'token',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -75,
              offsetY: 225,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          dmNotes: 'Black sails proved empty of Corsairs — bursting open as White Tree, Seven Stars, and southern Gondor legions!'
        }
      },
      {
        id: 'lggx-g-deadmen',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Dead Men of Dunharrow',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-dead-men',
          shape: 'default',
          isHidden: true
        }
      }
    ],
    edges: [
      {
        id: 'el-rpl-grond',
        type: 'dndEdge',
        source: 'lggx-g-witchking',
        target: 'lggx-g-pelennor',
        sourceHandle: 'p-grond-breach',
        targetHandle: 'l',
        data: {
          label: 'Shattered Gate With Black Grond',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Three blows of the wolf-headed ram broke Minas Tirith’s steel gate — right as cock-crow and golden horns echoed across Pelennor!',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#eab308', size: 'sm', visibility: 'dm' }
          ]
        }
      },
      {
        id: 'el-rpl-dawn-meta',
        type: 'dndEdge',
        source: 'lggx-g-theoden',
        target: 'proxy-el-rpl-grond',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Ride To Ruin & World’s Ending!',
          color: '#eab308',
          lineStyle: 'solid',
          thickness: 3,
          direction: 'forward',
          waypoints: [{ id: 'wp-rpl-dm', x: 545, y: 465 }],
          dmNotes: 'Six thousand spears following Snowmane broke siege terror at the exact heartbeat the Great Gate fell.'
        }
      },
      {
        id: 'el-rpl-eowyn',
        type: 'dndEdge',
        source: 'lggx-g-eowyn',
        target: 'lggx-g-pelennor',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Felled Angmar Chief Alongside Merry',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'A woman and a halfling together unmade the invulnerable Lord of the Nazgûl beside fallen King Théoden.'
        }
      },
      {
        id: 'el-rpl-corsair',
        type: 'dndEdge',
        source: 'lggx-g-deadmen',
        target: 'lggx-g-aragorn',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Cleared Pelargir Fleet Before Dawn',
          color: '#38bdf8',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Because [[Dead Men of Dunharrow|the Grey Host]] routed Pelargir, Aragorn sailed Gondor’s liberated southern soldiers straight to Harlond.'
        }
      },
      {
        id: 'el-rpl-rejoin',
        type: 'dndEdge',
        source: 'lggx-g-aragorn',
        target: 'lggx-g-pelennor',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Joined Eomer Amid Singing Blades',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'In the hour of desperate stalemate, Éomer laughed aloud seeing Andúril and the Star of Elendil charging off black sails.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 7: LAND OF MORDOR & MOUNT DOOM (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-lotr-grp-mordor': {
    id: 'sub-lotr-grp-mordor',
    title: 'Realm VII: Land of Shadow — Gorgoroth & Sammath Naur',
    canvasTheme: 'corkboard',
    playerVisible: false,
    nodes: [
      {
        id: 'lgm-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Land of Shadow — Ephel Dúath, Shelob’s Stairs & Volcano Heart',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'rose',
          groupOpacity: 0.16,
          groupBorderStyle: 'dashed',
          groupShape: 'octagon',
          groupIcon: 'Flame',
          groupHeaderAlign: 'center',
          portrait: MORDOR_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Black Gate · Torech Ungol · Plateau of Gorgoroth · Orodruin',
          dmNotes: 'No great army could march openly into Gorgoroth — victory required two starving halflings, one wretched guide, and Barad-dûr’s empty road.'
        }
      },
      {
        id: 'lgm-g-sauron',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'Sauron the Dark Lord',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-sauron',
          shape: 'oval',
          portrait: SAURON_TOKEN_ART,
          portraitMode: 'token',
          customPorts: [
            {
              id: 'p-eye-focus',
              side: 'right',
              offset: 0.5,
              label: 'Eye Focus',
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
        id: 'lgm-g-blackgate',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'The Black Gate (Morannon)',
          entityType: 'Location',
          linkedEntityId: 'lotr-black-gate',
          shape: 'default',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -315,
              width: 410,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          dmNotes: 'Emptying Udûn and Gorgoroth outward onto Morannon left Sammath Naur unguarded behind him.'
        }
      },
      {
        id: 'lgm-g-doom',
        type: 'entity',
        position: { x: 1500, y: 185 },
        data: {
          label: 'Mount Doom (Cracks of Doom)',
          entityType: 'Location',
          linkedEntityId: 'lotr-mount-doom',
          shape: 'default',
          entityWidth: 275,
          portrait: MOUNT_DOOM_CARD_ART,
          portraitMode: 'card',
          isHidden: true
        }
      },
      {
        id: 'lgm-g-shelob',
        type: 'entity',
        position: { x: 75, y: 635 },
        data: {
          label: 'Shelob of Torech Ungol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-shelob',
          shape: 'default',
          entityWidth: 265,
          portrait: SHELOB_LAIR_CARD_ART,
          portraitMode: 'card',
          isHidden: true
        }
      },
      {
        id: 'lgm-g-frodo',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: 'Frodo Baggins (Ring-bearer)',
          entityType: 'Ring-bearer',
          linkedEntityId: 'lotr-frodo',
          shape: 'oval',
          entityWidth: 280,
          portrait: FRODO_TOKEN_ART,
          portraitMode: 'token',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -75,
              offsetY: 225,
              width: 425,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          dmNotes: 'Crawling across cinder slopes beside Sam, Frodo reached the Chambers of Fire while Sauron gazed purely toward Morannon.'
        }
      },
      {
        id: 'lgm-g-gollum',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'Gollum / Sméagol',
          entityType: 'Shadow & Servant',
          linkedEntityId: 'lotr-gollum',
          shape: 'oval',
          portrait: GOLLUM_TOKEN_ART,
          portraitMode: 'token'
        }
      }
    ],
    edges: [
      {
        id: 'el-rmo-eye',
        type: 'dndEdge',
        source: 'lgm-g-sauron',
        target: 'lgm-g-blackgate',
        sourceHandle: 'p-eye-focus',
        targetHandle: 'l',
        data: {
          label: 'Massed Every Legion To Morannon',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Ten-to-one odds gathered around Slag Hills while the narrow Sammath Naur fissure lay empty.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ]
        }
      },
      {
        id: 'el-rmo-feint-meta',
        type: 'dndEdge',
        source: 'lgm-g-frodo',
        target: 'proxy-el-rmo-eye',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Emptied Road Behind For Ring-bearers',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-rmo-fm', x: 545, y: 465 }],
          dmNotes: 'When Orc-regiments marched north to Morannon, two halflings could finally cross Gorgoroth.'
        }
      },
      {
        id: 'el-rmo-road',
        type: 'dndEdge',
        source: 'lgm-g-shelob',
        target: 'lgm-g-frodo',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Survived Cirith Ungol’s Secret Pass',
          color: '#f97316',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Because Sauron trusted Shelob as unpaid gatekeeper of the stairs, nobody inspected Frodo’s escape.'
        }
      },
      {
        id: 'el-rmo-climb',
        type: 'dndEdge',
        source: 'lgm-g-frodo',
        target: 'lgm-g-gollum',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Final Wrestle Upon Sammath Naur',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'bidirectional',
          dmNotes: 'At the edge of doom, [[Gollum / Sméagol]] tore Ring and finger free — dancing straight over the precipice.'
        }
      },
      {
        id: 'el-rmo-erupt',
        type: 'dndEdge',
        source: 'lgm-g-gollum',
        target: 'lgm-g-doom',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Shattered Barad-dûr In Fire',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 3,
          direction: 'forward',
          dmNotes: 'Gold melted inside [[Mount Doom (Cracks of Doom)|Orodruin]] — snapping Barad-dûr’s dark foundation clean.'
        }
      }
    ]
  },

  // ==========================================================================
  // GROUP 8: THE UNSEEN SHADOW & CAUSAL WEB (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-lotr-grp-unseen': {
    id: 'sub-lotr-grp-unseen',
    title: 'Realm VIII: Unseen Vault — Palantíri, Pity & Providence',
    canvasTheme: 'arcane',
    playerVisible: false,
    nodes: [
      {
        id: 'lgu-g-frame',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Unseen Engines of the War — Seeing-Stones, Mercy & Unimagined Paths',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1840,
          groupHeight: 820,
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
          groupSubtitle: 'Master Meta-Network · Why Pride Collapsed Before Small Mercies',
          dmNotes: 'Beneath marching legions lay four hidden levers governing Middle-earth’s fate: [[DM Secret: The Palantír Network]], [[DM Secret: Bilbo\'s Mercy & Gollum\'s Fate]], [[DM Secret: No Living Man Prophecy]], and [[DM Secret: Aragorn\'s Black Gate Feint]].'
        }
      },
      {
        id: 'lgu-g-palantir',
        type: 'entity',
        position: { x: 75, y: 205 },
        data: {
          label: 'DM Secret: The Palantír Network',
          entityType: 'Item',
          linkedEntityId: 'lotr-secret-palantir',
          shape: 'sticky',
          entityWidth: 280,
          isHidden: true,
          customPorts: [
            {
              id: 'p-stone-web',
              side: 'right',
              offset: 0.5,
              label: 'Stone Web',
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
        id: 'lgu-g-quest',
        type: 'entity',
        position: { x: 825, y: 205 },
        data: {
          label: 'DM Secret: Destruction Unimagined by Sauron',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-ring-quest',
          shape: 'sticky',
          entityWidth: 315,
          isHidden: true,
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: -315,
              width: 445,
              height: 150,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'dashed'
            }
          },
          dmNotes: 'Every great strategy assumed Sauron could never conceive willful renunciation — making hobbits invisible beneath Barad-dûr’s nose.'
        }
      },
      {
        id: 'lgu-g-feint',
        type: 'entity',
        position: { x: 1500, y: 205 },
        data: {
          label: "DM Secret: Aragorn's Black Gate Feint",
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-mordor-feint',
          shape: 'sticky',
          entityWidth: 305,
          isHidden: true
        }
      },
      {
        id: 'lgu-g-eowyn',
        type: 'entity',
        position: { x: 75, y: 665 },
        data: {
          label: 'DM Secret: No Living Man Prophecy',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-eowyn',
          shape: 'sticky',
          entityWidth: 290,
          isHidden: true
        }
      },
      {
        id: 'lgu-g-pity',
        type: 'entity',
        position: { x: 825, y: 665 },
        data: {
          label: "DM Secret: Bilbo's Mercy & Gollum's Fate",
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-pity',
          shape: 'sticky',
          entityWidth: 300,
          isHidden: true,
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -85,
              offsetY: 215,
              width: 445,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          dmNotes: 'Eru’s quiet Providence completed what even Gandalf’s lore foresaw: Bilbo’s unforced mercy in Moria-dark saved all the Free Peoples.'
        }
      },
      {
        id: 'lgu-g-scouring',
        type: 'entity',
        position: { x: 1500, y: 665 },
        data: {
          label: 'DM Secret: Sharkey & Fourth Age Renewal',
          entityType: 'Event',
          linkedEntityId: 'lotr-secret-scouring',
          shape: 'sticky',
          entityWidth: 305,
          isHidden: true
        }
      }
    ],
    edges: [
      {
        id: 'el-run-stone',
        type: 'dndEdge',
        source: 'lgu-g-palantir',
        target: 'lgu-g-quest',
        sourceHandle: 'p-stone-web',
        targetHandle: 'l',
        data: {
          label: 'Flipped From Trap Into Decoy Lever',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'What Sauron forged to trap Saruman and Denethor became Aragorn’s mirror-blade distracting Mordor completely.',
          labelPorts: [
            { id: 'target', side: 'bottom', offset: 0.5, shape: 'diamond', color: '#38bdf8', size: 'sm', visibility: 'dm' }
          ]
        }
      },
      {
        id: 'el-run-feint',
        type: 'dndEdge',
        source: 'lgu-g-quest',
        target: 'lgu-g-feint',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Weaponized Dark Lord’s Expectation',
          color: '#eab308',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Challenging Morannon confirmed Sauron’s delusion that a greedy captain carried the One Ring.'
        }
      },
      {
        id: 'el-run-pity-meta',
        type: 'dndEdge',
        source: 'lgu-g-pity',
        target: 'proxy-el-run-stone',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Mercy Fulfilled What Swords Bought',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-run-pm', x: 545, y: 455 }],
          dmNotes: 'Even after strategy emptied Gorgoroth’s road, only [[DM Secret: Bilbo\'s Mercy & Gollum\'s Fate|pity]] finished the errand at Orodruin.'
        }
      },
      {
        id: 'el-run-prophecy',
        type: 'dndEdge',
        source: 'lgu-g-eowyn',
        target: 'lgu-g-pity',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Unlikely Hands Unmade Ancient Doom',
          color: '#f59e0b',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'A woman, a Squire of Rohan, and a fallen river-hobbit overturned every proud prophecy of the Dark Lord.'
        }
      },
      {
        id: 'el-run-dawn',
        type: 'dndEdge',
        source: 'lgu-g-pity',
        target: 'lgu-g-scouring',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Closed Third Age Into Green Renewal',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'After Sharkey fell at Bag End door, green growth healed scar and ash alike from Ithilien to Hobbiton.'
        }
      }
    ]
  }
}
