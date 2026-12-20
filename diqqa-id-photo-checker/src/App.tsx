import { useEffect, useState } from 'react';
import LandingPage from './components/LandingPage';
import Workspace from './components/Workspace';

type View = 'landing' | 'workspace';

export default function App() {
  const [view, setView] = useState<View>('landing');
  const [autoLoadDemo, setAutoLoadDemo] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  const openWorkspace = (withDemo = false) => {
    setAutoLoadDemo(withDemo);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goHome = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (view === 'workspace') {
    return (
      <Workspace
        onGoHome={goHome}
        autoLoadDemo={autoLoadDemo}
        onDemoConsumed={() => setAutoLoadDemo(false)}
      />
    );
  }

  return (
    <LandingPage
      onStartInspection={() => openWorkspace(false)}
      onTryDemo={() => openWorkspace(true)}
    />
  );
}
