import { Link } from 'react-router-dom';
import { Compass, Home } from '../components/ui/VitrineaIcons';

export function NotFoundPage() {
  return (
    <div className="container" style={{ paddingTop: 56, paddingBottom: 56 }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 12,
          padding: '56px 20px',
          borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--line-strong)',
          background: 'var(--bg-soft)',
        }}
      >
        <span className="badge badge-brand">Error 404</span>
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)' }}>Esta página no existe</h1>
        <p style={{ color: 'var(--ink-2)', maxWidth: '48ch' }}>
          Puede que el enlace haya cambiado. Vuelve al inicio o explora el catálogo de emprendimientos de Chile.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">
            <Home size={17} aria-hidden="true" />
            Ir al inicio
          </Link>
          <Link to="/explorar" className="btn btn-secondary">
            <Compass size={17} aria-hidden="true" />
            Explorar
          </Link>
        </div>
      </div>
    </div>
  );
}
