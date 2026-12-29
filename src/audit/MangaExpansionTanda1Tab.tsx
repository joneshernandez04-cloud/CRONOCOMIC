import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Grid2x2,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

interface Tanda1Rubric {
  eventRecognition: number;
  characterFidelity: number;
  composition: number;
  legibility136x102: number;
  mangaCoherence: number;
  technicalQuality: number;
  average: number;
}

interface Tanda1CardEntry {
  order: number;
  cardId: string;
  illustrationId: string;
  franchise: 'Dragon Ball' | 'One Piece';
  title: string;
  description: string;
  year: number;
  calendarLabel: string;
  nativeDateLabel: string;
  webpKB: number;
  webpBytes: number;
  inkDensityPct: number;
  goldPct: number;
  webpSha256: string;
  attempts: number;
  notes?: string;
  rejectedSummary?: string;
  rubric: Tanda1Rubric;
}

const DEV_ASSET_BASE = '/__dev/manga-expansion-tanda1';

const TANDA1_CARDS: readonly Tanda1CardEntry[] = [
  {
    order: 1,
    cardId: 'db_bulma_meets_goku',
    illustrationId: 'manga_db_bulma_meets_goku',
    franchise: 'Dragon Ball',
    title: 'Bulma conoce a Goku e inicia la búsqueda de las Dragon Balls',
    description:
      'Una joven inventora encuentra a un niño de fuerza extraordinaria en el Monte Paoz y lo convence de viajar juntos tras las siete esferas legendarias.',
    year: 749,
    calendarLabel: 'Era Age',
    nativeDateLabel: 'Age 749, septiembre 1',
    webpKB: 293.5,
    webpBytes: 300522,
    inkDensityPct: 34.0,
    goldPct: 0.43,
    webpSha256: 'e95c4147ede75bda28e3117b9cda4ee0b9423727fe1251844ee72ecd3725b0c3',
    attempts: 1,
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 5,
      technicalQuality: 5,
      average: 5.0,
    },
  },
  {
    order: 2,
    cardId: 'db_tenshinhan_budokai_victory',
    illustrationId: 'manga_db_tenshinhan_budokai_victory',
    franchise: 'Dragon Ball',
    title: 'Tenshinhan vence en el 22.º Torneo de Artes Marciales',
    description:
      'Los discípulos de las escuelas Tortuga y Grulla chocan en el tatami mundial hasta una final reñida contra Goku que decide el título por un instante.',
    year: 753,
    calendarLabel: 'Era Age',
    nativeDateLabel: 'Age 753, mayo 7',
    webpKB: 287.8,
    webpBytes: 294752,
    inkDensityPct: 28.6,
    goldPct: 0.34,
    webpSha256: 'df9eda5e16414cf19dd38b0fb36b1f6b0ad7e742f302b3611e4d562a98ed176f',
    attempts: 1,
    notes: 'Emblema canónico diminuto de la Escuela Tortuga en el gi de Goku; cero carteles ni texto flotante.',
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 5,
      technicalQuality: 4,
      average: 4.83,
    },
  },
  {
    order: 3,
    cardId: 'db_raditz_arrives_earth',
    illustrationId: 'manga_db_raditz_arrives_earth',
    franchise: 'Dragon Ball',
    title: 'Raditz llega a la Tierra y revela el origen saiyajin de Goku',
    description:
      'Una cápsula espacial aterriza con un guerrero desconocido que secuestra al pequeño Gohan y obliga a Goku y Piccolo a forjar una alianza inesperada.',
    year: 761,
    calendarLabel: 'Era Age',
    nativeDateLabel: 'Age 761, octubre 12',
    webpKB: 341.2,
    webpBytes: 349412,
    inkDensityPct: 35.8,
    goldPct: 0.35,
    webpSha256: '40ae9747030203ec941dfa2ab29008484d044eef6dfe6fdc5b6c58dc326be8ca',
    attempts: 2,
    rejectedSummary: 'R1 descartada por doble cola anatómica; corregida en v2 con cola única limpia y cápsula dentro del cráter.',
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 5,
      technicalQuality: 5,
      average: 5.0,
    },
  },
  {
    order: 4,
    cardId: 'db_cell_games_climax',
    illustrationId: 'manga_db_cell_games_climax',
    franchise: 'Dragon Ball',
    title: 'Desenlace de los Cell Games y triunfo de Gohan sobre Cell',
    description:
      'En el cuadrilátero construido por el bioandroide perfecto, el joven hijo de Goku desata un poder oculto y supera al enemigo en un choque decisivo.',
    year: 767,
    calendarLabel: 'Era Age',
    nativeDateLabel: 'Age 767, mayo 26',
    webpKB: 351.6,
    webpBytes: 359992,
    inkDensityPct: 33.5,
    goldPct: 0.34,
    webpSha256: '8b3cf2c3cc023676d16cbeab8905cae7fb4859c5bfbc57923249d05f7c79b91e',
    attempts: 4,
    rejectedSummary:
      '3 descartes archivados (R1 composición plana, R2 marco negro interno, R3 onomatopeyas katakana) → resuelto en v4 full-bleed y libre de texto.',
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 5,
      technicalQuality: 5,
      average: 5.0,
    },
  },
  {
    order: 5,
    cardId: 'op_roger_execution',
    illustrationId: 'manga_op_roger_execution',
    franchise: 'One Piece',
    title: 'Ejecución de Gol D. Roger y comienzo de la Gran Era Pirata',
    description:
      'Desde el patíbulo de Loguetown, el Rey de los Piratas desafía al mundo a encontrar su tesoro oculto y lanza a miles de navegantes hacia el mar.',
    year: 1500,
    calendarLabel: 'Kaienreki',
    nativeDateLabel: 'Kaienreki 1500, septiembre',
    webpKB: 298.7,
    webpBytes: 305908,
    inkDensityPct: 30.2,
    goldPct: 0.48,
    webpSha256: '165ccee30b8b6df0ef2fee0edc0d3fdbd9d5a2494e4711e8caaffb045ef4a66d',
    attempts: 1,
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 5,
      technicalQuality: 5,
      average: 5.0,
    },
  },
  {
    order: 6,
    cardId: 'op_ace_sets_sail',
    illustrationId: 'manga_op_ace_sets_sail',
    franchise: 'One Piece',
    title: 'Portgas D. Ace zarpa de Isla Dawn hacia el mar',
    description:
      'Al cumplir la mayoría de edad prometida entre hermanos, el joven pirata abandona su isla natal antes que Luffy para fundar su propia tripulación.',
    year: 1519,
    calendarLabel: 'Kaienreki',
    nativeDateLabel: 'Kaienreki 1519',
    webpKB: 330.0,
    webpBytes: 337924,
    inkDensityPct: 28.0,
    goldPct: 0.53,
    webpSha256: '674856166a3040e831fefd9681d30c1bb4a308c0ca5e0f41a052d30c9e6da40e',
    attempts: 1,
    notes: 'Relleno ocre suave en la copa del sombrero vaquero (oro/ocre medido total: 0,53 % ≤ 3,5 %).',
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 4,
      technicalQuality: 5,
      average: 4.83,
    },
  },
  {
    order: 7,
    cardId: 'op_luffy_sets_sail',
    illustrationId: 'manga_op_luffy_sets_sail',
    franchise: 'One Piece',
    title: 'Luffy parte de Villa Foosha para ser el Rey de los Piratas',
    description:
      'Con su sombrero de paja y el poder de la fruta Gomu Gomu, un muchacho solitario se hace a la mar en un pequeño bote rumbo al Grand Line.',
    year: 1522,
    calendarLabel: 'Kaienreki',
    nativeDateLabel: 'Kaienreki 1522, aproximadamente febrero',
    webpKB: 329.5,
    webpBytes: 337396,
    inkDensityPct: 27.1,
    goldPct: 0.21,
    webpSha256: '19b76c1325b21d032b597d91f15b206c90340c9565b150e06db42ecfdc4eb936',
    attempts: 1,
    notes: 'Borde superior claro correspondiente a cielo abierto continuo en papel crema (FULL_BLEED_OK).',
    rubric: {
      eventRecognition: 5,
      characterFidelity: 5,
      composition: 5,
      legibility136x102: 5,
      mangaCoherence: 5,
      technicalQuality: 5,
      average: 5.0,
    },
  },
];

