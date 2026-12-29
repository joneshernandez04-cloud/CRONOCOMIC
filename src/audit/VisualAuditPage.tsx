import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Filter,
  GitCompareArrows,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CALENDAR_SYSTEM_LABELS,
  formatHistoricalYear,
  type CardCategory,
  type DateCertaintyLevel,
} from '../../shared/types';
import {
  DEMO_UNIVERSAL_HISTORY_PACK,
  type HistoricalCardRecord,
} from '../../server/data/historicalCards';
import {
  MANGA_CATALOG_CHANGELOGS,
  MANGA_EXCLUDED_FRANCHISES,
  MANGA_GREGORIAN_PACK,
  MANGA_V1_2_CHANGELOG,
  type ExclusionReasonCategory,
} from '../../server/data/mangaCards';
import {
  CATEGORY_META,
  CardIllustration,
  getCardArtAsset,
} from '../components/ComicArtwork';
import { ComicCard } from '../components/ComicCard';
import { resolveMangaArtAsset } from '../lib/mangaExpansionCandidateArtRegistry';
import { MANGA_FINAL_BATCH_7_IDS } from './mangaArtManifestData';
import {
  MANGA_AUDIT_COLLECTIONS,
  MANGA_CANDIDATE_152_AUDIT_CARDS,
  MANGA_CANDIDATE_152_AUDIT_SUMMARY,
  getCandidate152ArtMeta,
  type MangaAuditCollectionKey,
  type MangaCandidate152AuditCard,
} from './mangaCandidate152ManifestData';
import { MangaExpansionTanda1Tab } from './MangaExpansionTanda1Tab';

interface VisualAuditPageProps {
  onBackToGame?: () => void;
}

type GalleryTab = 'classic' | 'manga' | 'tanda1' | 'excluded' | 'changelog';

const CERTAINTY_LABELS: Record<DateCertaintyLevel, string> = {
  exacta: 'Exacta',
  aproximada: 'Aproximada',
  intervalo: 'Intervalo',
  primera_referencia: 'Primera ref.',
  atribucion_discutida: 'Discutida',
};

const EXCLUSION_REASON_META: Record<
  ExclusionReasonCategory,
  { label: string; badgeClass: string }
> = {
  fictional_calendar: {
    label: 'Calendario ficticio',
    badgeClass: 'bg-[#111111] text-[#E8C15A] border-[#D4A017]',
  },
  broad_historical_period: {
    label: 'Periodo amplio sin año fijo',
    badgeClass: 'bg-[#F5E7C1] text-[#111111] border-[#111111]',
  },
  insufficient_documentation: {
    label: 'Documentación insuficiente',
    badgeClass: 'bg-[#E5E5E5] text-[#111111] border-[#111111]',
  },
};

const MANGA_CATEGORIES: CardCategory[] = [
  'manga_historia',
  'manga_scifi',
  'manga_sobrenatural',
  'manga_misterio',
  'manga_guerra',
  'manga_accion',
];

type MangaCollectionFilterValue = 'all' | 'final7' | MangaAuditCollectionKey;

const COLLECTION_BADGE_STYLES: Record<
  MangaAuditCollectionKey,
  { chipActive: string; chipIdle: string; modalBadge: string; modalLabel: string }
> = {
  Base72: {
    chipActive: 'bg-[#111111] text-[#FAF9F6] border-[#111111]',
    chipIdle: 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]',
    modalBadge: 'bg-[#F5F2EB] text-[#111111] border-[#111111]/40',
    modalLabel: 'Base72 · Activa en juego',
  },
  Expansión28: {
    chipActive: 'bg-[#E8C15A] text-[#111111] border-[#111111]',
    chipIdle: 'bg-[#FAF3DE] text-[#8A6300] border-[#D4A017] hover:border-[#111111]',
    modalBadge: 'bg-[#E8C15A] text-[#111111] border-[#111111]',
    modalLabel: 'Expansión28 · Activa en juego',
  },
  Bloque1_15: {
    chipActive: 'bg-[#1E3A5F] text-[#FAF9F6] border-[#111111]',
    chipIdle: 'bg-[#EBF2FA] text-[#1E3A5F] border-[#1E3A5F]/50 hover:border-[#111111]',
    modalBadge: 'bg-[#EBF2FA] text-[#1E3A5F] border-[#1E3A5F]',
    modalLabel: 'Bloque1_15 · Activa en juego',
  },
  Temporal25: {
    chipActive: 'bg-[#2D6A4F] text-[#FAF9F6] border-[#111111]',
    chipIdle: 'bg-[#E7F5EC] text-[#1B4332] border-[#2D6A4F]/55 hover:border-[#111111]',
    modalBadge: 'bg-[#E7F5EC] text-[#1B4332] border-[#2D6A4F]',
    modalLabel: 'Temporal25 · Activa en juego',
  },
  Historical12: {
    chipActive: 'bg-[#7A2E1D] text-[#FAF9F6] border-[#111111]',
    chipIdle: 'bg-[#FCEEEB] text-[#7A2E1D] border-[#9A3A24]/55 hover:border-[#111111]',
    modalBadge: 'bg-[#FCEEEB] text-[#7A2E1D] border-[#9A3A24]',
    modalLabel: 'Historical12 · Activa en juego',
  },
};

/**
 * DEV-ONLY dual-edition gallery directly wired to the master catalogs as single source of truth.
 * Strictly lazy-loaded behind import.meta.env.DEV and excluded from production builds via vite.config.ts.
 */
