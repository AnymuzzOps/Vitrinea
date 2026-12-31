import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleAlert, Pencil, Plus, Trash2 } from '../components/ui/VitrineaIcons';
import { useApp } from '../state/AppContext';
import { CATEGORIES, getCategory } from '../config/categories';
import { REGIONS, getRegion, isValidLocation, isValidRegion } from '../config/chile';
import { BRAND_COLORS, TEMPLATE_OPTIONS } from '../config/campaigns';
import {
  AVAILABILITY_LABELS,
  DELIVERY_LABELS,
  DELIVERY_OPTIONS,
  PRODUCT_KIND_LABELS,
} from '../config/labels';
import { defaultCoverForCategory, getStockForCategory } from '../config/stockImages';
import type {
  Availability,
  Business,
  BusinessTemplate,
  CategoryId,
  DeliveryMethod,
  ProductKind,
  SocialLinks,
} from '../types';
import { formatCLP } from '../utils/format';
import { resolveImageSrc } from '../utils/images';
import { isValidEmail, normalizeSocialUrl, normalizeWebsite, parseProductPrices } from '../utils/validation';
import { normalizeChilePhone } from '../utils/whatsapp';
import { createId, uniqueSlug } from '../utils/slug';
import styles from './BusinessWizardPage.module.css';

interface Draft {
  name: string;
  tagline: string;
  description: string;
  primaryCategory: CategoryId;
  subcategories: string[];
  regionId: string;
  commune: string;
  brandColor: string;
  template: BusinessTemplate;
  hoursText: string;
  delivery: DeliveryMethod[];
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  website: string;
  cover: string;
  gallery: string[];
}

interface WizardProduct {
  key: string;
  id?: string;
  name: string;
  description: string;
  kind: ProductKind;
  categoryId: CategoryId;
  price: number;
  offerPrice: number | null;
  availability: Availability;
  image: string;
}

interface ProductForm {
  key: string | null;
  name: string;
  description: string;
  kind: ProductKind;
  price: string;
  offerPrice: string;
  availability: Availability;
  image: string;
}

const STEPS = [
  { id: 'negocio', label: 'Negocio' },
  { id: 'entrega', label: 'Entrega y horarios' },
  { id: 'contacto', label: 'Contacto y redes' },
  { id: 'imagenes', label: 'Imágenes y estilo' },
  { id: 'productos', label: 'Productos' },
  { id: 'revision', label: 'Revisión' },
];

const AVAILABILITY_OPTIONS: Availability[] = ['disponible', 'por-encargo', 'agotado'];

function makeInitialDraft(business?: Business): Draft {
  const category = business?.primaryCategory ?? 'gastronomia';
  const cover = business?.cover ?? defaultCoverForCategory(category);
  const suggestedGallery = getStockForCategory(category)
    .map((photo) => photo.src)
    .filter((src) => src !== cover)
    .slice(0, 3);
  return {
    name: business?.name ?? '',
    tagline: business?.tagline ?? '',
    description: business?.description ?? '',
    primaryCategory: category,
    subcategories: business ? [...business.subcategories] : [],
    regionId: business?.regionId ?? '',
    commune: business?.commune ?? '',
    brandColor: business?.brandColor ?? BRAND_COLORS[0].value,
    template: business?.template ?? 'clasica',
    hoursText: business
      ? business.hours.join('\n')
      : 'Lunes a viernes · 10:00 a 19:00\nSábado · 10:00 a 14:00',
    delivery: business ? [...business.delivery] : ['retiro', 'domicilio'],
    whatsapp: business?.whatsapp ?? '',
    email: business?.email ?? '',
    instagram: business?.socials.instagram ?? '',
    facebook: business?.socials.facebook ?? '',
    tiktok: business?.socials.tiktok ?? '',
    website: business?.socials.website ?? '',
    cover,
    gallery: business ? [...business.gallery] : suggestedGallery,
  };
}

