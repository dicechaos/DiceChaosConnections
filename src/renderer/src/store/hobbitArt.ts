function toSvgDataUri(svg: string): string {
  const clean = svg.trim().replace(/\s+/g, ' ')
  const bytes = new TextEncoder().encode(clean)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : (globalThis as any).Buffer.from(clean, 'utf8').toString('base64')
  return `data:image/svg+xml;base64,${b64}`
}

/**
 * Card Banner Art (360x150) — The Lonely Mountain (Erebor)
 * Inspired by J.R.R. Tolkien's woodcut & dust-jacket mountain illustrations.
 */
export const EREBOR_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b263b"/>
      <stop offset="58%" stop-color="#5c3d2e"/>
      <stop offset="100%" stop-color="#e09f3e"/>
    </linearGradient>
    <linearGradient id="mtn" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3d352e"/>
      <stop offset="100%" stop-color="#1d1916"/>
    </linearGradient>
    <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffd166"/>
      <stop offset="100%" stop-color="#b5651d"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#sky)"/>
  <!-- Crescent Moon & Stars -->
  <path d="M58 24a11 11 0 1 0 11 15 9 9 0 1 1-11-15z" fill="#f8edeb" opacity="0.9"/>
  <circle cx="98" cy="22" r="1.3" fill="#fff"/>
  <circle cx="288" cy="20" r="1.5" fill="#fff"/>
  <circle cx="316" cy="34" r="1.1" fill="#fff"/>
  <!-- Plume of Smoke from Peak -->
  <path d="M180 24c16-10 38-8 56-14 18-5 34 2 48-4-14 12-35 10-52 15-19 5-35 2-52 10z" fill="#2b211e" opacity="0.55"/>
  <!-- Distant Spurs -->
  <polygon points="15,132 95,68 155,132" fill="#2c2520"/>
  <polygon points="205,132 272,64 348,132" fill="#28211c"/>
  <!-- Central Peak of Erebor -->
  <polygon points="68,136 180,22 292,136" fill="url(#mtn)" stroke="#14110f" stroke-width="2"/>
  <!-- Snow & Illuminated Western Ridge -->
  <polygon points="180,22 146,57 166,64 180,46 196,63 212,55" fill="#f4ebd9" opacity="0.9"/>
  <path d="M180 22 L152 136" stroke="#c89f65" stroke-width="1.2" opacity="0.45"/>
  <!-- Fortified Great Gate & Glowing Arch -->
  <polygon points="160,136 168,104 192,104 200,136" fill="#4a3f35" stroke="#e09f3e" stroke-width="1.2"/>
  <path d="M173 136v-15a7 7 0 0 1 14 0v15z" fill="#ffb703"/>
  <!-- Foreground Valley & Running River -->
  <rect y="132" width="360" height="18" fill="#1b1612"/>
  <path d="M175 134c-6 5-24 8-30 16h34c4-6 14-10 10-16z" fill="url(#river)"/>
