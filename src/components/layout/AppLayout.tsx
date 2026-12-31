import { useEffect, useState, type MouseEvent } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  Compass,
  Heart,
  Home,
  Info,
  LayoutDashboard,
  Moon,
  Sun,
  X,
} from '../ui/VitrineaIcons';
import { useApp } from '../../state/AppContext';
import { IDENTITY } from '../../config/identity';
import { PUBLICATIONS_ADMIN } from '../../services/publications';
import styles from './AppLayout.module.css';

function navClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.navLink} ${styles.navActive}` : styles.navLink;
}

function bottomClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.bottomLink} ${styles.bottomActive}` : styles.bottomLink;
}

export function AppLayout() {
  const { state, theme, toggleTheme, toasts, dismissToast } = useApp();
  const location = useLocation();
  const regionsActive = location.pathname==='/' && new URLSearchParams(location.search).get('seccion')==='regiones';
  const [viewportObscured,setViewportObscured]=useState(false);
  useEffect(()=>{
    const vv=window.visualViewport;
    const check=()=>setViewportObscured(!!vv&&(vv.scale>1.025||window.innerHeight-vv.height>155));
    const stopPinch=(e:TouchEvent)=>{if(e.touches.length>1&&e.cancelable)e.preventDefault();};
    const stopGesture=(e:Event)=>{if(e.cancelable)e.preventDefault();};
    check();vv?.addEventListener('resize',check);vv?.addEventListener('scroll',check);window.addEventListener('resize',check);
    document.addEventListener('touchstart',stopPinch,{passive:false});
    document.addEventListener('touchmove',stopPinch,{passive:false});
    document.addEventListener('gesturestart',stopGesture,{passive:false});
    document.addEventListener('gesturechange',stopGesture,{passive:false});
    return ()=>{vv?.removeEventListener('resize',check);vv?.removeEventListener('scroll',check);window.removeEventListener('resize',check);document.removeEventListener('touchstart',stopPinch);document.removeEventListener('touchmove',stopPinch);document.removeEventListener('gesturestart',stopGesture);document.removeEventListener('gesturechange',stopGesture);};
  },[]);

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
            <span className={styles.logoMark} aria-hidden="true"/>
            <span className={styles.logoWord} aria-hidden="true"/>
          </Link>

          <nav className={styles.nav} aria-label="Navegación principal">
            <NavLink to="/" end className={regionsActive ? styles.navLink : navClass}>
              Inicio
            </NavLink>
            <NavLink to="/explorar" className={navClass}>
              Explorar
            </NavLink>
            <Link to="/?seccion=regiones" aria-current={regionsActive?'location':undefined} className={regionsActive?`${styles.navLink} ${styles.navActive}`:styles.navLink}>
              Regiones
            </Link>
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

            <Link to="/publicar" className={`btn btn-primary btn-sm ${styles.publishCta}`}><span className={styles.publishShort}>Publicar</span><span className={styles.publishLong}>Publicar gratis</span><ArrowRight size={16} aria-hidden="true"/></Link>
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
              <Link to="/" className={styles.logo} aria-label={IDENTITY.name}>
                <span className={styles.logoMark} aria-hidden="true"/>
                <span className={styles.logoWord} aria-hidden="true"/>
              </Link>
              <p>El directorio de emprendimientos chilenos. Descubre productos, servicios y negocios de todo Chile.</p>
            </div>
            <div className={styles.footerCols}>
              <div className={styles.footerCol}>
                <h3>Explorar</h3>
                <Link to="/explorar">Explorar directorio</Link>
                <Link to="/?seccion=regiones">Regiones de Chile</Link>
                
                <Link to="/explorar?nuevos=1">Recién llegados</Link>
                <Link to="/favoritos">Mis favoritos</Link>
              </div>
              <div className={styles.footerCol}>
                <h3>Emprendedores</h3>
                <Link to="/publicar">Publicar mi vitrina</Link>
              </div>
            </div>
          </div>
          <p className={styles.footerNote}>
            {IDENTITY.demoNotice}
          </p>
          <a href={PUBLICATIONS_ADMIN} className={styles.footerAdmin} target="_blank" rel="noopener noreferrer">Administración</a>
        </div>
      </footer>

      <nav className={styles.bottomNav} data-viewport-obscured={viewportObscured} aria-label="Navegación móvil">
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
        <NavLink to="/publicar" className={bottomClass}>
          <LayoutDashboard size={21} aria-hidden="true" />
          Publicar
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