export function BusinessWizardPage() {
  const { slug } = useParams<{ slug: string }>();
  const { state, currentUser, saveBusiness, saveProduct, deleteProduct, notify } = useApp();
  const navigate = useNavigate();

  const existing = slug ? state.businesses.find((business) => business.slug === slug) : undefined;
  const editable = existing && currentUser && existing.ownerId === currentUser.id ? existing : undefined;

  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<Draft>(() => makeInitialDraft(editable));
  const [products, setProducts] = useState<WizardProduct[]>(() =>
    editable
      ? state.products
          .filter((product) => product.businessId === editable.id)
          .map((product) => ({
            key: product.id,
            id: product.id,
            name: product.name,
            description: product.description,
            kind: product.kind,
            categoryId: product.categoryId,
            price: product.price,
            offerPrice: product.offerPrice,
            availability: product.availability,
            image: product.images[0] ?? editable.cover,
          }))
      : [],
  );
  const [productForm, setProductForm] = useState<ProductForm | null>(null);
  const [productError, setProductError] = useState('');

  const category = getCategory(draft.primaryCategory);
  const communes = useMemo(() => getRegion(draft.regionId)?.communes ?? [], [draft.regionId]);
  const stockPhotos = useMemo(() => getStockForCategory(draft.primaryCategory), [draft.primaryCategory]);

  if (!currentUser) {
    return (
      <div className={`container ${styles.page}`}>
        <header className={styles.head}>
          <span className={styles.kicker}>Editor de vitrina</span>
          <h1 className={styles.title}>Inicia sesión para crear tu vitrina</h1>
        </header>
        <div className={styles.guest}>
          <p>Para publicar un emprendimiento necesitas una cuenta. Puedes usar la cuenta demo para probar el editor.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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

  if (slug && !existing) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.guest}>
          <h1 className={styles.title}>No encontramos esa vitrina</h1>
          <p>El emprendimiento que intentas editar no existe o fue eliminado.</p>
          <Link to="/panel" className="btn btn-primary">
            <ArrowLeft size={17} aria-hidden="true" />
            Volver al panel
          </Link>
        </div>
      </div>
    );
  }

  if (existing && !editable) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.guest}>
          <h1 className={styles.title}>Esta vitrina no te pertenece</h1>
          <p>Solo la persona que creó el emprendimiento puede editarlo desde su cuenta.</p>
          <Link to="/panel" className="btn btn-primary">
            <ArrowLeft size={17} aria-hidden="true" />
            Volver al panel
          </Link>
        </div>
      </div>
    );
  }

  const userId = currentUser.id;

  function patchDraft(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function changeCategory(nextId: CategoryId) {
    if (nextId === draft.primaryCategory) return;
    const cover = defaultCoverForCategory(nextId);
    const gallery = getStockForCategory(nextId)
      .map((photo) => photo.src)
      .filter((src) => src !== cover)
      .slice(0, 3);
    setDraft((current) => ({
      ...current,
      primaryCategory: nextId,
      subcategories: [],
      cover,
      gallery,
    }));
  }

  function toggleSubcategory(value: string) {
    setDraft((current) => ({
      ...current,
      subcategories: current.subcategories.includes(value)
        ? current.subcategories.filter((item) => item !== value)
        : [...current.subcategories, value],
    }));
  }

  function toggleDelivery(value: DeliveryMethod) {
    setDraft((current) => ({
      ...current,
      delivery: current.delivery.includes(value)
        ? current.delivery.filter((item) => item !== value)
        : [...current.delivery, value],
    }));
  }

  function toggleGallery(src: string) {
    setDraft((current) => {
      if (current.gallery.includes(src)) {
        return { ...current, gallery: current.gallery.filter((item) => item !== src) };
      }
      if (current.gallery.length >= 4) return current;
      return { ...current, gallery: [...current.gallery, src] };
    });
  }

  function validateStep(target: number): string {
    if (target === 0) {
      if (draft.name.trim().length < 3) return 'Ingresa el nombre de tu emprendimiento (mínimo 3 caracteres).';
      if (draft.tagline.trim().length < 8) return 'Escribe una frase corta que describa tu propuesta (mínimo 8 caracteres).';
      if (draft.description.trim().length < 30) {
        return 'Cuenta la historia de tu emprendimiento con al menos 30 caracteres.';
      }
      if (!isValidRegion(draft.regionId)) return 'Selecciona la región donde atiendes.';
      if (!isValidLocation(draft.regionId, draft.commune)) return 'Selecciona tu comuna.';
    }
    if (target === 1) {
      if (draft.delivery.length === 0) return 'Elige al menos una forma de entrega.';
    }
    if (target === 2) {
      if (draft.whatsapp.trim() && !normalizeChilePhone(draft.whatsapp)) {
        return 'El WhatsApp debe ser un número chileno válido, por ejemplo +56 9 1234 5678.';
      }
      if (draft.email.trim() && !isValidEmail(draft.email)) {
        return 'Ingresa un correo electrónico válido o déjalo vacío.';
      }
      if (draft.instagram.trim() && normalizeSocialUrl('instagram', draft.instagram) === null) {
        return 'El usuario de Instagram no es válido. Usa un @usuario o la URL completa.';
      }
      if (draft.facebook.trim() && normalizeSocialUrl('facebook', draft.facebook) === null) {
        return 'El enlace de Facebook no es válido.';
      }
      if (draft.tiktok.trim() && normalizeSocialUrl('tiktok', draft.tiktok) === null) {
        return 'El usuario de TikTok no es válido.';
      }
      if (draft.website.trim() && normalizeWebsite(draft.website) === null) {
        return 'El sitio web no es válido. Ejemplo: miemprendimiento.cl';
      }
    }
    if (target === 3) {
      if (!draft.cover) return 'Elige una fotografía de portada.';
      if (!/^#[0-9a-fA-F]{6}$/.test(draft.brandColor)) return 'Elige un color de marca válido.';
    }
    return '';
  }

  function goNext() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setProductForm(null);
    setProductError('');
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBack() {
    setError('');
    setProductError('');
    setProductForm(null);
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openProductForm(product?: WizardProduct) {
    setProductError('');
    if (product) {
      setProductForm({
        key: product.key,
        name: product.name,
        description: product.description,
        kind: product.kind,
        price: String(product.price),
        offerPrice: product.offerPrice !== null ? String(product.offerPrice) : '',
        availability: product.availability,
        image: product.image,
      });
    } else {
      setProductForm({
        key: null,
        name: '',
        description: '',
        kind: 'producto',
        price: '',
        offerPrice: '',
        availability: 'disponible',
        image: stockPhotos[0]?.src ?? draft.cover,
      });
    }
  }

  function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!productForm) return;
    setProductError('');
    if (productForm.name.trim().length < 2) {
      setProductError('Ingresa un nombre de al menos 2 caracteres.');
      return;
    }
    if (productForm.description.trim().length < 10) {
      setProductError('Describe el producto o servicio con al menos 10 caracteres.');
      return;
    }
    const parsedPrices = parseProductPrices(productForm.price, productForm.offerPrice);
    if (!parsedPrices.ok) {
      setProductError(parsedPrices.error);
      return;
    }
    const { price, offerPrice } = parsedPrices;

    const entry: WizardProduct = {
      key: productForm.key ?? createId('draft-product'),
      id: productForm.key ? products.find((item) => item.key === productForm.key)?.id : undefined,
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      kind: productForm.kind,
      categoryId: draft.primaryCategory,
      price,
      offerPrice,
      availability: productForm.availability,
      image: productForm.image,
    };

    setProducts((current) => {
      const exists = productForm.key !== null && current.some((item) => item.key === productForm.key);
      if (exists) return current.map((item) => (item.key === productForm.key ? entry : item));
      return [...current, entry];
    });
    setProductForm(null);
  }

  function removeDraftProduct(key: string) {
    setProducts((current) => current.filter((item) => item.key !== key));
  }

  function handleFinish() {
    for (let index = 0; index < 4; index += 1) {
      const message = validateStep(index);
      if (message) {
        setStep(index);
        setError(message);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    const socials: SocialLinks = {};
    const instagram = normalizeSocialUrl('instagram', draft.instagram);
    if (instagram) socials.instagram = instagram;
    const facebook = normalizeSocialUrl('facebook', draft.facebook);
    if (facebook) socials.facebook = facebook;
    const tiktok = normalizeSocialUrl('tiktok', draft.tiktok);
    if (tiktok) socials.tiktok = tiktok;
    const website = normalizeWebsite(draft.website);
    if (website) socials.website = website;

    const businessSlug = existing
      ? existing.slug
      : uniqueSlug(draft.name, state.businesses.map((business) => business.slug));

    const business: Business = {
      id: existing?.id ?? createId('b'),
      slug: businessSlug,
      name: draft.name.trim(),
      tagline: draft.tagline.trim(),
      description: draft.description.trim(),
      primaryCategory: draft.primaryCategory,
      categories: [draft.primaryCategory],
      subcategories: draft.subcategories,
      regionId: draft.regionId,
      commune: draft.commune,
      cover: draft.cover,
      logo: existing?.logo,
      gallery: draft.gallery,
      brandColor: draft.brandColor,
      template: draft.template,
      hours: draft.hoursText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      delivery: draft.delivery,
      whatsapp: normalizeChilePhone(draft.whatsapp) ?? undefined,
      email: draft.email.trim() || undefined,
      socials,
      isNew: existing?.isNew ?? true,
      featured: existing?.featured ?? false,
      isDemo: existing?.isDemo ?? false,
      ownerId: existing?.ownerId ?? userId,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      stats: existing?.stats ?? { visits: 0, favorites: 0, contacts: 0 },
    };

    saveBusiness(business);

    if (existing) {
      const keptIds = new Set(products.map((item) => item.id).filter((id): id is string => Boolean(id)));
      for (const oldProduct of state.products.filter((item) => item.businessId === existing.id)) {
        if (!keptIds.has(oldProduct.id)) deleteProduct(oldProduct.id);
      }
    }

    for (const item of products) {
      const previous = item.id ? state.products.find((product) => product.id === item.id) : undefined;
      saveProduct({
        id: item.id ?? createId('p'),
        businessId: business.id,
        name: item.name,
        description: item.description,
        kind: item.kind,
        categoryId: item.categoryId,
        subcategory: previous?.subcategory,
        price: item.price,
        priceIsReference: previous?.priceIsReference ?? false,
        availability: item.availability,
        images: item.image ? [item.image] : previous?.images ?? [business.cover],
        featured: previous?.featured ?? false,
        offerPrice: item.offerPrice,
        offerText: previous?.offerText,
        createdAt: previous?.createdAt ?? new Date().toISOString(),
      });
    }

    notify(existing ? 'Actualizaste tu vitrina.' : '¡Tu vitrina ya está publicada!');
    navigate('/panel');
  }

  const isReview = step === STEPS.length - 1;

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.head}>
        <span className={styles.kicker}>{editable ? 'Editar vitrina' : 'Nueva vitrina'}</span>
        <h1 className={styles.title}>{editable ? `Editar ${editable.name}` : 'Crea tu vitrina paso a paso'}</h1>
        <p className={styles.subtitle}>
          Completa la información de tu emprendimiento. Puedes volver a editar todo lo que quieras después.
        </p>
      </header>

      <div className={styles.steps} role="group" aria-label="Pasos del editor">
        {STEPS.map((item, index) => {
          const done = index < step;
          const active = index === step;
          const className = active
            ? `${styles.step} ${styles.stepActive}`
            : done
              ? `${styles.step} ${styles.stepDone}`
              : styles.step;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'step' : undefined}
              className={className}
              onClick={() => {
                setStep(index);
                setError('');
                setProductError('');
                setProductForm(null);
              }}
            >
              <span className={styles.stepNum} aria-hidden="true">
                {done ? <Check size={14} /> : index + 1}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>

      <section className={styles.card} aria-live="polite">
        {step === 0 && (
          <>
            <div>
              <h2 className={styles.stepTitle}>Cuéntanos de tu negocio</h2>
              <p className={styles.stepHint}>Estos datos aparecen en tu vitrina y en los resultados de búsqueda.</p>
            </div>

            <div className={styles.grid}>
              <div className="field">
                <label className="field-label" htmlFor="wiz-name">
                  Nombre del emprendimiento
                </label>
                <input
                  id="wiz-name"
                  className="input"
                  value={draft.name}
                  onChange={(event) => patchDraft({ name: event.target.value })}
                  placeholder="Ej: Dulce Faro Repostería"
                  maxLength={70}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-tagline">
                  Frase corta
                </label>
                <input
                  id="wiz-tagline"
                  className="input"
                  value={draft.tagline}
                  onChange={(event) => patchDraft({ tagline: event.target.value })}
                  placeholder="Ej: Tortas artesanales hechas en Providencia"
                  maxLength={110}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-description">
                  Descripción
                </label>
                <textarea
                  id="wiz-description"
                  className="textarea"
                  value={draft.description}
                  onChange={(event) => patchDraft({ description: event.target.value })}
                  placeholder="Cuenta qué haces, cómo nació tu emprendimiento y qué te hace especial."
                  rows={5}
                />
                <span className="field-hint">Mínimo 30 caracteres. Se muestra en la sección «Sobre este emprendimiento».</span>
              </div>

              <div className={`${styles.grid} ${styles.grid2 ?? ''}`}>
                <div className="field">
                  <label className="field-label" htmlFor="wiz-category">
                    Categoría principal
                  </label>
                  <select
                    id="wiz-category"
                    className="select"
                    value={draft.primaryCategory}
                    onChange={(event) => changeCategory(event.target.value as CategoryId)}
                  >
                    {CATEGORIES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  <span className="field-hint">{category.description}</span>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="wiz-region">
                    Región
                  </label>
                  <select
                    id="wiz-region"
                    className="select"
                    value={draft.regionId}
                    onChange={(event) => patchDraft({ regionId: event.target.value, commune: '' })}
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
                  <label className="field-label" htmlFor="wiz-comuna">
                    Comuna
                  </label>
                  <select
                    id="wiz-comuna"
                    className="select"
                    value={draft.commune}
                    onChange={(event) => patchDraft({ commune: event.target.value })}
                    disabled={!draft.regionId}
                  >
                    <option value="">{draft.regionId ? 'Elige tu comuna' : 'Primero elige la región'}</option>
                    {communes.map((commune) => (
                      <option key={commune} value={commune}>
                        {commune}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <span className="field-label">Especialidades</span>
                <div className={styles.chips}>
                  {category.subcategories.map((sub) => {
                    const active = draft.subcategories.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        className={active ? 'chip chip-sm chip-active' : 'chip chip-sm'}
                        onClick={() => toggleSubcategory(sub)}
                        aria-pressed={active}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
                <span className="field-hint">Elige las que mejor describan lo que ofreces (opcional).</span>
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <h2 className={styles.stepTitle}>Entrega y horarios</h2>
              <p className={styles.stepHint}>Así sabrán tus clientes cómo y cuándo pueden comprarte.</p>
            </div>

            <div className={styles.grid}>
              <div className="field">
                <span className="field-label">Formas de entrega</span>
                <div className={styles.grid}>
                  {DELIVERY_OPTIONS.map((option) => (
                    <label key={option.id} className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={draft.delivery.includes(option.id)}
                        onChange={() => toggleDelivery(option.id)}
                      />
                      <span>
                        <strong>{option.label}</strong>
                        <small>{option.hint}</small>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-hours">
                  Horarios de atención
                </label>
                <textarea
                  id="wiz-hours"
                  className="textarea"
                  value={draft.hoursText}
                  onChange={(event) => patchDraft({ hoursText: event.target.value })}
                  placeholder={'Lunes a viernes · 10:00 a 19:00\nSábado · 10:00 a 14:00'}
                  rows={4}
                />
                <span className="field-hint">Escribe un horario por línea. Se mostrarán en tu vitrina.</span>
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <h2 className={styles.stepTitle}>Contacto y redes</h2>
              <p className={styles.stepHint}>
                Todos los canales son opcionales. El WhatsApp solo se muestra si ingresas un número chileno válido.
              </p>
            </div>

            <div className={`${styles.grid} ${styles.grid2 ?? ''}`}>
              <div className="field">
                <label className="field-label" htmlFor="wiz-whatsapp">
                  WhatsApp <span className="optional">(opcional)</span>
                </label>
                <input
                  id="wiz-whatsapp"
                  className="input"
                  inputMode="tel"
                  value={draft.whatsapp}
                  onChange={(event) => patchDraft({ whatsapp: event.target.value })}
                  placeholder="+56 9 1234 5678"
                />
                <span className="field-hint">Formato chileno: 9 dígitos que empiezan con 9, o +56 9 XXXX XXXX.</span>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-email">
                  Correo electrónico <span className="optional">(opcional)</span>
                </label>
                <input
                  id="wiz-email"
                  type="email"
                  className="input"
                  value={draft.email}
                  onChange={(event) => patchDraft({ email: event.target.value })}
                  placeholder="hola@miemprendimiento.cl"
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-instagram">
                  Instagram <span className="optional">(opcional)</span>
                </label>
                <input
                  id="wiz-instagram"
                  className="input"
                  value={draft.instagram}
                  onChange={(event) => patchDraft({ instagram: event.target.value })}
                  placeholder="@miemprendimiento"
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-facebook">
                  Facebook <span className="optional">(opcional)</span>
                </label>
                <input
                  id="wiz-facebook"
                  className="input"
                  value={draft.facebook}
                  onChange={(event) => patchDraft({ facebook: event.target.value })}
                  placeholder="facebook.com/miemprendimiento"
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-tiktok">
                  TikTok <span className="optional">(opcional)</span>
                </label>
                <input
                  id="wiz-tiktok"
                  className="input"
                  value={draft.tiktok}
                  onChange={(event) => patchDraft({ tiktok: event.target.value })}
                  placeholder="@miemprendimiento"
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="wiz-website">
                  Sitio web <span className="optional">(opcional)</span>
                </label>
                <input
                  id="wiz-website"
                  className="input"
                  value={draft.website}
                  onChange={(event) => patchDraft({ website: event.target.value })}
                  placeholder="miemprendimiento.cl"
                />
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className={styles.stepTitle}>Imágenes y estilo</h2>
              <p className={styles.stepHint}>
                Elige una portada y hasta cuatro fotos de galería del catálogo incluido. Luego podrás ajustar tu
                color de marca y plantilla.
              </p>
            </div>

            <div className="field">
              <span className="field-label">Portada</span>
              <div className={styles.stockGrid} role="group" aria-label="Elegir portada">
                {stockPhotos.map((photo) => {
                  const active = draft.cover === photo.src;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      className={active ? `${styles.stockOption} ${styles.stockOptionActive}` : styles.stockOption}
                      onClick={() => patchDraft({ cover: photo.src })}
                      aria-pressed={active}
                    >
                      <span className={styles.stockImg}>
                        <img
                          src={resolveImageSrc(photo.src)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={320}
                          height={240}
                        />
                      </span>
                      <span className={styles.stockLabel}>{photo.alt}</span>
                      {active && (
                        <span className={styles.checkMark} aria-hidden="true">
                          <Check size={14} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field">
              <span className="field-label">Galería ({draft.gallery.length}/4)</span>
              <div className={styles.stockGrid} role="group" aria-label="Elegir fotos de galería">
                {stockPhotos
                  .filter((photo) => photo.src !== draft.cover)
                  .map((photo) => {
                    const active = draft.gallery.includes(photo.src);
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        className={active ? `${styles.stockOption} ${styles.stockOptionActive}` : styles.stockOption}
                        onClick={() => toggleGallery(photo.src)}
                        aria-pressed={active}
                      >
                        <span className={styles.stockImg}>
                          <img
                          src={resolveImageSrc(photo.src)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width={320}
                          height={240}
                        />
                        </span>
                        <span className={styles.stockLabel}>{photo.alt}</span>
                        {active && (
                          <span className={styles.checkMark} aria-hidden="true">
                            <Check size={14} />
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
              <span className="field-hint">Toca las fotos para agregarlas o quitarlas de tu galería (máximo 4).</span>
            </div>

            <div className="field">
              <span className="field-label">Color de marca</span>
              <div className={styles.colorRow}>
                {BRAND_COLORS.map((preset) => {
                  const active = draft.brandColor.toLowerCase() === preset.value.toLowerCase();
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      className={active ? `${styles.swatch} ${styles.swatchActive}` : styles.swatch}
                      style={{ background: preset.value }}
                      onClick={() => patchDraft({ brandColor: preset.value })}
                      aria-label={`Color ${preset.name}`}
                      aria-pressed={active}
                      title={preset.name}
                    />
                  );
                })}
                <label className={styles.colorPicker}>
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(draft.brandColor) ? draft.brandColor : '#c9351d'}
                    onChange={(event) => patchDraft({ brandColor: event.target.value })}
                    aria-label="Color de marca personalizado"
                  />
                  Personalizado
                </label>
              </div>
            </div>

            <div className="field">
              <span className="field-label">Plantilla de vitrina</span>
              <div className={styles.templateGrid} role="group" aria-label="Elegir plantilla">
                {TEMPLATE_OPTIONS.map((option) => {
                  const active = draft.template === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={
                        active ? `${styles.templateCard} ${styles.templateActive}` : styles.templateCard
                      }
                      onClick={() => patchDraft({ template: option.id })}
                      aria-pressed={active}
                    >
                      <strong>{option.name}</strong>
                      <small>{option.description}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div>
              <h2 className={styles.stepTitle}>Productos y servicios</h2>
              <p className={styles.stepHint}>
                Agrega lo que vendes. Puedes publicar productos físicos o servicios; más adelante podrás editarlos
                desde el panel.
              </p>
            </div>

            {products.length > 0 ? (
              <div className={styles.productDraftList}>
                {products.map((item) => (
                  <div key={item.key} className={styles.productDraftRow}>
                    <div className={styles.productDraftThumb}>
                      <img
                        src={resolveImageSrc(item.image || draft.cover)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={96}
                        height={96}
                      />
                    </div>
                    <div className={styles.productDraftInfo}>
                      <span className={styles.productDraftName}>{item.name}</span>
                      <span className={styles.productDraftMeta}>
                        {PRODUCT_KIND_LABELS[item.kind]} ·{' '}
                        {item.offerPrice !== null
                          ? `${formatCLP(item.offerPrice)} (antes ${formatCLP(item.price)})`
                          : formatCLP(item.price)}{' '}
                        · {AVAILABILITY_LABELS[item.availability]}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => openProductForm(item)}
                        aria-label={`Editar ${item.name}`}
                      >
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => removeDraftProduct(item.key)}
                        aria-label={`Quitar ${item.name}`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="field-hint">Aún no has agregado productos. Puedes hacerlo ahora o después desde el panel.</p>
            )}

            {productForm ? (
              <form className={styles.productEditor} onSubmit={handleProductSubmit}>
                <h4>{productForm.key ? 'Editar producto o servicio' : 'Nuevo producto o servicio'}</h4>
                <div className={`${styles.grid} ${styles.grid2 ?? ''}`}>
                  <div className="field">
                    <label className="field-label" htmlFor="wiz-prod-name">
                      Nombre
                    </label>
                    <input
                      id="wiz-prod-name"
                      className="input"
                      value={productForm.name}
                      onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
                      placeholder="Ej: Torta de chocolate sin azúcar"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="wiz-prod-kind">
                      Tipo
                    </label>
                    <select
                      id="wiz-prod-kind"
                      className="select"
                      value={productForm.kind}
                      onChange={(event) =>
                        setProductForm({ ...productForm, kind: event.target.value as ProductKind })
                      }
                    >
                      <option value="producto">Producto</option>
                      <option value="servicio">Servicio</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="wiz-prod-price">
                      Precio normal (CLP)
                    </label>
                    <input
                      id="wiz-prod-price"
                      className="input"
                      inputMode="numeric"
                      value={productForm.price}
                      onChange={(event) =>
                        setProductForm({ ...productForm, price: event.target.value.replace(/[^\d]/g, '') })
                      }
                      placeholder="18900"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="wiz-prod-offer">
                      Precio de oferta <span className="optional">(opcional)</span>
                    </label>
                    <input
                      id="wiz-prod-offer"
                      className="input"
                      inputMode="numeric"
                      value={productForm.offerPrice}
                      onChange={(event) =>
                        setProductForm({ ...productForm, offerPrice: event.target.value.replace(/[^\d]/g, '') })
                      }
                      placeholder="15900"
                    />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="wiz-prod-availability">
                      Disponibilidad
                    </label>
                    <select
                      id="wiz-prod-availability"
                      className="select"
                      value={productForm.availability}
                      onChange={(event) =>
                        setProductForm({ ...productForm, availability: event.target.value as Availability })
                      }
                    >
                      {AVAILABILITY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {AVAILABILITY_LABELS[option]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="wiz-prod-image">
                      Fotografía
                    </label>
                    <select
                      id="wiz-prod-image"
                      className="select"
                      value={productForm.image}
                      onChange={(event) => setProductForm({ ...productForm, image: event.target.value })}
                    >
                      {productForm.image &&
                        !stockPhotos.some((photo) => photo.src === productForm.image) && (
                          <option value={productForm.image}>Imagen actual</option>
                        )}
                      {stockPhotos.map((photo) => (
                        <option key={photo.id} value={photo.src}>
                          {photo.alt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field span-full">
                    <label className="field-label" htmlFor="wiz-prod-desc">
                      Descripción
                    </label>
                    <textarea
                      id="wiz-prod-desc"
                      className="textarea"
                      value={productForm.description}
                      onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
                      placeholder="Ingredientes, tamaño, qué incluye o condiciones del servicio."
                      rows={3}
                    />
                  </div>
                </div>
                {productError && (
                  <p className="field-error" role="alert">
                    <CircleAlert size={15} aria-hidden="true" />
                    {productError}
                  </p>
                )}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    {productForm.key ? 'Guardar producto' : 'Agregar a mi catálogo'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setProductForm(null);
                      setProductError('');
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <button type="button" className="btn btn-outline" onClick={() => openProductForm()}>
                  <Plus size={17} aria-hidden="true" />
                  Agregar producto o servicio
                </button>
              </div>
            )}
          </>
        )}

        {isReview && (
          <>
            <div>
              <h2 className={styles.stepTitle}>Revisa tu vitrina antes de publicar</h2>
              <p className={styles.stepHint}>
                Si todo se ve bien, publica tu vitrina. Podrás editar cualquier detalle más tarde.
              </p>
            </div>

            <div className={styles.review}>
              <div className={styles.reviewCover}>
                <img
                  src={resolveImageSrc(draft.cover)}
                  alt="Portada de tu vitrina"
                  decoding="async"
                  width={600}
                  height={450}
                />
              </div>
              <div className={styles.reviewBody}>
                <div className={styles.chips}>
                  <span className="badge badge-brand">{category.name}</span>
                  {draft.delivery.map((method) => (
                    <span key={method} className="badge badge-neutral">
                      {DELIVERY_LABELS[method]}
                    </span>
                  ))}
                </div>
                <h3 style={{ fontSize: '1.5rem' }}>{draft.name || 'Nombre de tu emprendimiento'}</h3>
                <p style={{ color: 'var(--ink-2)' }}>{draft.tagline}</p>

                <dl className={styles.reviewList}>
                  <div className={styles.reviewRow}>
                    <dt>Ubicación</dt>
                    <dd>
                      {draft.commune && draft.regionId
                        ? `${draft.commune}, ${getRegion(draft.regionId)?.name ?? ''}`
                        : 'Sin definir'}
                    </dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Categoría</dt>
                    <dd>{category.name}</dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Especialidades</dt>
                    <dd>{draft.subcategories.length > 0 ? draft.subcategories.join(', ') : 'Sin seleccionar'}</dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>WhatsApp</dt>
                    <dd>{draft.whatsapp.trim() || 'No informado'}</dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Correo</dt>
                    <dd>{draft.email.trim() || 'No informado'}</dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Redes</dt>
                    <dd>
                      {[draft.instagram, draft.facebook, draft.tiktok, draft.website].filter((value) => value.trim())
                        .length > 0
                        ? [draft.instagram, draft.facebook, draft.tiktok, draft.website]
                            .filter((value) => value.trim())
                            .join(' · ')
                        : 'Sin redes informadas'}
                    </dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Horarios</dt>
                    <dd style={{ whiteSpace: 'pre-line' }}>{draft.hoursText.trim() || 'Por confirmar'}</dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Galería</dt>
                    <dd>{draft.gallery.length > 0 ? `${draft.gallery.length} fotos seleccionadas` : 'Sin fotos'}</dd>
                  </div>
                  <div className={styles.reviewRow}>
                    <dt>Catálogo</dt>
                    <dd>
                      {products.length > 0
                        ? `${products.length} ${products.length === 1 ? 'publicación' : 'publicaciones'}`
                        : 'Sin productos todavía'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </>
        )}

        {error && (
          <p className={styles.error} role="alert">
            <CircleAlert size={17} aria-hidden="true" />
            {error}
          </p>
        )}

        <div className={styles.nav}>
          <button type="button" className="btn btn-secondary" onClick={goBack} disabled={step === 0}>
            <ArrowLeft size={17} aria-hidden="true" />
            Anterior
          </button>
          <div className={styles.navRight}>
            <Link to="/panel" className="btn btn-ghost">
              Cancelar
            </Link>
            {isReview ? (
              <button type="button" className="btn btn-primary" onClick={handleFinish}>
                <Check size={18} aria-hidden="true" />
                {editable ? 'Guardar cambios' : 'Publicar mi vitrina'}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={goNext}>
                Siguiente
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