</svg>
`)

/**
 * Card Banner Art (360x150) — Smaug the Golden
 * Crimson-gold fire-drake coiled above the gleaming hoard of Erebor.
 */
export const SMAUG_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <radialGradient id="hoardGlow" cx="50%" cy="78%" r="62%">
      <stop offset="0%" stop-color="#ffb703"/>
      <stop offset="48%" stop-color="#9b2226"/>
      <stop offset="100%" stop-color="#191110"/>
    </radialGradient>
    <linearGradient id="wyrm" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#780000"/>
      <stop offset="50%" stop-color="#c1121f"/>
      <stop offset="100%" stop-color="#ee9b00"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#hoardGlow)"/>
  <!-- Dwarven Hall Pillars -->
  <rect x="24" y="0" width="18" height="140" fill="#140d0c" opacity="0.7"/>
  <rect x="318" y="0" width="18" height="140" fill="#140d0c" opacity="0.7"/>
  <!-- Golden Treasure Mound -->
  <path d="M10 150 Q105 92 185 106 Q268 90 350 150 Z" fill="#e9c46a" stroke="#9c6615" stroke-width="1.5"/>
  <path d="M48 150 Q145 108 220 116 Q285 106 332 150 Z" fill="#ffb703" opacity="0.78"/>
  <!-- Dragon Wing Silhouette -->
  <path d="M115 96 L152 26 L186 58 L224 18 L256 64 L288 38 L266 104 Z" fill="#540b0e" stroke="#ee9b00" stroke-width="1.3"/>
  <!-- Coiled Serpentine Body & Head -->
  <path d="M74 122 C96 76, 170 72, 226 98 C258 112, 286 105, 302 92 C280 122, 232 128, 186 112 C148 98, 114 108, 96 126 Z" fill="url(#wyrm)" stroke="#ffdd99" stroke-width="1.2"/>
  <!-- Dragon Head & Slanted Eye -->
  <polygon points="62,118 92,102 106,114 88,126" fill="#ae2012" stroke="#ffd166" stroke-width="1.2"/>
  <polygon points="80,112 87,110 84,115" fill="#fff3b0"/>
  <!-- Floating Embers -->
  <circle cx="102" cy="52" r="2" fill="#ffd166"/>
  <circle cx="134" cy="38" r="1.5" fill="#ffb703"/>
  <circle cx="244" cy="42" r="1.8" fill="#ffd166"/>
  <circle cx="298" cy="68" r="1.4" fill="#ffb703"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Bilbo Baggins
 * Shire-green medallion with Sting's blue elven glow and the Golden Ring.
 */
export const BILBO_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgB" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#2d6a4f"/>
      <stop offset="100%" stop-color="#143625"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgB)" stroke="#d4a373" stroke-width="4"/>
  <!-- Golden Magic Ring Halo -->
  <circle cx="60" cy="60" r="36" fill="none" stroke="#ffd166" stroke-width="5" opacity="0.92"/>
  <circle cx="60" cy="60" r="33" fill="none" stroke="#fff3b0" stroke-width="1.2"/>
  <!-- Glowing Blue Elven Blade (Sting) -->
  <polygon points="60,14 66,70 60,78 54,70" fill="#90e0ef" stroke="#caf0f8" stroke-width="1.5"/>
  <path d="M44 72 Q60 66 76 72 L73 77 Q60 72 47 77 Z" fill="#e9c46a"/>
  <rect x="57" y="75" width="6" height="19" rx="2" fill="#6f4518"/>
  <circle cx="60" cy="97" r="4.5" fill="#e9c46a"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Thorin Oakenshield
 * Royal Dwarven shield emblem with Durin's Crown and seven stars.
 */
export const THORIN_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgT" cx="50%" cy="40%" r="58%">
      <stop offset="0%" stop-color="#1d3557"/>
      <stop offset="100%" stop-color="#0b162c"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgT)" stroke="#e9c46a" stroke-width="4"/>
  <!-- Dwarven Heater Shield -->
  <path d="M32 36 H88 V64 C88 84 60 100 60 100 C60 100 32 84 32 64 Z" fill="#2b2d42" stroke="#cbd5e1" stroke-width="2.5"/>
  <!-- Crown of Durin -->
  <polygon points="38,56 42,40 51,49 60,36 69,49 78,40 82,56" fill="#ffb703" stroke="#fff3b0" stroke-width="1.2"/>
  <!-- Anvil & Mountain Chevron -->
  <polygon points="44,82 60,62 76,82" fill="none" stroke="#94a3b8" stroke-width="3"/>
  <!-- Stars of Durin -->
  <circle cx="60" cy="22" r="2.2" fill="#fff3b0"/>
  <circle cx="45" cy="25" r="1.7" fill="#fff3b0"/>
  <circle cx="75" cy="25" r="1.7" fill="#fff3b0"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Gandalf the Grey
 * Starlit indigo medallion with the Grey Pilgrim's pointed hat & glowing staff.
 */
export const GANDALF_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgG" cx="50%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#3c096c"/>
      <stop offset="100%" stop-color="#10002b"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgG)" stroke="#c7d2fe" stroke-width="3.5"/>
  <!-- Wizard Staff & Radiant Crystal -->
  <line x1="82" y1="24" x2="70" y2="102" stroke="#d4a373" stroke-width="4" stroke-linecap="round"/>
  <circle cx="83" cy="22" r="9" fill="#e0e7ff" opacity="0.35"/>
  <polygon points="83,14 88,22 83,30 78,22" fill="#ffffff"/>
  <!-- Iconic Pointed Grey Hat -->
  <polygon points="54,20 34,72 76,72" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/>
  <ellipse cx="55" cy="73" rx="33" ry="8" fill="#475569" stroke="#cbd5e1" stroke-width="1.5"/>
  <!-- Beard Silhouette -->
  <polygon points="43,78 67,78 55,103" fill="#e2e8f0" opacity="0.9"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — The Arkenstone of Thráin
 * Radiant Heart of the Mountain refracting white, cyan, and rose-gold fire.
 */
export const ARKENSTONE_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgA" cx="50%" cy="50%" r="56%">
      <stop offset="0%" stop-color="#e0fbfc"/>
      <stop offset="45%" stop-color="#4cc9f0"/>
      <stop offset="100%" stop-color="#240046"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgA)" stroke="#f8edeb" stroke-width="3.5"/>
  <!-- Radiant Light Rays -->
  <g stroke="#ffffff" stroke-width="1.8" opacity="0.75">
    <line x1="60" y1="8" x2="60" y2="112"/>
    <line x1="8" y1="60" x2="112" y2="60"/>
    <line x1="23" y1="23" x2="97" y2="97"/>
    <line x1="97" y1="23" x2="23" y2="97"/>
  </g>
  <!-- Faceted Globe Jewel -->
  <polygon points="60,22 88,36 96,60 88,84 60,98 32,84 24,60 32,36" fill="#f8fafc" stroke="#90e0ef" stroke-width="2"/>
  <polygon points="60,22 76,44 60,60 44,44" fill="#ffffff"/>
  <polygon points="96,60 76,44 60,60 76,76" fill="#caf0f8"/>
  <polygon points="24,60 44,44 60,60 44,76" fill="#fbcfe8" opacity="0.8"/>
  <polygon points="60,98 76,76 60,60 44,76" fill="#fde68a" opacity="0.75"/>
</svg>
`)

