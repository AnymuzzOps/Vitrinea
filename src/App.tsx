import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { BusinessPage } from './pages/BusinessPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AuthPage } from './pages/AuthPage';
import { NotFoundPage } from './pages/NotFoundPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })),
);
const BusinessWizardPage = lazy(() =>
  import('./pages/BusinessWizardPage').then((module) => ({ default: module.BusinessWizardPage })),
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((module) => ({ default: module.AccountPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Suspense
        fallback={
          <div className="container" role="status" aria-live="polite">
            Cargando…
          </div>
        }
      >
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/vitrina/:slug" element={<BusinessPage />} />
            <Route path="/favoritos" element={<FavoritesPage />} />
            <Route path="/panel" element={<DashboardPage />} />
            <Route path="/panel/nuevo" element={<BusinessWizardPage />} />
            <Route path="/panel/editar/:slug" element={<BusinessWizardPage />} />
            <Route path="/entrar" element={<AuthPage />} />
            <Route path="/cuenta" element={<AccountPage />} />
            <Route path="/inicio" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
