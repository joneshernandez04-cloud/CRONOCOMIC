import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, X } from 'lucide-react';
import { formatHistoricalYear } from '../../shared/types';
import {
  DEMO_UNIVERSAL_HISTORY_PACK,
  type HistoricalCardRecord,
} from '../../server/data/historicalCards';
import { CATEGORY_META, getCardArtAsset } from '../components/ComicArtwork';

interface VisualAuditPageProps {
  onBackToGame?: () => void;
}

/**
 * DEV-ONLY 72-card gallery directly wired to the master catalog as single source of truth.
 * Strictly lazy-loaded behind import.meta.env.DEV and excluded from production builds.
 */
export default function VisualAuditPage({ onBackToGame }: VisualAuditPageProps = {}) {
  const [selectedCard, setSelectedCard] = useState<HistoricalCardRecord | null>(null);
  const cards = DEMO_UNIVERSAL_HISTORY_PACK.cards;

  return (
    <div className="min-h-screen bg-[#EFECE6] text-[#1B1815]">
      <header className="sticky top-0 z-30 bg-[#1B1815] text-[#FDF8EC] border-b-2 border-[#D99B26] px-4 sm:px-6 py-3">
        <div className="max-w-[1480px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E9BE5B]">
              Galería DEV · Fuente única de verdad (excluida de producción)
            </p>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
              CRONOCOMIC 4.0 — Galería de Cartas ({cards.length})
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
      </header>

      <main className="max-w-[1480px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {cards.map((card, index) => {
            const art = getCardArtAsset(card.illustrationId);
            const cat = CATEGORY_META[card.category];
            const yearLabel = formatHistoricalYear(card.year, Boolean(card.dateApproximate));

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedCard(card)}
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
      </main>

      {selectedCard && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1815]/80 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="bg-[#FDF8EC] border-2 border-[#1B1815] shadow-[6px_6px_0_#1B1815] rounded-lg max-w-2xl w-full p-5 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#1B1815]/15 pb-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E3A5F]">
                  {CATEGORY_META[selectedCard.category].label} · ID: {selectedCard.id}
                </p>
                <h2 className="text-xl font-extrabold text-[#1B1815] mt-0.5">
                  {selectedCard.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="p-1.5 rounded bg-[#F5ECD7] border border-[#1B1815] cursor-pointer"
                aria-label="Cerrar detalle de carta"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full aspect-[4/3] bg-[#F5ECD7] border-2 border-[#1B1815] rounded overflow-hidden">
              <img
                src={getCardArtAsset(selectedCard.illustrationId).src}
                alt={selectedCard.title}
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
                  {formatHistoricalYear(selectedCard.year, Boolean(selectedCard.dateApproximate))}
                </span>
              </div>

              <p className="leading-relaxed text-[#1B1815]/90">{selectedCard.description}</p>

              <p className="text-xs text-[#1B1815]/75">
                <strong>Fuente:</strong>{' '}
                {selectedCard.sourceUrl ? (
                  <a
                    href={selectedCard.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1E3A5F] underline inline-flex items-center gap-1 hover:text-[#C84630]"
                  >
                    <span>{selectedCard.source}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  selectedCard.source
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
