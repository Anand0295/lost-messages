// Hand-crafted watercolor & cobalt folk-art marine sprites inspired by
// vintage botanical ocean murals and cyanotype/indigo block prints.

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 1. Grumpy side-eye spiky pufferfish (cream belly, mauve-crimson dorsal wash, thorny spines)
const PUFFERFISH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 140" width="180" height="140">
  <defs>
    <radialGradient id="pufBack" cx="46%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#c9858d" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#a55764" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#6b3746" stop-opacity="0.92"/>
    </radialGradient>
    <radialGradient id="pufBelly" cx="45%" cy="62%" r="58%">
      <stop offset="0%" stop-color="#fbf3e2"/>
      <stop offset="68%" stop-color="#ecd5b8"/>
      <stop offset="100%" stop-color="#d5b394"/>
    </radialGradient>
  </defs>
  <g stroke="#2c221e" stroke-linecap="round" stroke-linejoin="round">
    <!-- Dorsal spines -->
    <path d="M56 34 L50 22 L64 29 L66 16 L76 26 L82 13 L89 25 L98 14 L103 26 L113 18 L115 30 L127 25 L124 37" fill="#6b3746" stroke-width="1.3"/>
    <!-- Tail fin -->
    <path d="M134 65 Q158 46 166 54 Q156 67 167 78 Q154 88 134 75 Z" fill="rgba(165, 87, 100, 0.78)" stroke-width="1.4"/>
    <path d="M140 68 L158 58 M141 70 L160 67 M140 72 L158 76" stroke-width="0.9" opacity="0.55"/>
    <!-- Round puffed body -->
    <path d="M32 72 C28 45, 58 24, 92 26 C122 28, 142 52, 138 74 C134 102, 104 114, 72 112 C42 110, 32 90, 32 72 Z" fill="url(#pufBack)" stroke-width="1.6"/>
    <!-- Cream watercolor belly -->
    <path d="M33 73 C42 68, 72 72, 95 79 C116 85, 131 80, 136 75 C131 102, 102 113, 71 111 C43 109, 34 90, 33 73 Z" fill="url(#pufBelly)" stroke="none"/>
    <path d="M33 73 C42 68, 72 72, 95 79 C116 85, 131 80, 136 75" fill="none" stroke="#8b5d4f" stroke-width="0.9" opacity="0.4"/>
    <!-- Watercolor stipple dots & belly spikes -->
    <circle cx="72" cy="40" r="2.2" fill="#592836" stroke="none" opacity="0.45"/>
    <circle cx="96" cy="36" r="2.8" fill="#592836" stroke="none" opacity="0.4"/>
    <circle cx="112" cy="45" r="2" fill="#592836" stroke="none" opacity="0.4"/>
    <circle cx="84" cy="49" r="1.8" fill="#fdf6ec" stroke="none" opacity="0.55"/>
    <circle cx="104" cy="54" r="2.2" fill="#fdf6ec" stroke="none" opacity="0.5"/>
    <path d="M52 108 L48 117 L59 111 M72 112 L71 121 L79 112 M94 110 L96 119 L102 109" fill="#d5b394" stroke-width="1.1"/>
    <!-- Pectoral fin -->
    <path d="M84 68 C100 62, 112 68, 108 77 C100 81, 88 79, 82 73 Z" fill="rgba(220, 184, 178, 0.72)" stroke-width="1.2"/>
    <!-- Puckered grumpy lips -->
    <path d="M29 70 C24 67, 23 73, 28 74 C24 76, 26 80, 32 77" fill="#d8a298" stroke-width="1.3"/>
    <!-- Side-eye glare -->
    <circle cx="52" cy="60" r="7.5" fill="#fdfaf2" stroke-width="1.3"/>
    <circle cx="49" cy="60.5" r="3.4" fill="#2c221e" stroke="none"/>
    <circle cx="47.8" cy="59.2" r="1.1" fill="#ffffff" stroke="none"/>
    <!-- Unimpressed flat eyelid -->
    <path d="M44 56 L61 58" stroke-width="1.8"/>
  </g>
