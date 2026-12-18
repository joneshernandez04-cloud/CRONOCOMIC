import fs from 'node:fs';
import path from 'node:path';

/**
 * CRONOCOMIC 2.0 — Studio Ligne Claire Card & Tabletop SVG Asset Builder
 * Generates 30 standalone, historically researched Ligne Claire SVG illustrations (4:3, 320x240)
 * plus the 2.0 Prussian-blue & walnut first-person tabletop surface.
 *
 * Strict Art Bible Palette:
 *   Parchment: #F5ECD7 | Cream: #FDF8EC | Sand: #E8D5B0
 *   Ink:       #1B1815 | Slate: #5B6770 | CoolSky: #D6E4EC
 *   Prussian:  #1E3A5F | MidBlue: #335C85 | Night: #112238
 *   Ochre:     #D99B26 | Gold: #E9BE5B | Wood: #8C5835 | DarkWood: #5C3A21
 *   Vermilion: #C84630 | Rust: #9E3422
 *   Sage:      #3E6B5C | Leaf: #628F7C
 */

const OUT_CARDS = path.resolve(process.cwd(), 'public/assets/cards');
const OUT_UI = path.resolve(process.cwd(), 'public/assets/ui');

const INK = '#1B1815';
const S = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const S1 = `stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
const S25 = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;

function wrapSvg(id: string, skyBg: string, inner: string, includeHalftone = true): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" width="320" height="240" role="img" aria-label="${id}">
  <defs>
    <pattern id="grain_${id}" width="10" height="10" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.7" fill="${INK}" fill-opacity="0.06"/>
    </pattern>
    <clipPath id="clip_${id}">
      <rect x="0" y="0" width="320" height="240"/>
    </clipPath>
  </defs>
  <g clip-path="url(#clip_${id})">
    <rect x="0" y="0" width="320" height="240" fill="${skyBg}"/>
    ${includeHalftone ? `<rect x="0" y="0" width="320" height="240" fill="url(#grain_${id})"/>` : ''}
    ${inner}
  </g>
</svg>
`;
}

function cloud(x: number, y: number, scale = 1): string {
  return `<path d="M${x} ${y} H${x + 56 * scale} C${x + 62 * scale} ${y} ${x + 62 * scale} ${y - 10 * scale} ${x + 50 * scale} ${y - 10 * scale} C${x + 48 * scale} ${y - 20 * scale} ${x + 30 * scale} ${y - 22 * scale} ${x + 24 * scale} ${y - 12 * scale} C${x + 14 * scale} ${y - 16 * scale} ${x + 4 * scale} ${y - 8 * scale} ${x + 6 * scale} ${y} Z" fill="#FDF8EC" ${S1}/>`;
}

