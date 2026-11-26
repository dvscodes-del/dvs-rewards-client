import React from 'react';
import { motion } from 'framer-motion';
import { LoyaltyCard } from '../types';
import { Utensils, Coffee, Award, Sparkles } from 'lucide-react';

interface LoyaltyCardViewProps {
  card: LoyaltyCard;
  onClick?: () => void;
}

// Custom meat/steak SVG icon matching the exact graphic in user's image
const MeatStampIcon = ({ className = "w-4 h-4 text-zinc-900" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    stroke="none"
    className={className}
  >
    <path d="M19.5 7.05c-1.2-1.5-3.3-2.1-5.2-1.6-1.1-1.8-3.3-2.7-5.5-2.2C5.9 3.8 3.8 6.2 3.2 9.1c-.8 3.8.9 7.6 4.3 9.4 3 1.6 6.8 1.1 9.3-1.1 2.8-2.5 3.9-6.8 2.7-10.35zm-2.4 8.7c-2 1.8-5.1 2.2-7.5.9-2.7-1.5-4-4.5-3.4-7.6.5-2.3 2.1-4.2 4.4-4.6 1.7-.3 3.4.4 4.3 1.8.3.5.8.8 1.4.7 1.5-.4 3.1.1 4 1.3 1 1.2 1.1 2.8.5 4.2-.6 1.3-1.8 2.5-3.7 3.3zm-6-6.5c-.8-.2-1.6.3-1.8 1.1-.2.8.3 1.6 1.1 1.8.8.2 1.6-.3 1.8-1.1.2-.8-.3-1.6-1.1-1.8z" />
  </svg>
);

export const LoyaltyCardView: React.FC<LoyaltyCardViewProps> = ({ card, onClick }) => {
  const total = Math.max(card.totalStampsRequired || 10, 1);
  const current = Math.min(card.currentStamps, total);
  const initial = card.establishmentName ? card.establishmentName.charAt(0).toUpperCase() : 'M';

  // Render stamp icon based on type
  const renderIcon = (filled: boolean) => {
    if (card.iconType === 'coffee') {
      return <Coffee className={filled ? "w-4 h-4 text-black" : "w-4 h-4 text-zinc-500"} />;
    }
    if (card.iconType === 'cutlery') {
      return <Utensils className={filled ? "w-4 h-4 text-black" : "w-4 h-4 text-zinc-500"} />;
    }
    return <MeatStampIcon className={filled ? "w-4 h-4 text-black" : "w-4 h-4 text-zinc-500/80"} />;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="relative w-full aspect-[1.58/1] rounded-3xl p-5 overflow-hidden shadow-2xl border border-zinc-800/80 cursor-pointer select-none"
      style={{
        background: 'linear-gradient(135deg, #18191c 0%, #0d0e10 100%)',
      }}
    >
      {/* Diagonal stylish color accent (exactly matching user screenshot) */}
      <div 
        className="absolute -top-16 -right-16 w-80 h-80 rounded-full opacity-90 pointer-events-none transform rotate-12"
        style={{
          background: 'linear-gradient(135deg, #ea580c 0%, #b91c1c 45%, #7f1d1d 100%)',
          filter: 'blur(2px)'
        }}
      />

      {/* Diagonal golden stripe overlay */}
      <div 
        className="absolute -top-12 right-12 w-14 h-96 opacity-95 pointer-events-none transform -rotate-45"
        style={{
          background: 'linear-gradient(180deg, #f59e0b 0%, #d97706 100%)',
          boxShadow: '0 0 35px rgba(245, 158, 11, 0.45)'
        }}
      />

      {/* Subtle organic watermark rings in background */}
      <div className="absolute right-3 top-6 w-36 h-36 rounded-full border border-amber-500/10 pointer-events-none" />
      <div className="absolute right-0 bottom-0 w-48 h-48 rounded-full border border-red-500/15 pointer-events-none" />

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Card Header */}
        <div className="flex items-start gap-3">
          {/* Logo or Initial Avatar */}
          <div className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center text-zinc-950 font-black text-xl shadow-lg ring-2 ring-black/40 shrink-0">
            {card.logoUrl ? (
              <img src={card.logoUrl} alt={card.establishmentName} className="w-full h-full object-cover rounded-full" />
            ) : (
              initial
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase truncate">
              MEU ESTABELECIMENTO
            </p>
            <h3 className="text-xl font-black text-white tracking-tight truncate drop-shadow-sm">
              {card.establishmentName}
            </h3>
            <p className="text-xs text-zinc-300 font-medium truncate mt-0.5 opacity-90">
              Titular: {card.titularName}
            </p>
          </div>
        </div>

        {/* Stamps Grid (2 rows of 5) */}
        <div className="grid grid-cols-5 gap-2.5 my-auto pt-2">
          {Array.from({ length: total }).map((_, index) => {
            const isFilled = index < current;
            return (
              <motion.div
                key={index}
                initial={false}
                animate={{ scale: isFilled ? 1 : 0.95 }}
                className={`relative aspect-square rounded-full flex items-center justify-center transition-all ${
                  isFilled
                    ? 'bg-amber-500 shadow-md ring-2 ring-amber-400/50'
                    : 'bg-zinc-900/40 border-2 border-dashed border-zinc-600/50 backdrop-blur-xs'
                }`}
              >
                {renderIcon(isFilled)}
                
                {/* Glow dot for filled stamps */}
                {isFilled && (
                  <div className="absolute inset-0 rounded-full bg-amber-300/30 blur-xs pointer-events-none" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Card bottom branding subtle indicator */}
        <div className="flex items-center justify-between text-[10px] text-zinc-400/80 font-semibold pt-1">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            DVS Fidelity
          </span>
          <span className="font-mono tracking-wider">
            {card.shortCode || 'DVS-VIP'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
