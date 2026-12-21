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
  GIEDI_PRIME_BANNER_ART,
  GOLDEN_LION_BANNER_ART,
  HAYT_TOKEN_ART,
  IRULAN_TOKEN_ART,
  JESSICA_TOKEN_ART,
  PAUL_TOKEN_ART,
  SCYTALE_TOKEN_ART,
  SHAI_HULUD_BANNER_ART,
  SISTERHOOD_BANNER_ART,
  STILGAR_TOKEN_ART,
  STONE_BURNER_BANNER_ART,
  WALLACH_CABAL_BANNER_ART
} from './duneArt'

/**
 * 13 Multi-POV & Meta-Connection Sub-Maps expanding Dune: Chronicles of Muad'Dib
 * from 17 to 30 nested maps:
 *   - Paul's 4-Map Chronicle (shows 3 pills + "+1" overflow popover in DM mode; 2 public in Player View):
 *       P1. sub-dune-paul-caladan (Parchment · Player-Visible)
 *       P3. sub-dune-paul-golden-trap (Corkboard · DM-Only)
 *       P4. sub-dune-paul-preacher (Modern · DM-Only)
 *   - Hayt's 3-Map Split-Mind Triad (1 Public Mask + 2 Secret Truths):
 *       H1. sub-dune-hayt-court (Parchment · Player-Visible)
 *       H3. sub-dune-hayt-awakened (Arcane · DM-Only)
 *   - Princess Irulan's Public Chronicle Counterpart:
 *       I1. sub-dune-irulan-chronicle (Parchment · Player-Visible)
 *   - St. Alia's Public Regency Counterpart:
 *       A1. sub-dune-alia-temple (Parchment · Player-Visible)
 *   - Arrakeen's Secret Assassination Kill-Chain Counterpart:
 *       AR2. sub-dune-grp-arrakeen-killchain (Corkboard · DM-Only)
 *   - Previously Unmapped Overmap Groups (All 7/7 Groups Now Covered):
 *       BG1. sub-dune-grp-bg-public (Parchment · Player-Visible)
 *       BG2. sub-dune-grp-bg-breeding (Arcane · DM-Only)
 *       FR1. sub-dune-grp-fremen-ecology (Parchment · Player-Visible)
 *       FR2. sub-dune-grp-fremen-schism (Corkboard · DM-Only)
 *       HK1. sub-dune-grp-harkonnen-shadow (Corkboard · DM-Only)
 */
