import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Lock,
  User,
  Phone,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import {
  ClientAccount,
  loginClient,
  registerClient,
  resetClientPassword,
} from '../services/clientAuthService';

interface AuthPageProps {
  onSuccess: (client: ClientAccount) => void;
  pendingRestaurantSlug?: string;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, pendingRestaurantSlug }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const client = await registerClient(name, phone, password);
        onSuccess(client);
      } else if (mode === 'forgot') {
        const client = await resetClientPassword(name, phone, password);
        setSuccessMsg('Senha redefinida com sucesso! Entrando na sua carteira...');
        setTimeout(() => onSuccess(client), 800);
      } else {
        const client = await loginClient(name, password);
        onSuccess(client);
      }
    } catch (err: any) {
      setError(err?.message || 'Não foi possível continuar. Verifique os dados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070809] text-zinc-100 flex flex-col justify-between p-6 max-w-md mx-auto">
      {/* Top Branding */}
      <div className="pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Área do Cliente • DVS Wallet
        </div>

        <h1 className="text-3xl font-black text-white tracking-tight leading-tight">
          {mode === 'signup'
            ? 'Crie sua conta em segundos.'
            : mode === 'forgot'
              ? 'Recuperar sua senha.'
              : 'Todos os seus cartões fidelidade no celular.'}
        </h1>
        <p className="text-sm text-zinc-400 mt-2">
          {mode === 'forgot'
            ? 'Confirme seu nome e o WhatsApp cadastrado para definir uma nova senha.'
            : pendingRestaurantSlug
              ? 'Entre ou crie sua conta para salvar o cartão deste restaurante na sua carteira.'
              : 'Sem Google e sem burocracia: entre com seu nome e sua senha.'}
        </p>
      </div>

      {/* Auth Form */}
      <div className="my-8 space-y-5">
        {mode !== 'forgot' ? (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#111215] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-black transition-all ${
                mode === 'signin'
                  ? 'bg-[#f59e0b] text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`py-2.5 rounded-xl text-xs font-black transition-all ${
                mode === 'signup'
                  ? 'bg-[#f59e0b] text-zinc-950 shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Criar conta
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setSuccessMsg(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Entrar
          </button>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-semibold">{successMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
              Seu nome
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                required
                placeholder="Ex: Ana Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="username"
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-[#111215] border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
              />
            </div>
          </div>

          {(mode === 'signup' || mode === 'forgot') && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                WhatsApp / Telefone (com DDD)
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  placeholder="(11) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-[#111215] border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
                />
              </div>
              {mode === 'signup' && (
                <p className="text-[11px] text-zinc-500 mt-1">
                  Usado para salvar seus carimbos e recuperar sua senha se precisar.
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
              {mode === 'forgot' ? 'Nova senha' : 'Sua senha'}
            </label>
            <div className="relative">
              {mode === 'forgot' ? (
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              ) : (
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              )}
              <input
                type="password"
                required
                placeholder={
                  mode === 'signin'
                    ? 'Digite sua senha'
                    : 'Crie uma senha (mín. 4 dígitos)'
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-[#111215] border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
              />
            </div>
          </div>

          {mode === 'signin' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError(null);
                  setSuccessMsg(null);
                  setPassword('');
                }}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
              >
                Esqueci minha senha
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] disabled:opacity-60 font-black text-sm text-zinc-950 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-[0_10px_30px_rgba(245,158,11,0.3)] mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'signup' ? (
              <>
                Criar conta e entrar
                <ArrowRight className="w-4 h-4" />
              </>
            ) : mode === 'forgot' ? (
              <>
                Redefinir senha e entrar
                <KeyRound className="w-4 h-4" />
              </>
            ) : (
              <>
                Entrar na minha carteira
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Footer Info */}
      <div className="pt-4 pb-2 border-t border-zinc-800/60 flex items-center justify-center gap-2 text-xs text-zinc-500">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Sua conta e seus carimbos salvos com segurança na nuvem</span>
      </div>
    </div>
  );
};