/**
 * Circular Regional Crest (120x120) — The Shire & Rivendell
 * Emerald round Bag End door with brass knob framed beneath Rivendell's silver starlight.
 */
export const SHIRE_ROUND_DOOR_CREST = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgShire" cx="50%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#3a7d44"/>
      <stop offset="100%" stop-color="#143622"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgShire)" stroke="#d4a373" stroke-width="4"/>
  <!-- Hill turf arch -->
  <path d="M12 88 Q60 12 108 88 Z" fill="#1e4d2b" stroke="#84a98c" stroke-width="1.5"/>
  <!-- Brick frame -->
  <circle cx="60" cy="64" r="29" fill="#a44a3f" stroke="#f6bd60" stroke-width="2"/>
  <!-- Iconic emerald Bag End round door -->
  <circle cx="60" cy="64" r="24" fill="#2d6a4f" stroke="#b7e4c7" stroke-width="2"/>
  <line x1="48" y1="43" x2="48" y2="85" stroke="#1b4332" stroke-width="1.5"/>
  <line x1="60" y1="40" x2="60" y2="88" stroke="#1b4332" stroke-width="1.5"/>
  <line x1="72" y1="43" x2="72" y2="85" stroke="#1b4332" stroke-width="1.5"/>
  <!-- Centered brass doorknob -->
  <circle cx="60" cy="64" r="4.5" fill="#ffd166" stroke="#7f4f24" stroke-width="1.3"/>
  <!-- Twin Rivendell stars above the hill -->
  <polygon points="60,12 62.5,19 69.5,19 64,23.5 66,30.5 60,26 54,30.5 56,23.5 50.5,19 57.5,19" fill="#fef3c7"/>
