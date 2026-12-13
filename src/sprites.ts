const HERO_BOTTLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 220" width="260" height="220">
  <defs>
    <path id="bottle-shoulder-arc" d="M 90 106 Q 130 95 170 106" />
  </defs>

  <!-- Ocean ink waves cradling the bottle (#1B3B5B & #2D6A6C) -->
  <g fill="none" stroke-linecap="round">
    <path d="M 18 162 Q 50 147 84 160 T 146 158 T 206 162 Q 226 164 242 155" stroke="#1b3b5b" stroke-width="2.1" opacity="0.6" />
    <path d="M 36 178 Q 74 165 112 177 T 186 175 Q 208 176 226 168" stroke="#2d6a6c" stroke-width="1.6" opacity="0.46" />
    <path d="M 60 192 Q 106 184 146 192 T 212 189" stroke="#1b3b5b" stroke-width="1.3" opacity="0.28" />
    <circle cx="46" cy="148" r="1.5" fill="#2d6a6c" stroke="none" opacity="0.45" />
    <circle cx="216" cy="149" r="1.5" fill="#1b3b5b" stroke="none" opacity="0.42" />
    <text x="26" y="132" font-family="Georgia, serif" font-size="11" fill="#a33b20" stroke="none" opacity="0.68">✦</text>
    <text x="220" y="128" font-family="Georgia, serif" font-size="9.5" fill="#2d6a6c" stroke="none" opacity="0.62">✧</text>
    <text x="206" y="183" font-family="Georgia, serif" font-size="10" fill="#a33b20" stroke="none" opacity="0.58">✦</text>
  </g>

  <!-- Tilted corked drift bottle in Sepia Ink (#2C221E) & Sea-Glass Teal (#2D6A6C) -->
  <g transform="rotate(-11 130 118)">
    <!-- Cork stopper -->
    <path d="M 118 18 L 142 18 L 140 38 L 120 38 Z" fill="#d3c5b4" stroke="#2c221e" stroke-width="2.1" stroke-linejoin="round" />
    <line x1="124" y1="22" x2="124" y2="34" stroke="#2c221e" stroke-width="1.1" opacity="0.32" />
    <line x1="135" y1="21" x2="134" y2="35" stroke="#2c221e" stroke-width="1.1" opacity="0.28" />

    <!-- Bottle silhouette -->
    <path
      d="M 117 38 L 143 38 L 143 44 L 140 46 L 140 66 C 140 76 172 86 172 114 L 172 164 C 172 178 162 186 146 186 L 114 186 C 98 186 88 178 88 164 L 88 114 C 88 86 120 76 120 66 L 120 46 L 117 44 Z"
      fill="rgba(45, 106, 108, 0.19)"
      stroke="#2c221e"
      stroke-width="2.4"
      stroke-linejoin="round"
    />

    <!-- Glass lip, twine collar & tiny fluttering luggage tag -->
    <path d="M 119 46 L 141 46" stroke="#2c221e" stroke-width="1.6" />
    <path d="M 120 53 L 140 55 M 120 57 L 140 55" stroke="#a33b20" stroke-width="1.4" opacity="0.72" />
    <path d="M 140 56 Q 152 62 156 72" fill="none" stroke="#8a6c46" stroke-width="1.2" />
    <g transform="rotate(14 156 76)">
      <rect x="150" y="70" width="16" height="11" rx="2" fill="#f3efe0" stroke="#2c221e" stroke-width="1.3" />
      <circle cx="154" cy="75.5" r="1.4" fill="#a33b20" />
    </g>

    <!-- Rolled message scroll inside the bottle -->
    <g transform="rotate(14 130 132)">
      <rect x="116" y="98" width="28" height="66" rx="4" fill="#f3efe0" stroke="#2c221e" stroke-width="1.9" />
      <ellipse cx="130" cy="98" rx="14" ry="4" fill="#dfd5c2" stroke="#2c221e" stroke-width="1.7" />
      <path d="M 116 130 Q 130 134 144 130" fill="none" stroke="#a33b20" stroke-width="2.1" />
      <circle cx="130" cy="132" r="2.6" fill="#a33b20" />
      <path d="M 122 112 L 138 112 M 122 119 L 135 119 M 122 143 L 137 143" stroke="#2c221e" stroke-width="1.1" opacity="0.38" />
    </g>

    <!-- Drifting ink letters trapped inside glass -->
    <g font-family="Georgia, serif" font-size="16" fill="#2c221e" opacity="0.86">
      <text x="97" y="168" transform="rotate(-16 97 168)">l</text>
      <text x="108" y="176" transform="rotate(12 108 176)">o</text>
      <text x="150" y="173" transform="rotate(-22 150 173)">s</text>
      <text x="158" y="158" transform="rotate(18 158 158)">t</text>
      <text x="98" y="142" transform="rotate(24 98 142)">m</text>
      <text x="154" y="130" transform="rotate(-14 154 130)">e</text>
    </g>

    <!-- Curved label across glass shoulder -->
    <text font-family="Georgia, serif" font-size="7.2" letter-spacing="0.7" fill="#1b3b5b" opacity="0.9">
      <textPath href="#bottle-shoulder-arc" startOffset="50%" text-anchor="middle">LOST MESSAGES</textPath>
    </text>

    <!-- Glass highlight strokes -->
    <path d="M 97 110 L 97 162" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.62" />
    <path d="M 162 106 C 164 114 164 130 164 140" stroke="#2c221e" stroke-width="1.3" stroke-linecap="round" opacity="0.22" />
  </g>
</svg>`;

const MINI_BOTTLE_A_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 96" width="64" height="96">
  <path d="M 25 4 L 39 4 L 38 15 L 26 15 Z" fill="#d3c5b4" stroke="#2c221e" stroke-width="1.9" stroke-linejoin="round" />
  <path
    d="M 24 15 L 40 15 L 38 19 L 38 30 C 38 36 52 41 52 54 L 52 82 C 52 88 47 92 39 92 L 25 92 C 17 92 12 88 12 82 L 12 54 C 12 41 26 36 26 30 L 26 19 Z"
    fill="rgba(45, 106, 108, 0.24)"
    stroke="#2c221e"
    stroke-width="2"
    stroke-linejoin="round"
  />
  <g transform="rotate(11 32 65)">
    <rect x="25" y="48" width="14" height="33" rx="2.5" fill="#f3efe0" stroke="#2c221e" stroke-width="1.5" />
    <path d="M 25 64 Q 32 66 39 64" fill="none" stroke="#a33b20" stroke-width="1.6" />
    <path d="M 28 55 L 36 55 M 28 72 L 35 72" stroke="#2c221e" stroke-width="1" opacity="0.35" />
  </g>
  <path d="M 18 52 L 18 80" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.58" />
</svg>`;

const MINI_BOTTLE_B_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 92" width="68" height="92">
  <path d="M 27 5 L 41 5 L 40 16 L 28 16 Z" fill="#c7b299" stroke="#2c221e" stroke-width="1.9" stroke-linejoin="round" />
  <path
    d="M 26 16 L 42 16 L 40 20 L 40 28 C 46 33 56 44 56 60 C 56 78 48 88 34 88 C 20 88 12 78 12 60 C 12 44 22 33 28 28 L 28 20 Z"
    fill="rgba(27, 59, 91, 0.2)"
    stroke="#2c221e"
    stroke-width="2"
    stroke-linejoin="round"
  />
  <g transform="rotate(-13 34 62)">
    <rect x="27" y="46" width="14" height="31" rx="2.5" fill="#f3efe0" stroke="#2c221e" stroke-width="1.5" />
    <path d="M 27 61 Q 34 63 41 61" fill="none" stroke="#1b3b5b" stroke-width="1.6" />
  </g>
  <path d="M 19 52 Q 17 65 21 76" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.58" />
</svg>`;

const MINI_BOTTLE_C_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 92" width="68" height="92">
  <path d="M 27 6 L 41 6 L 40 16 L 28 16 Z" fill="#d3c5b4" stroke="#2c221e" stroke-width="1.9" stroke-linejoin="round" />
  <path
    d="M 25 16 L 43 16 L 41 20 L 41 31 C 51 37 58 48 58 62 C 58 79 47 88 34 88 C 21 88 10 79 10 62 C 10 48 17 37 27 31 L 27 20 Z"
    fill="rgba(163, 59, 32, 0.16)"
    stroke="#2c221e"
    stroke-width="2"
    stroke-linejoin="round"
  />
  <path d="M 41 26 L 51 31" stroke="#8a6c46" stroke-width="1.2" />
  <rect x="48" y="29" width="9" height="7" rx="1.5" transform="rotate(18 52 32)" fill="#f3efe0" stroke="#2c221e" stroke-width="1.1" />
  <g transform="rotate(9 34 63)">
    <rect x="27" y="47" width="14" height="30" rx="2.5" fill="#f3efe0" stroke="#2c221e" stroke-width="1.5" />
    <path d="M 27 61 Q 34 64 41 61" fill="none" stroke="#2d6a6c" stroke-width="1.6" />
  </g>
  <path d="M 17 55 Q 16 68 20 77" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.6" />
</svg>`;

export const HERO_BOTTLE_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(HERO_BOTTLE_SVG)}`;
export const MINI_BOTTLE_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(MINI_BOTTLE_A_SVG)}`;
const MINI_BOTTLE_B_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(MINI_BOTTLE_B_SVG)}`;
const MINI_BOTTLE_C_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(MINI_BOTTLE_C_SVG)}`;

let cachedBottles: HTMLCanvasElement[] | null = null;

function loadRasterizedBottle(src: string, w = 136, h = 184): Promise<HTMLCanvasElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const cctx = c.getContext('2d')!;
      cctx.drawImage(img, 0, 0, w, h);
      resolve(c);
    };
    img.src = src;
  });
}

export async function getBottleImages(): Promise<HTMLCanvasElement[]> {
  if (cachedBottles) return cachedBottles;
  const bitmaps = await Promise.all([
    loadRasterizedBottle(MINI_BOTTLE_DATA_URL),
    loadRasterizedBottle(MINI_BOTTLE_B_DATA_URL),
    loadRasterizedBottle(MINI_BOTTLE_C_DATA_URL),
  ]);
  cachedBottles = bitmaps;
  return bitmaps;
}