</svg>`;

// 2. Folk-Art Cobalt-Indigo Watercolor Crab with parchment floral cutouts (Image 2)
const CRAB_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 150" width="180" height="150">
  <defs>
    <radialGradient id="indigoWash" cx="45%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#3c7fb6" stop-opacity="0.9"/>
      <stop offset="65%" stop-color="#1f588d" stop-opacity="0.93"/>
      <stop offset="100%" stop-color="#173d65" stop-opacity="0.96"/>
    </radialGradient>
  </defs>
  <g stroke="#1b3b5b" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round">
    <!-- Left & Right Claws -->
    <path d="M48 64 C28 52, 22 30, 35 16 C40 28, 43 32, 47 22 C54 32, 52 50, 56 62 Z" fill="url(#indigoWash)"/>
    <path d="M132 64 C152 52, 158 30, 145 16 C140 28, 137 32, 133 22 C126 32, 128 50, 124 62 Z" fill="url(#indigoWash)"/>
    <!-- Legs (3 pairs) -->
    <path d="M46 92 C28 96, 20 112, 24 126 C31 118, 37 108, 52 102 Z" fill="url(#indigoWash)"/>
    <path d="M52 104 C36 112, 32 126, 38 136 C44 126, 51 118, 62 112 Z" fill="url(#indigoWash)"/>
    <path d="M62 112 C50 122, 50 134, 57 141 C61 131, 66 122, 72 116 Z" fill="url(#indigoWash)"/>

    <path d="M134 92 C152 96, 160 112, 156 126 C149 118, 143 108, 128 102 Z" fill="url(#indigoWash)"/>
    <path d="M128 104 C144 112, 148 126, 142 136 C136 126, 129 118, 118 112 Z" fill="url(#indigoWash)"/>
    <path d="M118 112 C130 122, 130 134, 123 141 C119 131, 114 122, 108 116 Z" fill="url(#indigoWash)"/>

    <!-- Scalloped carapace shell -->
    <path d="M44 86 C42 62, 66 48, 90 50 C114 48, 138 62, 136 86 C134 112, 110 122, 90 122 C70 122, 46 112, 44 86 Z" fill="url(#indigoWash)"/>
    <!-- Eye stalks -->
    <path d="M78 51 L75 39 M102 51 L105 39" stroke="#1b3b5b" stroke-width="2.2"/>
    <circle cx="75" cy="38" r="3" fill="#173d65"/>
    <circle cx="105" cy="38" r="3" fill="#173d65"/>
  </g>
  <!-- Crisp parchment #f3efe0 folk-art floral cutouts -->
  <g fill="#f3efe0" stroke="none">
    <!-- Center flower on shell -->
    <ellipse cx="90" cy="76" rx="3" ry="8"/>
    <ellipse cx="90" cy="94" rx="3" ry="8"/>
    <ellipse cx="81" cy="85" rx="8" ry="3"/>
    <ellipse cx="99" cy="85" rx="8" ry="3"/>
    <ellipse cx="83" cy="78" rx="6" ry="2.6" transform="rotate(42 83 78)"/>
    <ellipse cx="97" cy="92" rx="6" ry="2.6" transform="rotate(42 97 92)"/>
    <ellipse cx="97" cy="78" rx="6" ry="2.6" transform="rotate(-42 97 78)"/>
    <ellipse cx="83" cy="92" rx="6" ry="2.6" transform="rotate(-42 83 92)"/>
    <!-- Side leaves & scallops -->
    <path d="M56 76 Q64 70 70 78 Q62 82 56 76 Z"/>
    <path d="M124 76 Q116 70 110 78 Q118 82 124 76 Z"/>
    <path d="M62 102 Q70 96 76 105 Q67 109 62 102 Z"/>
    <path d="M118 102 Q110 96 104 105 Q113 109 118 102 Z"/>
    <!-- Claw cutouts -->
    <path d="M37 38 Q44 35 45 45 Q38 46 37 38 Z"/>
    <path d="M143 38 Q136 35 135 45 Q142 46 143 38 Z"/>
    <!-- Tiny dots -->
    <circle cx="72" cy="61" r="2.2"/>
    <circle cx="90" cy="58" r="2.4"/>
    <circle cx="108" cy="61" r="2.2"/>
    <circle cx="90" cy="112" r="2.5"/>
  </g>
</svg>`;

