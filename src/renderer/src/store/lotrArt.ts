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

// ============================================================================
// 8 FULL-BLEED TERRITORIAL GROUP BANNERS (360x150)
// ============================================================================

/** 1. The Shire & Bree-land — Emerald hills, round golden Bag End door, Party Tree & mist */
export const SHIRE_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="shSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f291e"/>
      <stop offset="55%" stop-color="#14532d"/>
      <stop offset="100%" stop-color="#a7f3d0"/>
    </linearGradient>
    <linearGradient id="shHill1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#052e16"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#shSky)"/>
  <circle cx="292" cy="36" r="22" fill="#fde68a" opacity="0.72"/>
  <circle cx="292" cy="36" r="14" fill="#fef3c7" opacity="0.9"/>
  <path d="M0 95 Q85 58 175 88 T360 76 L360 150 L0 150Z" fill="#166534" opacity="0.8"/>
  <path d="M0 112 Q95 72 195 104 T360 100 L360 150 L0 150Z" fill="url(#shHill1)"/>
  <!-- Bag End Round Door & Lamp -->
  <ellipse cx="145" cy="112" rx="34" ry="22" fill="#14532d" stroke="#86efac" stroke-width="0.9"/>
  <circle cx="145" cy="114" r="14" fill="#166534" stroke="#f59e0b" stroke-width="1.5"/>
  <circle cx="145" cy="114" r="11" fill="#ca8a04"/>
  <circle cx="145" cy="114" r="2.2" fill="#fef08a"/>
  <circle cx="120" cy="114" r="4.5" fill="#fef08a" stroke="#b45309" stroke-width="1"/>
  <circle cx="170" cy="114" r="4.5" fill="#fef08a" stroke="#b45309" stroke-width="1"/>
  <!-- Party Tree Silhouette -->
  <path d="M242 98 L242 62 M242 74 L224 64 M242 70 L260 60" stroke="#052e16" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="242" cy="56" rx="28" ry="17" fill="#065f46" opacity="0.92"/>
  <ellipse cx="232" cy="52" rx="18" ry="12" fill="#10b981" opacity="0.55"/>
  <!-- Brandywine River Mist -->
  <path d="M0 134 Q120 124 235 138 T360 130 L360 150 L0 150Z" fill="#064e3b" opacity="0.7"/>
  <ellipse cx="75" cy="136" rx="58" ry="6" fill="#d1fae5" opacity="0.22"/>
</svg>
`)

/** 2. Imladris & Lothlórien — Moonlit Elven waterfalls, Mallorn pillars & Star of Earendil */
export const ELVEN_REALMS_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="elvSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b132b"/>
      <stop offset="55%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f766e"/>
    </linearGradient>
    <radialGradient id="elvStar" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#93c5fd" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="150" fill="url(#elvSky)"/>
  <!-- Star of Earendil -->
  <circle cx="180" cy="36" r="24" fill="url(#elvStar)"/>
  <path d="M180 18 L183 33 L198 36 L183 39 L180 54 L177 39 L162 36 L177 33 Z" fill="#f8fafc"/>
  <!-- Waterfall Ravine & Mallorn Arch -->
  <polygon points="0,120 48,48 98,118 0,150" fill="#134e4a" opacity="0.85"/>
  <polygon points="262,118 312,48 360,120 360,150" fill="#134e4a" opacity="0.85"/>
  <rect x="64" y="64" width="12" height="86" fill="#0f766e" opacity="0.6"/>
  <rect x="284" y="66" width="12" height="84" fill="#0f766e" opacity="0.6"/>
  <path d="M64 136 Q85 110 105 138 M265 136 Q285 110 305 138" stroke="#99f6e4" stroke-width="1.5" fill="none" opacity="0.5"/>
  <!-- Elven Arch Bridge & Golden Mallorn Canopies -->
  <path d="M104 128 Q180 86 256 128" stroke="#fde68a" stroke-width="2.5" fill="none"/>
  <ellipse cx="42" cy="54" rx="44" ry="20" fill="#ca8a04" opacity="0.45"/>
  <ellipse cx="318" cy="54" rx="44" ry="20" fill="#ca8a04" opacity="0.45"/>
  <circle cx="110" cy="94" r="3" fill="#fef08a"/>
  <circle cx="250" cy="94" r="3" fill="#fef08a"/>
</svg>
`)

