import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Eye,
  LayoutGrid,
  Wrench,
  X,
} from 'lucide-react';
import type { PublicCard, RevealedCard } from '../../shared/types';
import { CATEGORY_META } from '../components/ComicArtwork';
import { ComicCard, type CardVariant } from '../components/ComicCard';
import {
  R5_ALL_DISPLAY_ITEMS,
  R5_CRITERIA_META,
  R5_MASTER_REFERENCES,
  R5_PRODUCTION_ITEMS,
  R5_RESERVE_CORRECTIONS,
  getAuditedCardByIdR5,
  type R5ProductionItem,
} from './r5ProductionData';

type R5SubView = 'before_after' | 'card_136_contexts' | 'master_compare';
type CaptureLayout = 'three_r5' | 'before_after_all' | 'cards_136';

interface R5ReviewTabProps {
  captureMode: boolean;
  onEnterCaptureMode: () => void;
  onExitCaptureMode: () => void;
  onOpenCardGallery: () => void;
}

function toPublicCard(item: R5ProductionItem): PublicCard {
  const audited = getAuditedCardByIdR5(item.id);
  return {
    id: audited.id,
    title: audited.title,
    description: audited.description,
    category: audited.category,
    illustrationId: audited.id,
  };
}

function toSyntheticRevealedCard(item: R5ProductionItem): RevealedCard {
  return {
    ...toPublicCard(item),
    year: item.syntheticPreviewYear,
    source: 'Maqueta QA (año sintético)',
  };
}

