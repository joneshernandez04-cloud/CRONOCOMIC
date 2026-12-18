import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Layers,
  LayoutGrid,
  ListChecks,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_META } from '../components/ComicArtwork';
import { VISUAL_AUDIT_CARDS } from './visualAuditData';
import {
  ART_BIBLE_23,
  FUTURE_BATCH_PLAN,
  MASTER_REFERENCE_IDS,
  R1_BEFORE_AFTER_REVIEWS,
  R11_SELECTIVE_REVIEWS,
  R2_BEFORE_AFTER_REVIEWS,
  RASTER_OBJECT_TRIAGE,
  type HydratedRasterTriage,
  type TriageVerdict,
} from './artBible23Data';

export type ArtBibleSubSection = 'r2_review' | 'r1_review' | 'triage' | 'bible' | 'batches';
type TriageFilter = 'all' | 'sustituir' | 'simplificar' | 'mantener' | 'R1' | 'R2';

interface ArtBibleTriageTabProps {
  onOpenCardGallery: () => void;
  initialSubSection?: ArtBibleSubSection;
}

interface ZoomPreviewState {
  url: string;
  title: string;
  subtitle: string;
}

function verdictMeta(verdict: TriageVerdict): {
  label: string;
  textClass: string;
  markerClass: string;
} {
  if (verdict === 'sustituir') {
    return {
      label: 'Sustituir',
      textClass: 'text-[#A93624]',
      markerClass: 'bg-[#C84630]',
    };
  }
  if (verdict === 'simplificar') {
    return {
      label: 'Simplificar',
      textClass: 'text-[#8C5310]',
      markerClass: 'bg-[#D99B26]',
    };
  }
  return {
    label: 'Mantener (Protegida)',
    textClass: 'text-[#2C5547]',
    markerClass: 'bg-[#3E6B5C]',
  };
}

