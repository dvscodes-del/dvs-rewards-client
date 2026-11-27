import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { AuthPage } from './pages/AuthPage';
import { WalletPage } from './pages/WalletPage';
import { JoinProgramPage } from './pages/JoinProgramPage';

const JoinProgramRouteWrapper = ({ user }: { user: User | null }) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  return (
    <JoinProgramPage
      slug={slug || 'clube-do-burger'}
      user={user}
      onJoin={() => navigate('/')}
      onRequireAuth={() => navigate('/auth')}
    />
  );
};

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080a09] flex flex-col items-center justify-center text-zinc-400 gap-3">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-500">
          Carregando DVS Wallet...
        </span>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Main Client App: Direct access to the live screens matching the prints! */}
        <Route
          path="/"
          element={<WalletPage />}
        />

        {/* Dedicated Auth Page if needed */}
        <Route
          path="/auth"
          element={<AuthPage onSuccess={() => {}} />}
        />

        {/* Join Program Onboarding Route (/p/:slug) */}
        <Route
          path="/p/:slug"
          element={<WalletPage />}
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
