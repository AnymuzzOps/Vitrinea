import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CircleAlert, LogIn } from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { CATEGORIES } from '../config/categories';
import { REGIONS, getRegion } from '../config/chile';
import type { CategoryId } from '../types';
import styles from './AuthPage.module.css';

type Mode = 'login' | 'registro';

export function AuthPage() {
  const { login, register, loginWithGoogle, loginDemo } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode: Mode = searchParams.get('modo') === 'registro' ? 'registro' : 'login';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regionId, setRegionId] = useState('');
  const [commune, setCommune] = useState('');
  const [interests, setInterests] = useState<CategoryId[]>([]);
  const [error, setError] = useState('');

  const communes = useMemo(() => getRegion(regionId)?.communes ?? [], [regionId]);

  function switchMode(next: Mode) {
    setError('');
    if (next === 'registro') setSearchParams({ modo: 'registro' }, { replace: true });
    else setSearchParams({}, { replace: true });
  }

  function toggleInterest(categoryId: CategoryId) {
    setInterests((current) =>
      current.includes(categoryId) ? current.filter((id) => id !== categoryId) : [...current, categoryId],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const result =
      mode === 'login'
        ? login(email, password)
        : register({
            name,
            email,
            password,
            regionId: regionId || null,
            commune: regionId && commune ? commune : null,
            interests,
          });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate('/panel');
  }

  function handleGoogle() {
    setError('');
    const result = loginWithGoogle();
    if (result.ok) navigate('/panel');
    else setError(result.error);
  }

  function handleDemo() {
    setError('');
    loginDemo();
    navigate('/panel');
  }

  return (
    <div className={`container ${styles.page}`}>
      <section className={styles.card} aria-labelledby="auth-title">
        <div>
          <span className={styles.kicker}>Cuenta Vitrinea</span>
          <h1 id="auth-title" className={styles.title}>
            {mode === 'login' ? 'Entra a tu cuenta' : 'Crea tu cuenta gratis'}
          </h1>
          <p className={styles.subtitle}>
            {mode === 'login'
              ? 'Gestiona tus vitrinas, productos y favoritos desde cualquier visita.'
              : 'Guarda tus emprendimientos favoritos y publica tu propia vitrina en minutos.'}
          </p>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Iniciar sesión o registrarse">
          <button
            type="button"
            role="tab"
            id="auth-tab-login"
            aria-controls="auth-panel"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => switchMode('login')}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            id="auth-tab-registro"
            aria-controls="auth-panel"
            aria-selected={mode === 'registro'}
            className={mode === 'registro' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => switchMode('registro')}
          >
            Crear cuenta
          </button>
        </div>

        <form
          id="auth-panel"
          role="tabpanel"
          aria-labelledby={mode === 'login' ? 'auth-tab-login' : 'auth-tab-registro'}
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
        >
          {mode === 'registro' && (
            <div className="field">
              <label className="field-label" htmlFor="auth-name">
                Nombre y apellido
              </label>
              <input
                id="auth-name"
                className="input"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ej: Camila Fuentes"
                required
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="auth-email">
              Correo electrónico
            </label>
            <input
              id="auth-email"
              type="email"
              className="input"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tucorreo@ejemplo.cl"
              required
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="auth-password">
              Contraseña
            </label>
            <input
              id="auth-password"
              type="password"
              className="input"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === 'login' ? 'Tu contraseña' : 'Mínimo 6 caracteres'}
              required
            />
            <span className="field-hint">
              La contraseña es solo una simulación local: no se envía ni se almacena en ningún servidor.
            </span>
          </div>

          {mode === 'registro' && (
            <>
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="auth-region">
                    Región <span className="optional">(opcional)</span>
                  </label>
                  <select
                    id="auth-region"
                    className="select"
                    value={regionId}
                    onChange={(event) => {
                      setRegionId(event.target.value);
                      setCommune('');
                    }}
                  >
                    <option value="">Elige una región</option>
                    {REGIONS.map((region) => (
                      <option key={region.id} value={region.id}>
                        {region.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="auth-comuna">
                    Comuna
                  </label>
                  <select
                    id="auth-comuna"
                    className="select"
                    value={commune}
                    onChange={(event) => setCommune(event.target.value)}
                    disabled={!regionId}
                  >
                    <option value="">{regionId ? 'Elige tu comuna' : 'Primero la región'}</option>
                    {communes.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <span className="field-label">
                  Me interesa descubrir <span className="optional">(opcional)</span>
                </span>
                <div className={styles.interests}>
                  {CATEGORIES.slice(0, 10).map((category) => {
                    const active = interests.includes(category.id);
                    return (
                      <button
                        key={category.id}
                        type="button"
                        className={active ? 'chip chip-sm chip-active' : 'chip chip-sm'}
                        onClick={() => toggleInterest(category.id)}
                        aria-pressed={active}
                      >
                        {category.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {error && (
            <p className="notice notice-error" role="alert">
              <CircleAlert size={18} aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            <LogIn size={18} aria-hidden="true" />
            {mode === 'login' ? 'Iniciar sesión' : 'Crear mi cuenta'}
          </button>
        </form>

        <div className={styles.divider}>o continúa de otra forma</div>

        <div className={styles.altActions}>
          <button type="button" className="btn btn-secondary btn-block" onClick={handleGoogle}>
            Continuar con Google (simulado)
          </button>
        </div>

        <div className={styles.demoBox}>
          <strong>¿Quieres probar el panel sin registrarte?</strong>
          <span>
            Entra con la cuenta de demostración y administra la vitrina de <strong>Dulce Faro</strong>, con
            productos, estadísticas y editor incluidos.
          </span>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleDemo}>
            Entrar como emprendedora demo
          </button>
        </div>

        <p className={styles.footerNote}>
          <Link to="/explorar" className="text-link">
            Seguir explorando sin cuenta
          </Link>
        </p>
      </section>
    </div>
  );
}
