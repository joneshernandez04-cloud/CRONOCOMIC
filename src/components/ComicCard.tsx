import React from 'react';
import { motion } from 'motion/react';
import { formatHistoricalYear, type PublicCard, type RevealedCard } from '../../shared/types';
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
  const cat = CATEGORY_META[card.category];
  // Double guard: NEVER render a year unless both `revealed` is true AND server sent a numeric year
  const showYear = revealed && isRevealedCard(card);
  const yearLabel = showYear ? formatHistoricalYear(card.year, card.dateApproximate) : '?';
  const isLongYearLabel = yearLabel.length >= 10;
  const isOpponent = variant === 'opponent';

  const sizeClasses: Record<CardVariant, string> = {
    hand: 'w-[112px] sm:w-[124px] [@media(max-height:740px)]:w-[112px] [@media(min-height:861px)]:sm:w-[138px] h-[162px] sm:h-[178px] [@media(max-height:740px)]:h-[160px] [@media(min-height:861px)]:sm:h-[198px] p-1.5 [@media(max-height:740px)]:p-1',
    timeline:
      'w-[114px] sm:w-[126px] [@media(max-height:740px)]:w-[114px] [@media(min-height:861px)]:sm:w-[140px] h-[164px] sm:h-[180px] [@media(max-height:740px)]:h-[162px] [@media(min-height:861px)]:sm:h-[200px] p-1.5 [@media(max-height:740px)]:p-1',
    opponent: compact
      ? 'w-[68px] sm:w-[74px] [@media(max-height:740px)]:w-[68px] [@media(min-height:861px)]:sm:w-[80px] h-[92px] sm:h-[98px] [@media(max-height:740px)]:h-[92px] [@media(min-height:861px)]:sm:h-[106px] p-[3px]'
      : 'w-[72px] sm:w-[80px] [@media(max-height:740px)]:w-[74px] [@media(min-height:861px)]:sm:w-[88px] h-[96px] sm:h-[104px] [@media(max-height:740px)]:h-[98px] [@media(min-height:861px)]:sm:h-[112px] p-[3px] sm:p-1',
    discard: 'w-[104px] sm:w-[116px] h-[156px] sm:h-[170px] p-1.5',
  };

  const borderHighlight =
    highlightStatus === 'correct'
      ? 'ring-[3px] ring-[#3E6B5C] border-[#1B1815]'
      : highlightStatus === 'error'
        ? 'ring-[3px] ring-[#C84630] border-[#C84630]'
        : selected
          ? 'ring-[3px] ring-[#E9BE5B] border-[#1B1815]'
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
      className={`relative flex flex-col bg-[#FDF8EC] ${
        isOpponent
          ? 'border-[2px] rounded-[6px] shadow-[2px_2px_0px_#1B1815]'
          : 'border-[2.5px] rounded-[8px] shadow-[3px_3px_0px_#1B1815]'
      } ${borderHighlight} select-none overflow-hidden ${sizeClasses[variant]} ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Category Header: clean editorial strip on full cards; slim color rule on compact opponent cards */}
      {isOpponent ? (
        <div
          className="w-full h-[3px] rounded-[1px] mb-[3px] shrink-0"
          style={{ backgroundColor: cat.accent }}
          aria-hidden="true"
        />
      ) : (
        <div className="flex items-center justify-between gap-1 pb-[3px] border-b border-[#1B1815]/20 mb-1 shrink-0">
          <span
            className="font-extrabold uppercase tracking-[0.07em] truncate text-[8px] sm:text-[9px] leading-none"
            style={{ color: cat.accent }}
          >
            {cat.label}
          </span>
          <span
            className="w-2 h-2 border-[1.5px] border-[#1B1815] rotate-45 shrink-0"
            style={{ backgroundColor: cat.band }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Strict 4:3 Ligne Claire Illustration Window (100% preserved across all 36 frozen artworks) */}
      <div className="w-full aspect-[4/3] shrink-0">
        <CardIllustration
          illustrationId={card.illustrationId}
          category={card.category}
          title={card.title}
        />
      </div>

      {/* Roomy Editorial Event Title Band (zero collision with date seal across 2-3 lines) */}
      <div
        className={`flex-1 flex items-center justify-center min-h-0 overflow-hidden ${
          isOpponent ? 'px-[1px] py-[2px]' : 'px-0.5 py-1'
        }`}
      >
        <p
          className={`font-extrabold text-[#1B1815] text-center break-words ${
            isOpponent
              ? compact
                ? 'text-[8px] sm:text-[8.5px] leading-[1.12] line-clamp-2'
                : 'text-[8.5px] sm:text-[9.5px] leading-[1.14] line-clamp-2'
              : 'text-[10px] sm:text-[11px] xl:text-[11.5px] leading-[1.18] line-clamp-3'
          }`}
        >
          {card.title}
        </p>
      </div>

      {/* Streamlined Editorial Date Seal: State 1 (Prussian `?`) vs State 2 (Ochre / Vermilion Year) */}
      <div
        className={`w-full shrink-0 border-[#1B1815] rounded-[4px] text-center leading-none flex items-center justify-center ${
          showYear
            ? highlightStatus === 'error'
              ? 'bg-[#C84630] text-[#FDF8EC]'
              : 'bg-[#E9BE5B] text-[#1B1815]'
            : 'bg-[#1E3A5F] text-[#E9BE5B]'
        } ${
          isOpponent
            ? 'border-[1.5px] h-[14px] sm:h-[16px] [@media(max-height:740px)]:h-[14px]'
            : 'border-[2px] h-[20px] sm:h-[24px] [@media(max-height:740px)]:h-[20px] [@media(min-height:861px)]:sm:h-[26px]'
        }`}
      >
        <span
          className={`font-comic tabular-nums tracking-wider leading-none whitespace-nowrap px-0.5 ${
            isOpponent
              ? 'text-[11px] sm:text-xs'
              : isLongYearLabel
                ? 'text-[11px] sm:text-[13px] [@media(max-height:740px)]:text-[11px] [@media(min-height:861px)]:sm:text-sm'
                : 'text-sm sm:text-lg [@media(max-height:740px)]:text-sm [@media(min-height:861px)]:sm:text-xl'
          }`}
        >
          {yearLabel}
        </span>
      </div>
    </motion.div>
  );

  if (!onClick) {
    return <div className="card-perspective">{cardInner}</div>;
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
      aria-label={`${card.title}${showYear ? `, año ${yearLabel}` : ', año oculto'}`}
    >
      {cardInner}
    </button>
  );
};
