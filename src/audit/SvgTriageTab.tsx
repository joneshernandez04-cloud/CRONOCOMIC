import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Grid2x2,
  Grid3x3,
  Layers,
  LayoutGrid,
  X,
} from 'lucide-react';
import type { PublicCard } from '../../shared/types';
import { CATEGORY_META } from '../components/ComicArtwork';
import { ComicCard, type CardVariant } from '../components/ComicCard';
import type { AuditedCardItem } from './visualAuditData';
import {
  SVG_EIGHT_CRITERIA_META,
  SVG_MASTER_REFERENCES,
  SVG_PRODUCTION_ROADMAP,
  SVG_TRIAGE_ITEMS,
  type HydratedSvgTriage,
  type SvgClassification,
} from './svgTriage25Data';

type SvgSubView = 'grid' | 'compare' | 'roadmap';
type SvgGroupFilter = 'all' | 'P1' | 'P2';
type GridCols = 4 | 6;

interface SvgTriageTabProps {
  onOpenCardGallery: () => void;
  captureMode: boolean;
  onEnterCaptureMode: () => void;
  onExitCaptureMode: () => void;
}

function classificationMeta(classification: SvgClassification): {
  label: string;
  shortLabel: string;
  textClass: string;
  markerClass: string;
} {
  if (classification === 'sustituir_raster') {
    return {
      label: 'Sustituir por Raster',
      shortLabel: 'Sustituir → Raster',
      textClass: 'text-[#A93624]',
      markerClass: 'bg-[#C84630]',
    };
  }
  if (classification === 'redibujar_svg') {
    return {
      label: 'Redibujar en SVG',
      shortLabel: 'Redibujar SVG',
      textClass: 'text-[#8C5310]',
      markerClass: 'bg-[#D99B26]',
    };
  }
  return {
    label: 'Mantener',
    shortLabel: 'Mantener',
    textClass: 'text-[#2C5547]',
    markerClass: 'bg-[#3E6B5C]',
  };
}

function toPublicCard(card: AuditedCardItem): PublicCard {
  return {
    id: card.id,
    title: card.title,
    description: card.description,
    category: card.category,
    illustrationId: card.id,
  };
}