// 3. Ornate Folk-Art Indigo Seahorse with curled tail & floral cutouts (Image 2)
const SEAHORSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 190" width="120" height="190">
  <defs>
    <linearGradient id="seahorseIndigo" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#3c84bd" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#225f96" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="#17406b" stop-opacity="0.95"/>
    </linearGradient>
  </defs>
  <g stroke="#1b3b5b" stroke-width="0.9" stroke-linejoin="round" stroke-linecap="round">
    <!-- Crown spikes along crest & back -->
    <path d="M46 28 L42 15 L52 24 L56 12 L61 23 L71 13 L70 25 L82 22 L76 32" fill="url(#seahorseIndigo)"/>
    <path d="M42 56 L30 52 L40 65 L27 67 L38 77 L28 84 L38 92" fill="url(#seahorseIndigo)"/>
    <!-- Back fan fin -->
    <path d="M39 74 C22 72, 18 98, 37 104 Z" fill="rgba(56, 125, 184, 0.82)"/>
    <!-- Main S-curve seahorse body & curled spiral tail -->
    <path d="M46 28 C64 20, 84 30, 86 47 C96 52, 102 58, 98 63 C92 66, 82 60, 74 61 C66 67, 86 76, 86 98 C86 120, 62 126, 52 142 C44 156, 54 170, 66 168 C76 166, 78 154, 70 151 C64 149, 60 155, 64 158 C57 161, 52 154, 57 146 C66 135, 84 142, 82 162 C79 178, 56 184, 42 172 C28 158, 35 135, 44 120 C51 108, 39 94, 38 76 C37 58, 41 44, 46 28 Z" fill="url(#seahorseIndigo)"/>
  </g>
  <!-- Parchment #f3efe0 cutouts -->
  <g fill="#f3efe0" stroke="none">
    <!-- Eye flower -->
    <circle cx="68" cy="41" r="4.8"/>
    <circle cx="69" cy="41" r="2.1" fill="#17406b"/>
    <!-- Segmented belly ribs & tiny flowers -->
    <path d="M52 72 Q65 69 75 76 Q64 80 52 72 Z"/>
    <path d="M51 87 Q66 84 78 92 Q64 96 51 87 Z"/>
    <path d="M52 103 Q67 100 76 109 Q62 112 52 103 Z"/>
    <path d="M49 119 Q61 116 67 124 Q55 126 49 119 Z"/>
    <circle cx="44" cy="136" r="2.6"/>
    <circle cx="42" cy="150" r="2.4"/>
    <circle cx="48" cy="166" r="2.4"/>
    <circle cx="64" cy="175" r="2.1"/>
  </g>
</svg>`;

// 4. Translucent Drifting Jellyfish (Image 1)
const JELLYFISH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 165" width="130" height="165">
  <defs>
    <radialGradient id="jellyDome" cx="45%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#c3d3e2" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#6985a3" stop-opacity="0.78"/>
      <stop offset="100%" stop-color="#2c496b" stop-opacity="0.86"/>
    </radialGradient>
  </defs>
  <!-- Flowing watercolor tentacles -->
  <g fill="none" stroke-linecap="round">
    <path d="M40 72 C32 95, 46 116, 36 142" stroke="rgba(44, 73, 107, 0.52)" stroke-width="2.4"/>
    <path d="M53 74 C60 100, 46 124, 56 154" stroke="rgba(105, 133, 163, 0.56)" stroke-width="2.1"/>
    <path d="M66 75 C58 102, 74 126, 65 156" stroke="rgba(44, 73, 107, 0.55)" stroke-width="2.3"/>
    <path d="M78 74 C88 96, 74 122, 83 148" stroke="rgba(105, 133, 163, 0.52)" stroke-width="2"/>
    <path d="M90 71 C98 92, 88 114, 96 136" stroke="rgba(44, 73, 107, 0.45)" stroke-width="1.8"/>
    <!-- Delicate frilly inner arms -->
    <path d="M58 73 Q53 96 61 114 Q67 98 63 75" stroke="rgba(44, 34, 30, 0.28)" stroke-width="1.2"/>
    <path d="M70 73 Q77 95 70 118" stroke="rgba(44, 34, 30, 0.28)" stroke-width="1.2"/>
  </g>
  <!-- Translucent bell dome -->
  <path d="M26 66 C26 30, 50 18, 65 18 C80 18, 104 30, 104 66 C94 74, 80 71, 72 74 C64 71, 54 75, 44 72 C36 75, 29 71, 26 66 Z" fill="url(#jellyDome)" stroke="#2c221e" stroke-width="1.2" stroke-opacity="0.72"/>
  <!-- Soft stipple spots on bell -->
  <g fill="#f8f4e8" opacity="0.65">
    <circle cx="54" cy="34" r="2.2"/>
    <circle cx="67" cy="29" r="2.8"/>
    <circle cx="78" cy="37" r="2"/>
    <circle cx="48" cy="46" r="1.6"/>
    <circle cx="62" cy="44" r="1.8"/>
  </g>
</svg>`;

