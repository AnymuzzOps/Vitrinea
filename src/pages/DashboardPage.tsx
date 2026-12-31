import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CircleAlert,
  Eye,
  Heart,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Store,
  Trash2,
} from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import type { Availability, Business, Product, ProductKind } from '../types';
import { AVAILABILITY_LABELS, PRODUCT_KIND_LABELS } from '../config/labels';
import { getRegionName } from '../config/chile';
import { getStockForCategory } from '../config/stockImages';
import { formatCLP, formatNumber } from '../utils/format';
import { resolveImageSrc } from '../utils/images';
import { parseProductPrices } from '../utils/validation';
import { createId } from '../utils/slug';
import styles from './DashboardPage.module.css';

interface EditorState {
  businessId: string;
  product: Product | null;
}

const AVAILABILITY_OPTIONS: Availability[] = ['disponible', 'por-encargo', 'agotado'];

interface ProductEditorProps {
  business: Business;
  product: Product | null;
  onClose: () => void;
}

function ProductEditor({ business, product, onClose }: ProductEditorProps) {
  const { saveProduct, notify } = useApp();
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [kind, setKind] = useState<ProductKind>(product?.kind ?? 'producto');
  const [availability, setAvailability] = useState<Availability>(product?.availability ?? 'disponible');
  const [priceInput, setPriceInput] = useState(product ? String(product.price) : '');
  const [offerInput, setOfferInput] = useState(product?.offerPrice ? String(product.offerPrice) : '');
  const [offerText, setOfferText] = useState(product?.offerText ?? '');
  const [image, setImage] = useState(product?.images[0] ?? getStockForCategory(business.primaryCategory)[0]?.src ?? '');
  const [error, setError] = useState('');

  const stockPhotos = useMemo(
    () => getStockForCategory(business.primaryCategory),
    [business.primaryCategory],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Ingresa un nombre de al menos 2 caracteres.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Describe el producto o servicio con al menos 10 caracteres.');
      return;
    }
    const parsedPrices = parseProductPrices(priceInput, offerInput);
    if (!parsedPrices.ok) {
      setError(parsedPrices.error);
      return;
    }
    const { price, offerPrice } = parsedPrices;

    const next: Product = {
      id: product?.id ?? createId('p'),
      businessId: business.id,
      name: name.trim(),
      description: description.trim(),
      kind,
      categoryId: product?.categoryId ?? business.primaryCategory,
      subcategory: product?.subcategory,
      price,
      priceIsReference: product?.priceIsReference ?? false,
      availability,
      images: image ? [image] : product?.images ?? [],
      featured: product?.featured ?? false,
      offerPrice,
      offerText: offerPrice !== null && offerText.trim() ? offerText.trim() : undefined,
      createdAt: product?.createdAt ?? new Date().toISOString(),
    };
    saveProduct(next);
    notify(product ? 'Producto actualizado.' : 'Producto agregado a tu vitrina.');
    onClose();
  }

  return (
    <form className={styles.editor} onSubmit={handleSubmit}>
      <h4>{product ? 'Editar producto o servicio' : 'Nuevo producto o servicio'}</h4>

      <div className="form-grid form-grid-2">
        <div className="field span-full">
          <label className="field-label" htmlFor="prod-name">
            Nombre
          </label>
          <input
            id="prod-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej: Torta de chocolates sin azúcar"
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="prod-kind">
            Tipo
          </label>
          <select
            id="prod-kind"
            className="select"
            value={kind}
            onChange={(event) => setKind(event.target.value as ProductKind)}
          >
            <option value="producto">Producto</option>
            <option value="servicio">Servicio</option>
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="prod-availability">
            Disponibilidad
          </label>
          <select
            id="prod-availability"
            className="select"
            value={availability}
            onChange={(event) => setAvailability(event.target.value as Availability)}
          >
            {AVAILABILITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {AVAILABILITY_LABELS[option]}
              </option>
            ))}
          </select>
        </div>

        <div className="field span-full">
          <label className="field-label" htmlFor="prod-description">
            Descripción
          </label>
          <textarea
            id="prod-description"
            className="textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Cuenta qué incluye, sabores, tamaños o condiciones del servicio."
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="prod-price">
            Precio normal (CLP)
          </label>
          <input
            id="prod-price"
            className="input"
            inputMode="numeric"
            value={priceInput}
            onChange={(event) => setPriceInput(event.target.value.replace(/[^\d]/g, ''))}
            placeholder="18900"
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="prod-offer">
            Precio de oferta <span className="optional">(opcional)</span>
          </label>
          <input
            id="prod-offer"
            className="input"
            inputMode="numeric"
            value={offerInput}
            onChange={(event) => setOfferInput(event.target.value.replace(/[^\d]/g, ''))}
            placeholder="15900"
          />
        </div>

        <div className="field span-full">
          <label className="field-label" htmlFor="prod-offer-text">
            Texto de oferta <span className="optional">(opcional)</span>
          </label>
          <input
            id="prod-offer-text"
            className="input"
            value={offerText}
            onChange={(event) => setOfferText(event.target.value)}
            placeholder="Ej: Promoción de la semana"
          />
        </div>

        <div className="field span-full">
          <label className="field-label" htmlFor="prod-image">
            Fotografía
          </label>
          <select
            id="prod-image"
            className="select"
            value={image}
            onChange={(event) => setImage(event.target.value)}
          >
            {product?.images[0] &&
              !stockPhotos.some((photo) => photo.src === product.images[0]) && (
                <option value={product.images[0]}>Imagen actual</option>
              )}
            {stockPhotos.map((photo) => (
              <option key={photo.id} value={photo.src}>
                {photo.alt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="field-error" role="alert">
          <CircleAlert size={15} aria-hidden="true" />
          {error}
        </p>
      )}

      <div className={styles.editorActions}>
        <button type="submit" className="btn btn-primary btn-sm">
          {product ? 'Guardar cambios' : 'Agregar producto'}
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function DashboardPage() {
  const { state, currentUser, loginDemo, deleteBusiness, deleteProduct, notify } = useApp();
  const [editor, setEditor] = useState<EditorState | null>(null);

  const myBusinesses = useMemo(
    () => (currentUser ? state.businesses.filter((business) => business.ownerId === currentUser.id) : []),
    [state.businesses, currentUser],
  );

  const myBusinessIds = useMemo(
    () => new Set(myBusinesses.map((business) => business.id)),
    [myBusinesses],
  );

  const myProducts = useMemo(
    () => state.products.filter((product) => myBusinessIds.has(product.businessId)),
    [state.products, myBusinessIds],
  );

  const totals = useMemo(() => {
    let visits = 0;
    let contacts = 0;
    for (const business of myBusinesses) {
      const local = state.stats[business.id];
      visits += business.stats.visits + (local?.visits ?? 0);
      contacts += business.stats.contacts + (local?.contacts ?? 0);
    }
    return { visits, contacts };
  }, [myBusinesses, state.stats]);

  if (!currentUser) {
    return (
      <div className={`container ${styles.page}`}>
        <header>
          <span className={styles.kicker}>Panel de emprendedores</span>
          <h1 className={styles.title}>Tu vitrina, tus reglas</h1>
        </header>
        <div className={styles.guest}>
          <p>
            Inicia sesión para administrar tus emprendimientos, publicar productos y revisar las visitas y
            contactos que recibe tu vitrina.
          </p>
          <div className={styles.headActions}>
            <Link to="/entrar" className="btn btn-primary">
              Iniciar sesión
            </Link>
            <Link to="/entrar?modo=registro" className="btn btn-secondary">
              Crear cuenta gratis
            </Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                loginDemo();
              }}
            >
              Probar con cuenta demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  function handleDeleteBusiness(business: Business) {
    if (!window.confirm(`¿Eliminar la vitrina «${business.name}» y todos sus productos? Esta acción no se puede deshacer.`)) {
      return;
    }
    deleteBusiness(business.id);
    notify(`Eliminaste la vitrina ${business.name}.`, 'info');
  }

  function handleDeleteProduct(product: Product) {
    if (!window.confirm(`¿Eliminar «${product.name}» de tu catálogo?`)) return;
    deleteProduct(product.id);
    notify('Producto eliminado.', 'info');
  }

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <div>
          <span className={styles.kicker}>Panel de emprendedores</span>
          <h1 className={styles.title}>Hola, {currentUser.name.split(' ')[0]}</h1>
          <p className={styles.subtitle}>
            Gestiona tus vitrinas, productos y ofertas. Los cambios se guardan en este navegador al instante.
          </p>
        </div>
        <div className={styles.headActions}>
          <Link to="/panel/nuevo" className="btn btn-primary">
            <Plus size={18} aria-hidden="true" />
            Nueva vitrina
          </Link>
          <Link to="/cuenta" className="btn btn-secondary">
            Mi cuenta
          </Link>
        </div>
      </header>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statIcon} aria-hidden="true">
            <Store size={20} />
          </span>
          <div>
            <div className={styles.statValue}>{myBusinesses.length}</div>
            <div className={styles.statLabel}>Vitrinas activas</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon} aria-hidden="true">
            <Package size={20} />
          </span>
          <div>
            <div className={styles.statValue}>{myProducts.length}</div>
            <div className={styles.statLabel}>Productos y servicios</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon} aria-hidden="true">
            <Eye size={20} />
          </span>
          <div>
            <div className={styles.statValue}>{formatNumber(totals.visits)}</div>
            <div className={styles.statLabel}>Visitas a tus vitrinas</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statIcon} aria-hidden="true">
            <MessageCircle size={20} />
          </span>
          <div>
            <div className={styles.statValue}>{formatNumber(totals.contacts)}</div>
            <div className={styles.statLabel}>Contactos registrados</div>
          </div>
        </div>
      </div>

      {myBusinesses.length === 0 ? (
        <div className={styles.empty}>
          <Store size={30} aria-hidden="true" />
          <h2>Aún no tienes una vitrina publicada</h2>
          <p>
            Crea tu primera vitrina en pocos pasos: cuenta quién eres, elige tu categoría, agrega tus productos y
            empieza a recibir consultas.
          </p>
          <Link to="/panel/nuevo" className="btn btn-primary">
            <Plus size={18} aria-hidden="true" />
            Crear mi primera vitrina
          </Link>
        </div>
      ) : (
        <div className={styles.businessList}>
          {myBusinesses.map((business) => {
            const products = state.products.filter((product) => product.businessId === business.id);
            const local = state.stats[business.id];
            const isEditing = editor?.businessId === business.id;
            return (
              <article key={business.id} className={styles.businessCard}>
                <div className={styles.businessTop}>
                  <Link to={`/vitrina/${business.slug}`} className={styles.thumb} aria-label={`Ver vitrina ${business.name}`}>
                    <img
                      src={resolveImageSrc(business.cover)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={320}
                      height={200}
                    />
                  </Link>
                  <div className={styles.businessInfo}>
                    <div className={styles.badges}>
                      {business.isDemo ? (
                        <span className="badge badge-sun">Demo</span>
                      ) : (
                        <span className="badge badge-success">Publicada</span>
                      )}
                      {business.isNew && <span className="badge badge-brand">Nueva</span>}
                      {business.featured && <span className="badge badge-teal">Destacada</span>}
                    </div>
                    <h2 className={styles.businessName}>{business.name}</h2>
                    <p className={styles.businessMeta}>
                      <span>
                        {business.commune}, {getRegionName(business.regionId)}
                      </span>
                      <span>{products.length} publicaciones</span>
                      <span>Visitas: {formatNumber(business.stats.visits + (local?.visits ?? 0))}</span>
                      <span>
                        <Heart size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                        {formatNumber(business.stats.favorites)}
                      </span>
                    </p>
                    <div className={styles.businessActions}>
                      <Link to={`/vitrina/${business.slug}`} className="btn btn-secondary btn-sm">
                        <Eye size={16} aria-hidden="true" />
                        Ver vitrina
                      </Link>
                      <Link to={`/panel/editar/${business.slug}`} className="btn btn-primary btn-sm">
                        <Pencil size={15} aria-hidden="true" />
                        Editar vitrina
                      </Link>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleDeleteBusiness(business)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>

                <div className={styles.productsHead}>
                  <h3>Catálogo ({products.length})</h3>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setEditor({ businessId: business.id, product: null })}
                  >
                    <Plus size={16} aria-hidden="true" />
                    Agregar producto o servicio
                  </button>
                </div>

                {isEditing && editor && !editor.product && (
                  <ProductEditor
                    key="new"
                    business={business}
                    product={null}
                    onClose={() => setEditor(null)}
                  />
                )}

                {products.length > 0 ? (
                  <div className={styles.productList}>
                    {products.map((product) => {
                      const editingThis = isEditing && editor?.product?.id === product.id;
                      return (
                        <div key={product.id}>
                          <div className={styles.productRow}>
                            <div className={styles.productThumb}>
                              <img
                                src={resolveImageSrc(product.images[0] ?? business.cover)}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                width={108}
                                height={108}
                              />
                            </div>
                            <div className={styles.productInfo}>
                              <span className={styles.productName}>{product.name}</span>
                              <span className={styles.productMeta}>
                                {PRODUCT_KIND_LABELS[product.kind]} ·{' '}
                                {product.offerPrice !== null
                                  ? `${formatCLP(product.offerPrice)} (antes ${formatCLP(product.price)})`
                                  : formatCLP(product.price)}{' '}
                                · {AVAILABILITY_LABELS[product.availability]}
                              </span>
                            </div>
                            <div className={styles.productButtons}>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => setEditor({ businessId: business.id, product })}
                                aria-label={`Editar ${product.name}`}
                                title="Editar"
                              >
                                <Pencil size={17} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                onClick={() => handleDeleteProduct(product)}
                                aria-label={`Eliminar ${product.name}`}
                                title="Eliminar"
                              >
                                <Trash2 size={17} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          {editingThis && editor && (
                            <div style={{ marginTop: 8 }}>
                              <ProductEditor
                                key={product.id}
                                business={business}
                                product={product}
                                onClose={() => setEditor(null)}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className={styles.emptyProducts}>
                    Aún no has agregado productos ni servicios a esta vitrina.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
