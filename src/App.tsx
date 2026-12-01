import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthPage } from './pages/AuthPage';
import { WalletPage } from './pages/WalletPage';
import { ClientAccount, getCurrentClient, logoutClient } from './services/clientAuthService';

const ProtectedWalletRoute: React.FC<{
  client: ClientAccount | null;
  onLogin: (c: ClientAccount) => void;
  onLogout: () => void;
}> = ({ client, onLogin, onLogout }) => {
  const { slug } = useParams<{ slug?: string }>();

  if (!client) {
    return <AuthPage onSuccess={onLogin} pendingRestaurantSlug={slug} />;
  }

  return <WalletPage client={client} onLogout={onLogout} />;
};

export function App() {
  const [client, setClient] = useState<ClientAccount | null>(() => getCurrentClient());

  const handleLogin = (logged: ClientAccount) => {
    setClient(logged);
  };

  const handleLogout = () => {
    logoutClient();
    setClient(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedWalletRoute
              client={client}
              onLogin={handleLogin}
              onLogout={handleLogout}
            />
          }
        />

        <Route
          path="/auth"
          element={
            client ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage onSuccess={handleLogin} />
            )
          }
        />

        <Route
          path="/p/:slug"
          element={
            <ProtectedWalletRoute
              client={client}
              onLogin={handleLogin}
              onLogout={handleLogout}
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