// 5. Cheeky Octopus with soulful eyes (Image 1)
const OCTOPUS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 130" width="140" height="130">
  <defs>
    <radialGradient id="octoWash" cx="48%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#cc8d97" stop-opacity="0.88"/>
      <stop offset="65%" stop-color="#9e6d88" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#765c7e" stop-opacity="0.9"/>
    </radialGradient>
  </defs>
  <g stroke="#2c221e" stroke-width="1.2" stroke-opacity="0.75" stroke-linejoin="round" stroke-linecap="round">
    <!-- Curling tentacles -->
    <path d="M52 72 C36 86, 20 88, 18 102 C17 110, 29 112, 34 103 C38 94, 48 92, 58 82" fill="url(#octoWash)"/>
    <path d="M62 76 C52 94, 42 108, 49 116 C55 122, 64 114, 63 103 C63 94, 68 88, 70 80" fill="url(#octoWash)"/>
    <path d="M74 78 C76 96, 72 114, 80 119 C87 122, 92 111, 86 102 C82 94, 82 86, 82 78" fill="url(#octoWash)"/>
    <path d="M84 74 C98 88, 114 96, 122 88 C127 83, 121 75, 113 78 C104 81, 95 76, 88 68" fill="url(#octoWash)"/>
    <!-- Dome mantle -->
    <path d="M46 60 C44 34, 58 18, 74 18 C90 18, 102 36, 98 62 C93 74, 82 78, 71 77 C60 77, 48 72, 46 60 Z" fill="url(#octoWash)"/>
  </g>
  <!-- Cute eyes & dry little mouth -->
  <circle cx="62" cy="56" r="2.6" fill="#2c221e"/>
  <circle cx="81" cy="56" r="2.6" fill="#2c221e"/>
  <circle cx="61.3" cy="55.1" r="0.9" fill="#ffffff"/>
  <circle cx="80.3" cy="55.1" r="0.9" fill="#ffffff"/>
  <path d="M68 64 Q72 66 75 64" fill="none" stroke="#2c221e" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;

// 6. Indigo Folk-Art Nautilus & Conch & Scallop & Sand Dollar + Starfish (Image 1 & 2)
const CONCH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 100" width="110" height="100">
  <g fill="#2b6da6" fill-opacity="0.88" stroke="#1b3b5b" stroke-width="0.9">
    <path d="M86 14 L70 24 L60 32 C42 38, 22 54, 24 76 C26 88, 42 84, 56 80 L65 86 L69 78 L80 82 L81 73 L92 67 C94 56, 82 48, 72 48 C76 38, 86 24, 86 14 Z"/>
  </g>
  <g fill="none" stroke="#f3efe0" stroke-width="2.2" stroke-linecap="round">
    <path d="M32 76 C35 55, 50 45, 68 48"/>
    <path d="M42 78 C46 58, 58 51, 74 54"/>
    <path d="M54 78 C58 63, 66 57, 79 60"/>
    <circle cx="68" cy="32" r="2.4" fill="#f3efe0" stroke="none"/>
  </g>
</svg>`;

const SCALLOP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="100" height="90">
  <path d="M50 74 L33 82 L39 68 C22 62, 16 44, 24 30 C32 18, 44 14, 50 14 C56 14, 68 18, 76 30 C84 44, 78 62, 61 68 L67 82 Z" fill="#2b6da6" fill-opacity="0.86" stroke="#1b3b5b" stroke-width="0.9"/>
  <g stroke="#f3efe0" stroke-width="1.8" stroke-linecap="round" fill="none">
    <path d="M50 68 L50 18"/>
    <path d="M48 68 L36 22"/>
    <path d="M52 68 L64 22"/>
    <path d="M46 68 L26 36"/>
    <path d="M54 68 L74 36"/>
  </g>
</svg>`;

const SAND_DOLLAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90" width="90" height="90">
  <circle cx="45" cy="45" r="35" fill="#2b6da6" fill-opacity="0.85" stroke="#1b3b5b" stroke-width="1"/>
  <g fill="#f3efe0">
    <ellipse cx="45" cy="25" rx="4.2" ry="12"/>
    <ellipse cx="64" cy="39" rx="4.2" ry="12" transform="rotate(72 64 39)"/>
    <ellipse cx="57" cy="61" rx="4.2" ry="12" transform="rotate(144 57 61)"/>
    <ellipse cx="33" cy="61" rx="4.2" ry="12" transform="rotate(-144 33 61)"/>
    <ellipse cx="26" cy="39" rx="4.2" ry="12" transform="rotate(-72 26 39)"/>
    <circle cx="45" cy="45" r="4"/>
  </g>
