import React from 'react';
import { Sparkles, UtensilsCrossed } from 'lucide-react';
import { BbqLogo } from './BbqLogo';

interface ClientLandingViewProps {
  establishmentName?: string;
  categoryName?: string;
  rewardName?: string;
  rewardDescription?: string;
  totalStampsRequired?: number;
  logoUrl?: string | null;
  onJoin: () => void;
}

export const ClientLandingView: React.FC<ClientLandingViewProps> = ({ 
  establishmentName = "Clube do Burger",
  categoryName = "FOGO E CHAPA",
  rewardName = "1 burger artesanal",
  rewardDescription,
  totalStampsRequired = 10,
  logoUrl,
  onJoin 
}) => {
  const desc = rewardDescription || `Complete ${totalStampsRequired} carimbos e ganhe: ${rewardName}.`;

  return (
    <div className="flex flex-1 flex-col justify-between space-y-4 py-1">
      <div className="space-y-4 my-auto">
        {/* Red/Crimson Hero Card matching Print 3 */}
        <div 
          className="w-full rounded-[26px] p-6 shadow-2xl relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #1c0e0e 0%, #3d1010 50%, #7f1d1d 100%)',
            border: '1px solid rgba(239, 68, 68, 0.25)'
          }}
        >
          {/* Logo & Category Header */}
          <div className="flex items-center gap-3.5 mb-5">
            {logoUrl ? (
              <img src={logoUrl} alt={establishmentName} className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-500/40" />
            ) : (
              <BbqLogo className="w-12 h-12" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-extrabold tracking-[0.16em] text-zinc-400 uppercase truncate">
                {categoryName}
              </p>
              <h2 className="text-xl font-black text-white tracking-tight mt-0.5 truncate">
                {establishmentName}
              </h2>
            </div>
          </div>

          <h3 className="text-2xl font-black text-white tracking-tight leading-tight mb-3">
            Ganhe {rewardName} grátis!
          </h3>

          <p className="text-xs text-zinc-300 leading-relaxed font-medium">
            {desc}
          </p>
        </div>

        {/* "Como funciona" Card matching Print 3 */}
        <div className="bg-[#111215] border border-white/[0.08] rounded-[26px] p-6 shadow-xl space-y-4">
          <h4 className="text-sm font-black text-white tracking-tight">
            Como funciona
          </h4>

          <ol className="space-y-3.5 text-xs text-zinc-300 font-medium">
            <li className="flex items-start gap-3">
              <span className="font-bold text-zinc-400">1.</span>
              <span>Crie seu cartão grátis em segundos.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-zinc-400">2.</span>
              <span>Apresente seu QR Code a cada compra.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-zinc-400">3.</span>
              <span>Complete {totalStampsRequired} carimbos e resgate seu prêmio!</span>
            </li>
          </ol>
        </div>
      </div>

      {/* Button: "Quero meu cartão" matching Print 3 */}
      <div className="pt-2">
        <button
          onClick={onJoin}
          className="w-full py-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-zinc-950 font-black text-base flex items-center justify-center gap-2.5 shadow-[0_10px_30px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all"
        >
          <Sparkles className="w-5 h-5 text-zinc-950 fill-zinc-950" />
          Quero meu cartão
        </button>
      </div>
    </div>
  );
};
