import { Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { BusinessPage } from './pages/BusinessPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { PublishPage } from './pages/PublishPage';
import { NotFoundPage } from './pages/NotFoundPage';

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
            <Route path="/publicar" element={<PublishPage />} />
            <Route path="/panel" element={<Navigate to="/publicar" replace />} />
            <Route path="/panel/nuevo" element={<Navigate to="/publicar" replace />} />
            <Route path="/panel/editar/:slug" element={<Navigate to="/publicar" replace />} />
            <Route path="/entrar" element={<Navigate to="/publicar" replace />} />
            <Route path="/cuenta" element={<Navigate to="/publicar" replace />} />
            <Route path="/inicio" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