</svg>
`)

/**
 * Group Banner Art (360x150) — Misty Mountains & Wilderland
 * Moonlit jagged crags pierced by silver Dwarven Moon-runes and circling Eagles.
 */
export const MISTY_MOUNTAINS_BANNER = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="mistySky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="52%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="mistyFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0"/>
      <stop offset="100%" stop-color="#e2e8f0" stop-opacity="0.72"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#mistySky)"/>
  <!-- Crescent Moon -->
  <path d="M294 24a14 14 0 1 0 14 19 11 11 0 1 1-14-19z" fill="#fef3c7" opacity="0.92"/>
  <circle cx="52" cy="22" r="1.4" fill="#e2e8f0"/>
  <circle cx="118" cy="18" r="1.6" fill="#e2e8f0"/>
  <circle cx="222" cy="26" r="1.3" fill="#e2e8f0"/>
  <!-- High Alpine Peaks -->
  <polygon points="-10,150 62,54 128,150" fill="#1e293b"/>
  <polygon points="88,150 176,30 262,150" fill="#0f172a" stroke="#94a3b8" stroke-width="1.4"/>
  <polygon points="212,150 296,50 372,150" fill="#1e293b"/>
  <!-- Snow Caps -->
  <polygon points="176,30 150,65 166,71 176,56 190,69 203,62" fill="#f8fafc" opacity="0.92"/>
  <!-- Circling Eagle Silhouettes -->
  <path d="M98 42 Q108 34 118 40 Q128 34 138 42 Q128 40 118 45 Q108 40 98 42 Z" fill="#f8fafc" opacity="0.85"/>
  <path d="M236 50 Q244 44 252 48 Q260 44 268 50 Q260 48 252 52 Q244 48 236 50 Z" fill="#f8fafc" opacity="0.75"/>
  <!-- Soft Wilderland Valley Mist at Base -->
  <rect y="94" width="360" height="56" fill="url(#mistyFade)"/>
</svg>
`)

/**
 * Group Banner Art (360x150) — Mirkwood & Long Lake
 * Ancient enchanted forest boughs lit by golden woodland lanterns over dark silver water.
 */
export const MIRKWOOD_LANTERNS_BANNER = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="mirkBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#052e2b"/>
      <stop offset="68%" stop-color="#0f5148"/>
      <stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#mirkBg)"/>
  <!-- Ancient Trunk Silhouettes -->
  <path d="M24 150 L32 25 L48 25 L56 150 Z" fill="#041f1d"/>
  <path d="M128 150 L134 14 L148 14 L154 150 Z" fill="#041f1d"/>
  <path d="M222 150 L230 22 L246 22 L252 150 Z" fill="#041f1d"/>
  <path d="M312 150 L318 30 L334 30 L340 150 Z" fill="#041f1d"/>
  <!-- Vaulted Forest Canopy -->
  <path d="M0 0 H360 V48 Q285 68 220 44 Q160 66 95 42 Q45 62 0 46 Z" fill="#021715"/>
  <!-- Glowing Elven Woodland Lanterns -->
  <circle cx="88" cy="72" r="14" fill="#fbbf24" opacity="0.22"/>
  <circle cx="88" cy="72" r="4.5" fill="#fde68a"/>
  <circle cx="182" cy="60" r="16" fill="#fbbf24" opacity="0.25"/>
  <circle cx="182" cy="60" r="5" fill="#fef3c7"/>
  <circle cx="282" cy="74" r="14" fill="#fbbf24" opacity="0.22"/>
  <circle cx="282" cy="74" r="4.5" fill="#fde68a"/>
  <!-- Misty Forest River / Long Lake Edge -->
  <rect y="122" width="360" height="28" fill="#0d3b38"/>
  <line x1="65" y1="132" x2="112" y2="132" stroke="#fde68a" stroke-width="1.5" opacity="0.5"/>
  <line x1="164" y1="137" x2="206" y2="137" stroke="#fde68a" stroke-width="1.5" opacity="0.5"/>
  <line x1="264" y1="133" x2="302" y2="133" stroke="#fde68a" stroke-width="1.5" opacity="0.45"/>