</svg>`;

const STARFISH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <path d="M50 10 L60 36 L88 38 L66 56 L74 84 L50 68 L26 84 L34 56 L12 38 L40 36 Z" fill="#2b6da6" fill-opacity="0.88" stroke="#1b3b5b" stroke-width="1" stroke-linejoin="round"/>
  <g fill="#f3efe0">
    <circle cx="50" cy="50" r="3.4"/>
    <circle cx="50" cy="30" r="2.2"/>
    <circle cx="69" cy="44" r="2.2"/>
    <circle cx="62" cy="66" r="2.2"/>
    <circle cx="38" cy="66" r="2.2"/>
    <circle cx="31" cy="44" r="2.2"/>
  </g>
</svg>`;

const CORAL_STAR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
  <path d="M40 9 L48 29 L70 31 L53 45 L59 67 L40 55 L21 67 L27 45 L10 31 L32 29 Z" fill="#c7687b" fill-opacity="0.82" stroke="#2c221e" stroke-width="1.1" stroke-linejoin="round"/>
  <g fill="#f8efe2" opacity="0.85">
    <circle cx="40" cy="41" r="2.2"/>
    <circle cx="40" cy="24" r="1.5"/>
    <circle cx="54" cy="36" r="1.5"/>
    <circle cx="49" cy="54" r="1.5"/>
    <circle cx="31" cy="54" r="1.5"/>
    <circle cx="26" cy="36" r="1.5"/>
  </g>
</svg>`;

// 7. Big Majestic Speckled Indigo Watercolor Whale (inspired by top of nursery mural)
const BIG_WHALE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190" width="360" height="190">
  <defs>
    <linearGradient id="whaleBackGrad" x1="15%" y1="10%" x2="85%" y2="85%">
      <stop offset="0%" stop-color="#4e82b0" stop-opacity="0.92"/>
      <stop offset="48%" stop-color="#2a5785" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#19375a" stop-opacity="0.96"/>
    </linearGradient>
    <linearGradient id="whaleBellyGrad" x1="0%" y1="20%" x2="100%" y2="80%">
      <stop offset="0%" stop-color="#faf3e4"/>
      <stop offset="60%" stop-color="#e9dcc7"/>
      <stop offset="100%" stop-color="#d2c3ae"/>
    </linearGradient>
  </defs>
  <g stroke="#1b3b5b" stroke-linecap="round" stroke-linejoin="round">
    <!-- Far background pectoral flipper -->
    <path d="M138 118 C122 145, 108 158, 94 153 C103 139, 114 126, 122 114 Z" fill="#1d4268" stroke-width="1.2" opacity="0.88"/>
    <!-- Sweeping tail flukes -->
    <path d="M276 92 C304 82, 326 60, 344 46 C334 68, 322 86, 304 96 C322 104, 336 122, 346 138 C322 128, 298 112, 274 104 Z" fill="url(#whaleBackGrad)" stroke-width="1.4"/>
    <!-- Main arched whale silhouette -->
    <path d="M24 98 C22 64, 72 34, 146 36 C214 38, 260 64, 286 92 C288 102, 278 108, 266 106 C234 103, 198 122, 148 128 C92 134, 38 126, 24 98 Z" fill="url(#whaleBackGrad)" stroke-width="1.6"/>
    <!-- Ribbed cream-parchment baleen belly -->
    <path d="M26 100 C46 95, 92 94, 144 98 C186 102, 224 98, 258 96 C234 114, 192 125, 145 127 C90 130, 38 122, 26 100 Z" fill="url(#whaleBellyGrad)" stroke="none"/>
    <!-- Baleen throat pleats -->
    <g stroke="#8e8274" stroke-width="1.05" opacity="0.55" fill="none">
      <path d="M40 107 C76 112, 116 113, 152 109"/>
      <path d="M48 113 C82 118, 120 119, 156 115"/>
      <path d="M60 119 C92 123, 128 124, 160 120"/>
    </g>
    <!-- Soft watercolor belly seam -->
    <path d="M26 100 C46 95, 92 94, 144 98 C186 102, 224 98, 258 96" fill="none" stroke="#1b3b5b" stroke-width="1.1" opacity="0.45"/>
    <!-- Tiny dorsal ridge bump -->
    <path d="M222 57 C227 50, 232 49, 236 53 C234 57, 233 61, 235 64" fill="#234c77" stroke-width="1.2"/>
    <!-- Prominent sweeping foreground pectoral fin with scalloped speckles -->
    <path d="M132 104 C150 114, 184 140, 212 168 C194 168, 164 150, 142 130 C130 120, 126 110, 132 104 Z" fill="url(#whaleBackGrad)" stroke-width="1.5"/>
    <!-- Watercolor stipples & barnacle speckles -->
    <g fill="#f6efe2" stroke="none" opacity="0.72">
      <circle cx="96" cy="54" r="2.8"/>
      <circle cx="114" cy="48" r="2.1"/>
      <circle cx="132" cy="58" r="3.2"/>
      <circle cx="148" cy="47" r="2.4"/>
      <circle cx="164" cy="60" r="2.9"/>
      <circle cx="182" cy="52" r="2.1"/>
      <circle cx="196" cy="66" r="2.6"/>
      <circle cx="212" cy="70" r="1.9"/>
      <circle cx="152" cy="74" r="2.3"/>
      <circle cx="122" cy="68" r="1.8"/>
      <circle cx="168" cy="128" r="2.4"/>
      <circle cx="182" cy="142" r="2.1"/>
      <circle cx="194" cy="153" r="1.9"/>
      <circle cx="318" cy="70" r="2.4"/>
      <circle cx="328" cy="58" r="1.8"/>
    </g>
    <!-- Gentle expressive eye & warm smile -->
    <path d="M40 94 Q54 96 72 93" fill="none" stroke="#1b3b5b" stroke-width="1.2" opacity="0.65"/>
    <circle cx="76" cy="86" r="4.2" fill="#f9f5eb" stroke-width="1.1"/>
    <circle cx="75.2" cy="86" r="2.3" fill="#182b42" stroke="none"/>
    <circle cx="74.4" cy="85" r="0.85" fill="#ffffff" stroke="none"/>
  </g>
</svg>`;

