import React from 'react';
import { motion } from 'framer-motion';
import { LoyaltyCard } from '../types';
import { Sparkles, Utensils, Coffee } from 'lucide-react';

interface LoyaltyCardViewProps {
  card: LoyaltyCard;
  onClick?: () => void;
}

// Exact steak cut silhouette matching the user's reference photo
const SteakStampIcon = ({ filled = true }: { filled?: boolean }) => (
  <svg 
    viewBox="0 0 32 32" 
    fill="currentColor" 
    className={filled ? "w-5 h-5 text-zinc-950" : "w-4 h-4 text-zinc-600/70"}
  >
    <path 
      fillRule="evenodd" 
      clipRule="evenodd"
      d="M23.8 9.2C22.1 6.8 19.3 5.5 16.5 5.8C15 3.5 12.2 2.2 9.5 2.8C5.2 3.8 2.3 7.8 2.8 12.2C3.3 16.5 6.4 19.9 10.5 21.2C14.2 22.3 18.2 21.2 21 18.5C24.4 15.2 25.6 11.6 23.8 9.2ZM19.8 16.5C17.6 18.7 14.5 19.5 11.6 18.6C8.3 17.5 5.8 14.8 5.4 11.4C5 8.1 7.2 5.1 10.5 4.4C12.4 4 14.4 4.8 15.6 6.5C16.1 7.2 16.9 7.7 17.8 7.6C18.6 7.5 19.4 8 19.7 8.8C20.4 10.3 21.4 13.8 19.8 16.5ZM14.2 9.2C13.1 9.2 12.2 10.1 12.2 11.2C12.2 12.3 13.1 13.2 14.2 13.2C15.3 13.2 16.2 12.3 16.2 11.2C16.2 10.1 15.3 9.2 14.2 9.2Z" 
    />
  </svg>
);

export const LoyaltyCardView: React.FC<LoyaltyCardViewProps> = ({ card, onClick }) => {
  const total = Math.max(card.totalStampsRequired || 10, 1);
  const current = Math.min(card.currentStamps ?? 4, total);
  const initial = card.establishmentName ? card.establishmentName.charAt(0).toUpperCase() : 'M';

  const renderStampIcon = (isFilled: boolean) => {
    if (card.iconType === 'coffee') {
      return <Coffee className={isFilled ? "w-5 h-5 text-zinc-950" : "w-4 h-4 text-zinc-600/70"} />;
    }
    if (card.iconType === 'cutlery') {
      return <Utensils className={isFilled ? "w-5 h-5 text-zinc-950" : "w-4 h-4 text-zinc-600/70"} />;
    }
    return <SteakStampIcon filled={isFilled} />;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      className="relative w-full aspect-[1.62/1] rounded-[26px] p-5 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 cursor-pointer select-none transition-all duration-300"
      style={{
        background: 'linear-gradient(135deg, #1b1c20 0%, #0e0f12 55%, #08080a 100%)',
      }}
    >
      {/* Dynamic diagonal color burst (Fiery red/crimson on the right) */}
      <div 
        className="absolute -top-12 -right-12 w-84 h-84 rounded-full pointer-events-none transform rotate-12"
        style={{
          background: 'radial-gradient(circle, #dc2626 0%, #b91c1c 45%, #7f1d1d 85%, transparent 100%)',
          filter: 'blur(10px)',
          opacity: 0.85
        }}
      />

      {/* Vibrant Golden-Orange angled slash ribbon */}
      <div 
        className="absolute -top-16 right-10 w-16 h-[420px] pointer-events-none transform -rotate-45"
        style={{
          background: 'linear-gradient(180deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
          boxShadow: '0 0 45px rgba(245, 158, 11, 0.65)',
          opacity: 0.95
        }}
      />

      {/* Concentric watermark circles on bottom right matching original design */}
      <div className="absolute -right-4 -bottom-4 w-52 h-52 rounded-full border border-red-500/20 pointer-events-none" />
      <div className="absolute right-6 bottom-6 w-36 h-36 rounded-full border border-amber-500/15 pointer-events-none" />

      {/* Card Content Layout */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Header */}
        <div className="flex items-start gap-3.5">
          {/* Avatar with initial or logo */}
          <div className="w-12 h-12 rounded-full bg-[#f59e0b] shadow-[0_4px_20px_rgba(245,158,11,0.4)] flex items-center justify-center text-zinc-950 font-black text-xl ring-2 ring-black/40 shrink-0 overflow-hidden">
            {card.logoUrl ? (
              <img src={card.logoUrl} alt={card.establishmentName} className="w-full h-full object-cover" />
            ) : (
              initial
            )}
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <p className="text-[10px] font-extrabold tracking-[0.16em] text-zinc-400 uppercase truncate leading-none">
              MEU ESTABELECIMENTO
            </p>
            <h3 className="text-xl font-black text-white tracking-tight truncate drop-shadow-md mt-1 leading-tight">
              {card.establishmentName || 'Clube do Burger'}
            </h3>
            <p className="text-xs text-zinc-300 font-medium truncate mt-0.5 opacity-90">
              Titular: <span className="text-white font-semibold">{card.titularName || 'Cliente DVS'}</span>
            </p>
          </div>
        </div>

        {/* 10 Stamps Grid (2 rows of 5) */}
        <div className="grid grid-cols-5 gap-2.5 my-auto pt-2 px-0.5">
          {Array.from({ length: total }).map((_, index) => {
            const isFilled = index < current;
            return (
              <motion.div
                key={index}
                initial={false}
                animate={{ scale: isFilled ? 1 : 0.94 }}
                className={`relative aspect-square rounded-full flex items-center justify-center transition-all ${
                  isFilled
                    ? 'bg-[#f59e0b] shadow-[0_4px_12px_rgba(245,158,11,0.45)] ring-2 ring-amber-300/40'
                    : 'bg-black/30 border-2 border-dashed border-zinc-600/40 backdrop-blur-xs'
                }`}
              >
                {renderStampIcon(isFilled)}

                {/* Micro-glow for filled stamps */}
                {isFilled && (
                  <div className="absolute inset-0 rounded-full bg-amber-200/20 blur-[2px] pointer-events-none" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Subtle footer */}
        <div className="flex items-center justify-between text-[10px] text-zinc-400/80 font-bold pt-1">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <Sparkles className="w-3 h-3 text-amber-400" />
            DVS Fidelity
          </span>
          <span className="font-mono tracking-widest text-amber-400/90 font-bold bg-black/40 px-2 py-0.5 rounded-full border border-white/5">
            {card.shortCode || 'DVS-VIP'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
