import React, { useState, useEffect, useCallback } from 'react';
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
  LogOut,
  QrCode,
  RefreshCw,
  AlertCircle,
  Loader2,
  Search
} from 'lucide-react';
import { ClientCardView } from '../components/ClientCardView';
import { ClientLandingView } from '../components/ClientLandingView';
import { ClientRewardView } from '../components/ClientRewardView';
import { WalletListView } from '../components/WalletListView';
import { QrCodeModal } from '../components/QrCodeModal';
import { ScannerModal } from '../components/ScannerModal';
import { ClientAccount, syncClientCardsToAccount } from '../services/clientAuthService';
import {
  enrollCustomerReal,
  fetchRealCardByToken,
  fetchRealPublicProgram,
  RealCardData,
  RealPublicProgram,
  requestRealRedemption,
} from '../services/supabaseClientApi';
import { LoyaltyCard } from '../types';

interface WalletPageProps {
  client: ClientAccount;
  onLogout: () => void;
}

function realCardToLoyaltyCard(real: RealCardData, titularName: string): LoyaltyCard {
  return {
    id: real.program.slug,
    programSlug: real.program.slug,
    establishmentName: real.business_name || real.program.name,
    titularName: titularName,
    primaryColor: real.program.design?.primary || '#f59e0b',
    secondaryColor: real.program.design?.background || '#dc2626',
    iconType: (real.program.design?.icon as LoyaltyCard['iconType']) || 'pizza',
    logoUrl: real.program.design?.logoUrl || real.logo_url || undefined,
    currentStamps: real.stamps ?? 0,
    totalStampsRequired: real.program.stamps_required || 10,
    rewardName: real.program.reward_name,
    rewardDescription: real.program.reward_description,
    token: real.token,
    shortCode: real.pending_code || real.token.slice(0, 8).toUpperCase(),
    status: real.stamps >= real.program.stamps_required ? 'completed' : 'active',
    joinedAt: real.created_at || new Date().toISOString(),
    updatedAt: real.last_stamp_at || new Date().toISOString(),
  };
}

