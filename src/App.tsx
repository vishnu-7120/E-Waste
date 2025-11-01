// src/App.tsx
import { useState } from 'react';
import type { ComponentType } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import SignIn from './components/Auth/SignIn';
import SignUp from './components/Auth/SignUp';
import Dashboard from './components/Dashboard/Dashboard';

type AuthFormProps = { onToggleMode: () => void };
const SignInComponent = SignIn as ComponentType<AuthFormProps>;
const SignUpComponent = SignUp as ComponentType<AuthFormProps>;

function AppContent() {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return authMode === 'signin' ? (
      <SignInComponent onToggleMode={() => setAuthMode('signup')} />
    ) : (
      <SignUpComponent onToggleMode={() => setAuthMode('signin')} />
    );
  }

  return <Dashboard />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App; // ✅ make sure this is here!