type Tanda1ViewMode = 'cards' | 'contacts' | 'size136';
type FranchiseFilter = 'all' | 'Dragon Ball' | 'One Piece';

export const MangaExpansionTanda1Tab: React.FC = () => {
  const [viewMode, setViewMode] = useState<Tanda1ViewMode>('cards');
  const [franchiseFilter, setFranchiseFilter] = useState<FranchiseFilter>('all');
  const [selectedCard, setSelectedCard] = useState<Tanda1CardEntry | null>(null);
  const [copiedManifest, setCopiedManifest] = useState(false);

  const visibleCards = useMemo(() => {
    if (franchiseFilter === 'all') return TANDA1_CARDS;
    return TANDA1_CARDS.filter((c) => c.franchise === franchiseFilter);
  }, [franchiseFilter]);

  const handleCopyManifest = async () => {
    try {
      const resp = await fetch(`${DEV_ASSET_BASE}/manifest_tanda_1.json`);
      const text = await resp.text();
      await navigator.clipboard.writeText(text);
      setCopiedManifest(true);
      window.setTimeout(() => setCopiedManifest(false), 2200);
    } catch {
      const fallback = JSON.stringify(TANDA1_CARDS, null, 2);
      await navigator.clipboard.writeText(fallback).catch(() => {});
      setCopiedManifest(true);
      window.setTimeout(() => setCopiedManifest(false), 2200);
    }
  };

  return (
    <div className="space-y-5">
      {/* Staging Isolation Banner & Controls */}
      <section className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#D4A017] rounded-md p-4 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-code font-extrabold uppercase tracking-wider px-2 py-0.5 bg-[#111111] text-[#E8C15A] rounded-xs inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>STAGING AISLADO · NO INTEGRADO EN PARTIDAS</span>
              </span>
              <span className="text-[10px] font-code font-extrabold uppercase px-2 py-0.5 bg-[#E7F5EC] text-[#1B4332] border border-[#2D6A4F] rounded-xs inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Mazo activo congelado en 72 · 74/74 SHA-256 OK</span>
              </span>
            </div>
            <h2 className="text-base font-extrabold text-[#111111]">
              Producción Artística 1.0 — Tanda piloto 1/4: Dragon Ball (4) y One Piece (3)
            </h2>
            <p className="text-xs text-[#111111]/75">
              7/7 ilustraciones WebP q85 · 1200×900 sRGB (2,18 MB totales, media 318,9 KB) · Oro
              medido 0,21 %–0,53 % (límite ≤ 3,5 %) · Rúbrica QA media{' '}
              <strong className="font-code text-[#111111]">4,95 / 5,00</strong>.
            </p>
          </div>

          {/* One-Click Export Bar for ChatGPT Review */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`${DEV_ASSET_BASE}/qa_sheets/tanda1_7_full_qa.png`}
              download="tanda1_7_full_qa.png"
              className="text-[11px] font-extrabold px-2.5 py-1.5 rounded-xs border-2 border-[#111111] bg-[#E8C15A] text-[#111111] hover:bg-[#DFB548] transition-colors inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Hoja completa PNG</span>
            </a>
            <a
              href={`${DEV_ASSET_BASE}/qa_sheets/tanda1_7_136x102_qa.png`}
              download="tanda1_7_136x102_qa.png"
              className="text-[11px] font-extrabold px-2.5 py-1.5 rounded-xs border-2 border-[#111111] bg-[#FAF3DE] text-[#111111] hover:bg-[#F3E5BE] transition-colors inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Hoja 136×102 PNG</span>
            </a>
            <a
              href={`${DEV_ASSET_BASE}/manifest_tanda_1.json`}
              download="manifest_tanda_1.json"
              className="text-[11px] font-extrabold px-2.5 py-1.5 rounded-xs border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#EFECE6] transition-colors inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Manifiesto JSON</span>
            </a>
            <button
              type="button"
              onClick={handleCopyManifest}
              className="text-[11px] font-extrabold px-2.5 py-1.5 rounded-xs border-2 border-[#111111] bg-[#111111] text-[#FAF9F6] hover:bg-[#262626] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedManifest ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#E8C15A]" />
                  <span>JSON copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar manifiesto</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* View Mode + Franchise Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#111111]/15">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`text-xs font-extrabold px-3 py-1.5 rounded-xs border-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                  : 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>7 Cartas WebP q85</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('size136')}
              className={`text-xs font-extrabold px-3 py-1.5 rounded-xs border-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'size136'
                  ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                  : 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Tamaño real 136×102 px</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('contacts')}
              className={`text-xs font-extrabold px-3 py-1.5 rounded-xs border-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'contacts'
                  ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                  : 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Hojas de contacto QA (2)</span>
            </button>
          </div>

          {viewMode === 'cards' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'Dragon Ball', 'One Piece'] as const).map((fr) => (
                <button
                  key={fr}
                  type="button"
                  onClick={() => setFranchiseFilter(fr)}
                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xs border-2 cursor-pointer transition-colors ${
                    franchiseFilter === fr
                      ? 'bg-[#E8C15A] text-[#111111] border-[#111111]'
                      : 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]'
                  }`}
                >
                  {fr === 'all' ? 'Todas (7)' : fr === 'Dragon Ball' ? 'Dragon Ball (4)' : 'One Piece (3)'}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* VIEW 1: 7-CARD FULL WEBP GRID */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleCards.map((card) => (
            <button
              key={card.cardId}
              type="button"
              onClick={() => setSelectedCard(card)}
              className="group text-left bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#111111] hover:shadow-[4px_4px_0_#D4A017] hover:-translate-y-0.5 transition-all rounded-md overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="w-full aspect-[4/3] border-b-2 border-[#111111] overflow-hidden bg-[#18181B]">
                <img
                  src={`${DEV_ASSET_BASE}/webp_q85/${card.illustrationId}.webp`}
                  alt={card.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center block"
                />
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-code font-extrabold uppercase tracking-wider mb-1">
                    <span className="text-[#8A6300]">
                      #{card.order} · {card.franchise}
                    </span>
                    <span className="px-1.5 py-0.5 bg-[#E7F5EC] text-[#1B4332] border border-[#2D6A4F]/50 rounded-xs">
                      {card.rubric.average.toFixed(2)}/5
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#111111] leading-snug">
                    {card.title}
                  </h3>
                  <p className="font-code text-[10px] text-[#111111]/60 truncate mt-1">
                    {card.illustrationId}.webp
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#111111]/15">
                  <div className="flex items-center justify-between gap-1 text-[11px] font-code">
                    <span className="font-extrabold px-1.5 py-0.5 bg-[#E8C15A] text-[#111111] border border-[#111111] rounded-xs">
                      Año {card.year}
                    </span>
                    <span className="font-bold text-[#111111]/70 truncate">
                      {card.calendarLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[10px] font-code text-[#111111]/70">
                    <span>
                      1200×900 · {card.webpKB.toFixed(1)} KB
                    </span>
                    <span>
                      Oro {card.goldPct.toFixed(2)}% · Tinta {card.inkDensityPct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* VIEW 2: EXACT NATIVE 136x102 PX CARD-SIZE PREVIEW TABLE */}
      {viewMode === 'size136' && (
        <section className="bg-[#18181B] border-2 border-[#111111] shadow-[4px_4px_0_#D4A017] rounded-md p-6 space-y-5 text-[#FAF9F6]">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#E8C15A]">
              Auditoría de legibilidad a tamaño real de carta en mesa (136 × 102 px exactos)
            </h3>
            <p className="text-xs text-[#FAF9F6]/75">
              Renderizado 1:1 con las previsualizaciones Lanczos nativas junto a las dos referencias
              doradas de v1.2.0 para comprobar contraste, silueta y continuidad de colección.
            </p>
          </div>

          <div className="flex flex-wrap items-start justify-center gap-6">
            {TANDA1_CARDS.map((card) => (
              <button
                key={card.cardId}
                type="button"
                onClick={() => setSelectedCard(card)}
                className="flex flex-col items-center gap-2 p-2.5 bg-[#232327] border border-[#FAF9F6]/20 hover:border-[#E8C15A] rounded transition-colors cursor-pointer"
              >
                <div className="w-[136px] h-[102px] border border-[#FAF9F6]/40 overflow-hidden bg-black shrink-0">
                  <img
                    src={`${DEV_ASSET_BASE}/previews_136x102/${card.illustrationId}_136x102.png`}
                    alt={card.title}
                    width={136}
                    height={102}
                    className="w-[136px] h-[102px] block"
                  />
                </div>
                <div className="w-[136px] text-center space-y-0.5">
                  <p className="text-[10px] font-code font-extrabold text-[#E8C15A]">
                    #{card.order} · {card.franchise}
                  </p>
                  <p className="text-[10px] font-bold text-[#FAF9F6]/90 line-clamp-2 leading-tight">
                    {card.title}
                  </p>
                </div>
              </button>
            ))}

            {/* Golden Style References side-by-side */}
            {[
              {
                label: 'REF A · Only Yesterday (v1.2.0)',
                file: 'ref_only_yesterday_136x102.png',
              },
              {
                label: 'REF B · Gundam 00 (v1.2.0)',
                file: 'ref_gundam_00_136x102.png',
              },
            ].map((ref) => (
              <div
                key={ref.file}
                className="flex flex-col items-center gap-2 p-2.5 bg-[#111111] border border-[#D4A017]/70 rounded"
              >
                <div className="w-[136px] h-[102px] border border-[#D4A017] overflow-hidden bg-black shrink-0">
                  <img
                    src={`${DEV_ASSET_BASE}/previews_136x102/${ref.file}`}
                    alt={ref.label}
                    width={136}
                    height={102}
                    className="w-[136px] h-[102px] block"
                  />
                </div>
                <p className="w-[136px] text-center text-[10px] font-code font-extrabold text-[#D4A017] leading-tight">
                  {ref.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* VIEW 3: BOTH QA CONTACT SHEETS (FULL + 136x102) */}
      {viewMode === 'contacts' && (
        <div className="space-y-6">
          <section className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#111111] rounded-md p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider">
                  Hoja de contacto 1 — Resolución completa QA (7 Tanda 1 + 2 Referencias Doradas)
                </h3>
                <p className="text-xs text-[#111111]/70 font-code">
                  tanda1_7_full_qa.png · Clic derecho o botón para guardar y adjuntar en ChatGPT
                </p>
              </div>
              <a
                href={`${DEV_ASSET_BASE}/qa_sheets/tanda1_7_full_qa.png`}
                download="tanda1_7_full_qa.png"
                className="text-xs font-extrabold px-3 py-1.5 rounded-xs border-2 border-[#111111] bg-[#E8C15A] text-[#111111] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PNG</span>
              </a>
            </div>
            <div className="border-2 border-[#111111] rounded overflow-hidden bg-[#18181B]">
              <img
                src={`${DEV_ASSET_BASE}/qa_sheets/tanda1_7_full_qa.png`}
                alt="Hoja de contacto QA completa — Tanda 1 y referencias doradas"
                className="w-full h-auto block"
              />
            </div>
          </section>

          <section className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#111111] rounded-md p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider">
                  Hoja de contacto 2 — Previsualización nativa 136 × 102 px
                </h3>
                <p className="text-xs text-[#111111]/70 font-code">
                  tanda1_7_136x102_qa.png · Escala nativa 1:1 en carta
                </p>
              </div>
              <a
                href={`${DEV_ASSET_BASE}/qa_sheets/tanda1_7_136x102_qa.png`}
                download="tanda1_7_136x102_qa.png"
                className="text-xs font-extrabold px-3 py-1.5 rounded-xs border-2 border-[#111111] bg-[#E8C15A] text-[#111111] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PNG</span>
              </a>
            </div>
            <div className="border-2 border-[#111111] rounded overflow-auto bg-[#18181B] p-4 flex justify-center">
              <img
                src={`${DEV_ASSET_BASE}/qa_sheets/tanda1_7_136x102_qa.png`}
                alt="Hoja de contacto QA 136x102 px — Tanda 1 y referencias doradas"
                className="max-w-full h-auto block"
              />
            </div>
          </section>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedCard && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/85 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[6px_6px_0_#D4A017] rounded-lg max-w-[700px] w-full p-4 sm:p-5 space-y-4 my-auto text-[#111111]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#111111]/15 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-code font-extrabold uppercase px-2 py-0.5 bg-[#111111] text-[#E8C15A] rounded-xs">
                    Tanda piloto 1/4 · #{selectedCard.order}
                  </span>
                  <span className="text-[10px] font-code font-extrabold uppercase px-2 py-0.5 bg-[#E7F5EC] text-[#1B4332] border border-[#2D6A4F] rounded-xs inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>QA {selectedCard.rubric.average.toFixed(2)}/5 · FULL_BLEED_OK</span>
                  </span>
                </div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A6300]">
                  {selectedCard.franchise} · ID: {selectedCard.cardId}
                </p>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#111111] mt-0.5">
                  {selectedCard.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="p-1.5 rounded bg-[#111111] text-[#E8C15A] border border-[#111111] cursor-pointer shrink-0"
                aria-label="Cerrar detalle de carta piloto"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full aspect-[4/3] border-2 border-[#111111] rounded overflow-hidden bg-[#18181B]">
              <img
                src={`${DEV_ASSET_BASE}/webp_q85/${selectedCard.illustrationId}.webp`}
                alt={selectedCard.title}
                className="w-full h-full object-cover block"
              />
            </div>

            {/* 136x102 Native Preview + Key Metrics */}
            <div className="bg-[#EFECE6] border-2 border-[#111111]/25 rounded-md p-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-[136px] h-[102px] border-2 border-[#111111] overflow-hidden bg-black shrink-0 shadow-[2px_2px_0_#111111]">
                  <img
                    src={`${DEV_ASSET_BASE}/previews_136x102/${selectedCard.illustrationId}_136x102.png`}
                    alt={`${selectedCard.title} 136x102`}
                    width={136}
                    height={102}
                    className="w-[136px] h-[102px] block"
                  />
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-extrabold uppercase text-[10px] text-[#8A6300]">
                    Tamaño real en carta (136×102 px)
                  </p>
                  <p className="font-code text-[11px] font-bold">
                    Año: <strong>{selectedCard.year}</strong> · {selectedCard.calendarLabel}
                  </p>
                  <p className="font-code text-[11px] text-[#111111]/75">
                    Fecha: {selectedCard.nativeDateLabel}
                  </p>
                  <p className="font-code text-[11px] text-[#111111]/75">
                    WebP q85: <strong>{selectedCard.webpKB.toFixed(1)} KB</strong> ({selectedCard.webpBytes.toLocaleString('es-ES')} B)
                  </p>
                </div>
              </div>

              <a
                href={`${DEV_ASSET_BASE}/webp_q85/${selectedCard.illustrationId}.webp`}
                download={`${selectedCard.illustrationId}.webp`}
                className="text-xs font-extrabold px-3 py-2 rounded-xs border-2 border-[#111111] bg-[#E8C15A] text-[#111111] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar WebP</span>
              </a>
            </div>

            <p className="text-sm leading-relaxed text-[#111111]/90">{selectedCard.description}</p>

            {/* 6-criterion QA Rubric */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-code">
              <div className="bg-[#F5F2EB] border border-[#111111]/20 rounded px-2.5 py-1.5">
                Reconocimiento: <strong>{selectedCard.rubric.eventRecognition}/5</strong>
              </div>
              <div className="bg-[#F5F2EB] border border-[#111111]/20 rounded px-2.5 py-1.5">
                Personajes: <strong>{selectedCard.rubric.characterFidelity}/5</strong>
              </div>
              <div className="bg-[#F5F2EB] border border-[#111111]/20 rounded px-2.5 py-1.5">
                Composición: <strong>{selectedCard.rubric.composition}/5</strong>
              </div>
              <div className="bg-[#F5F2EB] border border-[#111111]/20 rounded px-2.5 py-1.5">
                Legib. 136×102: <strong>{selectedCard.rubric.legibility136x102}/5</strong>
              </div>
              <div className="bg-[#F5F2EB] border border-[#111111]/20 rounded px-2.5 py-1.5">
                Coherencia MANGA: <strong>{selectedCard.rubric.mangaCoherence}/5</strong>
              </div>
              <div className="bg-[#F5F2EB] border border-[#111111]/20 rounded px-2.5 py-1.5">
                Calidad técnica: <strong>{selectedCard.rubric.technicalQuality}/5</strong>
              </div>
            </div>

            {(selectedCard.rejectedSummary || selectedCard.notes) && (
              <div className="bg-[#FAF3DE] border border-[#D4A017] rounded px-3 py-2 text-xs space-y-1">
                {selectedCard.rejectedSummary && (
                  <p>
                    <strong>Iteraciones ({selectedCard.attempts}):</strong> {selectedCard.rejectedSummary}
                  </p>
                )}
                {selectedCard.notes && (
                  <p>
                    <strong>Nota de auditoría:</strong> {selectedCard.notes}
                  </p>
                )}
              </div>
            )}

            <div className="bg-[#111111] text-[#FAF9F6] rounded px-3 py-2 font-code text-[10px] space-y-0.5 break-all">
              <div>
                <span className="text-[#E8C15A]">illustrationId:</span> {selectedCard.illustrationId} · Oro {selectedCard.goldPct.toFixed(2)}% · Tinta {selectedCard.inkDensityPct.toFixed(1)}%
              </div>
              <div>
                <span className="text-[#E8C15A]">SHA-256:</span> {selectedCard.webpSha256}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
