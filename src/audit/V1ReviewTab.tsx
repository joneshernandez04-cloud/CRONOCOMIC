import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Eye,
  FileCode2,
  LayoutGrid,
  X,
} from 'lucide-react';
import type { PublicCard, RevealedCard } from '../../shared/types';
import { CATEGORY_META } from '../components/ComicArtwork';
import { ComicCard, type CardVariant } from '../components/ComicCard';
import {
  V1_CRITERIA_META,
  V1_MASTER_REFERENCES,
  V1_PRODUCTION_ITEMS,
  getAuditedCardByIdV1,
  type V1ProductionItem,
} from './v1ProductionData';

type V1SubView = 'before_after' | 'card_136_contexts' | 'master_compare';
type CaptureLayout = 'three_v1' | 'before_after_all' | 'cards_136';

interface V1ReviewTabProps {
  captureMode: boolean;
  onEnterCaptureMode: () => void;
  onExitCaptureMode: () => void;
  onOpenCardGallery: () => void;
}

function toPublicCard(item: V1ProductionItem): PublicCard {
  const audited = getAuditedCardByIdV1(item.id);
  return {
    id: audited.id,
    title: audited.title,
    description: audited.description,
    category: audited.category,
    illustrationId: audited.id,
  };
}

function toSyntheticRevealedCard(item: V1ProductionItem): RevealedCard {
  return {
    ...toPublicCard(item),
    year: item.syntheticPreviewYear,
    source: 'Maqueta QA (año sintético)',
  };
}

function formatKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export const V1ReviewTab: React.FC<V1ReviewTabProps> = ({
  captureMode,
  onEnterCaptureMode,
  onExitCaptureMode,
  onOpenCardGallery,
}) => {
  const [subView, setSubView] = useState<V1SubView>('before_after');
  const [captureLayout, setCaptureLayout] = useState<CaptureLayout>('three_v1');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [compareV1Id, setCompareV1Id] = useState<string>(V1_PRODUCTION_ITEMS[0].id);
  const [compareRefId, setCompareRefId] = useState<string>(V1_PRODUCTION_ITEMS[0].recommendedRefId);
  const [compareCardVariant, setCompareCardVariant] = useState<CardVariant>('hand');

  const summary = useMemo(() => {
    const beforeAvg =
      V1_PRODUCTION_ITEMS.reduce((acc, i) => acc + i.beforeAverage, 0) / V1_PRODUCTION_ITEMS.length;
    const afterAvg =
      V1_PRODUCTION_ITEMS.reduce((acc, i) => acc + i.afterAverage, 0) / V1_PRODUCTION_ITEMS.length;
    const approvedCount = V1_PRODUCTION_ITEMS.filter((i) => i.approved).length;
    return {
      beforeAvg: beforeAvg.toFixed(2),
      afterAvg: afterAvg.toFixed(2),
      delta: (afterAvg - beforeAvg).toFixed(2),
      approvedCount,
    };
  }, []);

  const inspectedIndex = useMemo(
    () => (inspectedId ? V1_PRODUCTION_ITEMS.findIndex((i) => i.id === inspectedId) : -1),
    [inspectedId]
  );
  const inspectedItem = inspectedIndex >= 0 ? V1_PRODUCTION_ITEMS[inspectedIndex] : null;

  const activeV1 = useMemo(
    () => V1_PRODUCTION_ITEMS.find((i) => i.id === compareV1Id) ?? V1_PRODUCTION_ITEMS[0],
    [compareV1Id]
  );
  const activeRef = useMemo(
    () => V1_MASTER_REFERENCES.find((r) => r.id === compareRefId) ?? V1_MASTER_REFERENCES[0],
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
        setInspectedId(V1_PRODUCTION_ITEMS[(inspectedIndex + 1) % V1_PRODUCTION_ITEMS.length].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setInspectedId(
          V1_PRODUCTION_ITEMS[
            (inspectedIndex - 1 + V1_PRODUCTION_ITEMS.length) % V1_PRODUCTION_ITEMS.length
          ].id
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [captureMode, inspectedId, inspectedIndex, onExitCaptureMode]);

  // =========================================================================
  // CLEAN CAPTURE MODE: 3 EDITORIAL V1 SVGS (SCREENSHOT READY)
  // =========================================================================
  if (captureMode) {
    return (
      <div className="min-h-screen bg-[#F3EFE6] text-[#1B1815] p-5 sm:p-7">
        <div className="max-w-[1520px] mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#1B1815]/75">
              <strong className="text-[#1B1815] font-extrabold">
                CRONOCOMIC 2.9 · Fase V1 (3 SVG editoriales nativos · 1200×896)
              </strong>
              <span aria-hidden="true">·</span>
              <span>
                Media V1 {summary.afterAvg} / 5 (antes {summary.beforeAvg} / 5)
              </span>
              <span aria-hidden="true">·</span>
              <span>Colección completa: 33 JPG + 3 SVG = 36 cartas homogéneas</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center bg-[#E7E0D0] p-0.5 rounded-md border border-[#1B1815]/15">
                {[
                  { id: 'three_v1' as const, label: '3 SVG V1 4:3' },
                  { id: 'before_after_all' as const, label: 'Antes / Después (3)' },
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

          {captureLayout === 'three_v1' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {V1_PRODUCTION_ITEMS.map((item) => (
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
                      SVG · {item.afterAverage.toFixed(2)} / 5
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {captureLayout === 'before_after_all' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {V1_PRODUCTION_ITEMS.map((item) => (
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
                        className="w-full h-full object-contain block"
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 justify-items-center pt-2">
              {V1_PRODUCTION_ITEMS.map((item) => (
                <div key={item.id} className="flex flex-col items-center gap-3">
                  <div className="w-[136px] aspect-[4/3] border border-[#1B1815] overflow-hidden bg-[#FDF8EC]">
                    <img
                      src={item.afterUrl}
                      alt={`${item.title} a 136px`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <div className="flex items-start gap-3">
                    <ComicCard card={toPublicCard(item)} revealed={false} variant="hand" />
                    <ComicCard card={toSyntheticRevealedCard(item)} revealed variant="timeline" />
                  </div>
                  <span className="text-[11px] font-code tabular-nums text-[#1B1815]/70">
                    {item.id}.svg · {item.afterAverage.toFixed(2)}/5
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
      {/* Editorial Masthead + Tabular Summary */}
      <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/65">
              <span>CRONOCOMIC 2.9</span>
              <span aria-hidden="true">·</span>
              <span>Fase V1 · Biblia Artística 2.3 (Vectorial Editorial Nativo)</span>
              <span aria-hidden="true">·</span>
              <span>Colección final: 33 JPG + 3 SVG = 36 cartas</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1B1815] text-balance">
              V1 — Redibujo SVG de alta precisión (3 ilustraciones vectoriales escalables)
            </h2>
            <p className="text-sm text-[#1B1815]/75 leading-relaxed">
              Cierre definitivo de la homogeneización artística de CRONOCOMIC 2.5–2.9: tres archivos SVG nativos independientes (viewBox 0 0 1200 896, cero imágenes incrustadas, cero base64, cero fechas y cero personajes) integrados visualmente al nivel de oficio de las 33 láminas raster aprobadas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEnterCaptureMode}
              className="px-4 py-2 rounded-md bg-[#1B1815] text-[#FDF8EC] hover:bg-[#1E3A5F] text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>MODO CAPTURA (V1)</span>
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
            <p className="text-xs text-[#1B1815]/60">Media anterior (3 SVG v2.0)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#A93624]">
              {summary.beforeAvg} / 5
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Media Fase V1 (3 SVG editoriales)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#3E6B5C]">
              {summary.afterAvg} / 5
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Mejora neta V1</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1E3A5F]">
              +{summary.delta}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Aprobación y pureza vectorial</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1B1815]">
              {summary.approvedCount} / 3 · 0 raster incrustado
            </p>
          </div>
        </div>

        {/* Sub-view Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#1B1815]/12">
          {[
            { id: 'before_after' as const, label: 'Antes / Después (3 SVG V1)', icon: ArrowLeftRight },
            { id: 'card_136_contexts' as const, label: 'Prueba a 136 px y ComicCard (Mano · Línea)', icon: Eye },
            { id: 'master_compare' as const, label: 'Comparador vs. 10 Referencias Raster Maestras', icon: FileCode2 },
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

      {/* SUBVIEW 1: BEFORE / AFTER FOR ALL 3 V1 SVGS */}
      {subView === 'before_after' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {V1_PRODUCTION_ITEMS.map((item) => {
            const audited = getAuditedCardByIdV1(item.id);
            const m = item.vectorMetrics;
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
                        <span className="font-code">{item.id}.svg</span>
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
                        <span>Antes (v2.0)</span>
                        <span className="font-code font-normal text-[#1B1815]/55">
                          320×240 · {formatKb(m.oldBytes)}
                        </span>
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
                        <span>Después (V1 SVG)</span>
                        <span className="font-code font-normal text-[#1B1815]/60">
                          1200×896 · {formatKb(m.newBytes)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectedId(item.id)}
                        className="block w-full aspect-[4/3] bg-[#FDF8EC] border border-[#1B1815]/35 overflow-hidden cursor-pointer text-left"
                        title="Ampliar SVG V1 (escalado infinito sin pixelación)"
                      >
                        <img
                          src={item.afterUrl}
                          alt={`Después ${item.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </button>
                      <p className="text-[11px] text-[#1B1815]/85 leading-snug">
                        {item.artDirectorCritique}
                      </p>
                    </div>
                  </div>

                  {/* Vector Craft Telemetry Row */}
                  <div className="bg-[#FAF7F0] border border-[#1B1815]/12 rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-code tabular-nums text-[#1B1815]/80">
                    <span>{m.paths} paths Bézier</span>
                    <span>{m.gradients} gradientes</span>
                    <span>{m.patterns} tramas</span>
                    <span>{m.clipPaths} clipPaths</span>
                    <span className="text-[#3E6B5C] font-bold">0 raster</span>
                  </div>

                  {/* 8-Criteria Tabular Breakdown */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[#1B1815]/12 text-center">
                    {V1_CRITERIA_META.map((crit) => {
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
                    <strong className="text-[#1B1815]">Correcciones aplicadas:</strong>{' '}
                    {item.correctionsApplied}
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
                      <span>Ampliar SVG</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SUBVIEW 2: 136 PX + REAL IN-GAME CARD CONTEXTS */}
      {subView === 'card_136_contexts' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#1B1815]">
                Verificación en mano, línea temporal y escala exacta de 136 px (&lt;ComicCard /&gt;)
              </h3>
              <p className="text-sm text-[#1B1815]/75">
                Comprobación real de los tres SVG editoriales nativos en ancho exacto de 136 px, mano del jugador (fecha oculta «?») y línea temporal revelada con años sintéticos QA (cero fechas reales en cliente).
              </p>
            </div>

            {/* Mesa / Línea temporal conjunta con mezcla de raster maestro para verificar integración */}
            <div className="pt-3 border-t border-[#1B1815]/12 space-y-2">
              <p className="text-xs font-bold text-[#1B1815]/70">
                Integración directa sobre tapete editorial: 3 SVG V1 junto a 2 láminas raster maestras (Don Quijote · Principia)
              </p>
              <div className="bg-[#EFE5CE] border border-[#1B1815]/20 rounded-md p-4 overflow-x-auto">
                <div className="flex items-center justify-start lg:justify-center gap-4 min-w-max">
                  <ComicCard
                    card={toSyntheticRevealedCard(V1_PRODUCTION_ITEMS[0])}
                    revealed
                    variant="timeline"
                  />
                  <ComicCard
                    card={{
                      id: 'don_quijote',
                      title: 'Publicación de Don Quijote',
                      description: 'Muestra raster maestra de integración visual.',
                      category: 'arte',
                      illustrationId: 'don_quijote',
                      year: 1600,
                      source: 'Maqueta QA',
                    }}
                    revealed
                    variant="timeline"
                  />
                  <ComicCard
                    card={toSyntheticRevealedCard(V1_PRODUCTION_ITEMS[1])}
                    revealed
                    variant="timeline"
                  />
                  <ComicCard
                    card={{
                      id: 'principia_newton',
                      title: 'Principia Mathematica de Newton',
                      description: 'Muestra raster maestra de integración visual.',
                      category: 'ciencia',
                      illustrationId: 'principia_newton',
                      year: 1685,
                      source: 'Maqueta QA',
                    }}
                    revealed
                    variant="timeline"
                  />
                  <ComicCard
                    card={toSyntheticRevealedCard(V1_PRODUCTION_ITEMS[2])}
                    revealed
                    variant="timeline"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            {V1_PRODUCTION_ITEMS.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#1B1815]/20 rounded-md p-5 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#1B1815]/12">
                  <div>
                    <h4 className="text-base font-extrabold text-[#1B1815]">
                      {item.order}. {item.title} ({item.id}.svg)
                    </h4>
                    <p className="text-xs text-[#1B1815]/65">
                      {item.protagonistObject} · Legibilidad 136 px: {item.scores.legibilidadCarta.toFixed(1)}/5
                    </p>
                  </div>
                  <span className="font-code tabular-nums text-xs font-bold text-[#3E6B5C]">
                    Media V1: {item.afterAverage.toFixed(2)} / 5
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-start">
                  {/* Enlarged 4:3 */}
                  <div className="md:col-span-2 space-y-2">
                    <p className="text-xs font-bold text-[#1B1815]/70">SVG nativo ampliado (4:3)</p>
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
                      136 × 102 px (vectorial)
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

      {/* SUBVIEW 3: SIDE-BY-SIDE COMPARISON AGAINST 10 MASTER RASTER REFERENCES */}
      {subView === 'master_compare' && (
        <div className="bg-white border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 max-w-2xl">
              <div>
                <label className="block text-xs font-bold text-[#1B1815]/70 mb-1.5">
                  Ilustración SVG Editorial V1 (viewBox 0 0 1200 896)
                </label>
                <select
                  value={activeV1.id}
                  onChange={(e) => {
                    const next = V1_PRODUCTION_ITEMS.find((i) => i.id === e.target.value);
                    setCompareV1Id(e.target.value);
                    if (next) setCompareRefId(next.recommendedRefId);
                  }}
                  className="w-full px-3 py-2 bg-[#F5ECD7] border border-[#1B1815]/30 rounded text-sm font-bold text-[#1B1815]"
                >
                  {V1_PRODUCTION_ITEMS.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.order}. {i.title} (SVG · {i.afterAverage.toFixed(2)}/5)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1B1815]/70 mb-1.5">
                  Referencia maestra raster aprobada (10)
                </label>
                <select
                  value={activeRef.id}
                  onChange={(e) => setCompareRefId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5ECD7] border border-[#1B1815]/30 rounded text-sm font-bold text-[#1B1815]"
                >
                  {V1_MASTER_REFERENCES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} (JPG · {r.average.toFixed(2)}/5)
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

          {/* Enlarged Scale */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <strong className="text-[#3E6B5C] font-extrabold">
                  FASE V1 (SVG NATIVO) · {activeV1.title}
                </strong>
                <span className="font-code tabular-nums font-bold">{activeV1.afterAverage.toFixed(2)} / 5</span>
              </div>
              <div className="w-full aspect-[4/3] border border-[#1B1815]/30 overflow-hidden bg-[#FDF8EC]">
                <img
                  src={activeV1.afterUrl}
                  alt={activeV1.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <strong className="text-[#1E3A5F] font-extrabold">
                  REFERENCIA RASTER (JPG) · {activeRef.title}
                </strong>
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

          {/* Card-size real integration test */}
          <div className="pt-5 border-t border-[#1B1815]/12 flex flex-wrap items-center justify-center gap-10">
            <div className="flex flex-col items-center gap-2">
              <ComicCard card={toPublicCard(activeV1)} revealed={false} variant={compareCardVariant} />
              <span className="text-xs font-bold text-[#3E6B5C]">SVG V1 ({activeV1.id})</span>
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
              <span className="text-xs font-bold text-[#1E3A5F]">Raster Maestro ({activeRef.id})</span>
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
          aria-label={`Inspección V1 de ${inspectedItem.title}`}
          onClick={() => setInspectedId(null)}
        >
          <div
            className="w-full max-w-5xl bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md p-5 sm:p-6 space-y-5 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-xs text-[#1B1815]/60 font-code">
                  CRONOCOMIC 2.9 · Fase V1 SVG Nativo · {inspectedItem.afterFile} · {inspectedItem.vectorMetrics.viewBox} · {formatKb(inspectedItem.vectorMetrics.newBytes)}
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
                      V1_PRODUCTION_ITEMS[
                        (inspectedIndex - 1 + V1_PRODUCTION_ITEMS.length) % V1_PRODUCTION_ITEMS.length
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
                      V1_PRODUCTION_ITEMS[(inspectedIndex + 1) % V1_PRODUCTION_ITEMS.length].id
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
                    <strong className="text-[#1B1815]">Fuentes:</strong> {inspectedItem.historicalBasis}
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
                  {V1_CRITERIA_META.map((crit) => (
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
                    <strong className="text-[#1B1815]">Correcciones:</strong>{' '}
                    {inspectedItem.correctionsApplied}
                  </p>
                  <p>
                    <strong className="text-[#1B1815]">Nota menor:</strong> {inspectedItem.honestMinorNotes}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1B1815]/15 flex items-center gap-4">
                  <div className="w-[104px] aspect-[4/3] border border-[#1B1815]/30 overflow-hidden bg-white shrink-0">
                    <img
                      src={inspectedItem.beforeUrl}
                      alt={`Antes ${inspectedItem.title}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain block"
                    />
                  </div>
                  <div className="text-xs text-[#1B1815]/75">
                    <strong className="block text-[#A93624]">Antes ({inspectedItem.beforeAverage.toFixed(2)}/5)</strong>
                    <span>{inspectedItem.beforeFile}</span>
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
