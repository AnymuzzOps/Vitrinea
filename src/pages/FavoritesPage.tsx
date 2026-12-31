import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Heart } from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { BusinessCard } from '../components/ui/BusinessCard';
import styles from './FavoritesPage.module.css';

type Tab = 'favoritos' | 'siguiendo';

export function FavoritesPage() {
  const { state } = useApp();
  const [tab, setTab] = useState<Tab>('favoritos');

  const favoriteBusinesses = useMemo(
    () => state.businesses.filter((business) => state.favorites.includes(business.id)),
    [state.businesses, state.favorites],
  );
  const followedBusinesses = useMemo(
    () => state.businesses.filter((business) => state.followed.includes(business.id)),
    [state.businesses, state.followed],
  );

  const list = tab === 'favoritos' ? favoriteBusinesses : followedBusinesses;

  return (
    <div className={`container ${styles.page}`}>
      <header>
        
        <h1 className={styles.title}>Tus vitrinas guardadas</h1>
        <p className={styles.subtitle}>
          Vuelve a los negocios que te gustan y mantén a mano aquellos que sigues. Tus listas se guardan en este navegador.
        </p>
      </header>

      <div className={styles.tabs} role="tablist" aria-label="Listas guardadas">
        <button
          type="button"
          role="tab"
          id="fav-tab-favoritos"
          aria-controls="fav-panel"
          aria-selected={tab === 'favoritos'}
          className={tab === 'favoritos' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setTab('favoritos')}
        >
          Favoritos ({favoriteBusinesses.length})
        </button>
        <button
          type="button"
          role="tab"
          id="fav-tab-siguiendo"
          aria-controls="fav-panel"
          aria-selected={tab === 'siguiendo'}
          className={tab === 'siguiendo' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setTab('siguiendo')}
        >
          Siguiendo ({followedBusinesses.length})
        </button>
      </div>

      <div
        id="fav-panel"
        role="tabpanel"
        aria-labelledby={tab === 'favoritos' ? 'fav-tab-favoritos' : 'fav-tab-siguiendo'}
      >
        {list.length > 0 ? (
          <div className={styles.grid}>
            {list.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <Heart size={30} aria-hidden="true" />
            <h2>
              {tab === 'favoritos'
                ? 'Aún no tienes emprendimientos favoritos'
                : 'Todavía no sigues a ningún emprendimiento'}
            </h2>
            <p>
              {tab === 'favoritos'
                ? 'Toca el corazón en cualquier tarjeta o vitrina para guardarla aquí.'
                : 'Entra a una vitrina y pulsa «Seguir» para tenerla a mano.'}
            </p>
            <Link to="/explorar" className="btn btn-primary">
              <Compass size={17} aria-hidden="true" />
              Explorar emprendimientos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
