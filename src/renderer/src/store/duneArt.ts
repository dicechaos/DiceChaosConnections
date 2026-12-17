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
 * Card Banner Art (360x150) — Arrakeen & The Shield Wall
 * Twin moons over the towering Shield Wall escarpment, Residency citadel spires, and golden dunes.
 */
export const ARRAKEEN_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="arrSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1b1325"/>
      <stop offset="48%" stop-color="#6b3410"/>
      <stop offset="86%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <linearGradient id="arrWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#452513"/>
      <stop offset="100%" stop-color="#1f120b"/>
    </linearGradient>
    <linearGradient id="arrSand" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#arrSky)"/>
  <!-- Twin Moons of Arrakis (First Moon + Second Moon with Muad'Dib shadow) -->
  <circle cx="76" cy="34" r="18" fill="#fef3c7" opacity="0.92"/>
  <path d="M71 27c4-2 8 1 9 6-3 1-5 4-4 7-4-1-8-4-7-9 0-2 1-3 2-4z" fill="#b45309" opacity="0.35"/>
  <circle cx="118" cy="24" r="8" fill="#fde68a" opacity="0.78"/>
  <!-- High Stars -->
  <circle cx="268" cy="18" r="1.2" fill="#fffbeb" opacity="0.8"/>
  <circle cx="312" cy="28" r="1.4" fill="#fffbeb" opacity="0.7"/>
  <circle cx="230" cy="30" r="1" fill="#fffbeb" opacity="0.65"/>
  <!-- Towering Shield Wall Escarpment -->
  <polygon points="0,118 38,68 92,74 136,52 174,82 198,84 226,48 278,56 322,42 360,62 360,122 0,122" fill="url(#arrWall)"/>
  <!-- Glowing Atomic Breach Gap Glow -->
  <polygon points="168,84 186,62 204,84" fill="#fbbf24" opacity="0.65"/>
  <polygon points="175,86 186,70 197,86" fill="#fef08a" opacity="0.9"/>
  <!-- Arrakeen Residency Citadel Silhouette -->
  <polygon points="222,106 236,68 258,68 272,106" fill="#29170d" stroke="#f59e0b" stroke-width="1" opacity="0.95"/>
  <rect x="242" y="54" width="10" height="16" fill="#29170d" stroke="#fbbf24" stroke-width="0.9"/>
  <rect x="244" y="79" width="6" height="12" rx="1" fill="#fbbf24" opacity="0.85"/>
  <!-- Sweeping Foreground Erg Dunes -->
  <path d="M0 116 Q 90 96 182 114 T 360 108 L 360 150 L 0 150 Z" fill="url(#arrSand)"/>
  <path d="M0 132 Q 112 116 218 134 T 360 126 L 360 150 L 0 150 Z" fill="#451a03" opacity="0.65"/>
</svg>
`)

/**
 * Card Banner Art (360x150) — Shai-Hulud (Great Sandworm of Arrakis)
 * Colossal ringed Maker rising from golden dunes amidst shimmering spice-violet dust.
 */
export const SHAI_HULUD_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="shSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="52%" stop-color="#7c2d12"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
    <radialGradient id="shMouth" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#090504"/>
      <stop offset="55%" stop-color="#451a03"/>
      <stop offset="82%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </radialGradient>
    <linearGradient id="shBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="50%" stop-color="#451a03"/>
      <stop offset="100%" stop-color="#1c0d06"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#shSky)"/>
  <!-- Spice Dust Haze -->
  <ellipse cx="184" cy="96" rx="135" ry="38" fill="#fbbf24" opacity="0.18"/>
  <ellipse cx="220" cy="68" rx="72" ry="26" fill="#6366f1" opacity="0.22"/>
  <!-- Rising Ringed Sandworm Body -->
  <path d="M55 142 C 74 88, 128 38, 186 44 C 242 50, 266 96, 294 142 Z" fill="url(#shBody)" stroke="#d97706" stroke-width="1.5"/>
  <path d="M90 132 C 110 92, 146 66, 186 68" fill="none" stroke="#b45309" stroke-width="2" opacity="0.55"/>
  <path d="M114 136 C 132 102, 160 84, 192 86" fill="none" stroke="#b45309" stroke-width="2" opacity="0.55"/>
  <!-- Great Ringed Maw & Crystalline Teeth -->
  <circle cx="182" cy="74" r="34" fill="url(#shMouth)" stroke="#fde68a" stroke-width="2"/>
  <circle cx="182" cy="74" r="24" fill="none" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 4"/>
  <circle cx="182" cy="74" r="14" fill="#090504" stroke="#f59e0b" stroke-width="1.2"/>
  <!-- Foreground Blowing Dunes -->
  <path d="M0 118 Q 88 102 180 122 T 360 112 L 360 150 L 0 150 Z" fill="#b45309"/>
  <path d="M0 132 Q 130 120 250 136 T 360 128 L 360 150 L 0 150 Z" fill="#451a03"/>
</svg>
`)

