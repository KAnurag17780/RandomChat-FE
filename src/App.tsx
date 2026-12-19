import { useEffect } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUIStore } from '@/stores/useUIStore';
import { Header } from '@/components/layout/Header';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { AuthModal } from '@/components/auth/AuthModal';
import { ReportModal } from '@/components/modals/ReportModal';
import { BlockedUsersModal } from '@/components/modals/BlockedUsersModal';
import { PartnerProfileModal } from '@/components/modals/PartnerProfileModal';
import { ProfileDrawer } from '@/components/drawers/ProfileDrawer';
import { HistoryDrawer } from '@/components/drawers/HistoryDrawer';
import { SearchDrawer } from '@/components/drawers/SearchDrawer';
import { LandingPage } from '@/components/landing/LandingPage';
import { StarryBackdrop } from '@/components/common/StarryBackdrop';
import { ToastContainer } from '@/components/common/ToastContainer';

function App() {
  const { isAuthenticated, isCheckingAuth, checkAuth } = useAuthStore();
  const { activeModal, activeDrawer, openModal } = useUIStore();

  // Bootstrap: check session on app load
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isCheckingAuth) {
    return (
      <div className="relative h-full flex items-center justify-center bg-base">
        <StarryBackdrop />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-spotify-green border-t-transparent animate-spin" />
          <p className="text-text-secondary text-sm font-semibold uppercase tracking-widest">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={[
        'relative flex flex-col bg-base',
        isAuthenticated ? 'h-full overflow-hidden' : 'min-h-full',
      ].join(' ')}
    >
      {/* Consistent starry background across all pages & chat states */}
      <StarryBackdrop />

      {isAuthenticated ? (
        <>
          <Header />
          <main className="flex-1 flex flex-col min-h-0 relative z-10">
            <ChatContainer />
          </main>
        </>
      ) : (
        <LandingPage
          onOpenAuth={(tab) => openModal('auth', tab)}
          isModalOpen={activeModal === 'auth'}
        />
      )}

      {/* Modal layer */}
      {!isAuthenticated && activeModal === 'auth' && <AuthModal />}
      {isAuthenticated && activeModal === 'report' && <ReportModal />}
      {isAuthenticated && activeModal === 'blocked-users' && <BlockedUsersModal />}
      {isAuthenticated && activeModal === 'partner-profile' && <PartnerProfileModal />}

      {/* Drawer layer */}
      {isAuthenticated && activeDrawer === 'profile' && <ProfileDrawer />}
      {isAuthenticated && activeDrawer === 'history' && <HistoryDrawer />}
      {isAuthenticated && activeDrawer === 'search' && <SearchDrawer />}

      {/* Global toast notifications */}
      <ToastContainer />
    </div>
  );
}

export default App;
