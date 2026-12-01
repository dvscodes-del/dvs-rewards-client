import React, { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Lock, User, AlertCircle } from 'lucide-react';
import { ClientAccount, loginClient, registerClient } from '../services/clientAuthService';

interface AuthPageProps {
  onSuccess: (client: ClientAccount) => void;
  pendingRestaurantSlug?: string;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, pendingRestaurantSlug }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const client =
        mode === 'signup'
          ? registerClient(name, password)
          : loginClient(name, password);
      onSuccess(client);
    } catch (err: any) {
      setError(err?.message || 'Não foi possível continuar. Verifique os dados.');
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
            : 'Todos os seus cartões fidelidade no celular.'}
        </h1>
        <p className="text-sm text-zinc-400 mt-2">
          {pendingRestaurantSlug
            ? 'Entre ou crie sua conta com seu nome e senha para abrir o cartão deste restaurante.'
            : 'Sem e-mail e sem complicação: entre apenas com seu nome e sua senha.'}
        </p>
      </div>

      {/* Simple Name + Password Box */}
      <div className="my-8 space-y-5">
        {/* Switcher Entrar / Criar conta */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#111215] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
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

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-semibold">{error}</p>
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

          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
              Sua senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="password"
                required
                placeholder={mode === 'signup' ? 'Crie uma senha (mín. 4 dígitos)' : 'Digite sua senha'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-[#111215] border border-zinc-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-zinc-600 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 px-4 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] font-black text-sm text-zinc-950 flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-[0_10px_30px_rgba(245,158,11,0.3)] mt-2"
          >
            {mode === 'signup' ? 'Criar conta e entrar' : 'Entrar na minha carteira'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signup' ? 'signin' : 'signup');
              setError(null);
            }}
            className="text-xs text-zinc-400 hover:text-amber-400 transition-colors"
          >
            {mode === 'signup'
              ? 'Já tem conta? Entrar com nome e senha'
              : 'Ainda não tem conta? Crie grátis agora'}
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 pb-2 border-t border-zinc-800/60 flex items-center justify-center gap-2 text-xs text-zinc-500">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Seus cartões e carimbos salvos na sua carteira</span>
      </div>
    </div>
  );
};
