import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { User } from 'firebase/auth';
import { joinLoyaltyProgram, fetchPublicProgramData } from '../services/walletService';

interface JoinProgramPageProps {
  slug: string;
  user: User | null;
  onJoin: () => void;
  onRequireAuth: () => void;
}

export const JoinProgramPage: React.FC<JoinProgramPageProps> = ({
  slug,
  user,
  onJoin,
  onRequireAuth
}) => {
  const [loading, setLoading] = useState(false);
  const [programDetails, setProgramDetails] = useState<{
    establishmentName: string;
    rewardName: string;
    rewardDescription: string;
    totalStampsRequired: number;
    logoUrl?: string | null;
  }>({
    establishmentName: "Clube do Burger",
    rewardName: "1 burger artesanal",
    rewardDescription: "Complete 10 carimbos e ganhe: 1 burger artesanal.",
    totalStampsRequired: 10,
  });

  useEffect(() => {
    fetchPublicProgramData(slug).then((data) => {
      if (data) {
        setProgramDetails({
          establishmentName: data.establishmentName,
          rewardName: data.rewardName,
          rewardDescription: data.rewardDescription,
          totalStampsRequired: data.totalStampsRequired,
          logoUrl: data.logoUrl
        });
      }
    });
  }, [slug]);

  const handleCreateCard = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    setLoading(true);
    try {
      await joinLoyaltyProgram(user.uid, user.displayName || 'Cliente DVS', slug);
      onJoin();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const initial = programDetails.establishmentName ? programDetails.establishmentName.charAt(0).toUpperCase() : 'M';

  return (
    <div className="min-h-screen bg-[#080a09] text-zinc-100 flex flex-col justify-between max-w-md mx-auto p-5 pb-8 relative">
      {/* Top Header */}
      <div className="flex items-center justify-between text-xs text-zinc-500 font-mono pt-2">
        <span>9:41</span>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-2.5 border border-zinc-500 rounded-xs" />
        </div>
      </div>

      {/* Program Promo Card (Screenshot 2) */}
      <div className="my-auto space-y-4">
        {/* Red/Crimson gradient hero card */}
        <div 
          className="w-full rounded-3xl p-6 shadow-2xl relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #1f1414 0%, #3a0d0d 60%, #681010 100%)',
            border: '1px solid rgba(239, 68, 68, 0.2)'
          }}
        >
          {/* Establishment Avatar */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center text-zinc-950 font-black text-xl shadow-md overflow-hidden">
              {programDetails.logoUrl ? (
                <img src={programDetails.logoUrl} alt={programDetails.establishmentName} className="w-full h-full object-cover" />
              ) : (
                initial
              )}
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-zinc-400 uppercase">
                MEU ESTABELECIMENTO
              </p>
              <h2 className="text-xl font-black text-white tracking-tight">
                {programDetails.establishmentName}
              </h2>
            </div>
          </div>

          <h3 className="text-2xl font-black text-white tracking-tight leading-tight mb-3">
            Ganhe {programDetails.rewardName} grátis!
          </h3>

          <p className="text-xs text-zinc-300 leading-relaxed font-medium">
            Complete {programDetails.totalStampsRequired} carimbos e ganhe: {programDetails.rewardName}.
          </p>
        </div>

        {/* "Como funciona" Card (Screenshot 2) */}
        <div className="bg-[#111315] border border-zinc-800/80 rounded-3xl p-6 shadow-xl space-y-4">
          <h4 className="text-sm font-black text-white tracking-tight">
            Como funciona
          </h4>

          <ol className="space-y-3.5 text-xs text-zinc-300">
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-zinc-400">1.</span>
              <span>Crie seu cartão grátis em segundos.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-zinc-400">2.</span>
              <span>Apresente seu QR Code a cada compra.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-bold text-zinc-400">3.</span>
              <span>Complete {programDetails.totalStampsRequired} carimbos e resgate seu prêmio!</span>
            </li>
          </ol>
        </div>
      </div>

      {/* Bottom Button (Screenshot 2: "Quero meu cartão") */}
      <div className="pt-4">
        <button
          onClick={handleCreateCard}
          disabled={loading}
          className="w-full py-4 rounded-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-base flex items-center justify-center gap-2 shadow-xl shadow-amber-500/25 active:scale-[0.98] transition-all"
        >
          <Sparkles className="w-5 h-5 text-zinc-950" />
          {loading ? 'Criando seu cartão...' : 'Quero meu cartão'}
        </button>
      </div>
    </div>
  );
};