/** 3. Fellowship of the Ring — Fiery Ring arc sweeping across Misty Mountain peaks */
export const FELLOWSHIP_RING_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="felSky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#312e81"/>
      <stop offset="100%" stop-color="#78350f"/>
    </linearGradient>
    <radialGradient id="felGlow" cx="50%" cy="48%" r="48%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.55"/>
      <stop offset="65%" stop-color="#b45309" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="150" fill="url(#felSky)"/>
  <circle cx="180" cy="70" r="68" fill="url(#felGlow)"/>
  <!-- Misty Mountains Range -->
  <polygon points="0,145 55,66 105,112 168,38 228,108 286,52 360,136 360,150 0,150" fill="#1e293b"/>
  <polygon points="168,38 182,58 156,56" fill="#e2e8f0" opacity="0.65"/>
  <polygon points="286,52 300,70 274,68" fill="#e2e8f0" opacity="0.5"/>
  <!-- Glowing Ring Arc & Nine Stars -->
  <circle cx="180" cy="72" r="42" fill="none" stroke="#f59e0b" stroke-width="5.5" opacity="0.92"/>
  <circle cx="180" cy="72" r="42" fill="none" stroke="#fef3c7" stroke-width="1.4" opacity="0.9"/>
  <circle cx="120" cy="24" r="2" fill="#fde68a"/><circle cx="135" cy="20" r="2" fill="#fde68a"/>
  <circle cx="150" cy="18" r="2" fill="#fde68a"/><circle cx="165" cy="16" r="2" fill="#fde68a"/>
  <circle cx="180" cy="15" r="2.2" fill="#fffbeb"/><circle cx="195" cy="16" r="2" fill="#fde68a"/>
  <circle cx="210" cy="18" r="2" fill="#fde68a"/><circle cx="225" cy="20" r="2" fill="#fde68a"/>
  <circle cx="240" cy="24" r="2" fill="#fde68a"/>
</svg>
`)

/** 4. Isengard & Fangorn — Obsidian pinnacle of Orthanc, smelter glow & ancient Ent trees */
export const ISENGARD_FANGORN_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="iseSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="60%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#iseSky)"/>
  <!-- Ring of Isengard & Forge Fires -->
  <ellipse cx="180" cy="126" rx="115" ry="18" fill="#111827" stroke="#64748b" stroke-width="1.2"/>
  <ellipse cx="132" cy="122" rx="16" ry="5" fill="#ea580c" opacity="0.75"/>
  <ellipse cx="228" cy="122" rx="16" ry="5" fill="#f97316" opacity="0.75"/>
  <!-- Obsidian Pinnacles of Orthanc -->
  <polygon points="164,126 171,24 176,12 180,28 184,12 189,24 196,126" fill="#030712" stroke="#94a3b8" stroke-width="0.9"/>
  <circle cx="180" cy="54" r="3" fill="#e2e8f0" opacity="0.85"/>
  <!-- Fangorn Ancient Ent Silhouettes on Flanks -->
  <path d="M22 145 L26 70 L14 48 M26 82 L44 58" stroke="#14532d" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="28" cy="56" r="24" fill="#064e3b" opacity="0.85"/>
  <path d="M334 145 L330 72 L346 50 M330 84 L312 62" stroke="#14532d" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="328" cy="58" rx="24" r="22" fill="#064e3b" opacity="0.85"/>
</svg>
`)

/** 5. Rohan (Riddermark) — Sunlit Meduseld Golden Hall & White Horse emblem */
export const ROHAN_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="rohSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="55%" stop-color="#ca8a04"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#rohSky)"/>
  <circle cx="72" cy="40" r="20" fill="#fffbeb" opacity="0.8"/>
  <path d="M0 105 Q110 72 180 78 T360 102 L360 150 L0 150Z" fill="#15803d"/>
  <!-- Meduseld Golden Roof Hall -->
  <polygon points="136,84 180,52 224,84" fill="#eab308" stroke="#713f12" stroke-width="1.5"/>
  <rect x="144" y="84" width="72" height="22" fill="#78350f"/>
  <rect x="174" y="90" width="12" height="16" fill="#fef08a" opacity="0.8"/>
  <!-- Sun Shield Crest -->
  <circle cx="290" cy="96" r="18" fill="#065f46" stroke="#fde047" stroke-width="2"/>
  <path d="M282 104 Q288 86 298 92 Q294 98 298 104 Z" fill="#f8fafc"/>
  <path d="M0 128 Q180 112 360 130 L360 150 L0 150Z" fill="#064e3b" opacity="0.78"/>