export const WalletPage: React.FC<WalletPageProps> = ({ client, onLogout }) => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const storageKey = `dvs_real_cards_${client.id}`;
  const clientInitials = client.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || 'CL';

  // Carteira real: carrega os cartões salvos na conta na nuvem ou no dispositivo
  const [cards, setCards] = useState<LoyaltyCard[]>(() => {
    if (Array.isArray(client.cards) && client.cards.length > 0) {
      return client.cards;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [selectedCardId, setSelectedCardId] = useState<string>(() => cards[0]?.id || '');
  const [currentNav, setCurrentNav] = useState<'card' | 'wallet' | 'achievements' | 'profile' | 'landing'>(() =>
    slug ? 'landing' : cards.length > 0 ? 'card' : 'wallet'
  );

  const [isQrOpen, setIsQrOpen] = useState(false);
  const [activeRedeemCode, setActiveRedeemCode] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const [incomingProgram, setIncomingProgram] = useState<RealPublicProgram | null>(null);
  const [loadingProgram, setLoadingProgram] = useState(false);
  const [programError, setProgramError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [manualSlugInput, setManualSlugInput] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Salva lista real de cartões da conta no localStorage e na nuvem (Firestore)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cards));
    } catch {
      // ignore
    }
    void syncClientCardsToAccount(client, cards);
  }, [cards, storageKey, client]);

  // Sincroniza dados reais (carimbos, recompensas) direto do Supabase
  const syncCardFromServer = useCallback(async (cardToSync: LoyaltyCard) => {
    if (!cardToSync.token) return;
    setSyncing(true);
    try {
      const fresh = await fetchRealCardByToken(cardToSync.token);
      if (fresh) {
        const updated = realCardToLoyaltyCard(fresh, client.name);
        setCards((prev) => prev.map((c) => (c.token === updated.token ? updated : c)));
      }
    } finally {
      setSyncing(false);
    }
  }, [client.name]);

  const activeCard = cards.find((c) => c.id === selectedCardId) || cards[0] || null;

  // Polling leve ao vivo (a cada 4s) quando o cliente está visualizando o cartão ou o QR Code
  useEffect(() => {
    if (!activeCard) return;
    void syncCardFromServer(activeCard);

    if (currentNav !== 'card' && !isQrOpen) return;
    const timer = window.setInterval(() => {
      void syncCardFromServer(activeCard);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [activeCard?.token, currentNav, isQrOpen, syncCardFromServer]);

  // Quando acessa /p/:slug (via QR Code de um restaurante real)
  useEffect(() => {
    if (!slug) return;
    const normalizedSlug = slug.toLowerCase().trim();

    const existing = cards.find(
      (c) => c.programSlug.toLowerCase() === normalizedSlug || c.id.toLowerCase() === normalizedSlug
    );
    if (existing) {
      setSelectedCardId(existing.id);
      setCurrentNav('card');
      void syncCardFromServer(existing);
      return;
    }

    let active = true;
    setLoadingProgram(true);
    setProgramError(null);
    setIncomingProgram(null);
    setCurrentNav('landing');

    void fetchRealPublicProgram(normalizedSlug).then((prog) => {
      if (!active) return;
      setLoadingProgram(false);
      if (prog) {
        setIncomingProgram(prog);
      } else {
        setProgramError(`Nenhum programa ativo encontrado para "${normalizedSlug}". Verifique o QR Code do restaurante.`);
      }
    });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleSelectCard = (card: LoyaltyCard) => {
    setSelectedCardId(card.id);
    setCurrentNav('card');
    navigate(`/p/${card.programSlug}`);
  };

  // Inscrição REAL no banco Supabase ao clicar em "Quero meu cartão"
  const handleJoinIncomingProgram = async () => {
    if (!incomingProgram) return;
    setJoining(true);
    setProgramError(null);
    try {
      const token = await enrollCustomerReal(incomingProgram.slug, client.name, client.phone);
      const fresh = await fetchRealCardByToken(token);

      const newCard: LoyaltyCard = fresh
        ? realCardToLoyaltyCard(fresh, client.name)
        : {
            id: incomingProgram.slug,
            programSlug: incomingProgram.slug,
            establishmentName: incomingProgram.business_name || incomingProgram.name,
            titularName: client.name,
            primaryColor: incomingProgram.design?.primary || '#f59e0b',
            secondaryColor: incomingProgram.design?.background || '#dc2626',
            iconType: (incomingProgram.design?.icon as LoyaltyCard['iconType']) || 'pizza',
            logoUrl: incomingProgram.design?.logoUrl || incomingProgram.logo_url || undefined,
            currentStamps: 0,
            totalStampsRequired: incomingProgram.stamps_required || 10,
            rewardName: incomingProgram.reward_name,
            rewardDescription: incomingProgram.reward_description,
            token,
            shortCode: token.slice(0, 8).toUpperCase(),
            status: 'active',
            joinedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

      setCards((prev) => [newCard, ...prev.filter((c) => c.id !== newCard.id)]);
      setSelectedCardId(newCard.id);
      setIncomingProgram(null);
      setCurrentNav('card');
    } catch (err: any) {
      setProgramError(err?.message || 'Não foi possível criar seu cartão neste restaurante.');
    } finally {
      setJoining(false);
    }
  };

  // Resgate REAL de prêmio quando o cartão atinge 100% dos carimbos
  const handleRequestRedemption = async (card: LoyaltyCard) => {
    try {
      setActionMessage(null);
      const code = await requestRealRedemption(card.token);
      setActiveRedeemCode(code);
      setSelectedCardId(card.id);
      setIsQrOpen(true);
    } catch (err: any) {
      setActionMessage(err?.message || 'Não foi possível solicitar o resgate agora.');
    }
  };

  // Adicionar restaurante digitando o slug/link manualmente
  const handleManualProgramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = manualSlugInput.trim();
    if (!raw) return;
    let extractedSlug = raw;
    if (raw.includes('/p/')) {
      extractedSlug = raw.split('/p/')[1]?.split(/[/?#]/)[0] || raw;
    }
    setManualSlugInput('');
    navigate(`/p/${extractedSlug.toLowerCase()}`);
  };

  const completedCards = cards.filter((c) => c.currentStamps >= c.totalStampsRequired);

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
                {currentNav === 'card' && activeCard ? activeCard.establishmentName : `Olá, ${client.name.split(' ')[0]}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeCard && currentNav === 'card' && (
              <button
                type="button"
                onClick={() => void syncCardFromServer(activeCard)}
                className="p-1.5 rounded-full bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white"
                title="Atualizar carimbos"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin text-amber-400' : ''}`} />
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#052e16] border border-emerald-500/30 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Ao vivo
            </span>
          </div>
        </div>
      </header>

      {/* Main Fullscreen Content Container */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 sm:px-6 pt-4 pb-28 flex flex-col">
        {actionMessage && (
          <div className="mb-3 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* Screen 1: Cartão Digital Ativo */}
          {currentNav === 'card' && (
            <motion.div
              key={`tab-card-${activeCard?.id || 'empty'}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              {activeCard ? (
                <ClientCardView
                  card={activeCard}
                  onShowQr={() => {
                    setActiveRedeemCode(null);
                    setIsQrOpen(true);
                  }}
                  customerName={client.name}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-5">
                  <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                    <QrCode className="w-10 h-10" />
                  </div>
                  <div className="space-y-1.5 max-w-xs">
                    <h2 className="text-xl font-black text-white">Nenhum cartão ainda</h2>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Escaneie o QR Code de um restaurante parceiro para criar seu primeiro cartão fidelidade real.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsScannerOpen(true)}
                    className="px-6 py-3.5 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-zinc-950 font-black text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25"
                  >
                    <Camera className="w-4 h-4" />
                    Escanear QR Code do Restaurante
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Screen 2: Minha Carteira (Apenas cartões reais cadastrados) */}
          {currentNav === 'wallet' && (
            <motion.div
              key="tab-wallet"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col space-y-4"
            >
              {cards.length > 0 ? (
                <WalletListView
                  cards={cards}
                  selectedCardId={selectedCardId}
                  onSelectCard={handleSelectCard}
                  onViewActiveCard={() => setCurrentNav('card')}
                  onAddNewRestaurant={() => setIsScannerOpen(true)}
                />
              ) : (
                <div className="flex-1 flex flex-col justify-center space-y-5 py-6">
                  <div className="text-center space-y-2">
                    <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <Layers className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-black text-white">Sua carteira está vazia</h2>
                    <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                      Escaneie o QR Code no balcão do restaurante ou digite o código do programa abaixo.
                    </p>
                  </div>

                  <button
                    onClick={() => setIsScannerOpen(true)}
                    className="w-full py-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-zinc-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25"
                  >
                    <Camera className="w-5 h-5" />
                    Escanear QR Code
                  </button>

                  <form onSubmit={handleManualProgramSubmit} className="space-y-2 pt-2">
                    <label className="block text-[11px] font-semibold text-zinc-400">
                      Ou digite o código / link do restaurante:
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={manualSlugInput}
                          onChange={(e) => setManualSlugInput(e.target.value)}
                          placeholder="Ex: clube-do-burger"
                          className="w-full pl-9 pr-3 py-3 rounded-2xl bg-[#111215] border border-zinc-800 focus:border-amber-500 focus:outline-none text-xs text-white placeholder-zinc-600"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                      >
                        Abrir
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </motion.div>
          )}

          {/* Screen 3: Adesão a um Restaurante Real Escaneado (/p/:slug) */}
          {currentNav === 'landing' && (
            <motion.div
              key="tab-landing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              {loadingProgram ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-400">
                  <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
                  <p className="text-xs font-semibold">Buscando programa do restaurante...</p>
                </div>
              ) : programError || !incomingProgram ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-10">
                  <div className="w-16 h-16 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-xs">
                    <h2 className="text-lg font-black text-white">Restaurante não encontrado</h2>
                    <p className="text-xs text-zinc-400">{programError || 'Escaneie um QR Code válido.'}</p>
                  </div>
                  <button
                    onClick={() => {
                      setProgramError(null);
                      setCurrentNav('wallet');
                      navigate('/');
                    }}
                    className="px-5 py-3 rounded-full bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                  >
                    Voltar para Minha Carteira
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col">
                  <ClientLandingView
                    establishmentName={incomingProgram.name}
                    categoryName={incomingProgram.business_name}
                    rewardName={incomingProgram.reward_name}
                    rewardDescription={incomingProgram.reward_description}
                    totalStampsRequired={incomingProgram.stamps_required}
                    logoUrl={incomingProgram.design?.logoUrl || incomingProgram.logo_url}
                    onJoin={() => {
                      if (!joining) void handleJoinIncomingProgram();
                    }}
                  />
                  {joining && (
                    <p className="text-center text-xs text-amber-400 font-semibold mt-2">
                      Gerando seu cartão oficial...
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Screen 4: Conquistas (Apenas prêmios REALMENTE desbloqueados) */}
          {currentNav === 'achievements' && (
            <motion.div
              key="tab-achievements"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              {completedCards.length > 0 ? (
                <ClientRewardView
                  onRedeem={() => void handleRequestRedemption(completedCards[0]!)}
                  rewardTitle={completedCards[0]!.rewardName}
                  stampsCount={completedCards[0]!.totalStampsRequired}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-500">
                    <Trophy className="w-10 h-10" />
                  </div>
                  <div className="space-y-1.5 max-w-xs">
                    <h2 className="text-xl font-black text-white">Nenhum prêmio desbloqueado ainda</h2>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {activeCard
                        ? `Faltam ${Math.max(activeCard.totalStampsRequired - activeCard.currentStamps, 0)} carimbos no ${activeCard.establishmentName} para ganhar ${activeCard.rewardName}.`
                        : 'Adicione o cartão de um restaurante e junte carimbos para desbloquear suas recompensas.'}
                    </p>
                  </div>
                  <button
                    onClick={() => setCurrentNav(activeCard ? 'card' : 'wallet')}
                    className="px-6 py-3 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs"
                  >
                    {activeCard ? 'Ver meu cartão' : 'Ir para Minha Carteira'}
                  </button>
                </div>
              )}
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
                      {cards.length} {cards.length === 1 ? 'Cartão Ativo' : 'Cartões Ativos'}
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
                    <span className="text-zinc-400 font-medium">Prêmios disponíveis</span>
                    <span className="font-black text-emerald-400 text-sm">{completedCards.length}</span>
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

      {/* Fixed Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0a0b0d]/95 backdrop-blur-xl border-t border-white/[0.08] shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
        <div className="max-w-lg mx-auto flex items-center justify-around py-2.5 px-3">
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

          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex flex-col items-center gap-1 py-1 px-3 rounded-2xl text-zinc-500 hover:text-zinc-300 font-medium transition-all"
          >
            <Camera className="w-5 h-5" />
            <span className="text-[10px]">Escanear</span>
          </button>

          <button
            onClick={() => setCurrentNav('achievements')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all relative ${
              currentNav === 'achievements'
                ? 'text-[#f59e0b] font-black'
                : 'text-zinc-500 hover:text-zinc-300 font-medium'
            }`}
          >
            <Trophy className={`w-5 h-5 ${currentNav === 'achievements' ? 'stroke-[2.5]' : ''}`} />
            {completedCards.length > 0 && (
              <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-emerald-400" />
            )}
            <span className="text-[10px]">Conquistas</span>
          </button>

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

      {/* Real QR Code Presentation Modal (dvs:card:<token> ou dvs:redeem:<code>) */}
      <QrCodeModal
        isOpen={isQrOpen}
        onClose={() => {
          setIsQrOpen(false);
          setActiveRedeemCode(null);
        }}
        card={activeCard}
        redeemCode={activeRedeemCode}
      />

      {/* Real Camera Scanner Modal */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={(detectedUrl) => {
          setIsScannerOpen(false);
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
          // Se o QR Code for apenas o slug direto
          if (/^[a-z0-9-]+$/i.test(detectedUrl.trim())) {
            navigate(`/p/${detectedUrl.trim().toLowerCase()}`);
          } else {
            setActionMessage('QR Code não reconhecido como programa de restaurante.');
          }
        }}
      />
    </div>
  );
};
