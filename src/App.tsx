import { Suspense, lazy, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ReleasesProvider } from './context/ReleasesContext';
import { AppShell } from './components/layout/AppShell';
import { useHashRoute, type Route } from './hooks/useHashRoute';
import { useLocalSettings, type Settings } from './hooks/useLocalSettings';
import { Skeleton } from './components/ui/primitives';

const pages: Record<Route, React.LazyExoticComponent<React.ComponentType<PageProps>>> = {
  overview: lazy(() => import('./pages/Overview')),
  releases: lazy(() => import('./pages/Releases')),
  integrations: lazy(() => import('./pages/Integrations')),
  activity: lazy(() => import('./pages/Activity')),
  settings: lazy(() => import('./pages/Settings')),
};

export interface PageProps {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
  resetSettings: () => void;
}

export default function App() {
  const route = useHashRoute();
  const { settings, update, reset } = useLocalSettings();
  const Page = pages[route];

  useEffect(() => { document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion); }, [settings.reduceMotion]);
  useEffect(() => { window.scrollTo({ top: 0 }); document.title = `${route[0].toUpperCase()}${route.slice(1)} · ReleaseRadar`; }, [route]);

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
      <ReleasesProvider intervalSeconds={settings.refreshSeconds}>
        <AppShell route={route}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={route} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <Suspense fallback={<Skeleton className="h-64 w-full" />}>
                <Page settings={settings} updateSetting={update} resetSettings={reset} />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </AppShell>
      </ReleasesProvider>
    </MotionConfig>
  );
}
