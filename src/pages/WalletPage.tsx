import React, { useState, useEffect, useMemo } from 'react';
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
  Wifi,
  Battery,
  Layers,
  ChevronRight,
  ChevronLeft,
  Plus,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { User } from 'firebase/auth';
import { LoyaltyCard, CustomerProfile } from '../types';
import { type CardDesign } from '../lib/card-design';
import { 
  subscribeToCards, 
  subscribeToProfile, 
  logoutCustomer, 
  joinLoyaltyProgram,
  markRewardAsRedeemed 
} from '../services/walletService';
import { LoyaltyCard as InteractiveLoyaltyCard } from '../components/LoyaltyCard';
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
  const [viewMode, setViewMode] = useState<'detail' | 'wallet_list'>('detail');
  
  // Modals state
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);

  // Multi-card default collection for rich initial wallet experience
  const initialWalletCards: LoyaltyCard[] = useMemo(() => [
    {
      id: "clube-do-burger",
      programSlug: "clube-do-burger",
      establishmentName: "Clube do Burger",
      titularName: user.displayName || "Cliente DVS",
      primaryColor: "#f59e0b",
      secondaryColor: "#dc2626",
      iconType: "burger",
      currentStamps: 4,
      totalStampsRequired: 10,
      rewardName: "1 burger artesanal",
      rewardDescription: "Complete 10 carimbos e ganhe: 1 burger artesanal.",
      token: `dvs_usr_${user.uid.slice(0, 8)}_clube-do-burger`,
      shortCode: "DVS-8492",
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "mesa-cativa",
      programSlug: "mesa-cativa",
      establishmentName: "Mesa Cativa Parrilla",
      titularName: user.displayName || "Cliente DVS",
      primaryColor: "#ea580c",
      secondaryColor: "#991b1b",
      iconType: "cutlery",
      currentStamps: 7,
      totalStampsRequired: 10,
      rewardName: "1 sobremesa da casa",
      rewardDescription: "Complete 10 carimbos e ganhe 1 sobremesa especial do chef.",
      token: `dvs_usr_${user.uid.slice(0, 8)}_mesa-cativa`,
      shortCode: "DVS-3190",
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "cafe-aroma",
      programSlug: "cafe-aroma",
      establishmentName: "Café & Aroma Gourmet",
      titularName: user.displayName || "Cliente DVS",
      primaryColor: "#d97706",
      secondaryColor: "#451a03",
      iconType: "coffee",
      currentStamps: 9,
      totalStampsRequired: 10,
      rewardName: "1 cappuccino trufado",
      rewardDescription: "Falta apenas 1 carimbo para retirar seu cappuccino especial!",
      token: `dvs_usr_${user.uid.slice(0, 8)}_cafe-aroma`,
      shortCode: "DVS-7721",
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ], [user.displayName, user.uid]);

  // Subscribe to real-time cards in Firestore
  useEffect(() => {
    let unsubscribeCards = () => {};
    let unsubscribeProfile = () => {};

    try {
      unsubscribeCards = subscribeToCards(user.uid, (loadedCards) => {
        if (loadedCards.length > 0) {
          setCards(loadedCards);
        } else {
          // Pre-populate with sample loyalty cards in Firestore
          initialWalletCards.forEach((c) => {
            joinLoyaltyProgram(user.uid, user.displayName || 'Cliente DVS', c.programSlug).catch(() => {});
          });
          setCards(initialWalletCards);
        }
      });

      unsubscribeProfile = subscribeToProfile(user.uid, (p) => {
        setProfile(p);
      });
    } catch (e) {
      console.warn("Using offline fallback cards:", e);
      setCards(initialWalletCards);
    }

    return () => {
      unsubscribeCards();
      unsubscribeProfile();
    };
  }, [user.uid, user.displayName, initialWalletCards]);

  const activeCard: LoyaltyCard = cards[activeCardIndex] || cards[0] || initialWalletCards[0];

  // Check if active card was completed
  useEffect(() => {
    if (activeCard && activeCard.currentStamps >= activeCard.totalStampsRequired && activeCard.status === 'active') {
      setIsCompletedModalOpen(true);
    }
  }, [activeCard?.currentStamps, activeCard?.totalStampsRequired, activeCard?.status]);

  const handleScanSuccess = async (result: string) => {
    const cleanSlug = result.split('/p/').pop()?.split('?')[0].trim() || result.trim();
    if (cleanSlug) {
      const newCard = await joinLoyaltyProgram(user.uid, user.displayName || 'Cliente DVS', cleanSlug);
      setIsScannerOpen(false);
      setActiveTab('cards');
      setViewMode('detail');
    }
  };

  const handleRedeemReward = async () => {
    if (activeCard) {
      await markRewardAsRedeemed(user.uid, activeCard.id);
    }
  };

  // Safe progress calculations
  const total = Math.max(activeCard.totalStampsRequired || 10, 1);
  const current = Math.min(activeCard.currentStamps ?? 4, total);
  const progressPercent = Math.round((current / total) * 100);
  const remaining = Math.max(total - current, 0);
  const rewardTitle = activeCard.rewardName || '1 burger artesanal';
  const rewardDesc = activeCard.rewardDescription || `Complete ${total} carimbos e ganhe: ${rewardTitle}.`;

  const totalStampsInWallet = cards.reduce((acc, c) => acc + (c.currentStamps || 0), 0);

  return (
    <div className="min-h-screen bg-[#000000] text-zinc-100 flex items-center justify-center sm:py-8 sm:px-4 font-sans selection:bg-amber-500/30 selection:text-amber-300">
      {/* Mobile Device Mockup Container for Desktop & Native full screen for Mobile */}
      <div className="w-full max-w-[420px] h-[100dvh] sm:h-[880px] sm:max-h-[92vh] bg-[#090a0c] sm:rounded-[52px] sm:border-[8px] sm:border-[#1a1c20] sm:shadow-[0_25px_80px_rgba(0,0,0,0.95)] flex flex-col justify-between relative overflow-hidden ring-1 ring-white/10">
        
        {/* Top Status Bar (Dynamic Island & Native indicators) */}
        <div className="pt-3 px-7 flex items-center justify-between text-xs text-zinc-400 font-semibold select-none z-30 shrink-0">
          <span>9:41</span>
          
          {/* Dynamic Island pill */}
          <div className="w-24 h-5 bg-black rounded-full border border-white/5 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-700/50 mr-4" />
          </div>

          <div className="flex items-center gap-1.5 text-zinc-300">
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Top App Header with Wallet View Mode Toggle */}
        <header className="px-6 pt-3 pb-2 flex items-center justify-between z-20 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-black text-white tracking-tight">
                {viewMode === 'wallet_list' ? 'Minha Carteira' : 'Seu cartão digital'}
              </h1>
              <span className="text-[10px] font-black bg-white/10 text-zinc-300 px-2 py-0.5 rounded-full">
                {cards.length} {cards.length === 1 ? 'cartão' : 'cartões'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle between 3D Detail View and All Cards Wallet Stack */}
            <button
              onClick={() => setViewMode(viewMode === 'detail' ? 'wallet_list' : 'detail')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>{viewMode === 'detail' ? 'Ver Carteira' : 'Ver Cartão'}</span>
            </button>

            {/* "• AO VIVO" Pulsing badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AO VIVO
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 px-6 pt-1 pb-24 overflow-y-auto space-y-4 no-scrollbar z-10">
          {activeTab === 'cards' && viewMode === 'detail' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Card Switcher Carousel Header (if user has > 1 card) */}
              {cards.length > 1 && (
                <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold px-1">
                  <div className="flex items-center gap-1 text-[11px]">
                    <span className="text-white font-bold">{activeCardIndex + 1}</span>
                    <span>de</span>
                    <span>{cards.length}</span>
                    <span className="text-zinc-500">• {activeCard.establishmentName}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setActiveCardIndex((prev) => (prev > 0 ? prev - 1 : cards.length - 1))}
                      className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-300"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setActiveCardIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0))}
                      className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-300"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* The Real 3D Interactive Loyalty Card matching SmartphonePreview */}
              <div className="w-full pt-0.5 cursor-pointer" onClick={() => setIsQrOpen(true)}>
                <InteractiveLoyaltyCard 
                  design={activeCard.design || {
                    style: "moderno",
                    primary: activeCard.primaryColor || "#f59e0b",
                    secondary: activeCard.secondaryColor || "#dc2626",
                    background: "#18191c",
                    text: "#ffffff",
                    font: "sans",
                    radius: 26,
                    stampIcon: (activeCard.iconType as any) || "beef",
                    borderStyle: "none",
                  }}
                  name={activeCard.establishmentName || "Clube do Burger"}
                  businessName={activeCard.establishmentName || "Clube do Burger"}
                  stamps={current}
                  required={total}
                  rewardName={rewardTitle}
                  customerName={activeCard.titularName || "Cliente"}
                  interactive3d
                />
              </div>

              {/* Progresso Card (Screenshot 1) */}
              <div className="bg-[#121417] border border-white/[0.07] rounded-3xl p-5 shadow-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[15px] font-extrabold text-white tracking-tight">
                    Progresso
                  </span>
                  <span className="text-[15px] font-black text-zinc-400">
                    {progressPercent}%
                  </span>
                </div>

                {/* Smooth Golden Progress Bar */}
                <div className="w-full h-2.5 rounded-full bg-[#1e2024] overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="h-full bg-[#f59e0b] rounded-full shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                  />
                </div>

                {/* Subtitle count */}
                <p className="text-xs text-zinc-400 font-medium leading-relaxed">
                  {remaining > 0
                    ? `Faltam ${remaining} carimbos para ganhar ${rewardTitle}.`
                    : 'Parabéns! Você completou todos os carimbos para o seu prêmio!'}
                </p>
              </div>

              {/* Reward Card (Screenshot 1) */}
              <div className="bg-[#121417] border border-white/[0.07] rounded-3xl p-4 shadow-lg flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[#f59e0b] shrink-0 shadow-inner">
                  <Gift className="w-7 h-7 text-[#f59e0b]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-black text-white truncate tracking-tight">
                    {rewardTitle}
                  </h4>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {rewardDesc}
                  </p>
                </div>
              </div>

              {/* Prominent Action Button: "Apresentar meu QR Code" (Screenshot 1) */}
              <div className="pt-2">
                <button
                  onClick={() => setIsQrOpen(true)}
                  className="w-full py-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-zinc-950 font-black text-base flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all"
                >
                  <QrCode className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
                  Apresentar meu QR Code
                </button>
              </div>
            </motion.div>
          )}

          {/* ALL CARDS WALLET VIEW (Apple Wallet Style Stack) */}
          {activeTab === 'cards' && viewMode === 'wallet_list' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between text-xs text-zinc-400 pb-1">
                <span>Toque em qualquer cartão para usá-lo:</span>
                <span className="font-bold text-amber-400">{cards.length} cadastrados</span>
              </div>

              {/* List of enrolled loyalty cards */}
              {cards.map((c, index) => {
                const cTotal = Math.max(c.totalStampsRequired || 10, 1);
                const cCurrent = Math.min(c.currentStamps ?? 0, cTotal);
                const cPct = Math.round((cCurrent / cTotal) * 100);
                const isSelected = activeCardIndex === index;

                return (
                  <motion.div
                    key={c.id || index}
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => {
                      setActiveCardIndex(index);
                      setViewMode('detail');
                    }}
                    className={`p-4 rounded-3xl border cursor-pointer transition-all relative overflow-hidden shadow-lg ${
                      isSelected
                        ? 'bg-[#181b20] border-amber-500/50 ring-1 ring-amber-500/30'
                        : 'bg-[#111316] border-white/[0.07] hover:border-white/20'
                    }`}
                  >
                    {/* Subtle color highlight accent */}
                    <div 
                      className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20 pointer-events-none"
                      style={{ background: c.primaryColor || '#f59e0b', filter: 'blur(20px)' }}
                    />

                    <div className="flex items-center gap-3.5 relative z-10">
                      {/* Business Avatar */}
                      <div 
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-zinc-950 font-black text-lg shadow-md shrink-0"
                        style={{ background: c.primaryColor || '#f59e0b' }}
                      >
                        {c.establishmentName ? c.establishmentName.charAt(0).toUpperCase() : 'M'}
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-black text-white truncate">
                            {c.establishmentName}
                          </h4>
                          <span className="text-xs font-black text-amber-400">
                            {cCurrent}/{cTotal}
                          </span>
                        </div>

                        <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                          Prêmio: <strong className="text-zinc-200">{c.rewardName}</strong>
                        </p>

                        {/* Mini progress bar */}
                        <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden mt-2">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ 
                              width: `${cPct}%`,
                              background: c.primaryColor || '#f59e0b' 
                            }}
                          />
                        </div>
                      </div>

                      <ChevronRight className="w-5 h-5 text-zinc-500 shrink-0" />
                    </div>
                  </motion.div>
                );
              })}

              {/* Add New Card Button in Wallet */}
              <button
                onClick={() => setIsScannerOpen(true)}
                className="w-full py-4 rounded-3xl bg-[#14161a] hover:bg-[#1a1d22] border border-dashed border-white/20 text-zinc-300 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98]"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                Adicionar Outro Restaurante na Carteira
              </button>
            </motion.div>
          )}

          {/* Tab 2: Escanear Restaurante */}
          {activeTab === 'scanner' && (
            <motion.div 
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-10 text-center space-y-4"
            >
              <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-[#f59e0b] mx-auto shadow-xl">
                <Camera className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-black text-white">Escanear no Balcão</h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                Aponte a câmera para o QR Code do restaurante parceiro para participar do programa de fidelidade.
              </p>
              <button
                onClick={() => setIsScannerOpen(true)}
                className="py-4 px-8 rounded-full bg-[#f59e0b] text-zinc-950 font-black text-sm shadow-[0_8px_25px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all"
              >
                Abrir Câmera do Celular
              </button>
            </motion.div>
          )}

          {/* Tab 3: Conquistas & Níveis */}
          {activeTab === 'rewards' && (
            <motion.div 
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-2"
            >
              <div className="bg-[#121417] border border-white/[0.07] rounded-3xl p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-[#f59e0b] flex items-center justify-center font-black">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-white">Nível: {profile?.level || 'Explorador VIP'}</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">Total de carimbos acumulados na carteira: <span className="text-[#f59e0b] font-bold">{totalStampsInWallet}</span></p>
                  </div>
                </div>
              </div>

              <div className="bg-[#121417] border border-white/[0.07] rounded-3xl p-5">
                <h4 className="text-sm font-black text-white mb-2">Recompensas na Carteira</h4>
                <div className="space-y-2 text-xs text-zinc-300">
                  {cards.map((c, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-white/5">
                      <span>{c.establishmentName}</span>
                      <span className="font-bold text-amber-400">{c.currentStamps}/{c.totalStampsRequired} carimbos</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab 4: Perfil do Cliente */}
          {activeTab === 'profile' && (
            <motion.div 
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-2"
            >
              <div className="bg-[#121417] border border-white/[0.07] rounded-3xl p-5 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#f59e0b] flex items-center justify-center text-zinc-950 font-black text-2xl shadow-xl ring-4 ring-amber-500/20 overflow-hidden shrink-0">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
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
                  <span className="inline-block mt-1 text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                    {cards.length} cartões ativos
                  </span>
                </div>
              </div>

              <button
                onClick={logoutCustomer}
                className="w-full py-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-xs flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair da Minha Carteira
              </button>
            </motion.div>
          )}
        </main>

        {/* Bottom Floating Navigation Bar */}
        <nav className="absolute bottom-0 left-0 right-0 z-40 bg-[#0c0e11]/95 backdrop-blur-xl border-t border-white/[0.07] px-6 py-3 flex items-center justify-between">
          <button
            onClick={() => {
              setActiveTab('cards');
              setViewMode('detail');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
              activeTab === 'cards' && viewMode === 'detail' ? 'text-[#f59e0b] scale-105' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span>Cartão</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('cards');
              setViewMode('wallet_list');
            }}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
              activeTab === 'cards' && viewMode === 'wallet_list' ? 'text-[#f59e0b] scale-105' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span>Carteira</span>
          </button>

          <button
            onClick={() => setIsScannerOpen(true)}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
              activeTab === 'scanner' ? 'text-[#f59e0b] scale-105' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Camera className="w-5 h-5" />
            <span>Escanear</span>
          </button>

          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
              activeTab === 'rewards' ? 'text-[#f59e0b] scale-105' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span>Conquistas</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
              activeTab === 'profile' ? 'text-[#f59e0b] scale-105' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span>Perfil</span>
          </button>
        </nav>

        {/* Home Indicator bar at the very bottom */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/20 rounded-full pointer-events-none z-50" />
      </div>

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
