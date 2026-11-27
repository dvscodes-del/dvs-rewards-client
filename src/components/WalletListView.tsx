import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Plus, Eye, Layers } from 'lucide-react';
import { LoyaltyCard } from '../types';

interface WalletListViewProps {
  cards: LoyaltyCard[];
  selectedCardId: string;
  onSelectCard: (card: LoyaltyCard) => void;
  onViewActiveCard: () => void;
  onAddNewRestaurant: () => void;
}

export const WalletListView: React.FC<WalletListViewProps> = ({
  cards,
  selectedCardId,
  onSelectCard,
  onViewActiveCard,
  onAddNewRestaurant
}) => {
  return (
    <div className="flex flex-1 flex-col justify-between space-y-4">
      {/* Top Header matching Print 4 */}
      <div className="pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-white tracking-tight">
            Minha Carteira
          </h2>

          <div className="flex items-center gap-1.5">
            {/* Count badge */}
            <span className="px-2.5 py-1 rounded-xl bg-zinc-900 border border-white/10 text-[11px] font-bold text-zinc-300">
              {cards.length} cartões
            </span>

            {/* "Ver Cartão" button */}
            <button
              onClick={onViewActiveCard}
              className="flex items-center gap-1 px-3 py-1 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-[11px] font-bold text-white transition-all active:scale-95 shadow-sm"
            >
              <Layers className="w-3 h-3 text-amber-400" />
              Ver Cartão
            </button>

            {/* "AO VIVO" Green Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#052e16] border border-emerald-500/30 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AO VIVO
            </span>
          </div>
        </div>

        {/* Subtitle row with registered count */}
        <div className="flex items-center justify-between mt-3 text-xs">
          <span className="text-zinc-400 font-medium">
            Toque em qualquer cartão para usá-lo:
          </span>
          <span className="text-amber-500 font-bold">
            {cards.length} cadastrados
          </span>
        </div>
      </div>

      {/* List of Registered Cards matching Print 4 */}
      <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar py-1">
        {cards.map((card) => {
          const total = card.totalStampsRequired || 10;
          const current = Math.min(card.currentStamps ?? 0, total);
          const pct = Math.round((current / total) * 100);
          const initial = card.establishmentName ? card.establishmentName.charAt(0).toUpperCase() : 'C';
          const isSelected = card.id === selectedCardId;

          return (
            <motion.div
              key={card.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectCard(card)}
              className={`relative rounded-3xl p-4 cursor-pointer transition-all border ${
                isSelected
                  ? 'bg-gradient-to-br from-[#1c1a16] via-[#141416] to-[#0d0e10] border-amber-500/40 shadow-[0_4px_25px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/30'
                  : 'bg-[#121316] hover:bg-[#16171b] border-white/[0.08]'
              }`}
            >
              {/* Subtle orange ambient glow on active card */}
              {isSelected && (
                <div className="absolute top-0 right-10 w-32 h-16 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
              )}

              <div className="flex items-center gap-3.5 mb-3">
                {/* Circular Initial Avatar */}
                <div className="w-11 h-11 rounded-full bg-[#f59e0b] shadow-[0_2px_10px_rgba(245,158,11,0.3)] flex items-center justify-center text-zinc-950 font-black text-lg shrink-0">
                  {initial}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-black text-white truncate tracking-tight">
                      {card.establishmentName}
                    </h3>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-amber-400">
                        {current}/{total}
                      </span>
                      <ChevronRight className="w-4 h-4 text-zinc-500" />
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 truncate mt-0.5 font-medium">
                    Prêmio: <span className="text-zinc-200 font-semibold">{card.rewardName}</span>
                  </p>
                </div>
              </div>

              {/* Progress Bar in vibrant orange */}
              <div className="w-full h-2 rounded-full bg-[#202227] overflow-hidden">
                <div
                  className="h-full bg-[#f59e0b] rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </motion.div>
          );
        })}

        {/* Add Another Restaurant Button matching Print 4 */}
        <button
          onClick={onAddNewRestaurant}
          className="w-full py-4 px-4 rounded-3xl border-2 border-dashed border-zinc-700/60 hover:border-amber-500/50 hover:bg-amber-500/[0.03] text-zinc-300 hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99] group mt-2"
        >
          <Plus className="w-4 h-4 text-amber-500 group-hover:rotate-90 transition-transform duration-300" />
          Adicionar Outro Restaurante na Carteira
        </button>
      </div>
    </div>
  );
};