</svg>
`)

/**
 * Group Banner Art (360x150) — Host of Mount Gundabad (DM-Hidden)
 * Storm-crimson mountain ramparts with jagged Goblin standards and ember-lit clouds.
 */
export const GUNDABAD_WAR_BANNER = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="gundaSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1f070a"/>
      <stop offset="62%" stop-color="#58111a"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#gundaSky)"/>
  <!-- Red Eye Clouds -->
  <ellipse cx="180" cy="40" rx="120" ry="22" fill="#ef4444" opacity="0.2"/>
  <!-- Jagged Iron Crags -->
  <polygon points="0,150 56,52 108,118 178,24 246,114 302,48 360,150" fill="#18181b" stroke="#b91c1c" stroke-width="1.6"/>
  <!-- Jagged Spears / Banners -->
  <line x1="92" y1="92" x2="92" y2="42" stroke="#cbd5e1" stroke-width="2"/>
  <polygon points="92,42 114,50 92,58" fill="#dc2626"/>
  <line x1="268" y1="90" x2="268" y2="40" stroke="#cbd5e1" stroke-width="2"/>
  <polygon points="268,40 290,48 268,56" fill="#dc2626"/>
  <!-- Glowing Hearth Fires of Gundabad -->
  <path d="M168 150 L178 122 L188 150 Z" fill="#f97316"/>
</svg>
`)

/**
 * Circular Regional Crest (120x120) — Shadow of Dol Guldur / White Council
 * Violet fortress silhouette pierced by a bright arcane silver star.
 */
export const WHITE_COUNCIL_SIGIL_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgDol" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#4c1d95"/>
      <stop offset="100%" stop-color="#0f0720"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgDol)" stroke="#a78bfa" stroke-width="3.5"/>
  <!-- Dark Tower Spire -->
  <polygon points="44,104 51,44 60,34 69,44 76,104" fill="#1e1b4b" stroke="#7c3aed" stroke-width="1.8"/>
  <!-- Unseen Slit Ember -->
  <ellipse cx="60" cy="64" rx="14" ry="7" fill="#ef4444" opacity="0.88"/>
  <rect x="58" y="57" width="4" height="14" rx="2" fill="#111827"/>
  <!-- Silver Starlight of the White Council -->
  <polygon points="60,12 63,24 75,27 63,30 60,42 57,30 45,27 57,24" fill="#e0f2fe"/>
</svg>
`)

/**
 * Circular Character Token (120x120) — Bard the Bowman
 * Lake-town steel-blue crest bearing Girion's Black Arrow and the golden Thrush.
 */
export const BARD_BLACK_ARROW_TOKEN = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgBard" cx="50%" cy="45%" r="58%">
      <stop offset="0%" stop-color="#1e3a5f"/>
      <stop offset="100%" stop-color="#0b1526"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgBard)" stroke="#93c5fd" stroke-width="3.5"/>
  <!-- Yew Longbow Arc -->
  <path d="M36 92 Q24 60 36 28" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
  <line x1="36" y1="28" x2="36" y2="92" stroke="#cbd5e1" stroke-width="1.3"/>
  <!-- The Great Black Arrow -->
  <line x1="26" y1="60" x2="96" y2="60" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/>
  <polygon points="98,60 82,53 85,60 82,67" fill="#94a3b8" stroke="#f8fafc" stroke-width="1"/>
  <polygon points="28,60 18,54 22,60 18,66" fill="#ef4444"/>
  <!-- Golden Thrush of Erebor -->
  <path d="M62 38 Q74 28 84 36 Q76 42 66 44 Z" fill="#fbbf24"/>
</svg>
`)