</svg>
`)

/** 6. Gondor (Minas Tirith) — Seven-tiered White Citadel against dark Mindolluin & White Tree */
export const GONDOR_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="gonSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="65%" stop-color="#334155"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#gonSky)"/>
  <!-- Mount Mindolluin Silhouette -->
  <polygon points="0,150 92,36 165,86 218,150" fill="#1e293b"/>
  <!-- Seven Tiers of Minas Tirith -->
  <rect x="118" y="126" width="124" height="18" rx="3" fill="#e2e8f0" stroke="#475569"/>
  <rect x="128" y="110" width="104" height="16" rx="2" fill="#f1f5f9" stroke="#64748b"/>
  <rect x="138" y="95" width="84" height="15" rx="2" fill="#f8fafc" stroke="#64748b"/>
  <rect x="148" y="81" width="64" height="14" rx="2" fill="#ffffff" stroke="#94a3b8"/>
  <polygon points="172,81 178,42 182,42 188,81" fill="#ffffff" stroke="#64748b"/>
  <!-- Prow & Beacon Fire -->
  <polygon points="176,81 180,144 184,81" fill="#cbd5e1"/>
  <circle cx="84" cy="48" r="5" fill="#fb923c" opacity="0.9"/>
  <circle cx="84" cy="48" r="2.5" fill="#fef08a"/>
  <!-- White Tree & Crown Emblem -->
  <circle cx="294" cy="70" r="22" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/>
  <path d="M294 84 L294 64 M294 72 L286 64 M294 72 L302 64 M294 66 L289 58 M294 66 L299 58" stroke="#f8fafc" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="294" cy="54" r="1.5" fill="#fef08a"/>
</svg>
`)

/** 7. Mordor & Mount Doom — Orodruin lava plume & Barad-dur Lidless Eye */
export const MORDOR_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="morSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#090505"/>
      <stop offset="52%" stop-color="#450a0a"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </linearGradient>
    <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="45%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="150" fill="url(#morSky)"/>
  <!-- Mount Doom Volcano -->
  <polygon points="48,150 112,56 146,56 210,150" fill="#1c1917"/>
  <polygon points="118,56 140,56 135,76 124,72" fill="#f97316"/>
  <path d="M126 54 Q130 22 165 18" stroke="#fb923c" stroke-width="4" fill="none" opacity="0.5"/>
  <!-- Barad-dur Tower & Lidless Eye -->
  <polygon points="246,150 260,34 274,150" fill="#09090b" stroke="#450a0a"/>
  <path d="M250 32 L255 18 L260 28 L265 18 L270 32" stroke="#18181b" stroke-width="3" fill="none"/>
  <circle cx="260" cy="24" r="18" fill="url(#eyeGlow)"/>
  <ellipse cx="260" cy="24" rx="10" ry="5" fill="#fbbf24"/>
  <ellipse cx="260" cy="24" rx="2" ry="5" fill="#09090b"/>
  <!-- Ephel Duath Jagged Ridges -->
  <polygon points="0,150 28,108 65,134 195,128 242,106 312,130 360,104 360,150" fill="#090505"/>
</svg>
`)

/** 8. Unseen Shadow & Palantír Network — Arcane violet-crimson seeing stones & wraiths */
export const UNSEEN_SHADOW_BANNER_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <radialGradient id="palOrb" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f43f5e"/>
      <stop offset="42%" stop-color="#581c87"/>
      <stop offset="100%" stop-color="#090514"/>
    </radialGradient>
  </defs>
  <rect width="360" height="150" fill="#090514"/>
  <circle cx="180" cy="75" r="56" fill="url(#palOrb)" stroke="#a855f7" stroke-width="1.2"/>
  <circle cx="180" cy="75" r="24" fill="none" stroke="#f43f5e" stroke-dasharray="4 3" stroke-width="1.2"/>
  <line x1="56" y1="75" x2="304" y2="75" stroke="#c084fc" stroke-width="0.9" opacity="0.45"/>
  <circle cx="56" cy="75" r="14" fill="#1e1b4b" stroke="#818cf8" stroke-width="1"/>
  <circle cx="304" cy="75" r="14" fill="#450a0a" stroke="#f43f5e" stroke-width="1"/>
  <ellipse cx="180" cy="75" rx="14" ry="7" fill="#fb923c" opacity="0.85"/>
  <ellipse cx="180" cy="75" rx="2.5" ry="7" fill="#000"/>
</svg>
`)

// ============================================================================
// 6 ICONIC CARD BANNERS (360x150) FOR portraitMode: 'card'
// ============================================================================