export const ArtBibleTriageTab: React.FC<ArtBibleTriageTabProps> = ({
  onOpenCardGallery,
  initialSubSection = 'r2_review',
}) => {
  const [subSection, setSubSection] = useState<ArtBibleSubSection>(initialSubSection);
  const [triageFilter, setTriageFilter] = useState<TriageFilter>('all');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [zoomPreview, setZoomPreview] = useState<ZoomPreviewState | null>(null);

  // Side-by-side reference benchmark comparators (Condition 3)
  const [compareR2Id, setCompareR2Id] = useState<string>('pila_volta');
  const [compareR2RefId, setCompareR2RefId] = useState<string>('penicilina');
  const [compareR1Id, setCompareR1Id] = useState<string>('don_quijote');
  const [compareRefId, setCompareRefId] = useState<string>('imprenta_gutenberg');

  const counts = useMemo(() => {
    const sustituir = RASTER_OBJECT_TRIAGE.filter((i) => i.verdict === 'sustituir').length;
    const simplificar = RASTER_OBJECT_TRIAGE.filter((i) => i.verdict === 'simplificar').length;
    const mantener = RASTER_OBJECT_TRIAGE.filter((i) => i.verdict === 'mantener').length;
    const batchR1 = RASTER_OBJECT_TRIAGE.filter((i) => i.batch === 'R1').length;
    const batchR2 = RASTER_OBJECT_TRIAGE.filter((i) => i.batch === 'R2').length;
    return {
      total: RASTER_OBJECT_TRIAGE.length,
      sustituir,
      simplificar,
      mantener,
      batchR1,
      batchR2,
    };
  }, []);

  const r2GlobalAvg = useMemo(() => {
    const sum = R2_BEFORE_AFTER_REVIEWS.reduce((acc, item) => acc + item.averageScore, 0);
    return (sum / Math.max(1, R2_BEFORE_AFTER_REVIEWS.length)).toFixed(2);
  }, []);

  const masterReferences = useMemo(
    () =>
      MASTER_REFERENCE_IDS.map((id) => VISUAL_AUDIT_CARDS.find((c) => c.id === id)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c)
      ),
    []
  );

  const selectedR2Compare =
    R2_BEFORE_AFTER_REVIEWS.find((r) => r.id === compareR2Id) ?? R2_BEFORE_AFTER_REVIEWS[0];
  const selectedR2MasterRef =
    masterReferences.find((c) => c.id === compareR2RefId) ?? masterReferences[0];

  const selectedR1Compare =
    R1_BEFORE_AFTER_REVIEWS.find((r) => r.id === compareR1Id) ?? R1_BEFORE_AFTER_REVIEWS[0];
  const selectedMasterRef =
    masterReferences.find((c) => c.id === compareRefId) ?? masterReferences[0];

  const filteredItems = useMemo(() => {
    if (triageFilter === 'all') return RASTER_OBJECT_TRIAGE;
    if (triageFilter === 'R1' || triageFilter === 'R2') {
      return RASTER_OBJECT_TRIAGE.filter((i) => i.batch === triageFilter).sort(
        (a, b) => (a.batchOrder ?? 99) - (b.batchOrder ?? 99)
      );
    }
    return RASTER_OBJECT_TRIAGE.filter((i) => i.verdict === triageFilter);
  }, [triageFilter]);

  const modalPool = subSection === 'triage' ? filteredItems : RASTER_OBJECT_TRIAGE;
  const inspectedIndex = useMemo(
    () => (inspectedId ? modalPool.findIndex((i) => i.id === inspectedId) : -1),
    [inspectedId, modalPool]
  );
  const inspectedItem: HydratedRasterTriage | null =
    inspectedIndex >= 0 ? modalPool[inspectedIndex] : null;
  const inspectedR1Before = useMemo(
    () => (inspectedItem ? R1_BEFORE_AFTER_REVIEWS.find((r) => r.id === inspectedItem.id) ?? null : null),
    [inspectedItem]
  );
  const inspectedR11Review = useMemo(
    () => (inspectedItem ? R11_SELECTIVE_REVIEWS.find((r) => r.id === inspectedItem.id) ?? null : null),
    [inspectedItem]
  );
  const inspectedR2Review = useMemo(
    () => (inspectedItem ? R2_BEFORE_AFTER_REVIEWS.find((r) => r.id === inspectedItem.id) ?? null : null),
    [inspectedItem]
  );

  useEffect(() => {
    if (!inspectedId && !zoomPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomPreview) {
          setZoomPreview(null);
          return;
        }
        setInspectedId(null);
        return;
      }
      if (zoomPreview || inspectedIndex < 0) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setInspectedId(modalPool[(inspectedIndex + 1) % modalPool.length].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setInspectedId(modalPool[(inspectedIndex - 1 + modalPool.length) % modalPool.length].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedId, inspectedIndex, modalPool, zoomPreview]);

  const keptItems = useMemo(
    () => RASTER_OBJECT_TRIAGE.filter((i) => i.verdict === 'mantener'),
    []
  );

  return (
    <section className="space-y-6">
      {/* Editorial Masthead & Sub-Navigation */}
      <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/65">
              <span>CRONOCOMIC 2.4 · Biblia Artística 2.3</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#2C5547]">Lote R2 aprobado (4 / 4)</span>
              <span aria-hidden="true">·</span>
              <span>R1 + R1.1 protegidas (6)</span>
              <span aria-hidden="true">·</span>
              <span>8 Mantener protegidas</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B1815] tracking-tight text-balance">
              Objeto Protagonista — {ART_BIBLE_23.title}
            </h2>
            <p className="text-sm text-[#1B1815]/80 leading-relaxed">
              {ART_BIBLE_23.definitivePrinciple}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCardGallery}
            className="px-3.5 py-2 rounded-md text-xs font-bold border border-[#1B1815]/25 bg-[#F5ECD7] text-[#1B1815] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Ver Galería neutral (36)</span>
          </button>
        </div>

        {/* Clean Unboxed Tabular Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-b border-[#1B1815]/15 pb-5">
          <div>
            <p className="text-xs text-[#2C5547] font-semibold">Lote R2 ejecutado</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#2C5547]">
              {R2_BEFORE_AFTER_REVIEWS.length} / 4
            </p>
          </div>
          <div>
            <p className="text-xs text-[#2C5547] font-semibold">Media R2 (8 criterios)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#2C5547]">
              {r2GlobalAvg} / 5
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1E3A5F] font-semibold">R1 + R1.1 protegidas</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1E3A5F]">
              {counts.batchR1} / 6
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Protegidas (Mantener)</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1B1815]">
              {counts.mantener}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#1B1815]/60">Colección Raster</p>
            <p className="text-2xl font-extrabold font-code tabular-nums text-[#1B1815]">
              {counts.total} / 18
            </p>
          </div>
        </div>

        {/* Segmented Sub-View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
            {[
              { id: 'r2_review' as const, label: 'R2 — Antes / Después (4)', icon: Sparkles },
              { id: 'r1_review' as const, label: 'R1.1 + Evaluación R1 (6)', icon: ArrowLeftRight },
              { id: 'triage' as const, label: 'Triaje 18 Raster', icon: ListChecks },
              { id: 'bible' as const, label: 'Biblia Artística 2.3', icon: BookOpen },
              { id: 'batches' as const, label: 'Estado de Lotes (R1 / R2)', icon: Layers },
            ].map((item) => {
              const Icon = item.icon;
              const active = subSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubSection(item.id)}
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

          {subSection === 'triage' && (
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F5ECD7] border border-[#1B1815]/20 rounded-md">
              {[
                { id: 'all' as const, label: `Todas (${counts.total})` },
                { id: 'R2' as const, label: `R2 Ejecutadas (${counts.batchR2})` },
                { id: 'R1' as const, label: `R1 Ejecutadas (${counts.batchR1})` },
                { id: 'mantener' as const, label: `Protegidas (${counts.mantener})` },
              ].map((opt) => {
                const active = triageFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTriageFilter(opt.id)}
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
          )}
        </div>
      </div>

      {/* SUB-VIEW R2: CRONOCOMIC 2.4 — R2 BEFORE / AFTER + 8-CRITERIA ART DIRECTOR RUBRIC */}
      {subSection === 'r2_review' && (
        <div className="space-y-6">
          {/* 1. Joint 4-Plate R2 Overview */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-xs font-code font-bold text-[#2C5547]">
                  CRONOCOMIC 2.4 · Lote R2 completado (4 de 4 aprobadas · 6 activos generados en total · 1200 × 896 px)
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  Vista conjunta de las 4 nuevas láminas R2 — Objeto Protagonista
                </h3>
                <p className="text-xs text-[#1B1815]/75 mt-1">
                  Las 6 cartas de R1/R1.1, las 8 cartas protegidas en Mantener y las 18 ilustraciones SVG permanecen intactas. Cero fechas en las ilustraciones.
                </p>
              </div>
              <span className="text-xs font-code font-extrabold tabular-nums text-[#2C5547]">
                Media global 8 criterios: {r2GlobalAvg} / 5.00
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {R2_BEFORE_AFTER_REVIEWS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setInspectedId(item.id)}
                  className="text-left group space-y-2 cursor-pointer"
                >
                  <div className="w-full aspect-[4/3] overflow-hidden border border-[#1B1815]/30 bg-white">
                    <img
                      src={item.card.assetUrl}
                      alt={item.card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block transition-transform duration-150 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-code">
                      <span className="text-[#1B1815]/65">R2.{item.order} · {item.id}</span>
                      <span className="text-[#2C5547] font-extrabold tabular-nums">
                        {item.averageScore.toFixed(2)} / 5
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[#1B1815] leading-snug">
                      {item.card.title}
                    </p>
                    <p className="text-xs text-[#1B1815]/70 tabular-nums">
                      Objeto {item.objectDominanceAfter} · Personajes: {item.charactersBefore} → {item.charactersAfter}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Side-by-Side Before / After R2 Audit + 8-Criteria Director Evaluation */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/25 rounded-md p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-xs font-code text-[#1E3A5F]">
                  Comparativa Antes / Después · Haz clic en cualquier imagen para ampliarla a pantalla completa sin recortes
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  R2 — Antes / Después y evaluación del Director Artístico (8 criterios)
                </h3>
              </div>
              <span className="text-xs font-code text-[#1B1815]/65 tabular-nums">
                Umbral mínimo: 4.30 / 5 · Ningún criterio &lt; 4.0
              </span>
            </div>

            <div className="space-y-7">
              {R2_BEFORE_AFTER_REVIEWS.map((item) => (
                <article
                  key={item.id}
                  className="border-t border-[#1B1815]/15 pt-6 first:border-t-0 first:pt-0 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs font-code text-[#1E3A5F]">
                        R2.{item.order} · {item.id} · {item.iterationsUsed}
                      </p>
                      <h4 className="text-base font-extrabold text-[#1B1815]">
                        {item.card.title}
                      </h4>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-code tabular-nums">
                      <span className="text-[#1B1815]/75">
                        Personajes: <strong>{item.charactersBefore} → {item.charactersAfter}</strong> · Objeto <strong>{item.objectDominanceAfter}</strong>
                      </span>
                      <span className="font-extrabold text-[#2C5547]">
                        Media: {item.averageScore.toFixed(2)} / 5
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* BEFORE (Archived) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <p className="font-bold text-[#A93624]">
                          ANTES (versión previa archivada)
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setZoomPreview({
                              url: item.beforeUrl,
                              title: `ANTES — ${item.card.title}`,
                              subtitle: `Versión previa archivada (${item.beforeFile})`,
                            })
                          }
                          className="font-bold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Expand className="w-3 h-3" />
                          <span>Ampliar</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setZoomPreview({
                            url: item.beforeUrl,
                            title: `ANTES — ${item.card.title}`,
                            subtitle: `Versión previa archivada (${item.beforeFile})`,
                          })
                        }
                        className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/25 bg-white block group cursor-pointer"
                        aria-label={`Ampliar versión anterior de ${item.card.title}`}
                      >
                        <img
                          src={item.beforeUrl}
                          alt={`Antes R2: ${item.card.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block transition-transform duration-150 group-hover:scale-[1.01]"
                        />
                      </button>
                      <p className="text-xs text-[#1B1815]/75 leading-relaxed">
                        <strong className="text-[#A93624]">Diagnóstico previo:</strong> {item.beforeSummary}
                      </p>
                    </div>

                    {/* AFTER (Active R2) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <p className="font-bold text-[#2C5547]">
                          DESPUÉS (Lote R2 activo · 1200 × 896 px)
                        </p>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setZoomPreview({
                                url: item.card.assetUrl,
                                title: `DESPUÉS (R2) — ${item.card.title}`,
                                subtitle: `Lámina activa R2 · ${item.card.fileId} · 1200 × 896 px`,
                              })
                            }
                            className="font-bold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                          >
                            <Expand className="w-3 h-3" />
                            <span>Ampliar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInspectedId(item.id)}
                            className="font-bold text-[#1B1815]/75 hover:text-[#1B1815] hover:underline whitespace-nowrap cursor-pointer"
                          >
                            Ficha
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setZoomPreview({
                            url: item.card.assetUrl,
                            title: `DESPUÉS (R2) — ${item.card.title}`,
                            subtitle: `Lámina activa R2 · ${item.card.fileId} · 1200 × 896 px`,
                          })
                        }
                        className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white block group cursor-pointer"
                        aria-label={`Ampliar nueva versión R2 de ${item.card.title}`}
                      >
                        <img
                          src={item.card.assetUrl}
                          alt={`Después R2: ${item.card.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block transition-transform duration-150 group-hover:scale-[1.01]"
                        />
                      </button>
                      <p className="text-xs text-[#1B1815]/85 leading-relaxed">
                        <strong className="text-[#2C5547]">Resolución R2:</strong> {item.afterSummary}
                      </p>
                    </div>
                  </div>

                  {/* 8-Criteria Art Director Rubric + Corrections Log */}
                  <div className="bg-[#F5ECD7]/70 border border-[#1B1815]/15 rounded p-3.5 space-y-2.5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-[11px]">
                      {[
                        ['Identificación', item.scores.identificacionInmediata],
                        ['Protagonismo', item.scores.protagonismoObjeto],
                        ['Calidad dibujo', item.scores.calidadDibujo],
                        ['Composición', item.scores.composicion],
                        ['Fidelidad', item.scores.fidelidadHistoricaCientifica],
                        ['Ligne Claire', item.scores.coherenciaLigneClaire],
                        ['Legib. carta', item.scores.legibilidadCarta],
                        ['Paleta', item.scores.coherenciaCromatica],
                      ].map(([label, score]) => (
                        <div key={String(label)} className="border-l border-[#1B1815]/20 pl-2">
                          <p className="text-[#1B1815]/65 truncate">{label}</p>
                          <p className="font-code font-extrabold text-[#1B1815] tabular-nums">
                            {Number(score).toFixed(1)} / 5
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#1B1815]/10 pt-2.5 space-y-1.5 text-xs text-[#1B1815]/85">
                      <p className="leading-relaxed">
                        <strong className="text-[#2C5547]">Dictamen Director Artístico:</strong> {item.directorVerdictNote}
                      </p>
                      <ul className="space-y-1">
                        {item.critiqueAndCorrections.map((note) => (
                          <li key={note} className="leading-relaxed">
                            • {note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 3. Side-by-Side Comparison: R2 vs Master References */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-code text-[#1E3A5F] inline-flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Contraste editorial · Coherencia con el catálogo aprobado</span>
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  Comparador Lote R2 frente a referencias maestras
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 font-bold text-[#1B1815]">
                  <span>Lote R2:</span>
                  <select
                    value={compareR2Id}
                    onChange={(e) => setCompareR2Id(e.target.value)}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1.5 font-bold text-[#1B1815]"
                  >
                    {R2_BEFORE_AFTER_REVIEWS.map((r) => (
                      <option key={r.id} value={r.id}>
                        R2.{r.order} · {r.card.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 font-bold text-[#1B1815]">
                  <span>Referencia:</span>
                  <select
                    value={compareR2RefId}
                    onChange={(e) => setCompareR2RefId(e.target.value)}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1.5 font-bold text-[#1B1815]"
                  >
                    {masterReferences.map((ref) => (
                      <option key={ref.id} value={ref.id}>
                        {ref.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#1E3A5F]">
                    NUEVA R2 · {selectedR2Compare.card.title}
                  </span>
                  <span className="font-code text-[#1B1815]/60">{selectedR2Compare.card.fileId}</span>
                </div>
                <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                  <img
                    src={selectedR2Compare.card.assetUrl}
                    alt={selectedR2Compare.card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <p className="text-xs text-[#1B1815]/80 leading-relaxed">
                  {selectedR2Compare.referenceComparisonNote}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#2C5547]">
                    REFERENCIA PROTEGIDA · {selectedR2MasterRef.title}
                  </span>
                  <span className="font-code text-[#1B1815]/60">{selectedR2MasterRef.fileId}</span>
                </div>
                <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                  <img
                    src={selectedR2MasterRef.assetUrl}
                    alt={selectedR2MasterRef.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <p className="text-xs text-[#1B1815]/75 leading-relaxed">
                  Referencia aprobada y protegida (sin modificaciones). Contrasta contorno sepia #1B1815, saturación contenida y claridad focal.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 0: R1.1 SELECTIVE CORRECTIONS + R1 JOINT EVALUATION + MASTER REFERENCE COMPARATOR */}
      {subSection === 'r1_review' && (
        <div className="space-y-6">
          {/* 0. Dedicated R1.1 Selective Corrections Showcase (3 Cards: R1 -> R1.1 + 7 Art Director Criteria) */}
          <div className="bg-[#FDF8EC] border-2 border-[#1E3A5F]/40 rounded-md p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-xs font-code font-bold text-[#1E3A5F]">
                  CRONOCOMIC 2.3 — R1.1 · Correcciones artísticas selectivas (máx. 3 nuevos activos raster)
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  Antes (R1) → Después (R1.1): Don Quijote, Vacuna de Jenner y ARPANET
                </h3>
                <p className="text-xs text-[#1B1815]/75 mt-1">
                  Rayos X, Piedra de Rosetta y Bombilla de Edison permanecen intactas y protegidas. Cero fechas impresas y tipografía vectorial externa controlada.
                </p>
              </div>
              <span className="text-xs font-code font-bold text-[#2C5547]">
                Media Director Artístico: 4.88 / 5.00
              </span>
            </div>

            <div className="space-y-6">
              {R11_SELECTIVE_REVIEWS.map((item) => (
                <article
                  key={item.id}
                  className="border-t border-[#1B1815]/15 pt-5 first:border-t-0 first:pt-0 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs font-code text-[#1E3A5F]">
                        R1.1.{item.order} · {item.id} · {item.typographyNote}
                      </p>
                      <h4 className="text-base font-extrabold text-[#1B1815]">
                        {item.card.title}
                      </h4>
                    </div>
                    <span className="text-xs font-code tabular-nums font-extrabold text-[#2C5547]">
                      Nota media: {item.averageScore.toFixed(2)} / 5
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-[#A93624]">
                        ANTES (versión R1 archivada)
                      </p>
                      <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/25 bg-white">
                        <img
                          src={item.r1BeforeUrl}
                          alt={`Antes R1: ${item.card.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>
                      <p className="text-xs text-[#1B1815]/75 leading-relaxed">
                        <strong className="text-[#A93624]">Problema detectado:</strong> {item.problemDetectedInR1}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <p className="font-bold text-[#2C5547]">
                          DESPUÉS (corrección R1.1 activa · 1200 × 896 px)
                        </p>
                        <button
                          type="button"
                          onClick={() => setInspectedId(item.id)}
                          className="font-bold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Expand className="w-3 h-3" />
                          <span>Ampliar</span>
                        </button>
                      </div>
                      <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                        <img
                          src={item.card.assetUrl}
                          alt={`Después R1.1: ${item.card.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>
                      <p className="text-xs text-[#1B1815]/85 leading-relaxed">
                        <strong className="text-[#2C5547]">Dictamen Director Artístico:</strong> {item.directorCritiqueNotes}
                      </p>
                    </div>
                  </div>

                  {/* 7-criteria Art Director rubric */}
                  <div className="bg-[#F5ECD7]/70 border border-[#1B1815]/15 rounded p-3.5 space-y-2.5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-[11px]">
                      {[
                        ['Identificación', item.scores.identificacionInmediata],
                        ['Protagonismo', item.scores.protagonismoObjeto],
                        ['Calidad dibujo', item.scores.calidadDibujo],
                        ['Composición', item.scores.composicion],
                        ['Fidelidad hist.', item.scores.fidelidadHistorica],
                        ['Paleta', item.scores.coherenciaCromatica],
                        ['Legib. carta', item.scores.legibilidadCarta],
                      ].map(([label, score]) => (
                        <div key={String(label)} className="border-l border-[#1B1815]/20 pl-2">
                          <p className="text-[#1B1815]/65 truncate">{label}</p>
                          <p className="font-code font-extrabold text-[#1B1815] tabular-nums">
                            {Number(score).toFixed(1)} / 5
                          </p>
                        </div>
                      ))}
                    </div>
                    <ul className="space-y-1 text-xs text-[#1B1815]/85 border-t border-[#1B1815]/10 pt-2">
                      {item.acceptedCorrections.map((corr) => (
                        <li key={corr} className="leading-relaxed">
                          • {corr}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 1. All 6 R1 + R1.1 Plates Together (Joint Visual Coherence Evaluation) */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-xs font-code text-[#2C5547]">
                  Vista conjunta R1 + R1.1 · 3 aprobadas protegidas + 3 corregidas antes de autorizar R2
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  Las 6 láminas de Objeto Protagonista (1200 × 896 px · 0 personas)
                </h3>
              </div>
              <span className="text-xs font-code text-[#1B1815]/60">
                Haz clic en cualquier carta para abrir el visor ampliado
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {R1_BEFORE_AFTER_REVIEWS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setInspectedId(item.id)}
                  className="text-left group space-y-2 cursor-pointer"
                >
                  <div className="w-full aspect-[4/3] overflow-hidden border border-[#1B1815]/30 bg-white">
                    <img
                      src={item.card.assetUrl}
                      alt={item.card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block transition-transform duration-150 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-code text-[#1B1815]/65">
                      <span>R1.{item.order} · {item.id}</span>
                      <span
                        className={
                          item.r1Status === 'Corregida en R1.1'
                            ? 'text-[#1E3A5F] font-bold'
                            : 'text-[#2C5547] font-bold'
                        }
                      >
                        {item.r1Status}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[#1B1815] leading-snug">
                      {item.card.title}
                    </p>
                    <p className="text-xs text-[#1B1815]/70">{item.interventionType}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Condition 3: Side-by-Side Comparison against Master References (Gutenberg, Gioconda, Penicilina...) */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-code text-[#1E3A5F] inline-flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Condición 3 · Contraste directo con las mejores ilustraciones actuales</span>
                </p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  Comparador R1 frente a referencias maestras (Gutenberg, Gioconda, Penicilina)
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5 font-bold text-[#1B1815]">
                  <span>Lote R1:</span>
                  <select
                    value={compareR1Id}
                    onChange={(e) => setCompareR1Id(e.target.value)}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1.5 font-bold text-[#1B1815]"
                  >
                    {R1_BEFORE_AFTER_REVIEWS.map((r) => (
                      <option key={r.id} value={r.id}>
                        R1.{r.order} · {r.card.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="inline-flex items-center gap-1.5 font-bold text-[#1B1815]">
                  <span>Referencia:</span>
                  <select
                    value={compareRefId}
                    onChange={(e) => setCompareRefId(e.target.value)}
                    className="bg-[#F5ECD7] border border-[#1B1815]/30 rounded px-2.5 py-1.5 font-bold text-[#1B1815]"
                  >
                    {masterReferences.map((ref) => (
                      <option key={ref.id} value={ref.id}>
                        {ref.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#1E3A5F]">
                    NUEVA R1 · {selectedR1Compare.card.title}
                  </span>
                  <span className="font-code text-[#1B1815]/60">{selectedR1Compare.card.fileId}</span>
                </div>
                <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                  <img
                    src={selectedR1Compare.card.assetUrl}
                    alt={selectedR1Compare.card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <p className="text-xs text-[#1B1815]/80 leading-relaxed">
                  {selectedR1Compare.referenceComparisonNote}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#2C5547]">
                    REFERENCIA PROTEGIDA · {selectedMasterRef.title}
                  </span>
                  <span className="font-code text-[#1B1815]/60">{selectedMasterRef.fileId}</span>
                </div>
                <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                  <img
                    src={selectedMasterRef.assetUrl}
                    alt={selectedMasterRef.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
                <p className="text-xs text-[#1B1815]/75 leading-relaxed">
                  Referencia aprobada y protegida (sin modificaciones). Verifica coherencia de contorno sepia, saturación contenida y lectura inmediata.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Full Before / After R1 Audit (6 Cards) */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-5">
            <div className="space-y-1 border-b border-[#1B1815]/15 pb-3">
              <p className="text-xs font-code text-[#1B1815]/60">
                Antes / Después · De escena histórica recargada a lámina editorial de objeto
              </p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                Comparativa individual de las 6 intervenciones de R1
              </h3>
            </div>

            <div className="space-y-6">
              {R1_BEFORE_AFTER_REVIEWS.map((item) => (
                <article
                  key={item.id}
                  className="border-t border-[#1B1815]/15 pt-5 first:border-t-0 first:pt-0 space-y-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs font-code text-[#1E3A5F]">
                        R1.{item.order} · {item.id} · {item.interventionType}
                      </p>
                      <h4 className="text-base font-extrabold text-[#1B1815]">
                        {item.card.title}
                      </h4>
                    </div>
                    <span className="text-xs font-code tabular-nums text-[#2C5547] font-bold">
                      Personajes: {item.charactersBefore} → {item.charactersAfter} · Objeto {item.objectDominanceAfter}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-[#A93624]">ANTES (versión previa archivada)</p>
                      <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/25 bg-white">
                        <img
                          src={item.beforeUrl}
                          alt={`Antes: ${item.card.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>
                      <p className="text-xs text-[#1B1815]/75 leading-relaxed">{item.beforeSummary}</p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <p className="font-bold text-[#2C5547]">DESPUÉS (Lote R1 — activa en el juego)</p>
                        <button
                          type="button"
                          onClick={() => setInspectedId(item.id)}
                          className="font-bold text-[#1E3A5F] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Expand className="w-3 h-3" />
                          <span>Ampliar</span>
                        </button>
                      </div>
                      <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/30 bg-white">
                        <img
                          src={item.card.assetUrl}
                          alt={`Después R1: ${item.card.title}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block"
                        />
                      </div>
                      <p className="text-xs text-[#1B1815]/85 leading-relaxed">{item.afterSummary}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 1: INTERACTIVE TRIAGE OF ALL 18 EXISTING RASTER CARDS */}
      {subSection === 'triage' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#1B1815]/70">
            <span className="tabular-nums">
              Mostrando {filteredItems.length} de {counts.total} ilustraciones raster
            </span>
            <span>Las 18 ilustraciones raster están alineadas con la Biblia 2.3: 6 en R1/R1.1, 4 completadas en R2 y 8 protegidas en Mantener</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredItems.map((item) => {
              const v = verdictMeta(item.verdict);
              const isR1Done = item.batch === 'R1';
              const isR2Done = item.batch === 'R2';
              const isDone = isR1Done || isR2Done;
              const r2Match = isR2Done ? R2_BEFORE_AFTER_REVIEWS.find((r) => r.id === item.id) : undefined;
              const objectShareDisplay = isR2Done
                ? (r2Match?.objectDominanceAfter ?? '~80 %')
                : isR1Done
                ? '~80 %'
                : item.currentObjectShare;
              const charactersDisplay = isR2Done
                ? (r2Match?.charactersAfter ?? 0)
                : isR1Done
                ? 0
                : item.currentCharactersCount;
              return (
                <article
                  key={item.id}
                  className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <button
                    type="button"
                    onClick={() => setInspectedId(item.id)}
                    className="sm:col-span-5 bg-[#E8E2D4] border-b sm:border-b-0 sm:border-r border-[#1B1815]/15 p-3 flex flex-col justify-between gap-2 text-left group cursor-pointer"
                    aria-label={`Inspeccionar ${item.card.title}`}
                  >
                    <div className="w-full aspect-[4/3] overflow-hidden border border-[#1B1815]/25 bg-white">
                      <img
                        src={item.card.assetUrl}
                        alt={item.card.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block transition-transform duration-150 group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#1B1815]/70">
                      <span className="font-code truncate">
                        #{String(item.catalogPosition).padStart(2, '0')} · {item.id}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#1E3A5F] whitespace-nowrap shrink-0">
                        <Expand className="w-3 h-3" />
                        <span>Ampliar</span>
                      </span>
                    </div>
                  </button>

                  <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-extrabold inline-flex items-center gap-1.5 ${
                            isDone ? 'text-[#2C5547]' : v.textClass
                          }`}
                        >
                          <span
                            className={`inline-block w-2 h-2 ${
                              isDone ? 'bg-[#3E6B5C]' : v.markerClass
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {isR2Done
                              ? `R2 Ejecutada (${v.label})`
                              : isR1Done
                              ? `R1 Ejecutada (${v.label})`
                              : v.label}
                          </span>
                        </span>
                        <span className="text-[#1B1815]/65 font-code tabular-nums">
                          {item.batch === 'mantener'
                            ? 'Protegida'
                            : item.batch === 'R1'
                            ? `R1 · #${item.batchOrder} lista`
                            : `R2 · #${item.batchOrder} lista`}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-[#1B1815] leading-snug">
                        {item.card.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#1B1815]/70 border-y border-[#1B1815]/10 py-2">
                        <span className="tabular-nums">
                          Objeto: <strong className="font-code text-[#1B1815]">{objectShareDisplay}</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Personajes: <strong className="font-code text-[#1B1815]">{charactersDisplay}</strong>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Lectura: <strong className="text-[#1B1815]">{isDone ? 'Alta' : item.immediateCardReadability}</strong>
                        </span>
                      </div>

                      <p className="text-xs text-[#1B1815]/80 leading-relaxed">
                        <strong className="text-[#1B1815]">
                          {isDone ? 'Evaluación previa resuelta:' : 'Diagnóstico:'}
                        </strong>{' '}
                        {item.diagnosis}
                      </p>

                      <p className="text-xs text-[#1B1815]/80 leading-relaxed">
                        <strong className="text-[#1E3A5F]">Objeto protagonista:</strong> {item.targetObject}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#1B1815]/10 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#1B1815]/65">{item.targetCharacterPolicy}</span>
                      <button
                        type="button"
                        onClick={() => setInspectedId(item.id)}
                        className="font-bold text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ver ficha completa
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: ART BIBLE 2.3 SPECIFICATION (WITH CONSOLIDATED CONDITIONS) */}
      {subSection === 'bible' && (
        <div className="space-y-6">
          {/* Definitive Artistic Principle & 3 Consolidated Conditions */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-code text-[#1E3A5F]">00 · Principio artístico definitivo y condiciones consolidadas</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                Láminas históricas ilustradas, no reconstrucciones cinematográficas
              </h3>
              <p className="text-sm text-[#1B1815]/85 leading-relaxed max-w-3xl">
                {ART_BIBLE_23.definitivePrinciple}
              </p>
            </div>
            <ol className="space-y-2.5 text-sm text-[#1B1815]/85">
              {ART_BIBLE_23.productionConditions.map((cond, idx) => (
                <li key={cond} className="border-t border-[#1B1815]/15 pt-2.5 flex gap-3 leading-relaxed">
                  <span className="font-code font-extrabold text-[#1E3A5F] tabular-nums shrink-0">
                    Condición {idx + 1}.
                  </span>
                  <span>{cond}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 1. Mandatory 4-Tier Visual Hierarchy */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-code text-[#1B1815]/60">01 · Jerarquía visual obligatoria</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                Composición centrada en el objeto (70 %–85 %)
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ART_BIBLE_23.hierarchy.map((tier) => (
                <div
                  key={tier.index}
                  className="border-t border-[#1B1815]/15 pt-3 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#1B1815]">
                      {tier.index}. {tier.role}
                    </h4>
                    <span className="text-xs font-code font-bold text-[#1E3A5F] tabular-nums whitespace-nowrap">
                      {tier.share}
                    </span>
                  </div>
                  <p className="text-sm text-[#1B1815]/80 leading-relaxed">{tier.rule}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Preserved Style Traits vs. Prohibitions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-3">
              <p className="text-xs font-code text-[#2C5547]">02 · Identidad que se conserva</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                Lenguaje Ligne Claire de CRONOCOMIC
              </h3>
              <ul className="space-y-2 text-sm text-[#1B1815]/85">
                {ART_BIBLE_23.preservedTraits.map((trait) => (
                  <li key={trait} className="border-t border-[#1B1815]/10 pt-2 leading-relaxed">
                    {trait}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-3">
              <p className="text-xs font-code text-[#A93624]">03 · Prohibiciones compositivas</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                Lo que debemos evitar
              </h3>
              <ul className="space-y-2 text-sm text-[#1B1815]/85">
                {ART_BIBLE_23.prohibitions.map((rule) => (
                  <li key={rule} className="border-t border-[#1B1815]/10 pt-2 leading-relaxed">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. Canonical Examples from Brief */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-code text-[#1B1815]/60">04 · Casos canónicos de la nueva dirección</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                Ejemplos de aplicación directa
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {ART_BIBLE_23.canonicalExamples.map((ex) => (
                <div key={ex.event} className="border-t border-[#1B1815]/15 pt-3 space-y-2">
                  <h4 className="text-sm font-extrabold text-[#1B1815]">{ex.event}</h4>
                  <p className="text-xs text-[#2C5547] leading-relaxed">
                    <strong>Dirección aprobada:</strong> {ex.doRule}
                  </p>
                  <p className="text-xs text-[#A93624] leading-relaxed">
                    <strong>Evitar:</strong> {ex.dontRule}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Art Director 5 Pre-Creation Questions & 7 Approval Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-3">
              <p className="text-xs font-code text-[#1E3A5F]">05 · Cuestionario previo obligatorio</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                5 preguntas antes de crear cada carta
              </h3>
              <ol className="space-y-2 text-sm text-[#1B1815]/85">
                {ART_BIBLE_23.fiveQuestions.map((q, idx) => (
                  <li key={q} className="border-t border-[#1B1815]/10 pt-2 flex gap-2.5 leading-relaxed">
                    <span className="font-code font-bold text-[#1E3A5F] tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{q}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-3">
              <p className="text-xs font-code text-[#1E3A5F]">06 · Puerta de aprobación del Director Artístico</p>
              <h3 className="text-lg font-extrabold text-[#1B1815]">
                7 controles obligatorios de validación
              </h3>
              <ol className="space-y-2 text-sm text-[#1B1815]/85">
                {ART_BIBLE_23.sevenApprovalChecks.map((check, idx) => (
                  <li key={check} className="border-t border-[#1B1815]/10 pt-2 flex gap-2.5 leading-relaxed">
                    <span className="font-code font-bold text-[#2C5547] tabular-nums shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{check}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 5. Object-First Reference Catalog */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-3">
            <p className="text-xs font-code text-[#1B1815]/60">07 · Guía rápida de objeto protagonista</p>
            <h3 className="text-lg font-extrabold text-[#1B1815]">
              Aplicación a cartas actuales y futuras
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 pt-1">
              {ART_BIBLE_23.objectFirstReferenceList.map((row) => (
                <div key={row.event} className="border-t border-[#1B1815]/10 pt-2 text-xs">
                  <p className="font-extrabold text-[#1B1815]">{row.event}</p>
                  <p className="text-[#1B1815]/75">{row.object}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: BATCH ROADMAP (R1 COMPLETED, R2 ON HOLD, 8 PROTECTED) */}
      {subSection === 'batches' && (
        <div className="space-y-6">
          {FUTURE_BATCH_PLAN.map((batch) => (
            <div
              key={batch.id}
              className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1B1815]/15 pb-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/65">
                    <span className="font-code font-bold text-[#1E3A5F]">{batch.maxCapNote}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#2C5547]">
                      {batch.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1B1815]">{batch.name}</h3>
                  <p className="text-sm text-[#1B1815]/80 leading-relaxed">{batch.rationale}</p>
                </div>
                <span className="text-sm font-code font-extrabold tabular-nums text-[#1E3A5F]">
                  {batch.items.length} cartas
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {batch.items.map((item) => {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setInspectedId(item.id)}
                      className="text-left border border-[#1B1815]/20 bg-[#F5ECD7]/50 hover:bg-[#F5ECD7] rounded p-3.5 space-y-2.5 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-code font-bold text-[#1B1815]/70 tabular-nums">
                          {batch.id}.{item.batchOrder} · {item.id}
                        </span>
                        <span className="font-extrabold text-[#2C5547]">
                          Ejecutada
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
                        <p className="text-xs text-[#1B1815]/75 leading-relaxed">
                          <strong className="text-[#1E3A5F]">Objeto:</strong> {item.targetObject}
                        </p>
                        <p className="text-[11px] font-code text-[#1B1815]/60">
                          {item.targetCharacterPolicy}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Preserved 8 Cards in Mantener (Protected) */}
          <div className="bg-[#FDF8EC] border border-[#1B1815]/20 rounded-md p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1B1815]/15 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-code text-[#2C5547]">Condición 2 · Protegidas sin cambios</p>
                <h3 className="text-lg font-extrabold text-[#1B1815]">
                  8 cartas raster protegidas en Mantener
                </h3>
                <p className="text-sm text-[#1B1815]/80">
                  No se modifican ni se uniforman artificialmente; permanecen intactas como referencias del catálogo.
                </p>
              </div>
              <span className="text-sm font-code font-extrabold tabular-nums text-[#2C5547] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{keptItems.length} protegidas</span>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {keptItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setInspectedId(item.id)}
                  className="text-left border border-[#1B1815]/15 bg-[#F5ECD7]/40 hover:bg-[#F5ECD7] rounded p-2.5 space-y-2 transition-colors cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#1B1815]/20 bg-white">
                    <img
                      src={item.card.assetUrl}
                      alt={item.card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-extrabold text-[#1B1815] leading-snug">
                      {item.card.title}
                    </p>
                    <p className="text-[11px] font-code text-[#1B1815]/60 truncate">
                      {item.id} · Objeto {item.currentObjectShare}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Uncropped Inspection & Art Director Sheet Modal */}
      {inspectedItem && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/85 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha de dirección artística: ${inspectedItem.card.title}`}
          onClick={() => setInspectedId(null)}
        >
          <div
            className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md max-w-5xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#1B1815]/70">
                  <span
                    className={`font-extrabold ${
                      inspectedItem.batch === 'R1' || inspectedItem.batch === 'R2'
                        ? 'text-[#2C5547]'
                        : verdictMeta(inspectedItem.verdict).textClass
                    }`}
                  >
                    {inspectedItem.batch === 'R2'
                      ? 'LOTE R2 EJECUTADO'
                      : inspectedItem.batch === 'R1'
                      ? 'LOTE R1 EJECUTADO'
                      : verdictMeta(inspectedItem.verdict).label.toUpperCase()}
                  </span>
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
                aria-label="Cerrar ficha de auditoría"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Uncropped Current Asset (and Before R1/R2 if applicable) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className="bg-[#E8E2D4] border border-[#1B1815]/25 rounded p-3 flex flex-col items-center gap-2">
                  <img
                    src={inspectedItem.card.assetUrl}
                    alt={inspectedItem.card.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[48vh] w-auto max-w-full object-contain block bg-white border border-[#1B1815]/30"
                  />
                  <p className="text-[11px] font-code text-[#1B1815]/65">
                    {inspectedItem.batch === 'R2'
                      ? 'Nueva lámina R2 activa'
                      : inspectedItem.batch === 'R1'
                      ? 'Nueva lámina R1 activa'
                      : 'Lámina actual'}{' '}
                    · {inspectedItem.card.fileId}
                  </p>
                </div>

                {inspectedR2Review && (
                  <div className="bg-[#F5ECD7] border border-[#1B1815]/20 rounded p-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomPreview({
                          url: inspectedR2Review.beforeUrl,
                          title: `ANTES (R2) — ${inspectedItem.card.title}`,
                          subtitle: `Versión previa archivada (${inspectedR2Review.beforeFile})`,
                        })
                      }
                      className="w-28 aspect-[4/3] overflow-hidden border border-[#1B1815]/25 shrink-0 bg-white cursor-pointer"
                      aria-label={`Ampliar versión anterior de ${inspectedItem.card.title}`}
                    >
                      <img
                        src={inspectedR2Review.beforeUrl}
                        alt={`Antes R2: ${inspectedItem.card.title}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover block"
                      />
                    </button>
                    <div className="text-xs space-y-1">
                      <p className="font-extrabold text-[#A93624]">Versión previa archivada antes de R2</p>
                      <p className="text-[#1B1815]/75">{inspectedR2Review.beforeSummary}</p>
                    </div>
                  </div>
                )}

                {inspectedR11Review && (
                  <div className="bg-[#EEF2F7] border border-[#1E3A5F]/25 rounded p-3 flex items-center gap-3">
                    <img
                      src={inspectedR11Review.r1BeforeUrl}
                      alt={`Antes R1 (corregida en R1.1): ${inspectedItem.card.title}`}
                      referrerPolicy="no-referrer"
                      className="w-28 aspect-[4/3] object-cover border border-[#1B1815]/25 shrink-0 bg-white"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-extrabold text-[#1E3A5F]">Versión R1 archivada (corregida en R1.1)</p>
                      <p className="text-[#1B1815]/75">{inspectedR11Review.problemDetectedInR1}</p>
                    </div>
                  </div>
                )}

                {inspectedR1Before && (
                  <div className="bg-[#F5ECD7] border border-[#1B1815]/20 rounded p-3 flex items-center gap-3">
                    <img
                      src={inspectedR1Before.beforeUrl}
                      alt={`Antes R1: ${inspectedItem.card.title}`}
                      referrerPolicy="no-referrer"
                      className="w-28 aspect-[4/3] object-cover border border-[#1B1815]/25 shrink-0 bg-white"
                    />
                    <div className="text-xs space-y-1">
                      <p className="font-extrabold text-[#A93624]">Versión v2.2 archivada previa a R1</p>
                      <p className="text-[#1B1815]/75">{inspectedR1Before.beforeSummary}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-3 text-xs leading-relaxed">
                <div className="border-b border-[#1B1815]/15 pb-3 space-y-1">
                  <p className="font-extrabold text-[#1B1815]">
                    {inspectedR2Review
                      ? `Resultado Lote R2 (${inspectedR2Review.averageScore.toFixed(2)} / 5)`
                      : inspectedR1Before
                      ? 'Resultado Lote R1'
                      : 'Lectura actual detectada'}
                  </p>
                  {inspectedR2Review ? (
                    <>
                      <p className="text-[#2C5547] font-semibold">
                        Objeto protagonista: {inspectedR2Review.objectDominanceAfter} · Personajes: {inspectedR2Review.charactersBefore} → {inspectedR2Review.charactersAfter}
                      </p>
                      <p className="text-[#1B1815]/85">{inspectedR2Review.afterSummary}</p>
                      <p className="text-[#1B1815]/75 pt-1">{inspectedR2Review.directorVerdictNote}</p>
                    </>
                  ) : inspectedR1Before ? (
                    <>
                      <p className="text-[#2C5547] font-semibold">
                        Objeto protagonista: {inspectedR1Before.objectDominanceAfter} · Personajes: {inspectedR1Before.charactersBefore} → {inspectedR1Before.charactersAfter}
                      </p>
                      <p className="text-[#1B1815]/85">{inspectedR1Before.afterSummary}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-[#1B1815]/80">
                        Protagonismo del objeto: <strong className="font-code">{inspectedItem.currentObjectShare}</strong> · Personajes: <strong className="font-code">{inspectedItem.currentCharactersCount}</strong>
                      </p>
                      <p className="text-[#1B1815]/75">{inspectedItem.currentCharactersNote}</p>
                    </>
                  )}
                </div>

                <div className="border-b border-[#1B1815]/15 pb-3 space-y-1">
                  <p className="font-extrabold text-[#A93624]">Qué se eliminó / sobra</p>
                  <p className="text-[#1B1815]/85">{inspectedItem.whatToRemove}</p>
                </div>

                <div className="border-b border-[#1B1815]/15 pb-3 space-y-1">
                  <p className="font-extrabold text-[#1E3A5F]">Dirección editorial (Biblia 2.3)</p>
                  <p className="text-[#1B1815]/85">{inspectedItem.targetComposition}</p>
                  <p className="font-code text-[#1B1815]/70 pt-1">
                    Política de personajes: {inspectedItem.targetCharacterPolicy}
                  </p>
                </div>

                {(inspectedR2Review || inspectedR1Before) && (
                  <div className="space-y-1">
                    <p className="font-extrabold text-[#1B1815]">Contraste con referencias maestras</p>
                    <p className="text-[#1B1815]/80">
                      {inspectedR2Review
                        ? inspectedR2Review.referenceComparisonNote
                        : inspectedR1Before?.referenceComparisonNote}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 5 Mandatory Art Director Questions Answered */}
            <div className="border-t border-[#1B1815]/15 pt-4 space-y-3">
              <p className="text-xs font-extrabold text-[#1B1815]">
                Respuestas a las 5 preguntas del Director Artístico
              </p>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                <div className="border-t border-[#1B1815]/10 pt-2">
                  <dt className="font-bold text-[#1B1815]/65">1. Objeto más representativo</dt>
                  <dd className="text-[#1B1815] mt-0.5">{inspectedItem.directorFiveAnswers.protagonistObject}</dd>
                </div>
                <div className="border-t border-[#1B1815]/10 pt-2">
                  <dt className="font-bold text-[#1B1815]/65">2. ¿Identificable mostrando ese objeto?</dt>
                  <dd className="text-[#1B1815] mt-0.5">{inspectedItem.directorFiveAnswers.identifiableByObjectAlone}</dd>
                </div>
                <div className="border-t border-[#1B1815]/10 pt-2">
                  <dt className="font-bold text-[#1B1815]/65">3. ¿Son necesarias personas?</dt>
                  <dd className="text-[#1B1815] mt-0.5">{inspectedItem.directorFiveAnswers.humansNeeded}</dd>
                </div>
                <div className="border-t border-[#1B1815]/10 pt-2">
                  <dt className="font-bold text-[#1B1815]/65">4. Elementos secundarios útiles</dt>
                  <dd className="text-[#1B1815] mt-0.5">{inspectedItem.directorFiveAnswers.usefulSecondaryElements}</dd>
                </div>
                <div className="border-t border-[#1B1815]/10 pt-2 md:col-span-2">
                  <dt className="font-bold text-[#1B1815]/65">5. Qué se elimina sin perder significado</dt>
                  <dd className="text-[#1B1815] mt-0.5">{inspectedItem.directorFiveAnswers.removableElements}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1B1815]/15 pt-3">
              <span className="text-xs text-[#1B1815]/60">
                Usa ← / → para recorrer las cartas o Esc para cerrar
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setInspectedId(modalPool[(inspectedIndex - 1 + modalPool.length) % modalPool.length].id)
                  }
                  className="px-3 py-1.5 rounded text-xs font-bold border border-[#1B1815]/30 bg-[#F5ECD7] hover:bg-[#E9BE5B]/40 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectedId(modalPool[(inspectedIndex + 1) % modalPool.length].id)}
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

      {/* Full-Screen Uncropped Lightbox for Before / After Zoom */}
      {zoomPreview && (
        <div
          className="fixed inset-0 z-[60] bg-[#1B1815]/92 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={zoomPreview.title}
          onClick={() => setZoomPreview(null)}
        >
          <div
            className="bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md max-w-5xl w-full p-4 sm:p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1B1815]/15 pb-3">
              <div className="min-w-0">
                <h4 className="text-base sm:text-lg font-extrabold text-[#1B1815] truncate">
                  {zoomPreview.title}
                </h4>
                <p className="text-xs font-code text-[#1B1815]/65 truncate">
                  {zoomPreview.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomPreview(null)}
                className="p-2 rounded border border-[#1B1815]/30 bg-[#F5ECD7] text-[#1B1815] hover:bg-[#E9BE5B]/50 shrink-0 cursor-pointer"
                aria-label="Cerrar ampliación"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#E8E2D4] border border-[#1B1815]/25 rounded p-3 flex items-center justify-center">
              <img
                src={zoomPreview.url}
                alt={zoomPreview.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full object-contain block bg-white border border-[#1B1815]/30"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
