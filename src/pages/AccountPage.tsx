import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Moon, RotateCcw, Save, Sun } from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { CATEGORIES } from '../config/categories';
import { REGIONS, getRegion } from '../config/chile';
import type { CategoryId } from '../types';
import styles from './AccountPage.module.css';

export function AccountPage() {
  const {
    currentUser,
    theme,
    setTheme,
    updateProfile,
    setInterests,
    logout,
    resetData,
    notify,
    state,
  } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [regionId, setRegionId] = useState(currentUser?.regionId ?? '');
  const [commune, setCommune] = useState(currentUser?.commune ?? '');
  const [error, setError] = useState('');

  const communes = useMemo(() => getRegion(regionId)?.communes ?? [], [regionId]);

  if (!currentUser) {
    return (
      <div className={`container ${styles.page}`}>
        <header>
          <span className={styles.kicker}>Mi cuenta</span>
          <h1 className={styles.title}>Inicia sesión para ver tu perfil</h1>
        </header>
        <div className={styles.guest}>
          <p>Desde tu cuenta puedes gestionar tus vitrinas, tus datos de contacto y tus preferencias.</p>
          <div className={styles.row}>
            <Link to="/entrar" className="btn btn-primary">
              Iniciar sesión
            </Link>
            <Link to="/entrar?modo=registro" className="btn btn-secondary">
              Crear cuenta
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const result = updateProfile({
      name,
      regionId: regionId || null,
      commune: regionId && commune ? commune : null,
    });
    if (!result.ok) setError(result.error);
  }

  function toggleInterest(categoryId: CategoryId) {
    const current = state.preferences.interests;
    const next = current.includes(categoryId)
      ? current.filter((id) => id !== categoryId)
      : [...current, categoryId];
    setInterests(next);
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  function handleReset() {
    if (!window.confirm('Esto restablecerá todos los datos de demostración, favoritos y publicaciones locales. ¿Continuar?')) {
      return;
    }
    resetData();
    navigate('/');
  }

  function handleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    notify(next === 'dark' ? 'Activaste el tema oscuro.' : 'Activaste el tema claro.', 'info');
  }

  return (
    <div className={`container ${styles.page}`}>
      <header>
        <span className={styles.kicker}>Mi cuenta</span>
        <h1 className={styles.title}>Hola, {currentUser.name.split(' ')[0]}</h1>
        <p className={styles.subtitle}>
          {currentUser.email} · {currentUser.provider === 'demo' ? 'Cuenta de demostración' : 'Cuenta local'}
        </p>
      </header>

      <form className={styles.card} onSubmit={handleSubmit}>
        <h2>Datos personales</h2>
        {currentUser.provider === 'demo' && (
          <p className="notice notice-info">
            Estás usando la cuenta de demostración. Puedes editar tus datos; se guardarán solo en este navegador.
          </p>
        )}
        <div className="field">
          <label className="field-label" htmlFor="account-name">
            Nombre
          </label>
          <input
            id="account-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </div>
        <div className="form-grid form-grid-2">
          <div className="field">
            <label className="field-label" htmlFor="account-region">
              Región
            </label>
            <select
              id="account-region"
              className="select"
              value={regionId}
              onChange={(event) => {
                setRegionId(event.target.value);
                setCommune('');
              }}
            >
              <option value="">Sin región</option>
              {REGIONS.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="account-comuna">
              Comuna
            </label>
            <select
              id="account-comuna"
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
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className={styles.row}>
          <button type="submit" className="btn btn-primary">
            <Save size={17} aria-hidden="true" />
            Guardar cambios
          </button>
        </div>
      </form>

      <section className={styles.card} aria-labelledby="account-intereses">
        <h2 id="account-intereses">Tus intereses</h2>
        <p className={styles.cardHint}>Elige las categorías que más te gustan para personalizar tu descubrimiento.</p>
        <div className={styles.interests}>
          {CATEGORIES.map((category) => {
            const active = state.preferences.interests.includes(category.id);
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
      </section>

      <section className={styles.card} aria-labelledby="account-apariencia">
        <h2 id="account-apariencia">Apariencia</h2>
        <p className={styles.cardHint}>Alterna entre tema claro y oscuro. La preferencia queda guardada en tu navegador.</p>
        <div className={styles.row}>
          <button type="button" className="btn btn-secondary" onClick={handleTheme}>
            {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            {theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'}
          </button>
        </div>
      </section>

      <section className={`${styles.card} ${styles.dangerZone}`} aria-labelledby="account-datos">
        <h2 id="account-datos">Sesión y datos locales</h2>
        <p className={styles.cardHint}>
          Vitrinea funciona sin servidor: tus favoritos, publicaciones y cuenta viven en el almacenamiento local de
          este navegador.
        </p>
        <div className={styles.row}>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            <LogOut size={17} aria-hidden="true" />
            Cerrar sesión
          </button>
          <button type="button" className="btn btn-danger" onClick={handleReset}>
            <RotateCcw size={17} aria-hidden="true" />
            Restablecer datos demo
          </button>
        </div>
      </section>
    </div>
  );
}
