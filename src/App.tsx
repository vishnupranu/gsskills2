import { MotionConfig, motion } from 'framer-motion';
import { AppProvider, useApp } from './state/store';
import { AppShell, Stage } from './components/shell/AppShell';
import { DiscoverView } from './views/DiscoverView';
import { LearningView } from './views/LearningView';
import { LiveView } from './views/LiveView';
import { SavedView } from './views/SavedView';
import { CertificatesView } from './views/CertificatesView';
import { ShareHubView } from './views/ShareHubView';
import { ProfileView } from './views/ProfileView';
import { DesignSystemView } from './views/DesignSystemView';
import { LandingView } from './views/LandingView';
import { AuthProvider } from './contexts/AuthContext';
import { OrgProvider } from './contexts/OrgContext';

function Views() {
  const { view } = useApp();
  // Enter-only transition: a keyed mount. (AnimatePresence "wait" never settles here because the
  // Discover grid runs its own layout animations, which left every other view blank.)
  return (
    <motion.div
      key={view}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      {view === 'discover' && <DiscoverView />}
      {view === 'learning' && <LearningView />}
      {view === 'live' && <LiveView />}
      {view === 'saved' && <SavedView />}
      {view === 'certificates' && <CertificatesView />}
      {view === 'share' && <ShareHubView />}
      {view === 'design' && <DesignSystemView />}
      {view === 'profile' && <ProfileView />}
    </motion.div>
  );
}

function Shell() {
  const { reduceMotion } = useApp();
  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <Stage>
        <AppShell>
          <Views />
        </AppShell>
      </Stage>
    </MotionConfig>
  );
}

export default function App() {
  const { account } = useApp();
  return (
    <AppProvider>
      <AuthProvider>
        <OrgProvider>
          {account ? <Shell /> : <LandingView />}
        </OrgProvider>
      </AuthProvider>
    </AppProvider>
  );
}