export const R5ReviewTab: React.FC<R5ReviewTabProps> = ({
  captureMode,
  onEnterCaptureMode,
  onExitCaptureMode,
  onOpenCardGallery,
}) => {
  const [subView, setSubView] = useState<R5SubView>('before_after');
  const [captureLayout, setCaptureLayout] = useState<CaptureLayout>('three_r5');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [compareR5Id, setCompareR5Id] = useState<string>(R5_PRODUCTION_ITEMS[0].id);
  const [compareRefId, setCompareRefId] = useState<string>(R5_PRODUCTION_ITEMS[0].recommendedRefId);
  const [compareCardVariant, setCompareCardVariant] = useState<CardVariant>('hand');
  const [measuredDims, setMeasuredDims] = useState<Record<string, string>>({});

  const summary = useMemo(() => {
    const beforeAvg =
      R5_PRODUCTION_ITEMS.reduce((acc, i) => acc + i.beforeAverage, 0) / R5_PRODUCTION_ITEMS.length;
    const afterAvg =
      R5_PRODUCTION_ITEMS.reduce((acc, i) => acc + i.afterAverage, 0) / R5_PRODUCTION_ITEMS.length;
    const approvedCount = R5_PRODUCTION_ITEMS.filter((i) => i.approved).length;
    return {
      beforeAvg: beforeAvg.toFixed(2),
      afterAvg: afterAvg.toFixed(2),
      delta: (afterAvg - beforeAvg).toFixed(2),
      approvedCount,
    };
  }, []);

  const inspectedIndex = useMemo(
    () => (inspectedId ? R5_ALL_DISPLAY_ITEMS.findIndex((i) => i.id === inspectedId) : -1),
    [inspectedId]
  );
  const inspectedItem = inspectedIndex >= 0 ? R5_ALL_DISPLAY_ITEMS[inspectedIndex] : null;

  const activeR5 = useMemo(
    () => R5_ALL_DISPLAY_ITEMS.find((i) => i.id === compareR5Id) ?? R5_PRODUCTION_ITEMS[0],
    [compareR5Id]
  );
  const activeRef = useMemo(
    () => R5_MASTER_REFERENCES.find((r) => r.id === compareRefId) ?? R5_MASTER_REFERENCES[0],
    [compareRefId]
  );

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
        setInspectedId(R5_ALL_DISPLAY_ITEMS[(inspectedIndex + 1) % R5_ALL_DISPLAY_ITEMS.length].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setInspectedId(
          R5_ALL_DISPLAY_ITEMS[
            (inspectedIndex - 1 + R5_ALL_DISPLAY_ITEMS.length) % R5_ALL_DISPLAY_ITEMS.length
          ].id
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [captureMode, inspectedId, inspectedIndex, onExitCaptureMode]);

  const handleImgLoad = (id: string, e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const text = `${img.naturalWidth} × ${img.naturalHeight} px`;
      setMeasuredDims((prev) => (prev[id] === text ? prev : { ...prev, [id]: text }));
    }
  };

  // =========================================================================
  // CLEAN CAPTURE MODE: 3 R5 PLATES + ROCKET RESERVE FIX (SCREENSHOT READY)
  // =========================================================================
  if (captureMode) {
    return (
      <div className="min-h-screen bg-[#F3EFE6] text-[#1B1815] p-5 sm:p-7">
        <div className="max-w-[1520px] mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#1B1815]/75">
              <strong className="text-[#1B1815] font-extrabold">
                CRONOCOMIC 2.8 · Lote R5 (3 finales + 1 corrección de reserva)
              </strong>
              <span aria-hidden="true">·</span>
              <span>
                Media R5 {summary.afterAvg} / 5 (antes {summary.beforeAvg} / 5)
              </span>
              <span aria-hidden="true">·</span>
              <span>Inventario activo: 33 JPG / 3 SVG</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center bg-[#E7E0D0] p-0.5 rounded-md border border-[#1B1815]/15">
                {[
                  { id: 'three_r5' as const, label: '3 láminas R5 4:3' },
                  { id: 'before_after_all' as const, label: 'Antes / Después (3 + Rocket)' },
                  { id: 'cards_136' as const, label: 'Cartas reales + 136 px' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCaptureLayout(opt.id)}
                    className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      captureLayout === opt.id
                        ? 'bg-[#1B1815] text-[#FDF8EC]'
                        : 'text-[#1B1815]/75 hover:text-[#1B1815]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onExitCaptureMode}
                className="px-3 py-1.5 rounded border border-[#1B1815]/30 bg-white text-xs font-bold text-[#1B1815] hover:bg-[#1B1815] hover:text-[#FDF8EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Salir de captura
              </button>
            </div>
          </div>

          {captureLayout === 'three_r5' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {R5_PRODUCTION_ITEMS.map((item) => (
                  <figure key={item.id} className="space-y-2">
                    <div className="w-full aspect-[4/3] bg-[#FDF8EC] border border-[#1B1815]/30 overflow-hidden">
                      <img
                        src={item.afterUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <figcaption className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[#1B1815] truncate">{item.title}</span>
                      <span className="font-code tabular-nums text-[#3E6B5C] font-bold shrink-0">
                        {item.afterAverage.toFixed(2)} / 5
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>

              {R5_RESERVE_CORRECTIONS.map((fix) => (
                <div
                  key={fix.id}
                  className="bg-white border border-[#1B1815]/20 rounded-md p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <strong className="text-[#1B1815] font-extrabold">
                      Corrección mecánica de reserva · {fix.title}
                    </strong>
                    <span className="font-code tabular-nums text-[#3E6B5C] font-bold">
                      Fidelidad 4.4 → 4.9 / 5 · Media {fix.afterAverage.toFixed(2)} / 5
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-[#A93624]">
                        Antes (R4 · ténder unido al hogar)
                      </span>
                      <div className="aspect-[4/3] border border-[#1B1815]/25 overflow-hidden bg-white">
                        <img
                          src={fix.beforeUrl}
                          alt={`Antes ${fix.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-[#3E6B5C]">
                        Después (R5 Reserva · 0-2-2 + ténder independiente)
                      </span>
                      <div className="aspect-[4/3] border border-[#1B1815]/35 overflow-hidden bg-white">
                        <img
                          src={fix.afterUrl}
                          alt={`Después ${fix.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {captureLayout === 'before_after_all' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {R5_ALL_DISPLAY_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#1B1815]/20 rounded-md p-3.5 space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#1B1815]">{item.title}</span>
                    <span className="font-code tabular-nums text-[#1B1815]/75">
                      {item.beforeAverage.toFixed(2)} →{' '}
                      <strong className="text-[#3E6B5C]">{item.afterAverage.toFixed(2)}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="aspect-[4/3] border border-[#1B1815]/25 overflow-hidden bg-white">
                      <img
                        src={item.beforeUrl}
                        alt={`Antes ${item.title}`}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full block ${
                          item.kind === 'reserve_fix' ? 'object-cover' : 'object-contain'
                        }`}
                      />
                    </div>
                    <div className="aspect-[4/3] border border-[#1B1815]/35 overflow-hidden bg-white">
                      <img
                        src={item.afterUrl}
                        alt={`Después ${item.title}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {captureLayout === 'cards_136' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 justify-items-center pt-2">
              {R5_ALL_DISPLAY_ITEMS.map((item) => (
                <div key={item.id} className="flex flex-col items-center gap-3">
                  <div className="w-[136px] aspect-[4/3] border border-[#1B1815] overflow-hidden bg-[#FDF8EC]">
                    <img
                      src={item.afterUrl}
                      alt={`${item.title} a 136px`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <ComicCard card={toPublicCard(item)} revealed={false} variant="hand" />
                  <span className="text-[11px] font-code tabular-nums text-[#1B1815]/70">
                    {item.id} · {item.afterAverage.toFixed(2)}/5
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Editorial Masthead + Unboxed Tabular Summary Strip */}
      <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/65">
              <span>CRONOCOMIC 2.8</span>
              <span aria-hidden="true">·</span>
              <span>Biblia Artística 2.3 (Objeto Protagonista)</span>
              <span aria-hidden="true">·</span>
              <span>Inventario actualizado: 33 JPG / 3 SVG</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1B1815] text-balance">
              Lote de Producción R5 — Cierre raster (3 láminas finales) y corrección de reserva
            </h2>
            <p className="text-sm text-[#1B1815]/75 leading-relaxed">
              Tres sustituciones raster definitivas (Canal de Panamá, Cinematógrafo Lumière y Principia Mathematica con tipografía vectorial real) a 1200 × 896 px y sangrado completo, más la corrección mecánica verificada de la locomotora Rocket (disposición 0-2-2 con ténder independiente). Quedan exactamente 3 SVG pendientes para el futuro Lote V1.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnterCaptureMode}
              className="px-4 py-2 rounded-md bg-[#1B1815] text-[#FDF8EC] hover:bg-[#1E3A5F] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>MODO CAPTURA (R5)</span>
            </button>
            <button
              type="button"
              onClick={onOpenCardGallery}
              className="px-4 py-2 rounded-md border border-[#1B1815]/25 bg-[#F5ECD7] text-[#1B1815] hover:border-[#1B1815] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Ver Galería 36 cartas</span>
            </button>
          </div>
        </div>

        {/* Unboxed Tabular Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#1B1815]/12">
          <div>
            <p className="text-xs text-[#1B1815]/60">Media anterior (3 SVG)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#A93624]">
              {summary.beforeAvg} / 5
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Media R5 (3 Raster)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#3E6B5C]">
              {summary.afterAvg} / 5
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Mejora neta R5</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1E3A5F]">
              +{summary.delta}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Presupuesto R5 + Reserva</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1B1815]">
              6 / 6 activos · {summary.approvedCount}/3 + 1 fix
            </p>
          </div>
        </div>

        {/* Sub-view Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#1B1815]/12">
          {[
            { id: 'before_after' as const, label: 'Antes / Después (3 R5 + Corrección Rocket)', icon: ArrowLeftRight },
            { id: 'card_136_contexts' as const, label: 'Prueba a 136 px y Carta Real (Mano · Mesa · Fechas)', icon: Eye },
            { id: 'master_compare' as const, label: 'Comparador vs. Referencias Maestras (14)', icon: LayoutGrid },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
                className={`px-4 py-2 rounded-md text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1E3A5F] text-[#FDF8EC]'
                    : 'bg-[#F5ECD7] text-[#1B1815] border border-[#1B1815]/20 hover:border-[#1B1815]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUBVIEW 1: BEFORE / AFTER (3 NEW R5 + 1 RESERVE CORRECTION) */}
      {subView === 'before_after' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {R5_PRODUCTION_ITEMS.map((item) => {
              const audited = getAuditedCardByIdR5(item.id);
              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#1B1815]/20 rounded-md p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#1B1815]/12">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#1B1815]/60">
                          <span className="font-code">{item.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{CATEGORY_META[audited.category].label}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.objectDominance} objeto</span>
                        </div>
                        <h3 className="text-base font-extrabold text-[#1B1815] mt-0.5">
                          {item.order}. {item.title}
                        </h3>
                      </div>

                      <div className="text-right font-code tabular-nums text-xs">
                        <span className="text-[#A93624]">{item.beforeAverage.toFixed(2)}</span>
                        <span className="mx-1 text-[#1B1815]/40">→</span>
                        <strong className="text-[#3E6B5C] text-sm">{item.afterAverage.toFixed(2)} / 5</strong>
                      </div>
                    </div>

                    {/* Side-by-side Antes / Después */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#A93624] font-bold">
                          <span>Antes (SVG)</span>
                          <span className="font-code font-normal text-[#1B1815]/55">320×240</span>
                        </div>
                        <div className="aspect-[4/3] bg-[#EFECE6] border border-[#1B1815]/20 overflow-hidden">
                          <img
                            src={item.beforeUrl}
                            alt={`Antes ${item.title}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain block"
                          />
                        </div>
                        <p className="text-[11px] text-[#1B1815]/70 leading-snug">{item.beforeSummary}</p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-[#3E6B5C] font-bold">
                          <span>Después (R5)</span>
                          <span className="font-code font-normal text-[#1B1815]/60">
                            {measuredDims[item.id] || '1200×896'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setInspectedId(item.id)}
                          className="block w-full aspect-[4/3] bg-[#FDF8EC] border border-[#1B1815]/35 overflow-hidden cursor-pointer text-left"
                          title="Ampliar lámina R5 y ficha completa"
                        >
                          <img
                            src={item.afterUrl}
                            alt={`Después ${item.title}`}
                            referrerPolicy="no-referrer"
                            onLoad={(e) => handleImgLoad(item.id, e)}
                            className="w-full h-full object-cover block"
                          />
                        </button>
                        <p className="text-[11px] text-[#1B1815]/85 leading-snug">
                          {item.artDirectorCritique}
                        </p>
                      </div>
                    </div>

                    {/* 8-Criteria Tabular Breakdown */}
                    <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#1B1815]/12 text-center">
                      {R5_CRITERIA_META.map((crit) => {
                        const val = item.scores[crit.key];
                        return (
                          <div key={crit.key} className="space-y-0.5">
                            <p className="text-[10px] text-[#1B1815]/60 truncate" title={crit.label}>
                              {crit.shortLabel}
                            </p>
                            <p className="text-xs font-code tabular-nums font-extrabold text-[#1B1815]">
                              {val.toFixed(1)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1B1815]/12 space-y-2 text-xs text-[#1B1815]/80">
                    <p>
                      <strong className="text-[#1B1815]">Control:</strong> {item.correctionsApplied}
                    </p>
                    <p>
                      <strong className="text-[#1B1815]">Nota menor:</strong> {item.honestMinorNotes}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-[#1B1815]/60">{item.historicalBasis}</span>
                      <button
                        type="button"
                        onClick={() => setInspectedId(item.id)}
                        className="text-xs font-extrabold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5" />
                        <span>Ampliar</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Reserve Selective Correction Block (Rocket 0-2-2 + Watt Verification Note) */}
          <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1B1815]/12 pb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#1B1815]/65">
                  <Wrench className="w-3.5 h-3.5 text-[#1E3A5F]" />
                  <span>Reserva de correcciones selectivas R5 · Anomalías mecánicas verificadas</span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#1B1815]">
                  Corrección aplicada: Locomotora Rocket (0-2-2 + ténder independiente) · Máquina de Watt conservada intacta
                </h3>
              </div>
              <span className="text-xs font-code tabular-nums font-bold text-[#3E6B5C]">
                1 corrección mecánica · 0 cambios cosméticos
              </span>
            </div>

            {R5_RESERVE_CORRECTIONS.map((fix) => (
              <div key={fix.id} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#A93624]">
                      <span>Antes (R4 archivado · Fidelidad 4.4/5)</span>
                      <span className="font-code font-normal text-[#1B1815]/55">1200×896</span>
                    </div>
                    <div className="aspect-[4/3] border border-[#1B1815]/25 overflow-hidden bg-white">
                      <img
                        src={fix.beforeUrl}
                        alt={`Antes ${fix.title}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <p className="text-xs text-[#1B1815]/70 leading-snug">{fix.beforeSummary}</p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-[#3E6B5C]">
                      <span>Después (R5 Reserva · Fidelidad 4.9/5)</span>
                      <span className="font-code font-normal text-[#1B1815]/60">1200×896</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectedId(fix.id)}
                      className="block w-full aspect-[4/3] border border-[#1B1815]/35 overflow-hidden bg-white cursor-pointer"
                    >
                      <img
                        src={fix.afterUrl}
                        alt={`Después ${fix.title}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </button>
                    <p className="text-xs text-[#1B1815]/85 leading-snug">{fix.artDirectorCritique}</p>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-3 text-xs text-[#1B1815]/80">
                  <div className="flex items-baseline justify-between border-b border-[#1B1815]/12 pb-2">
                    <span className="font-bold text-[#1B1815]">Resultado 8 criterios</span>
                    <span className="font-code tabular-nums font-extrabold text-[#3E6B5C]">
                      {fix.beforeAverage.toFixed(2)} → {fix.afterAverage.toFixed(2)} / 5
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {R5_CRITERIA_META.map((crit) => (
                      <div key={crit.key} className="flex items-center justify-between gap-2">
                        <span className="text-[#1B1815]/70">{crit.shortLabel}</span>
                        <span className="font-code tabular-nums font-bold text-[#1B1815]">
                          {fix.scores[crit.key].toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#1B1815]/12 space-y-1.5">
                    <p>
                      <strong className="text-[#1B1815]">Revisión de Máquina de Watt:</strong> inspeccionada sin anomalías mecánicas (balancín, cilindro, condensador separado, depósito de agua fría y volante coherentes); se protege intacta sin consumir reserva.
                    </p>
                    <button
                      type="button"
                      onClick={() => setInspectedId(fix.id)}
                      className="text-xs font-extrabold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 cursor-pointer pt-1"
                    >
                      <Expand className="w-3.5 h-3.5" />
                      <span>Abrir visor ampliado</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBVIEW 2: 136 PX + REAL IN-GAME CARD CONTEXTS */}
      {subView === 'card_136_contexts' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#1B1815]">
                Verificación estricta a 136 px y en componentes reales (&lt;ComicCard /&gt;)
              </h3>
              <p className="text-sm text-[#1B1815]/75">
                Comprobación de lectura instantánea a ancho exacto de 136 px, mano del jugador (fecha oculta «?»), línea temporal oculta y línea temporal revelada con años sintéticos de QA (cero fechas reales en cliente).
              </p>
            </div>

            {/* Mesa / Línea temporal conjunta */}
            <div className="pt-3 border-t border-[#1B1815]/12 space-y-2">
              <p className="text-xs font-bold text-[#1B1815]/70">
                Vista conjunta sobre tapete editorial (3 R5 + Rocket corregida)
              </p>
              <div className="bg-[#EFE5CE] border border-[#1B1815]/20 rounded-md p-4 overflow-x-auto">
                <div className="flex items-center justify-start lg:justify-center gap-4 min-w-max">
                  {R5_ALL_DISPLAY_ITEMS.map((item) => (
                    <ComicCard
                      key={item.id}
                      card={toSyntheticRevealedCard(item)}
                      revealed
                      variant="timeline"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            {R5_ALL_DISPLAY_ITEMS.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#1B1815]/20 rounded-md p-5 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#1B1815]/12">
                  <div>
                    <h4 className="text-base font-extrabold text-[#1B1815]">
                      {item.order}. {item.title}
                    </h4>
                    <p className="text-xs text-[#1B1815]/65">
                      {item.protagonistObject} · Legibilidad 136 px: {item.scores.legibilidadCarta.toFixed(1)}/5
                    </p>
                  </div>
                  <span className="font-code tabular-nums text-xs font-bold text-[#3E6B5C]">
                    Media: {item.afterAverage.toFixed(2)} / 5
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-start">
                  {/* Enlarged 4:3 */}
                  <div className="md:col-span-2 space-y-2">
                    <p className="text-xs font-bold text-[#1B1815]/70">Lámina ampliada (4:3)</p>
                    <div className="w-full aspect-[4/3] border border-[#1B1815]/30 overflow-hidden bg-[#FDF8EC]">
                      <img
                        src={item.afterUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                  </div>

                  {/* Exact 136px raw plate */}
                  <div className="flex flex-col items-center space-y-2">
                    <p className="text-xs font-bold text-[#1B1815]/70">Escala exacta 136 px</p>
                    <div className="w-[136px] aspect-[4/3] border border-[#1B1815] overflow-hidden bg-[#FDF8EC]">
                      <img
                        src={item.afterUrl}
                        alt={`${item.title} 136px`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </div>
                    <span className="text-[11px] font-code tabular-nums text-[#1B1815]/60">
                      136 × 102 px
                    </span>
                  </div>

                  {/* Player Hand (Hidden ?) */}
                  <div className="flex flex-col items-center space-y-2">
                    <p className="text-xs font-bold text-[#1B1815]/70">Mano · Oculta (?)</p>
                    <ComicCard card={toPublicCard(item)} revealed={false} variant="hand" />
                  </div>

                  {/* Timeline (Revealed synthetic QA year) */}
                  <div className="flex flex-col items-center space-y-2">
                    <p className="text-xs font-bold text-[#1B1815]/70">Línea · Revelada (QA)</p>
                    <ComicCard card={toSyntheticRevealedCard(item)} revealed variant="timeline" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* SUBVIEW 3: SIDE-BY-SIDE COMPARISON AGAINST MASTER RASTER REFERENCES */}
      {subView === 'master_compare' && (
        <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-2xl">
              <div>
                <label className="block text-xs font-bold text-[#1B1815]/70 mb-1.5">
                  Lámina R5 / Corrección (1200 × 896)
                </label>
                <select
                  value={activeR5.id}
                  onChange={(e) => {
                    const next = R5_ALL_DISPLAY_ITEMS.find((i) => i.id === e.target.value);
                    setCompareR5Id(e.target.value);
                    if (next) setCompareRefId(next.recommendedRefId);
                  }}
                  className="w-full px-3 py-2 bg-[#F5ECD7] border border-[#1B1815]/30 rounded text-sm font-bold text-[#1B1815]"
                >
                  {R5_ALL_DISPLAY_ITEMS.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.order}. {i.title} ({i.afterAverage.toFixed(2)}/5)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1B1815]/70 mb-1.5">
                  Referencia maestra aprobada (14)
                </label>
                <select
                  value={activeRef.id}
                  onChange={(e) => setCompareRefId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5ECD7] border border-[#1B1815]/30 rounded text-sm font-bold text-[#1B1815]"
                >
                  {R5_MASTER_REFERENCES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.average.toFixed(2)}/5)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-[#EFECE6] p-1 rounded-md border border-[#1B1815]/15">
              {[
                { id: 'hand' as const, label: 'Mano' },
                { id: 'timeline' as const, label: 'Línea' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setCompareCardVariant(v.id)}
                  className={`px-3 py-1 rounded text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    compareCardVariant === v.id
                      ? 'bg-[#1B1815] text-[#FDF8EC]'
                      : 'text-[#1B1815]/75 hover:text-[#1B1815]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Enlarged Scale 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <strong className="text-[#3E6B5C] font-extrabold">LOTE R5 · {activeR5.title}</strong>
                <span className="font-code tabular-nums font-bold">{activeR5.afterAverage.toFixed(2)} / 5</span>
              </div>
              <div className="w-full aspect-[4/3] border border-[#1B1815]/30 overflow-hidden bg-[#FDF8EC]">
                <img
                  src={activeR5.afterUrl}
                  alt={activeR5.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <strong className="text-[#1E3A5F] font-extrabold">REFERENCIA MAESTRA · {activeRef.title}</strong>
                <span className="font-code tabular-nums font-bold">{activeRef.average.toFixed(2)} / 5</span>
              </div>
              <div className="w-full aspect-[4/3] border border-[#1B1815]/30 overflow-hidden bg-[#FDF8EC]">
                <img
                  src={activeRef.assetUrl}
                  alt={activeRef.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>
          </div>

          {/* 136 px + Card-size Scale 2 */}
          <div className="pt-5 border-t border-[#1B1815]/12 flex flex-wrap items-center justify-center gap-10">
            <div className="flex flex-col items-center gap-2">
              <ComicCard card={toPublicCard(activeR5)} revealed={false} variant={compareCardVariant} />
              <span className="text-xs font-bold text-[#3E6B5C]">Lote R5 ({activeR5.id})</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <ComicCard
                card={{
                  id: activeRef.id,
                  title: activeRef.title,
                  description: activeRef.description,
                  category: activeRef.category,
                  illustrationId: activeRef.id,
                }}
                revealed={false}
                variant={compareCardVariant}
              />
              <span className="text-xs font-bold text-[#1E3A5F]">Referencia ({activeRef.id})</span>
            </div>
          </div>
        </div>
      )}

      {/* ENLARGED INSPECTION MODAL LIGHTBOX */}
      {inspectedItem && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/80 p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`Inspección R5 de ${inspectedItem.title}`}
          onClick={() => setInspectedId(null)}
        >
          <div
            className="w-full max-w-5xl bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-5 sm:p-6 space-y-5 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-xs text-[#1B1815]/60 font-code">
                  CRONOCOMIC 2.8 · Lote R5 · {inspectedItem.id} · {inspectedItem.afterFile}
                </p>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#1B1815]">
                  {inspectedItem.order}. {inspectedItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setInspectedId(
                      R5_ALL_DISPLAY_ITEMS[
                        (inspectedIndex - 1 + R5_ALL_DISPLAY_ITEMS.length) % R5_ALL_DISPLAY_ITEMS.length
                      ].id
                    )
                  }
                  className="p-2 rounded border border-[#1B1815]/25 bg-white hover:bg-[#1B1815] hover:text-[#FDF8EC] cursor-pointer"
                  aria-label="Carta anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setInspectedId(
                      R5_ALL_DISPLAY_ITEMS[(inspectedIndex + 1) % R5_ALL_DISPLAY_ITEMS.length].id
                    )
                  }
                  className="p-2 rounded border border-[#1B1815]/25 bg-white hover:bg-[#1B1815] hover:text-[#FDF8EC] cursor-pointer"
                  aria-label="Carta siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedId(null)}
                  className="p-2 rounded border border-[#1B1815]/25 bg-white hover:bg-[#C84630] hover:text-[#FDF8EC] cursor-pointer"
                  aria-label="Cerrar visor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-3">
                <div className="w-full aspect-[4/3] border border-[#1B1815]/35 overflow-hidden bg-white">
                  <img
                    src={inspectedItem.afterUrl}
                    alt={inspectedItem.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs text-[#1B1815]/75">
                  <div>
                    <strong className="text-[#1B1815]">Objeto protagonista:</strong>{' '}
                    {inspectedItem.protagonistObject}
                  </div>
                  <div>
                    <strong className="text-[#1B1815]">Documentación:</strong> {inspectedItem.historicalBasis}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center justify-between border-b border-[#1B1815]/15 pb-2">
                  <span className="text-xs font-bold text-[#1B1815]/70">Evaluación 8 criterios</span>
                  <span className="font-code tabular-nums text-sm font-extrabold text-[#3E6B5C]">
                    {inspectedItem.afterAverage.toFixed(2)} / 5
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {R5_CRITERIA_META.map((crit) => (
                    <div key={crit.key} className="flex items-center justify-between gap-2">
                      <span className="text-[#1B1815]/80">{crit.label}</span>
                      <span className="font-code tabular-nums font-bold text-[#1B1815]">
                        {inspectedItem.scores[crit.key].toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#1B1815]/15 space-y-2 text-xs text-[#1B1815]/80">
                  <p>
                    <strong className="text-[#1B1815]">Dictamen:</strong> {inspectedItem.artDirectorCritique}
                  </p>
                  <p>
                    <strong className="text-[#1B1815]">Control:</strong> {inspectedItem.correctionsApplied}
                  </p>
                  <p>
                    <strong className="text-[#1B1815]">Nota menor:</strong> {inspectedItem.honestMinorNotes}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1B1815]/15 flex items-center gap-4">
                  <div className="w-[104px] aspect-[4/3] border border-[#1B1815]/30 overflow-hidden bg-white shrink-0">
                    <img
                      src={inspectedItem.beforeUrl}
                      alt={`Anterior ${inspectedItem.title}`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full block ${
                        inspectedItem.kind === 'reserve_fix' ? 'object-cover' : 'object-contain'
                      }`}
                    />
                  </div>
                  <div className="text-xs text-[#1B1815]/75">
                    <p className="font-bold text-[#A93624]">
                      Antes: {inspectedItem.beforeAverage.toFixed(2)} / 5
                    </p>
                    <p className="mt-0.5">{inspectedItem.beforeFile}</p>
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
