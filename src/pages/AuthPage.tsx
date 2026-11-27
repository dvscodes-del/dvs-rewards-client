import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { loginWithGoogle, loginWithEmail, registerWithEmail, loginAsGuest } from '../services/walletService';
import { Sparkles, ArrowRight, ShieldCheck, Mail, Lock, User, AlertCircle, UserCheck, Smartphone } from 'lucide-react';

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

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      await loginWithGoogle();
      onSuccess();
      navigate('/');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/unauthorized-domain') {
        setError('Firebase: Error (auth/unauthorized-domain). O domínio atual não está na lista de domínios autorizados do Firebase Console. Você pode clicar no botão verde abaixo para entrar direto na sua Carteira!');
      } else {
        setError(err.message || 'Falha ao autenticar com o Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      await loginAsGuest();
      onSuccess();
      navigate('/');
    } catch (err: any) {
      console.error(err);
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
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold mb-6">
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

      {/* Auth Box */}
      <div className="my-8 space-y-4">
        {/* Google 1-Click Login Button */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 font-bold text-sm text-white flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-lg shadow-black/40"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          Continuar com Google
        </button>

        {/* Instant Access Button without auth hurdles */}
        <button
          onClick={handleGuestLogin}
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 font-extrabold text-sm text-zinc-950 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-emerald-500/20"
        >
          <Smartphone className="w-5 h-5" />
          Entrar na Minha Carteira Agora
        </button>

        <div className="flex items-center gap-3 text-xs text-zinc-500 my-4">
          <div className="h-px flex-1 bg-zinc-800" />
          <span>ou com seu e-mail</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{error}</p>
              {error.includes('unauthorized-domain') && (
                <p className="mt-1 text-zinc-400 text-[11px]">
                  Dica: Clique no botão verde <strong>"Entrar na Minha Carteira Agora"</strong> para usar o app normalmente!
                </p>
              )}
            </div>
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
                placeholder="Sua senha secreta"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 font-black text-sm text-zinc-950 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-emerald-500/20 mt-2"
          >
            {loading ? 'Processando...' : isSignUp ? 'Criar Cartão Digital' : 'Entrar na Wallet'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs text-zinc-400 hover:text-white transition-colors"
          >
            {isSignUp ? 'Já tem conta? Entrar na Carteira' : 'Ainda não tem conta? Crie grátis em segundos'}
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 pb-2 border-t border-zinc-800/60 flex items-center justify-center gap-2 text-xs text-zinc-500">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Seus carimbos salvos com segurança na nuvem</span>
      </div>
    </div>
  );
};