/**
 * Card Banner Art (360x150) — Great Gate of Erebor (Fortified Front Gate & Hoard Glow)
 * Distinct architectural close-up paired cleanly over the Erebor mountain backdrop.
 */
export const EREBOR_GATE_CARD_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="gateWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#292524"/>
      <stop offset="100%" stop-color="#1c1917"/>
    </linearGradient>
    <radialGradient id="hoardDeep" cx="50%" cy="62%" r="48%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#451a03"/>
    </radialGradient>
  </defs>
  <rect width="360" height="150" fill="url(#gateWall)"/>
  <!-- Carved Dwarven Bastions -->
  <rect x="30" y="14" width="66" height="136" fill="#44403c" stroke="#a8a29e" stroke-width="1.5"/>
  <rect x="264" y="14" width="66" height="136" fill="#44403c" stroke="#a8a29e" stroke-width="1.5"/>
  <!-- Archway of Durin -->
  <path d="M118 142 V66 A62 56 0 0 1 242 66 V142 Z" fill="url(#hoardDeep)" stroke="#eab308" stroke-width="3"/>
  <!-- Inner Rune Crown & Hanging Lanterns -->
  <polygon points="180,20 192,34 180,44 168,34" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.2"/>
  <circle cx="114" cy="48" r="11" fill="#fb923c" opacity="0.28"/>
  <circle cx="114" cy="48" r="4" fill="#fde68a"/>
  <circle cx="246" cy="48" r="11" fill="#fb923c" opacity="0.28"/>
  <circle cx="246" cy="48" r="4" fill="#fde68a"/>
  <!-- Dry-Stone Siege Wall & Running River Channel -->
  <rect x="116" y="106" width="128" height="24" rx="2" fill="#57534e" stroke="#d6d3d1" stroke-width="1.4"/>
  <line x1="116" y1="118" x2="244" y2="118" stroke="#292524" stroke-width="1.2"/>
  <path d="M168 150 Q180 124 202 150 Z" fill="#38bdf8" opacity="0.72"/>
