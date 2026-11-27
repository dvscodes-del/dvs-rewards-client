import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  Layers, 
  Camera, 
  Trophy, 
  User as UserIcon,
  Sparkles,
  CheckCircle2,
  Share2,
  HelpCircle,
  LogOut,
  UtensilsCrossed
} from 'lucide-react';
import { ClientCardView } from '../components/ClientCardView';
import { ClientLandingView } from '../components/ClientLandingView';
import { ClientRewardView } from '../components/ClientRewardView';
import { WalletListView } from '../components/WalletListView';
import { QrCodeModal } from '../components/QrCodeModal';
import { ScannerModal } from '../components/ScannerModal';
import { LoyaltyCard } from '../types';

export const WalletPage: React.FC = () => {
  // Navigation tabs:
  // 'card' (Cartão) | 'wallet' (Carteira) | 'scan' (Escanear) | 'achievements' (Conquistas) | 'profile' (Perfil) | 'landing' (Novo Restaurante)
  const [currentNav, setCurrentNav] = useState<'card' | 'wallet' | 'scan' | 'achievements' | 'profile' | 'landing'>('card');
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // 3 registered restaurants matching the user's fidelity wallet
  const registeredCards: LoyaltyCard[] = [
    {
      id: "clube-do-burger",
      programSlug: "clube-do-burger",
      establishmentName: "Clube do Burger",
      titularName: "Ana Silva",
      primaryColor: "#f59e0b",
      secondaryColor: "#dc2626",
      iconType: "pizza",
      currentStamps: 4,
      totalStampsRequired: 10,
      rewardName: "1 burger artesanal",
      rewardDescription: "Complete 10 carimbos e ganhe: 1 burger artesanal.",
      token: "dvs_usr_ana_silva_clube_burger",
      shortCode: "DVS-8492",
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "mesa-cativa-parrilla",
      programSlug: "mesa-cativa-parrilla",
      establishmentName: "Mesa Cativa Parrilla",
      titularName: "Ana Silva",
      primaryColor: "#f59e0b",
      secondaryColor: "#b91c1c",
      iconType: "cutlery",
      currentStamps: 7,
      totalStampsRequired: 10,
      rewardName: "1 sobremesa da casa",
      rewardDescription: "Complete 10 carimbos e ganhe: 1 sobremesa da casa.",
      token: "dvs_usr_ana_silva_mesa_cativa",
      shortCode: "DVS-3921",
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "cafe-aroma-gourmet",
      programSlug: "cafe-aroma-gourmet",
      establishmentName: "Café & Aroma Gourmet",
      titularName: "Ana Silva",
      primaryColor: "#f59e0b",
      secondaryColor: "#78350f",
      iconType: "coffee",
      currentStamps: 9,
      totalStampsRequired: 10,
      rewardName: "1 cappuccino trufado",
      rewardDescription: "Complete 10 carimbos e ganhe: 1 cappuccino trufado.",
      token: "dvs_usr_ana_silva_cafe_aroma",
      shortCode: "DVS-7712",
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const [selectedCardId, setSelectedCardId] = useState<string>("clube-do-burger");

  const activeCard = registeredCards.find(c => c.id === selectedCardId) || registeredCards[0];

  const handleSelectCard = (card: LoyaltyCard) => {
    setSelectedCardId(card.id);
    setCurrentNav('card');
  };

  return (
    <div className="min-h-screen w-full bg-[#070809] text-zinc-100 flex flex-col justify-between relative selection:bg-amber-500/30 selection:text-amber-300">
      
      {/* Top Header Bar */}
      <header className="w-full border-b border-white/[0.06] bg-[#0a0b0d]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 font-black text-sm">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-black text-white leading-tight">DVS Rewards</h1>
              <p className="text-[10px] text-zinc-400 font-medium">Sua Carteira Digital</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#052e16] border border-emerald-500/30 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Ao vivo
            </span>
          </div>
        </div>
      </header>

      {/* Main Fullscreen Content Container */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 sm:px-6 pt-4 pb-28 flex flex-col">
        <AnimatePresence mode="wait">
          {/* Screen 1: O Cartão Digital Ativo */}
          {currentNav === 'card' && (
            <motion.div
              key="tab-card"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <ClientCardView
                card={activeCard}
                onShowQr={() => setIsQrOpen(true)}
                customerName="Ana Silva"
              />
            </motion.div>
          )}

          {/* Screen 2: Minha Carteira - Lista de Cartões Cadastrados */}
          {currentNav === 'wallet' && (
            <motion.div
              key="tab-wallet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <WalletListView
                cards={registeredCards}
                selectedCardId={selectedCardId}
                onSelectCard={handleSelectCard}
                onViewActiveCard={() => setCurrentNav('card')}
                onAddNewRestaurant={() => setCurrentNav('landing')}
              />
            </motion.div>
          )}

          {/* Screen 3: Landing / Adesão de Novo Restaurante */}
          {currentNav === 'landing' && (
            <motion.div
              key="tab-landing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <ClientLandingView
                onJoin={() => {
                  setSelectedCardId("clube-do-burger");
                  setCurrentNav('card');
                }}
              />
            </motion.div>
          )}

          {/* Screen 4: Conquistas / Prêmios Desbloqueados */}
          {currentNav === 'achievements' && (
            <motion.div
              key="tab-achievements"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <ClientRewardView
                onRedeem={() => setCurrentNav('card')}
                rewardTitle="1 burger artesanal"
                stampsCount={10}
              />
            </motion.div>
          )}

          {/* Screen 5: Perfil do Cliente */}
          {currentNav === 'profile' && (
            <motion.div
              key="tab-profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col justify-between py-2 space-y-4"
            >
              <div>
                <h2 className="text-xl font-black text-white tracking-tight">Meu Perfil</h2>
                <p className="text-xs text-zinc-400">Conta DVS Rewards Cliente</p>

                <div className="mt-5 p-5 rounded-3xl bg-[#111215] border border-white/10 flex items-center gap-4 shadow-lg">
                  <div className="w-16 h-16 rounded-full bg-[#f59e0b] text-zinc-950 font-black text-2xl flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                    AS
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-black text-white truncate">Ana Silva</h3>
                    <p className="text-xs text-zinc-400 truncate">ana.silva@gmail.com</p>
                    <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      Cliente VIP • 3 Cartões Ativos
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="p-4 rounded-2xl bg-[#111215] border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium">Total de carimbos acumulados</span>
                    <span className="font-black text-amber-400 text-sm">20 carimbos</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#111215] border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium">Prêmios resgatados</span>
                    <span className="font-black text-emerald-400 text-sm">2 prêmios</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <button
                  onClick={() => setCurrentNav('wallet')}
                  className="w-full py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                >
                  <Layers className="w-4 h-4 text-amber-400" />
                  Voltar para Minha Carteira
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Fixed Bottom Navigation Bar in Full Width */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0a0b0d]/95 backdrop-blur-xl border-t border-white/[0.08] shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
        <div className="max-w-lg mx-auto flex items-center justify-around py-2.5 px-3">
          {/* 1. Cartão */}
          <button
            onClick={() => setCurrentNav('card')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
              currentNav === 'card'
                ? 'text-[#f59e0b] font-black'
                : 'text-zinc-500 hover:text-zinc-300 font-medium'
            }`}
          >
            <CreditCard className={`w-5 h-5 ${currentNav === 'card' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px]">Cartão</span>
          </button>

          {/* 2. Carteira */}
          <button
            onClick={() => setCurrentNav('wallet')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
              currentNav === 'wallet'
                ? 'text-[#f59e0b] font-black'
                : 'text-zinc-500 hover:text-zinc-300 font-medium'
            }`}
          >
            <Layers className={`w-5 h-5 ${currentNav === 'wallet' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px]">Carteira</span>
          </button>

          {/* 3. Escanear */}
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl text-zinc-500 hover:text-zinc-300 font-medium transition-all"
          >
            <Camera className="w-5 h-5" />
            <span className="text-[10px]">Escanear</span>
          </button>

          {/* 4. Conquistas */}
          <button
            onClick={() => setCurrentNav('achievements')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
              currentNav === 'achievements'
                ? 'text-[#f59e0b] font-black'
                : 'text-zinc-500 hover:text-zinc-300 font-medium'
            }`}
          >
            <Trophy className={`w-5 h-5 ${currentNav === 'achievements' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px]">Conquistas</span>
          </button>

          {/* 5. Perfil */}
          <button
            onClick={() => setCurrentNav('profile')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all ${
              currentNav === 'profile'
                ? 'text-[#f59e0b] font-black'
                : 'text-zinc-500 hover:text-zinc-300 font-medium'
            }`}
          >
            <UserIcon className={`w-5 h-5 ${currentNav === 'profile' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px]">Perfil</span>
          </button>
        </div>
      </nav>

      {/* QR Code Presentation Modal for counter attendant */}
      <QrCodeModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        card={activeCard}
      />

      {/* Scanner Modal for client camera scanning */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={() => {
          setIsScannerOpen(false);
          alert('QR Code lido com sucesso!');
        }}
      />
    </div>
  );
};
