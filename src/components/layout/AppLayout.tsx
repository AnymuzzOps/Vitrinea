import { useEffect, type MouseEvent } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  CircleAlert,
  CircleCheck,
  Compass,
  Heart,
  Home,
  Info,
  LayoutDashboard,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { IDENTITY } from '../../config/identity';
import styles from './AppLayout.module.css';

function navClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.navLink} ${styles.navActive}` : styles.navLink;
}

function bottomClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.bottomLink} ${styles.bottomActive}` : styles.bottomLink;
}

export function AppLayout() {
  const { state, currentUser, theme, toggleTheme, toasts, dismissToast } = useApp();

  useEffect(() => {
    if (toasts.length === 0) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      toasts.forEach((toast) => dismissToast(toast.id));
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toasts, dismissToast]);

  function handleSkipLink(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const main = document.getElementById('contenido-principal');
    main?.focus();
    main?.scrollIntoView();
  }

  return (
    <div className={styles.shell}>
      <a href="#contenido-principal" className="skip-link" onClick={handleSkipLink}>
        Saltar al contenido principal
      </a>

      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link to="/" className={styles.logo} aria-label={`${IDENTITY.name} — Inicio`}>
            <span className={styles.logoMark} aria-hidden="true">
              V
            </span>
            {IDENTITY.name}
          </Link>

          <nav className={styles.nav} aria-label="Navegación principal">
            <NavLink to="/" end className={navClass}>
              <Home size={17} aria-hidden="true" />
              Inicio
            </NavLink>
            <NavLink to="/explorar" className={navClass}>
              <Compass size={17} aria-hidden="true" />
              Explorar
            </NavLink>
            <NavLink to="/panel" className={navClass}>
              <LayoutDashboard size={17} aria-hidden="true" />
              Panel
            </NavLink>
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              title={theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
            >
              {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>

            <Link
              to="/favoritos"
              className={`icon-btn ${styles.favBtn}`}
              aria-label={`Favoritos (${state.favorites.length})`}
              title="Favoritos"
            >
              <Heart size={20} aria-hidden="true" />
              {state.favorites.length > 0 && (
                <span className={styles.favCount} aria-hidden="true">
                  {state.favorites.length}
                </span>
              )}
            </Link>

            {currentUser ? (
              <Link to="/cuenta" className={styles.userLink} title="Mi cuenta">
                <User size={17} aria-hidden="true" />
                <span>{currentUser.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <Link to="/entrar" className="btn btn-secondary btn-sm">
                Entrar
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="contenido-principal" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <Link to="/" className={styles.logo}>
                <span className={styles.logoMark} aria-hidden="true">
                  V
                </span>
                {IDENTITY.name}
              </Link>
              <p>{IDENTITY.description}</p>
            </div>
            <div className={styles.footerCols}>
              <div className={styles.footerCol}>
                <h3>Explorar</h3>
                <Link to="/explorar">Todos los emprendimientos</Link>
                <Link to="/explorar?ofertas=1">Ofertas de la semana</Link>
                <Link to="/explorar?nuevos=1">Recién llegados</Link>
                <Link to="/favoritos">Mis favoritos</Link>
              </div>
              <div className={styles.footerCol}>
                <h3>Emprendedores</h3>
                <Link to="/panel">Panel de gestión</Link>
                <Link to="/panel/nuevo">Crear mi vitrina</Link>
                <Link to="/entrar?modo=registro">Crear cuenta</Link>
                <Link to="/cuenta">Mi perfil</Link>
              </div>
            </div>
          </div>
          <p className={styles.footerNote}>
            {IDENTITY.demoNotice} {IDENTITY.slogan}.
          </p>
        </div>
      </footer>

      <nav className={styles.bottomNav} aria-label="Navegación móvil">
        <NavLink to="/" end className={bottomClass}>
          <Home size={21} aria-hidden="true" />
          Inicio
        </NavLink>
        <NavLink to="/explorar" className={bottomClass}>
          <Compass size={21} aria-hidden="true" />
          Explorar
        </NavLink>
        <NavLink to="/favoritos" className={bottomClass}>
          <Heart size={21} aria-hidden="true" />
          Favoritos
        </NavLink>
        <NavLink to="/panel" className={bottomClass}>
          <LayoutDashboard size={21} aria-hidden="true" />
          Panel
        </NavLink>
      </nav>

      <div className={styles.toasts}>
        {toasts.map((toast) => {
          const ToneIcon = toast.tone === 'error' ? CircleAlert : toast.tone === 'info' ? Info : CircleCheck;
          const toneClass =
            toast.tone === 'error'
              ? styles.toastError
              : toast.tone === 'info'
                ? styles.toastInfo
                : styles.toastSuccess;
          return (
            <div
              key={toast.id}
              className={`${styles.toast} ${toneClass}`}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              aria-live={toast.tone === 'error' ? 'assertive' : 'polite'}
            >
              <ToneIcon size={18} aria-hidden="true" />
              <span>{toast.message}</span>
              <button
                type="button"
                className={styles.toastClose}
                onClick={() => dismissToast(toast.id)}
                aria-label="Cerrar aviso"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