/** 9. The One Ring — Inscribed golden band over midnight velvet */
export const ONE_RING_CARD_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <radialGradient id="ringBg" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#451a03"/>
      <stop offset="65%" stop-color="#1c0d04"/>
      <stop offset="100%" stop-color="#050505"/>
    </radialGradient>
    <linearGradient id="goldBand" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="48%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#fde047"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#ringBg)"/>
  <circle cx="180" cy="75" r="48" fill="none" stroke="url(#goldBand)" stroke-width="14"/>
  <circle cx="180" cy="75" r="48" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="10 6 4 6" opacity="0.9"/>
  <circle cx="180" cy="75" r="56" fill="none" stroke="#fbbf24" stroke-width="0.8" opacity="0.45"/>
</svg>
`)

/** 10. Minas Tirith — Citadel Card Art */
export const MINAS_TIRITH_CARD_ART = GONDOR_BANNER_ART

/** 11. Mount Doom & Cracks of Doom — Magma fissure glowing deep inside Orodruin */
export const MOUNT_DOOM_CARD_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <rect width="360" height="150" fill="#180805"/>
  <polygon points="0,150 90,26 155,150" fill="#29120c"/>
  <polygon points="205,150 270,26 360,150" fill="#29120c"/>
  <path d="M135 150 L160 88 L200 88 L225 150 Z" fill="#f97316"/>
  <path d="M150 150 L168 96 L192 96 L210 150 Z" fill="#fef08a"/>
  <circle cx="180" cy="52" r="9" fill="#fde047" opacity="0.9"/>
</svg>
`)

/** 12. Bridge of Khazad-dum — Balrog wing & flame versus white light */
export const KHAZAD_DUM_CARD_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <rect width="360" height="150" fill="#09080c"/>
  <path d="M90 120 L270 120" stroke="#64748b" stroke-width="8"/>
  <path d="M210 42 Q265 18 296 76 Q256 76 232 98" fill="#7f1d1d" stroke="#f97316" stroke-width="1.5"/>
  <circle cx="145" cy="96" r="22" fill="#e0f2fe" opacity="0.3"/>
  <circle cx="145" cy="96" r="9" fill="#ffffff"/>
</svg>
`)

/** 13. Cirith Ungol / Shelob's Lair — Web-choked pass lit by Galadriel's Phial */
export const SHELOB_LAIR_CARD_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <rect width="360" height="150" fill="#07070c"/>
  <line x1="0" y1="0" x2="360" y2="150" stroke="#475569" stroke-width="0.9" opacity="0.65"/>
  <line x1="360" y1="0" x2="0" y2="150" stroke="#475569" stroke-width="0.9" opacity="0.65"/>
  <line x1="180" y1="0" x2="180" y2="150" stroke="#475569" stroke-width="0.8" opacity="0.6"/>
  <circle cx="180" cy="75" r="32" fill="none" stroke="#64748b" stroke-width="0.8" opacity="0.6"/>
  <circle cx="180" cy="75" r="56" fill="none" stroke="#64748b" stroke-width="0.8" opacity="0.45"/>
  <circle cx="116" cy="96" r="16" fill="#38bdf8" opacity="0.35"/>
  <circle cx="116" cy="96" r="5" fill="#f8fafc"/>
</svg>
`)

/** 14. Fields of the Pelennor — Dawn spears, golden sunlight & fallen storm */
export const PELENNOR_CARD_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">
  <defs>
    <linearGradient id="pelSky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="48%" stop-color="#78350f"/>
      <stop offset="100%" stop-color="#18181b"/>
    </linearGradient>
  </defs>
  <rect width="360" height="150" fill="url(#pelSky)"/>
  <circle cx="68" cy="54" r="24" fill="#fef08a" opacity="0.88"/>
  <path d="M0 112 Q160 88 360 120 L360 150 L0 150Z" fill="#27272a"/>
  <line x1="48" y1="120" x2="62" y2="68" stroke="#fde047" stroke-width="2"/>
  <line x1="68" y1="118" x2="84" y2="64" stroke="#fde047" stroke-width="2"/>
  <line x1="88" y1="120" x2="104" y2="70" stroke="#fde047" stroke-width="2"/>
</svg>
`)

// ============================================================================
// 10 CIRCULAR CHARACTER PORTRAIT TOKENS (96x96) FOR portraitMode: 'token'
// ============================================================================

export const FRODO_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#064e3b" stroke="#fbbf24" stroke-width="3"/>
  <path d="M18 82 Q48 56 78 82" fill="#334155"/>
  <circle cx="48" cy="38" r="14" fill="#fed7aa"/>
  <path d="M33 36 Q48 20 63 36 Q56 26 48 28 Q40 26 33 36Z" fill="#451a03"/>
  <circle cx="48" cy="70" r="6" fill="none" stroke="#fde047" stroke-width="2.5"/>
  <circle cx="68" cy="64" r="5" fill="#7dd3fc"/>
</svg>
`)