/**
 * Group Banner Art (360x220) — Imperial Keep of Arrakeen & Golden Lion Throne
 * Full-bleed twilight desert vista with colossal Shield Wall cliffs, monumental Arrakeen ziggurat citadel,
 * twin Arrakis moons, and subtle sunburst rays rising behind cards.
 */
export const GOLDEN_LION_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
  <defs>
    <linearGradient id="impBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="38%" stop-color="#7c2d12"/>
      <stop offset="76%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
    <radialGradient id="impSun" cx="50%" cy="46%" r="52%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/>
      <stop offset="60%" stop-color="#f59e0b" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="220" fill="url(#impBg)"/>
  <circle cx="180" cy="100" r="96" fill="url(#impSun)"/>
  <!-- Imperial Sunburst Rays -->
  <g stroke="#fde68a" stroke-width="1.2" opacity="0.28">
    <line x1="180" y1="10" x2="180" y2="200"/>
    <line x1="50" y1="100" x2="310" y2="100"/>
    <line x1="86" y1="26" x2="274" y2="174"/>
    <line x1="274" y1="26" x2="86" y2="174"/>
  </g>
  <!-- Twin Moons -->
  <circle cx="64" cy="40" r="16" fill="#fef3c7" opacity="0.78"/>
  <circle cx="102" cy="28" r="6" fill="#fde68a" opacity="0.65"/>
  <!-- Shield Wall Flanking Ridges -->
  <polygon points="0,192 48,108 104,136 146,160 0,200" fill="#451a03" opacity="0.55"/>
  <polygon points="360,192 308,104 252,138 214,162 360,200" fill="#451a03" opacity="0.55"/>
  <!-- Monumental Arrakeen Ziggurat Citadel & Lit Portal -->
  <polygon points="74,196 138,76 222,76 286,196" fill="#291205" stroke="#fbbf24" stroke-width="1.4" opacity="0.72"/>
  <polygon points="154,76 180,44 206,76" fill="#451a03" stroke="#fde68a" stroke-width="1.2" opacity="0.78"/>
  <path d="M168 196 V162 A12 12 0 0 1 192 162 V196 Z" fill="#fef08a" opacity="0.78"/>
  <!-- Sweeping Dunes Base -->
  <path d="M0 182 Q 95 162 180 182 T 360 174 L 360 220 L 0 220 Z" fill="#92400e" opacity="0.68"/>
  <path d="M0 202 Q 120 188 240 204 T 360 196 L 360 220 L 0 220 Z" fill="#451a03" opacity="0.52"/>
</svg>
`)

/**
 * Circular Medallion Group Art (240x240) — Fremen Sietches & The Deep Desert
 * Concentric desert wind-rings, glowing spice eye, endless golden dunes, and Shai-Hulud crest.
 */
export const FREMEN_DESERT_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <radialGradient id="frBg" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="48%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#451a03"/>
    </radialGradient>
  </defs>
  <rect width="240" height="240" fill="url(#frBg)"/>
  <!-- Concentric Sandworm & Sietch Water Rings -->
  <circle cx="120" cy="120" r="96" fill="none" stroke="#fef3c7" stroke-width="1.8" opacity="0.45"/>
  <circle cx="120" cy="120" r="74" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4" opacity="0.42"/>
  <circle cx="120" cy="120" r="46" fill="#78350f" opacity="0.35"/>
  <!-- Twin Desert Moons -->
  <circle cx="168" cy="52" r="14" fill="#fef3c7" opacity="0.82"/>
  <circle cx="142" cy="40" r="6" fill="#fde68a" opacity="0.7"/>
  <!-- Distant Sietch Rock Massif -->
  <polygon points="18,162 66,94 114,132 162,88 222,162" fill="#451a03" opacity="0.48"/>
  <!-- Rolling Golden Erg Dunes -->
  <path d="M0 150 Q 65 130 124 148 T 240 142 L 240 240 L 0 240 Z" fill="#92400e" opacity="0.62"/>
  <path d="M0 178 Q 95 160 180 180 T 240 172 L 240 240 L 0 240 Z" fill="#451a03" opacity="0.58"/>
  <!-- Subtle Centered Crysknife Emblem -->
  <path d="M84 118 Q 120 110 156 118 Q 120 126 84 118 Z" fill="#e0f2fe" opacity="0.55"/>
</svg>
`)