export default function VisualAuditPage({ onBackToGame }: VisualAuditPageProps = {}) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('manga');
  const [selectedClassicCard, setSelectedClassicCard] = useState<HistoricalCardRecord | null>(null);
  const [selectedMangaCard, setSelectedMangaCard] = useState<MangaCandidate152AuditCard | null>(
    null
  );

  // Manga gallery filters (152-card candidate audit catalog: 72 + 28 + 15 + 25 + 12)
  const [mangaSearch, setMangaSearch] = useState('');
  const [mangaCollectionFilter, setMangaCollectionFilter] =
    useState<MangaCollectionFilterValue>('all');
  const [mangaBatchFilter, setMangaBatchFilter] = useState<string>('all');
  const [mangaFranchiseFilter, setMangaFranchiseFilter] = useState<string>('all');
  const [mangaCategoryFilter, setMangaCategoryFilter] = useState<CardCategory | 'all'>('all');
  const [mangaCertaintyFilter, setMangaCertaintyFilter] = useState<DateCertaintyLevel | 'all'>(
    'all'
  );
  const [excludedReasonFilter, setExcludedReasonFilter] = useState<ExclusionReasonCategory | 'all'>(
    'all'
  );
  const [selectedChangelogIdx, setSelectedChangelogIdx] = useState(0);

  const activeChangelog = MANGA_CATALOG_CHANGELOGS[selectedChangelogIdx] ?? MANGA_V1_2_CHANGELOG;

  const classicCards = DEMO_UNIVERSAL_HISTORY_PACK.cards;
  const mangaCards = MANGA_CANDIDATE_152_AUDIT_CARDS;
  const excludedFranchises = MANGA_EXCLUDED_FRANCHISES;

  const mangaFranchisesSorted = useMemo(() => {
    return Array.from(new Set(mangaCards.map((c) => c.franchise))).sort((a, b) =>
      a.localeCompare(b, 'es')
    );
  }, [mangaCards]);

  const mangaBatchesOrdered = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of mangaCards) {
      const b = getCandidate152ArtMeta(c.id, c.illustrationId)?.batch;
      if (b && !seen.has(b)) {
        seen.add(b);
        list.push(b);
      }
    }
    return list;
  }, [mangaCards]);

  const mangaStats = useMemo(() => {
    const uniqueFranchises = new Set(mangaCards.map((c) => c.franchise));
    const minYearCard = mangaCards.reduce(
      (acc, card) => (card.year < acc.year ? card : acc),
      mangaCards[0]
    );
    const maxYearCard = mangaCards.reduce(
      (acc, card) => (card.year > acc.year ? card : acc),
      mangaCards[0]
    );
    const exactCount = mangaCards.filter((c) => c.dateCertainty === 'exacta').length;
    const approxCount = mangaCards.filter((c) => c.dateCertainty === 'aproximada').length;
    const intervalCount = mangaCards.filter((c) => c.dateCertainty === 'intervalo').length;
    const disputedCount = mangaCards.filter(
      (c) => c.dateCertainty === 'atribucion_discutida'
    ).length;
    const linkedArtCount = mangaCards.filter((c) =>
      Boolean(resolveMangaArtAsset(c.illustrationId))
    ).length;
    const totalWebpMB = (
      mangaCards.reduce(
        (acc, c) => acc + (getCandidate152ArtMeta(c.id, c.illustrationId)?.webpKB ?? 0),
        0
      ) / 1024
    ).toFixed(2);
    return {
      franchiseCount: uniqueFranchises.size,
      minYearLabel: minYearCard
        ? formatHistoricalYear(minYearCard.year, false, minYearCard.calendarSystem)
        : '—',
      maxYearLabel: maxYearCard
        ? formatHistoricalYear(maxYearCard.year, false, maxYearCard.calendarSystem)
        : '—',
      exactCount,
      approxCount,
      intervalCount,
      disputedCount,
      linkedArtCount,
      totalWebpMB,
    };
  }, [mangaCards]);

  const filteredMangaCards = useMemo(() => {
    const q = mangaSearch.trim().toLowerCase();
    return mangaCards.filter((card) => {
      const artMeta = getCandidate152ArtMeta(card.id, card.illustrationId);
      if (mangaCollectionFilter === 'final7' && !MANGA_FINAL_BATCH_7_IDS.has(card.id)) {
        return false;
      }
      if (
        mangaCollectionFilter !== 'all' &&
        mangaCollectionFilter !== 'final7' &&
        card.collection !== mangaCollectionFilter
      ) {
        return false;
      }
      if (mangaBatchFilter !== 'all' && artMeta?.batch !== mangaBatchFilter) return false;
      if (mangaFranchiseFilter !== 'all' && card.franchise !== mangaFranchiseFilter) return false;
      if (mangaCategoryFilter !== 'all' && card.category !== mangaCategoryFilter) return false;
      if (mangaCertaintyFilter !== 'all' && card.dateCertainty !== mangaCertaintyFilter)
        return false;
      if (!q) return true;
      return (
        card.id.toLowerCase().includes(q) ||
        card.illustrationId.toLowerCase().includes(q) ||
        card.title.toLowerCase().includes(q) ||
        card.franchise.toLowerCase().includes(q) ||
        card.collection.toLowerCase().includes(q) ||
        card.workOrContinuity.toLowerCase().includes(q) ||
        card.primaryReference.toLowerCase().includes(q) ||
        (card.nativeDateLabel?.toLowerCase().includes(q) ?? false) ||
        (artMeta?.batch.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    mangaCards,
    mangaSearch,
    mangaCollectionFilter,
    mangaBatchFilter,
    mangaFranchiseFilter,
    mangaCategoryFilter,
    mangaCertaintyFilter,
  ]);

  const filteredExcluded = useMemo(() => {
    if (excludedReasonFilter === 'all') return excludedFranchises;
    return excludedFranchises.filter((item) => item.reasonCategory === excludedReasonFilter);
  }, [excludedFranchises, excludedReasonFilter]);

  const isMangaView = activeTab !== 'classic';

  return (
    <div
      className={`min-h-screen transition-colors ${
        isMangaView ? 'bg-[#F3F1EC] text-[#111111]' : 'bg-[#EFECE6] text-[#1B1815]'
      }`}
    >
      <header
        className={`sticky top-0 z-30 border-b-2 px-4 sm:px-6 py-3 ${
          isMangaView
            ? 'bg-[#111111] text-[#FAF9F6] border-[#D4A017]'
            : 'bg-[#1B1815] text-[#FDF8EC] border-[#D99B26]'
        }`}
      >
        <div className="max-w-[1480px] mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8C15A]">
                Galería DEV · Fuente única de verdad (excluida de producción)
              </p>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                {activeTab === 'classic' &&
                  `CRONOCOMIC 4.0 — Catálogo Clásico (${classicCards.length})`}
                {activeTab === 'manga' &&
                  `CRONOCOMIC MANGA — Catálogo Unificado Activo (${mangaCards.length} cartas: 72+28+15+25+12 · ${MANGA_CANDIDATE_152_AUDIT_SUMMARY.excludedPendingSoloLevelingCount} Solo Leveling excluidas)`}
                {activeTab === 'tanda1' &&
                  'CRONOCOMIC MANGA — Expansión 100 · Tanda Piloto 1/4 (7 ilustraciones en staging)'}
                {activeTab === 'excluded' &&
                  `CRONOCOMIC MANGA — Inventario de Franquicias Excluidas (${excludedFranchises.length})`}
                {activeTab === 'changelog' &&
                  `CRONOCOMIC MANGA — Registro de cambios v${activeChangelog.fromVersion} → v${activeChangelog.toVersion}`}
              </h1>
            </div>

            {onBackToGame ? (
              <button
                type="button"
                onClick={onBackToGame}
                className="text-xs font-bold px-3.5 py-2 rounded border border-[#FDF8EC]/30 hover:bg-[#FDF8EC]/10 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver al juego</span>
              </button>
            ) : (
              <a
                href="/"
                className="text-xs font-bold px-3.5 py-2 rounded border border-[#FDF8EC]/30 hover:bg-[#FDF8EC]/10 transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Volver al juego</span>
              </a>
            )}
          </div>

          {/* Edition & Research Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('classic')}
              className={`text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded border-2 transition-colors cursor-pointer ${
                activeTab === 'classic'
                  ? 'bg-[#D99B26] text-[#1B1815] border-[#FDF8EC]'
                  : 'bg-transparent text-[#FDF8EC]/80 border-[#FDF8EC]/25 hover:border-[#FDF8EC]/60'
              }`}
            >
              Clásica 4.0 ({classicCards.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('manga')}
              className={`text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'manga'
                  ? 'bg-[#E8C15A] text-[#111111] border-[#FAF9F6]'
                  : 'bg-transparent text-[#FAF9F6]/80 border-[#FAF9F6]/25 hover:border-[#E8C15A]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Manga ({mangaCards.length} · 72+28+15+25+12)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('tanda1')}
              className={`text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'tanda1'
                  ? 'bg-[#E8C15A] text-[#111111] border-[#FAF9F6]'
                  : 'bg-transparent text-[#FAF9F6]/80 border-[#FAF9F6]/25 hover:border-[#E8C15A]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tanda 1 Piloto (7 · Staging)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('excluded')}
              className={`text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'excluded'
                  ? 'bg-[#FAF9F6] text-[#111111] border-[#E8C15A]'
                  : 'bg-transparent text-[#FAF9F6]/80 border-[#FAF9F6]/25 hover:border-[#FAF9F6]/60'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Excluidas ({excludedFranchises.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('changelog')}
              className={`text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'changelog'
                  ? 'bg-[#E8C15A] text-[#111111] border-[#FAF9F6]'
                  : 'bg-transparent text-[#FAF9F6]/80 border-[#FAF9F6]/25 hover:border-[#E8C15A]'
              }`}
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>
                Cambios v1.2 (+{MANGA_V1_2_CHANGELOG.added.length}/-{MANGA_V1_2_CHANGELOG.removed.length})
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1480px] mx-auto px-4 sm:px-6 py-6">
        {/* TAB 1: CLASSIC 4.0 FROZEN CATALOG */}
        {activeTab === 'classic' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {classicCards.map((card, index) => {
              const art = getCardArtAsset(card.illustrationId);
              const cat = CATEGORY_META[card.category];
              const yearLabel = formatHistoricalYear(card.year, Boolean(card.dateApproximate));

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setSelectedClassicCard(card)}
                  className="group text-left bg-[#FDF8EC] border-2 border-[#1B1815] rounded-md overflow-hidden shadow-[3px_3px_0_#1B1815] hover:-translate-y-0.5 transition-transform flex flex-col cursor-pointer"
                >
                  <div className="w-full aspect-[4/3] bg-[#F5ECD7] border-b-2 border-[#1B1815] overflow-hidden">
                    <img
                      src={art.src}
                      alt={card.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full block ${art.imgClass}`}
                    />
                  </div>

                  <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                        <span style={{ color: cat.accent }}>{cat.label}</span>
                        <span className="font-code text-[#1B1815]/55">#{index + 1}</span>
                      </div>
                      <h2 className="text-xs font-extrabold text-[#1B1815] leading-snug line-clamp-2">
                        {card.title}
                      </h2>
                    </div>

                    <div className="pt-1 border-t border-[#1B1815]/15 flex items-center justify-between gap-1">
                      <span className="font-code text-xs font-extrabold text-[#C84630]">
                        {yearLabel}
                      </span>
                      <span className="text-[10px] font-code text-[#1B1815]/50">
                        {art.src.endsWith('.svg') ? 'SVG' : 'JPG'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 2: MANGA 152-CARD CANDIDATE AUDIT CATALOG (72 + 28 + 15 + 25 + 12) */}
        {activeTab === 'manga' && (
          <div className="space-y-5">
            {/* Summary & Filter Bar */}
            <section className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#111111] rounded-md p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-bold">
                  <span>
                    <strong className="font-code text-sm">
                      {mangaStats.linkedArtCount}/{mangaCards.length}
                    </strong>{' '}
                    WebP q85 enlazadas ({mangaStats.totalWebpMB} MB)
                  </span>
                  <span>
                    <strong className="font-code text-sm">{mangaStats.franchiseCount}</strong>{' '}
                    franquicias verificadas
                  </span>
                  <span>
                    Rango numérico:{' '}
                    <strong className="font-code">
                      {mangaStats.minYearLabel} → {mangaStats.maxYearLabel}
                    </strong>
                  </span>
                  <span>
                    Juego activo:{' '}
                    <strong className="font-code">{mangaCards.length} cartas</strong>{' '}
                    (base {MANGA_GREGORIAN_PACK.cards.length} + {mangaCards.length - MANGA_GREGORIAN_PACK.cards.length} expansión) · Excluidas sin año:{' '}
                    <strong className="font-code">
                      {MANGA_CANDIDATE_152_AUDIT_SUMMARY.excludedPendingSoloLevelingCount} Solo Leveling
                    </strong>
                  </span>
                  <span>
                    Formato: <strong className="font-code">1200×900 sRGB · 4:3</strong>
                  </span>
                </div>
                <span className="text-[11px] font-code font-bold px-2.5 py-1 bg-[#111111] text-[#E8C15A] rounded-sm">
                  Mostrando {filteredMangaCards.length} / {mangaCards.length}
                </span>
              </div>

              {/* 5-Collection Quick Filter Strip */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#111111]/15">
                <button
                  type="button"
                  onClick={() => {
                    setMangaCollectionFilter('all');
                    setMangaBatchFilter('all');
                  }}
                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xs border-2 cursor-pointer transition-colors ${
                    mangaCollectionFilter === 'all' && mangaBatchFilter === 'all'
                      ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                      : 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]'
                  }`}
                >
                  Todas ({mangaCards.length})
                </button>

                {MANGA_AUDIT_COLLECTIONS.map((col) => {
                  const count = MANGA_CANDIDATE_152_AUDIT_SUMMARY.countsByCollection[col.key];
                  const style = COLLECTION_BADGE_STYLES[col.key];
                  const active = mangaCollectionFilter === col.key;
                  return (
                    <button
                      key={col.key}
                      type="button"
                      onClick={() => {
                        setMangaCollectionFilter(col.key);
                        setMangaBatchFilter('all');
                      }}
                      className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xs border-2 cursor-pointer transition-colors inline-flex items-center gap-1 ${
                        active ? style.chipActive : style.chipIdle
                      }`}
                    >
                      {!col.activeInGame && <Sparkles className="w-3 h-3" />}
                      <span>
                        {col.label} ({count})
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setMangaCollectionFilter('final7');
                    setMangaBatchFilter('all');
                  }}
                  className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xs border-2 cursor-pointer transition-colors inline-flex items-center gap-1 ${
                    mangaCollectionFilter === 'final7'
                      ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                      : 'bg-white text-[#111111] border-[#111111]/35 hover:border-[#111111]'
                  }`}
                >
                  <span>7 finales Tanda 6 ({MANGA_FINAL_BATCH_7_IDS.size})</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <label className="relative block">
                  <Search className="w-3.5 h-3.5 text-[#111111]/55 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mangaSearch}
                    onChange={(e) => setMangaSearch(e.target.value)}
                    placeholder="Buscar por ID, título, colección o franquicia..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs font-medium bg-white border-2 border-[#111111] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#D4A017]"
                  />
                </label>

                <label className="flex items-center gap-2 text-xs font-bold">
                  <Filter className="w-3.5 h-3.5 shrink-0" />
                  <select
                    value={mangaFranchiseFilter}
                    onChange={(e) => setMangaFranchiseFilter(e.target.value)}
                    className="w-full py-1.5 px-2.5 text-xs font-bold bg-white border-2 border-[#111111] rounded-sm"
                  >
                    <option value="all">
                      Todas las franquicias ({mangaFranchisesSorted.length})
                    </option>
                    {mangaFranchisesSorted.map((fr) => (
                      <option key={fr} value={fr}>
                        {fr}
                      </option>
                    ))}
                  </select>
                </label>

                <select
                  value={mangaBatchFilter}
                  onChange={(e) => setMangaBatchFilter(e.target.value)}
                  className="w-full py-1.5 px-2.5 text-xs font-bold bg-white border-2 border-[#111111] rounded-sm"
                >
                  <option value="all">Todas las tandas ({mangaBatchesOrdered.length})</option>
                  {mangaBatchesOrdered.map((batch) => (
                    <option key={batch} value={batch}>
                      {batch}
                    </option>
                  ))}
                </select>

                <select
                  value={mangaCategoryFilter}
                  onChange={(e) => setMangaCategoryFilter(e.target.value as CardCategory | 'all')}
                  className="w-full py-1.5 px-2.5 text-xs font-bold bg-white border-2 border-[#111111] rounded-sm"
                >
                  <option value="all">Todas las categorías</option>
                  {MANGA_CATEGORIES.map((catId) => (
                    <option key={catId} value={catId}>
                      {CATEGORY_META[catId].label}
                    </option>
                  ))}
                </select>

                <select
                  value={mangaCertaintyFilter}
                  onChange={(e) =>
                    setMangaCertaintyFilter(e.target.value as DateCertaintyLevel | 'all')
                  }
                  className="w-full py-1.5 px-2.5 text-xs font-bold bg-white border-2 border-[#111111] rounded-sm"
                >
                  <option value="all">Todas las certezas</option>
                  <option value="exacta">Exacta</option>
                  <option value="aproximada">Aproximada</option>
                  <option value="intervalo">Intervalo</option>
                  <option value="primera_referencia">Primera referencia</option>
                  <option value="atribucion_discutida">Atribución discutida</option>
                </select>
              </div>
            </section>

            {/* 152-card Manga Real WebP Artwork Grid (72 + 28 + 15 + 25 + 12) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredMangaCards.map((card, index) => {
                const yearLabel = formatHistoricalYear(
                  card.year,
                  Boolean(card.dateApproximate),
                  card.calendarSystem
                );
                const artMeta = getCandidate152ArtMeta(card.id, card.illustrationId);
                const artAsset = resolveMangaArtAsset(card.illustrationId);
                const isCandidate = !card.activeInGame;
                const colBadgeStyle = COLLECTION_BADGE_STYLES[card.collection];

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setSelectedMangaCard(card)}
                    className={`group text-left bg-[#FAF9F6] border-2 rounded-md overflow-hidden hover:-translate-y-0.5 transition-transform flex flex-col cursor-pointer ${
                      isCandidate || artMeta?.isFinalBatch7
                        ? 'border-[#111111] shadow-[3px_3px_0_#D4A017]'
                        : 'border-[#111111] shadow-[3px_3px_0_#111111]'
                    }`}
                  >
                    <div className="w-full aspect-[4/3] border-b-2 border-[#111111] overflow-hidden bg-[#111111]">
                      <CardIllustration
                        illustrationId={card.illustrationId}
                        category={card.category}
                        title={card.title}
                        edition="manga"
                        franchise={card.franchise}
                        compact
                      />
                    </div>

                    <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
                      <div>
                        <div className="flex items-center justify-between gap-1 text-[9.5px] font-extrabold uppercase tracking-wider mb-1">
                          <span
                            className={`font-code px-1.5 py-0.5 rounded-xs border truncate ${colBadgeStyle.modalBadge}`}
                          >
                            {card.collection}
                          </span>
                          <span className="font-code text-[#111111]/55 shrink-0">#{index + 1}</span>
                        </div>
                        <p className="text-[9px] font-code font-bold text-[#8A6300] truncate">
                          {artMeta?.batch ?? 'Sin tanda'}
                          {artMeta?.isFinalBatch7 ? ' · FINAL 7' : ''}
                        </p>
                        <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#111111]/70 truncate mt-0.5">
                          {card.franchise}
                        </p>
                        <h2 className="text-xs font-extrabold text-[#111111] leading-snug line-clamp-2 mt-0.5">
                          {card.title}
                        </h2>
                        <p className="font-code text-[9px] text-[#111111]/55 truncate mt-0.5">
                          {card.id}
                        </p>
                      </div>

                      <div className="space-y-1 pt-1.5 border-t border-[#111111]/15">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-code text-xs font-extrabold px-1.5 py-0.5 bg-[#E8C15A] text-[#111111] border border-[#111111] rounded-xs">
                            {yearLabel}
                          </span>
                          <span className="font-code text-[10px] font-extrabold text-[#111111]">
                            {artMeta?.score ?? '—'}
                          </span>
                        </div>
                        {card.nativeDateLabel && (
                          <p className="font-code text-[9px] text-[#8A6300] font-bold truncate">
                            {card.nativeDateLabel}
                          </p>
                        )}
                        <div className="flex items-center justify-between gap-1 text-[9px] font-code text-[#111111]/70">
                          <span>
                            {artMeta ? `${artMeta.webpDims} · ${artMeta.webpKB} KB` : 'Sin archivo'}
                          </span>
                          <span
                            className={`inline-flex items-center gap-0.5 font-bold ${
                              artAsset && artMeta?.verified ? 'text-[#1B4332]' : 'text-[#9A2E1E]'
                            }`}
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>{artAsset && artMeta?.verified ? 'WebP' : 'Falta'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2B: MANGA EXPANSION TANDA 1 PILOT (STAGING ISOLATED) */}
        {activeTab === 'tanda1' && <MangaExpansionTanda1Tab />}

        {/* TAB 3: EXCLUDED FRANCHISES RESEARCH INVENTORY */}
        {activeTab === 'excluded' && (
          <div className="space-y-4">
            <section className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#111111] rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 max-w-2xl">
                <h2 className="text-sm font-extrabold uppercase tracking-wider">
                  Franquicias investigadas y excluidas de la v1 gregoriana
                </h2>
                <p className="text-xs text-[#111111]/75">
                  Registro documental de franquicias populares evaluadas que no se mezclan con la
                  cronología gregoriana para evitar equivalencias inventadas.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'fictional_calendar', 'broad_historical_period', 'insufficient_documentation'] as const).map(
                  (reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setExcludedReasonFilter(reason)}
                      className={`text-[11px] font-extrabold px-2.5 py-1 rounded-sm border-2 cursor-pointer transition-colors ${
                        excludedReasonFilter === reason
                          ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#111111]/40 hover:border-[#111111]'
                      }`}
                    >
                      {reason === 'all' ? 'Todas' : EXCLUSION_REASON_META[reason].label}
                    </button>
                  )
                )}
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredExcluded.map((item) => {
                const reasonMeta = EXCLUSION_REASON_META[item.reasonCategory];
                return (
                  <article
                    key={item.id}
                    className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[3px_3px_0_#111111] rounded-md p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-extrabold text-[#111111] leading-tight">
                          {item.franchise}
                        </h3>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-xs border shrink-0 ${reasonMeta.badgeClass}`}
                        >
                          {reasonMeta.label}
                        </span>
                      </div>
                      <p className="text-xs font-code font-bold text-[#8A6300] bg-[#FAF3DE] border border-[#D4A017]/60 px-2.5 py-1 rounded-xs">
                        {item.calendarOrPeriod}
                      </p>
                      <p className="text-xs leading-relaxed text-[#111111]/85">
                        {item.reasonDetail}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#111111]/70 border-t border-[#111111]/15 pt-2">
                      <strong>Edición futura sugerida:</strong> {item.futureEditionCandidate}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: CHANGELOG HISTORY (v1.2.0 + v1.1.0) */}
        {activeTab === 'changelog' && (
          <div className="space-y-6">
            <section className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[4px_4px_0_#111111] rounded-md p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 max-w-2xl">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider">
                    Trazabilidad documental v{activeChangelog.fromVersion} → v
                    {activeChangelog.toVersion}
                  </h2>
                  <p className="text-xs text-[#111111]/75">
                    Registro verificable de cartas conservadas, correcciones documentales, salidas por
                    cuota/rigor y nuevas incorporaciones gregorianas verificadas.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MANGA_CATALOG_CHANGELOGS.map((log, idx) => (
                    <button
                      key={log.toVersion}
                      type="button"
                      onClick={() => setSelectedChangelogIdx(idx)}
                      className={`text-[11px] font-code font-extrabold px-2.5 py-1 rounded-sm border-2 cursor-pointer transition-colors ${
                        selectedChangelogIdx === idx
                          ? 'bg-[#111111] text-[#E8C15A] border-[#111111]'
                          : 'bg-white text-[#111111] border-[#111111]/40 hover:border-[#111111]'
                      }`}
                    >
                      v{log.fromVersion} → v{log.toVersion}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-code font-extrabold">
                <span className="px-2.5 py-1 bg-[#111111] text-[#E8C15A] rounded-xs">
                  Conservadas: {activeChangelog.preservedCount}
                </span>
                <span className="px-2.5 py-1 bg-[#FAF3DE] border border-[#111111] rounded-xs">
                  Modificadas: {activeChangelog.modified.length}
                </span>
                <span className="px-2.5 py-1 bg-[#FDECEA] border border-[#C84630] text-[#9A2E1E] rounded-xs">
                  Retiradas: {activeChangelog.removed.length}
                </span>
                <span className="px-2.5 py-1 bg-[#E7F5EC] border border-[#2D6A4F] text-[#1B4332] rounded-xs">
                  Añadidas: {activeChangelog.added.length}
                </span>
              </div>
            </section>

            {/* Modified entries */}
            {activeChangelog.modified.length > 0 && (
              <section className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8A6300]">
                  Correcciones documentales, certezas y unificaciones (
                  {activeChangelog.modified.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeChangelog.modified.map((entry) => (
                    <article
                      key={entry.id}
                      className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[3px_3px_0_#111111] rounded-md p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#111111]">{entry.franchise}</span>
                        <span className="font-code text-[10px] font-bold px-2 py-0.5 bg-[#FAF3DE] border border-[#D4A017] rounded-xs">
                          {entry.id}
                        </span>
                      </div>
                      <p className="text-xs font-code">
                        <span className="line-through text-[#111111]/55">{entry.previousValue}</span>{' '}
                        → <strong className="text-[#8A6300]">{entry.newValue}</strong>
                      </p>
                      <p className="text-xs text-[#111111]/80 leading-relaxed">{entry.reason}</p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Added & Removed side by side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <section className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1B4332]">
                  Cartas añadidas en v{activeChangelog.toVersion} ({activeChangelog.added.length})
                </h3>
                <div className="space-y-2.5">
                  {activeChangelog.added.map((entry) => (
                    <article
                      key={entry.id}
                      className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[3px_3px_0_#2D6A4F] rounded-md p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-xs">{entry.franchise}</strong>
                        <span className="font-code text-xs font-extrabold px-1.5 py-0.5 bg-[#E8C15A] border border-[#111111] rounded-xs">
                          {formatHistoricalYear(entry.year, false)}
                        </span>
                      </div>
                      <p className="text-[11px] font-code text-[#2D6A4F] font-bold">
                        {entry.id} · {entry.targetPeriod}
                      </p>
                      <p className="text-xs text-[#111111]/80 leading-relaxed">
                        {entry.justification}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#9A2E1E]">
                  Cartas retiradas de v{activeChangelog.fromVersion} ({activeChangelog.removed.length})
                </h3>
                <div className="space-y-2.5">
                  {activeChangelog.removed.map((entry) => (
                    <article
                      key={entry.id}
                      className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[3px_3px_0_#C84630] rounded-md p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-xs">{entry.franchise}</strong>
                        <span className="font-code text-xs font-bold px-1.5 py-0.5 bg-[#FDECEA] border border-[#C84630] text-[#9A2E1E] rounded-xs">
                          {formatHistoricalYear(entry.previousYear, false)}
                        </span>
                      </div>
                      <p className="text-[11px] font-code text-[#111111]/60">{entry.id}</p>
                      <p className="text-xs text-[#111111]/80 leading-relaxed">{entry.reason}</p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* CLASSIC CARD DETAIL MODAL */}
      {selectedClassicCard && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/80 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedClassicCard(null)}
        >
          <div
            className="bg-[#FDF8EC] border-2 border-[#1B1815] shadow-[6px_6px_0_#1B1815] rounded-lg max-w-2xl w-full p-5 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A5F]">
                  {CATEGORY_META[selectedClassicCard.category].label} · ID: {selectedClassicCard.id}
                </p>
                <h2 className="text-xl font-extrabold text-[#1B1815] mt-0.5">
                  {selectedClassicCard.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClassicCard(null)}
                className="p-1.5 rounded bg-[#F5ECD7] border border-[#1B1815] cursor-pointer"
                aria-label="Cerrar detalle de carta"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full aspect-[4/3] bg-[#F5ECD7] border-2 border-[#1B1815] rounded overflow-hidden">
              <img
                src={getCardArtAsset(selectedClassicCard.illustrationId).src}
                alt={selectedClassicCard.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain block"
              />
            </div>

            <div className="space-y-2 text-sm text-[#1B1815]">
              <div className="flex items-center justify-between gap-2 bg-[#F5ECD7] border border-[#1B1815]/25 rounded px-3 py-2">
                <span className="text-xs font-extrabold uppercase text-[#1B1815]/70">
                  Año de referencia
                </span>
                <span className="font-code text-lg font-extrabold text-[#C84630]">
                  {formatHistoricalYear(
                    selectedClassicCard.year,
                    Boolean(selectedClassicCard.dateApproximate)
                  )}
                </span>
              </div>

              <p className="leading-relaxed text-[#1B1815]/90">{selectedClassicCard.description}</p>

              <p className="text-xs text-[#1B1815]/75">
                <strong>Fuente:</strong>{' '}
                {selectedClassicCard.sourceUrl ? (
                  <a
                    href={selectedClassicCard.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1E3A5F] underline inline-flex items-center gap-1 hover:text-[#C84630]"
                  >
                    <span>{selectedClassicCard.source}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  selectedClassicCard.source
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MANGA CARD DETAIL MODAL (628x471 enlarged artwork + real card-size previews + production audit) */}
      {selectedMangaCard && (() => {
        const artMeta = getCandidate152ArtMeta(
          selectedMangaCard.id,
          selectedMangaCard.illustrationId
        );
        const artAsset = resolveMangaArtAsset(selectedMangaCard.illustrationId);
        const colStyle = COLLECTION_BADGE_STYLES[selectedMangaCard.collection];
        const calendarLabel =
          CALENDAR_SYSTEM_LABELS[selectedMangaCard.calendarSystem] ??
          selectedMangaCard.calendarSystem;
        return (
          <div
            className="fixed inset-0 z-50 bg-[#111111]/85 flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedMangaCard(null)}
          >
            <div
              className="bg-[#FAF9F6] border-2 border-[#111111] shadow-[6px_6px_0_#D4A017] rounded-lg max-w-[668px] w-full p-4 sm:p-5 space-y-4 my-auto text-[#111111]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b-2 border-[#111111]/15 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-code font-extrabold uppercase px-2 py-0.5 bg-[#111111] text-[#E8C15A] rounded-xs">
                      {artMeta?.batch ?? 'Sin tanda'}
                    </span>
                    <span
                      className={`text-[10px] font-code font-extrabold uppercase px-2 py-0.5 border rounded-xs ${colStyle.modalBadge}`}
                    >
                      {colStyle.modalLabel}
                    </span>
                    {artMeta?.isFinalBatch7 && (
                      <span className="text-[10px] font-code font-extrabold uppercase px-2 py-0.5 bg-[#E8C15A] text-[#111111] border border-[#111111] rounded-xs">
                        Lote final 7 · Tanda 6
                      </span>
                    )}
                    <span className="text-[10px] font-code font-extrabold uppercase px-2 py-0.5 bg-[#E7F5EC] text-[#1B4332] border border-[#2D6A4F] rounded-xs inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{artAsset && artMeta?.verified ? 'Verificado SHA-256' : 'Pendiente'}</span>
                    </span>
                  </div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A6300]">
                    {selectedMangaCard.franchise} ·{' '}
                    {(CATEGORY_META[selectedMangaCard.category] ?? CATEGORY_META.manga_accion).label}{' '}
                    · ID: {selectedMangaCard.id}
                  </p>
                  <h2 className="text-xl font-extrabold text-[#111111] mt-0.5">
                    {selectedMangaCard.title}
                  </h2>
                  <p className="text-xs font-semibold text-[#111111]/70 mt-0.5">
                    Obra / continuidad: {selectedMangaCard.workOrContinuity}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMangaCard(null)}
                  className="p-1.5 rounded bg-[#111111] text-[#E8C15A] border border-[#111111] cursor-pointer shrink-0"
                  aria-label="Cerrar detalle de carta manga"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Exact 628x471 px desktop enlarged view */}
              <div className="w-full aspect-[4/3] rounded overflow-hidden">
                <CardIllustration
                  illustrationId={selectedMangaCard.illustrationId}
                  category={selectedMangaCard.category}
                  title={selectedMangaCard.title}
                  edition="manga"
                  franchise={selectedMangaCard.franchise}
                  eager
                />
              </div>

              {/* Real Card-Size Preview Strip (62x46 opponent mini + 124px hand hidden + 126px timeline revealed) */}
              <div className="bg-[#EFECE6] border-2 border-[#111111]/25 rounded-md p-3 space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#111111]/70">
                  Previsualización a tamaño real de juego (mini rival ~62×46 px · mano oculta ? · línea revelada)
                </p>
                <div className="flex flex-wrap items-end justify-center gap-4">
                  <div className="flex flex-col items-center gap-1">
                    <ComicCard card={selectedMangaCard} revealed={false} variant="opponent" compact />
                    <span className="font-code text-[9.5px] font-bold text-[#111111]/70">
                      Rival (~62×46 px)
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ComicCard card={selectedMangaCard} revealed={false} variant="hand" />
                    <span className="font-code text-[9.5px] font-bold text-[#111111]/70">
                      Mano (fecha oculta ?)
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ComicCard card={selectedMangaCard} revealed={true} variant="timeline" />
                    <span className="font-code text-[9.5px] font-bold text-[#111111]/70">
                      Línea temporal (revelada)
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="bg-[#111111] text-[#FAF9F6] rounded px-3 py-2 flex flex-col">
                    <span className="text-[10px] font-extrabold uppercase text-[#E8C15A] truncate">
                      {calendarLabel}
                    </span>
                    <span className="font-code text-lg font-extrabold">
                      {formatHistoricalYear(
                        selectedMangaCard.year,
                        Boolean(selectedMangaCard.dateApproximate),
                        selectedMangaCard.calendarSystem
                      )}
                    </span>
                    {selectedMangaCard.nativeDateLabel && (
                      <span className="font-code text-[9.5px] text-[#FAF9F6]/80 truncate">
                        {selectedMangaCard.nativeDateLabel}
                      </span>
                    )}
                  </div>

                  <div className="bg-[#F5F2EB] border border-[#111111]/25 rounded px-3 py-2 flex flex-col">
                    <span className="text-[10px] font-extrabold uppercase text-[#111111]/65">
                      Nota artística
                    </span>
                    <span className="font-code text-lg font-extrabold text-[#8A6300]">
                      {artMeta?.score ?? '—'}
                    </span>
                  </div>

                  <div className="bg-[#F5F2EB] border border-[#111111]/25 rounded px-3 py-2 flex flex-col">
                    <span className="text-[10px] font-extrabold uppercase text-[#111111]/65">
                      Resolución / WebP
                    </span>
                    <span className="font-code text-xs font-extrabold mt-0.5">
                      {artMeta ? `${artMeta.webpDims} · WebP q85` : '—'}
                    </span>
                    <span className="font-code text-[10px] text-[#111111]/70">
                      {artMeta ? `${artMeta.webpKB} KB (máster ${artMeta.masterKB} KB)` : '—'}
                    </span>
                  </div>

                  <div className="bg-[#F5F2EB] border border-[#111111]/25 rounded px-3 py-2 flex flex-col">
                    <span className="text-[10px] font-extrabold uppercase text-[#111111]/65">
                      Tinta / Dorado
                    </span>
                    <span className="font-code text-xs font-extrabold mt-0.5">
                      {artMeta ? `${artMeta.inkDensityPct}% tinta · ${artMeta.goldPct}% oro` : '—'}
                    </span>
                    <span className="font-code text-[10px] text-[#111111]/70">
                      {CERTAINTY_LABELS[selectedMangaCard.dateCertainty]}
                    </span>
                  </div>
                </div>

                {artMeta && (
                  <div className="bg-[#F5F2EB] border border-[#111111]/25 rounded px-3 py-2 space-y-1 font-code text-[10px]">
                    <p className="truncate">
                      <strong>Ruta pública:</strong> {artAsset?.src ?? 'No enlazada'}
                    </p>
                    <p className="truncate">
                      <strong>SHA-256 WebP:</strong> {artMeta.webpSha256}
                    </p>
                    <p className="truncate">
                      <strong>SHA-256 Máster JPG:</strong> {artMeta.masterSha256}
                    </p>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#111111]/60">
                    Descripción en juego (sin pistas de fecha)
                  </p>
                  <p className="leading-relaxed text-[#111111]/90">{selectedMangaCard.description}</p>
                </div>

                <div className="bg-[#F5F2EB] border border-[#111111]/25 rounded px-3 py-2 space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#111111]/65">
                    Referencia primaria concreta
                  </p>
                  <p className="text-xs font-semibold leading-relaxed text-[#111111]">
                    {selectedMangaCard.primaryReference}
                  </p>
                </div>

                <div className="bg-[#FAF3DE] border border-[#D4A017] rounded px-3 py-2 space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8A6300]">
                    Justificación cronológica canónica
                  </p>
                  <p className="text-xs leading-relaxed text-[#111111]/90">
                    {selectedMangaCard.referenceYearRationale}
                  </p>
                </div>

                {selectedMangaCard.continuityNotes && (
                  <div className="bg-[#EFECE6] border border-[#111111]/30 rounded px-3 py-2 space-y-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#111111]/70">
                      Notas de continuidad / variantes
                    </p>
                    <p className="text-xs leading-relaxed text-[#111111]/85">
                      {selectedMangaCard.continuityNotes}
                    </p>
                  </div>
                )}

                <p className="text-xs text-[#111111]/80">
                  <strong>Fuente documental:</strong>{' '}
                  <a
                    href={selectedMangaCard.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#111111] underline decoration-[#D4A017] decoration-2 inline-flex items-center gap-1 hover:text-[#8A6300]"
                  >
                    <span>{selectedMangaCard.source}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
