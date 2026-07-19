import { SessionProvider, useSession } from './context/SessionContext';
import Header from './components/Header';
import StageProgress from './components/StageProgress';
import TrustPanel from './components/TrustPanel';
import DeleteModal from './components/DeleteModal';
import SuccessBanner from './components/SuccessBanner';
import StageProfile from './stages/StageProfile';
import StageUnderstand from './stages/StageUnderstand';
import StagePrepare from './stages/StagePrepare';
import ArchitectureView from './components/ArchitectureView';

function AppShell() {
  const { stage, announcement, architectureOpen } = useSession();

  return (
    <div className="min-h-screen bg-paper">
      {/* Screen-reader announcements for all status changes */}
      <div aria-live="polite" role="status" className="sr-only">
        {announcement}
      </div>

      <SuccessBanner />
      <Header />
      <StageProgress />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-44 sm:pb-36">
        {architectureOpen ? (
          <ArchitectureView />
        ) : (
          <>
            {stage === 1 && <StageProfile />}
            {stage === 2 && <StageUnderstand />}
            {stage === 3 && <StagePrepare />}
          </>
        )}
      </main>

      <TrustPanel />
      <DeleteModal />
    </div>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <AppShell />
    </SessionProvider>
  );
}