/**
 * Full-Bleed Group Banner Art (360x220) — House Atreides: Castle Caladan & Emerald Sea Cliffs
 */
export const CALADAN_ATREIDES_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
  <defs>
    <linearGradient id="calSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#042f2e"/>
      <stop offset="52%" stop-color="#065f46"/>
      <stop offset="100%" stop-color="#a7f3d0"/>
    </linearGradient>
    <linearGradient id="calSea" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="55%" stop-color="#0f766e"/>
      <stop offset="100%" stop-color="#042f2e"/>
    </linearGradient>
  </defs>
  <rect width="360" height="220" fill="url(#calSky)"/>
  <!-- Moonlit Sky & Watermark Red Atreides Hawk -->
  <circle cx="82" cy="48" r="16" fill="#ecfdf5" opacity="0.72"/>
  <path d="M180 56 L196 76 L222 68 L204 94 L214 114 L180 100 L146 114 L156 94 L138 68 L164 76 Z" fill="#dc2626" opacity="0.28"/>
  <!-- Basalt Coastal Promontory & Castle Caladan Spires -->
  <polygon points="0,176 42,108 112,118 144,176" fill="#064e3b" opacity="0.72"/>
  <rect x="64" y="80" width="22" height="40" fill="#022c22" stroke="#34d399" stroke-width="1"/>
  <polygon points="62,80 75,62 88,80" fill="#022c22"/>
  <rect x="72" y="92" width="5" height="9" fill="#fef08a" opacity="0.8"/>
  <!-- Misty Ocean Waves Foreground -->
  <path d="M0 166 Q 90 152 182 168 T 360 160 L 360 220 L 0 220 Z" fill="url(#calSea)" opacity="0.76"/>
  <path d="M0 190 Q 112 178 228 192 T 360 184 L 360 220 L 0 220 Z" fill="#022c22" opacity="0.62"/>
