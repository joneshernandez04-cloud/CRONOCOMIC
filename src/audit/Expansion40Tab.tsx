import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Expand,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CardCategory } from '../../shared/types';
import { CATEGORY_META } from '../components/ComicArtwork';
import { ComicCard } from '../components/ComicCard';
import { VISUAL_AUDIT_CARDS } from './visualAuditData';
import {
  CERTAINTY_LABELS,
  EXPANSION_40_BATCH_TITLES,
  EXPANSION_40_CARDS,
  type Expansion40CardItem,
} from './expansion40Data';

interface Expansion40TabProps {
  captureMode: boolean;
  onEnterCaptureMode: () => void;
  onExitCaptureMode: () => void;
}

type CaptureScope = 'new_36' | 'all_72';

const SCORE_LABELS: { key: keyof Expansion40CardItem['scores']; label: string }[] = [
  { key: 'identificacion', label: 'Identificación inmediata' },
  { key: 'protagonismo', label: 'Protagonismo del objeto' },
  { key: 'dibujo', label: 'Calidad de dibujo' },
  { key: 'composicion', label: 'Composición y encuadre' },
  { key: 'fidelidad', label: 'Fidelidad histórica' },
  { key: 'ligneClaire', label: 'Estilo Ligne Claire' },
  { key: 'legibilidad', label: 'Legibilidad 136×102 px' },
  { key: 'coherenciaCromatica', label: 'Coherencia cromática' },
];

