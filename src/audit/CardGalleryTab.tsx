import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  ChevronLeft,
  ChevronRight,
  Columns4,
  Expand,
  Grid3X3,
  X,
} from 'lucide-react';
import type { PublicCard } from '../../shared/types';
import { CATEGORY_META } from '../components/ComicArtwork';
import { ComicCard } from '../components/ComicCard';
import { VISUAL_AUDIT_CARDS, type AuditedCardItem } from './visualAuditData';

export type GalleryFormatMode = 'all' | 'raster' | 'svg';
export type GalleryColumns = 6 | 4;

interface CardGalleryTabProps {
  captureMode: boolean;
  onEnterCaptureMode: () => void;
  onExitCaptureMode: () => void;
  onBackToAudit: () => void;
}

function toPublicCard(item: AuditedCardItem): PublicCard {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    illustrationId: item.id,
  };
}

export const CardGalleryTab: React.FC<CardGalleryTabProps> = ({
  captureMode,
  onEnterCaptureMode,
  onExitCaptureMode,
  onBackToAudit,
}) => {
  const [mode, setMode] = useState<GalleryFormatMode>('all');
  const [columns, setColumns] = useState<GalleryColumns>(6);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [naturalSizes, setNaturalSizes] = useState<Record<string, string>>({});
  const [failedAssets, setFailedAssets] = useState<Record<string, string>>({});

  // Strictly preserve catalog order across all three modes (All 36, 18 Raster, 18 SVG)
  const visibleCards = useMemo(() => {
    if (mode === 'raster') return VISUAL_AUDIT_CARDS.filter((c) => c.resourceType === 'raster');
    if (mode === 'svg') return VISUAL_AUDIT_CARDS.filter((c) => c.resourceType === 'svg');
    return VISUAL_AUDIT_CARDS;
  }, [mode]);

  const counts = useMemo(() => {
    const raster = VISUAL_AUDIT_CARDS.filter((c) => c.resourceType === 'raster').length;
    const svg = VISUAL_AUDIT_CARDS.filter((c) => c.resourceType === 'svg').length;
    return { total: VISUAL_AUDIT_CARDS.length, raster, svg };
  }, []);

  // Verify every real asset loads cleanly without silently hiding missing files
  useEffect(() => {
    let active = true;
    VISUAL_AUDIT_CARDS.forEach((card) => {
      const probe = new window.Image();
      probe.onload = () => {
        if (!active) return;
        const dims =
          card.resourceType === 'raster'
            ? `${probe.naturalWidth} × ${probe.naturalHeight} px`
            : `${probe.naturalWidth} × ${probe.naturalHeight} (SVG)`;
        setNaturalSizes((prev) => (prev[card.id] === dims ? prev : { ...prev, [card.id]: dims }));
        setFailedAssets((prev) => {
          if (!(card.id in prev)) return prev;
          const next = { ...prev };
          delete next[card.id];
          return next;
        });
      };
      probe.onerror = () => {
        if (!active) return;
        setFailedAssets((prev) => ({ ...prev, [card.id]: card.assetUrl }));
      };
      probe.src = card.assetUrl;
    });
    return () => {
      active = false;
    };
  }, []);

  const inspectedIndex = useMemo(
    () => (inspectedId ? visibleCards.findIndex((c) => c.id === inspectedId) : -1),
    [inspectedId, visibleCards]
  );
  const inspectedCard = inspectedIndex >= 0 ? visibleCards[inspectedIndex] : null;

  // Keyboard shortcuts: Escape closes lightbox or exits Capture Mode; arrows step through cards in lightbox
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (inspectedId) {
          setInspectedId(null);
        } else if (captureMode) {
          onExitCaptureMode();
        }
        return;
      }
      if (!inspectedId || inspectedIndex < 0) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = (inspectedIndex + 1) % visibleCards.length;
        setInspectedId(visibleCards[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = (inspectedIndex - 1 + visibleCards.length) % visibleCards.length;
        setInspectedId(visibleCards[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [captureMode, inspectedId, inspectedIndex, onExitCaptureMode, visibleCards]);

  const gridColsClass =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6'
      : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5';

  const failedList = Object.entries(failedAssets);

  return (
    <section
      className={
        captureMode
          ? 'min-h-screen w-full bg-[#F3EFE6] text-[#1B1815] overflow-x-hidden px-4 sm:px-6 lg:px-8 py-6 sm:py-8'
          : 'space-y-6'
      }
      onDoubleClick={captureMode && !inspectedCard ? onExitCaptureMode : undefined}
    >
      {/* Controls & Navigation Toolbar (Completely hidden in Capture Mode) */}
      {!captureMode && (
        <div className="bg-[#FDF8EC] border border-[#1B1815]/25 rounded-md p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#1B1815]/65">
                <span>Colección completa CRONOCOMIC</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{counts.total} cartas reales</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#1E3A5F] font-semibold">
                  {counts.raster} Raster (JPG)
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-[#A93624] font-semibold">
                  {counts.svg} Vector (SVG)
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1B1815] tracking-tight">
                Galería visual de cartas
              </h2>
              <p className="text-sm text-[#1B1815]/75 max-w-3xl">
                Inspección directa de las 36 cartas reales con el componente original ComicCard (fecha oculta con signo de interrogación). Haz clic en cualquier carta para abrir la ilustración completa sin recortes.
              </p>
            </div>

            <button
              type="button"
              onClick={onBackToAudit}
              className="px-3.5 py-2 rounded-md text-xs font-bold border border-[#1B1815]/30 bg-[#F5ECD7] text-[#1B1815] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a auditoría</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Three Visualization Modes: All 36 / 18 Raster / 18 SVG */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
              {[
                { id: 'all' as const, label: `Todas las cartas (${counts.total})` },
                { id: 'raster' as const, label: `Cartas Raster (${counts.raster})` },
                { id: 'svg' as const, label: `Cartas SVG (${counts.svg})` },
              ].map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    className={`px-3 py-1.5 rounded text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1E3A5F] text-[#FDF8EC]'
                        : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Column Density + Screenshot Capture Mode */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
                <button
                  type="button"
                  onClick={() => setColumns(6)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    columns === 6
                      ? 'bg-[#1B1815] text-[#FDF8EC]'
                      : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                  <span>6 columnas</span>
                </button>
                <button
                  type="button"
                  onClick={() => setColumns(4)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    columns === 4
                      ? 'bg-[#1B1815] text-[#FDF8EC]'
                      : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                  }`}
                >
                  <Columns4 className="w-3.5 h-3.5" />
                  <span>4 columnas</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onEnterCaptureMode}
                className="px-4 py-2 rounded-md text-xs font-extrabold bg-[#C84630] text-[#FDF8EC] border border-[#1B1815] hover:bg-[#A93624] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>MODO CAPTURA</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Explicit Asset Integrity Warning (only rendered if a real asset fails to load) */}
      {failedList.length > 0 && (
        <div
          role="alert"
          className="max-w-[1440px] mx-auto bg-[#FBF1EE] border border-[#C84630] rounded-md p-4 text-xs text-[#A93624] space-y-1"
        >
          <p className="font-extrabold inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Error de carga detectado en {failedList.length} recurso(s) de imagen (no se sustituyen silenciosamente):
            </span>
          </p>
          <ul className="list-disc pl-5 font-code">
            {failedList.map(([id, url]) => (
              <li key={id}>
                {id}: {url}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Uniform Card Grid */}
      <div className={captureMode ? 'max-w-[1440px] mx-auto' : ''}>
        <div className={`grid ${gridColsClass} items-start`}>
          {visibleCards.map((card, index) => {
            const isRaster = card.resourceType === 'raster';
            const isMissing = card.id in failedAssets;

            return (
              <figure key={card.id} className="flex flex-col items-stretch gap-2 min-w-0">
                {/* Original ComicCard Component (Hidden ? Date, Uniform Proportions, Zero Distortion) */}
                {isMissing ? (
                  <div className="w-full aspect-[148/214] bg-[#FBF1EE] border-2 border-[#C84630] rounded-[8px] p-3 flex flex-col items-center justify-center text-center gap-1">
                    <AlertTriangle className="w-5 h-5 text-[#C84630]" />
                    <span className="text-xs font-extrabold text-[#A93624]">Recurso ausente</span>
                    <span className="text-[10px] font-code text-[#1B1815]/75 break-all">
                      {card.assetUrl}
                    </span>
                  </div>
                ) : (
                  <div className="w-full aspect-[148/214] [&>.card-perspective]:w-full [&>.card-perspective]:h-full [&>button]:w-full [&>button]:h-full group">
                    <ComicCard
                      card={toPublicCard(card)}
                      revealed={false}
                      variant="hand"
                      onClick={() => setInspectedId(card.id)}
                      className="!w-full !h-full transition-transform duration-150 group-hover:-translate-y-0.5"
                    />
                  </div>
                )}

                {/* Quiet Editorial Caption: Catalog Index, Card ID & Factual Format Distinction */}
                <figcaption className="px-0.5 flex items-baseline justify-between gap-2 text-[11px] leading-tight min-w-0">
                  <span className="font-code text-[#1B1815]/75 truncate" title={card.id}>
                    <span className="tabular-nums text-[#1B1815]/45 mr-1">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    {card.id}
                  </span>
                  <span
                    className={`font-extrabold tracking-wide whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                      isRaster ? 'text-[#1E3A5F]' : 'text-[#A93624]'
                    }`}
                  >
                    <span
                      className={`inline-block w-1.5 h-1.5 ${
                        isRaster ? 'bg-[#1E3A5F]' : 'bg-[#C84630] rotate-45'
                      }`}
                      aria-hidden="true"
                    />
                    {isRaster ? 'RASTER' : 'SVG'}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Non-floating, quiet exit link tucked below the last row in Capture Mode */}
        {captureMode && (
          <div className="mt-10 pt-4 border-t border-[#1B1815]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1B1815]/55">
            <span className="tabular-nums">
              CRONOCOMIC · {visibleCards.length} cartas ({mode === 'all' ? `${counts.raster} Raster / ${counts.svg} SVG` : mode === 'raster' ? 'Solo Raster JPG' : 'Solo Vector SVG'}) · {columns} columnas
            </span>
            <button
              type="button"
              onClick={onExitCaptureMode}
              className="underline hover:text-[#1B1815] cursor-pointer"
            >
              Salir del modo captura (Esc)
            </button>
          </div>
        )}
      </div>

      {/* Full Uncropped Illustration Inspection Modal (preserves exact gallery scroll position on close) */}
      {inspectedCard && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/85 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Ilustración ampliada: ${inspectedCard.title}`}
          onClick={() => setInspectedId(null)}
        >
          <div
            className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md max-w-5xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Factual Metadata Only (Zero automatic scores, zero hidden dates) */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/70">
                  <span
                    className={`font-extrabold ${
                      inspectedCard.resourceType === 'raster'
                        ? 'text-[#1E3A5F]'
                        : 'text-[#A93624]'
                    }`}
                  >
                    {inspectedCard.resourceType === 'raster' ? 'RASTER (JPG)' : 'VECTOR (SVG)'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-code">{inspectedCard.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{CATEGORY_META[inspectedCard.category].label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-code tabular-nums">
                    {naturalSizes[inspectedCard.id] || inspectedCard.declaredDimensions}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-code tabular-nums">
                    {inspectedIndex + 1} / {visibleCards.length}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#1B1815] leading-snug">
                  {inspectedCard.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#1B1815]/75">{inspectedCard.description}</p>
              </div>

              <button
                type="button"
                onClick={() => setInspectedId(null)}
                className="p-2 rounded border border-[#1B1815]/30 bg-[#F5ECD7] text-[#1B1815] hover:bg-[#E9BE5B]/50 shrink-0 cursor-pointer"
                aria-label="Cerrar inspección ampliada"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Full Uncropped, Undistorted Illustration Stage */}
            <div className="bg-[#E8E2D4] border border-[#1B1815]/25 rounded p-3 sm:p-5 flex items-center justify-center">
              {inspectedCard.id in failedAssets ? (
                <div className="py-16 text-center text-sm font-bold text-[#A93624]">
                  No se pudo cargar el archivo: {inspectedCard.assetUrl}
                </div>
              ) : (
                <img
                  src={inspectedCard.assetUrl}
                  alt={inspectedCard.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-auto max-w-full object-contain block bg-white border border-[#1B1815]/30"
                />
              )}
            </div>

            {/* Footer Controls: File path + Previous / Next navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs font-code text-[#1B1815]/65 inline-flex items-center gap-1.5">
                <Expand className="w-3.5 h-3.5 shrink-0" />
                <span>{inspectedCard.fileId} · Proporción original sin recorte</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx =
                      (inspectedIndex - 1 + visibleCards.length) % visibleCards.length;
                    setInspectedId(visibleCards[prevIdx].id);
                  }}
                  className="px-3 py-1.5 rounded text-xs font-bold border border-[#1B1815]/30 bg-[#F5ECD7] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (inspectedIndex + 1) % visibleCards.length;
                    setInspectedId(visibleCards[nextIdx].id);
                  }}
                  className="px-3 py-1.5 rounded text-xs font-bold border border-[#1B1815]/30 bg-[#F5ECD7] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