export const SvgTriageTab: React.FC<SvgTriageTabProps> = ({
  onOpenCardGallery,
  captureMode,
  onEnterCaptureMode,
  onExitCaptureMode,
}) => {
  const [subView, setSubView] = useState<SvgSubView>('grid');
  const [groupFilter, setGroupFilter] = useState<SvgGroupFilter>('all');
  const [columns, setColumns] = useState<GridCols>(6);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  // Dual-scale comparator state (shared between dedicated Compare view & modal)
  const [compareSvgId, setCompareSvgId] = useState<string>(SVG_TRIAGE_ITEMS[0].id);
  const [compareRasterId, setCompareRasterId] = useState<string>(
    SVG_TRIAGE_ITEMS[0].recommendedRasterRefId
  );
  const [cardScaleVariant, setCardScaleVariant] = useState<CardVariant>('hand');

  // Modal-local reference selector so user can compare any inspected SVG against any of the 16 raster masters
  const [modalRasterRefId, setModalRasterRefId] = useState<string>(
    SVG_MASTER_REFERENCES[0].id
  );

  const stats = useMemo(() => {
    const p1 = SVG_TRIAGE_ITEMS.filter((i) => i.group === 'P1').length;
    const p2 = SVG_TRIAGE_ITEMS.filter((i) => i.group === 'P2').length;
    const mantener = SVG_TRIAGE_ITEMS.filter((i) => i.classification === 'mantener').length;
    const redibujar = SVG_TRIAGE_ITEMS.filter((i) => i.classification === 'redibujar_svg').length;
    const sustituir = SVG_TRIAGE_ITEMS.filter((i) => i.classification === 'sustituir_raster').length;
    const globalAvg =
      SVG_TRIAGE_ITEMS.reduce((acc, i) => acc + i.averageScore, 0) /
      Math.max(1, SVG_TRIAGE_ITEMS.length);
    return {
      total: SVG_TRIAGE_ITEMS.length,
      p1,
      p2,
      mantener,
      redibujar,
      sustituir,
      globalAvg: globalAvg.toFixed(2),
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (groupFilter === 'all') return SVG_TRIAGE_ITEMS;
    return SVG_TRIAGE_ITEMS.filter((i) => i.group === groupFilter);
  }, [groupFilter]);

  const modalPool = subView === 'grid' ? filteredItems : SVG_TRIAGE_ITEMS;
  const inspectedIndex = useMemo(
    () => (inspectedId ? modalPool.findIndex((i) => i.id === inspectedId) : -1),
    [inspectedId, modalPool]
  );
  const inspectedItem: HydratedSvgTriage | null =
    inspectedIndex >= 0 ? modalPool[inspectedIndex] : null;

  const openInspection = (item: HydratedSvgTriage) => {
    setInspectedId(item.id);
    setModalRasterRefId(item.recommendedRasterRefId);
  };

  useEffect(() => {
    if (!inspectedId && !captureMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (inspectedId) {
          setInspectedId(null);
          return;
        }
        if (captureMode) {
          onExitCaptureMode();
        }
        return;
      }
      if (!inspectedId || inspectedIndex < 0) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = modalPool[(inspectedIndex + 1) % modalPool.length];
        setInspectedId(next.id);
        setModalRasterRefId(next.recommendedRasterRefId);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = modalPool[(inspectedIndex - 1 + modalPool.length) % modalPool.length];
        setInspectedId(prev.id);
        setModalRasterRefId(prev.recommendedRasterRefId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedId, inspectedIndex, modalPool, captureMode, onExitCaptureMode]);

  const selectedCompareSvg =
    SVG_TRIAGE_ITEMS.find((i) => i.id === compareSvgId) ?? SVG_TRIAGE_ITEMS[0];
  const selectedCompareRaster =
    SVG_MASTER_REFERENCES.find((r) => r.id === compareRasterId) ?? SVG_MASTER_REFERENCES[0];
  const selectedModalRaster =
    SVG_MASTER_REFERENCES.find((r) => r.id === modalRasterRefId) ?? SVG_MASTER_REFERENCES[0];

  const gridClass =
    columns === 6
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4';

  // CLEAN CAPTURE MODE: All 18 SVGs together on a quiet neutral canvas for screenshots
  if (captureMode) {
    return (
      <section className="min-h-screen bg-[#F3EFE6] px-5 sm:px-8 py-6">
        <div className="max-w-[1640px] mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
            <div className="space-y-0.5">
              <p className="text-xs font-code text-[#1B1815]/60">
                CRONOCOMIC 2.5 · Triaje SVG — 18 cartas ({groupFilter === 'all' ? 'Todas: 7 P1 + 11 P2' : `Grupo ${groupFilter}`}) · Media {stats.globalAvg} / 5
              </p>
              <h2 className="text-lg font-extrabold text-[#1B1815]">
                Hoja de contacto limpia — 18 ilustraciones SVG originales
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#E8E2D4] rounded border border-[#1B1815]/20">
                {([4, 6] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColumns(c)}
                    className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      columns === c ? 'bg-[#1B1815] text-[#FDF8EC]' : 'text-[#1B1815]/75'
                    }`}
                  >
                    {c} col.
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onExitCaptureMode}
                className="px-3.5 py-1.5 rounded text-xs font-extrabold bg-[#1B1815] text-[#FDF8EC] hover:bg-[#332E29] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Salir de vista captura (Esc)
              </button>
            </div>
          </div>

          <div className={`grid ${gridClass}`}>
            {filteredItems.map((item) => {
              const cls = classificationMeta(item.classification);
              return (
                <figure key={item.id} className="space-y-1.5">
                  <div className="w-full aspect-[4/3] overflow-hidden border border-[#1B1815]/30 bg-white">
                    <img
                      src={item.card.assetUrl}
                      alt={item.card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <figcaption className="space-y-0.5 px-0.5">
                    <div className="flex items-center justify-between gap-1 text-[10px] font-code">
                      <span className="text-[#1B1815]/65 truncate">
                        {item.group} · {item.id}
                      </span>
                      <span className="font-extrabold text-[#1B1815] tabular-nums shrink-0">
                        {item.averageScore.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold text-[#1B1815] leading-snug truncate">
                      {item.card.title}
                    </p>
                    <p className={`text-[10px] font-bold ${cls.textClass}`}>
                      {cls.shortLabel} · {item.productionBatch}
                    </p>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Editorial Masthead, Summary Strip & Controls */}
      <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/65">
              <span>CRONOCOMIC 2.5 · Solo auditoría y planificación</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#2C5547]">18 Raster protegidas intactas</span>
              <span aria-hidden="true">·</span>
              <span>18 SVG sin modificar</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B1815] tracking-tight text-balance">
              Triaje SVG — 18 Cartas · Homogeneización Editorial
            </h2>
            <p className="text-sm text-[#1B1815]/80 leading-relaxed">
              Evaluación independiente del Director Artístico en 8 criterios frente a las 16 referencias raster aprobadas (Biblia Artística 2.3: Ligne Claire editorial de objeto protagonista). Comparación a escala ampliada y a tamaño real de carta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnterCaptureMode}
              className="px-3.5 py-2 rounded-md text-xs font-extrabold border border-[#1B1815] bg-[#1E3A5F] text-[#FDF8EC] hover:bg-[#162B47] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>Vista captura 18 SVG</span>
            </button>
            <button
              type="button"
              onClick={onOpenCardGallery}
              className="px-3.5 py-2 rounded-md text-xs font-bold border border-[#1B1815]/25 bg-[#F5ECD7] text-[#1B1815] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>Galería 36</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Tabular Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-b border-[#1B1815]/15 pb-5">
          <div>
            <p className="text-xs text-[#1B1815]/60">Inventario SVG real</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1B1815]">
              {stats.total} <span className="text-xs font-normal text-[#1B1815]/60">({stats.p1} P1 · {stats.p2} P2)</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#2C5547] font-semibold">Mantener</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#2C5547]">
              {stats.mantener}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#8C5310] font-semibold">Redibujar en SVG</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#8C5310]">
              {stats.redibujar} <span className="text-xs font-normal text-[#1B1815]/60">(Lote V1)</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A93624] font-semibold">Sustituir por Raster</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#A93624]">
              {stats.sustituir} <span className="text-xs font-normal text-[#1B1815]/60">(R3 · R4 · R5)</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Media SVG (8 criterios)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#A93624]">
              {stats.globalAvg} / 5
            </p>
          </div>
        </div>

        {/* Sub-View Switcher + Filters + 4/6 Column Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
            {[
              { id: 'grid' as const, label: 'Cuadrícula Triaje (18 SVG)', icon: Grid3x3 },
              { id: 'compare' as const, label: 'Comparador Dual vs. Raster (2 Escalas)', icon: ArrowLeftRight },
              { id: 'roadmap' as const, label: 'Plan de Producción (R3 / R4 / R5 / V1)', icon: Layers },
            ].map((item) => {
              const Icon = item.icon;
              const active = subView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubView(item.id)}
                  className={`px-3.5 py-2 rounded text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E3A5F] text-[#FDF8EC]'
                      : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {subView === 'grid' && (
            <div className="flex flex-wrap items-center gap-2">
              {/* 3 Required Group Filters */}
              <div className="flex items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
                {[
                  { id: 'all' as const, label: `Todas las SVG (${stats.total})` },
                  { id: 'P1' as const, label: `Grupo P1 (${stats.p1})` },
                  { id: 'P2' as const, label: `Grupo P2 (${stats.p2})` },
                ].map((opt) => {
                  const active = groupFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGroupFilter(opt.id)}
                      className={`px-2.5 py-1.5 rounded text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1B1815] text-[#FDF8EC]'
                          : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* 4 / 6 Column Selector */}
              <div className="flex items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
                <button
                  type="button"
                  onClick={() => setColumns(4)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    columns === 4
                      ? 'bg-[#1B1815] text-[#FDF8EC]'
                      : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                  }`}
                >
                  <Grid2x2 className="w-3.5 h-3.5 shrink-0" />
                  <span>4 col.</span>
                </button>
                <button
                  type="button"
                  onClick={() => setColumns(6)}
                  className={`px-2.5 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    columns === 6
                      ? 'bg-[#1B1815] text-[#FDF8EC]'
                      : 'text-[#1B1815]/80 hover:bg-[#FDF8EC]'
                  }`}
                >
                  <Grid3x3 className="w-3.5 h-3.5 shrink-0" />
                  <span>6 col.</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-VIEW 1: 18 SVG AUDIT GRID (4 or 6 Columns)                     */}
      {/* ================================================================= */}
      {subView === 'grid' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#1B1815]/70">
            <span className="tabular-nums">
              Mostrando {filteredItems.length} de {stats.total} ilustraciones SVG activas (archivos originales sin modificar)
            </span>
            <span>
              Haz clic en cualquier carta o en «Ampliar» para abrir su ficha completa de 5 apartados y compararla frente a una raster de referencia
            </span>
          </div>

          <div className={`grid ${gridClass}`}>
            {filteredItems.map((item) => {
              const cls = classificationMeta(item.classification);
              const cat = CATEGORY_META[item.card.category];
              return (
                <article
                  key={item.id}
                  className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openInspection(item)}
                      className="w-full block bg-[#E8E2D4] p-2 border-b border-[#1B1815]/15 group cursor-pointer"
                      aria-label={`Ampliar y evaluar ${item.card.title}`}
                    >
                      <div className="w-full aspect-[4/3] overflow-hidden border border-[#1B1815]/25 bg-white">
                        <img
                          src={item.card.assetUrl}
                          alt={item.card.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block transition-transform duration-150 group-hover:scale-[1.02]"
                        />
                      </div>
                    </button>

                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between gap-1.5 text-[11px]">
                        <span className="font-code text-[#1B1815]/65 truncate">
                          {item.group} · {item.id}
                        </span>
                        <span className="font-code font-extrabold tabular-nums text-[#1B1815] shrink-0">
                          {item.averageScore.toFixed(2)} / 5
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-[#1B1815] leading-snug line-clamp-2">
                        {item.card.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#1B1815]/65">
                        <span className="font-semibold" style={{ color: cat.accent }}>
                          {cat.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-code tabular-nums">
                          {item.svgPrimitivesCount} prim.
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-code">Lote {item.productionBatch}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-3 py-2.5 border-t border-[#1B1815]/12 bg-[#F5ECD7]/50 flex items-center justify-between gap-2 text-[11px]">
                    <span className={`font-extrabold inline-flex items-center gap-1.5 truncate ${cls.textClass}`}>
                      <span
                        className={`inline-block w-1.5 h-1.5 shrink-0 ${cls.markerClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cls.shortLabel}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => openInspection(item)}
                      className="font-bold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Expand className="w-3 h-3 shrink-0" />
                      <span>Ampliar</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-VIEW 2: DUAL-SCALE COMPARISON (SVG vs. APPROVED RASTER)       */}
      {/* ================================================================= */}
      {subView === 'compare' && (
        <div className="space-y-6">
          {/* Selector Toolbar */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs font-code text-[#1E3A5F]">
                  Comparación obligatoria en dos escalas · Escala 1 ampliada + Escala 2 tamaño real de carta
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  Contraste directo: SVG actual frente a las 16 referencias raster aprobadas
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 font-bold text-[#1B1815]">
                  <span>Carta SVG:</span>
                  <select
                    value={compareSvgId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setCompareSvgId(nextId);
                      const found = SVG_TRIAGE_ITEMS.find((i) => i.id === nextId);
                      if (found) setCompareRasterId(found.recommendedRasterRefId);
                    }}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1.5 font-bold text-[#1B1815]"
                  >
                    <optgroup label="Grupo P1 (7)">
                      {SVG_TRIAGE_ITEMS.filter((i) => i.group === 'P1').map((item) => (
                        <option key={item.id} value={item.id}>
                          P1 · {item.card.title} ({item.averageScore.toFixed(2)})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Grupo P2 (11)">
                      {SVG_TRIAGE_ITEMS.filter((i) => i.group === 'P2').map((item) => (
                        <option key={item.id} value={item.id}>
                          P2 · {item.card.title} ({item.averageScore.toFixed(2)})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 font-bold text-[#1B1815]">
                  <span>Raster de referencia:</span>
                  <select
                    value={compareRasterId}
                    onChange={(e) => setCompareRasterId(e.target.value)}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1.5 font-bold text-[#1B1815]"
                  >
                    {SVG_MASTER_REFERENCES.map((ref) => (
                      <option key={ref.id} value={ref.id}>
                        {ref.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* SCALE 1: ENLARGED 4:3 SIDE BY SIDE */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-extrabold text-[#1B1815]">
                  Escala 1 — Ilustración ampliada (dimensiones idénticas 4:3)
                </h4>
                <span className="text-xs text-[#1B1815]/65">
                  Evalúa trazos, complejidad, contornos, volumen, detalles y paleta
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#A93624]">
                      SVG ACTUAL · {selectedCompareSvg.card.title}
                    </span>
                    <span className="font-code text-[#1B1815]/65 tabular-nums">
                      {selectedCompareSvg.svgPrimitivesCount} primitivas · {selectedCompareSvg.averageScore.toFixed(2)} / 5
                    </span>
                  </div>
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                    <img
                      src={selectedCompareSvg.card.assetUrl}
                      alt={selectedCompareSvg.card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <p className="text-xs text-[#1B1815]/80 leading-relaxed">
                    <strong className="text-[#1B1815]">Lectura ampliada:</strong>{' '}
                    {selectedCompareSvg.rasterComparisonNotes.enlargedScale}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#2C5547]">
                      RASTER MAESTRA · {selectedCompareRaster.title}
                    </span>
                    <span className="font-code text-[#1B1815]/65">
                      1200 × 896 px · {selectedCompareRaster.fileId}
                    </span>
                  </div>
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                    <img
                      src={selectedCompareRaster.assetUrl}
                      alt={selectedCompareRaster.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <p className="text-xs text-[#1B1815]/75 leading-relaxed">
                    Referencia aprobada y protegida de CRONOCOMIC. Estándar editorial de contorno sepia #1B1815, volumen, sombras controladas y protagonismo del objeto.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SCALE 2: EXACT IN-GAME CARD SIZE USING REAL ComicCard COMPONENT */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
              <div>
                <h4 className="text-sm font-extrabold text-[#1B1815]">
                  Escala 2 — Tamaño real de carta (componente ComicCard de partida · fecha oculta)
                </h4>
                <p className="text-xs text-[#1B1815]/70">
                  Mismas dimensiones exactas que ven los jugadores en mesa para comprobar reconocimiento instantáneo, jerarquía y paridad visual.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
                {[
                  { id: 'hand' as const, label: 'Mano (148 × 212)' },
                  { id: 'timeline' as const, label: 'Línea (154 × 218)' },
                  { id: 'opponent' as const, label: 'Rival (94 × 130)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCardScaleVariant(opt.id)}
                    className={`px-2.5 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      cardScaleVariant === opt.id
                        ? 'bg-[#1B1815] text-[#FDF8EC]'
                        : 'text-[#1B1815]/75 hover:bg-[#FDF8EC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#2B463C] border border-[#1B1815]/40 rounded-md p-6 sm:p-8 flex flex-wrap items-center justify-center gap-8 sm:gap-14">
              <div className="flex flex-col items-center gap-2.5">
                <span className="text-xs font-code font-bold text-[#F5ECD7]/90">
                  SVG ACTUAL ({selectedCompareSvg.id})
                </span>
                <ComicCard
                  card={toPublicCard(selectedCompareSvg.card)}
                  revealed={false}
                  variant={cardScaleVariant}
                />
                <span className="text-[11px] font-code text-[#E9BE5B]">
                  {classificationMeta(selectedCompareSvg.classification).label} · {selectedCompareSvg.averageScore.toFixed(2)} / 5
                </span>
              </div>

              <div className="flex flex-col items-center gap-2.5">
                <span className="text-xs font-code font-bold text-[#F5ECD7]/90">
                  RASTER APROBADA ({selectedCompareRaster.id})
                </span>
                <ComicCard
                  card={toPublicCard(selectedCompareRaster)}
                  revealed={false}
                  variant={cardScaleVariant}
                />
                <span className="text-[11px] font-code text-[#A7E3C6]">
                  Estándar editorial protegido
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <p className="text-[#1B1815]/85 leading-relaxed max-w-3xl">
                <strong className="text-[#1E3A5F]">Observación a tamaño real de carta:</strong>{' '}
                {selectedCompareSvg.rasterComparisonNotes.cardSizeScale}
              </p>
              <button
                type="button"
                onClick={() => openInspection(selectedCompareSvg)}
                className="font-extrabold text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Abrir ficha completa de {selectedCompareSvg.card.title}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-VIEW 3: PRIORITIZED PRODUCTION ROADMAP (NO GENERATION YET)    */}
      {/* ================================================================= */}
      {subView === 'roadmap' && (
        <div className="space-y-6">
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1 max-w-3xl">
              <p className="font-extrabold text-sm text-[#1B1815]">
                Plan de homogeneización propuesto (0 activos generados en esta fase)
              </p>
              <p className="text-[#1B1815]/80 leading-relaxed">
                De las 18 cartas SVG activas, <strong>0</strong> alcanzan el estándar actual sin intervención, <strong>3</strong> se proponen para redibujo vectorial editorial de alta densidad (Lote V1) y <strong>15</strong> requieren sustitución raster Ligne Claire organizadas en tres lotes de máximo 6 activos (R3, R4 y R5). Cada lote exige validación independiente del Director Artístico antes de integrarse.
              </p>
            </div>
            <div className="font-code font-bold text-[#1E3A5F] tabular-nums shrink-0">
              15 Raster (R3·R4·R5) + 3 SVG (V1) = 18
            </div>
          </div>

          {SVG_PRODUCTION_ROADMAP.map((batch) => (
            <div
              key={batch.id}
              className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1B1815]/15 pb-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/65">
                    <span className="font-code font-bold text-[#1E3A5F]">{batch.priorityLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{batch.targetFormat}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#8C5310]">{batch.status}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1B1815]">{batch.name}</h3>
                  <p className="text-sm text-[#1B1815]/80 leading-relaxed">{batch.rationale}</p>
                  <p className="text-xs font-code text-[#1B1815]/65 pt-0.5">{batch.capNote}</p>
                </div>
                <span className="text-sm font-code font-extrabold tabular-nums text-[#1E3A5F] shrink-0">
                  {batch.items.length} cartas
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {batch.items.map((item) => {
                  const cls = classificationMeta(item.classification);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openInspection(item)}
                      className="text-left border border-[#1B1815]/20 bg-[#F5ECD7]/45 hover:bg-[#F5ECD7] rounded p-3.5 space-y-2.5 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-code font-bold text-[#1B1815]/70 tabular-nums">
                          {batch.id}.{item.batchPriority} · {item.group} · {item.id}
                        </span>
                        <span className={`font-extrabold tabular-nums ${cls.textClass}`}>
                          {item.averageScore.toFixed(2)} / 5
                        </span>
                      </div>

                      <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/20 bg-white">
                        <img
                          src={item.card.assetUrl}
                          alt={item.card.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>

                      <div className="space-y-1">
                        <p className="text-sm font-extrabold text-[#1B1815] leading-snug">
                          {item.card.title}
                        </p>
                        <p className="text-xs text-[#1B1815]/80 leading-relaxed">
                          <strong className="text-[#1E3A5F]">Objeto objetivo:</strong>{' '}
                          {item.improvementProposal.protagonistObject}
                        </p>
                        <p className="text-[11px] font-code text-[#1B1815]/65">
                          {item.improvementProposal.characterPolicy}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* 5-SECTION ART DIRECTOR INSPECTION MODAL + RASTER COMPARATOR       */}
      {/* ================================================================= */}
      {inspectedItem && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/85 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha de triaje SVG: ${inspectedItem.card.title}`}
          onClick={() => setInspectedId(null)}
        >
          <div
            className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md max-w-5xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/70">
                  <span className={`font-extrabold ${classificationMeta(inspectedItem.classification).textClass}`}>
                    {classificationMeta(inspectedItem.classification).label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-code">Grupo {inspectedItem.group}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-code">{inspectedItem.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{CATEGORY_META[inspectedItem.card.category].label}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-code tabular-nums">
                    {inspectedIndex + 1} / {modalPool.length}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#1B1815]">
                  {inspectedItem.card.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#1B1815]/75">
                  {inspectedItem.card.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInspectedId(null)}
                className="p-2 rounded border border-[#1B1815]/30 bg-[#F5ECD7] text-[#1B1815] hover:bg-[#E9BE5B]/50 shrink-0 cursor-pointer"
                aria-label="Cerrar ficha de auditoría SVG"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* SECTION 1 & 2: CURRENT ILLUSTRATION + 8-CRITERIA EVALUATION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-6 space-y-2.5">
                <h4 className="text-xs font-extrabold text-[#1E3A5F]">
                  01. Ilustración actual (SVG original sin modificar)
                </h4>
                <div className="bg-[#E8E2D4] border border-[#1B1815]/25 rounded p-3 flex flex-col items-center gap-2">
                  <img
                    src={inspectedItem.card.assetUrl}
                    alt={inspectedItem.card.title}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-contain block bg-white border border-[#1B1815]/30"
                  />
                  <p className="text-[11px] font-code text-[#1B1815]/70 tabular-nums text-center">
                    {inspectedItem.card.fileId} · {inspectedItem.svgPrimitivesCount} primitivas · {(inspectedItem.svgBytes / 1024).toFixed(1)} KB · Objeto {inspectedItem.currentObjectShare} · Personajes: {inspectedItem.currentCharactersCount}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-xs font-extrabold text-[#1E3A5F]">
                    02. Evaluación de los ocho criterios (0–5)
                  </h4>
                  <span className="text-sm font-code font-extrabold tabular-nums text-[#A93624]">
                    Media: {inspectedItem.averageScore.toFixed(2)} / 5.00
                  </span>
                </div>

                <div className="bg-[#F5ECD7]/75 border border-[#1B1815]/15 rounded p-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  {SVG_EIGHT_CRITERIA_META.map((crit) => {
                    const val = inspectedItem.scores[crit.key];
                    const scoreColor =
                      val >= 3.5
                        ? 'text-[#2C5547]'
                        : val >= 2.5
                        ? 'text-[#8C5310]'
                        : 'text-[#A93624]';
                    return (
                      <div
                        key={crit.key}
                        className="flex items-baseline justify-between gap-2 border-b border-[#1B1815]/10 pb-1.5"
                      >
                        <span className="text-[#1B1815]/80">{crit.label}</span>
                        <span className={`font-code font-extrabold tabular-nums ${scoreColor}`}>
                          {val.toFixed(1)} / 5
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* SECTION 5: CLASSIFICATION & JUSTIFICATION */}
                <div className="border-t border-[#1B1815]/15 pt-3 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-extrabold text-[#1E3A5F]">
                      05. Clasificación y justificación
                    </h4>
                    <span
                      className={`font-extrabold ${classificationMeta(inspectedItem.classification).textClass}`}
                    >
                      {classificationMeta(inspectedItem.classification).label} · Lote {inspectedItem.productionBatch}
                    </span>
                  </div>
                  <p className="text-[#1B1815]/85 leading-relaxed">
                    {inspectedItem.classificationJustification}
                  </p>
                </div>
              </div>
            </div>

            {/* SECTION 3 & 4: VISUAL PROBLEMS + IMPROVEMENT PROPOSAL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-[#1B1815]/15 pt-4 text-xs">
              <div className="space-y-2">
                <h4 className="font-extrabold text-[#A93624]">
                  03. Problemas visuales detectados
                </h4>
                <ul className="space-y-1.5 text-[#1B1815]/85">
                  {inspectedItem.visualProblems.map((prob) => (
                    <li key={prob} className="leading-relaxed">
                      • {prob}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-[#2C5547]">
                  04. Propuesta de mejora (Biblia Artística 2.3)
                </h4>
                <dl className="space-y-2 text-[#1B1815]/85">
                  <div>
                    <dt className="font-bold text-[#1B1815]">Objeto protagonista</dt>
                    <dd className="leading-relaxed">{inspectedItem.improvementProposal.protagonistObject}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#1B1815]">Política de personajes</dt>
                    <dd className="leading-relaxed">{inspectedItem.improvementProposal.characterPolicy}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#1B1815]">Composición objetivo</dt>
                    <dd className="leading-relaxed">{inspectedItem.improvementProposal.targetComposition}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#1B1815]">Elementos a eliminar</dt>
                    <dd className="leading-relaxed">{inspectedItem.improvementProposal.elementsToRemove}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* INTEGRATED DUAL-SCALE COMPARISON WITH SELECTABLE RASTER REFERENCE */}
            <div className="border-t border-[#1B1815]/15 pt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-extrabold text-[#1E3A5F]">
                    Comparativa directa frente a una raster de referencia (Escala ampliada + Tamaño real)
                  </h4>
                  <p className="text-[11px] text-[#1B1815]/65">
                    Cambia la referencia maestra para contrastar esta SVG con cualquier carta aprobada.
                  </p>
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B1815]">
                  <span>Comparar con:</span>
                  <select
                    value={modalRasterRefId}
                    onChange={(e) => setModalRasterRefId(e.target.value)}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1 font-bold text-[#1B1815]"
                  >
                    {SVG_MASTER_REFERENCES.map((ref) => (
                      <option key={ref.id} value={ref.id}>
                        {ref.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#A93624]">
                    Escala 1 (Ampliada) — SVG: {inspectedItem.card.title}
                  </p>
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/25 bg-white">
                    <img
                      src={inspectedItem.card.assetUrl}
                      alt={inspectedItem.card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#2C5547]">
                    Escala 1 (Ampliada) — Raster: {selectedModalRaster.title}
                  </p>
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/25 bg-white">
                    <img
                      src={selectedModalRaster.assetUrl}
                      alt={selectedModalRaster.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#2B463C] border border-[#1B1815]/35 rounded-md p-5 flex flex-wrap items-center justify-center gap-8">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[11px] font-code text-[#F5ECD7]/90">
                    Escala 2 (Carta real) · SVG
                  </span>
                  <ComicCard
                    card={toPublicCard(inspectedItem.card)}
                    revealed={false}
                    variant="hand"
                  />
                </div>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-[11px] font-code text-[#F5ECD7]/90">
                    Escala 2 (Carta real) · Raster
                  </span>
                  <ComicCard
                    card={toPublicCard(selectedModalRaster)}
                    revealed={false}
                    variant="hand"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1815]/15 pt-3">
              <span className="text-xs text-[#1B1815]/60">
                Usa ← / → para recorrer las 18 SVG o Esc para cerrar
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const prev =
                      modalPool[(inspectedIndex - 1 + modalPool.length) % modalPool.length];
                    setInspectedId(prev.id);
                    setModalRasterRefId(prev.recommendedRasterRefId);
                  }}
                  className="px-3 py-1.5 rounded text-xs font-bold border border-[#1B1815]/30 bg-[#F5ECD7] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = modalPool[(inspectedIndex + 1) % modalPool.length];
                    setInspectedId(next.id);
                    setModalRasterRefId(next.recommendedRasterRefId);
                  }}
                  className="px-3 py-1.5 rounded text-xs font-bold border border-[#1B1815]/30 bg-[#F5ECD7] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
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
