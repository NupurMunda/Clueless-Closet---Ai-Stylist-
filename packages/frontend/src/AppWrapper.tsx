import React from 'react';
import App from './App';
import { AuthView } from './components/AuthView';
import { AuthContext, useAuthProvider } from './hooks/useAuth';
import { FashionLoader } from './components/RetroComponents';

export default function AppWrapper() {
  const auth = useAuthProvider();

  if (auth.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-clueless-yellow">
        <div className="flex flex-col items-center">
          <FashionLoader />
          <p className="mt-4 font-mono text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={auth}>
      {auth.isAuthenticated ? (
        <App />
      ) : (
        <AuthView
          onLogin={auth.login}
          onRegister={auth.register}
        />
      )}
    </AuthContext.Provider>
  );
}