</svg>
`)

/**
 * Group Badge Art (120x120) — House Atreides Emerald & Red Hawk Crest
 */
export const ATREIDES_HAWK_BADGE_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="atrBg" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#065f46"/>
      <stop offset="100%" stop-color="#022c22"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" rx="20" fill="url(#atrBg)"/>
  <path d="M60 14 L98 30 V64 C98 86 78 102 60 108 C42 102 22 86 22 64 V30 Z" fill="#064e3b" stroke="#fbbf24" stroke-width="3"/>
  <!-- Stylized Red Atreides Hawk Wings -->
  <path d="M60 32 L72 48 L90 42 L76 62 L84 78 L60 68 L36 78 L44 62 L30 42 L48 48 Z" fill="#dc2626" stroke="#fef3c7" stroke-width="1.8"/>
  <polygon points="60,26 65,38 55,38" fill="#fbbf24"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Paul Atreides (Muad'Dib)
 */
export const PAUL_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="paulBg" cx="50%" cy="40%" r="62%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#paulBg)"/>
  <!-- Prescient Golden Halo -->
  <circle cx="60" cy="54" r="40" fill="none" stroke="#f59e0b" stroke-width="2" opacity="0.6"/>
  <!-- Stillsuit Hood Silhouette -->
  <path d="M22 120 C24 88 38 72 60 72 C82 72 96 88 98 120 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
  <path d="M34 62 C34 34 46 20 60 20 C74 20 86 34 86 62 C86 76 74 86 60 86 C46 86 34 76 34 62 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
  <!-- Glowing Blue-Within-Blue Eyes of Ibad -->
  <ellipse cx="50" cy="54" rx="5.5" ry="3.2" fill="#38bdf8"/>
  <circle cx="50" cy="54" r="2" fill="#e0f2fe"/>
  <ellipse cx="70" cy="54" rx="5.5" ry="3.2" fill="#38bdf8"/>
  <circle cx="70" cy="54" r="2" fill="#e0f2fe"/>
  <!-- Stillsuit Nosepiece & Collar -->
  <path d="M44 68 Q 60 76 76 68 L 74 80 Q 60 86 46 80 Z" fill="#334155"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Lady Jessica (Bene Gesserit / Reverend Mother)
 */
export const JESSICA_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="jesBg" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#4c1d95"/>
      <stop offset="100%" stop-color="#0f0720"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#jesBg)"/>
  <circle cx="60" cy="54" r="42" fill="none" stroke="#c084fc" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.65"/>
  <!-- Bene Gesserit Hooded Veil -->
  <path d="M24 120 L34 44 C38 24 50 18 60 18 C70 18 82 24 86 44 L96 120 Z" fill="#1e1b4b" stroke="#a855f7" stroke-width="2"/>
  <ellipse cx="60" cy="56" rx="18" ry="22" fill="#2e1065"/>
  <!-- Eyes of Ibad -->
  <ellipse cx="52" cy="54" rx="4.5" ry="2.6" fill="#60a5fa"/>
  <ellipse cx="68" cy="54" rx="4.5" ry="2.6" fill="#60a5fa"/>
  <!-- Silver Bene Gesserit Diadem -->
  <path d="M44 38 L60 30 L76 38" fill="none" stroke="#e9d5ff" stroke-width="2"/>
  <circle cx="60" cy="30" r="3" fill="#f5d0fe"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Baron Vladimir Harkonnen
 */
export const BARON_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="barBg" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#7f1d1d"/>
      <stop offset="65%" stop-color="#1f0a0a"/>
      <stop offset="100%" stop-color="#090303"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#barBg)"/>
  <!-- Harkonnen Angular Crimson Frame -->
  <polygon points="60,12 106,36 106,84 60,108 14,84 14,36" fill="none" stroke="#ef4444" stroke-width="2.5" opacity="0.75"/>
  <!-- Looming Suspensor Cloak Silhouette -->
  <path d="M18 120 C20 74 36 62 60 62 C84 62 100 74 102 120 Z" fill="#18181b" stroke="#b91c1c" stroke-width="2"/>
  <circle cx="60" cy="48" r="19" fill="#27272a" stroke="#dc2626" stroke-width="2"/>
  <!-- Cold Calculating Eyes -->
  <path d="M47 45 L56 48 L47 50 Z" fill="#fca5a5"/>
  <path d="M73 45 L64 48 L73 50 Z" fill="#fca5a5"/>
  <!-- Suspensor Belt Glow -->
  <ellipse cx="60" cy="94" rx="28" ry="5" fill="#dc2626" opacity="0.55"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Padishah Emperor Shaddam IV
 */
export const EMPEROR_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="empBg" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#92400e"/>
      <stop offset="65%" stop-color="#291205"/>
      <stop offset="100%" stop-color="#110702"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#empBg)"/>
  <circle cx="60" cy="60" r="46" fill="none" stroke="#fbbf24" stroke-width="2.5" opacity="0.8"/>
  <!-- Imperial Crown & Collar -->
  <polygon points="32,68 38,34 50,50 60,26 70,50 82,34 88,68" fill="#fbbf24" stroke="#fef3c7" stroke-width="1.8"/>
  <rect x="30" y="68" width="60" height="10" rx="4" fill="#b45309" stroke="#fde68a" stroke-width="1.5"/>
  <circle cx="60" cy="73" r="3.5" fill="#dc2626"/>
  <circle cx="44" cy="73" r="2.5" fill="#fef08a"/>
  <circle cx="76" cy="73" r="2.5" fill="#fef08a"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Stilgar (Naib of Sietch Tabr)
 */
export const STILGAR_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="stiBg" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#b45309"/>
      <stop offset="100%" stop-color="#291507"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#stiBg)"/>
  <!-- Fremen Desert Turban & Stillsuit -->
  <path d="M24 120 C26 86 40 74 60 74 C80 74 94 86 96 120 Z" fill="#44403c" stroke="#f59e0b" stroke-width="1.8"/>
  <circle cx="60" cy="52" r="24" fill="#292524" stroke="#d97706" stroke-width="2"/>
  <path d="M36 44 Q 60 28 84 44 L 82 34 Q 60 20 38 34 Z" fill="#d6d3d1" opacity="0.88"/>
  <!-- Deep Blue Fremen Eyes -->
  <ellipse cx="51" cy="52" rx="4.8" ry="2.8" fill="#38bdf8"/>
  <ellipse cx="69" cy="52" rx="4.8" ry="2.8" fill="#38bdf8"/>
  <!-- Crossed Maker Hook Motif -->
  <path d="M44 96 L76 84 M76 96 L44 84" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Princess Irulan Corrino (Imperial Historian & Secret Conspirator)
 * Golden Corrino veil-diadem, chronicle quill, and emerald-gold imperial starburst.
 */
export const IRULAN_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="irBg" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#854d0e"/>
      <stop offset="65%" stop-color="#2e1808"/>
      <stop offset="100%" stop-color="#140904"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#irBg)"/>
  <circle cx="60" cy="56" r="44" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="6 3" opacity="0.7"/>
  <!-- Sovereign Veiled Shoulders & Collar -->
  <path d="M22 120 C24 84 40 72 60 72 C80 72 96 84 98 120 Z" fill="#1c1917" stroke="#eab308" stroke-width="2"/>
  <path d="M35 60 C35 32 46 20 60 20 C74 20 85 32 85 60 C85 74 74 82 60 82 C46 82 35 74 35 60 Z" fill="#292524" stroke="#fde047" stroke-width="1.8"/>
  <!-- Corrino Lattice Diadem -->
  <polygon points="43,40 50,24 60,34 70,24 77,40" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.2"/>
  <circle cx="60" cy="24" r="3" fill="#fef08a"/>
  <!-- Searching Emerald-Gold Eyes -->
  <ellipse cx="51" cy="54" rx="4.5" ry="2.5" fill="#d9f99d"/>
  <ellipse cx="69" cy="54" rx="4.5" ry="2.5" fill="#d9f99d"/>
  <!-- Chronicle Quill Emblem -->
  <path d="M74 104 L92 78 M86 84 L96 88" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M38 96 L58 88 L62 92 L42 100 Z" fill="#fbbf24" opacity="0.85"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Chani (Sayyadina, Mother of Twins & Desert Resistance)
 */
export const CHANI_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="chBg" cx="50%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#9a3412"/>
      <stop offset="65%" stop-color="#291208"/>
      <stop offset="100%" stop-color="#0f0704"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#chBg)"/>
  <!-- Twin Moons Reflection -->
  <circle cx="94" cy="24" r="10" fill="#fef3c7" opacity="0.72"/>
  <circle cx="76" cy="18" r="4.5" fill="#fde68a" opacity="0.65"/>
  <!-- Stillsuit Mantle & Hood -->
  <path d="M22 120 C24 85 40 72 60 72 C80 72 96 85 98 120 Z" fill="#431407" stroke="#f97316" stroke-width="1.8"/>
  <path d="M34 64 C34 32 45 20 60 20 C75 20 86 32 86 64 C86 78 75 88 60 88 C45 88 34 78 34 64 Z" fill="#1c1917" stroke="#fb923c" stroke-width="2"/>
  <!-- Eyes of Ibad -->
  <ellipse cx="50" cy="54" rx="5.2" ry="3" fill="#38bdf8"/>
  <circle cx="50" cy="54" r="1.8" fill="#e0f2fe"/>
  <ellipse cx="70" cy="54" rx="5.2" ry="3" fill="#38bdf8"/>
  <circle cx="70" cy="54" r="1.8" fill="#e0f2fe"/>
  <!-- Curved Crysknife Hilted at Scarf -->
  <path d="M40 94 Q 60 86 80 94" fill="none" stroke="#fed7aa" stroke-width="2.2" stroke-linecap="round"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Hayt (Duncan Idaho Tleilaxu Ghola)
 * Dark Atreides curls, gleaming silver metallic eyes, subtle emerald-cyan collar.
 */
export const HAYT_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="hyBg" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#0f766e"/>
      <stop offset="62%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#hyBg)"/>
  <circle cx="60" cy="60" r="45" fill="none" stroke="#5eead4" stroke-width="1.5" stroke-dasharray="3 4" opacity="0.6"/>
  <!-- Mentat / Ghola Tunic -->
  <path d="M24 120 C26 84 42 74 60 74 C78 74 94 84 96 120 Z" fill="#1e293b" stroke="#2dd4bf" stroke-width="1.8"/>
  <circle cx="60" cy="52" r="24" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
  <!-- Sculpted Dark Curls -->
  <path d="M36 48 Q 45 24 60 26 Q 76 24 84 48 Q 72 34 60 36 Q 48 34 36 48 Z" fill="#334155"/>
  <!-- Tleilaxu Silver-Metal Eyes -->
  <ellipse cx="50" cy="54" rx="5.5" ry="3.2" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1"/>
  <circle cx="50" cy="54" r="1.4" fill="#ffffff"/>
  <ellipse cx="70" cy="54" rx="5.5" ry="3.2" fill="#e2e8f0" stroke="#38bdf8" stroke-width="1"/>
  <circle cx="70" cy="54" r="1.4" fill="#ffffff"/>
  <!-- Crossed Sword & Mentat Diamond -->
  <polygon points="60,82 68,92 60,102 52,92" fill="#0d9488" stroke="#ccfbf1" stroke-width="1.5"/>
</svg>
`)