</svg>
`)

/**
 * Group Banner Art (360x150) — Long Lake & Dale Camp (Astral Sapphire Lake Port)
 * Moonlit timber stilt-piers, golden lantern reflections over ripples, and ruined Dale silhouette.
 */
export const LONG_LAKE_DALE_BANNER = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="lakeSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#0369a1"/>
    </linearGradient>
    <linearGradient id="lakeWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#075985"/>
      <stop offset="100%" stop-color="#0c4a6e"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#lakeSky)"/>
  <!-- Moon & Starlight -->
  <circle cx="288" cy="30" r="14" fill="#fef3c7" opacity="0.88"/>
  <circle cx="62" cy="22" r="1.4" fill="#e0f2fe"/>
  <circle cx="156" cy="18" r="1.6" fill="#e0f2fe"/>
  <circle cx="226" cy="28" r="1.2" fill="#e0f2fe"/>
  <!-- Distant Dale Spurs & Ruined Town Gable Silhouettes -->
  <polygon points="0,104 42,66 88,104" fill="#172554" opacity="0.72"/>
  <rect x="96" y="72" width="24" height="32" fill="#0f172a"/>
  <polygon points="94,72 108,54 122,72" fill="#1e293b"/>
  <rect x="134" y="64" width="32" height="40" fill="#0f172a"/>
  <polygon points="131,64 150,44 169,64" fill="#1e293b"/>
  <rect x="182" y="76" width="28" height="28" fill="#0f172a"/>
  <!-- Water Surface & Timber Stilts -->
  <rect y="102" width="360" height="48" fill="url(#lakeWater)"/>
  <line x1="102" y1="102" x2="102" y2="144" stroke="#0c1524" stroke-width="3"/>
  <line x1="146" y1="102" x2="146" y2="146" stroke="#0c1524" stroke-width="3"/>
  <line x1="194" y1="102" x2="194" y2="142" stroke="#0c1524" stroke-width="3"/>
  <!-- Lantern Glow & Shimmer -->
  <circle cx="150" cy="80" r="9" fill="#fbbf24" opacity="0.28"/>
  <circle cx="150" cy="80" r="3" fill="#fef3c7"/>
  <line x1="138" y1="116" x2="162" y2="116" stroke="#fde68a" stroke-width="1.5" opacity="0.55"/>
  <line x1="274" y1="118" x2="302" y2="118" stroke="#fef3c7" stroke-width="1.6" opacity="0.5"/>
  <line x1="280" y1="128" x2="298" y2="128" stroke="#fef3c7" stroke-width="1.2" opacity="0.4"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Elrond
 * Rivendell twilight sapphire medallion with crescent moon, star-ring filigree & Vilya gleam.
 */
export const ELROND_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgElrond" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#1e40af"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgElrond)" stroke="#bae6fd" stroke-width="3.5"/>
  <!-- Silver Star Circlet & Crescent -->
  <path d="M44 36a26 26 0 1 0 34 38 22 22 0 1 1-34-38z" fill="#e2e8f0" opacity="0.92"/>
  <!-- Vilya Ring & Sapphire Star -->
  <circle cx="64" cy="54" r="14" fill="none" stroke="#f8fafc" stroke-width="3"/>
  <polygon points="64,34 67,46 79,49 67,52 64,64 61,52 49,49 61,46" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>
  <circle cx="38" cy="30" r="2" fill="#f8fafc"/>
  <circle cx="84" cy="82" r="2" fill="#f8fafc"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Gollum
 * Dark subterranean lake ripples beneath pale lantern eyes & golden ring glint.
 */
export const GOLLUM_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgGol" cx="50%" cy="44%" r="58%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgGol)" stroke="#64748b" stroke-width="3.5"/>
  <!-- Pale Lantern Eyes -->
  <ellipse cx="43" cy="48" rx="9" ry="7" fill="#fef9c3"/>
  <ellipse cx="43" cy="48" rx="3" ry="5.5" fill="#0f172a"/>
  <ellipse cx="77" cy="48" rx="9" ry="7" fill="#fef9c3"/>
  <ellipse cx="77" cy="48" rx="3" ry="5.5" fill="#0f172a"/>
  <!-- Underground Lake Ripples -->
  <ellipse cx="60" cy="84" rx="34" ry="8" fill="none" stroke="#94a3b8" stroke-width="1.6" opacity="0.65"/>
  <ellipse cx="60" cy="84" rx="20" ry="4.5" fill="none" stroke="#cbd5e1" stroke-width="1.3" opacity="0.8"/>
  <circle cx="60" cy="84" r="5" fill="none" stroke="#fbbf24" stroke-width="2.2" opacity="0.85"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Beorn
 * Oak-honey emblem bearing the towering black bear crest and forest leaves.
 */
export const BEORN_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgBeorn" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#1f2419"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgBeorn)" stroke="#f59e0b" stroke-width="3.5"/>
  <!-- Bear Head Silhouette -->
  <circle cx="38" cy="36" r="10" fill="#292524" stroke="#d97706" stroke-width="2"/>
  <circle cx="82" cy="36" r="10" fill="#292524" stroke="#d97706" stroke-width="2"/>
  <circle cx="60" cy="60" r="28" fill="#1c1917" stroke="#f59e0b" stroke-width="2.2"/>
  <ellipse cx="60" cy="69" rx="13" ry="11" fill="#44403c"/>
  <polygon points="54,64 66,64 60,72" fill="#0c0a09"/>
  <circle cx="49" cy="52" r="2.6" fill="#fde68a"/>
  <circle cx="71" cy="52" r="2.6" fill="#fde68a"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Thranduil (Elvenking)
 * Woodland emerald medallion with autumn-berry & red-leaf crown and silver bow arc.
 */
export const THRANDUIL_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgThran" cx="50%" cy="42%" r="58%">
      <stop offset="0%" stop-color="#065f46"/>
      <stop offset="100%" stop-color="#022c22"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgThran)" stroke="#a7f3d0" stroke-width="3.5"/>
  <!-- Woven Branch Crown -->
  <path d="M26 70 Q42 36 60 44 Q78 36 94 70" fill="none" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
  <polygon points="60,24 66,42 54,42" fill="#f59e0b" stroke="#fef3c7" stroke-width="1"/>
  <polygon points="36,36 46,48 34,54" fill="#dc2626"/>
  <polygon points="84,36 74,48 86,54" fill="#dc2626"/>
  <!-- White Gems of Lasgalen -->
  <polygon points="60,64 68,76 60,88 52,76" fill="#f8fafc" stroke="#99f6e4" stroke-width="1.5"/>
  <circle cx="42" cy="76" r="3" fill="#fecdd3"/>
  <circle cx="78" cy="76" r="3" fill="#fecdd3"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Dáin Ironfoot
 * Iron-slate crest bearing twin dwarven mattocks and Durin's iron helm.
 */
export const DAIN_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgDain" cx="50%" cy="44%" r="58%">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgDain)" stroke="#cbd5e1" stroke-width="3.5"/>
  <!-- Crossed Dwarven Mattocks -->
  <line x1="28" y1="90" x2="90" y2="28" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
  <line x1="92" y1="90" x2="30" y2="28" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
  <!-- Steel War-Helm Crest -->
  <path d="M40 58 A20 22 0 0 1 80 58 V76 H66 V64 H54 V76 H40 Z" fill="#1e293b" stroke="#e2e8f0" stroke-width="2"/>
  <polygon points="60,26 67,38 53,38" fill="#f59e0b"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Bolg of the North
 * Crimson-iron medallion with jagged Gundabad crown and glowing ember eye.
 */
export const BOLG_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgBolg" cx="50%" cy="45%" r="58%">
      <stop offset="0%" stop-color="#7f1d1d"/>
      <stop offset="100%" stop-color="#09090b"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgBolg)" stroke="#ef4444" stroke-width="3.5"/>
  <!-- Jagged Iron Crown / Spikes -->
  <polygon points="24,78 32,34 48,54 60,22 72,54 88,34 96,78" fill="#18181b" stroke="#9ca3af" stroke-width="2"/>
  <!-- Slanted Crimson War-Eye -->
  <ellipse cx="60" cy="70" rx="18" ry="8" fill="#dc2626"/>
  <rect x="58" y="61" width="4" height="18" rx="1.5" fill="#fef08a"/>
</svg>
`)

/**
 * Circular Token Art (120x120) — Bilbo's "Magic" Ring (The One Ring)
 * Gleaming golden band suspended in shadow with warm fiery script glints.
 */
export const ONE_RING_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="bgRing" cx="50%" cy="50%" r="56%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="65%" stop-color="#1c1917"/>
      <stop offset="100%" stop-color="#09090b"/>
    </radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#bgRing)" stroke="#f59e0b" stroke-width="3.5"/>
  <!-- Halo Ember -->
  <circle cx="60" cy="60" r="34" fill="none" stroke="#f97316" stroke-width="12" opacity="0.24"/>
  <!-- Golden Ring -->
  <circle cx="60" cy="60" r="30" fill="none" stroke="#fbbf24" stroke-width="10"/>
  <circle cx="60" cy="60" r="30" fill="none" stroke="#fef3c7" stroke-width="2" opacity="0.85"/>
  <!-- Subtle Script Glint Arcs -->
  <path d="M36 48 Q46 38 60 36" fill="none" stroke="#ef4444" stroke-width="1.6" opacity="0.8"/>
  <path d="M68 82 Q80 76 86 64" fill="none" stroke="#ef4444" stroke-width="1.6" opacity="0.8"/>
</svg>
`)
