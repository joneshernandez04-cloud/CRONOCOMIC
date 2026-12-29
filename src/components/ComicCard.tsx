import React from 'react';
import { motion } from 'motion/react';
import {
  formatHistoricalYear,
  type PublicCard,
  type RevealedCard,
} from '../../shared/types';
import { resolveCardDisplayTitle } from '../../shared/mangaDisplayTitles';
import { CardIllustration, CATEGORY_META } from './ComicArtwork';

export type CardVariant = 'hand' | 'timeline' | 'opponent' | 'discard';

interface ComicCardProps {
  card: PublicCard | RevealedCard;
  /** Strictly controls whether the card is in State 1 (hidden `?`) or State 2 (revealed year). */
  revealed: boolean;
  variant?: CardVariant;
  /** Enables tighter width/height on opponent cards when 3+ rivals share the top row. */
  compact?: boolean;
  selected?: boolean;
  disabled?: boolean;
  highlightStatus?: 'correct' | 'error' | null;
  isNewFlip?: boolean;
  onClick?: () => void;
  className?: string;
}

function isRevealedCard(card: PublicCard | RevealedCard): card is RevealedCard {
  return typeof (card as RevealedCard).year === 'number';
}

export const ComicCard: React.FC<ComicCardProps> = ({
  card,
  revealed,
  variant = 'hand',
  compact = false,
  selected = false,
  disabled = false,
  highlightStatus = null,
  isNewFlip = false,
  onClick,
  className = '',
}) => {
  const isManga = card.edition === 'manga' || card.illustrationId.startsWith('manga_');
  const displayTitle = resolveCardDisplayTitle(card);
  const cat = CATEGORY_META[card.category] ?? CATEGORY_META.hitos;
  // Double guard: NEVER render a year unless both `revealed` is true AND server sent a numeric year
  const showYear = revealed && isRevealedCard(card);
  const yearLabel = showYear
    ? formatHistoricalYear(card.year, card.dateApproximate, card.calendarSystem)
    : '?';
  const isLongYearLabel = yearLabel.length >= 10;
  const isOpponent = variant === 'opponent';
  const omitMangaOpponentText = isManga && isOpponent;

  const sizeClasses: Record<CardVariant, string> = {
    hand: 'w-[112px] sm:w-[124px] [@media(min-height:521px)_and_(max-height:740px)]:w-[112px] [@media(max-height:520px)]:w-[100px] [@media(min-height:861px)]:sm:w-[138px] h-[162px] sm:h-[178px] [@media(min-height:521px)_and_(max-height:740px)]:h-[160px] [@media(max-height:520px)]:h-[136px] [@media(min-height:861px)]:sm:h-[198px] p-1.5 [@media(max-height:740px)]:p-1',
    timeline:
      'w-[114px] sm:w-[126px] [@media(min-height:521px)_and_(max-height:740px)]:w-[114px] [@media(max-height:520px)]:w-[102px] [@media(min-height:861px)]:sm:w-[140px] h-[164px] sm:h-[180px] [@media(min-height:521px)_and_(max-height:740px)]:h-[162px] [@media(max-height:520px)]:h-[136px] [@media(min-height:861px)]:sm:h-[200px] p-1.5 [@media(max-height:740px)]:p-1',
    opponent: omitMangaOpponentText
      ? compact
        ? 'w-[68px] sm:w-[74px] [@media(min-height:521px)_and_(max-height:740px)]:w-[68px] [@media(max-height:520px)]:w-[62px]! [@media(min-height:861px)]:sm:w-[80px] gap-[3px] p-[3px] [@media(max-height:520px)]:p-[2px]!'
        : 'w-[72px] sm:w-[80px] [@media(min-height:521px)_and_(max-height:740px)]:w-[74px] [@media(max-height:520px)]:w-[64px]! [@media(min-height:861px)]:sm:w-[88px] gap-[3px] p-[3px] sm:p-1 [@media(max-height:520px)]:p-[2px]!'
      : compact
        ? 'w-[68px] sm:w-[74px] [@media(min-height:521px)_and_(max-height:740px)]:w-[68px] [@media(max-height:520px)]:w-[62px]! [@media(min-height:861px)]:sm:w-[80px] h-[92px] sm:h-[98px] [@media(min-height:521px)_and_(max-height:740px)]:h-[92px] [@media(max-height:520px)]:h-[92px]! [@media(min-height:861px)]:sm:h-[106px] p-[3px] [@media(max-height:520px)]:p-[2px]!'
        : 'w-[72px] sm:w-[80px] [@media(min-height:521px)_and_(max-height:740px)]:w-[74px] [@media(max-height:520px)]:w-[64px]! [@media(min-height:861px)]:sm:w-[88px] h-[96px] sm:h-[104px] [@media(min-height:521px)_and_(max-height:740px)]:h-[98px] [@media(max-height:520px)]:h-[94px]! [@media(min-height:861px)]:sm:h-[112px] p-[3px] sm:p-1 [@media(max-height:520px)]:p-[2px]!',
    discard: 'w-[104px] sm:w-[116px] h-[156px] sm:h-[170px] p-1.5',
  };

  const borderHighlight =
    highlightStatus === 'correct'
      ? isManga
        ? 'ring-[3px] ring-[#D4A017] border-[#111111]'
        : 'ring-[3px] ring-[#3E6B5C] border-[#1B1815]'
      : highlightStatus === 'error'
        ? 'ring-[3px] ring-[#C84630] border-[#C84630]'
        : selected
          ? isManga
            ? 'ring-[3px] ring-[#E8C15A] border-[#111111]'
            : 'ring-[3px] ring-[#E9BE5B] border-[#1B1815]'
          : isManga
            ? 'border-[#111111]'
            : 'border-[#1B1815]';

  const cardInner = (
    <motion.div
      initial={isNewFlip ? { rotateY: 180, scale: 0.92 } : false}
      animate={
        highlightStatus === 'error'
          ? { rotateY: 0, scale: [1, 1.05, 0.96, 1], x: [0, -7, 7, -5, 5, 0] }
          : { rotateY: 0, scale: 1, x: 0 }
      }
      transition={{ duration: isNewFlip ? 0.52 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      title={
        omitMangaOpponentText
          ? `${card.franchise ? `${card.franchise}: ` : ''}${displayTitle}`
          : undefined
      }
      className={`relative flex flex-col ${isManga ? 'bg-[#FAF9F6]' : 'bg-[#FDF8EC]'} ${
        isOpponent
          ? isManga
            ? 'border-[2px] rounded-[5px] shadow-[2px_2px_0px_#111111]'
            : 'border-[2px] rounded-[6px] shadow-[2px_2px_0px_#1B1815]'
          : isManga
            ? 'border-[2.5px] rounded-[6px] shadow-[3px_3px_0px_#111111]'
            : 'border-[2.5px] rounded-[8px] shadow-[3px_3px_0px_#1B1815]'
      } ${borderHighlight} select-none overflow-hidden ${sizeClasses[variant]} ${className}`}
      style={isNewFlip ? { transformStyle: 'preserve-3d' } : undefined}
    >
      {/* Category / Manga Franchise Header */}
      {isOpponent ? (
        <div
          className={`w-full h-[3px] rounded-[1px] shrink-0 ${
            omitMangaOpponentText ? '' : 'mb-[3px]'
          }`}
          style={{ backgroundColor: isManga ? '#D4A017' : cat.accent }}
          aria-hidden="true"
        />
      ) : (
        <div
          className={`flex items-center justify-between gap-1 pb-[3px] border-b mb-1 shrink-0 ${
            isManga ? 'border-[#111111]/25' : 'border-[#1B1815]/20'
          }`}
        >
          <span
            className="font-extrabold uppercase tracking-[0.07em] truncate text-[8px] sm:text-[9px] leading-none"
            style={{ color: isManga ? '#111111' : cat.accent }}
          >
            {isManga ? card.franchise || cat.label : cat.label}
          </span>
          <span
            className={`w-2 h-2 border-[1.5px] rotate-45 shrink-0 ${
              isManga ? 'border-[#111111]' : 'border-[#1B1815]'
            }`}
            style={{ backgroundColor: isManga ? '#E8C15A' : cat.band }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Strict 4:3 Artwork Window (Classic Ligne Claire art OR CRONOCOMIC MANGA WebP artwork) */}
      <div className="w-full aspect-[4/3] shrink-0">
        <CardIllustration
          illustrationId={card.illustrationId}
          category={card.category}
          title={displayTitle}
          edition={isManga ? 'manga' : 'classic'}
          franchise={card.franchise}
          compact={isOpponent}
          eager={variant === 'hand'}
        />
      </div>

      {/* Editorial Event Title Band (omitted on MANGA ~62x46 opponent mini-cards to prioritize artwork clarity; accessible via aria-label, title tooltip & tap-to-inspect) */}
      {!omitMangaOpponentText && (
        <div
          className={`flex-1 flex items-center justify-center min-h-0 overflow-hidden ${
            isOpponent
              ? 'px-[1px] py-[2px]'
              : isManga
                ? 'px-0.5 py-0.5 [@media(max-height:520px)]:px-0 [@media(max-height:520px)]:py-[2px]'
                : 'px-0.5 py-1'
          }`}
        >
          <p
            className={`font-extrabold ${isManga ? 'text-[#111111]' : 'text-[#1B1815]'} text-center ${
              isOpponent
                ? compact
                  ? 'break-words text-[8px] sm:text-[8.5px] leading-[1.12] line-clamp-2 [@media(max-height:520px)]:text-[7.5px]! [@media(max-height:520px)]:leading-[1.08]!'
                  : 'break-words text-[8.5px] sm:text-[9.5px] leading-[1.14] line-clamp-2 [@media(max-height:520px)]:text-[7.5px]! [@media(max-height:520px)]:leading-[1.08]!'
                : isManga
                  ? 'break-normal text-balance text-[10px] sm:text-[10.5px] xl:text-[11px] leading-[1.16] [@media(max-height:520px)]:text-[8.5px]! [@media(max-height:520px)]:leading-[1.1]!'
                  : 'break-words text-[10px] sm:text-[11px] xl:text-[11.5px] leading-[1.18] line-clamp-3 [@media(max-height:520px)]:text-[9px]! [@media(max-height:520px)]:leading-[1.1]! [@media(max-height:520px)]:line-clamp-2!'
            }`}
          >
            {displayTitle}
          </p>
        </div>
      )}

      {/* Streamlined Editorial Date Seal: Classic vs Tankōbon B&W + Gold */}
      <div
        className={`w-full shrink-0 rounded-[4px] text-center leading-none flex items-center justify-center ${
          isManga
            ? showYear
              ? highlightStatus === 'error'
                ? 'bg-[#B91C1C] text-[#FAF9F6] border-[#111111]'
                : 'bg-[#E8C15A] text-[#111111] border-[#111111]'
              : 'bg-[#111111] text-[#E8C15A] border-[#111111]'
            : showYear
              ? highlightStatus === 'error'
                ? 'bg-[#C84630] text-[#FDF8EC] border-[#1B1815]'
                : 'bg-[#E9BE5B] text-[#1B1815] border-[#1B1815]'
              : 'bg-[#1E3A5F] text-[#E9BE5B] border-[#1B1815]'
        } ${
          isOpponent
            ? 'border-[1.5px] h-[14px] sm:h-[16px] [@media(min-height:521px)_and_(max-height:740px)]:h-[14px] [@media(max-height:520px)]:h-[13px]'
            : 'border-[2px] h-[20px] sm:h-[24px] [@media(min-height:521px)_and_(max-height:740px)]:h-[20px] [@media(max-height:520px)]:h-[17px] [@media(min-height:861px)]:sm:h-[26px]'
        }`}
      >
        <span
          className={`font-comic tabular-nums tracking-wider leading-none whitespace-nowrap px-0.5 inline-flex items-center gap-1 ${
            isOpponent
              ? 'text-[11px] sm:text-xs [@media(max-height:520px)]:text-[10px]'
              : isLongYearLabel
                ? 'text-[11px] sm:text-[13px] [@media(min-height:521px)_and_(max-height:740px)]:text-[11px] [@media(max-height:520px)]:text-[10px] [@media(min-height:861px)]:sm:text-sm'
                : 'text-sm sm:text-lg [@media(min-height:521px)_and_(max-height:740px)]:text-sm [@media(max-height:520px)]:text-xs [@media(min-height:861px)]:sm:text-xl'
          }`}
        >
          <span>{yearLabel}</span>
        </span>
      </div>
    </motion.div>
  );

  if (!onClick) {
    return (
      <div
        className="card-perspective"
        aria-label={
          omitMangaOpponentText
            ? `${card.franchise ? `${card.franchise} — ` : ''}${displayTitle}, año oculto`
            : undefined
        }
      >
        {cardInner}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`card-perspective text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E9BE5B] rounded-[8px] transition-transform duration-150 ${
        disabled ? 'cursor-default' : 'cursor-pointer'
      }`}
      aria-pressed={selected}
      aria-label={`${card.franchise ? `${card.franchise} — ` : ''}${displayTitle}${
        showYear
          ? isRevealedCard(card) && card.nativeDateLabel
            ? `, año ${yearLabel}, ${card.nativeDateLabel}`
            : `, año ${yearLabel}`
          : ', año oculto'
      }`}
    >
      {cardInner}
    </button>
  );
};
