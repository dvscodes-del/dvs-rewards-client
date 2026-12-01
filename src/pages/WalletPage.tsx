import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  Layers, 
  Camera, 
  Trophy, 
  User as UserIcon,
  Sparkles,
  UtensilsCrossed,
  LogOut
} from 'lucide-react';
import { ClientCardView } from '../components/ClientCardView';
import { ClientLandingView } from '../components/ClientLandingView';
import { ClientRewardView } from '../components/ClientRewardView';
import { WalletListView } from '../components/WalletListView';
import { QrCodeModal } from '../components/QrCodeModal';
import { ScannerModal } from '../components/ScannerModal';
import { fetchPublicProgramData } from '../services/walletService';
import { ClientAccount } from '../services/clientAuthService';
import { LoyaltyCard } from '../types';

const INITIAL_CARDS: LoyaltyCard[] = [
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

interface WalletPageProps {
  client: ClientAccount;
  onLogout: () => void;
}

export const WalletPage: React.FC<WalletPageProps> = ({ client, onLogout }) => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const storageKey = `dvs_client_cards_${client.id}`;
  const clientInitials = client.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || 'CL';

  // Load cards for this specific client account
  const [cards, setCards] = useState<LoyaltyCard[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Could not load cards from storage", e);
    }
    return INITIAL_CARDS.map((c) => ({ ...c, titularName: client.name }));
  });

  const [selectedCardId, setSelectedCardId] = useState<string>(() => {
    return cards[0]?.id || "clube-do-burger";
  });

  const [currentNav, setCurrentNav] = useState<'card' | 'wallet' | 'scan' | 'achievements' | 'profile' | 'landing'>('card');
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // New restaurant info when user scans an unjoined restaurant QR code
  const [incomingProgram, setIncomingProgram] = useState<{
    slug: string;
    establishmentName: string;
    rewardName: string;
    rewardDescription: string;
    totalStampsRequired: number;
    logoUrl?: string | null;
  } | null>(null);

  // Synchronize cards to localStorage for this client
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cards));
    } catch (e) {
      console.warn("Storage sync failed", e);
    }
  }, [cards, storageKey]);

  // Handle incoming restaurant QR code /p/:slug
  useEffect(() => {
    if (!slug) return;

    const normalizedSlug = slug.toLowerCase().trim();
    const existing = cards.find(
      c => c.programSlug.toLowerCase() === normalizedSlug || c.id.toLowerCase() === normalizedSlug
    );

    if (existing) {
      // If user already has this restaurant card in their wallet, open it directly!
      setSelectedCardId(existing.id);
      setCurrentNav('card');
    } else {
      // User is scanning a brand new restaurant QR Code!
      // Fetch restaurant details or derive pleasant default
      const defaultName = normalizedSlug
        .split('-')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      fetchPublicProgramData(normalizedSlug).then((data) => {
        if (data) {
          setIncomingProgram({
            slug: normalizedSlug,
            establishmentName: data.establishmentName,
            rewardName: data.rewardName,
            rewardDescription: data.rewardDescription,
            totalStampsRequired: data.totalStampsRequired,
            logoUrl: data.logoUrl
          });
        } else {
          setIncomingProgram({
            slug: normalizedSlug,
            establishmentName: defaultName || "Novo Restaurante",
            rewardName: "1 cortesia especial",
            rewardDescription: `Complete 10 carimbos e ganhe 1 cortesia especial no ${defaultName}.`,
            totalStampsRequired: 10,
            logoUrl: null
          });
        }
        setCurrentNav('landing');
      });
    }
  }, [slug, cards]);

  const activeCard = cards.find(c => c.id === selectedCardId) || cards[0] || INITIAL_CARDS[0];

  const handleSelectCard = (card: LoyaltyCard) => {
    setSelectedCardId(card.id);
    setCurrentNav('card');
    navigate(`/p/${card.programSlug}`);
  };

  // When user clicks "Quero meu cartão" on the restaurant's onboarding page
  const handleJoinIncomingProgram = () => {
    const prog = incomingProgram || {
      slug: slug || "novo-restaurante",
      establishmentName: "Restaurante Parceiro",
      rewardName: "1 prêmio especial",
      rewardDescription: "Complete 10 carimbos e resgate seu prêmio!",
      totalStampsRequired: 10,
      logoUrl: null
    };

    const newCardId = prog.slug;
    const newCard: LoyaltyCard = {
      id: newCardId,
      programSlug: prog.slug,
      establishmentName: prog.establishmentName,
      titularName: client.name,
      primaryColor: "#f59e0b",
      secondaryColor: "#dc2626",
      iconType: "pizza",
      currentStamps: 1, // Welcome stamp!
      totalStampsRequired: prog.totalStampsRequired || 10,
      rewardName: prog.rewardName,
      rewardDescription: prog.rewardDescription,
      token: `dvs_usr_ana_${prog.slug}_${Date.now()}`,
      shortCode: `DVS-${Math.floor(1000 + Math.random() * 9000)}`,
      status: "active",
      joinedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setCards(prev => {
      if (prev.some(c => c.id === newCardId)) return prev;
      return [newCard, ...prev];
    });

    setSelectedCardId(newCardId);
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
              <p className="text-[10px] text-zinc-400 font-medium">
                {currentNav === 'card' ? activeCard.establishmentName : 'Sua Carteira Digital'}
              </p>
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
          {/* Screen 1: O Cartão Digital Ativo do Restaurante */}
          {currentNav === 'card' && (
            <motion.div
              key={`tab-card-${activeCard.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <ClientCardView
                card={activeCard}
                onShowQr={() => setIsQrOpen(true)}
                customerName={client.name}
              />
            </motion.div>
          )}

          {/* Screen 2: Minha Carteira - Lista de Todos os Cartões do Usuário */}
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
                cards={cards}
                selectedCardId={selectedCardId}
                onSelectCard={handleSelectCard}
                onViewActiveCard={() => setCurrentNav('card')}
                onAddNewRestaurant={() => setCurrentNav('landing')}
              />
            </motion.div>
          )}

          {/* Screen 3: Landing / Adesão de Novo Restaurante Escaneado */}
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
                establishmentName={incomingProgram?.establishmentName || "Clube do Burger"}
                rewardName={incomingProgram?.rewardName || "1 burger artesanal"}
                rewardDescription={incomingProgram?.rewardDescription}
                totalStampsRequired={incomingProgram?.totalStampsRequired || 10}
                logoUrl={incomingProgram?.logoUrl}
                onJoin={handleJoinIncomingProgram}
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
                rewardTitle={activeCard.rewardName}
                stampsCount={activeCard.totalStampsRequired}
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
                    {clientInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-black text-white truncate">{client.name}</h3>
                    <p className="text-xs text-zinc-400 truncate">Conta com nome e senha</p>
                    <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      Cliente VIP • {cards.length} Cartões Ativos
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="p-4 rounded-2xl bg-[#111215] border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium">Total de carimbos acumulados</span>
                    <span className="font-black text-amber-400 text-sm">
                      {cards.reduce((acc, c) => acc + (c.currentStamps || 0), 0)} carimbos
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#111215] border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium">Restaurantes na Carteira</span>
                    <span className="font-black text-emerald-400 text-sm">{cards.length} restaurantes</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-4">
                <button
                  onClick={() => setCurrentNav('wallet')}
                  className="w-full py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                >
                  <Layers className="w-4 h-4 text-amber-400" />
                  Voltar para Minha Carteira
                </button>
                <button
                  onClick={onLogout}
                  className="w-full py-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
                >
                  <LogOut className="w-4 h-4" />
                  Sair da conta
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
        onScanSuccess={(detectedUrl) => {
          setIsScannerOpen(false);
          // If customer scans a restaurant QR code with their camera:
          try {
            const urlObj = new URL(detectedUrl);
            const pathParts = urlObj.pathname.split('/');
            const pIdx = pathParts.indexOf('p');
            if (pIdx !== -1 && pathParts[pIdx + 1]) {
              navigate(`/p/${pathParts[pIdx + 1]}`);
              return;
            }
          } catch {
            if (detectedUrl.includes('/p/')) {
              const part = detectedUrl.split('/p/')[1]?.split('/')[0];
              if (part) {
                navigate(`/p/${part}`);
                return;
              }
            }
          }
          alert(`QR Code lido: ${detectedUrl}`);
        }}
      />
    </div>
  );
};
