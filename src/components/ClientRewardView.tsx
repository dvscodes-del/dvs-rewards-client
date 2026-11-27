import React from 'react';
import { Gift } from 'lucide-react';

interface ClientRewardViewProps {
  onRedeem: () => void;
  rewardTitle?: string;
  stampsCount?: number;
}

export const ClientRewardView: React.FC<ClientRewardViewProps> = ({
  onRedeem,
  rewardTitle = "1 burger artesanal",
  stampsCount = 10
}) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-between py-6 text-center select-none">
      <div className="my-auto flex flex-col items-center max-w-xs">
        {/* Big Golden Outlined Squircle with Gift Icon matching Print 4 */}
        <div className="w-28 h-28 rounded-[28px] border-2 border-[#f59e0b] bg-[#14120f] flex items-center justify-center shadow-[0_0_35px_rgba(245,158,11,0.2)] mb-8">
          <Gift className="w-14 h-14 text-[#f59e0b] stroke-[1.8]" />
        </div>

        {/* "CARTÃO COMPLETO!" Pill Badge matching Print 4 */}
        <div className="px-5 py-1.5 rounded-full bg-[#261806] border border-[#f59e0b]/60 text-[11px] font-black text-[#f59e0b] tracking-[0.14em] uppercase mb-4">
          CARTÃO COMPLETO!
        </div>

        {/* "Parabéns!" Title matching Print 4 */}
        <h2 className="text-3xl font-black text-white tracking-tight mb-2">
          Parabéns!
        </h2>

        {/* Subtitle matching Print 4 */}
        <p className="text-sm text-zinc-400 font-medium mb-3">
          Você completou {stampsCount} carimbos e desbloqueou:
        </p>

        {/* Highlighted Reward Name */}
        <h3 className="text-2xl font-black text-[#f59e0b] tracking-tight">
          {rewardTitle}
        </h3>
      </div>

      {/* Button: "Resgatar recompensa" matching Print 4 */}
      <div className="w-full pt-4">
        <button
          onClick={onRedeem}
          className="w-full py-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-zinc-950 font-black text-base shadow-[0_10px_30px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all"
        >
          Resgatar recompensa
        </button>
      </div>
    </div>
  );
};
