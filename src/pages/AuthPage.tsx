import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithEmail, registerWithEmail, loginAsGuest } from '../services/walletService';
import { Sparkles, ArrowRight, ShieldCheck, Mail, Lock, User, AlertCircle, Smartphone } from 'lucide-react';

interface AuthPageProps {
  onSuccess: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess }) => {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDirectAccess = async () => {
    try {
      setLoading(true);
      setError(null);
      await loginAsGuest();
      onSuccess();
      navigate('/');
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    try {
      setLoading(true);
      setError(null);
      if (isSignUp) {
        await registerWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
      onSuccess();
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro de autenticação. Verifique os dados digitados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#080a09] text-zinc-100 flex flex-col justify-between p-6 max-w-md mx-auto">
      {/* Top Branding */}
      <div className="pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Área do Cliente • DVS Wallet
        </div>

        <h1 className="text-3xl font-black text-white tracking-tight leading-tight">
          Todos os seus cartões fidelidade no celular.
        </h1>
        <p className="text-sm text-zinc-400 mt-2">
          Junte carimbos, acompanhe suas recompensas ao vivo e resgate prêmios nos seus restaurantes favoritos.
        </p>
      </div>

      {/* Access Box (Sem login Google) */}
      <div className="my-8 space-y-4">
        <button
          onClick={handleDirectAccess}
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] font-black text-sm text-zinc-950 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-amber-500/20"
        >
          <Smartphone className="w-5 h-5" />
          Abrir Minha Carteira Agora
        </button>

        <div className="flex items-center gap-3 text-xs text-zinc-500 my-4">
          <div className="h-px flex-1 bg-zinc-800" />
          <span>ou acesse com seu e-mail</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-3">
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1">Seu Nome</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="Ex: Ana Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                required
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="password"
                required
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 font-bold text-sm text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-2"
          >
            {loading ? 'Processando...' : isSignUp ? 'Criar Conta' : 'Entrar com E-mail'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs text-zinc-400 hover:text-white transition-colors"
          >
            {isSignUp ? 'Já tem conta? Entrar' : 'Quer salvar na nuvem? Criar conta com e-mail'}
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 pb-2 border-t border-zinc-800/60 flex items-center justify-center gap-2 text-xs text-zinc-500">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Seus carimbos salvos com segurança</span>
      </div>
    </div>
  );
};