export const SAM_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#14532d" stroke="#86efac" stroke-width="3"/>
  <path d="M18 82 Q48 58 78 82" fill="#92400e"/>
  <circle cx="48" cy="38" r="14" fill="#fed7aa"/>
  <path d="M34 36 Q48 22 62 36" fill="#9a3412"/>
  <ellipse cx="64" cy="68" rx="9" ry="5" fill="none" stroke="#d1d5db" stroke-width="2.5"/>
</svg>
`)

export const GANDALF_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#1e293b" stroke="#e2e8f0" stroke-width="3"/>
  <polygon points="34,36 48,10 62,36" fill="#475569"/>
  <ellipse cx="48" cy="36" rx="20" ry="4" fill="#64748b"/>
  <polygon points="38,44 48,76 58,44" fill="#f8fafc"/>
  <line x1="70" y1="22" x2="70" y2="82" stroke="#cbd5e1" stroke-width="3"/>
  <circle cx="70" cy="22" r="5.5" fill="#7dd3fc"/>
</svg>
`)

export const ARAGORN_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#0f172a" stroke="#10b981" stroke-width="3"/>
  <path d="M20 82 Q48 52 76 82" fill="#064e3b"/>
  <circle cx="48" cy="38" r="14" fill="#fdba74"/>
  <path d="M33 38 Q36 22 48 22 Q60 22 63 38" fill="#1e293b"/>
  <polygon points="38,24 44,14 48,21 52,14 58,24" fill="#e2e8f0"/>
  <circle cx="48" cy="64" r="4.5" fill="#34d399"/>
</svg>
`)

export const LEGOLAS_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#065f46" stroke="#fde047" stroke-width="3"/>
  <path d="M30 56 Q34 20 48 20 Q62 20 66 56" fill="#fef08a"/>
  <circle cx="48" cy="38" r="12" fill="#ffedd5"/>
  <path d="M68 22 Q78 48 68 74" fill="none" stroke="#f59e0b" stroke-width="3"/>
</svg>
`)

export const GIMLI_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#451a03" stroke="#d97706" stroke-width="3"/>
  <path d="M34 38 L48 20 L62 38 Z" fill="#94a3b8" stroke="#f59e0b" stroke-width="2"/>
  <polygon points="36,44 48,74 60,44" fill="#ea580c"/>
  <line x1="26" y1="74" x2="70" y2="28" stroke="#cbd5e1" stroke-width="3"/>
</svg>
`)

export const GOLLUM_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#09090b" stroke="#64748b" stroke-width="3"/>
  <ellipse cx="48" cy="46" rx="16" ry="20" fill="#27272a"/>
  <circle cx="41" cy="42" r="4.8" fill="#bae6fd"/>
  <circle cx="55" cy="42" r="4.8" fill="#bae6fd"/>
  <circle cx="41" cy="42" r="1.8" fill="#0f172a"/>
  <circle cx="55" cy="42" r="1.8" fill="#0f172a"/>
</svg>
`)

export const SARUMAN_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#1f2937" stroke="#f8fafc" stroke-width="3"/>
  <polygon points="34,42 48,80 62,42" fill="#e2e8f0"/>
  <circle cx="48" cy="34" r="13" fill="#f1f5f9"/>
  <circle cx="68" cy="64" r="9" fill="#581c87" stroke="#c084fc" stroke-width="1.5"/>
  <line x1="26" y1="22" x2="26" y2="82" stroke="#18181b" stroke-width="3"/>
</svg>
`)

export const SAURON_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#180505" stroke="#ef4444" stroke-width="3"/>
  <ellipse cx="48" cy="48" rx="26" ry="13" fill="#f97316"/>
  <ellipse cx="48" cy="48" rx="18" ry="8" fill="#fef08a"/>
  <ellipse cx="48" cy="48" rx="3.5" ry="12" fill="#090505"/>
</svg>
`)

export const WITCH_KING_TOKEN_ART = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="46" fill="#09090b" stroke="#818cf8" stroke-width="3"/>
  <path d="M26 78 L36 32 L60 32 L70 78 Z" fill="#18181b"/>
  <polygon points="36,34 40,14 44,28 48,12 52,28 56,14 60,34" fill="#94a3b8"/>
  <circle cx="43" cy="40" r="2" fill="#ef4444"/>
  <circle cx="53" cy="40" r="2" fill="#ef4444"/>
</svg>
`)