/**
 * Token Portrait (120x120) — St. Alia of the Knife (Imperial Regent & Pre-Born)
 */
export const ALIA_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="alBg" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#6d28d9"/>
      <stop offset="60%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#090314"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#alBg)"/>
  <!-- Saint's Twin-Blade Halo -->
  <circle cx="60" cy="54" r="38" fill="none" stroke="#f59e0b" stroke-width="2" opacity="0.82"/>
  <polygon points="60,10 64,24 56,24" fill="#fef08a"/>
  <!-- Temple Hood & Crimson-Gold Sash -->
  <path d="M22 120 L34 46 C38 26 48 18 60 18 C72 18 82 26 86 46 L98 120 Z" fill="#1e1b4b" stroke="#c084fc" stroke-width="2"/>
  <ellipse cx="60" cy="56" rx="18" ry="22" fill="#0f172a"/>
  <ellipse cx="52" cy="55" rx="4.5" ry="2.6" fill="#38bdf8"/>
  <ellipse cx="68" cy="55" rx="4.5" ry="2.6" fill="#38bdf8"/>
  <!-- Ancestral Shadow Spark & Crysknife -->
  <path d="M60 76 L60 108" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/>
  <path d="M51 94 L69 94" stroke="#f59e0b" stroke-width="2.5"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Scytale (Tleilaxu Face Dancer)
 * Dual porcelain-obsidian shifting mask surrounded by violet bio-helix rings.
 */