const CARDS_SVG: Record<string, string> = {
  juegos_olimpicos: wrapSvg(
    'juegos_olimpicos',
    '#F5ECD7',
    `
    ${cloud(26, 48, 0.9)}
    ${cloud(215, 42, 0.8)}
    <!-- Distant Peloponnese hills -->
    <path d="M0 154 Q70 116 145 144 Q230 110 320 142 L320 180 L0 180 Z" fill="#88A48E" ${S1}/>
    <!-- Doric Temple of Zeus at Olympia -->
    <g>
      <polygon points="104,76 206,46 308,76" fill="#E8D5B0" ${S}/>
      <polygon points="122,72 206,52 290,72" fill="#D99B26" ${S1}/>
      <rect x="108" y="76" width="196" height="12" fill="#FDF8EC" ${S}/>
      <rect x="108" y="84" width="196" height="4" fill="#D8C49E"/>
      ${[120, 146, 172, 198, 224, 250, 276]
        .map(
          (x) =>
            `<rect x="${x}" y="88" width="14" height="58" fill="#FDF8EC" ${S1}/><rect x="${x + 9}" y="88" width="5" height="58" fill="#D8C49E"/><line x1="${x + 5}" y1="90" x2="${x + 5}" y2="144" stroke="${INK}" stroke-width="0.9"/>`
        )
        .join('')}
      <rect x="102" y="146" width="208" height="8" fill="#E8D5B0" ${S}/>
      <rect x="96" y="154" width="220" height="9" fill="#D8C49E" ${S}/>
    </g>
    <!-- Olive trees left -->
    <path d="M36 168 V124" stroke="#5C3A21" stroke-width="7" stroke-linecap="round"/>
    <path d="M36 168 V124" ${S1}/>
    <ellipse cx="36" cy="112" rx="28" ry="18" fill="#3E6B5C" ${S}/>
    <ellipse cx="52" cy="118" rx="18" ry="13" fill="#628F7C" ${S}/>
    <!-- Stadium running track -->
    <path d="M0 163 L320 163 L320 240 L0 240 Z" fill="#DFC08B" ${S}/>
    <path d="M0 184 L320 184" stroke="#C69D5E" stroke-width="2" stroke-dasharray="10 6"/>
    <!-- Bronze Olympic Tripod Brazier with Flame -->
    <g>
      <path d="M46 226 L56 178 M74 226 L64 178 M60 228 L60 178" stroke="${INK}" stroke-width="3"/>
      <path d="M44 170 Q60 186 76 170 Z" fill="#D99B26" ${S}/>
      <path d="M60 132 C72 146 70 164 60 170 C50 164 48 146 60 132 Z" fill="#C84630" ${S}/>
      <path d="M60 146 C66 154 65 164 60 168 C55 164 54 154 60 146 Z" fill="#E9BE5B"/>
    </g>
    <!-- Two Greek Stadion Runners in short chitons -->
    <g transform="translate(132,148)">
      <circle cx="22" cy="14" r="7" fill="#E9BE96" ${S1}/>
      <path d="M16 11 Q22 6 28 11" fill="#1B1815"/>
      <path d="M16 22 L28 22 L32 48 L12 48 Z" fill="#FDF8EC" ${S}/>
      <path d="M16 26 L4 34 M28 26 L42 20" stroke="#E9BE96" stroke-width="5" stroke-linecap="round"/>
      <path d="M16 26 L4 34 M28 26 L42 20" ${S1}/>
      <path d="M18 48 L8 72 M26 48 L40 68" stroke="#E9BE96" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M18 48 L8 72 M26 48 L40 68" ${S1}/>
      <path d="M12 42 L32 42" stroke="#C84630" stroke-width="3"/>
    </g>
    <g transform="translate(206,154)">
      <circle cx="22" cy="14" r="7" fill="#E9BE96" ${S1}/>
      <path d="M16 11 Q22 6 28 11" fill="#5C3A21"/>
      <path d="M16 22 L28 22 L32 46 L12 46 Z" fill="#1E3A5F" ${S}/>
      <path d="M16 26 L4 36 M28 26 L40 22" stroke="#E9BE96" stroke-width="5" stroke-linecap="round"/>
      <path d="M16 26 L4 36 M28 26 L40 22" ${S1}/>
      <path d="M18 46 L6 68 M26 46 L38 66" stroke="#E9BE96" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M18 46 L6 68 M26 46 L38 66" ${S1}/>
    </g>
    `
  ),

  coliseo_romano: wrapSvg(
    'coliseo_romano',
    '#F5ECD7',
    `
    ${cloud(22, 42, 0.9)}
    ${cloud(230, 34, 0.85)}
    <!-- Colosseum Flavian Amphitheatre outer wall -->
    <path d="M26 184 L32 54 L232 54 L288 94 L294 184 Z" fill="#E8D5B0" ${S}/>
    <!-- Right shaded curvature -->
    <path d="M226 54 L288 94 L294 184 L226 184 Z" fill="#D4BA8B" ${S1}/>
    <!-- Velarium awning masts -->
    ${[48, 86, 124, 162, 200]
      .map((x) => `<line x1="${x}" y1="38" x2="${x}" y2="54" stroke="#5C3A21" stroke-width="2.5"/>`)
      .join('')}
    <!-- Horizontal cornices -->
    <rect x="28" y="84" width="206" height="7" fill="#FDF8EC" ${S1}/>
    <rect x="26" y="118" width="266" height="7" fill="#FDF8EC" ${S1}/>
    <rect x="24" y="150" width="272" height="7" fill="#FDF8EC" ${S1}/>
    <!-- Three tiers of Roman arches -->
    ${[40, 68, 96, 124, 152, 180, 208, 236, 262]
      .map(
        (x) => `
        <path d="M${x} 184 V166 A8 8 0 0 1 ${x + 16} 166 V184 Z" fill="#1E3A5F" ${S1}/>
        <path d="M${x} 150 V132 A8 8 0 0 1 ${x + 16} 132 V150 Z" fill="#2A4A70" ${S1}/>
        ${x <= 212 ? `<path d="M${x} 118 V100 A8 8 0 0 1 ${x + 16} 100 V118 Z" fill="#335C85" ${S1}/>` : ''}
        ${x <= 200 ? `<rect x="${x + 3}" y="63" width="10" height="14" fill="#5C3A21" ${S1}/>` : ''}`
      )
      .join('')}
    <!-- Cobblestone Roman Piazza -->
    <rect x="0" y="184" width="320" height="56" fill="#D8C49E" ${S}/>
    <path d="M18 198 H88 M140 212 H224 M252 198 H306 M44 224 H116" stroke="#B79F7D" stroke-width="2"/>
    <!-- Roman Citizens in Togas -->
    <g transform="translate(66,166)">
      <circle cx="10" cy="8" r="6" fill="#E9BE96" ${S1}/>
      <path d="M2 54 L6 16 L18 16 L22 54 Z" fill="#FDF8EC" ${S1}/>
      <path d="M5 20 L20 32 L18 40 L4 28 Z" fill="#C84630" ${S1}/>
    </g>
    <g transform="translate(104,170)">
      <circle cx="10" cy="8" r="5.5" fill="#E9BE96" ${S1}/>
      <path d="M3 50 L6 16 L16 16 L19 50 Z" fill="#FDF8EC" ${S1}/>
      <path d="M5 18 L18 28 L16 35 L4 25 Z" fill="#D99B26" ${S1}/>
    </g>
    <g transform="translate(242,168)">
      <circle cx="10" cy="8" r="6" fill="#E9BE96" ${S1}/>
      <path d="M2 52 L6 16 L18 16 L22 52 Z" fill="#1E3A5F" ${S1}/>
    </g>
    `
  ),

  papel_cai_lun: wrapSvg(
    'papel_cai_lun',
    '#F5ECD7',
    `
    <!-- Han courtyard wall & tiled eaves -->
    <rect x="0" y="24" width="320" height="126" fill="#EDE0C4" ${S1}/>
    <polygon points="0,24 320,24 320,46 0,46" fill="#1E3A5F" ${S}/>
    ${[16, 48, 80, 112, 144, 176, 208, 240, 272, 304]
      .map((x) => `<path d="M${x - 16} 46 Q${x} 54 ${x + 16} 46" fill="#335C85" ${S1}/>`)
      .join('')}
    <!-- Bamboo stalks on left -->
    <g>
      <line x1="28" y1="46" x2="24" y2="176" stroke="#3E6B5C" stroke-width="6"/>
      <line x1="46" y1="46" x2="44" y2="176" stroke="#628F7C" stroke-width="5"/>
      <path d="M26 78 L8 68 M25 104 L42 94 M45 86 L66 76 M44 122 L28 112" stroke="#3E6B5C" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <!-- Drying newly made paper sheets pinned on sunlit courtyard wall -->
    <rect x="196" y="64" width="44" height="58" fill="#FDF8EC" ${S}/>
    <rect x="248" y="64" width="44" height="58" fill="#FDF8EC" ${S}/>
    <path d="M204 78 H232 M204 92 H228 M256 78 H284 M256 92 H280" stroke="#D8C49E" stroke-width="2"/>
    <!-- Floor -->
    <rect x="0" y="150" width="320" height="90" fill="#D8C49E" ${S}/>
    <!-- Wooden Pulp Vat -->
    <g>
      <rect x="132" y="154" width="136" height="62" rx="4" fill="#8C5835" ${S}/>
      <rect x="132" y="154" width="136" height="12" fill="#9C6B46" ${S}/>
      <ellipse cx="200" cy="158" rx="60" ry="12" fill="#DCE7EE" ${S}/>
      <!-- Bamboo deckle screen lifting a fresh sheet of mulberry paper -->
      <polygon points="154,132 246,126 254,158 162,164" fill="#D99B26" ${S}/>
      <polygon points="162,136 238,131 244,154 168,159" fill="#FDF8EC" ${S1}/>
    </g>
    <!-- Cai Lun in Han Dynasty wide-sleeved scholar robe -->
    <g>
      <path d="M62 238 L76 116 L124 116 L138 238 Z" fill="#C84630" ${S}/>
      <path d="M90 116 L104 148 L118 116" fill="#FDF8EC" ${S1}/>
      <path d="M74 156 L128 156 L128 166 L74 166 Z" fill="#1E3A5F" ${S1}/>
      <!-- Wide sleeve reaching out to the deckle frame -->
      <path d="M114 126 L160 138 L156 156 L108 152 Z" fill="#C84630" ${S}/>
      <circle cx="160" cy="144" r="6" fill="#E9BE96" ${S1}/>
      <!-- Head & Han official cap -->
      <circle cx="100" cy="96" r="14" fill="#E9BE96" ${S}/>
      <path d="M94 94 H97 M104 94 H107" stroke="${INK}" stroke-width="2"/>
      <path d="M96 105 Q100 112 104 105" fill="#1B1815"/>
      <path d="M84 86 L92 72 L108 72 L116 86 Z" fill="#1B1815" ${S}/>
      <rect x="82" y="84" width="36" height="5" fill="#D99B26" ${S1}/>
    </g>
    `
  ),

  machu_picchu: wrapSvg(
    'machu_picchu',
    '#DCE7EE',
    `
    ${cloud(18, 44, 0.9)}
    ${cloud(236, 52, 0.8)}
    <!-- Distant Andean ridge -->
    <path d="M0 160 L54 96 L112 142 L180 86 L252 144 L320 112 L320 200 L0 200 Z" fill="#628F7C" ${S}/>
    <!-- Iconic Huayna Picchu peak -->
    <path d="M168 158 L206 38 L222 36 L268 158 Z" fill="#3E6B5C" ${S}/>
    <path d="M214 37 L268 158 L224 158 Z" fill="#2A4D42"/>
    <!-- Sacred Plaza & Agricultural Terraces -->
    <path d="M0 156 L140 132 L254 154 L320 176 L320 240 L0 240 Z" fill="#4E7C66" ${S}/>
    <!-- Stepped Inca Stone Terraces -->
    <polygon points="18,176 168,160 168,174 18,190" fill="#B79F7D" ${S1}/>
    <polygon points="10,194 188,178 188,192 10,208" fill="#A68D6A" ${S1}/>
    <polygon points="4,212 214,196 214,212 4,228" fill="#8C7454" ${S1}/>
    <polygon points="0,230 238,216 238,240 0,240" fill="#776146" ${S1}/>
    <!-- Polygonal Granite Inca Buildings with Gabled Roofs -->
    <g>
      <polygon points="62,146 62,118 82,102 102,118 102,146" fill="#E8D5B0" ${S}/>
      <polygon points="58,120 82,98 106,120 100,120 82,104 64,120" fill="#D99B26" ${S1}/>
      <rect x="76" y="128" width="12" height="18" fill="#1B1815"/>
      <polygon points="110,144 110,122 130,108 150,122 150,144" fill="#D8C49E" ${S}/>
      <rect x="124" y="128" width="11" height="16" fill="#1B1815"/>
      <!-- Curved Torreon / Temple of the Sun -->
      <path d="M168 152 V124 C168 116 206 116 206 124 V152 Z" fill="#E8D5B0" ${S}/>
      <rect x="180" y="128" width="8" height="12" fill="#1B1815"/>
      <rect x="193" y="128" width="8" height="12" fill="#1B1815"/>
    </g>
    <!-- Llama silhouette grazing on foreground terrace -->
    <g transform="translate(248,180)">
      <ellipse cx="20" cy="24" rx="14" ry="8" fill="#FDF8EC" ${S1}/>
      <path d="M12 22 L8 6 L14 6 L16 18" fill="#FDF8EC" ${S1}/>
      <path d="M12 30 V44 M18 30 V44 M26 30 V44 M30 30 V44" stroke="${INK}" stroke-width="2.2"/>
    </g>
    `
  ),

  llegada_america: wrapSvg(
    'llegada_america',
    '#F5ECD7',
    `
    ${cloud(30, 44, 0.9)}
    ${cloud(198, 36, 0.85)}
    <!-- Distant Caribbean Island Horizon with Palms -->
    <path d="M214 166 Q266 138 320 156 L320 172 L214 172 Z" fill="#3E6B5C" ${S}/>
    <path d="M254 152 Q256 134 264 128 M264 128 L252 124 M264 128 L276 124 M264 128 L274 136" stroke="#3E6B5C" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Companion Caravel (Niña/Pinta) in distance -->
    <g transform="translate(22,126) scale(0.45)">
      <path d="M10 66 L106 66 L94 86 L24 86 Z" fill="#7A5033" ${S}/>
      <path d="M36 14 Q62 8 86 14 Q76 40 84 62 Q60 54 34 62 Q42 38 36 14 Z" fill="#FDF8EC" ${S}/>
    </g>
    <!-- Main Flagship Carrack (Santa María) -->
    <g>
      <!-- Masts & Crow's Nest -->
      <line x1="146" y1="30" x2="146" y2="156" stroke="#5C3A21" stroke-width="4.5"/>
      <line x1="94" y1="58" x2="94" y2="156" stroke="#5C3A21" stroke-width="3.5"/>
      <line x1="196" y1="68" x2="196" y2="150" stroke="#5C3A21" stroke-width="3.5"/>
      <!-- Pennants -->
      <polygon points="146,30 172,34 146,40" fill="#C84630" ${S1}/>
      <!-- Billowing Main Sail with Order of Christ Cross -->
      <path d="M104 54 Q148 44 190 54 Q176 92 186 132 Q146 120 100 132 Q112 92 104 54 Z" fill="#FDF8EC" ${S}/>
      <path d="M142 70 H152 V114 H142 Z M126 86 H168 V96 H126 Z" fill="#C84630"/>
      <!-- Fore Sail & Mizzen Lateen -->
      <path d="M68 80 Q96 74 114 82 Q106 106 112 128 Q90 122 66 128 Q74 104 68 80 Z" fill="#EDE0C4" ${S}/>
      <polygon points="184,82 222,128 186,128" fill="#EDE0C4" ${S}/>
      <!-- Oak Wooden Hull with Stern Castle -->
      <path d="M62 146 L216 146 L216 128 L184 128 L174 146 L86 146 L76 134 L54 134 Z" fill="#8C5835" ${S}/>
      <path d="M64 146 L216 146 L198 182 L84 182 Z" fill="#7A5033" ${S}/>
      <path d="M74 158 H206 M80 170 H200" stroke="#5C3A21" stroke-width="2"/>
    </g>
    <!-- Prussian Blue Atlantic Waves -->
    <path d="M0 174 Q36 162 72 174 T144 174 T216 174 T288 174 T360 174 L360 240 L0 240 Z" fill="#1E3A5F" ${S}/>
    <path d="M0 198 Q42 186 84 198 T168 198 T252 198 T336 198 L336 240 L0 240 Z" fill="#335C85" ${S1}/>
    <path d="M24 214 Q48 208 72 214 M156 218 Q186 210 216 218 M248 212 Q272 206 296 212" fill="none" stroke="#FDF8EC" stroke-width="2" stroke-linecap="round"/>
    `
  ),

  primera_vuelta_mundo: wrapSvg(
    'primera_vuelta_mundo',
    '#DCE7EE',
    `
    <!-- Captain's Chart Table & Parchment World Map -->
    <rect x="0" y="0" width="320" height="240" fill="#7A5033"/>
    <rect x="14" y="14" width="292" height="212" rx="4" fill="#F5ECD7" ${S}/>
    <!-- Lat/Lon cartography grid -->
    <g stroke="#B79F7D" stroke-width="1">
      <line x1="14" y1="68" x2="306" y2="68"/>
      <line x1="14" y1="120" x2="306" y2="120"/>
      <line x1="14" y1="172" x2="306" y2="172"/>
      <line x1="88" y1="14" x2="88" y2="226"/>
      <line x1="160" y1="14" x2="160" y2="226"/>
      <line x1="232" y1="14" x2="232" y2="226"/>
    </g>
    <!-- Stylized Continents (16th-century editorial map) -->
    <path d="M26 78 Q54 60 72 96 Q84 134 62 178 Q44 166 36 132 Z" fill="#88A48E" ${S1}/>
    <path d="M118 52 Q158 46 176 74 Q192 106 164 156 Q138 144 128 106 Z" fill="#88A48E" ${S1}/>
    <path d="M210 66 Q266 56 292 98 Q284 136 248 134 Q224 114 210 66 Z" fill="#88A48E" ${S1}/>
    <!-- Circumnavigation dotted vermilion sea route -->
    <path d="M134 74 C98 112 96 172 64 192 C36 202 22 184 16 174 M304 156 C272 144 244 156 202 176 C168 192 126 174 116 122 C114 96 126 84 134 74" fill="none" stroke="#C84630" stroke-width="3" stroke-dasharray="7 5"/>
    <!-- Brass Mariner's Compass Rose -->
    <g transform="translate(248,176)">
      <circle cx="0" cy="0" r="30" fill="#FDF8EC" ${S}/>
      <circle cx="0" cy="0" r="24" fill="none" stroke="#D99B26" stroke-width="2"/>
      <polygon points="0,-24 6,-6 24,0 6,6 0,24 -6,6 -24,0 -6,-6" fill="#D99B26" ${S1}/>
      <polygon points="0,-24 6,-6 0,0" fill="#C84630"/>
      <circle cx="0" cy="0" r="4" fill="#1E3A5F" ${S1}/>
    </g>
    <!-- Miniature Nao Victoria wooden model on map -->
    <g transform="translate(106,120)">
      <path d="M8 40 L74 40 L64 56 L18 56 Z" fill="#8C5835" ${S}/>
      <line x1="40" y1="6" x2="40" y2="40" stroke="#1B1815" stroke-width="2.5"/>
      <path d="M18 12 Q42 8 64 14 Q58 26 62 36 Q40 30 16 36 Z" fill="#FDF8EC" ${S}/>
      <polygon points="40,6 54,9 40,13" fill="#C84630" ${S1}/>
    </g>
    `
  ),

  don_quijote: wrapSvg(
    'don_quijote',
    '#F5ECD7',
    `
    ${cloud(30, 44, 0.9)}
    <!-- Golden Castilian La Mancha Hills -->
    <path d="M0 154 Q90 120 184 146 Q256 122 320 144 L320 240 L0 240 Z" fill="#DFC08B" ${S}/>
    <path d="M0 184 Q120 166 230 186 Q280 176 320 184 L320 240 L0 240 Z" fill="#C69D5E" ${S1}/>
    <!-- Distant Windmill -->
    <g transform="translate(46,84) scale(0.55)">
      <polygon points="24,96 32,26 56,26 64,96" fill="#FDF8EC" ${S}/>
      <polygon points="28,26 44,6 60,26" fill="#1E3A5F" ${S}/>
      <line x1="8" y1="8" x2="80" y2="66" stroke="${INK}" stroke-width="3"/>
      <line x1="80" y1="8" x2="8" y2="66" stroke="${INK}" stroke-width="3"/>
    </g>
    <!-- Iconic Manchegan Windmill Hero Right -->
    <g transform="translate(178,44)">
      <polygon points="28,136 38,38 78,38 88,136" fill="#FDF8EC" ${S}/>
      <polygon points="62,38 78,38 88,136 66,136" fill="#E8D5B0"/>
      <polygon points="32,38 58,8 84,38" fill="#1E3A5F" ${S}/>
      <rect x="52" y="106" width="14" height="30" rx="6" fill="#5C3A21" ${S1}/>
      <!-- Wooden Lattice Sails -->
      <line x1="8" y1="-2" x2="108" y2="86" stroke="#5C3A21" stroke-width="4"/>
      <line x1="108" y1="-2" x2="8" y2="86" stroke="#5C3A21" stroke-width="4"/>
      <rect x="8" y="4" width="32" height="14" transform="rotate(41 24 11)" fill="#F5ECD7" fill-opacity="0.85" ${S1}/>
      <rect x="76" y="64" width="32" height="14" transform="rotate(41 92 71)" fill="#F5ECD7" fill-opacity="0.85" ${S1}/>
      <rect x="76" y="4" width="32" height="14" transform="rotate(-41 92 11)" fill="#F5ECD7" fill-opacity="0.85" ${S1}/>
      <rect x="8" y="64" width="32" height="14" transform="rotate(-41 24 71)" fill="#F5ECD7" fill-opacity="0.85" ${S1}/>
      <circle cx="58" cy="42" r="5" fill="#C84630" ${S1}/>
    </g>
    <!-- Don Quixote on Rocinante with Lance -->
    <g transform="translate(64,132)">
      <!-- Rocinante -->
      <ellipse cx="40" cy="46" rx="26" ry="11" fill="#FDF8EC" ${S}/>
      <path d="M60 40 L74 22 L82 28 L66 48" fill="#FDF8EC" ${S}/>
      <path d="M22 54 L18 88 M30 55 L32 88 M50 55 L48 88 M58 54 L66 88" stroke="${INK}" stroke-width="3"/>
      <!-- Quixote -->
      <rect x="30" y="14" width="14" height="26" rx="3" fill="#5B6770" ${S}/>
      <circle cx="37" cy="8" r="6" fill="#E9BE96" ${S1}/>
      <path d="M30 6 Q37 -2 44 6 Z" fill="#D99B26" ${S1}/>
      <!-- Long Tilted Lance -->
      <line x1="22" y1="30" x2="118" y2="2" stroke="#5C3A21" stroke-width="3"/>
      <polygon points="118,2 128,-1 120,7" fill="#C84630"/>
    </g>
    <!-- Sancho Panza on donkey -->
    <g transform="translate(18,166)">
      <ellipse cx="22" cy="30" rx="15" ry="9" fill="#9AA1A8" ${S1}/>
      <path d="M12 38 V56 M18 38 V56 M28 38 V56 M34 38 V56" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="22" cy="18" rx="9" ry="11" fill="#C84630" ${S1}/>
      <circle cx="22" cy="4" r="5.5" fill="#E9BE96" ${S1}/>
      <ellipse cx="22" cy="0" rx="9" ry="2.5" fill="#5C3A21"/>
    </g>
    `
  ),

  telescopio_galileo: wrapSvg(
    'telescopio_galileo',
    '#112238',
    `
    <!-- Crisp Ligne Claire Stars -->
    ${[
      [42, 30], [88, 22], [134, 44], [192, 26], [284, 34], [272, 82], [58, 72], [164, 78],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#FDF8EC"/>`)
      .join('')}
    <!-- Jupiter & the 4 aligned Galilean Moons (1610) -->
    <g transform="translate(234,54)">
      <circle cx="0" cy="0" r="16" fill="#D99B26" ${S}/>
      <path d="M-15 -4 H15 M-14 4 H14" stroke="#C84630" stroke-width="2.5"/>
      <circle cx="-32" cy="8" r="3" fill="#FDF8EC" ${S1}/>
      <circle cx="-22" cy="5" r="2.5" fill="#FDF8EC" ${S1}/>
      <circle cx="24" cy="-6" r="2.8" fill="#FDF8EC" ${S1}/>
      <circle cx="38" cy="-10" r="3" fill="#FDF8EC" ${S1}/>
    </g>
    <!-- Venetian Dome & Bell Tower Silhouette -->
    <path d="M0 194 L42 194 L42 156 L58 140 L74 156 L74 194 L120 194 Q146 156 172 194 L320 194 L320 240 L0 240 Z" fill="#1E3A5F" ${S1}/>
    <!-- Stone Rooftop Balustrade -->
    <rect x="0" y="190" width="320" height="50" fill="#B79F7D" ${S}/>
    <rect x="0" y="182" width="320" height="10" fill="#E8D5B0" ${S}/>
    <!-- Wooden Tripod & Galileo's Leather-Bound Brass Refractor Telescope -->
    <g>
      <line x1="158" y1="146" x2="122" y2="232" stroke="#5C3A21" stroke-width="5"/>
      <line x1="158" y1="146" x2="196" y2="232" stroke="#5C3A21" stroke-width="5"/>
      <line x1="158" y1="146" x2="158" y2="234" stroke="#7A5033" stroke-width="4.5"/>
      <!-- Telescope Tube angled toward Jupiter -->
      <polygon points="104,158 214,84 224,98 112,168" fill="#C84630" ${S}/>
      <polygon points="204,90 218,81 228,96 214,104" fill="#D99B26" ${S}/>
      <polygon points="100,160 116,150 121,160 106,170" fill="#D99B26" ${S1}/>
    </g>
    <!-- Galileo observing at the eyepiece -->
    <g transform="translate(56,120)">
      <path d="M6 116 L18 42 L52 46 L58 116 Z" fill="#1E3A5F" ${S}/>
      <path d="M22 42 L48 44 L42 56 L22 54 Z" fill="#FDF8EC" ${S1}/>
      <circle cx="38" cy="26" r="14" fill="#E9BE96" ${S}/>
      <path d="M26 22 Q36 10 50 18 Q44 12 32 14 Z" fill="#9AA1A8" ${S1}/>
      <path d="M36 36 Q46 44 48 34" fill="#FDF8EC" ${S1}/>
    </g>
    `
  ),

  principia_newton: wrapSvg(
    'principia_newton',
    '#F5ECD7',
    `
    <!-- Study Wall & Leaded Window overlooking Orchard -->
    <rect x="0" y="0" width="320" height="162" fill="#EDE0C4"/>
    <rect x="196" y="18" width="104" height="122" fill="#DCE7EE" ${S}/>
    <!-- Apple tree outside window -->
    <path d="M210 138 Q242 110 296 126 L296 140 L210 140 Z" fill="#628F7C"/>
    <circle cx="256" cy="78" r="32" fill="#3E6B5C" ${S1}/>
    <circle cx="244" cy="76" r="5" fill="#C84630" ${S1}/>
    <circle cx="268" cy="84" r="5" fill="#C84630" ${S1}/>
    <line x1="248" y1="18" x2="248" y2="140" stroke="${INK}" stroke-width="2.2"/>
    <line x1="196" y1="78" x2="300" y2="78" stroke="${INK}" stroke-width="2.2"/>
    <!-- Oak Desk Foreground -->
    <rect x="0" y="156" width="320" height="84" fill="#8C5835" ${S}/>
    <rect x="0" y="156" width="320" height="10" fill="#9C6B46" ${S1}/>
    <!-- Open Principia Manuscript with Elliptical Orbit Diagram -->
    <g transform="translate(22,138)">
      <polygon points="0,42 74,34 86,88 8,94" fill="#FDF8EC" ${S}/>
      <polygon points="74,34 152,42 162,94 86,88" fill="#F5ECD7" ${S}/>
      <ellipse cx="44" cy="64" rx="22" ry="13" fill="none" stroke="#1E3A5F" stroke-width="2"/>
      <circle cx="34" cy="64" r="4" fill="#D99B26" ${S1}/>
      <circle cx="66" cy="64" r="2.5" fill="#C84630"/>
      <path d="M94 54 H136 M96 64 H138 M98 74 H130" stroke="#5B6770" stroke-width="2"/>
    </g>
    <!-- Brass Armillary Sphere -->
    <g transform="translate(234,136)">
      <ellipse cx="0" cy="60" rx="24" ry="7" fill="#D99B26" ${S}/>
      <rect x="-5" y="40" width="10" height="20" fill="#D99B26" ${S1}/>
      <circle cx="0" cy="4" r="36" fill="none" stroke="#D99B26" stroke-width="4"/>
      <circle cx="0" cy="4" r="36" fill="none" ${S1}/>
      <ellipse cx="0" cy="4" rx="36" ry="13" fill="none" stroke="#1E3A5F" stroke-width="2.5" transform="rotate(-24 0 4)"/>
      <ellipse cx="0" cy="4" rx="14" ry="36" fill="none" stroke="#C84630" stroke-width="2.5"/>
      <circle cx="0" cy="4" r="7" fill="#D99B26" ${S1}/>
    </g>
    <!-- Red Apple on desk -->
    <g transform="translate(174,186)">
      <circle cx="16" cy="18" r="14" fill="#C84630" ${S}/>
      <path d="M16 4 Q20 -4 26 -2" fill="none" stroke="#3E6B5C" stroke-width="3" stroke-linecap="round"/>
    </g>
    `
  ),

  maquina_vapor_watt: wrapSvg(
    'maquina_vapor_watt',
    '#EDE0C4',
    `
    <!-- Industrial Brick Engine House Background -->
    <rect x="0" y="0" width="320" height="198" fill="#E8D5B0"/>
    <rect x="0" y="196" width="320" height="44" fill="#6A6F76" ${S}/>
    <!-- Brick Boiler Masonry -->
    <rect x="20" y="96" width="84" height="100" fill="#C84630" ${S}/>
    <path d="M20 116 H104 M20 136 H104 M20 156 H104 M20 176 H104" stroke="#9E3422" stroke-width="1.5"/>
    <!-- Vertical Steam Cylinder & Separate Condenser -->
    <rect x="40" y="48" width="44" height="52" fill="#5B6770" ${S}/>
    <rect x="34" y="42" width="56" height="8" fill="#D99B26" ${S}/>
    <rect x="114" y="138" width="36" height="58" fill="#1E3A5F" ${S}/>
    <path d="M84 78 H132 V138" fill="none" stroke="#D99B26" stroke-width="6"/>
    <path d="M84 78 H132 V138" fill="none" ${S1}/>
    <!-- Clean Ligne Claire Steam Puffs -->
    <circle cx="116" cy="30" r="14" fill="#FDF8EC" ${S1}/>
    <circle cx="136" cy="22" r="18" fill="#FDF8EC" ${S1}/>
    <circle cx="158" cy="26" r="12" fill="#FDF8EC" ${S1}/>
    <!-- Central Pillar & Overhead Oak Walking Beam -->
    <rect x="150" y="64" width="22" height="132" fill="#7A5033" ${S}/>
    <polygon points="48,26 268,62 264,78 44,42" fill="#8C5835" ${S}/>
    <circle cx="161" cy="54" r="8" fill="#D99B26" ${S}/>
    <!-- Piston Rod & Connecting Rod -->
    <line x1="62" y1="36" x2="62" y2="54" stroke="#1B1815" stroke-width="4"/>
    <line x1="252" y1="70" x2="252" y2="152" stroke="#1B1815" stroke-width="4.5"/>
    <!-- Large Cast-Iron Flywheel with Sun-and-Planet Gear -->
    <g transform="translate(248,152)">
      <circle cx="0" cy="0" r="48" fill="none" stroke="#1E3A5F" stroke-width="11"/>
      <circle cx="0" cy="0" r="53" fill="none" ${S}/>
      <circle cx="0" cy="0" r="42" fill="none" ${S1}/>
      ${[0, 45, 90, 135, 180, 225, 270, 315]
        .map(
          (a) =>
            `<line x1="0" y1="0" x2="${Math.cos((a * Math.PI) / 180) * 42}" y2="${Math.sin((a * Math.PI) / 180) * 42}" stroke="${INK}" stroke-width="3"/>`
        )
        .join('')}
      <circle cx="0" cy="0" r="11" fill="#D99B26" ${S}/>
    </g>
    `
  ),

  globo_montgolfier: wrapSvg(
    'globo_montgolfier',
    '#DCE7EE',
    `
    ${cloud(18, 56, 0.9)}
    ${cloud(230, 46, 0.85)}
    <!-- Versailles / Paris 1783 Palace Skyline -->
    <rect x="0" y="182" width="320" height="58" fill="#628F7C" ${S}/>
    <rect x="18" y="158" width="112" height="24" fill="#E8D5B0" ${S1}/>
    <polygon points="14,158 74,142 134,158" fill="#1E3A5F" ${S1}/>
    <rect x="210" y="162" width="94" height="20" fill="#E8D5B0" ${S1}/>
    <!-- Ornate Montgolfier Hot Air Balloon (1783) -->
    <g transform="translate(160,92)">
      <path d="M0 -76 C56 -76 62 -10 26 42 L-26 42 C-62 -10 -56 -76 0 -76 Z" fill="#1E3A5F" ${S}/>
      <!-- Gold Decorative Vertical Stripes & Equatorial Band -->
      <path d="M0 -76 C26 -72 28 -10 12 42 L-12 42 C-28 -10 -26 -72 0 -76 Z" fill="#D99B26" ${S1}/>
      <path d="M-47 -18 Q0 -6 47 -18 L44 -4 Q0 8 -44 -4 Z" fill="#C84630" ${S1}/>
      <!-- Golden Sun Emblems -->
      <circle cx="0" cy="-38" r="9" fill="#FDF8EC" ${S1}/>
      <circle cx="-30" cy="-36" r="6" fill="#D99B26" ${S1}/>
      <circle cx="30" cy="-36" r="6" fill="#D99B26" ${S1}/>
      <!-- Ropes & Gallery Basket -->
      <line x1="-22" y1="42" x2="-16" y2="62" stroke="${INK}" stroke-width="1.8"/>
      <line x1="22" y1="42" x2="16" y2="62" stroke="${INK}" stroke-width="1.8"/>
      <line x1="0" y1="42" x2="0" y2="62" stroke="${INK}" stroke-width="1.8"/>
      <rect x="-22" y="60" width="44" height="18" rx="3" fill="#8C5835" ${S}/>
      <rect x="-24" y="56" width="48" height="6" fill="#D99B26" ${S1}/>
    </g>
    <!-- Cheering 18th-century Parisian crowd -->
    ${[48, 86, 128, 186, 224, 264]
      .map(
        (x, i) => `
      <g transform="translate(${x},${200 + (i % 2) * 6})">
        <circle cx="8" cy="6" r="4.5" fill="#E9BE96" ${S1}/>
        <path d="M1 32 L4 12 L12 12 L15 32 Z" fill="${i % 2 === 0 ? '#C84630' : '#1E3A5F'}" ${S1}/>
        <path d="M2 3 L8 -1 L14 3 Z" fill="#1B1815"/>
      </g>`
      )
      .join('')}
    `
  ),

  revolucion_francesa: wrapSvg(
    'revolucion_francesa',
    '#EDE0C4',
    `
    <!-- Crisp Ligne Claire Smoke Plumes -->
    <circle cx="212" cy="48" r="24" fill="#FDF8EC" ${S1}/>
    <circle cx="242" cy="40" r="30" fill="#E8D5B0" ${S1}/>
    <circle cx="274" cy="54" r="22" fill="#FDF8EC" ${S1}/>
    <!-- Bastille Fortress Twin Medieval Stone Towers -->
    <g>
      <rect x="136" y="64" width="66" height="122" fill="#B79F7D" ${S}/>
      <rect x="202" y="76" width="52" height="110" fill="#A68D6A" ${S}/>
      <rect x="254" y="64" width="56" height="122" fill="#B79F7D" ${S}/>
      <!-- Battlements -->
      <rect x="132" y="54" width="74" height="14" fill="#D8C49E" ${S}/>
      <rect x="250" y="54" width="64" height="14" fill="#D8C49E" ${S}/>
      <!-- Arched Fortress Gate & Drawbridge -->
      <path d="M210 186 V142 A18 18 0 0 1 246 142 V186 Z" fill="#1B1815"/>
      <polygon points="204,186 252,186 266,204 190,204" fill="#7A5033" ${S}/>
    </g>
    <!-- Cobblestone Square -->
    <rect x="0" y="186" width="320" height="54" fill="#9AA1A8" ${S}/>
    <!-- Raised French Tricolor Flag (1789) -->
    <g>
      <line x1="88" y1="36" x2="88" y2="216" stroke="#5C3A21" stroke-width="4.5"/>
      <path d="M88 42 H118 V92 H88 Z" fill="#1E3A5F" ${S}/>
      <path d="M118 42 H148 V92 H118 Z" fill="#FDF8EC" ${S}/>
      <path d="M148 42 H178 V92 H148 Z" fill="#C84630" ${S}/>
    </g>
    <!-- Citizens in Foreground -->
    ${[34, 68, 114, 152]
      .map(
        (x, i) => `
      <g transform="translate(${x},${164 + (i % 2) * 8})">
        <circle cx="12" cy="10" r="6.5" fill="#E9BE96" ${S1}/>
        <path d="M4 58 L8 18 L18 18 L22 58 Z" fill="${i === 1 ? '#C84630' : i === 2 ? '#1E3A5F' : '#8C5835'}" ${S1}/>
        <path d="M5 7 Q12 0 19 7 Z" fill="#C84630"/>
      </g>`
      )
      .join('')}
    `
  ),

  vacuna_jenner: wrapSvg(
    'vacuna_jenner',
    '#DCE7EE',
    `
    <!-- Gloucestershire English Rural Cottage & Pasture (1796) -->
    <path d="M0 144 Q110 124 220 140 Q280 132 320 142 L320 240 L0 240 Z" fill="#628F7C" ${S}/>
    <rect x="206" y="76" width="96" height="68" fill="#E8D5B0" ${S}/>
    <polygon points="196,76 254,40 312,76" fill="#C84630" ${S}/>
    <rect x="242" y="108" width="20" height="36" fill="#7A5033" ${S1}/>
    <!-- Dairy Cow in background meadow -->
    <g transform="translate(128,128)">
      <ellipse cx="26" cy="18" rx="18" ry="10" fill="#FDF8EC" ${S1}/>
      <circle cx="18" cy="16" r="5" fill="#5C3A21"/>
      <circle cx="32" cy="20" r="4" fill="#5C3A21"/>
      <rect x="38" y="8" width="12" height="10" rx="3" fill="#FDF8EC" ${S1}/>
      <path d="M14 26 V38 M22 26 V38 M32 26 V38 M38 26 V38" stroke="${INK}" stroke-width="2.2"/>
    </g>
    <!-- Foreground Medical Bench & Glass Phials -->
    <rect x="18" y="176" width="92" height="64" fill="#8C5835" ${S}/>
    <rect x="34" y="148" width="14" height="28" rx="3" fill="#FDF8EC" ${S1}/>
    <rect x="34" y="160" width="14" height="16" fill="#D99B26"/>
    <rect x="56" y="154" width="12" height="22" rx="3" fill="#FDF8EC" ${S1}/>
    <rect x="56" y="164" width="12" height="12" fill="#3E6B5C"/>
    <!-- Dr. Edward Jenner attending young patient -->
    <g transform="translate(128,96)">
      <path d="M12 142 L20 50 L62 50 L68 142 Z" fill="#1E3A5F" ${S}/>
      <path d="M34 50 L46 50 L44 82 L36 82 Z" fill="#FDF8EC" ${S1}/>
      <circle cx="40" cy="30" r="14" fill="#E9BE96" ${S}/>
      <path d="M24 24 Q40 8 56 24" fill="#FDF8EC" ${S1}/>
      <path d="M58 64 L96 76" stroke="#1E3A5F" stroke-width="10" stroke-linecap="round"/>
      <path d="M58 64 L96 76" ${S1}/>
    </g>
    <!-- Seated Child -->
    <g transform="translate(216,132)">
      <rect x="14" y="54" width="44" height="54" fill="#7A5033" ${S1}/>
      <path d="M18 104 L22 36 L52 36 L56 104 Z" fill="#D99B26" ${S}/>
      <circle cx="37" cy="20" r="12" fill="#E9BE96" ${S}/>
      <path d="M26 16 Q37 4 48 16" fill="#5C3A21"/>
    </g>
    `
  ),

  piedra_rosetta: wrapSvg(
    'piedra_rosetta',
    '#F5ECD7',
    `
    <!-- Nile Delta Excavation Site (1799) -->
    <path d="M0 166 Q100 152 210 162 Q270 154 320 164 L320 240 L0 240 Z" fill="#DFC08B" ${S}/>
    <!-- Palm trees & fortress wall in background -->
    <rect x="14" y="128" width="76" height="38" fill="#E8D5B0" ${S1}/>
    <path d="M276 164 V104" stroke="#7A5033" stroke-width="6"/>
    <path d="M276 104 Q252 94 242 110 M276 104 Q298 90 310 106 M276 104 Q266 82 254 88 M276 104 Q292 80 302 88" stroke="#3E6B5C" stroke-width="4" stroke-linecap="round"/>
    <!-- Sandbags -->
    <ellipse cx="96" cy="204" rx="28" ry="12" fill="#D8C49E" ${S}/>
    <ellipse cx="228" cy="208" rx="30" ry="12" fill="#D8C49E" ${S}/>
    <!-- Hero Granodiorite Rosetta Stone with 3 Distinct Inscribed Registers -->
    <g>
      <path d="M104 38 L128 24 L208 28 L224 198 L194 212 L106 208 L94 128 Z" fill="#3B424A" ${S25}/>
      <path d="M196 28 L208 28 L224 198 L194 212 Z" fill="#2A3036"/>
      <!-- Dividing grooves between Hieroglyphic, Demotic, and Greek bands -->
      <line x1="102" y1="86" x2="210" y2="86" stroke="#D99B26" stroke-width="2.2"/>
      <line x1="98" y1="146" x2="214" y2="146" stroke="#D99B26" stroke-width="2.2"/>
      <!-- Band 1: Stylized Hieroglyphic Geometric Symbols -->
      <path d="M122 46 H194 M118 58 H196 M114 70 H198" stroke="#E8D5B0" stroke-width="3" stroke-dasharray="6 5 12 4"/>
      <!-- Band 2: Stylized Demotic Flowing Dashes -->
      <path d="M110 100 H202 M108 112 H200 M108 124 H204 M110 136 H196" stroke="#D8C49E" stroke-width="2.2" stroke-dasharray="14 4 8 4"/>
      <!-- Band 3: Stylized Classical Greek Register Lines -->
      <path d="M112 160 H202 M112 172 H200 M114 184 H198 M116 196 H192" stroke="#E8D5B0" stroke-width="2" stroke-dasharray="8 3"/>
    </g>
    `
  ),

  pila_volta: wrapSvg(
    'pila_volta',
    '#EDE0C4',
    `
    <!-- 1800 Como Laboratory Desk -->
    <rect x="0" y="182" width="320" height="58" fill="#7A5033" ${S}/>
    <rect x="0" y="182" width="320" height="9" fill="#9C6B46" ${S1}/>
    <!-- Wooden Base of Voltaic Pile -->
    <rect x="92" y="176" width="136" height="18" rx="3" fill="#5C3A21" ${S}/>
    <rect x="100" y="34" width="120" height="12" rx="3" fill="#5C3A21" ${S}/>
    <!-- Vertical Glass Support Rods -->
    <rect x="106" y="46" width="7" height="130" fill="#DCE7EE" ${S1}/>
    <rect x="207" y="46" width="7" height="130" fill="#DCE7EE" ${S1}/>
    <!-- Alternating Copper (Vermilion/Ochre) & Zinc (Slate) Discs with Brine Cloth -->
    ${Array.from({ length: 10 }, (_, i) => {
      const y = 162 - i * 12;
      const fill = i % 3 === 0 ? '#C84630' : i % 3 === 1 ? '#9AA1A8' : '#E8D5B0';
      return `<rect x="118" y="${y}" width="84" height="11" rx="2" fill="${fill}" ${S1}/>`;
    }).join('')}
    <!-- Brass Crown Cap -->
    <rect x="134" y="24" width="52" height="10" fill="#D99B26" ${S}/>
    <!-- Copper Wire Leads to Electric Spark -->
    <path d="M186 29 C248 29 266 78 258 118" fill="none" stroke="#C84630" stroke-width="3.5"/>
    <path d="M202 170 C248 170 264 152 260 132" fill="none" stroke="#1E3A5F" stroke-width="3.5"/>
    <!-- Crisp Ligne Claire Electric Spark Starburst -->
    <polygon points="258,108 264,120 278,118 268,128 276,140 262,134 254,146 252,132 238,132 250,122" fill="#E9BE5B" ${S}/>
    <!-- Glass Leyden Jar on Left -->
    <g transform="translate(26,118)">
      <rect x="6" y="14" width="38" height="54" rx="4" fill="#DCE7EE" ${S}/>
      <rect x="6" y="38" width="38" height="30" fill="#D99B26" ${S1}/>
      <line x1="25" y1="0" x2="25" y2="38" stroke="#D99B26" stroke-width="3"/>
      <circle cx="25" cy="0" r="5" fill="#D99B26" ${S1}/>
    </g>
    `
  ),

  locomotora_stephenson: wrapSvg(
    'locomotora_stephenson',
    '#DCE7EE',
    `
    <!-- Crisp Steam Plume Trail -->
    <circle cx="242" cy="40" r="18" fill="#FDF8EC" ${S1}/>
    <circle cx="212" cy="34" r="22" fill="#FDF8EC" ${S1}/>
    <circle cx="176" cy="36" r="16" fill="#FDF8EC" ${S1}/>
    <!-- Rainhill Countryside & Wooden Fence -->
    <path d="M0 162 Q100 144 210 156 Q275 148 320 158 L320 202 L0 202 Z" fill="#628F7C" ${S}/>
    <line x1="0" y1="184" x2="320" y2="184" stroke="#7A5033" stroke-width="4"/>
    <!-- Iron Rail Track Bed -->
    <rect x="0" y="198" width="320" height="42" fill="#B79F7D" ${S}/>
    <rect x="0" y="198" width="320" height="6" fill="#5B6770" ${S1}/>
    <!-- Coal Tender -->
    <rect x="34" y="144" width="66" height="40" fill="#8C5835" ${S}/>
    <path d="M40 144 Q66 126 94 144 Z" fill="#1B1815"/>
    <circle cx="52" cy="188" r="14" fill="#C84630" ${S}/>
    <circle cx="84" cy="188" r="14" fill="#C84630" ${S}/>
    <!-- Stephenson's Yellow-Ochre Rocket Steam Locomotive (1829) -->
    <g>
      <!-- Firebox & Cylindrical Yellow Boiler -->
      <rect x="114" y="114" width="42" height="64" fill="#1E3A5F" ${S}/>
      <rect x="156" y="118" width="96" height="48" rx="6" fill="#D99B26" ${S}/>
      <rect x="156" y="146" width="96" height="20" fill="#B8801C"/>
      <!-- Tall Crowned Smokestack -->
      <rect x="228" y="48" width="20" height="72" fill="#FDF8EC" ${S}/>
      <polygon points="222,48 254,48 248,58 228,58" fill="#1B1815"/>
      <!-- Diagonal Brass Cylinder & Piston -->
      <polygon points="154,124 198,158 190,170 146,136" fill="#C84630" ${S}/>
      <line x1="192" y1="164" x2="232" y2="184" stroke="${INK}" stroke-width="3.5"/>
      <!-- Large Front Driving Wheel & Rear Wheel -->
      <circle cx="232" cy="176" r="26" fill="#E8D5B0" ${S25}/>
      <circle cx="232" cy="176" r="20" fill="none" stroke="#C84630" stroke-width="3"/>
      <circle cx="232" cy="176" r="6" fill="#1B1815"/>
      <circle cx="136" cy="184" r="18" fill="#E8D5B0" ${S}/>
      <circle cx="136" cy="184" r="5" fill="#1B1815"/>
    </g>
    `
  ),

  origen_especies: wrapSvg(
    'origen_especies',
    '#DCE7EE',
    `
    <!-- Galápagos Volcanic Cove & HMS Beagle on Horizon -->
    <path d="M0 116 Q160 110 320 116 L320 176 L0 176 Z" fill="#1E3A5F" ${S1}/>
    <path d="M180 116 L218 66 L266 116 Z" fill="#5B6770" ${S}/>
    <!-- HMS Beagle brig silhouette -->
    <g transform="translate(232,80) scale(0.42)">
      <path d="M10 64 L110 64 L96 82 L22 82 Z" fill="#5C3A21" ${S}/>
      <rect x="34" y="16" width="28" height="42" fill="#FDF8EC" ${S}/>
      <rect x="68" y="22" width="26" height="36" fill="#FDF8EC" ${S}/>
    </g>
    <!-- Dark Volcanic Shore Foreground -->
    <path d="M0 156 Q120 144 218 164 L320 156 L320 240 L0 240 Z" fill="#B79F7D" ${S}/>
    <!-- Galápagos Giant Tortoise -->
    <g transform="translate(174,148)">
      <path d="M14 48 C16 14 78 14 84 48 Z" fill="#3E6B5C" ${S}/>
      <path d="M32 24 L48 22 L54 38 L28 38 Z" fill="#628F7C" ${S1}/>
      <path d="M78 40 L102 32 L106 42 L82 48" fill="#8C7454" ${S1}/>
      <rect x="22" y="48" width="12" height="16" rx="3" fill="#8C7454" ${S1}/>
      <rect x="64" y="48" width="12" height="16" rx="3" fill="#8C7454" ${S1}/>
    </g>
    <!-- Naturalist Field Sketchbook Showing Darwin's Finches -->
    <g transform="translate(16,96)">
      <rect x="0" y="0" width="144" height="122" rx="4" fill="#FDF8EC" ${S}/>
      <line x1="72" y1="0" x2="72" y2="122" stroke="${INK}" stroke-width="1.8"/>
      <!-- Finch 1 (Heavy Beak) -->
      <ellipse cx="32" cy="48" rx="16" ry="12" fill="#5B6770" ${S1}/>
      <polygon points="46,42 62,48 46,56" fill="#D99B26" ${S1}/>
      <circle cx="40" cy="44" r="2" fill="#1B1815"/>
      <!-- Finch 2 (Slender Beak) -->
      <ellipse cx="104" cy="48" rx="15" ry="11" fill="#8C5835" ${S1}/>
      <polygon points="118,45 136,48 118,52" fill="#D99B26" ${S1}/>
      <circle cx="111" cy="45" r="2" fill="#1B1815"/>
      <!-- Branching Evolutionary Tree Sketch -->
      <path d="M36 106 V86 M36 86 L20 74 M36 86 L54 74 M106 106 V84 M106 84 L88 74 M106 84 L124 72" stroke="#1E3A5F" stroke-width="2"/>
    </g>
    `
  ),

  tabla_periodica: wrapSvg(
    'tabla_periodica',
    '#EDE0C4',
    `
    <!-- St. Petersburg Chemistry Wall Chart (1869) -->
    <rect x="24" y="16" width="272" height="132" fill="#FDF8EC" ${S}/>
    <rect x="24" y="16" width="272" height="14" fill="#1E3A5F" ${S1}/>
    <!-- Structured Periodic Table Grid (Pure Color-Coded Cells, Zero Illegible Text) -->
    ${Array.from({ length: 9 }, (_, col) =>
      Array.from({ length: 4 }, (_, row) => {
        if (row === 0 && col > 0 && col < 8) return '';
        const color =
          col === 0
            ? '#C84630'
            : col === 8
              ? '#1E3A5F'
              : col === 1
                ? '#D99B26'
                : col >= 6
                  ? '#3E6B5C'
                  : '#E8D5B0';
        return `<rect x="${38 + col * 27}" y="${40 + row * 24}" width="23" height="20" fill="${color}" ${S1}/>`;
      }).join('')
    ).join('')}
    <!-- Wooden Chemistry Workbench -->
    <rect x="0" y="162" width="320" height="78" fill="#8C5835" ${S}/>
    <rect x="0" y="162" width="320" height="8" fill="#9C6B46" ${S1}/>
    <!-- Brass Analytical Balance Scale -->
    <g transform="translate(88,128)">
      <rect x="-26" y="72" width="52" height="10" fill="#5C3A21" ${S}/>
      <rect x="-4" y="18" width="8" height="54" fill="#D99B26" ${S1}/>
      <line x1="-42" y1="22" x2="42" y2="22" stroke="#D99B26" stroke-width="3.5"/>
      <path d="M-42 22 L-54 52 H-30 Z" fill="none" ${S1}/>
      <path d="M42 22 L30 52 H54 Z" fill="none" ${S1}/>
      <path d="M-56 52 Q-42 62 -28 52 Z" fill="#D99B26" ${S1}/>
      <path d="M28 52 Q42 62 56 52 Z" fill="#D99B26" ${S1}/>
    </g>
    <!-- Glass Retort & Reagent Flasks -->
    <g transform="translate(188,136)">
      <circle cx="28" cy="48" r="22" fill="#DCE7EE" ${S}/>
      <path d="M10 54 A20 20 0 0 0 46 54 Z" fill="#3E6B5C"/>
      <rect x="22" y="14" width="12" height="16" fill="#DCE7EE" ${S1}/>
      <polygon points="74,70 90,34 106,70" fill="#DCE7EE" ${S}/>
      <polygon points="80,70 90,48 100,70" fill="#C84630"/>
      <rect x="86" y="20" width="8" height="16" fill="#DCE7EE" ${S1}/>
    </g>
    `
  ),

  telefono_bell: wrapSvg(
    'telefono_bell',
    '#F5ECD7',
    `
    <!-- 1876 Boston Attic Workshop Wall & Desk -->
    <rect x="0" y="0" width="320" height="168" fill="#EDE0C4"/>
    <rect x="0" y="168" width="320" height="72" fill="#8C5835" ${S}/>
    <!-- Bell's Authentic Early Box Transmitter & Horn Mouthpiece -->
    <g transform="translate(128,96)">
      <rect x="22" y="28" width="76" height="62" rx="4" fill="#5C3A21" ${S}/>
      <rect x="30" y="36" width="60" height="46" fill="#7A5033" ${S1}/>
      <!-- Brass Speaker Cone -->
      <polygon points="22,42 -12,24 -12,78 22,60" fill="#D99B26" ${S}/>
      <ellipse cx="-12" cy="51" rx="8" ry="27" fill="#1B1815" ${S}/>
      <!-- Twin Brass Binding Posts -->
      <circle cx="44" cy="24" r="5" fill="#D99B26" ${S1}/>
      <circle cx="76" cy="24" r="5" fill="#D99B26" ${S1}/>
    </g>
    <!-- Galvanic Battery Jar Right -->
    <g transform="translate(248,128)">
      <rect x="0" y="12" width="44" height="52" rx="4" fill="#DCE7EE" ${S}/>
      <rect x="2" y="34" width="40" height="28" fill="#1E3A5F"/>
      <rect x="12" y="4" width="6" height="42" fill="#C84630" ${S1}/>
      <rect x="26" y="4" width="6" height="42" fill="#9AA1A8" ${S1}/>
    </g>
    <!-- Coiled Copper Transmission Wire & Sound Waves -->
    <path d="M204 120 Q232 96 262 132" fill="none" stroke="#C84630" stroke-width="2.5"/>
    <path d="M98 134 Q86 147 98 160 M84 124 Q68 147 84 170" fill="none" stroke="#1E3A5F" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Inventor in 1876 Waistcoat speaking into Horn -->
    <g transform="translate(18,74)">
      <path d="M0 166 L10 64 L66 64 L74 166 Z" fill="#1E3A5F" ${S}/>
      <path d="M26 64 L48 64 L44 102 L30 102 Z" fill="#FDF8EC" ${S1}/>
      <circle cx="40" cy="36" r="18" fill="#E9BE96" ${S}/>
      <path d="M22 30 Q36 10 58 26 Q46 18 28 24 Z" fill="#1B1815"/>
      <path d="M36 46 Q48 56 56 44 Q46 64 32 54 Z" fill="#1B1815"/>
    </g>
    `
  ),

  bombilla_edison: wrapSvg(
    'bombilla_edison',
    '#162B42',
    `
    <!-- Warm Editorial Radiant Halo behind Edison's Bulb (Flat Concentric Bands, Zero Blur) -->
    <circle cx="160" cy="96" r="92" fill="#1E3A5F"/>
    <circle cx="160" cy="96" r="68" fill="#335C85"/>
    <circle cx="160" cy="96" r="48" fill="#D99B26" fill-opacity="0.35"/>
    <!-- Crisp Ligne Claire Light Rays -->
    ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
      .map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 160 + Math.cos(rad) * 56;
        const y1 = 96 + Math.sin(rad) * 56;
        const x2 = 160 + Math.cos(rad) * 86;
        const y2 = 96 + Math.sin(rad) * 86;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#E9BE5B" stroke-width="2.5" stroke-linecap="round"/>`;
      })
      .join('')}
    <!-- Menlo Park Wooden Lab Table -->
    <rect x="0" y="192" width="320" height="48" fill="#5C3A21" ${S}/>
    <!-- Authentic 1879 Hand-Blown Glass Bulb with Top Glass Tip & Wooden Mount -->
    <g>
      <path d="M160 28 C164 28 164 38 172 44 C200 54 206 96 184 128 L178 156 H142 L136 128 C114 96 120 54 148 44 C156 38 156 28 160 28 Z" fill="#FDF8EC" fill-opacity="0.92" ${S25}/>
      <!-- Glowing Carbon Horseshoe Filament -->
      <path d="M148 154 V118 C148 76 172 76 172 118 V154" fill="none" stroke="#C84630" stroke-width="4" stroke-linecap="round"/>
      <path d="M148 154 V118 C148 76 172 76 172 118 V154" fill="none" stroke="#E9BE5B" stroke-width="2" stroke-linecap="round"/>
      <!-- Brass Clamps & Turned Walnut Base -->
      <rect x="136" y="156" width="48" height="16" rx="2" fill="#D99B26" ${S}/>
      <rect x="112" y="172" width="96" height="24" rx="4" fill="#8C5835" ${S}/>
      <circle cx="126" cy="184" r="4" fill="#D99B26" ${S1}/>
      <circle cx="194" cy="184" r="4" fill="#D99B26" ${S1}/>
    </g>
    `
  ),

  cine_lumiere: wrapSvg(
    'cine_lumiere',
    '#162B42',
    `
    <!-- Salon Indien Screening Room Wall & Screen Frame (1895) -->
    <rect x="0" y="0" width="320" height="184" fill="#1E3A5F"/>
    <!-- Framed Projection Screen on Right -->
    <rect x="156" y="24" width="144" height="106" fill="#FDF8EC" ${S25}/>
    <!-- Vintage Train Arriving at La Ciotat on Screen -->
    <path d="M162 126 L224 72 L294 72 L294 126 Z" fill="#D8C49E"/>
    <polygon points="212,118 264,58 294,76 266,126" fill="#5B6770" ${S1}/>
    <circle cx="244" cy="96" r="12" fill="#1B1815"/>
    <circle cx="244" cy="96" r="4" fill="#E9BE5B"/>
    <!-- Sharp Flat Cone of Projector Light -->
    <polygon points="94,106 156,28 156,126" fill="#E9BE5B" fill-opacity="0.32"/>
    <!-- Lumière Wooden Box Cinématographe on Tripod Left -->
    <g transform="translate(24,84)">
      <line x1="42" y1="48" x2="22" y2="140" stroke="#5C3A21" stroke-width="4"/>
      <line x1="42" y1="48" x2="64" y2="140" stroke="#5C3A21" stroke-width="4"/>
      <rect x="14" y="8" width="54" height="42" rx="3" fill="#8C5835" ${S}/>
      <rect x="68" y="18" width="14" height="14" fill="#D99B26" ${S1}/>
      <circle cx="38" cy="0" r="12" fill="#1B1815" ${S1}/>
      <circle cx="38" cy="0" r="4" fill="#D99B26"/>
      <!-- Hand Crank -->
      <line x1="40" y1="30" x2="26" y2="44" stroke="#D99B26" stroke-width="3"/>
    </g>
    <!-- Silhouetted Belle Époque Audience Rows -->
    <rect x="0" y="184" width="320" height="56" fill="#112238" ${S}/>
    ${[124, 166, 210, 254, 290]
      .map(
        (x, i) => `
      <g transform="translate(${x},${162 + (i % 2) * 6})">
        <circle cx="14" cy="14" r="10" fill="#1B1815"/>
        ${i % 2 === 0 ? `<rect x="6" y="-4" width="16" height="12" fill="#1B1815"/><rect x="2" y="6" width="24" height="3" fill="#1B1815"/>` : `<ellipse cx="14" cy="6" rx="16" ry="5" fill="#C84630" ${S1}/>`}
        <path d="M0 54 C2 28 26 28 28 54 Z" fill="${i % 2 === 0 ? '#1B1815' : '#335C85'}" ${S1}/>
      </g>`
      )
      .join('')}
    `
  ),

  rayos_x: wrapSvg(
    'rayos_x',
    '#EDE0C4',
    `
    <!-- 1895 Würzburg Physics Bench -->
    <rect x="0" y="176" width="320" height="64" fill="#7A5033" ${S}/>
    <!-- Crookes Cathode-Ray Glass Tube on Wooden Stand Left -->
    <g transform="translate(20,76)">
      <rect x="22" y="92" width="54" height="10" fill="#5C3A21" ${S}/>
      <rect x="44" y="42" width="10" height="50" fill="#8C5835" ${S1}/>
      <path d="M12 36 Q48 8 92 22 L92 50 Q48 64 12 36 Z" fill="#DCE7EE" ${S}/>
      <path d="M36 28 L88 26 L88 46 L36 44 Z" fill="#3E6B5C" fill-opacity="0.35"/>
      <line x1="0" y1="36" x2="26" y2="36" stroke="#D99B26" stroke-width="3.5"/>
    </g>
    <!-- Crisp Radiographic Beam -->
    <polygon points="112,96 176,42 176,174 112,126" fill="#628F7C" fill-opacity="0.22"/>
    <!-- Iconic 1895 Radiographic Plate (Hand Bones & Wedding Ring) -->
    <g transform="translate(174,26)">
      <rect x="0" y="0" width="122" height="162" rx="4" fill="#112238" ${S25}/>
      <rect x="8" y="8" width="106" height="146" fill="#1E3A5F" ${S1}/>
      <!-- Stylized Skeletal Hand Silhouette -->
      <g stroke="#FDF8EC" stroke-linecap="round">
        <!-- Palm & Wrist -->
        <rect x="44" y="98" width="34" height="36" rx="8" fill="#DCE7EE" fill-opacity="0.22" stroke-width="2"/>
        <!-- Metacarpals & Fingers -->
        <line x1="46" y1="112" x2="36" y2="54" stroke-width="5"/>
        <line x1="56" y1="108" x2="52" y2="36" stroke-width="5"/>
        <line x1="66" y1="108" x2="68" y2="32" stroke-width="5"/>
        <line x1="76" y1="112" x2="84" y2="48" stroke-width="5"/>
        <line x1="80" y1="120" x2="96" y2="82" stroke-width="5"/>
      </g>
      <!-- Famous Wedding Ring on Ring Finger -->
      <ellipse cx="78" cy="76" rx="7" ry="4" fill="none" stroke="#E9BE5B" stroke-width="3"/>
    </g>
    `
  ),

  vuelo_wright: wrapSvg(
    'vuelo_wright',
    '#DCE7EE',
    `
    ${cloud(26, 40, 0.9)}
    ${cloud(214, 34, 0.85)}
    <!-- Kitty Hawk Coastal Sand Dunes (1903) -->
    <path d="M0 166 Q90 144 190 162 Q264 148 320 164 L320 240 L0 240 Z" fill="#DFC08B" ${S}/>
    <!-- Wooden Launch Monorail Track -->
    <line x1="12" y1="214" x2="296" y2="196" stroke="#7A5033" stroke-width="6"/>
    <line x1="12" y1="214" x2="296" y2="196" stroke="${INK}" stroke-width="1.5"/>
    <!-- Authentic Wright Flyer I Biplane Airborne -->
    <g transform="translate(52,58) rotate(-5)">
      <!-- Rear Rudder & Tail Booms -->
      <rect x="196" y="34" width="22" height="30" fill="#FDF8EC" ${S1}/>
      <line x1="154" y1="36" x2="206" y2="44" stroke="#7A5033" stroke-width="2"/>
      <line x1="154" y1="62" x2="206" y2="56" stroke="#7A5033" stroke-width="2"/>
      <!-- Upper & Lower Muslin Wings -->
      <polygon points="34,26 172,18 184,32 46,40" fill="#FDF8EC" ${S}/>
      <polygon points="28,58 166,50 178,64 40,72" fill="#F5ECD7" ${S}/>
      <!-- Spruce Interplane Struts -->
      ${[50, 82, 114, 146, 168]
        .map((x) => `<line x1="${x}" y1="32" x2="${x - 6}" y2="62" stroke="#7A5033" stroke-width="2.4"/>`)
        .join('')}
      <!-- Orville lying prone on lower wing -->
      <ellipse cx="96" cy="56" rx="16" ry="5" fill="#1E3A5F" ${S1}/>
      <circle cx="80" cy="54" r="4.5" fill="#E9BE96" ${S1}/>
      <!-- Forward Biplane Elevator Canard -->
      <rect x="0" y="54" width="28" height="7" fill="#FDF8EC" ${S1}/>
      <rect x="2" y="66" width="28" height="7" fill="#FDF8EC" ${S1}/>
      <line x1="16" y1="58" x2="46" y2="58" stroke="#7A5033" stroke-width="2"/>
      <!-- Twin Skids -->
      <path d="M16 80 L118 76" stroke="#5C3A21" stroke-width="3"/>
    </g>
    <!-- Wilbur Running Along Wingtip on Dunes -->
    <g transform="translate(226,158)">
      <circle cx="14" cy="8" r="6" fill="#E9BE96" ${S1}/>
      <path d="M8 6 H20" stroke="#1B1815" stroke-width="3"/>
      <path d="M10 15 L20 15 L22 38 L6 38 Z" fill="#1E3A5F" ${S1}/>
      <path d="M10 38 L2 58 M18 38 L28 54" stroke="#1B1815" stroke-width="3.5"/>
    </g>
    `
  ),

  teoria_relatividad: wrapSvg(
    'teoria_relatividad',
    '#162B42',
    `
    <!-- Stylized Spacetime Curvature Grid in Prussian Night Sky -->
    <g stroke="#537BA3" stroke-width="1.2" fill="none">
      <path d="M0 36 Q160 72 320 36"/>
      <path d="M0 72 Q160 112 320 72"/>
      <path d="M0 108 Q160 144 320 108"/>
      <path d="M64 0 Q82 76 64 152"/>
      <path d="M160 0 V152"/>
      <path d="M256 0 Q238 76 256 152"/>
    </g>
    <!-- Crisp Golden Light Ray Bending Around Sun Disk -->
    <circle cx="160" cy="64" r="24" fill="#D99B26" ${S}/>
    <path d="M14 50 Q160 104 306 50" fill="none" stroke="#E9BE5B" stroke-width="3" stroke-dasharray="9 5"/>
    <!-- Bern Zytglogge Clock Tower Silhouette (1905) -->
    <g transform="translate(212,72)">
      <rect x="16" y="42" width="52" height="104" fill="#E8D5B0" ${S}/>
      <polygon points="10,42 42,0 74,42" fill="#C84630" ${S}/>
      <circle cx="42" cy="74" r="17" fill="#1E3A5F" ${S}/>
      <circle cx="42" cy="74" r="13" fill="#FDF8EC" ${S1}/>
      <line x1="42" y1="74" x2="42" y2="64" stroke="${INK}" stroke-width="2.5"/>
      <line x1="42" y1="74" x2="50" y2="78" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- Bern Street & Vintage 1905 Tramcar -->
    <rect x="0" y="182" width="320" height="58" fill="#9AA1A8" ${S}/>
    <line x1="0" y1="214" x2="320" y2="214" stroke="#1B1815" stroke-width="2.5"/>
    <g transform="translate(28,126)">
      <rect x="0" y="20" width="136" height="62" rx="8" fill="#3E6B5C" ${S}/>
      <rect x="0" y="20" width="136" height="12" rx="4" fill="#FDF8EC" ${S1}/>
      ${[14, 42, 70, 98].map((x) => `<rect x="${x}" y="36" width="22" height="22" rx="2" fill="#E9BE5B" ${S1}/>`).join('')}
      <line x1="68" y1="20" x2="96" y2="0" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="34" cy="86" r="8" fill="#1B1815"/>
      <circle cx="104" cy="86" r="8" fill="#1B1815"/>
    </g>
    `
  ),

  canal_panama: wrapSvg(
    'canal_panama',
    '#DCE7EE',
    `
    ${cloud(30, 38, 0.85)}
    <!-- Lush Tropical Panamanian Hills -->
    <path d="M0 112 Q70 72 130 108 L130 144 L0 144 Z" fill="#3E6B5C" ${S}/>
    <path d="M190 108 Q250 68 320 102 L320 144 L190 144 Z" fill="#3E6B5C" ${S}/>
    <!-- Perspective Canal Water Channel -->
    <polygon points="118,108 202,108 272,240 48,240" fill="#1E3A5F" ${S}/>
    <!-- Massive Concrete Miraflores Lock Walls -->
    <polygon points="0,118 118,108 62,240 0,240" fill="#D8C49E" ${S}/>
    <polygon points="202,108 320,118 320,240 258,240" fill="#D8C49E" ${S}/>
    <!-- Steel Miter Lock Gates -->
    <polygon points="88,168 160,180 160,210 78,198" fill="#5B6770" ${S}/>
    <polygon points="232,168 160,180 160,210 242,198" fill="#465058" ${S}/>
    <!-- Electric Towing Mule Locomotive on Left Concrete Track -->
    <g transform="translate(26,154)">
      <rect x="0" y="10" width="44" height="22" rx="4" fill="#D99B26" ${S}/>
      <rect x="10" y="2" width="24" height="12" fill="#FDF8EC" ${S1}/>
      <line x1="44" y1="18" x2="112" y2="14" stroke="${INK}" stroke-width="1.8"/>
    </g>
    <!-- Steamship SS Ancon transiting the Lock (1914) -->
    <g transform="translate(114,88)">
      <polygon points="16,58 76,58 84,84 8,84" fill="#C84630" ${S}/>
      <rect x="22" y="34" width="48" height="24" fill="#FDF8EC" ${S}/>
      <rect x="34" y="14" width="24" height="20" fill="#FDF8EC" ${S1}/>
      <rect x="40" y="0" width="12" height="16" fill="#1B1815"/>
      <rect x="40" y="5" width="12" height="4" fill="#D99B26"/>
    </g>
    `
  ),

  guernica_picasso: wrapSvg(
    'guernica_picasso',
    '#EDE0C4',
    `
    <!-- 1937 Paris Loft Studio Timber Beams & Floor -->
    <rect x="0" y="0" width="320" height="186" fill="#E8D5B0"/>
    <rect x="0" y="184" width="320" height="56" fill="#8C5835" ${S}/>
    <!-- Monumental Stretched Monochrome Cubist-Inspired Anti-War Mural Canvas -->
    <g transform="translate(20,24)">
      <rect x="0" y="0" width="280" height="142" fill="#2A3036" ${S25}/>
      <!-- Angular Editorial Cubist Geometric Composition (Original Tribute) -->
      <polygon points="14,132 76,34 128,132" fill="#FDF8EC" ${S}/>
      <polygon points="88,132 146,24 198,132" fill="#9AA1A8" ${S}/>
      <polygon points="168,132 224,42 266,132" fill="#5B6770" ${S}/>
      <!-- Hanging Lightbulb / Sun Eye Symbol -->
      <ellipse cx="140" cy="36" rx="22" ry="12" fill="#FDF8EC" ${S}/>
      <circle cx="140" cy="36" r="6" fill="#1B1815"/>
      <!-- Angular Broken Sword / Dove Silhouette -->
      <polygon points="108,82 144,68 168,86 130,96" fill="#FDF8EC" ${S1}/>
      <line x1="26" y1="62" x2="254" y2="112" stroke="${INK}" stroke-width="2"/>
    </g>
    <!-- Studio Wooden Stepladder & Paint Cans -->
    <g transform="translate(248,144)">
      <line x1="12" y1="0" x2="2" y2="82" stroke="#5C3A21" stroke-width="4"/>
      <line x1="40" y1="0" x2="50" y2="82" stroke="#5C3A21" stroke-width="4"/>
      <line x1="9" y1="20" x2="43" y2="20" stroke="#5C3A21" stroke-width="3"/>
      <line x1="6" y1="42" x2="46" y2="42" stroke="#5C3A21" stroke-width="3"/>
      <line x1="3" y1="64" x2="49" y2="64" stroke="#5C3A21" stroke-width="3"/>
    </g>
    <rect x="42" y="182" width="24" height="28" fill="#FDF8EC" ${S}/>
    <rect x="74" y="186" width="22" height="24" fill="#5B6770" ${S}/>
    `
  ),

  estructura_adn: wrapSvg(
    'estructura_adn',
    '#F5ECD7',
    `
    <!-- 1953 Cavendish Laboratory Bench & Lightbox -->
    <rect x="0" y="184" width="320" height="56" fill="#8C5835" ${S}/>
    <!-- X-Ray Diffraction Photo 51 Lightbox on Left -->
    <g transform="translate(22,42)">
      <rect x="0" y="0" width="96" height="114" rx="4" fill="#1E3A5F" ${S}/>
      <rect x="10" y="10" width="76" height="94" fill="#FDF8EC" ${S1}/>
      <!-- Iconic Photo 51 Cross Pattern -->
      <circle cx="48" cy="57" r="30" fill="none" stroke="#1B1815" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="26" y1="35" x2="70" y2="79" stroke="#1B1815" stroke-width="3" stroke-dasharray="6 4"/>
      <line x1="70" y1="35" x2="26" y2="79" stroke="#1B1815" stroke-width="3" stroke-dasharray="6 4"/>
    </g>
    <!-- Physical Brass-and-Steel Double Helix Molecular Model on Retort Stand -->
    <g transform="translate(152,18)">
      <!-- Retort Stand -->
      <rect x="26" y="168" width="92" height="12" fill="#5B6770" ${S}/>
      <rect x="68" y="8" width="8" height="160" fill="#9AA1A8" ${S1}/>
      <!-- Base-Pair Horizontal Metal Plates -->
      ${[30, 52, 74, 96, 118, 140]
        .map((y, idx) => {
          const halfW = idx % 2 === 0 ? 44 : 26;
          return `<line x1="${72 - halfW}" y1="${y}" x2="${72 + halfW}" y2="${y}" stroke="${INK}" stroke-width="3.5"/>
                  <rect x="${72 - halfW + 10}" y="${y - 4}" width="${halfW - 12}" height="8" fill="${idx % 2 === 0 ? '#D99B26' : '#3E6B5C'}" ${S1}/>
                  <rect x="${74}" y="${y - 4}" width="${halfW - 12}" height="8" fill="${idx % 2 === 0 ? '#C84630' : '#1E3A5F'}" ${S1}/>`;
        })
        .join('')}
      <!-- Twin Helical Ribbons -->
      <path d="M28 18 C28 56 116 56 116 96 C116 136 28 136 28 164" fill="none" stroke="#C84630" stroke-width="7" stroke-linecap="round"/>
      <path d="M116 18 C116 56 28 56 28 96 C28 136 116 136 116 164" fill="none" stroke="#1E3A5F" stroke-width="7" stroke-linecap="round"/>
      <path d="M28 18 C28 56 116 56 116 96 C116 136 28 136 28 164" fill="none" ${S1}/>
      <path d="M116 18 C116 56 28 56 28 96 C28 136 116 136 116 164" fill="none" ${S1}/>
    </g>
    `
  ),

  sputnik_1: wrapSvg(
    'sputnik_1',
    '#112238',
    `
    <!-- Crisp Starfield -->
    ${[
      [34, 28], [86, 46], [142, 24], [214, 34], [278, 22], [292, 78], [46, 98], [244, 114],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#FDF8EC"/>`)
      .join('')}
    <!-- Curved Sunlit Horizon Limb of Earth -->
    <path d="M-20 240 Q160 144 340 240 Z" fill="#1E3A5F" ${S}/>
    <path d="M-20 240 Q160 156 340 240 Z" fill="#335C85"/>
    <path d="M44 218 Q106 190 172 204 Q142 232 62 240 Z" fill="#628F7C" ${S1}/>
    <path d="M-20 232 Q160 138 340 232" fill="none" stroke="#DCE7EE" stroke-width="4"/>
    <!-- Sputnik 1 Satellite with 4 Swept-Back Whip Antennas (1957) -->
    <g transform="translate(132,96)">
      <!-- Radio Pulse Arcs -->
      <path d="M-54 -22 A48 48 0 0 0 -54 22 M-70 -32 A64 64 0 0 0 -70 32" fill="none" stroke="#E9BE5B" stroke-width="2.2" stroke-linecap="round"/>
      <!-- 4 Swept Whip Antennas -->
      <line x1="20" y1="-20" x2="152" y2="-62" stroke="#FDF8EC" stroke-width="3"/>
      <line x1="26" y1="-8" x2="162" y2="-16" stroke="#FDF8EC" stroke-width="3"/>
      <line x1="26" y1="8" x2="158" y2="28" stroke="#FDF8EC" stroke-width="3"/>
      <line x1="18" y1="20" x2="138" y2="64" stroke="#FDF8EC" stroke-width="3"/>
      <!-- Polished Aluminum Sphere -->
      <circle cx="0" cy="0" r="34" fill="#DCE7EE" ${S25}/>
      <path d="M-24 24 A34 34 0 0 0 34 0 A30 30 0 0 1 -24 24 Z" fill="#9AA1A8"/>
      <path d="M-34 0 H34" stroke="${INK}" stroke-width="2"/>
      <circle cx="-12" cy="-12" r="7" fill="#FDF8EC"/>
    </g>
    `
  ),

  arpanet_mensaje: wrapSvg(
    'arpanet_mensaje',
    '#EDE0C4',
    `
    <!-- 1969 UCLA Computer Room Floor & Acoustic Wall -->
    <rect x="0" y="0" width="320" height="176" fill="#E8D5B0"/>
    <rect x="0" y="176" width="320" height="64" fill="#B79F7D" ${S}/>
    <!-- Honeywell DDP-516 IMP Mainframe Cabinet (Prussian Blue & Cream) -->
    <g transform="translate(24,26)">
      <rect x="0" y="0" width="128" height="164" rx="4" fill="#1E3A5F" ${S25}/>
      <rect x="10" y="12" width="108" height="44" fill="#FDF8EC" ${S1}/>
      <!-- Neat Banks of Indicator Lights & Toggle Switches -->
      ${[20, 34, 48, 62, 76, 90, 104]
        .map(
          (x, i) =>
            `<circle cx="${x}" cy="26" r="3.5" fill="${i % 2 === 0 ? '#C84630' : '#D99B26'}" ${S1}/><rect x="${x - 2}" y="38" width="4" height="10" fill="#1B1815"/>`
        )
        .join('')}
      <!-- Dual Magnetic Tape Reels -->
      <rect x="10" y="64" width="108" height="58" fill="#DCE7EE" ${S1}/>
      <circle cx="40" cy="93" r="19" fill="#5B6770" ${S}/>
      <circle cx="40" cy="93" r="6" fill="#FDF8EC"/>
      <circle cx="88" cy="93" r="19" fill="#5B6770" ${S}/>
      <circle cx="88" cy="93" r="6" fill="#FDF8EC"/>
      <!-- Lower Ventilation Louvers -->
      <path d="M18 134 H110 M18 142 H110 M18 150 H110" stroke="#537BA3" stroke-width="2.5"/>
    </g>
    <!-- Data Cable Linking IMP to Mechanical Teletype Terminal -->
    <path d="M152 152 C174 152 176 186 198 184" fill="none" stroke="#C84630" stroke-width="4"/>
    <!-- Teletype Terminal with Continuous Paper Roll -->
    <g transform="translate(184,92)">
      <rect x="10" y="34" width="102" height="72" rx="4" fill="#D8C49E" ${S}/>
      <polygon points="10,66 112,66 122,94 0,94" fill="#9AA1A8" ${S}/>
      <!-- Paper Roll Rising with Geometric Data Lines -->
      <path d="M26 38 L30 -4 L92 -4 L96 38 Z" fill="#FDF8EC" ${S}/>
      <path d="M38 10 H82 M38 20 H70 M38 30 H62" stroke="#1E3A5F" stroke-width="2.5"/>
      <!-- Keyboard Rows -->
      <path d="M16 74 H104 M12 82 H108" stroke="${INK}" stroke-width="4" stroke-dasharray="6 4"/>
    </g>
    `
  ),

  world_wide_web: wrapSvg(
    'world_wide_web',
    '#DCE7EE',
    `
    <!-- CERN Office Window Overlooking Swiss Alps (1989) -->
    <rect x="0" y="0" width="320" height="168" fill="#EDE0C4"/>
    <rect x="176" y="16" width="126" height="106" fill="#DCE7EE" ${S}/>
    <polygon points="178,120 216,58 252,120" fill="#537BA3" ${S1}/>
    <polygon points="228,120 268,48 300,120" fill="#1E3A5F" ${S1}/>
    <polygon points="205,76 216,58 227,76" fill="#FDF8EC"/>
    <polygon points="256,68 268,48 279,68" fill="#FDF8EC"/>
    <!-- Modern Desk -->
    <rect x="0" y="168" width="320" height="72" fill="#D8C49E" ${S}/>
    <!-- Authentic 1989 Black Cube NeXT Workstation Monitor -->
    <g transform="translate(36,52)">
      <!-- Monitor Chassis -->
      <rect x="0" y="0" width="136" height="108" rx="5" fill="#2A3036" ${S25}/>
      <rect x="12" y="12" width="112" height="82" fill="#FDF8EC" ${S1}/>
      <!-- Hypertext Browser UI Wireframe (Zero Text, Clear Linked Document Nodes) -->
      <rect x="12" y="12" width="112" height="14" fill="#1E3A5F"/>
      <rect x="20" y="34" width="52" height="8" fill="#C84630"/>
      <path d="M20 50 H92 M20 60 H110 M20 70 H84 M20 80 H64" stroke="#5B6770" stroke-width="2.5"/>
      <line x1="20" y1="82" x2="64" y2="82" stroke="#1E3A5F" stroke-width="2"/>
      <!-- Stand & Keyboard -->
      <polygon points="48,108 88,108 98,124 38,124" fill="#1B1815"/>
      <polygon points="10,132 132,132 142,150 0,150" fill="#2A3036" ${S}/>
      <path d="M16 140 H124" stroke="#9AA1A8" stroke-width="3" stroke-dasharray="7 4"/>
    </g>
    <!-- Iconic Black NeXT Cube Tower & Global Hypertext Node Accent -->
    <rect x="192" y="124" width="66" height="66" rx="3" fill="#1B1815" ${S}/>
    <rect x="202" y="136" width="46" height="6" fill="#5B6770"/>
    <!-- Global Network Symbol Floating Cleanly Top Right -->
    <g transform="translate(268,162)">
      <circle cx="0" cy="0" r="24" fill="#D99B26" ${S}/>
      <ellipse cx="0" cy="0" rx="11" ry="24" fill="none" ${S1}/>
      <line x1="-24" y1="0" x2="24" y2="0" ${S1}/>
    </g>
    `
  ),
};

// High-craft Ligne Claire First-Person Illustrated Tabletop Surface 2.0 (16:9, 1440x810)
const TABLE_SURFACE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 810" width="1440" height="810" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="risoFelt" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.1" fill="#0B1826" fill-opacity="0.28"/>
      <circle cx="10" cy="10" r="0.9" fill="#537BA3" fill-opacity="0.14"/>
    </pattern>
    <radialGradient id="tableLight" cx="50%" cy="46%" r="60%">
      <stop offset="0%" stop-color="#23446A" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0B1826" stop-opacity="0.58"/>
    </radialGradient>
  </defs>
  <!-- Surrounding Studio Warm Desk Background -->
  <rect x="0" y="0" width="1440" height="810" fill="#2A1C12"/>
  <!-- Outer Sculpted Walnut Tabletop Perspective Frame -->
  <polygon points="72,22 1368,22 1432,796 8,796" fill="#6E4629" stroke="#1B1815" stroke-width="6" stroke-linejoin="round"/>
  <!-- Woodgrain Ligne Claire Lines on Frame -->
  <g stroke="#472B17" stroke-width="2" stroke-opacity="0.65">
    <line x1="120" y1="36" x2="1320" y2="36"/>
    <line x1="88" y1="774" x2="1352" y2="774"/>
    <line x1="36" y1="180" x2="22" y2="660"/>
    <line x1="1404" y1="180" x2="1418" y2="660"/>
  </g>
  <!-- Hammered Brass Corner Plates -->
  <polygon points="72,22 162,22 146,56 96,56 76,120 46,120" fill="#D99B26" stroke="#1B1815" stroke-width="3.5" stroke-linejoin="round"/>
  <polygon points="1368,22 1278,22 1294,56 1344,56 1364,120 1394,120" fill="#D99B26" stroke="#1B1815" stroke-width="3.5" stroke-linejoin="round"/>
  <polygon points="8,796 112,796 124,756 64,756 50,694 18,694" fill="#D99B26" stroke="#1B1815" stroke-width="3.5" stroke-linejoin="round"/>
  <polygon points="1432,796 1328,796 1316,756 1376,756 1390,694 1422,694" fill="#D99B26" stroke="#1B1815" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Inner Recessed Prussian Blue Editorial Felt Playing Surface -->
  <polygon points="116,66 1324,66 1374,748 66,748" fill="#162B42" stroke="#1B1815" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="116,66 1324,66 1374,748 66,748" fill="url(#risoFelt)"/>
  <polygon points="116,66 1324,66 1374,748 66,748" fill="url(#tableLight)"/>
  <!-- Subtle Cream Editorial Inlay Border -->
  <polygon points="138,86 1302,86 1348,728 92,728" fill="none" stroke="#E8D5B0" stroke-width="2" stroke-opacity="0.24"/>
  <!-- Subtle Compass Rose Center Table Emblem (Low-Contrast, Never Distracts From Cards) -->
  <g transform="translate(720,405)" opacity="0.11" stroke="#F5ECD7" fill="none">
    <circle cx="0" cy="0" r="142" stroke-width="2"/>
    <circle cx="0" cy="0" r="118" stroke-width="1.5" stroke-dasharray="8 8"/>
    <polygon points="0,-136 16,-16 136,0 16,16 0,136 -16,16 -136,0 -16,-16" stroke-width="2"/>
  </g>
</svg>
`;

fs.mkdirSync(OUT_CARDS, { recursive: true });
fs.mkdirSync(OUT_UI, { recursive: true });

let count = 0;
for (const [id, svg] of Object.entries(CARDS_SVG)) {
  fs.writeFileSync(path.join(OUT_CARDS, `${id}.svg`), svg, 'utf8');
  count++;
}

fs.writeFileSync(path.join(OUT_UI, 'table_surface_2.svg'), TABLE_SURFACE_SVG, 'utf8');
console.log(`Generated ${count} standalone Ligne Claire card SVGs + table_surface_2.svg.`);
