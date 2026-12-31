import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Landing } from '@/pages/Landing';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { CameraViewer } from '@/pages/CameraViewer';
import { Toaster } from '@/components/ui/toaster';

type ViewMode = 'landing' | 'dashboard' | 'login';

function App() {
  const { isAuthenticated, login } = useAuthStore();
  const [view, setView] = useState<ViewMode>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paramView = urlParams.get('view');
    if (paramView === 'dashboard') return 'dashboard';
    if (paramView === 'login') return 'login';
    return 'landing';
  });

  // Check if URL has camera parameter for direct viewing
  const urlParams = new URLSearchParams(window.location.search);
  const cameraId = urlParams.get('camera');

  // If camera parameter exists, show camera viewer
  if (cameraId) {
    return (
      <>
        <CameraViewer />
        <Toaster />
      </>
    );
  }

  const handleLaunchDashboard = async () => {
    if (!isAuthenticated) {
      // Auto-authenticate as operator/admin demo user for instant live monitoring
      try {
        await login('operator@decibelwatch.io', 'demo1234');
      } catch {
        // Fallback
      }
    }
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLogin = () => {
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {view === 'landing' && (
        <Landing
          onLaunchDashboard={handleLaunchDashboard}
          onOpenLogin={handleOpenLogin}
        />
      )}

      {view === 'login' && (
        <Login
          onBackToLanding={handleBackToLanding}
          onSuccess={() => {
            setView('dashboard');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {view === 'dashboard' && (
        <Dashboard onBackToLanding={handleBackToLanding} onOpenLogin={handleOpenLogin} />
      )}

      <Toaster />
    </>
  );
}

export default App;
