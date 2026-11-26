import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LoyaltyCard } from '../types';

interface RewardCompletedModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: LoyaltyCard;
  onRedeem: () => void;
}

export const RewardCompletedModal: React.FC<RewardCompletedModalProps> = ({
  isOpen,
  onClose,
  card,
  onRedeem
}) => {
  useEffect(() => {
    if (isOpen) {
      // Fire celebratory confetti!
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#ef4444', '#10b981', '#ffffff']
      });
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="w-full max-w-sm flex flex-col items-center text-center p-6"
          >
            {/* Big Gift Box with Golden Outline (Matching user screenshot 3) */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className="w-28 h-28 rounded-3xl border-2 border-amber-500 bg-amber-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.25)] mb-6"
            >
              <Gift className="w-14 h-14 text-amber-500" />
            </motion.div>

            {/* "CARTÃO COMPLETO!" Pill Badge */}
            <div className="px-4 py-1.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-[11px] font-black text-amber-500 tracking-wider uppercase mb-4">
              CARTÃO COMPLETO!
            </div>

            {/* "Parabéns!" Title */}
            <h2 className="text-3xl font-black text-white tracking-tight mb-2">
              Parabéns!
            </h2>

            <p className="text-sm text-zinc-400 mb-2">
              Você completou {card.totalStampsRequired} carimbos e desbloqueou:
            </p>

            {/* Unlocked Reward Title */}
            <h3 className="text-2xl font-black text-amber-500 tracking-tight mb-8">
              {card.rewardName}
            </h3>

            {/* "Resgatar recompensa" Button */}
            <button
              onClick={() => {
                onRedeem();
                onClose();
              }}
              className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-base shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all"
            >
              Resgatar recompensa
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