export interface SeaCreatureImages {
  pufferfish: HTMLCanvasElement;
  crab: HTMLCanvasElement;
  seahorse: HTMLCanvasElement;
  jellyfish: HTMLCanvasElement;
  octopus: HTMLCanvasElement;
  conch: HTMLCanvasElement;
  scallop: HTMLCanvasElement;
  sandDollar: HTMLCanvasElement;
  starfish: HTMLCanvasElement;
  coralStar: HTMLCanvasElement;
  bigWhale: HTMLCanvasElement;
}

let cachedPromise: Promise<SeaCreatureImages> | null = null;

function loadRasterized(src: string, w: number, h: number): Promise<HTMLCanvasElement> {
  return new Promise((resolve) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const img = new Image();
    img.onload = () => {
      c.getContext('2d')!.drawImage(img, 0, 0, w, h);
      resolve(c);
    };
    img.onerror = () => resolve(c);
    img.src = src;
  });
}

export function getSeaCreatureImages(): Promise<SeaCreatureImages> {
  if (!cachedPromise) {
    cachedPromise = Promise.all([
      loadRasterized(svgToDataUrl(PUFFERFISH_SVG), 160, 124),
      loadRasterized(svgToDataUrl(CRAB_SVG), 140, 118),
      loadRasterized(svgToDataUrl(SEAHORSE_SVG), 100, 158),
      loadRasterized(svgToDataUrl(JELLYFISH_SVG), 140, 178),
      loadRasterized(svgToDataUrl(OCTOPUS_SVG), 130, 120),
      loadRasterized(svgToDataUrl(CONCH_SVG), 90, 82),
      loadRasterized(svgToDataUrl(SCALLOP_SVG), 82, 74),
      loadRasterized(svgToDataUrl(SAND_DOLLAR_SVG), 72, 72),
      loadRasterized(svgToDataUrl(STARFISH_SVG), 84, 84),
      loadRasterized(svgToDataUrl(CORAL_STAR_SVG), 68, 68),
      loadRasterized(svgToDataUrl(BIG_WHALE_SVG), 580, 306),
    ]).then(
      ([
        pufferfish,
        crab,
        seahorse,
        jellyfish,
        octopus,
        conch,
        scallop,
        sandDollar,
        starfish,
        coralStar,
        bigWhale,
      ]) => ({
        pufferfish,
        crab,
        seahorse,
        jellyfish,
        octopus,
        conch,
        scallop,
        sandDollar,
        starfish,
        coralStar,
        bigWhale,
      })
    );
  }
  return cachedPromise;
}
