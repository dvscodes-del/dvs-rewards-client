import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QrCode, 
  Gift, 
  Camera, 
  Trophy, 
  User as UserIcon, 
  CreditCard, 
  LogOut, 
  Sparkles,
  ChevronRight,
  Plus
} from 'lucide-react';
import { User } from 'firebase/auth';
import { LoyaltyCard, CustomerProfile } from '../types';
import { 
  subscribeToCards, 
  subscribeToProfile, 
  logoutCustomer, 
  joinLoyaltyProgram,
  markRewardAsRedeemed 
} from '../services/walletService';
import { LoyaltyCardView } from '../components/LoyaltyCardView';
import { QrCodeModal } from '../components/QrCodeModal';
import { ScannerModal } from '../components/ScannerModal';
import { RewardCompletedModal } from '../components/RewardCompletedModal';

interface WalletPageProps {
  user: User;
}

export const WalletPage: React.FC<WalletPageProps> = ({ user }) => {
  const [cards, setCards] = useState<LoyaltyCard[]>([]);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'cards' | 'scanner' | 'rewards' | 'profile'>('cards');
  
  // Modals state
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);

  // Subscribe to real-time cards in Firestore
  useEffect(() => {
    const unsubscribeCards = subscribeToCards(user.uid, (loadedCards) => {
      if (loadedCards.length === 0) {
        // Automatically give them a sample/first loyalty card from the restaurant so they immediately have the screen from image 1!
        joinLoyaltyProgram(user.uid, user.displayName || 'Cliente DVS', 'clube-do-burger')
          .then((newCard) => {
            setCards([newCard]);
          });
      } else {
        setCards(loadedCards);
      }
    });

    const unsubscribeProfile = subscribeToProfile(user.uid, (p) => {
      setProfile(p);
    });

    return () => {
      unsubscribeCards();
      unsubscribeProfile();
    };
  }, [user.uid]);

  const activeCard = cards[activeCardIndex] || cards[0] || null;

  // Check if active card was just completed
  useEffect(() => {
    if (activeCard && activeCard.currentStamps >= activeCard.totalStampsRequired && activeCard.status === 'active') {
      setIsCompletedModalOpen(true);
    }
  }, [activeCard?.currentStamps, activeCard?.totalStampsRequired, activeCard?.status]);

  const handleScanSuccess = async (result: string) => {
    // result can be full URL https://.../p/slug or raw slug
    const cleanSlug = result.split('/p/').pop()?.split('?')[0].trim() || result.trim();
    if (cleanSlug) {
      const newCard = await joinLoyaltyProgram(user.uid, user.displayName || 'Cliente DVS', cleanSlug);
      setIsScannerOpen(false);
      setActiveTab('cards');
    }
  };

  const handleRedeemReward = async () => {
    if (activeCard) {
      await markRewardAsRedeemed(user.uid, activeCard.id);
    }
  };

  // Calculations for active card
  const total = activeCard ? activeCard.totalStampsRequired : 10;
  const current = activeCard ? activeCard.currentStamps : 4;
  const progressPercent = Math.round((current / total) * 100);
  const remaining = Math.max(total - current, 0);

  return (
    <div className="min-h-screen bg-[#080a09] text-zinc-100 flex flex-col justify-between max-w-md mx-auto relative pb-28">
      {/* Top App Header */}
      <header className="px-5 pt-6 pb-2 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">
            Seu cartão digital
          </h1>
        </div>

        {/* "AO VIVO" Live pulse badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold tracking-wide">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          AO VIVO
        </div>
      </header>

      {/* Main Tab Content */}
      <main className="flex-1 px-5 pt-3 space-y-4">
        {activeTab === 'cards' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* If user has multiple cards, show selector pills */}
            {cards.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {cards.map((c, i) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveCardIndex(i)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                      activeCardIndex === i
                        ? 'bg-amber-500 text-zinc-950 shadow-md'
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-400'
                    }`}
                  >
                    {c.establishmentName}
                  </button>
                ))}
              </div>
            )}

            {/* The Interactive 3D Loyalty Card (Screenshot 1) */}
            {activeCard && (
              <LoyaltyCardView 
                card={activeCard} 
                onClick={() => setIsQrOpen(true)}
              />
            )}

            {/* Progresso Card (Screenshot 1) */}
            <div className="bg-[#111315]/90 border border-zinc-800/80 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-sm font-bold text-white tracking-tight">
                  Progresso
                </span>
                <span className="text-sm font-black text-zinc-400">
                  {progressPercent}%
                </span>
              </div>

              {/* Progress Bar with Amber/Gold fill */}
              <div className="w-full h-2 rounded-full bg-zinc-800/80 overflow-hidden mb-2.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-amber-500 rounded-full"
                />
              </div>

              {/* Helper text */}
              <p className="text-xs text-zinc-400 font-medium">
                {remaining > 0
                  ? `Faltam ${remaining} carimbos para ganhar ${activeCard?.rewardName || '1 recompensa'}.`
                  : 'Parabéns! Você completou todos os carimbos para o seu prêmio!'}
              </p>
            </div>

            {/* Reward Card (Screenshot 1) */}
            <div className="bg-[#111315]/90 border border-zinc-800/80 rounded-2xl p-4 shadow-xl flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0">
                <Gift className="w-6 h-6 text-amber-500" />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-black text-white truncate">
                  {activeCard?.rewardName || '1 burger artesanal'}
                </h4>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {activeCard?.rewardDescription || `Complete ${total} carimbos e ganhe: ${activeCard?.rewardName}`}
                </p>
              </div>
            </div>

            {/* Big Fixed Button: "Apresentar meu QR Code" (Screenshot 1) */}
            <div className="pt-2">
              <button
                onClick={() => setIsQrOpen(true)}
                className="w-full py-4 rounded-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-base flex items-center justify-center gap-2.5 shadow-xl shadow-amber-500/25 active:scale-[0.98] transition-all"
              >
                <QrCode className="w-5 h-5 text-zinc-950" />
                Apresentar meu QR Code
              </button>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Escanear Restaurante */}
        {activeTab === 'scanner' && (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto">
              <Camera className="w-8 h-8 text-amber-500" />
            </div>
            <h3 className="text-lg font-black text-white">Adicionar Novo Restaurante</h3>
            <p className="text-xs text-zinc-400 max-w-xs mx-auto">
              Escaneie o QR Code no balcão de qualquer restaurante parceiro DVS para começar a pontuar.
            </p>
            <button
              onClick={() => setIsScannerOpen(true)}
              className="py-3.5 px-6 rounded-2xl bg-amber-500 text-zinc-950 font-black text-sm shadow-lg shadow-amber-500/20 active:scale-[0.98]"
            >
              Abrir Câmera do Celular
            </button>
          </div>
        )}

        {/* Tab 3: Conquistas & Recompensas */}
        {activeTab === 'rewards' && (
          <div className="space-y-4">
            <div className="bg-[#111315] border border-zinc-800 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Nível: {profile?.level || 'Explorador'}</h4>
                  <p className="text-xs text-zinc-400">Total de carimbos acumulados: {current}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#111315] border border-zinc-800 rounded-2xl p-4">
              <h4 className="text-sm font-bold text-white mb-2">Prêmios Resgatados</h4>
              <p className="text-xs text-zinc-500">Nenhum resgate anterior ainda. Complete 10 carimbos para desbloquear seu primeiro burger!</p>
            </div>
          </div>
        )}

        {/* Tab 4: Perfil do Cliente */}
        {activeTab === 'profile' && (
          <div className="space-y-4 pt-2">
            <div className="bg-[#111315] border border-zinc-800 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-amber-500 flex items-center justify-center text-zinc-950 font-black text-xl shadow-lg ring-2 ring-amber-400/30">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full rounded-full object-cover" />
                ) : (
                  user.displayName?.charAt(0).toUpperCase() || 'C'
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-black text-white truncate">
                  {user.displayName || 'Cliente DVS'}
                </h3>
                <p className="text-xs text-zinc-400 truncate">
                  {user.email}
                </p>
                <span className="inline-block mt-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Conta Cliente Ativa
                </span>
              </div>
            </div>

            <button
              onClick={logoutCustomer}
              className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-xs flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sair da Conta
            </button>
          </div>
        )}
      </main>

      {/* Bottom Floating Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/95 backdrop-blur-lg border-t border-zinc-800/80 px-6 py-2.5 max-w-md mx-auto flex items-center justify-between">
        <button
          onClick={() => setActiveTab('cards')}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors ${
            activeTab === 'cards' ? 'text-amber-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span>Cartões</span>
        </button>

        <button
          onClick={() => setIsScannerOpen(true)}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors ${
            activeTab === 'scanner' ? 'text-amber-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Camera className="w-5 h-5" />
          <span>Escanear</span>
        </button>

        <button
          onClick={() => setActiveTab('rewards')}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors ${
            activeTab === 'rewards' ? 'text-amber-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span>Conquistas</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-colors ${
            activeTab === 'profile' ? 'text-amber-500' : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <UserIcon className="w-5 h-5" />
          <span>Perfil</span>
        </button>
      </nav>

      {/* QR Code Presentation Modal */}
      <QrCodeModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        card={activeCard}
      />

      {/* QR Code Scanner Camera Modal */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* Reward Completed Celebratory Modal (Screenshot 3) */}
      {activeCard && (
        <RewardCompletedModal
          isOpen={isCompletedModalOpen}
          onClose={() => setIsCompletedModalOpen(false)}
          card={activeCard}
          onRedeem={handleRedeemReward}
        />
      )}
    </div>
  );
};