export const Expansion40Tab: React.FC<Expansion40TabProps> = ({
  captureMode,
  onEnterCaptureMode,
  onExitCaptureMode,
}) => {
  const [batchFilter, setBatchFilter] = useState<'all' | 1 | 2 | 3 | 4 | 5 | 6>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CardCategory>('all');
  const [captureScope, setCaptureScope] = useState<CaptureScope>('new_36');
  const [selected, setSelected] = useState<Expansion40CardItem | null>(null);

  const filtered = useMemo(() => {
    return EXPANSION_40_CARDS.filter((card) => {
      if (batchFilter !== 'all' && card.batch !== batchFilter) return false;
      if (categoryFilter !== 'all' && card.category !== categoryFilter) return false;
      return true;
    });
  }, [batchFilter, categoryFilter]);

  const stats = useMemo(() => {
    const avg =
      EXPANSION_40_CARDS.reduce((sum, c) => sum + c.average, 0) / EXPANSION_40_CARDS.length;
    const corrected = EXPANSION_40_CARDS.filter((c) => c.status === 'corregida_aprobada').length;
    return {
      totalNew: EXPANSION_40_CARDS.length,
      totalCatalog: VISUAL_AUDIT_CARDS.length + EXPANSION_40_CARDS.length,
      avg: avg.toFixed(2),
      corrected,
    };
  }, []);

  const enterCapture = (scope: CaptureScope) => {
    setCaptureScope(scope);
    onEnterCaptureMode();
  };

  // MODO CAPTURA: Clean contact sheet (36 nuevas o 72 colección completa)
  if (captureMode) {
    const isAll72 = captureScope === 'all_72';
    return (
      <div className="min-h-screen bg-[#F3EFE6] px-4 sm:px-6 py-4 space-y-4">
        <div className="max-w-[1640px] mx-auto flex flex-wrap items-center justify-between gap-3 border-b border-[#1B1815]/20 pb-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1E3A5F]">
              CRONOCOMIC 4.0 · MODO CAPTURA EDITORIAL (DEV)
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1B1815]">
              {isAll72
                ? 'Colección Completa — 72 Cartas (36 Originales Congeladas + 36 Expansión 4.0)'
                : 'Expansión 4.0 — 36 Nuevas Cartas Raster Ligne Claire (6 Tandas)'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCaptureScope(isAll72 ? 'new_36' : 'all_72')}
              className="px-3 py-1.5 rounded text-xs font-extrabold bg-[#1E3A5F] text-[#FDF8EC] cursor-pointer"
            >
              {isAll72 ? 'Ver solo 36 nuevas' : 'Ver colección completa (72)'}
            </button>
            <button
              type="button"
              onClick={onExitCaptureMode}
              className="px-3 py-1.5 rounded text-xs font-extrabold bg-[#1B1815] text-[#FDF8EC] cursor-pointer"
            >
              Salir de captura
            </button>
          </div>
        </div>

        <div className="max-w-[1640px] mx-auto grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-9 gap-2.5">
          {isAll72 &&
            VISUAL_AUDIT_CARDS.map((orig, idx) => (
              <div
                key={`orig-${orig.id}`}
                className="bg-[#FDF8EC] border border-[#1B1815]/40 rounded p-1.5 flex flex-col gap-1"
              >
                <div className="w-full aspect-[4/3] border border-[#1B1815] overflow-hidden bg-[#F5ECD7]">
                  <img
                    src={orig.assetUrl}
                    alt={orig.title}
                    loading="lazy"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <p className="text-[9px] font-extrabold text-[#1B1815] leading-tight line-clamp-2">
                  #{idx + 1} · {orig.title}
                </p>
                <span className="text-[8px] font-code uppercase text-[#1E3A5F]">
                  3.0 · {orig.resourceType === 'raster' ? 'JPG' : 'SVG'}
                </span>
              </div>
            ))}

          {EXPANSION_40_CARDS.map((card) => (
            <div
              key={`new-${card.id}`}
              className="bg-[#FDF8EC] border border-[#1B1815]/60 rounded p-1.5 flex flex-col gap-1"
            >
              <div className="w-full aspect-[4/3] border border-[#1B1815] overflow-hidden bg-[#F5ECD7]">
                <img
                  src={card.assetUrl}
                  alt={card.title}
                  loading="lazy"
                  className="w-full h-full object-cover block"
                />
              </div>
              <p className="text-[9px] font-extrabold text-[#1B1815] leading-tight line-clamp-2">
                {isAll72 ? `#${36 + card.order}` : `T${card.batch}·#${card.order}`} · {card.title}
              </p>
              <span className="text-[8px] font-code uppercase text-[#3E6B5C]">
                4.0 · {card.referenceYearLabel}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      {/* Executive Summary Banner */}
      <div className="bg-white border border-[#1B1815]/25 rounded-md p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#3E6B5C]">
              <ShieldCheck className="w-4 h-4" />
              <span>CRONOCOMIC 4.0 · EXPANSIÓN HISTÓRICA DEL MAZO (6 TANDAS · 36 NUEVAS RASTER)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B1815]">
              Catálogo Global de {stats.totalCatalog} Cartas (36 Congeladas 3.0 + {stats.totalNew} Nuevas 4.0 · 55 por partida)
            </h2>
            <p className="text-sm text-[#1B1815]/75 leading-relaxed">
              Las 36 láminas nuevas fueron generadas en 6 tandas consecutivas bajo Biblia Artística 2.3, inspeccionadas visualmente una por una a resolución completa y evaluadas a tamaño carta (136×102 px). Cada partida selecciona aleatoriamente 55 cartas únicas del catálogo global de 72 (incluyendo semilla inicial, manos y mazo de robo).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => enterCapture('new_36')}
              className="px-3.5 py-2 rounded-md bg-[#1E3A5F] text-[#FDF8EC] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#162B42]"
            >
              <Camera className="w-4 h-4" />
              <span>MODO CAPTURA — 36 NUEVAS</span>
            </button>
            <button
              type="button"
              onClick={() => enterCapture('all_72')}
              className="px-3.5 py-2 rounded-md bg-[#E9BE5B] text-[#1B1815] border border-[#1B1815] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#DFB14B]"
            >
              <Camera className="w-4 h-4" />
              <span>MODO CAPTURA — COLECCIÓN COMPLETA (72)</span>
            </button>
          </div>
        </div>

        {/* Honest Production Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
          <div className="bg-[#FAF8F4] border border-[#1B1815]/15 rounded p-3">
            <p className="text-[10px] font-bold uppercase text-[#1B1815]/60">Generadas</p>
            <p className="text-2xl font-extrabold font-code text-[#1B1815]">{stats.totalNew} / 36</p>
          </div>
          <div className="bg-[#FAF8F4] border border-[#1B1815]/15 rounded p-3">
            <p className="text-[10px] font-bold uppercase text-[#1B1815]/60">Inspeccionadas</p>
            <p className="text-2xl font-extrabold font-code text-[#1E3A5F]">{stats.totalNew} / 36</p>
          </div>
          <div className="bg-[#FAF8F4] border border-[#1B1815]/15 rounded p-3">
            <p className="text-[10px] font-bold uppercase text-[#1B1815]/60">Corregidas (v2)</p>
            <p className="text-2xl font-extrabold font-code text-[#9E5A14]">{stats.corrected}</p>
          </div>
          <div className="bg-[#FAF8F4] border border-[#1B1815]/15 rounded p-3">
            <p className="text-[10px] font-bold uppercase text-[#1B1815]/60">Aprobadas</p>
            <p className="text-2xl font-extrabold font-code text-[#3E6B5C]">{stats.totalNew} / 36</p>
          </div>
          <div className="bg-[#FAF8F4] border border-[#1B1815]/15 rounded p-3">
            <p className="text-[10px] font-bold uppercase text-[#1B1815]/60">Media artística</p>
            <p className="text-2xl font-extrabold font-code text-[#3E6B5C]">{stats.avg} / 5</p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#1B1815]/20 rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold uppercase text-[#1B1815]/60 mr-1">Tanda:</span>
          <button
            type="button"
            onClick={() => setBatchFilter('all')}
            className={`px-2.5 py-1.5 rounded text-xs font-extrabold border cursor-pointer ${
              batchFilter === 'all'
                ? 'bg-[#1E3A5F] text-[#FDF8EC] border-[#1B1815]'
                : 'bg-[#F5ECD7] text-[#1B1815] border-[#1B1815]/25'
            }`}
          >
            Todas (36)
          </button>
          {([1, 2, 3, 4, 5, 6] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBatchFilter(b)}
              className={`px-2.5 py-1.5 rounded text-xs font-extrabold border cursor-pointer ${
                batchFilter === b
                  ? 'bg-[#1E3A5F] text-[#FDF8EC] border-[#1B1815]'
                  : 'bg-[#F5ECD7] text-[#1B1815] border-[#1B1815]/25'
              }`}
            >
              Tanda {b}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold uppercase text-[#1B1815]/60 mr-1">Categoría:</span>
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'inventos', label: 'Inventos' },
              { id: 'ciencia', label: 'Ciencia' },
              { id: 'arte', label: 'Arte y Cultura' },
              { id: 'hitos', label: 'Hitos' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`px-2.5 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                categoryFilter === c.id
                  ? 'bg-[#1B1815] text-[#FDF8EC] border-[#1B1815]'
                  : 'bg-white text-[#1B1815] border-[#1B1815]/20'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* 36-Card Inspection Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((card) => {
          const cat = CATEGORY_META[card.category];
          return (
            <article
              key={card.id}
              className="bg-white border border-[#1B1815]/25 rounded-md overflow-hidden flex flex-col shadow-xs"
            >
              <div className="bg-[#DDD8CE] p-2.5 border-b border-[#1B1815]/15">
                <div className="w-full aspect-[4/3] bg-[#F5ECD7] border border-[#1B1815]/40 overflow-hidden">
                  <img
                    src={card.assetUrl}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-contain block"
                  />
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#1E3A5F] text-[#FDF8EC]">
                      Tanda {card.batch} · #{card.order}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded inline-flex items-center gap-1 ${
                        card.status === 'corregida_aprobada'
                          ? 'bg-[#E9BE5B] text-[#1B1815]'
                          : 'bg-[#3E6B5C] text-[#FDF8EC]'
                      }`}
                    >
                      {card.status === 'corregida_aprobada' ? (
                        <RefreshCw className="w-2.5 h-2.5" />
                      ) : (
                        <CheckCircle2 className="w-2.5 h-2.5" />
                      )}
                      <span>
                        {card.status === 'corregida_aprobada' ? 'Corregida' : 'Aprobada'} ·{' '}
                        {card.average.toFixed(2)}
                      </span>
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm text-[#1B1815] leading-snug">
                    {card.title}
                  </h3>

                  <div className="flex items-center justify-between gap-2 text-[11px] bg-[#FAF8F4] border border-[#1B1815]/15 rounded px-2 py-1">
                    <span className="font-bold uppercase" style={{ color: cat.accent }}>
                      {cat.label}
                    </span>
                    <span className="font-code font-extrabold text-[#C84630]">
                      {card.referenceYearLabel}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#1B1815]/75 leading-snug">
                    {card.artDirectorNote}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelected(card)}
                  className="w-full py-2 px-3 rounded bg-[#1B1815] text-[#FDF8EC] hover:bg-[#1E3A5F] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Expand className="w-3.5 h-3.5" />
                  <span>Inspeccionar (136×102 + Ficha histórica)</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Detailed Modal: Uncropped + Actual Card Size (State 1 `?`!) + Documentary Sheet */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/80 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border-2 border-[#1B1815] rounded-lg max-w-4xl w-full p-5 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#1E3A5F]">
                  {selected.batchTitle} · ID: {selected.id}
                </p>
                <h3 className="text-xl font-extrabold text-[#1B1815]">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded bg-[#F5ECD7] border border-[#1B1815] cursor-pointer"
                aria-label="Cerrar inspección"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left: Full Uncropped Plate + Actual Card-Size Preview (hidden `?`) */}
              <div className="md:col-span-6 space-y-3">
                <div className="w-full aspect-[4/3] bg-[#F5ECD7] border-2 border-[#1B1815] overflow-hidden">
                  <img
                    src={selected.assetUrl}
                    alt={selected.title}
                    className="w-full h-full object-contain block"
                  />
                </div>

                <div className="bg-[#FAF8F4] border border-[#1B1815]/20 rounded p-3 flex items-center gap-4">
                  <div className="shrink-0">
                    <ComicCard
                      card={{
                        id: selected.id,
                        title: selected.title,
                        description: selected.description,
                        category: selected.category,
                        illustrationId: selected.id,
                      }}
                      revealed={false}
                      variant="hand"
                    />
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="font-extrabold text-[#1B1815]">
                      Vista tamaño carta real (Estado 1 · fecha oculta)
                    </p>
                    <p className="text-[#1B1815]/75">
                      Archivo: <span className="font-code">{selected.fileId}</span>
                    </p>
                    <p className="text-[#1B1815]/75">{selected.artDirectorNote}</p>
                    {selected.correctionNote && (
                      <p className="text-[#9E5A14] font-semibold">{selected.correctionNote}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Documentary Sheet (Outside Card) + 8-Criterion Rubric */}
              <div className="md:col-span-6 space-y-3 text-xs">
                <div className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded p-3 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-extrabold uppercase text-[#1B1815]/70">
                      Año de referencia (ficha externa)
                    </span>
                    <span className="font-code text-lg font-extrabold text-[#C84630]">
                      {selected.referenceYearLabel}
                    </span>
                  </div>
                  <p>
                    <strong>Nivel de certeza:</strong> {CERTAINTY_LABELS[selected.dateCertainty]}
                  </p>
                  <p>
                    <strong>Calificación histórica:</strong> {selected.historicalQualification}
                  </p>
                  <p>
                    <strong>Criterio del año de referencia:</strong>{' '}
                    {selected.referenceYearRationale}
                  </p>
                  <p className="pt-1">
                    <strong>Fuente institucional:</strong>{' '}
                    <a
                      href={selected.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1E3A5F] underline inline-flex items-center gap-1 hover:text-[#C84630]"
                    >
                      <span>{selected.source}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </p>
                </div>

                <div className="bg-[#FAF8F4] border border-[#1B1815]/20 rounded p-3 space-y-1.5">
                  <div className="flex items-center justify-between border-b border-[#1B1815]/15 pb-1.5">
                    <span className="font-extrabold uppercase text-[#1B1815]">
                      Rúbrica Director Artístico (8 criterios)
                    </span>
                    <span className="font-code font-extrabold text-sm text-[#3E6B5C]">
                      Media: {selected.average.toFixed(2)} / 5
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-1">
                    {SCORE_LABELS.map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-2">
                        <span className="text-[#1B1815]/80">{item.label}</span>
                        <span className="font-code font-extrabold text-[#1B1815]">
                          {selected.scores[item.key].toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
