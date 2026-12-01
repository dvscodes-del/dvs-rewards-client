import React from 'react';
import { motion } from 'framer-motion';
import { QrCode, Gift } from 'lucide-react';
import { BbqLogo } from './BbqLogo';
import { PizzaStampIcon } from './PizzaStampIcon';
import { LoyaltyCard } from '../types';

interface ClientCardViewProps {
  card?: LoyaltyCard;
  onShowQr: () => void;
  stamps?: number;
  total?: number;
  customerName?: string;
}

export const ClientCardView: React.FC<ClientCardViewProps> = ({
  card,
  onShowQr,
  stamps,
  total = 10,
  customerName = "Ana Silva"
}) => {
  const currentStamps = stamps !== undefined ? stamps : (card?.currentStamps ?? 4);
  const totalStamps = card?.totalStampsRequired || total;
  const current = Math.min(currentStamps, totalStamps);
  const progressPct = Math.round((current / totalStamps) * 100);
  const remaining = Math.max(totalStamps - current, 0);

  const establishmentName = card?.establishmentName || "Clube do Burger";
  const rewardName = card?.rewardName || "1 burger artesanal";
  const titular = card?.titularName || customerName;
  const firstName = titular.trim().split(/\s+/)[0] || "Cliente";

  return (
    <div className="flex flex-1 flex-col justify-between space-y-4">
      {/* Top Header matching Print 5 */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <p className="text-xs text-zinc-400 font-medium">Olá, {firstName}</p>
          <h2 className="text-xl font-black text-white tracking-tight mt-0.5">
            Seu cartão digital
          </h2>
        </div>

        {/* "Ao vivo" Green Pill */}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#052e16] border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Ao vivo
        </span>
      </div>

      {/* The 3D Digital Card matching Print 5 */}
      <div 
        className="relative w-full aspect-[1.58/1] rounded-[26px] p-5 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-white/10 select-none"
        style={{
          background: 'linear-gradient(135deg, #24252a 0%, #17181c 45%, #0f1012 100%)',
        }}
      >
        {/* Fiery Crimson Gradient in top-right */}
        <div 
          className="absolute -top-12 -right-12 w-80 h-80 rounded-full pointer-events-none transform rotate-12"
          style={{
            background: 'radial-gradient(circle, #e11d48 0%, #b91c1c 45%, #7f1d1d 90%, transparent 100%)',
            filter: 'blur(4px)',
            opacity: 0.95
          }}
        />

        {/* Golden-Yellow Diagonal Ribbon cutting through */}
        <div 
          className="absolute -top-16 right-12 w-16 h-[420px] pointer-events-none transform -rotate-45"
          style={{
            background: 'linear-gradient(180deg, #f59e0b 0%, #eab308 50%, #d97706 100%)',
            boxShadow: '0 0 35px rgba(245, 158, 11, 0.55)',
            opacity: 0.95
          }}
        />

        {/* Concentric Watermark rings on the right */}
        <div className="absolute right-0 bottom-0 w-44 h-44 rounded-full border border-red-500/25 pointer-events-none" />
        <div className="absolute right-4 bottom-4 w-32 h-32 rounded-full border border-amber-500/20 pointer-events-none" />

        {/* Card Content Layout */}
        <div className="relative z-10 flex flex-col justify-between h-full">
          {/* Card Top Row */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 min-w-0">
              {card?.logoUrl ? (
                <img
                  src={card.logoUrl}
                  alt={establishmentName}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-400/50 shrink-0"
                />
              ) : (
                <BbqLogo className="w-12 h-12 shrink-0" />
              )}

              <div className="min-w-0">
                <p className="text-[10px] font-extrabold tracking-[0.16em] text-zinc-400 uppercase leading-none truncate">
                  {establishmentName}
                </p>
                <h3 className="text-xl font-black text-white tracking-tight drop-shadow-sm mt-1 leading-tight truncate max-w-[175px]">
                  {card?.programSlug ? establishmentName : establishmentName}
                </h3>
                <p className="text-xs text-zinc-300 font-medium mt-0.5 opacity-90 truncate max-w-[175px]">
                  Titular: {titular}
                </p>
              </div>
            </div>

            {/* Top-Right "4/10" Pill Badge */}
            <div className="px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-xs font-black text-white shadow-md">
              {current}/{totalStamps}
            </div>
          </div>

          {/* 10 Stamp Circles Grid (2 rows of 5) */}
          <div className="grid grid-cols-5 gap-2.5 my-auto pt-2">
            {Array.from({ length: totalStamps }).map((_, index) => {
              const isFilled = index < current;
              return (
                <div
                  key={index}
                  className={`relative aspect-square rounded-full flex items-center justify-center transition-all ${
                    isFilled
                      ? 'bg-[#f59e0b] shadow-[0_4px_12px_rgba(245,158,11,0.45)] ring-2 ring-amber-300/40'
                      : 'bg-black/30 border-2 border-dashed border-zinc-600/50 backdrop-blur-xs'
                  }`}
                >
                  <PizzaStampIcon filled={isFilled} className="w-5 h-5" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progresso Card */}
      <div className="bg-[#111215] border border-white/[0.08] rounded-3xl p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[15px] font-extrabold text-white tracking-tight">
            Progresso
          </span>
          <span className="text-[15px] font-black text-zinc-400">
            {progressPct}%
          </span>
        </div>

        {/* Progress bar in Orange */}
        <div className="w-full h-2.5 rounded-full bg-[#202227] overflow-hidden mb-3">
          <div
            className="h-full bg-[#f59e0b] rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p className="text-xs text-zinc-400 font-medium">
          {remaining > 0
            ? `Faltam ${remaining} carimbos para ganhar ${rewardName}.`
            : `Parabéns! Você completou os carimbos para ganhar ${rewardName}!`}
        </p>
      </div>

      {/* Recompensa Card */}
      <div className="bg-[#111215] border border-white/[0.08] rounded-3xl p-4 shadow-lg flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[#f59e0b] shrink-0">
          <Gift className="w-7 h-7 text-[#f59e0b]" />
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="text-base font-black text-white truncate tracking-tight">
            {rewardName}
          </h4>
          <p className="text-xs text-zinc-400 truncate mt-0.5">
            Complete {totalStamps} carimbos e ganhe: {rewardName}
          </p>
        </div>
      </div>

      {/* Full-width Pill Button matching Print 5 */}
      <div className="pt-2">
        <button
          onClick={onShowQr}
          className="w-full py-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-zinc-950 font-black text-base flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all"
        >
          <QrCode className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
          Apresentar meu QR Code
        </button>
      </div>
    </div>
  );
};