export const SCYTALE_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="scBg" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="#86198f"/>
      <stop offset="60%" stop-color="#2e1065"/>
      <stop offset="100%" stop-color="#090312"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#scBg)"/>
  <circle cx="60" cy="58" r="42" fill="none" stroke="#e879f9" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.65"/>
  <path d="M24 120 C26 86 42 74 60 74 C78 74 94 86 96 120 Z" fill="#18181b" stroke="#c026d3" stroke-width="1.8"/>
  <!-- Split Porcelain & Shadow Face Mask -->
  <path d="M60 22 C42 22 34 38 34 56 C34 74 46 86 60 88 Z" fill="#f3e8ff" stroke="#a855f7" stroke-width="1.5"/>
  <path d="M60 22 C78 22 86 38 86 56 C86 74 74 86 60 88 Z" fill="#1e1b4b" stroke="#e879f9" stroke-width="1.5"/>
  <ellipse cx="50" cy="53" rx="4" ry="2.4" fill="#3b0764"/>
  <ellipse cx="70" cy="53" rx="4" ry="2.4" fill="#f0abfc"/>
</svg>
`)

/**
 * Token Portrait (120x120) — Edric (Spacing Guild Navigator in Melange Gas Tank)
 */
export const EDRIC_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <radialGradient id="edGas" cx="50%" cy="48%" r="55%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="52%" stop-color="#92400e"/>
      <stop offset="100%" stop-color="#0c192c"/>
    </radialGradient>
  </defs>
  <rect width="120" height="120" fill="#09111e"/>
  <!-- Plasteel Tank Capsule -->
  <rect x="20" y="16" width="80" height="88" rx="22" fill="url(#edGas)" stroke="#38bdf8" stroke-width="2.5"/>
  <!-- Swimmer Navigator Silhouette -->
  <ellipse cx="60" cy="54" rx="18" ry="24" fill="#1e1b4b" opacity="0.72"/>
  <ellipse cx="53" cy="50" rx="4" ry="2.5" fill="#fbbf24"/>
  <ellipse cx="67" cy="50" rx="4" ry="2.5" fill="#fbbf24"/>
  <!-- Spice Plumes -->
  <circle cx="38" cy="76" r="8" fill="#fbbf24" opacity="0.28"/>
  <circle cx="82" cy="36" r="10" fill="#fbbf24" opacity="0.25"/>
  <line x1="20" y1="90" x2="100" y2="90" stroke="#7dd3fc" stroke-width="1.5" opacity="0.7"/>
</svg>
`)

