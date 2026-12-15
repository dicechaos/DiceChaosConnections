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
 * Group Banner Art (360x110) — Imperial Court & Golden Lion Throne (House Corrino)
 */
export const GOLDEN_LION_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110">
  <defs>
    <linearGradient id="impBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b0764"/>
      <stop offset="45%" stop-color="#7c2d12"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <radialGradient id="impSun" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="65%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="110" fill="url(#impBg)"/>
  <circle cx="180" cy="54" r="52" fill="url(#impSun)" opacity="0.55"/>
  <!-- Imperial Sunburst Rays -->
  <g stroke="#fde68a" stroke-width="1.2" opacity="0.4">
    <line x1="180" y1="6" x2="180" y2="104"/>
    <line x1="110" y1="54" x2="250" y2="54"/>
    <line x1="132" y1="18" x2="228" y2="90"/>
    <line x1="228" y1="18" x2="132" y2="90"/>
  </g>
  <!-- Stylized Golden Crown Crest -->
  <polygon points="150,74 156,42 170,56 180,34 190,56 204,42 210,74" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>
  <rect x="148" y="74" width="64" height="8" rx="3" fill="#fef3c7" stroke="#78350f" stroke-width="1.5"/>
</svg>
`)

/**
 * Group Banner Art (360x110) — Fremen & Deep Desert Horizon
 */
export const FREMEN_DESERT_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110">
  <defs>
    <linearGradient id="frBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#78350f"/>
      <stop offset="55%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
  </defs>
  <rect width="360" height="110" fill="url(#frBg)"/>
  <circle cx="290" cy="30" r="14" fill="#fef3c7" opacity="0.85"/>
  <!-- Stylized Crysknife Horizon & Dunes -->
  <path d="M0 78 Q 95 52 185 74 T 360 66 L 360 110 L 0 110 Z" fill="#92400e" opacity="0.78"/>
  <path d="M0 90 Q 120 72 240 92 T 360 84 L 360 110 L 0 110 Z" fill="#451a03" opacity="0.72"/>
  <path d="M110 50 Q 182 40 250 48 Q 186 58 110 50 Z" fill="#e0f2fe" opacity="0.82"/>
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