export const DUNE_MULTI_POV_SUB_MAPS: Record<string, SubMapDocument> = {
  // ==========================================================================
  // PAUL I: PAUL OF CALADAN — THE DUKE'S HEIR (PARCHMENT · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-paul-caladan': {
    id: 'sub-dune-paul-caladan',
    title: "I. Paul of Caladan — The Duke's Heir",
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Flashback',
    lensColor: 'violet',
    narratorSubtitle: 'Recorded by Princess Irulan · In My Father’s House',
    nodes: [
      {
        id: 'spc-grp-castle',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Castle Caladan — Sea-World Training & Ducal Oath',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1520,
          groupHeight: 980,
          hasBackground: true,
          groupColor: 'emerald',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'beveled',
          groupIcon: 'Shield',
          groupHeaderAlign: 'center',
          portrait: CALADAN_ATREIDES_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Before the Imperium Tested Him · Mentat, Voice & Blade',
          publicNotes:
            'Before he walked among sandworms as Muad’Dib, Paul Atreides was shaped by ocean winds, warm honor, and the strictest tutors an ancient House could command.\n— Princess Irulan, A Child’s History of Muad’Dib'
        }
      },
      {
        id: 'spc-paul',
        type: 'entity',
        position: { x: 640, y: 590 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.1,
          bgColor: '#0f172a',
          statusIcons: ['Crown', 'Sparkles'],
          povNotes:
            'On [[Caladan (Ancestral World)|Caladan]], my world was smaller than one sea-cliff — yet [[Duke Leto Atreides|Father]], [[Lady Jessica|Mother]], and my swordmasters forged every reflex that later saved my life on Arrakis.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -865,
              offsetY: -65,
              width: 345,
              height: 150,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-ducal-heir',
              side: 'top',
              offset: 0.5,
              label: 'Ducal Heir',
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
        id: 'spc-leto',
        type: 'entity',
        position: { x: 640, y: 170 },
        data: {
          label: 'Duke Leto Atreides',
          entityType: 'NPC',
          linkedEntityId: 'dune-leto',
          shape: 'oval',
          statusIcons: ['Crown', 'Shield'],
          povNotes:
            'Father never asked for Arrakis. He walked into an Imperial decree knowing it was a snare, hoping honor and loyalty might outlive steel.'
        }
      },
      {
        id: 'spc-jessica',
        type: 'entity',
        position: { x: 140, y: 215 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes:
            'She taught me prana-bindu breath, micro-observation, and the edge of the Bene Gesserit Voice in quiet chambers overlooking the surf.'
        }
      },
      {
        id: 'spc-gom-jabbar',
        type: 'entity',
        position: { x: 140, y: 700 },
        data: {
          label: 'The Gom Jabbar & Pain Box',
          entityType: 'Item',
          linkedEntityId: 'dune-gom-jabbar',
          shape: 'sticky',
          bgColor: '#fef3c7',
          povNotes:
            'One white-hot night in the Caladan parlor proved I was human enough to keep my hand inside the fire rather than recoil like an animal.'
        }
      },
      {
        id: 'spc-duncan',
        type: 'entity',
        position: { x: 1180, y: 215 },
        data: {
          label: 'Duncan Idaho (Book I)',
          entityType: 'NPC',
          linkedEntityId: 'dune-duncan',
          shape: 'default',
          statusIcons: ['Sword'],
          povNotes:
            'My elder brother in arms, whose fierce fidelity to [[Duke Leto Atreides]] set the measure of Atreides devotion.'
        }
      },
      {
        id: 'spc-gurney',
        type: 'entity',
        position: { x: 1180, y: 700 },
        data: {
          label: 'Gurney Halleck',
          entityType: 'NPC',
          linkedEntityId: 'dune-gurney',
          shape: 'default',
          statusIcons: ['Sword', 'Music'],
          povNotes:
            'Even in sunlit practice yards, Gurney fought with live steel — reminding me that the mood for battle is an unaffordable luxury.'
        }
      },
      {
        id: 'spc-thufir',
        type: 'entity',
        position: { x: 640, y: 905 },
        data: {
          label: 'Thufir Hawat',
          entityType: 'NPC',
          linkedEntityId: 'dune-thufir',
          shape: 'default',
          statusIcons: ['Eye', 'Book'],
          povNotes:
            'Old Master of Assassins who trained Paul as a natural Mentat computer without ever knowing what powers slept beneath.'
        }
      }
    ],
    edges: [
      {
        id: 'e-spc-leto-heir',
        type: 'dndEdge',
        source: 'spc-leto',
        target: 'spc-paul',
        sourceHandle: 'b',
        targetHandle: 'p-ducal-heir',
        data: {
          label: 'Heir to Honor & Sea',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes:
            '“A great man doesn’t seek to lead; he’s called to it.” — Duke Leto’s parting counsel to his fifteen-year-old son.\n— Princess Irulan, Songs of Muad’Dib',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 430,
              offsetY: -475,
              width: 345,
              height: 140,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'e-spc-jessica-voice',
        type: 'dndEdge',
        source: 'spc-jessica',
        target: 'spc-paul',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Taught Voice & Weirding',
          color: '#8b5cf6',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Even in boyhood on [[Caladan (Ancestral World)|Caladan]], [[Lady Jessica]] forged her son’s breath and nerve into Bene Gesserit mastery.\n— Princess Irulan, A Child’s History of Muad’Dib'
        }
      },
      {
        id: 'e-spc-gom-test',
        type: 'dndEdge',
        source: 'spc-gom-jabbar',
        target: 'spc-paul',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Tested Humanity in Fire',
          color: '#d97706',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'In one terrible parlor night before leaving sea-home behind, Paul endured [[The Gom Jabbar & Pain Box|the agonizing test]] without flinching like an animal.'
        }
      },
      {
        id: 'e-spc-duncan-blade',
        type: 'dndEdge',
        source: 'spc-duncan',
        target: 'spc-paul',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Sworn Sword & Shield',
          color: '#0ea5e9',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'First swordmaster [[Duncan Idaho (Book I)|Duncan Idaho]] drilled young Paul day after day in shielding rhythm and selfless Atreides fidelity.'
        }
      },
      {
        id: 'e-spc-gurney-steel',
        type: 'dndEdge',
        source: 'spc-gurney',
        target: 'spc-paul',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Baliset & Live-Blade Sparring',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Between baliset ballads and stinging practice blades, warmaster [[Gurney Halleck]] hammered vigilance into the Ducal heir.'
        }
      },
      {
        id: 'e-spc-thufir-mentat',
        type: 'dndEdge',
        source: 'spc-thufir',
        target: 'spc-paul',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Trained Mentat Synthesis',
          color: '#0284c7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Mentat grandmaster [[Thufir Hawat]] tuned Paul’s memory and pattern calculus for rulership — unaware it would soon ignite prescient sight.'
        }
      },
      {
        id: 'e-spc-leto-jessica',
        type: 'dndEdge',
        source: 'spc-leto',
        target: 'spc-jessica',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Bound Concubine in Love',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Upon green cliffs overlooking Caladan’s tide, [[Duke Leto Atreides]] and [[Lady Jessica]] built a rare sanctuary of trust inside ruthless Imperial politics.'
        }
      },
      {
        id: 'e-spc-duncan-gurney',
        type: 'dndEdge',
        source: 'spc-duncan',
        target: 'spc-gurney',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Warmasters of House Atreides',
          color: '#64748b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 1.5,
          direction: 'bidirectional',
          publicNotes: 'United like brothers beside their Duke, [[Duncan Idaho (Book I)|Duncan]] and [[Gurney Halleck]] stood twin pillars beneath House Atreides’s hawk banner.'
        }
      }
    ]
  },

  // ==========================================================================
  // PAUL III: EMPEROR IN THE GOLDEN TRAP (DETECTIVE CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-paul-golden-trap': {
    id: 'sub-dune-paul-golden-trap',
    title: 'III. Emperor in the Golden Trap',
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'Kill-Chain',
    lensColor: 'rose',
    narratorSubtitle: 'Emperor’s Private Confessional · Golden Lion Throne',
    nodes: [
      {
        id: 'spg-grp-trap',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Golden Lion Siege — Prescience Clouded, Throne Encircled',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1620,
          groupHeight: 865,
          hasBackground: true,
          groupColor: 'amber',
          groupOpacity: 0.14,
          groupBorderStyle: 'dashed',
          groupShape: 'arch',
          groupIcon: 'Crown',
          groupHeaderAlign: 'center',
          portrait: ARRAKEEN_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Twelve Years Into the Reign · Every Door Has a Catch',
          dmNotes:
            'From the outside, Muad’Dib sat omnipotent atop sixty billion ghosts. From within, every step toward peace accelerated [[The Jihad ("Peace of the Prophet")|the Jihad]] or doomed [[Chani (Sayyadina)|Chani]].'
        }
      },
      {
        id: 'spg-paul',
        type: 'entity',
        position: { x: 690, y: 445 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.12,
          bgColor: '#0f172a',
          statusIcons: ['Crown', 'Eye', 'Lock'],
          povNotes:
            'I rule three worlds and twenty religions, yet my future has narrowed to a single razor ledge: save [[Chani (Sayyadina)|Chani]] a few more months or spare my throne.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -640,
              offsetY: 590,
              width: 350,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.18 },
              tetherBoxAnchor: { side: 'top', offset: 0.6 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-golden-throne',
              side: 'top',
              offset: 0.8,
              label: 'Golden Throne',
              shape: 'diamond',
              color: '#eab308',
              size: 'md',
              visibility: 'public',
              showLabel: true
            },
            {
              id: 'p-prescient-blindspot',
              side: 'top',
              offset: 0.22,
              label: 'Prescient Blindspot',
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
        id: 'spg-conspiracy',
        type: 'entity',
        position: { x: 140, y: 195 },
        data: {
          label: "DM Secret: Edric's Prescience Cloak",
          entityType: 'Event',
          linkedEntityId: 'dune-secret-edric-cloak',
          shape: 'sticky',
          bgColor: '#ffe4e6',
          isHidden: true,
          statusIcons: ['VenetianMask', 'EyeOff'],
          dmNotes:
            'The [[The Four-Power Conspiracy (Wallach IX)|Four-Power Conspiracy]] meets only inside [[Guild Navigator Edric|Edric]]’s melange gas cloud so prescience sees only fog.'
        }
      },
      {
        id: 'spg-edric',
        type: 'entity',
        position: { x: 140, y: 740 },
        data: {
          label: 'Guild Navigator Edric',
          entityType: 'NPC',
          linkedEntityId: 'dune-edric',
          shape: 'oval',
          portrait: EDRIC_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          povNotes: 'His orange spice tank turns Wallach IX, Bene Tleilax, and House Corrino into a blank spot on my horizon.'
        }
      },
      {
        id: 'spg-irulan',
        type: 'entity',
        position: { x: 690, y: 155 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'She keeps Chani barren in secret while begging me to acknowledge her house in bed; I let her plot because I need the delay.'
        }
      },
      {
        id: 'spg-korba',
        type: 'entity',
        position: { x: 1250, y: 195 },
        data: {
          label: 'Korba & The Qizarate',
          entityType: 'Organization',
          linkedEntityId: 'dune-korba',
          shape: 'default',
          statusIcons: ['Flame', 'EyeOff'],
          povNotes: 'My priests turn every whisper of Fremen mystery into a tax ledger and a martyrdom warrant.'
        }
      },
      {
        id: 'spg-fedaykin',
        type: 'entity',
        position: { x: 1250, y: 635 },
        data: {
          label: 'Fedaykin Death Commandos',
          entityType: 'Organization',
          linkedEntityId: 'dune-fedaykin',
          shape: 'default',
          statusIcons: ['Sword'],
          povNotes: 'Even my fiercest death commandos are stretched thin between Qizarate liturgy and palace espionage.'
        }
      },
      {
        id: 'spg-chani',
        type: 'entity',
        position: { x: 690, y: 745 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'The one truth left unstained by statecraft; every prescient road where she lives long ends in a worse slaughter.'
        }
      },
      {
        id: 'spg-stone',
        type: 'entity',
        position: { x: 140, y: 360 },
        data: {
          label: 'The Stone Burner',
          entityType: 'Item',
          linkedEntityId: 'dune-stone-burner',
          shape: 'sticky',
          bgColor: '#7f1d1d',
          isHidden: true,
          statusIcons: ['Flame', 'Skull'],
          dmNotes: 'Tactical J-rays aimed at Muad’Dib’s sight — hidden behind Guild smuggling and Fremen dissident bait.'
        }
      },
      {
        id: 'portal-trap-conspiracy',
        type: 'portal',
        position: { x: -290, y: 760 },
        data: {
          label: 'Wallach IX Cabal',
          entityType: 'Organization',
          portalTargetSubMapId: 'sub-dune-grp-conspiracy',
          isHidden: true,
          dmNotes:
            'Cross-map portal jumping directly into the Four-Power Conspiracy dossier convened under [[Guild Navigator Edric]]’s prescient blind-spot.'
        }
      }
    ],
    edges: [
      {
        id: 'e-spg-cabal-strike',
        type: 'dndEdge',
        source: 'spg-conspiracy',
        target: 'spg-paul',
        sourceHandle: 'br',
        targetHandle: 'p-prescient-blindspot',
        data: {
          label: 'Four-Power Trap Tightens',
          color: '#dc2626',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Unable to slay Muad’Dib cleanly in open battle, the conspiracy plots to break him spiritually from within.',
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
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -480,
              offsetY: -405,
              width: 345,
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
        id: 'e-spg-edric-meta',
        type: 'dndEdge',
        source: 'spg-edric',
        target: 'proxy-e-spg-cabal-strike',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Blinds Prescient Sight',
          metaVerb: 'cloaks',
          color: '#a855f7',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-spg-edric', x: 515, y: 540 }],
          dmNotes: 'Navigator static hides every meeting of the plotters from [[Emperor Paul Muad\'Dib|Paul]]’s oracle.'
        }
      },
      {
        id: 'e-spg-paul-fedaykin',
        type: 'dndEdge',
        source: 'spg-paul',
        target: 'spg-fedaykin',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Commands Desert Shield',
          color: '#10b981',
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
              color: '#f59e0b',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Once-fearless [[Fedaykin Death Commandos|Fedaykin]] still guard the citadel doors, yet time and conquest wealth tempt restless captains toward treason.'
        }
      },
      {
        id: 'e-spg-korba-meta',
        type: 'dndEdge',
        source: 'spg-korba',
        target: 'proxy-e-spg-paul-fedaykin',
        sourceHandle: 'b',
        targetHandle: 'target',
        data: {
          label: 'Turns Faith Into Bureaucracy',
          metaVerb: 'corrupts',
          color: '#f59e0b',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: '[[Korba & The Qizarate]] wraps Paul’s commands in dogma while quietly buying a [[The Stone Burner|Stone Burner]] for his undoing.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 40,
              offsetY: -470,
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
        id: 'e-spg-irulan-spy',
        type: 'dndEdge',
        source: 'spg-irulan',
        target: 'spg-paul',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Watched Marriage & Secret Vial',
          color: '#6366f1',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Though Paul watches every herb [[Princess Irulan Corrino|Irulan]] mixes into Chani’s cup, slaying her prematurely only summons the worse future where Chani dies sooner.'
        }
      },
      {
        id: 'e-spg-korba-throne',
        type: 'dndEdge',
        source: 'spg-korba',
        target: 'spg-paul',
        sourceHandle: 'l',
        targetHandle: 'p-golden-throne',
        data: {
          label: 'Deifies While Undercutting',
          color: '#eab308',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Before chanting crowds [[Korba & The Qizarate]] glorifies the Prophet while quietly converting Fremen faith into imperial bureaucracy and hidden weapons.'
        }
      },
      {
        id: 'e-spg-chani-heart',
        type: 'dndEdge',
        source: 'spg-paul',
        target: 'spg-chani',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Borrowed Days Together',
          color: '#e11d48',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Every quiet hour stolen beside [[Chani (Sayyadina)|Chani]] inside Sietch or palace becomes priceless armor against the roaring futures pressing inward.'
        }
      },
      {
        id: 'e-spg-stone-eyes',
        type: 'dndEdge',
        source: 'spg-stone',
        target: 'spg-paul',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Unseen Atomic J-Rays',
          color: '#ef4444',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Among forbidden visions of Arrakeen’s trap looms [[The Stone Burner]] — the weapon fated to burn away Muad’Dib’s eyes.'
        }
      },
      {
        id: 'e-spg-edric-stone',
        type: 'dndEdge',
        source: 'spg-edric',
        target: 'spg-stone',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Smuggled Through Guild Blockade',
          color: '#f97316',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Cloaked inside [[Guild Navigator Edric]]’s Heighliner cargo manifests, J-ray ordnance enters Arrakis untouched by orbital scanners.'
        }
      },
      {
        id: 'e-portal-trap-consp',
        type: 'dndEdge',
        source: 'spg-edric',
        target: 'portal-trap-conspiracy',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Wallach IX Conclave',
          metaVerb: 'cloaks',
          color: '#6366f1',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes:
            '[[Guild Navigator Edric]]’s prescient blind-spot links the Golden Trap directly to the clandestine Wallach IX cabal dossier.'
        }
      }
    ]
  },

  // ==========================================================================
  // PAUL IV: THE BLIND RECKONING — JIHAD'S TOLL (MODERN · DM-ONLY)
  // ==========================================================================
  'sub-dune-paul-preacher': {
    id: 'sub-dune-paul-preacher',
    title: "IV. The Blind Reckoning — Jihad's Toll",
    canvasTheme: 'modern',
    playerVisible: false,
    lensTag: 'Character POV',
    lensColor: 'sky',
    narratorSubtitle: 'Jihad Reckoning Ledger · Private Chronicle',
    nodes: [
      {
        id: 'spp-paul',
        type: 'entity',
        position: { x: 650, y: 325 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.12,
          bgColor: '#0f172a',
          statusIcons: ['EyeOff', 'Crown'],
          povNotes:
            'Only when the [[The Stone Burner|Stone Burner]] burned away my eyes did I become free of my own prophecy — trusting [[Leto II & Ghanima|my infant son]] to throw the last knife and accepting the desert as an ordinary blind Fremen.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -870,
              offsetY: -50,
              width: 345,
              height: 155,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-blind-law',
              side: 'bottom',
              offset: 0.5,
              label: 'Blind Fremen Law',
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
        id: 'spp-otheym',
        type: 'entity',
        position: { x: 180, y: 120 },
        data: {
          label: 'Otheym & Blind Jihad Veterans',
          entityType: 'NPC',
          linkedEntityId: 'dune-otheym',
          shape: 'default',
          povNotes: 'He marched across worlds in my banner and returned blind, begging me not to abandon the Fedaykin soul.'
        }
      },
      {
        id: 'spp-jihad',
        type: 'entity',
        position: { x: 650, y: 55 },
        data: {
          label: 'The Jihad ("Peace of the Prophet")',
          entityType: 'Event',
          linkedEntityId: 'dune-jihad',
          shape: 'pill',
          bgColor: '#7f1d1d',
          statusIcons: ['Flame', 'Skull'],
          povNotes: 'Sixty-one billion dead across ninety planets — the ledger no crown can balance.'
        }
      },
      {
        id: 'spp-alia',
        type: 'entity',
        position: { x: 1120, y: 120 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'My sister held the Regency while the sands swallowed my footprints.'
        }
      },
      {
        id: 'spp-chani',
        type: 'entity',
        position: { x: 180, y: 600 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'She gave her last breath to keep our twins alive — freeing me to refuse the Tleilaxu counterfeit.'
        }
      },
      {
        id: 'spp-twins',
        type: 'entity',
        position: { x: 1120, y: 360 },
        data: {
          label: 'Leto II & Ghanima',
          entityType: 'NPC',
          linkedEntityId: 'dune-twins',
          shape: 'default',
          bgColor: '#fef3c7',
          isHidden: true,
          povNotes: 'Born pre-aware in Sietch Tabr; their golden path demands burdens even I refused to shoulder.'
        }
      },
      {
        id: 'spp-blind-walk',
        type: 'entity',
        position: { x: 650, y: 725 },
        data: {
          label: 'The Blind Walk into the Erg',
          entityType: 'Event',
          linkedEntityId: 'dune-blind-walk',
          shape: 'sticky',
          portrait: BLIND_WALK_BANNER_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Muad’Dib enters the open desert alone, leaving myth to the Qizarate and flesh to Shai-Hulud — until a masked Preacher later returns to question his own church.'
        }
      },
      {
        id: 'spp-stilgar',
        type: 'entity',
        position: { x: 1120, y: 650 },
        data: {
          label: 'Stilgar (Naib)',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Stilgar honored the old desert law even as tears cut through the dust on his cheeks.'
        }
      }
    ],
    edges: [
      {
        id: 'e-spp-otheym',
        type: 'dndEdge',
        source: 'spp-otheym',
        target: 'spp-paul',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Mirrored My Own Loss',
          color: '#f97316',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          dmNotes: 'Standing before blind war comrade [[Otheym & Blind Jihad Veterans|Otheym]], Muad’Dib sees his own coming blindness reflected in shattered Fremen eyes.'
        }
      },
      {
        id: 'e-spp-jihad-burden',
        type: 'dndEdge',
        source: 'spp-jihad',
        target: 'spp-paul',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Haunts Every Prescient Choice',
          color: '#ef4444',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Every road leading away from the [[The Jihad ("Peace of the Prophet")|Jihad]]’s blood debt narrows down to one terrible personal sacrifice.'
        }
      },
      {
        id: 'e-spp-paul-chani',
        type: 'dndEdge',
        source: 'spp-paul',
        target: 'spp-chani',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Refused Counterfeit Resurrection',
          color: '#e11d48',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Because [[The Jihad ("Peace of the Prophet")|the Jihad]] consumed everything pure, Paul refused to sell Fremen freedom for a Tleilaxu imitation of [[Chani (Sayyadina)|Chani]].',
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#dc2626',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -515,
              offsetY: 255,
              width: 430,
              height: 145,
              tetherParentAnchor: { side: 'bottom', offset: 0.4 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'e-spp-jihad-meta-love',
        type: 'dndEdge',
        source: 'spp-jihad',
        target: 'proxy-e-spp-paul-chani',
        sourceHandle: 'l',
        targetHandle: 'target',
        data: {
          label: 'Blood Debt Stalking Their Peace',
          metaVerb: 'severs',
          color: '#dc2626',
          lineStyle: 'dotted',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-spp-debt', x: 430, y: 310 }],
          dmNotes: 'Refusing Bene Tleilax’s counterfeit clone of [[Chani (Sayyadina)|Chani]] costs Paul every earthly joy — yet prevents handing Fremen souls back to axolotl slavers.'
        }
      },
      {
        id: 'e-spp-twins',
        type: 'dndEdge',
        source: 'spp-paul',
        target: 'spp-twins',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Passed Torch & Second Sight',
          color: '#38bdf8',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Leaving infant twins [[Leto II & Ghanima]] pre-aware in Sietch care transfers the terrifying long survival of humanity onto the next generation.'
        }
      },
      {
        id: 'e-spp-alia-regent',
        type: 'dndEdge',
        source: 'spp-paul',
        target: 'spp-alia',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Entrusted Throne Regency',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Appointing [[Alia Atreides (Imperial Regent)|Alia]] Imperial Regent seals family order across the Imperium even as unknown voices knock inside her skull.'
        }
      },
      {
        id: 'e-spp-blind-law',
        type: 'dndEdge',
        source: 'spp-paul',
        target: 'spp-blind-walk',
        sourceHandle: 'p-blind-law',
        targetHandle: 't',
        data: {
          label: 'Fulfilled Blind Fremen Law',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'By walking alone into [[Shai-Hulud (Great Makers)|Shai-Hulud]]’s open dunes once blinded, [[Emperor Paul Muad\'Dib|Paul]] keeps unbroken faith with Fremen manhood.'
        }
      },
      {
        id: 'e-spp-stilgar-honor',
        type: 'dndEdge',
        source: 'spp-stilgar',
        target: 'spp-blind-walk',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: {
          label: 'Protected Final Departure',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Naib [[Stilgar (Naib)|Stilgar]] executes the desert law with bitter tears — ensuring the blind Prophet departs unbroken by palace hands.'
        }
      }
    ]
  },

  // ==========================================================================
  // HAYT I: THE MENTAT-PHILOSOPHER (COURT FACADE · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-hayt-court': {
    id: 'sub-dune-hayt-court',
    title: 'I. Hayt the Mentat-Philosopher (Court Facade)',
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Public Mask',
    lensColor: 'emerald',
    narratorSubtitle: 'Recorded by Princess Irulan · Court Philosopher Profile',
    nodes: [
      {
        id: 'shc-hayt',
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
          statusIcons: ['Book', 'Eye'],
          povNotes:
            'In the daylight corridors of [[Arrakeen & The Grand Citadel|Arrakeen]], everyone reads the silver-eyed [[Bene Tleilax Masters|Tleilaxu]] envoy as a polished Mentat logician — never suspecting the ancient House loyalty stirring underneath.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -95,
              offsetY: 220,
              width: 405,
              height: 150,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-zensunni-mask',
              side: 'right',
              offset: 0.5,
              label: 'Zensunni Mask',
              shape: 'circle',
              color: '#0ea5e9',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'shc-guild',
        type: 'entity',
        position: { x: 180, y: 120 },
        data: {
          label: 'The Spacing Guild',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-guild',
          shape: 'default',
          povNotes: 'Guild transport envoys formally presented this philosophical advisor as a diplomatic courtesy gift.'
        }
      },
      {
        id: 'shc-duncan',
        type: 'entity',
        position: { x: 640, y: 65 },
        data: {
          label: 'Duncan Idaho (Book I)',
          entityType: 'NPC',
          linkedEntityId: 'dune-duncan',
          shape: 'default',
          statusIcons: ['Sword'],
          povNotes: 'Courtiers whisper in awe: the body of House Atreides’ fallen Swordmaster stands breathing again with metallic eyes.'
        }
      },
      {
        id: 'shc-paul',
        type: 'entity',
        position: { x: 195, y: 580 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Accepted Hayt into the inner household despite Fremen suspicion.'
        }
      },
      {
        id: 'shc-alia',
        type: 'entity',
        position: { x: 1295, y: 340 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          entityWidth: 280,
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Finds strange solace debating Zensufi paradoxes with a Mentat who fears nothing she knows.'
        }
      },
      {
        id: 'shc-irulan',
        type: 'entity',
        position: { x: 1295, y: 120 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Chronicled his arrival as a troubling riddle carved in silver and flesh.'
        }
      },
      {
        id: 'shc-stilgar',
        type: 'entity',
        position: { x: 1295, y: 580 },
        data: {
          label: 'Stilgar (Naib)',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Tolerates the steel-eyed outsider only because Muad’Dib commands his water be respected.'
        }
      }
    ],
    edges: [
      {
        id: 'e-shc-guild-gift',
        type: 'dndEdge',
        source: 'shc-guild',
        target: 'shc-hayt',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Presented as Diplomatic Gift',
          color: '#0284c7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes:
            '“No gift arrives at a throne without an invoice written on the reverse.” — Princess Irulan, Conversations With Muad’Dib',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -465,
              offsetY: 85,
              width: 415,
              height: 135,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'e-shc-duncan-flesh',
        type: 'dndEdge',
        source: 'shc-duncan',
        target: 'shc-hayt',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Wears Dead Hero’s Likeness',
          color: '#64748b',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Reconstructed tissue gave courtiers the uncanny shock of greeting [[Duncan Idaho (Book I)|Duncan Idaho]]’s living face behind steel Tleilaxu eyes.\n— Princess Irulan, Analysis: The Arrakeen Crisis'
        }
      },
      {
        id: 'e-shc-paul-counsel',
        type: 'dndEdge',
        source: 'shc-hayt',
        target: 'shc-paul',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Offers Measured Mentat Counsel',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Seated beside council tables, [[Hayt (Duncan Idaho Ghola)|Hayt]] offered crisp Mentat synthesis while refusing sycophancy toward [[Emperor Paul Muad\'Dib]].'
        }
      },
      {
        id: 'e-shc-alia-debates',
        type: 'dndEdge',
        source: 'shc-hayt',
        target: 'shc-alia',
        sourceHandle: 'p-zensunni-mask',
        targetHandle: 'l',
        data: {
          label: 'Debates Zensufi Paradoxes',
          color: '#8b5cf6',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes: 'Through long evening hours in the temple courtyard, [[Hayt (Duncan Idaho Ghola)|Hayt]] matched Zensufi paradoxes against [[Alia Atreides (Imperial Regent)|Alia]]’s relentless mind.'
        }
      },
      {
        id: 'e-shc-irulan-notes',
        type: 'dndEdge',
        source: 'shc-irulan',
        target: 'shc-hayt',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: {
          label: 'Recorded as Imperial Enigma',
          color: '#d97706',
          lineStyle: 'dotted',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Carefully recording every word spoken by the silver-eyed ghola, [[Princess Irulan Corrino|Irulan]] marked him as a living riddle dropped at the Lion Throne.'
        }
      },
      {
        id: 'e-shc-stilgar-guard',
        type: 'dndEdge',
        source: 'shc-stilgar',
        target: 'shc-hayt',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: {
          label: 'Suspicious Desert Hospitality',
          color: '#b45309',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          publicNotes: 'Trusted marshal [[Stilgar (Naib)|Stilgar]] kept watchful desert eyes upon the Tleilaxu envoy — respecting water rights by royal decree while trusting nothing Axolotl-made.'
        }
      }
    ]
  },

  // ==========================================================================
  // HAYT III: AWAKENED DUNCAN — BLOOD OF CALADAN (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-dune-hayt-awakened': {
    id: 'sub-dune-hayt-awakened',
    title: 'III. Awakened Duncan — Blood of Caladan',
    canvasTheme: 'arcane',
    playerVisible: false,
    lensTag: 'Character POV',
    lensColor: 'sky',
    narratorSubtitle: 'Caladan Blood-Memory Record · Duncan Idaho',
    nodes: [
      {
        id: 'sha-hayt',
        type: 'entity',
        position: { x: 680, y: 340 },
        data: {
          label: 'Hayt (Duncan Idaho Ghola)',
          entityType: 'NPC',
          linkedEntityId: 'dune-hayt',
          shape: 'oval',
          portrait: HAYT_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.12,
          bgColor: '#064e3b',
          statusIcons: ['Sword', 'Sparkles'],
          povNotes:
            'In the instant I lunged at my Duke’s son under [[Bijaz (Tleilaxu Dwarf)|Bijaz]]’s command, the stone wall inside my skull burst apart — restoring [[Duncan Idaho (Book I)|Duncan Idaho]] whole to the Atreides hearth.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -95,
              offsetY: -295,
              width: 405,
              height: 145,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          },
          customPorts: [
            {
              id: 'p-caladan-oath',
              side: 'left',
              offset: 0.5,
              label: 'Caladan Oath',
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
        id: 'sha-duncan',
        type: 'entity',
        position: { x: 20, y: 120 },
        data: {
          label: 'Duncan Idaho (Book I)',
          entityType: 'NPC',
          linkedEntityId: 'dune-duncan',
          shape: 'default',
          statusIcons: ['Sword'],
          povNotes: 'Every sword-stroke, every laugh in Castle Caladan rushes back through ghola nerves.'
        }
      },
      {
        id: 'sha-caladan',
        type: 'entity',
        position: { x: 1120, y: 120 },
        data: {
          label: 'Caladan (Ancestral World)',
          entityType: 'Location',
          linkedEntityId: 'dune-caladan',
          shape: 'pill',
          bgColor: '#065f46',
          povNotes: 'Ocean rain and Atreides loyalty prove stronger than Bene Tleilax conditioning.'
        }
      },
      {
        id: 'sha-paul',
        type: 'entity',
        position: { x: 20, y: 340 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Paul waited patiently for the boy’s old Swordmaster to wake on his own.'
        }
      },
      {
        id: 'sha-bijaz',
        type: 'entity',
        position: { x: 20, y: 600 },
        data: {
          label: 'Bijaz (Tleilaxu Dwarf)',
          entityType: 'NPC',
          linkedEntityId: 'dune-bijaz',
          shape: 'sticky',
          bgColor: '#7f1d1d',
          isHidden: true,
          povNotes: 'His sleeper trigger fired the blast that freed Duncan — and left the dwarf facing Duncan’s blade.'
        }
      },
      {
        id: 'sha-chani',
        type: 'entity',
        position: { x: 640, y: 635 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'News of Chani’s death struck the exact grief-frequency that shattered Axolotl walls.'
        }
      },
      {
        id: 'sha-alia',
        type: 'entity',
        position: { x: 1120, y: 580 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Reborn Duncan stays beside Alia through the dark regency ahead, Mentat mind united with human heart.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sha-duncan-memory',
        type: 'dndEdge',
        source: 'sha-duncan',
        target: 'sha-hayt',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Original Self Restored', color: '#38bdf8', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'At the breaking point of conditioned shock, every blade scar and loyalty of original [[Duncan Idaho (Book I)|Duncan Idaho]] surged back intact.' }
      },
      {
        id: 'e-sha-caladan-roots',
        type: 'dndEdge',
        source: 'sha-caladan',
        target: 'sha-hayt',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Sea-World Loyalty Outlived Death', color: '#10b981', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Older than Bene Tleilax’s artificial conditioning, sea winds of [[Caladan (Ancestral World)|Caladan]] anchored the human soul waiting under metallic eyes.' }
      },
      {
        id: 'e-sha-oath-paul',
        type: 'dndEdge',
        source: 'sha-hayt',
        target: 'sha-paul',
        sourceHandle: 'p-caladan-oath',
        targetHandle: 'r',
        data: { label: 'Swordmaster Oath Restored', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'bidirectional', dmNotes: 'Standing whole again before his blinded Emperor, reborn [[Hayt (Duncan Idaho Ghola)|Duncan]] renewed his ancient Caladan sword-vow to House Atreides.' }
      },
      {
        id: 'e-sha-bijaz-fire',
        type: 'dndEdge',
        source: 'sha-bijaz',
        target: 'sha-hayt',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: {
          label: 'Conditioned Kill Trigger',
          color: '#ef4444',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'forward',
          dmNotes: 'Tleilaxu masters designed the conditioning to turn love into murder — unaware their shock would shatter the amnesia cage itself.',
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
              offsetX: -460,
              offsetY: 215,
              width: 320,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.35 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          }
        }
      },
      {
        id: 'e-sha-chani-meta-break',
        type: 'dndEdge',
        source: 'sha-chani',
        target: 'proxy-e-sha-bijaz-fire',
        sourceHandle: 'tl',
        targetHandle: 'target',
        data: {
          label: 'Grief Shatters Axolotl Compulsion',
          labelPos: { x: 40, y: -24 },
          metaVerb: 'reveals',
          color: '#38bdf8',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'When news of [[Chani (Sayyadina)|Chani]]’s death collided with [[Bijaz (Tleilaxu Dwarf)|Bijaz]]’s command, pure grief shattered Tleilaxu amnesia like glass.'
        }
      },
      {
        id: 'e-sha-alia-consort',
        type: 'dndEdge',
        source: 'sha-hayt',
        target: 'sha-alia',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Defends Regency Against Shadow', color: '#c084fc', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'bidirectional', dmNotes: 'Turning his Mentat loyalty toward [[Alia Atreides (Imperial Regent)|Alia]] as Imperial consort, Duncan stood last guardian beside the darkening Regency.' }
      },
      {
        id: 'e-sha-bijaz-slain',
        type: 'dndEdge',
        source: 'sha-hayt',
        target: 'sha-bijaz',
        sourceHandle: 'b',
        targetHandle: 'r',
        data: {
          label: 'Executed Conspiracy Envoy',
          color: '#f43f5e',
          lineStyle: 'solid',
          thickness: 2,
          direction: 'forward',
          waypoints: [{ id: 'wp-sha-exec', x: 480, y: 615 }],
          dmNotes: 'Moments after his trigger failed, dwarf [[Bijaz (Tleilaxu Dwarf)|Bijaz]] died cleanly at reborn Duncan’s hand — ending Tleilaxu leverage.'
        }
      }
    ]
  },

  // ==========================================================================
  // IRULAN I: PUBLISHED IMPERIAL CHRONICLE (PARCHMENT · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-irulan-chronicle': {
    id: 'sub-dune-irulan-chronicle',
    title: 'I. Imperial Chronicle — Published History',
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Public Mask',
    lensColor: 'emerald',
    narratorSubtitle: 'Published Imperial History · Princess Irulan',
    nodes: [
      {
        id: 'sic-irulan',
        type: 'entity',
        position: { x: 640, y: 340 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.1,
          statusIcons: ['Crown', 'Book'],
          povNotes:
            'In every published preface across the Imperium, I stand serene above faction — the scholar-queen who preserved [[Emperor Paul Muad\'Dib|Muad’Dib]]’s sayings for ten thousand generations.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -65,
              offsetY: -285,
              width: 350,
              height: 140,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-imperial-historian',
              side: 'left',
              offset: 0.5,
              label: 'Imperial Historian',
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
        id: 'sic-shaddam',
        type: 'entity',
        position: { x: 180, y: 120 },
        data: {
          label: 'Emperor Shaddam IV (Exiled)',
          entityType: 'NPC',
          linkedEntityId: 'dune-shaddam',
          shape: 'default',
          portrait: EMPEROR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Official chronicles honor Shaddam’s dignified retirement to Salusa Secundus as peaceful transition of empire.'
        }
      },
      {
        id: 'sic-jessica',
        type: 'entity',
        position: { x: 1120, y: 120 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: '“History will call us wives.” — Lady Jessica’s famous prophecy to Chani, enshrined in Irulan’s canon.'
        }
      },
      {
        id: 'sic-arrakeen',
        type: 'entity',
        position: { x: 75, y: 340 },
        data: {
          label: 'Arrakeen & The Grand Citadel',
          entityType: 'Location',
          linkedEntityId: 'dune-arrakeen',
          shape: 'pill',
          bgColor: '#fef3c7',
          povNotes: 'Golden capital whose libraries keep the official Imperial Archives.'
        }
      },
      {
        id: 'sic-paul',
        type: 'entity',
        position: { x: 195, y: 600 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Presented publicly as austere, tragic, and infallible ruler uniting Great Houses and desert tribes.'
        }
      },
      {
        id: 'sic-chani',
        type: 'entity',
        position: { x: 1120, y: 600 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Public histories portray Chani with cool, ceremonial grace — omitting every bitter rival word.'
        }
      },
      {
        id: 'sic-alia',
        type: 'entity',
        position: { x: 1120, y: 340 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Official edicts celebrate the young sister as serene high priestess of Arrakeen.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sic-shaddam-peace',
        type: 'dndEdge',
        source: 'sic-shaddam',
        target: 'sic-irulan',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Eldest Corrino Princess', color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'In public annals [[Emperor Shaddam IV (Exiled)|Shaddam IV]]’s eldest daughter stepped smoothly onto the stage as dignified bridge between fallen Corrino and rising Atreides.\n— Princess Irulan, In My Father’s House' }
      },
      {
        id: 'e-sic-canon-vault',
        type: 'dndEdge',
        source: 'sic-irulan',
        target: 'sic-arrakeen',
        sourceHandle: 'p-imperial-historian',
        targetHandle: 'r',
        data: { label: 'Sealed Official Imperial Canon', color: '#b45309', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Carved upon archive stone across [[Arrakeen & The Grand Citadel|Arrakeen]], [[Princess Irulan Corrino|Irulan]]’s canonical volumes standardized how an empire remembers Muad’Dib.' }
      },
      {
        id: 'e-sic-paul-marriage',
        type: 'dndEdge',
        source: 'sic-irulan',
        target: 'sic-paul',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Royal State Marriage', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'bidirectional', publicNotes: 'Before Landsraad witnesses the state marriage sealed legal peace across ten thousand worlds without breaking Fremen household precedence.' }
      },
      {
        id: 'e-sic-jessica-quote',
        type: 'dndEdge',
        source: 'sic-jessica',
        target: 'sic-irulan',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Inspires Canon Epigraphs', color: '#10b981', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Quoting [[Lady Jessica]]’s famous assurance — that history will name them wives — crowned Irulan’s prefaces with solemn grace.' }
      },
      {
        id: 'e-sic-alia-court',
        type: 'dndEdge',
        source: 'sic-irulan',
        target: 'sic-alia',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Records Regency Decrees', color: '#8b5cf6', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Imperial clerks framed [[Alia Atreides (Imperial Regent)|St. Alia of the Knife]]’s temple rulings alongside official edicts inside the published regency rolls.' }
      },
      {
        id: 'e-sic-paul-chani-canon',
        type: 'dndEdge',
        source: 'sic-paul',
        target: 'sic-chani',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Canonized Beloved Consort',
          color: '#e11d48',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          publicNotes:
            '“Think not harshly of our distance; in statecraft my pen gave her a reverence few empresses ever won.”\n— Princess Irulan, In My Father’s House',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -195,
              offsetY: 135,
              width: 405,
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
        id: 'e-sic-irulan-chani-praise',
        type: 'dndEdge',
        source: 'sic-irulan',
        target: 'sic-chani',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Honors Desert Sayyadina', color: '#64748b', lineStyle: 'dotted', pathStyle: 'straight', thickness: 1.5, direction: 'forward', publicNotes: 'Official histories praised [[Chani (Sayyadina)|Chani]]’s noble desert fidelity, burying every silent jealousy beneath marble calligraphy.' }
      }
    ]
  },

  // ==========================================================================
  // ALIA I: ST. ALIA'S TEMPLE & REGENCY (PARCHMENT · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-alia-temple': {
    id: 'sub-dune-alia-temple',
    title: "I. St. Alia of the Knife — Temple & Regency",
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Public Mask',
    lensColor: 'emerald',
    narratorSubtitle: 'Temple Proclamation · St. Alia of the Knife',
    nodes: [
      {
        id: 'sat-grp-temple',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Temple of Alia — Pilgrim Altars & Imperial Regency Seal',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1480,
          groupHeight: 740,
          hasBackground: true,
          groupColor: 'purple',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'arch',
          groupIcon: 'Sparkles',
          groupHeaderAlign: 'center',
          portrait: GOLDEN_LION_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Sacred Oracle of Arrakeen · Public Worship of the Sister',
          publicNotes:
            'Pilgrims walked barefoot across marble plazas bearing amber offerings for St. Alia of the Knife — sister of the Prophet and shield of the Golden Lion Throne.\n— Princess Irulan, Private Reflections on Muad’Dib'
        }
      },
      {
        id: 'sat-alia',
        type: 'entity',
        position: { x: 630, y: 400 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          entityWidth: 280,
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          baseScale: 1.1,
          statusIcons: ['Crown', 'Sparkles'],
          povNotes:
            'Millions kneel before my turquoise robe as a living goddess of the knife; few dare imagine how lonely it is to rule the Imperium before twenty.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -910,
              offsetY: -65,
              width: 425,
              height: 150,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-temple-oracle',
              side: 'right',
              offset: 0.5,
              label: 'Temple Oracle',
              shape: 'diamond',
              color: '#8b5cf6',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sat-paul',
        type: 'entity',
        position: { x: 1165, y: 210 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Brother and sovereign who trusts Alia beside the throne.'
        }
      },
      {
        id: 'sat-korba',
        type: 'entity',
        position: { x: 1165, y: 580 },
        data: {
          label: 'Korba & The Qizarate',
          entityType: 'Organization',
          linkedEntityId: 'dune-korba',
          shape: 'default',
          povNotes: 'High priests orchestrating the pilgrims’ hymns around Alia’s temple stairs.'
        }
      },
      {
        id: 'sat-arrakeen',
        type: 'entity',
        position: { x: 160, y: 210 },
        data: {
          label: 'Arrakeen & The Grand Citadel',
          entityType: 'Location',
          linkedEntityId: 'dune-arrakeen',
          shape: 'pill',
          bgColor: '#fef3c7',
          povNotes: 'Alia’s marble sanctuary sits across the plaza beneath the Citadel towers.'
        }
      },
      {
        id: 'sat-water-life',
        type: 'entity',
        position: { x: 160, y: 580 },
        data: {
          label: 'Water of Life & Ecological Crisis',
          entityType: 'Event',
          linkedEntityId: 'dune-water-life',
          shape: 'pill',
          bgColor: '#ede9fe',
          povNotes: 'Sacred trance rites sustain Alia’s uncanny oracular insight.'
        }
      },
      {
        id: 'sat-stilgar',
        type: 'entity',
        position: { x: 630, y: 700 },
        data: {
          label: 'Stilgar (Naib)',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Fremen elders honor St. Alia as Sayyadina of the royal blood.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sat-paul-shield',
        type: 'dndEdge',
        source: 'sat-paul',
        target: 'sat-alia',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Royal Sister & Co-Voice', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'bidirectional', publicNotes: 'Brother and sister stood twin pillars over the Golden Lion Throne — [[Emperor Paul Muad\'Dib|Muad’Dib]] wielding imperium while [[Alia Atreides (Imperial Regent)|Alia]] guarded temple spirit.\n— Princess Irulan, The Arrakeen Regency' }
      },
      {
        id: 'e-sat-korba-altar',
        type: 'dndEdge',
        source: 'sat-korba',
        target: 'sat-alia',
        sourceHandle: 'tl',
        targetHandle: 'p-temple-oracle',
        data: {
          label: 'Broadcasts Pilgrim Oracles',
          color: '#8b5cf6',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2,
          direction: 'bidirectional',
          publicNotes:
            'Every morning the Qizarate clerks transcribed St. Alia’s ambiguous parables and posted them upon bronze doors.\n— Princess Irulan, The Arrakeen Regency',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 345,
              offsetY: 165,
              width: 415,
              height: 140,
              tetherParentAnchor: { side: 'right', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'e-sat-arrakeen-seat',
        type: 'dndEdge',
        source: 'sat-arrakeen',
        target: 'sat-alia',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: { label: 'Anchors Temple Square', color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Across the wide plaza of [[Arrakeen & The Grand Citadel|Arrakeen]], pilgrims queued under turquoise banners for a single glance from St. Alia’s balcony.' }
      },
      {
        id: 'e-sat-trance',
        type: 'dndEdge',
        source: 'sat-water-life',
        target: 'sat-alia',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: { label: 'Sustains Sacred Visions', color: '#0ea5e9', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Ritual draughts of spice-tau sustained [[Alia Atreides (Imperial Regent)|Alia]]’s uncanny visions before roaring assemblies of devoted off-worlders.' }
      },
      {
        id: 'e-sat-stilgar-reverence',
        type: 'dndEdge',
        source: 'sat-stilgar',
        target: 'sat-alia',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Guards Fremen Veneration', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Steward [[Stilgar (Naib)|Stilgar]] honored the royal Sayyadina with fierce desert devotion — trusting her oracle as the shield of [[Sietch Tabr]].' }
      },
      {
        id: 'e-sat-paul-korba',
        type: 'dndEdge',
        source: 'sat-paul',
        target: 'sat-korba',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Imperial Church Hierarchy', color: '#f59e0b', lineStyle: 'solid', pathStyle: 'straight', thickness: 1.5, direction: 'forward', publicNotes: 'Beneath Muad’Dib’s formal crown, Panegyrist Korba administered temple clerks who carried imperial decrees across ninety worlds.' }
      }
    ]
  },

  // ==========================================================================
  // ARRAKEEN II: ASSASSINATION KILL-CHAIN (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-grp-arrakeen-killchain': {
    id: 'sub-dune-grp-arrakeen-killchain',
    title: "II. Assassination Kill-Chain — Plotters' Blueprint",
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'Kill-Chain',
    lensColor: 'rose',
    nodes: [
      {
        id: 'sak-grp-chain',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Otheym Ambush — Atomic Smuggling & Face Dancer Bait',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1680,
          groupHeight: 860,
          hasBackground: true,
          groupColor: 'rose',
          groupOpacity: 0.14,
          groupBorderStyle: 'dashed',
          groupShape: 'octagon',
          groupIcon: 'Swords',
          groupHeaderAlign: 'center',
          portrait: WALLACH_CABAL_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Operational Kill-Chain Beneath Arrakeen Alleys · Classified',
          dmNotes:
            'While the Qizarate bowed in public, six conspiratorial threads converged on one mud-brick alley behind Otheym’s quarters.'
        }
      },
      {
        id: 'sak-edric',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Guild Navigator Edric',
          entityType: 'NPC',
          linkedEntityId: 'dune-edric',
          shape: 'oval',
          portrait: EDRIC_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          povNotes: 'Provides prescient stealth and Heighliner cargo manifests so atomic ordnance enters Arrakeen unseen.'
        }
      },
      {
        id: 'sak-korba',
        type: 'entity',
        position: { x: 640, y: 205 },
        data: {
          label: 'Korba & The Qizarate',
          entityType: 'Organization',
          linkedEntityId: 'dune-korba',
          shape: 'default',
          statusIcons: ['VenetianMask'],
          povNotes: 'Quietly funnels temple funds into purchasing illicit ordnance and Fremen traitor safehouses.'
        }
      },
      {
        id: 'sak-stone',
        type: 'entity',
        position: { x: 1300, y: 205 },
        data: {
          label: 'The Stone Burner',
          entityType: 'Item',
          linkedEntityId: 'dune-stone-burner',
          shape: 'sticky',
          portrait: STONE_BURNER_BANNER_ART,
          portraitMode: 'card',
          isHidden: true,
          dmNotes: 'Detonated under Otheym’s mud floor — destroying Paul’s retinas in radioactive fire without violating Great Convention warhead bans cleanly.'
        }
      },
      {
        id: 'sak-scytale',
        type: 'entity',
        position: { x: 140, y: 615 },
        data: {
          label: 'Scytale (Tleilaxu Face Dancer)',
          entityType: 'NPC',
          linkedEntityId: 'dune-scytale',
          shape: 'oval',
          portrait: SCYTALE_TOKEN_ART,
          portraitMode: 'token',
          isHidden: true,
          povNotes: 'Wears a murdered daughter’s skin until Muad’Dib’s footsteps cross the threshold.'
        }
      },
      {
        id: 'sak-lichna',
        type: 'entity',
        position: { x: 525, y: 405 },
        data: {
          label: "Lichna (Otheym's Daughter)",
          entityType: 'NPC',
          linkedEntityId: 'dune-lichna',
          shape: 'default',
          isHidden: true,
          povNotes: 'Dead before dawn; her voice beckons the Emperor indoors.'
        }
      },
      {
        id: 'sak-otheym',
        type: 'entity',
        position: { x: 640, y: 625 },
        data: {
          label: 'Otheym & Blind Jihad Veterans',
          entityType: 'NPC',
          linkedEntityId: 'dune-otheym',
          shape: 'default',
          povNotes: 'Even as the plotters weaponize his home, dying Otheym slips Paul the dwarf Bijaz and the rebel list.'
        }
      },
      {
        id: 'sak-paul',
        type: 'entity',
        position: { x: 1300, y: 610 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          bgColor: '#0f172a',
          statusIcons: ['Crown', 'EyeOff'],
          povNotes: 'Walked knowingly into the blind spot because refusing the alley meant worse slaughter elsewhere.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: 60,
              offsetY: 195,
              width: 345,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          },
          customPorts: [
            {
              id: 'p-ambush-entry',
              side: 'left',
              offset: 0.5,
              label: 'Ambush House',
              shape: 'diamond',
              color: '#ef4444',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      }
    ],
    edges: [
      {
        id: 'e-sak-smuggle',
        type: 'dndEdge',
        source: 'sak-korba',
        target: 'sak-stone',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Funded & Smuggled Atomic Core',
          color: '#dc2626',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Tactical Step 1: Temple treasuries finance illegal J-ray ordnance buried beneath Arrakeen.',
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
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: -345,
              width: 420,
              height: 130,
              tetherParentAnchor: { side: 'top', offset: 0.5 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'e-sak-cloak-meta',
        type: 'dndEdge',
        source: 'sak-edric',
        target: 'proxy-e-sak-smuggle',
        sourceHandle: 'tr',
        targetHandle: 'target',
        data: {
          label: 'Navigator Cloak Hides Smuggling',
          metaVerb: 'cloaks',
          color: '#a855f7',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-sak-cloak', x: 520, y: 330 }],
          dmNotes: 'Floating above cargo bays, [[Guild Navigator Edric]] flooded smuggling lanes with temporal static so prescience failed to flag [[The Stone Burner]].'
        }
      },
      {
        id: 'e-sak-edric-korba',
        type: 'dndEdge',
        source: 'sak-edric',
        target: 'sak-korba',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Delivered Shielded Cargo', color: '#6366f1', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Navigator ships quietly delivered forbidden nuclear components directly into Qizarate temple safehouses under diplomatic seal.' }
      },
      {
        id: 'e-sak-scytale-lichna',
        type: 'dndEdge',
        source: 'sak-scytale',
        target: 'sak-lichna',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: { label: 'Assumed Murdered Daughter’s Face', color: '#ec4899', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Before any veteran guessed betrayal, [[Scytale (Tleilaxu Face Dancer)|Scytale]] murdered [[Lichna (Otheym\'s Daughter)|Lichna]] and wore her face like a fitted tunic.' }
      },
      {
        id: 'e-sak-otheym-paul',
        type: 'dndEdge',
        source: 'sak-otheym',
        target: 'sak-paul',
        sourceHandle: 'r',
        targetHandle: 'p-ambush-entry',
        data: {
          label: 'Veteran Summons Emperor',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Tactical Step 2: Authentic veteran loyalty draws Paul into the house before Scytale drops the mask.',
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#ec4899',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -180,
              offsetY: 165,
              width: 345,
              height: 135,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'e-sak-lichna-meta-lure',
        type: 'dndEdge',
        source: 'sak-lichna',
        target: 'proxy-e-sak-otheym-paul',
        sourceHandle: 'r',
        targetHandle: 'target',
        data: {
          label: 'Face Dancer Mask Lures Victim',
          metaVerb: 'weaponizes',
          color: '#ec4899',
          lineStyle: 'dotted',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Wearing Lichna’s trusted face pulled [[Emperor Paul Muad\'Dib|Muad’Dib]] straight past Sietch caution and into the waiting atomic courtyard.'
        }
      },
      {
        id: 'e-sak-stone-detonate',
        type: 'dndEdge',
        source: 'sak-stone',
        target: 'sak-paul',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Blinded Muad’Dib at Ground Zero', color: '#ef4444', lineStyle: 'solid', pathStyle: 'straight', thickness: 3, direction: 'forward', dmNotes: 'Flaring with lethal nuclear fire beneath mud plaster, [[The Stone Burner]] melted Muad’Dib’s eyeballs from their sockets in one white instant.' }
      },
      {
        id: 'e-sak-scytale-otheym',
        type: 'dndEdge',
        source: 'sak-scytale',
        target: 'sak-otheym',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Infiltrated Dying Household', color: '#f43f5e', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Only through trusting [[Otheym & Blind Jihad Veterans|Otheym]]’s honest home could Face Dancer [[Scytale (Tleilaxu Face Dancer)|Scytale]] plant death beneath royal feet.' }
      }
    ]
  },

  // ==========================================================================
  // BENE GESSERIT I: TRUTHSAYERS & ADVISORS (PARCHMENT · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-grp-bg-public': {
    id: 'sub-dune-grp-bg-public',
    title: 'I. Truthsayers & Great House Advisors',
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Public Mask',
    lensColor: 'emerald',
    nodes: [
      {
        id: 'sbp-grp-order',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Bene Gesserit Public Face — Consorts, Mentors & Imperial Truthsayers',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1480,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'purple',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupIcon: 'Book',
          groupHeaderAlign: 'center',
          portrait: SISTERHOOD_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Schools of Motherhood, Diplomacy & Truthsense Across the Landsraad',
          publicNotes:
            'To the Great Houses, the Bene Gesserit were neutral scholars and impartial Truthsayers who bound noble bloodlines in dignified harmony.\n— Princess Irulan, Manual of Muad’Dib'
        }
      },
      {
        id: 'sbp-mohiam',
        type: 'entity',
        position: { x: 630, y: 460 },
        data: {
          label: 'Rev. Mother Gaius Helen Mohiam',
          entityType: 'NPC',
          linkedEntityId: 'dune-mohiam',
          shape: 'oval',
          entityWidth: 310,
          statusIcons: ['Eye', 'Book'],
          povNotes: 'Dean of the Imperial Mother School, standing at the Emperor’s right hand whenever truth must be weighed.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -930,
              offsetY: -60,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          },
          customPorts: [
            {
              id: 'p-truthsayer-seat',
              side: 'left',
              offset: 0.25,
              label: 'Truthsayer Seat',
              shape: 'diamond',
              color: '#7c3aed',
              size: 'md',
              visibility: 'public',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sbp-shaddam',
        type: 'entity',
        position: { x: 100, y: 185 },
        data: {
          label: 'Emperor Shaddam IV (Exiled)',
          entityType: 'NPC',
          linkedEntityId: 'dune-shaddam',
          shape: 'oval',
          portrait: EMPEROR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Relied upon Mohiam’s Truthsayer ear at Kaitain’s golden court.'
        }
      },
      {
        id: 'sbp-irulan',
        type: 'entity',
        position: { x: 630, y: 165 },
        data: {
          label: 'Princess Irulan Corrino',
          entityType: 'NPC',
          linkedEntityId: 'dune-irulan',
          shape: 'oval',
          portrait: IRULAN_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Trained at the Sisterhood’s highest literary academy before becoming chronicler of Muad’Dib.'
        }
      },
      {
        id: 'sbp-choam',
        type: 'entity',
        position: { x: 1150, y: 210 },
        data: {
          label: 'CHOAM Directorate',
          entityType: 'Organization',
          linkedEntityId: 'dune-choam',
          shape: 'default',
          povNotes: 'Houses hire Sisterhood mediators to verify every high-stakes contract against deceit.'
        }
      },
      {
        id: 'sbp-jessica',
        type: 'entity',
        position: { x: 140, y: 660 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Publicly honored as noble Atreides consort and mother of the Ducal heir.'
        }
      },
      {
        id: 'sbp-leto',
        type: 'entity',
        position: { x: 1150, y: 660 },
        data: {
          label: 'Duke Leto Atreides',
          entityType: 'NPC',
          linkedEntityId: 'dune-leto',
          shape: 'oval',
          povNotes: 'Respected Jessica’s poise while rightly wondering why no Great House refused a Sisterhood pupil.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sbp-shaddam-truth',
        type: 'dndEdge',
        source: 'sbp-mohiam',
        target: 'sbp-shaddam',
        sourceHandle: 'p-truthsayer-seat',
        targetHandle: 'br',
        data: {
          label: 'Imperial Truthsayer Counsel',
          color: '#7c3aed',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes:
            'No ambassador stood before the Golden Lion Throne without the Truthsayer reading every tremor in his voice.\n— Princess Irulan, Kaitain Diplomatic Rolls',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: -140,
              offsetY: -455,
              width: 415,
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
        id: 'e-sbp-irulan-proctor',
        type: 'dndEdge',
        source: 'sbp-mohiam',
        target: 'sbp-irulan',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Educated Royal Chronicler', color: '#8b5cf6', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Under Mother School tutelage from [[Rev. Mother Gaius Helen Mohiam|Mohiam]], royal daughters learned crisp prose, truthsense poise, and patient imperial memory.\n— Princess Irulan, In My Father’s House' }
      },
      {
        id: 'e-sbp-choam-audit',
        type: 'dndEdge',
        source: 'sbp-mohiam',
        target: 'sbp-choam',
        sourceHandle: 'tr',
        targetHandle: 'bl',
        data: { label: 'Witnesses Landsraad Treaties', color: '#eab308', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Landsraad boards relied upon impartial Truthsayers beside [[CHOAM Directorate|CHOAM]] desks to catch concealed perjury before ink dried.' }
      },
      {
        id: 'e-sbp-jessica-student',
        type: 'dndEdge',
        source: 'sbp-mohiam',
        target: 'sbp-jessica',
        sourceHandle: 'bl',
        targetHandle: 'tr',
        data: { label: 'Mother School Proctor', color: '#6366f1', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Trained from girlhood in Mother School discipline by [[Rev. Mother Gaius Helen Mohiam|Mohiam]], [[Lady Jessica]] stepped gracefully into Great House halls.' }
      },
      {
        id: 'e-sbp-jessica-leto',
        type: 'dndEdge',
        source: 'sbp-jessica',
        target: 'sbp-leto',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Noble Consort Partnership', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'bidirectional', publicNotes: 'Through sixteen gentle years upon [[Caladan (Ancestral World)|Caladan]], [[Lady Jessica]] stood beside [[Duke Leto Atreides]] as trusted companion and counselor.' }
      },
      {
        id: 'e-sbp-choam-leto',
        type: 'dndEdge',
        source: 'sbp-choam',
        target: 'sbp-leto',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Awarded Arrakis Directorship', color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Awarded formal Arrakis melange governorship by [[CHOAM Directorate|CHOAM]] and throne seal, House Atreides stepped cleanly into open imperial peril.' }
      }
    ]
  },

  // ==========================================================================
  // BENE GESSERIT II: 90-GEN BREEDING & MISSIONARIA (ARCANE · DM-ONLY)
  // ==========================================================================
  'sub-dune-grp-bg-breeding': {
    id: 'sub-dune-grp-bg-breeding',
    title: 'II. 90-Generation Breeding Program & Missionaria',
    canvasTheme: 'arcane',
    playerVisible: false,
    lensTag: 'DM Truth',
    lensColor: 'amber',
    nodes: [
      {
        id: 'sbb-grp-chapter',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Wallach IX Genetic Archives & Missionaria Protectiva Engine',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1700,
          groupHeight: 900,
          hasBackground: true,
          groupColor: 'purple',
          groupOpacity: 0.16,
          groupBorderStyle: 'double',
          groupShape: 'beveled',
          groupIcon: 'Sparkles',
          groupHeaderAlign: 'center',
          portrait: SISTERHOOD_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'The Real Purpose Beneath Ten Millennia of Neutral Politics',
          dmNotes:
            'Every noble marriage was a chromosome splice; every desert legend was a pre-installed safety catch for a Sisterhood stranded in hostile terrain.'
        }
      },
      {
        id: 'sbb-kwisatz',
        type: 'entity',
        position: { x: 730, y: 185 },
        data: {
          label: 'Kwisatz Haderach Program',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-kwisatz',
          shape: 'default',
          bgColor: '#312e81',
          statusIcons: ['Eye', 'Lock'],
          dmNotes: 'Ninety generations of selective breeding meant to birth a male Bene Gesserit under strict Sisterhood leash.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: 460,
              offsetY: -255,
              width: 345,
              height: 135,
              tetherParentAnchor: { side: 'right', offset: 0.25 },
              tetherBoxAnchor: { side: 'bottom', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          },
          customPorts: [
            {
              id: 'p-genetic-loom',
              side: 'left',
              offset: 0.5,
              label: 'Genetic Loom',
              shape: 'diamond',
              color: '#818cf8',
              size: 'md',
              visibility: 'dm',
              showLabel: true
            }
          ]
        }
      },
      {
        id: 'sbb-mohiam',
        type: 'entity',
        position: { x: 100, y: 205 },
        data: {
          label: 'Rev. Mother Gaius Helen Mohiam',
          entityType: 'NPC',
          linkedEntityId: 'dune-mohiam',
          shape: 'oval',
          povNotes: 'Keeper of the genetic index; enraged when Jessica’s disobedience brought the climax one generation too soon.'
        }
      },
      {
        id: 'sbb-baron',
        type: 'entity',
        position: { x: 1340, y: 175 },
        data: {
          label: 'Baron Vladimir Harkonnen',
          entityType: 'NPC',
          linkedEntityId: 'dune-baron',
          shape: 'oval',
          portrait: BARON_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Secret maternal sire of [[Lady Jessica]] — intended to fuse with Atreides genes in [[Feyd-Rautha Harkonnen|Feyd-Rautha]].'
        }
      },
      {
        id: 'sbb-jessica',
        type: 'entity',
        position: { x: 100, y: 710 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Defied her genetic assignment to give [[Duke Leto Atreides|Duke Leto]] the son he longed for — unleashing [[Emperor Paul Muad\'Dib|Muad’Dib]].',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -80,
              offsetY: 180,
              width: 345,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.45 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sbb-paul',
        type: 'entity',
        position: { x: 730, y: 710 },
        data: {
          label: "Emperor Paul Muad'Dib",
          entityType: 'PC',
          linkedEntityId: 'dune-paul',
          shape: 'oval',
          portrait: PAUL_TOKEN_ART,
          portraitMode: 'token',
          bgColor: '#0f172a',
          povNotes: 'Unleashed the power the Sisterhood built — then seized it beyond their reach.'
        }
      },
      {
        id: 'sbb-missionaria',
        type: 'entity',
        position: { x: 1340, y: 475 },
        data: {
          label: 'Missionaria Protectiva',
          entityType: 'Faction / Order',
          linkedEntityId: 'dune-missionaria',
          shape: 'default',
          bgColor: '#312e81',
          povNotes: 'Seeded Lisan al-Gaib prophecies across primitive sietches centuries before Atreides ships ever landed.',
          customPorts: [
            {
              id: 'p-myth-engine',
              side: 'bottom',
              offset: 0.5,
              label: 'Myth Engine',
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
        id: 'sbb-fremen',
        type: 'entity',
        position: { x: 1340, y: 730 },
        data: {
          label: 'Sietch Tabr',
          entityType: 'Location',
          linkedEntityId: 'dune-sietch-tabr',
          shape: 'pill',
          bgColor: '#92400e',
          povNotes: 'Maintained messianic legends for centuries — until an offworld boy walked straight into the prophecy’s key.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sbb-mohiam-loom',
        type: 'dndEdge',
        source: 'sbb-mohiam',
        target: 'sbb-kwisatz',
        sourceHandle: 'r',
        targetHandle: 'p-genetic-loom',
        data: {
          label: '90-Gen Genetic Ledger',
          color: '#a855f7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'For 90 generations, proctors guarded the exact pairing schedule designed to birth a controllable Kwisatz Haderach.',
          labelPorts: [
            {
              id: 'target',
              side: 'bottom',
              offset: 0.5,
              shape: 'diamond',
              color: '#ec4899',
              size: 'sm',
              visibility: 'dm'
            }
          ]
        }
      },
      {
        id: 'e-sbb-jessica-meta-defy',
        type: 'dndEdge',
        source: 'sbb-jessica',
        target: 'proxy-e-sbb-mohiam-loom',
        sourceHandle: 't',
        targetHandle: 'target',
        data: {
          label: 'Bore a Son Out of Love — Broke Schedule',
          metaVerb: 'severs',
          color: '#ec4899',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          waypoints: [{ id: 'wp-sbb-defy', x: 380, y: 390 }],
          dmNotes: 'Out of personal devotion to [[Duke Leto Atreides]], [[Lady Jessica]] sabotaged ninety generations of Wallach IX chromosome planning with one willful son.'
        }
      },
      {
        id: 'e-sbb-baron-splice',
        type: 'dndEdge',
        source: 'sbb-baron',
        target: 'sbb-kwisatz',
        sourceHandle: 'l',
        targetHandle: 'r',
        data: { label: 'Hidden Harkonnen Blood Splice', color: '#ef4444', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Secretly grafting aggressive Harkonnen vitality into Atreides nobility via [[Baron Vladimir Harkonnen]] formed the Sisterhood’s concealed final step.' }
      },
      {
        id: 'e-sbb-jessica-paul',
        type: 'dndEdge',
        source: 'sbb-jessica',
        target: 'sbb-paul',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Unbound Atreides Son', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Unbound by Wallach IX obedience oaths, [[Lady Jessica]] raised [[Emperor Paul Muad\'Dib|Paul]] for love and ducal survival rather than Sisterhood mastery.' }
      },
      {
        id: 'e-sbb-paul-fremen',
        type: 'dndEdge',
        source: 'sbb-paul',
        target: 'sbb-fremen',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Claimed Messianic Mantle',
          color: '#f59e0b',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Because Panoplia Propheticus stories were planted generations earlier, Paul could step seamlessly into desert saviorhood.',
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
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: 165,
              width: 345,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dotted'
            }
          }
        }
      },
      {
        id: 'e-sbb-missionaria-meta',
        type: 'dndEdge',
        source: 'sbb-missionaria',
        target: 'proxy-e-sbb-paul-fremen',
        sourceHandle: 'p-myth-engine',
        targetHandle: 'target',
        data: { label: 'Pre-Wired Lisan al-Gaib Prophecy', metaVerb: 'conditions', color: '#38bdf8', lineStyle: 'dotted', thickness: 2.5, direction: 'forward', dmNotes: 'Centuries of seeded Lisan al-Gaib legends transformed an escaped ducal boy into an irresistible tribal messiah the moment crisis hit.' }
      },
      {
        id: 'e-sbb-kwisatz-paul',
        type: 'dndEdge',
        source: 'sbb-kwisatz',
        target: 'sbb-paul',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Arrived One Generation Early', color: '#818cf8', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Born one generation ahead of schedule inside [[Lady Jessica]]’s womb, the [[Kwisatz Haderach Program|Kwisatz Haderach]] broke free of Wallach IX forever.' }
      },
      {
        id: 'e-sbb-baron-feyd-plan',
        type: 'dndEdge',
        source: 'sbb-baron',
        target: 'sbb-missionaria',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Tooling Contingency & Survival', color: '#64748b', lineStyle: 'dotted', pathStyle: 'straight', thickness: 1.5, direction: 'forward', dmNotes: 'Sisterhood planners viewed [[Missionaria Protectiva]] superstitions and noble violence equally as calibrated contingency tools.' }
      }
    ]
  },

  // ==========================================================================
  // FREMEN I: KYNES' ECOLOGICAL CYCLE (PARCHMENT · PLAYER-VISIBLE)
  // ==========================================================================
  'sub-dune-grp-fremen-ecology': {
    id: 'sub-dune-grp-fremen-ecology',
    title: "I. Kynes' Dream — The Green Arrakis Cycle",
    canvasTheme: 'parchment',
    playerVisible: true,
    lensTag: 'Faction Truth',
    lensColor: 'indigo',
    nodes: [
      {
        id: 'sfe-grp-erg',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'The Planetary Transformation — Sandtrout, Melange & Hidden Catchbasins',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1520,
          groupHeight: 820,
          hasBackground: true,
          groupColor: 'emerald',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'rounded',
          groupIcon: 'Globe',
          groupHeaderAlign: 'center',
          portrait: FREMEN_DESERT_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Pardot & Liet-Kynes · Three-Century Desert Dream',
          publicNotes:
            'Long before Arrakeen saw Muad’Dib’s banners, the Fremen guarded water reservoirs measured in generations — trusting their planetologist’s promise that dunes would bloom into grass.\n— Princess Irulan, Arrakis Awakening'
        }
      },
      {
        id: 'sfe-kynes',
        type: 'entity',
        position: { x: 640, y: 435 },
        data: {
          label: 'Dr. Liet-Kynes',
          entityType: 'NPC',
          linkedEntityId: 'dune-kynes',
          shape: 'oval',
          statusIcons: ['Globe', 'Sparkles'],
          povNotes: 'Imperial Planetologist in public, Fremen Judge of the Change in truth — architect of the green oasis horizon.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -865,
              offsetY: -60,
              width: 340,
              height: 150,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'sfe-water-life',
        type: 'entity',
        position: { x: 640, y: 165 },
        data: {
          label: 'Water of Life & Ecological Crisis',
          entityType: 'Event',
          linkedEntityId: 'dune-water-life',
          shape: 'pill',
          bgColor: '#0284c7',
          povNotes: 'Sealed water traps lock moisture away from sandtrout — fueling future rain while shrinking desert worms.'
        }
      },
      {
        id: 'sfe-shai-hulud',
        type: 'entity',
        position: { x: 1180, y: 215 },
        data: {
          label: 'Shai-Hulud (Great Makers)',
          entityType: 'Spice & Ecology',
          linkedEntityId: 'dune-shai-hulud',
          shape: 'oval',
          povNotes: 'Living desert engines whose sandtrout lock water underground until spice-blows burst.'
        }
      },
      {
        id: 'sfe-spice',
        type: 'entity',
        position: { x: 1180, y: 580 },
        data: {
          label: 'Spice Melange',
          entityType: 'Spice & Ecology',
          linkedEntityId: 'dune-spice',
          shape: 'sticky',
          bgColor: '#fef3c7',
          povNotes: 'Pre-spice mass erupts across dunes, poisoning water yet binding all interstellar travel.'
        }
      },
      {
        id: 'sfe-sietch',
        type: 'entity',
        position: { x: 140, y: 215 },
        data: {
          label: 'Sietch Tabr',
          entityType: 'Location',
          linkedEntityId: 'dune-sietch-tabr',
          shape: 'default',
          povNotes: 'Qanat catchbasins under rock store millions of liters of water in solemn tribe discipline.'
        }
      },
      {
        id: 'sfe-stilgar',
        type: 'entity',
        position: { x: 140, y: 580 },
        data: {
          label: 'Stilgar (Naib)',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Watched the first small green seedlings cling to dune slopes with sacred pride.'
        }
      },
      {
        id: 'sfe-chani',
        type: 'entity',
        position: { x: 640, y: 700 },
        data: {
          label: 'Chani (Sayyadina)',
          entityType: 'NPC',
          linkedEntityId: 'dune-chani',
          shape: 'oval',
          portrait: CHANI_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Liet-Kynes’ own daughter — raised equally in desert survival and the sacred hope of open water.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sfe-kynes-water',
        type: 'dndEdge',
        source: 'sfe-kynes',
        target: 'sfe-water-life',
        sourceHandle: 't',
        targetHandle: 'b',
        data: {
          label: 'Mapped Three-Century Water Lock',
          color: '#0284c7',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          publicNotes:
            '“The highest function of ecology is the understanding of consequences.” — Liet-Kynes’ unforgotten axiom.\n— Princess Irulan, Ecological Papers',
          loreCallouts: {
            public: {
              visible: true,
              offsetX: 430,
              offsetY: -385,
              width: 430,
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
        id: 'e-sfe-water-maker',
        type: 'dndEdge',
        source: 'sfe-water-life',
        target: 'sfe-shai-hulud',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Water Threatens Maker Habitats', color: '#0ea5e9', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'As hidden dew turns dunes wet, sandtrout lock water underground — warning old ecologists that open water kills [[Shai-Hulud (Great Makers)|the Great Makers]].\n— Princess Irulan, Arrakis Awakening' }
      },
      {
        id: 'e-sfe-maker-spice',
        type: 'dndEdge',
        source: 'sfe-shai-hulud',
        target: 'sfe-spice',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Produces Melange Blows', color: '#f59e0b', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', publicNotes: 'Every deep-sand transformation catalyzed by [[Shai-Hulud (Great Makers)|Shai-Hulud]] erupts upward in violent pre-spice masses harvested across Arrakis.' }
      },
      {
        id: 'e-sfe-spice-kynes',
        type: 'dndEdge',
        source: 'sfe-spice',
        target: 'sfe-kynes',
        sourceHandle: 'tl',
        targetHandle: 'br',
        data: { label: 'Preserved Desert Sanctuary', color: '#d97706', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Understanding [[Spice Melange]] required preserving open desert basins alongside slow greening taught [[Dr. Liet-Kynes]] patience spanning centuries.' }
      },
      {
        id: 'e-sfe-sietch-water',
        type: 'dndEdge',
        source: 'sfe-sietch',
        target: 'sfe-water-life',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Stores Tribe Catchbasins', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Measured drop by precious drop beneath cavern rock, [[Sietch Tabr]] filled subterranean qanats to seed Arrakis’s distant transformation.' }
      },
      {
        id: 'e-sfe-sietch-stilgar',
        type: 'dndEdge',
        source: 'sfe-stilgar',
        target: 'sfe-sietch',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Enforces Stillsuit Water Law', color: '#059669', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Stillsuit integrity and strict death-water recovery bound every family inside [[Sietch Tabr]] under [[Stilgar (Naib)|Stilgar]]’s watchful law.' }
      },
      {
        id: 'e-sfe-kynes-chani',
        type: 'dndEdge',
        source: 'sfe-kynes',
        target: 'sfe-chani',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Father of Sayyadina Chani', color: '#10b981', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', publicNotes: 'Raised between windtraps and desert caves, Sayyadina [[Chani (Sayyadina)|Chani]] carried [[Dr. Liet-Kynes]]’s living dream into Muad’Dib’s court.' }
      },
      {
        id: 'e-sfe-chani-spice',
        type: 'dndEdge',
        source: 'sfe-chani',
        target: 'sfe-spice',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Guides Spice-Tau Rites', color: '#f59e0b', lineStyle: 'dashed', pathStyle: 'straight', thickness: 1.5, direction: 'forward', publicNotes: 'Officiating traditional spice-tau communions tied Chani directly to Arrakis’s sacred [[Spice Melange]] lifeblood.' }
      }
    ]
  },

  // ==========================================================================
  // FREMEN II: THE FREMEN SCHISM — OTHEYM'S DISILLUSIONMENT (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-grp-fremen-schism': {
    id: 'sub-dune-grp-fremen-schism',
    title: "II. The Fremen Schism — Otheym's Disillusionment",
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'Faction Truth',
    lensColor: 'indigo',
    nodes: [
      {
        id: 'sfs-grp-schism',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'Broken Sietch Discipline — Water Excess, Veterans & Secret Rebels',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1580,
          groupHeight: 960,
          hasBackground: true,
          groupColor: 'amber',
          groupOpacity: 0.14,
          groupBorderStyle: 'dashed',
          groupShape: 'sharp',
          groupIcon: 'Flame',
          groupHeaderAlign: 'center',
          portrait: SHAI_HULUD_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Twelve Years After Victory · Conquest Corrodes the Desert Tribes',
          dmNotes:
            'Wealth did to the Fremen in twelve years what Harkonnen armies never achieved in eighty: soft water, fat priests, and silent betrayal.'
        }
      },
      {
        id: 'sfs-sietch',
        type: 'entity',
        position: { x: 140, y: 185 },
        data: {
          label: 'Sietch Tabr',
          entityType: 'Location',
          linkedEntityId: 'dune-sietch-tabr',
          shape: 'default',
          povNotes: 'Once sealed tight to preserve breath moisture; now crowded with offworld trophies and lax stillsuit discipline.'
        }
      },
      {
        id: 'sfs-stilgar',
        type: 'entity',
        position: { x: 1180, y: 185 },
        data: {
          label: 'Stilgar (Naib)',
          entityType: 'NPC',
          linkedEntityId: 'dune-stilgar',
          shape: 'oval',
          portrait: STILGAR_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Caught between ancient tribe honor and managing an interstellar empire’s chief council.'
        }
      },
      {
        id: 'sfs-choam',
        type: 'entity',
        position: { x: 640, y: 485 },
        data: {
          label: 'CHOAM Directorate',
          entityType: 'Organization',
          linkedEntityId: 'dune-choam',
          shape: 'default',
          povNotes: 'Flooded Fremen veterans with Imperial dividends, imported water, and silk robes.'
        }
      },
      {
        id: 'sfs-korba',
        type: 'entity',
        position: { x: 1180, y: 485 },
        data: {
          label: 'Korba & The Qizarate',
          entityType: 'Organization',
          linkedEntityId: 'dune-korba',
          shape: 'default',
          statusIcons: ['Flame', 'EyeOff'],
          povNotes: 'Former Fedaykin captain turned grand churchman — preaching austerity from marble chanceries.'
        }
      },
      {
        id: 'sfs-otheym',
        type: 'entity',
        position: { x: 140, y: 765 },
        data: {
          label: 'Otheym & Blind Jihad Veterans',
          entityType: 'NPC',
          linkedEntityId: 'dune-otheym',
          shape: 'default',
          povNotes: 'Veterans blinded by foreign suns while Qizarate clerics stayed safely on Arrakis growing rich.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -120,
              offsetY: 175,
              width: 415,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.4 },
              tetherBoxAnchor: { side: 'top', offset: 0.5 },
              tetherPathStyle: 'straight',
              tetherLineStyle: 'solid'
            }
          }
        }
      },
      {
        id: 'sfs-jihad',
        type: 'entity',
        position: { x: 640, y: 775 },
        data: {
          label: 'The Jihad ("Peace of the Prophet")',
          entityType: 'Event',
          linkedEntityId: 'dune-jihad',
          shape: 'pill',
          bgColor: '#7f1d1d',
          povNotes: 'Taught Fremen youths the joy of ocean worlds — erasing why their fathers prized one drop of dew.'
        }
      },
      {
        id: 'sfs-fedaykin',
        type: 'entity',
        position: { x: 1180, y: 775 },
        data: {
          label: 'Fedaykin Death Commandos',
          entityType: 'Organization',
          linkedEntityId: 'dune-fedaykin',
          shape: 'default',
          povNotes: 'Split between loyal guards and bitter dissidents conspirator [[Scytale (Tleilaxu Face Dancer)|Scytale]] easily exploits.'
        }
      }
    ],
    edges: [
      {
        id: 'e-sfs-law-tie',
        type: 'dndEdge',
        source: 'sfs-sietch',
        target: 'sfs-stilgar',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: {
          label: 'Ancient Stillsuit Law & Naib Bond',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'bidirectional',
          dmNotes: 'Conspiracy Signal: When water became effortless and off-world treasure flowed into Arrakeen, tribal cohesion splintered from within.',
          labelPorts: [
            {
              id: 'target',
              side: 'bottom',
              offset: 0.5,
              shape: 'diamond',
              color: '#f59e0b',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -120,
              offsetY: -335,
              width: 425,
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
        id: 'e-sfs-wealth-meta',
        type: 'dndEdge',
        source: 'sfs-choam',
        target: 'proxy-e-sfs-law-tie',
        sourceHandle: 't',
        targetHandle: 'target',
        data: {
          label: 'Off-World Water Wealth Erodes Law',
          metaVerb: 'corrupts',
          color: '#f59e0b',
          lineStyle: 'dashed',
          thickness: 2.5,
          direction: 'forward',
          dmNotes: 'Flooding deserts with [[CHOAM Directorate|CHOAM]] dividends, off-world timber, and easy water corroded the fierce austerity holding sietches united.'
        }
      },
      {
        id: 'e-sfs-sietch-otheym',
        type: 'dndEdge',
        source: 'sfs-sietch',
        target: 'sfs-otheym',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Grew Too Soft For Old Fighters', color: '#b45309', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Old fighters returning home with scarred lungs barely recognized [[Sietch Tabr]]’s marble luxury and lax stillsuit discipline.' }
      },
      {
        id: 'e-sfs-otheym-jihad',
        type: 'dndEdge',
        source: 'sfs-otheym',
        target: 'sfs-jihad',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Sacrificed Eyes For Empire', color: '#dc2626', lineStyle: 'solid', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Giving his mortal eyesight upon distant battlefields left [[Otheym & Blind Jihad Veterans|Otheym]] bitter toward priestly clerks profiting back on Arrakis.' }
      },
      {
        id: 'e-sfs-jihad-fedaykin',
        type: 'dndEdge',
        source: 'sfs-jihad',
        target: 'sfs-fedaykin',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Fractured Commandos’ Faith', color: '#ef4444', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Twelve bloody years of interstellar conquest split [[Fedaykin Death Commandos|the Fedaykin]] between fanatics and haunted veterans longing for quiet dunes.' }
      },
      {
        id: 'e-sfs-korba-stilgar',
        type: 'dndEdge',
        source: 'sfs-korba',
        target: 'sfs-stilgar',
        sourceHandle: 't',
        targetHandle: 'b',
        data: { label: 'Outranked Elders With Church Seals', color: '#d97706', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Flourishing church paperwork and bureaucracy, [[Korba & The Qizarate]] quietly sidelined traditional sietch Naibs like [[Stilgar (Naib)|Stilgar]].' }
      },
      {
        id: 'e-sfs-korba-fedaykin',
        type: 'dndEdge',
        source: 'sfs-korba',
        target: 'sfs-fedaykin',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Recruited Discontented Cells', color: '#f97316', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Preying upon alienated war-veterans inside clay slums, Korba quietly recruited dissidents straight into palace murder cells.' }
      },
      {
        id: 'e-sfs-choam-jihad',
        type: 'dndEdge',
        source: 'sfs-choam',
        target: 'sfs-jihad',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Monetized Conquest Spoils', color: '#eab308', lineStyle: 'dotted', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Imperial treasury fleets monetized planetary pillage and water tribute harvested behind every advancing Jihad banner.' }
      }
    ]
  },

  // ==========================================================================
  // HARKONNEN GROUP MAP: SHADOW OF GIEDI PRIME (CORKBOARD · DM-ONLY)
  // ==========================================================================
  'sub-dune-grp-harkonnen-shadow': {
    id: 'sub-dune-grp-harkonnen-shadow',
    title: 'Shadow of Giedi Prime — Legacy & Ghost Bloodline',
    canvasTheme: 'corkboard',
    playerVisible: false,
    lensTag: 'DM Truth',
    lensColor: 'amber',
    nodes: [
      {
        id: 'shs-grp-shadow',
        type: 'groupRegion',
        position: { x: 40, y: 120 },
        data: {
          label: 'House Harkonnen Ruin & Hidden Bloodline Inheritance',
          entityType: 'Group',
          isGroup: true,
          groupWidth: 1680,
          groupHeight: 860,
          hasBackground: true,
          groupColor: 'rose',
          groupOpacity: 0.14,
          groupBorderStyle: 'solid',
          groupShape: 'sharp',
          groupIcon: 'Skull',
          groupHeaderAlign: 'center',
          portrait: GIEDI_PRIME_BANNER_ART,
          groupPortraitMode: 'banner',
          groupBannerCoverage: 100,
          groupBannerFit: 'cover',
          groupBannerPosition: 'center',
          groupSubtitle: 'Book I Conquest Ended Their Banner — Yet Their Blood Still Rules',
          dmNotes:
            'Every Harkonnen lord fell upon Arrakeen or Giedi Prime, yet [[Baron Vladimir Harkonnen|Vladimir’s]] own chromosomes survived atop the Golden Lion Throne.'
        }
      },
      {
        id: 'shs-giedi',
        type: 'entity',
        position: { x: 140, y: 205 },
        data: {
          label: 'Giedi Prime',
          entityType: 'Location',
          linkedEntityId: 'dune-giedi',
          shape: 'default',
          povNotes: 'Polluted industrial homeworld stripped of Baron power and placed under Caladan administration.'
        }
      },
      {
        id: 'shs-rabban',
        type: 'entity',
        position: { x: 140, y: 700 },
        data: {
          label: 'Glossu "Beast" Rabban',
          entityType: 'NPC',
          linkedEntityId: 'dune-rabban',
          shape: 'default',
          statusIcons: ['Skull'],
          povNotes: 'Used as Baron’s cruel whip over Arrakis, then torn apart by Fremen fury.'
        }
      },
      {
        id: 'shs-baron',
        type: 'entity',
        position: { x: 640, y: 185 },
        data: {
          label: 'Baron Vladimir Harkonnen',
          entityType: 'NPC',
          linkedEntityId: 'dune-baron',
          shape: 'oval',
          portrait: BARON_TOKEN_ART,
          portraitMode: 'token',
          statusIcons: ['Skull', 'VenetianMask'],
          povNotes: 'Slain by his infant granddaughter’s gom jabbar — only to resurface as an ancestral voice in her Other Memory.'
        }
      },
      {
        id: 'shs-feyd',
        type: 'entity',
        position: { x: 640, y: 720 },
        data: {
          label: 'Feyd-Rautha Harkonnen',
          entityType: 'NPC',
          linkedEntityId: 'dune-feyd',
          shape: 'default',
          statusIcons: ['Sword', 'Skull'],
          povNotes: 'Chosen heir groomed to replace Rabban; cut down by Muad’Dib before Imperial witnesses.'
        }
      },
      {
        id: 'shs-lineage',
        type: 'entity',
        position: { x: 640, y: 485 },
        data: {
          label: 'DM Secret: Harkonnen Bloodline',
          entityType: 'Event',
          linkedEntityId: 'dune-secret-lineage',
          shape: 'sticky',
          bgColor: '#7f1d1d',
          isHidden: true,
          dmNotes:
            'Truth buried by Wallach IX: [[Lady Jessica]] is Baron Vladimir’s biological daughter, making both [[Emperor Paul Muad\'Dib|Paul]] and [[Alia Atreides (Imperial Regent)|Alia]] half-Harkonnen.',
          loreCallouts: {
            dm: {
              visible: true,
              offsetX: -1040,
              offsetY: -15,
              width: 420,
              height: 145,
              tetherParentAnchor: { side: 'left', offset: 0.5 },
              tetherBoxAnchor: { side: 'right', offset: 0.5 },
              tetherPathStyle: 'curved',
              tetherLineStyle: 'dashed'
            }
          }
        }
      },
      {
        id: 'shs-jessica',
        type: 'entity',
        position: { x: 1200, y: 205 },
        data: {
          label: 'Lady Jessica',
          entityType: 'NPC',
          linkedEntityId: 'dune-jessica',
          shape: 'oval',
          portrait: JESSICA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Discovered her despised Harkonnen paternity only through Other Memory inside the spice agony.'
        }
      },
      {
        id: 'shs-alia',
        type: 'entity',
        position: { x: 1200, y: 700 },
        data: {
          label: 'Alia Atreides (Imperial Regent)',
          entityType: 'NPC',
          linkedEntityId: 'dune-alia',
          shape: 'oval',
          entityWidth: 280,
          portrait: ALIA_TOKEN_ART,
          portraitMode: 'token',
          povNotes: 'Carries the Baron’s predatory laughter inside the mind of Atreides’ Regent.',
          loreCallouts: {
            pov: {
              visible: true,
              offsetX: -85,
              offsetY: 175,
              width: 420,
              height: 140,
              tetherParentAnchor: { side: 'bottom', offset: 0.5 },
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
        id: 'e-shs-giedi-baron',
        type: 'dndEdge',
        source: 'shs-giedi',
        target: 'shs-baron',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Iron Seat of House Harkonnen', color: '#dc2626', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Black industrial spires upon [[Giedi Prime]] mirrored [[Baron Vladimir Harkonnen]]’s iron appetite for monopoly and cruelty.' }
      },
      {
        id: 'e-shs-rabban-whip',
        type: 'dndEdge',
        source: 'shs-giedi',
        target: 'shs-rabban',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Disposable Arrakis Enforcer', color: '#9f1239', lineStyle: 'solid', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Unleashed from [[Giedi Prime]]’s brutal garrisons, [[Glossu "Beast" Rabban]] bled Arrakis dry on strict orders to provoke hatred.' }
      },
      {
        id: 'e-shs-feyd-plan',
        type: 'dndEdge',
        source: 'shs-rabban',
        target: 'shs-feyd',
        sourceHandle: 'r',
        targetHandle: 'l',
        data: { label: 'Foil for Feyd’s False Savior Entrance', labelPos: { x: 0, y: -54 }, color: '#f97316', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2, direction: 'forward', dmNotes: 'Every lash inflicted by Rabban was deliberately measured to make sleek [[Feyd-Rautha Harkonnen]] shine later as mercy’s champion.' }
      },
      {
        id: 'e-shs-baron-fathered',
        type: 'dndEdge',
        source: 'shs-baron',
        target: 'shs-lineage',
        sourceHandle: 'b',
        targetHandle: 't',
        data: { label: 'Sire of Hidden Daughter', color: '#ef4444', lineStyle: 'dashed', pathStyle: 'straight', thickness: 2.5, direction: 'forward', dmNotes: 'Decades before Arrakeen’s fall, [[Baron Vladimir Harkonnen]] sired an unacknowledged daughter destined for Wallach IX’s breeding ledger.' }
      },
      {
        id: 'e-shs-jessica-alia',
        type: 'dndEdge',
        source: 'shs-jessica',
        target: 'shs-alia',
        sourceHandle: 'b',
        targetHandle: 't',
        data: {
          label: 'Awakened Atreides Blood',
          color: '#10b981',
          lineStyle: 'solid',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          labelPorts: [
            {
              id: 'target',
              side: 'left',
              offset: 0.5,
              shape: 'diamond',
              color: '#dc2626',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Conceiving pre-born [[Alia Atreides (Imperial Regent)|Alia]] while surviving Spice Agony handed every suppressed Harkonnen bloodline directly into an infant mind.'
        }
      },
      {
        id: 'e-shs-lineage-meta-jessica',
        type: 'dndEdge',
        source: 'shs-lineage',
        target: 'proxy-e-shs-jessica-alia',
        sourceHandle: 'r',
        targetHandle: 'target',
        data: { label: 'Harkonnen Blood Inherits Throne', metaVerb: 'reveals', color: '#dc2626', lineStyle: 'dotted', thickness: 2.5, direction: 'forward', dmNotes: 'Through [[Lady Jessica]], murdered House Harkonnen stealthily inherited the very Atreides chromosomes sitting atop the Golden Lion Throne.' }
      },
      {
        id: 'e-shs-lineage-alia',
        type: 'dndEdge',
        source: 'shs-lineage',
        target: 'shs-alia',
        sourceHandle: 'br',
        targetHandle: 'tl',
        data: {
          label: 'Opened Ancestral Ego-Channel',
          color: '#a855f7',
          lineStyle: 'dashed',
          pathStyle: 'straight',
          thickness: 2.5,
          direction: 'forward',
          labelPorts: [
            {
              id: 'target',
              side: 'top',
              offset: 0.5,
              shape: 'diamond',
              color: '#ec4899',
              size: 'sm',
              visibility: 'dm'
            }
          ],
          dmNotes: 'Shared Harkonnen heredity opened an unshielded conduit straight into [[Alia Atreides (Imperial Regent)|Alia]]’s waking ancestral memory.'
        }
      },
      {
        id: 'e-shs-baron-meta-ghost',
        type: 'dndEdge',
        source: 'shs-baron',
        target: 'proxy-e-shs-lineage-alia',
        sourceHandle: 'br',
        targetHandle: 'target',
        data: { label: 'Ancestral Ghost Returns Inside Regent', metaVerb: 'corrupts', color: '#ec4899', lineStyle: 'dotted', thickness: 2.5, direction: 'forward', dmNotes: 'Though slain physically by Alia’s needle at Arrakeen, [[Baron Vladimir Harkonnen]] laughed back to life as a whispering ego inside the Regent’s skull.' }
      }
    ]
  }
}