/**
 * Card Banner Art (360x150) — The Stone Burner (J-Ray Nuclear Flash in Arrakeen)
 */
export const STONE_BURNER_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <radialGradient id="sbBurst" cx="50%" cy="62%" r="56%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="28%" stop-color="#fef08a"/>
      <stop offset="60%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#1c0a04"/>
    </radialGradient>
  </defs>
  <rect width="360" height="150" fill="url(#sbBurst)"/>
  <!-- Radiating J-Ray Shockwaves -->
  <circle cx="180" cy="92" r="56" fill="none" stroke="#fef9c3" stroke-width="2" opacity="0.75"/>
  <circle cx="180" cy="92" r="86" fill="none" stroke="#fb923c" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.65"/>
  <g stroke="#fef08a" stroke-width="1.6" opacity="0.65">
    <line x1="180" y1="10" x2="180" y2="62"/>
    <line x1="115" y1="28" x2="152" y2="68"/>
    <line x1="245" y1="28" x2="208" y2="68"/>
    <line x1="72" y1="74" x2="128" y2="86"/>
    <line x1="288" y1="74" x2="232" y2="86"/>
  </g>
  <!-- Shattered Clay Roofline Silhouette -->
  <polygon points="0,150 0,112 68,100 112,118 148,104 180,124 214,102 262,116 314,96 360,112 360,150" fill="#180a05"/>
</svg>
`)

/**
 * Card Banner Art (360x150) — The Blind Walk into the Erg
 */
export const BLIND_WALK_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="bwSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="52%" stop-color="#451a03"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#bwSky)"/>
  <!-- Twin Moons Over Deep Desert -->
  <circle cx="96" cy="36" r="18" fill="#fef3c7" opacity="0.88"/>
  <circle cx="136" cy="24" r="7" fill="#fde68a" opacity="0.72"/>
  <!-- Endless Twilight Dunes -->
  <path d="M0 98 Q 92 78 184 96 T 360 88 L 360 150 L 0 150 Z" fill="#92400e"/>
  <path d="M0 118 Q 112 104 220 122 T 360 114 L 360 150 L 0 150 Z" fill="#451a03"/>
  <!-- Lone Cloaked Pilgrim & Trailing Footsteps -->
  <path d="M236 106 L242 74 L250 106 Z" fill="#090504"/>
  <circle cx="243" cy="70" r="4" fill="#090504"/>
  <g fill="#291205" opacity="0.7">
    <circle cx="188" cy="116" r="2"/>
    <circle cx="202" cy="112" r="2"/>
    <circle cx="216" cy="109" r="2"/>
    <circle cx="229" cy="107" r="2"/>
  </g>
</svg>
`)

/**
 * Full-Bleed Group Banner Art (360x220) — Wallach IX Four-Power Conspiracy
 */
export const WALLACH_CABAL_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
  <defs>
    <radialGradient id="wcBg" cx="50%" cy="48%" r="65%">
      <stop offset="0%" stop-color="#581c87"/>
      <stop offset="55%" stop-color="#2e1065"/>
      <stop offset="100%" stop-color="#450a0a"/>
    </radialGradient>
  </defs>
  <rect width="360" height="220" fill="url(#wcBg)"/>
  <!-- Eclipsed Four-Power Orbit -->
  <circle cx="180" cy="110" r="76" fill="none" stroke="#e879f9" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.45"/>
  <circle cx="180" cy="110" r="46" fill="#090312" stroke="#f0abfc" stroke-width="2" opacity="0.72"/>
  <circle cx="196" cy="102" r="32" fill="#3b0764" opacity="0.85"/>
  <!-- 4 Cabal Beacons -->
  <circle cx="104" cy="110" r="10" fill="#a855f7" opacity="0.72"/>
  <circle cx="256" cy="110" r="10" fill="#38bdf8" opacity="0.72"/>
  <polygon points="180,24 190,36 180,48 170,36" fill="#dc2626" opacity="0.75"/>
  <polygon points="180,172 190,184 180,196 170,184" fill="#f59e0b" opacity="0.75"/>
</svg>
`)

/**
 * Full-Bleed Group Banner Art (360x220) — Fallen House Harkonnen & Giedi Prime Black Sun
 */
export const GIEDI_PRIME_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
  <defs>
    <linearGradient id="gpBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#09090b"/>
      <stop offset="56%" stop-color="#27272a"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
  </defs>
  <rect width="360" height="220" fill="url(#gpBg)"/>
  <!-- Black Sun with Crimson Corona -->
  <circle cx="180" cy="86" r="52" fill="#000000" stroke="#dc2626" stroke-width="2.5" opacity="0.82"/>
  <circle cx="180" cy="86" r="68" fill="none" stroke="#ef4444" stroke-width="1" stroke-dasharray="5 5" opacity="0.35"/>
  <!-- Brutalist Basalt Industrial Spires & Embers -->
  <polygon points="0,220 34,116 74,220" fill="#18181b" opacity="0.78"/>
  <polygon points="62,220 104,96 146,220" fill="#09090b" stroke="#991b1b" stroke-width="1" opacity="0.8"/>
  <polygon points="214,220 256,96 298,220" fill="#09090b" stroke="#991b1b" stroke-width="1" opacity="0.8"/>
  <polygon points="286,220 326,118 360,220" fill="#18181b" opacity="0.78"/>
  <rect y="196" width="360" height="24" fill="#450a0a" opacity="0.55"/>
</svg>
`)

/**
 * Full-Bleed Group Banner Art (360x220) — Bene Tleilax & Spacing Guild
 */
export const TLEILAX_GUILD_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
  <defs>
    <radialGradient id="tgBg" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="56%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
  </defs>
  <rect width="360" height="220" fill="url(#tgBg)"/>
  <!-- Heighliner Fold-Space Rings & Bio-Helix -->
  <ellipse cx="180" cy="110" rx="135" ry="44" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.52"/>
  <ellipse cx="180" cy="110" rx="84" ry="68" fill="none" stroke="#a855f7" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.58"/>
  <ellipse cx="180" cy="110" rx="44" ry="88" fill="none" stroke="#2dd4bf" stroke-width="1.4" opacity="0.38"/>
  <!-- Glowing Amber Melange Core -->
  <circle cx="180" cy="110" r="24" fill="#f59e0b" opacity="0.72"/>
  <circle cx="180" cy="110" r="11" fill="#fef3c7" opacity="0.88"/>
</svg>
`)

/**
 * Full-Bleed Group Banner Art (360x220) — Bene Gesserit Sisterhood (Wallach IX Vault)
 */
export const SISTERHOOD_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
  <defs>
    <linearGradient id="bgSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f0720"/>
      <stop offset="55%" stop-color="#3b0764"/>
      <stop offset="100%" stop-color="#581c87"/>
    </linearGradient>
  </defs>
  <rect width="360" height="220" fill="url(#bgSky)"/>
  <!-- Sacred Breeding Lineage Diamonds -->
  <polygon points="180,26 284,110 180,194 76,110" fill="none" stroke="#c084fc" stroke-width="1.8" opacity="0.5"/>
  <polygon points="180,52 248,110 180,168 112,110" fill="none" stroke="#e9d5ff" stroke-width="1.2" stroke-dasharray="5 3" opacity="0.45"/>
  <rect x="156" y="86" width="48" height="48" rx="6" fill="#090314" stroke="#f5d0fe" stroke-width="1.6" opacity="0.75"/>
  <line x1="180" y1="18" x2="180" y2="82" stroke="#fef08a" stroke-width="2" opacity="0.78"/>
  <circle cx="180" cy="110" r="10" fill="#38bdf8" opacity="0.72"/>
</svg>
`)
