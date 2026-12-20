import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createId } from '../utils/slug';
import { createInitialState, DEMO_USER } from '../data/seed';
import { loadState, saveState } from '../services/storage';
import { isValidLocation } from '../config/chile';
import type {
  AppState,
  Business,
  CategoryId,
  MessageTone,
  Product,
  Theme,
  ToastMessage,
  User,
} from '../types';
import { isValidEmail, normalizeEmail } from '../utils/validation';
import { appReducer, type StatKind } from './reducer';

export type AuthResult = { ok: true } | { ok: false; error: string };

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  regionId?: string | null;
  commune?: string | null;
  interests?: CategoryId[];
}

export interface ProfileInput {
  name: string;
  regionId: string | null;
  commune: string | null;
}

interface AppContextValue {
  state: AppState;
  currentUser: User | null;
  theme: Theme;
  toasts: ToastMessage[];
  notify: (message: string, tone?: MessageTone) => void;
  dismissToast: (id: string) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setLocation: (regionId: string | null, commune: string | null) => void;
  setInterests: (interests: CategoryId[]) => void;
  toggleFavorite: (businessId: string) => boolean;
  toggleFollow: (businessId: string) => boolean;
  isFavorite: (businessId: string) => boolean;
  isFollowed: (businessId: string) => boolean;
  login: (email: string, password: string) => AuthResult;
  loginWithGoogle: () => AuthResult;
  loginDemo: () => void;
  register: (input: RegisterInput) => AuthResult;
  logout: () => void;
  updateProfile: (input: ProfileInput) => AuthResult;
  saveBusiness: (business: Business) => void;
  deleteBusiness: (businessId: string) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  recordStat: (businessId: string, kind: StatKind) => void;
  resetData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const GOOGLE_DEMO_EMAIL = 'sofia.google@vitrinea.example';

function resolveInitialState(provided?: AppState): AppState {
  if (provided) return provided;
  const stored = loadState();
  if (stored) return stored;
  // Sin preferencia guardada, el tema inicial siempre es claro (createInitialState).
  return createInitialState();
}

export function AppProvider({ children, initialState }: { children: ReactNode; initialState?: AppState }) {
  const [state, dispatch] = useReducer(appReducer, initialState, resolveInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timers = useRef<number[]>([]);
  const warnedStorage = useRef(false);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: MessageTone = 'success') => {
      const id = createId('toast');
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      const timer = window.setTimeout(() => {
        timers.current = timers.current.filter((item) => item !== timer);
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 3800);
      timers.current.push(timer);
    },
    [],
  );

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
    };
  }, []);

  // Aplica el tema al documento y al color de barra del navegador.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = state.preferences.theme;
    root.style.colorScheme = state.preferences.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', state.preferences.theme === 'dark' ? '#131210' : '#C9351D');
    }
  }, [state.preferences.theme]);

  // Persistencia local con validación previa al cargar (ver services/storage.ts).
  useEffect(() => {
    const ok = saveState(state);
    if (!ok && !warnedStorage.current) {
      warnedStorage.current = true;
      notify('Tu navegador bloqueó el almacenamiento local. Los cambios no se guardarán al cerrar la pestaña.', 'error');
    }
  }, [state, notify]);

  const currentUser = useMemo(
    () => state.users.find((user) => user.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const setTheme = useCallback((theme: Theme) => dispatch({ type: 'SET_THEME', theme }), []);
  const toggleTheme = useCallback(() => {
    dispatch({ type: 'SET_THEME', theme: state.preferences.theme === 'dark' ? 'light' : 'dark' });
  }, [state.preferences.theme]);

  const setLocation = useCallback((regionId: string | null, commune: string | null) => {
    dispatch({ type: 'SET_LOCATION', regionId, commune });
  }, []);

  const setInterests = useCallback((interests: CategoryId[]) => {
    dispatch({ type: 'SET_INTERESTS', interests });
  }, []);

  const isFavorite = useCallback(
    (businessId: string) => state.favorites.includes(businessId),
    [state.favorites],
  );
  const isFollowed = useCallback(
    (businessId: string) => state.followed.includes(businessId),
    [state.followed],
  );

  const toggleFavorite = useCallback(
    (businessId: string): boolean => {
      const business = state.businesses.find((item) => item.id === businessId);
      if (!business) return false;
      const willBeFavorite = !state.favorites.includes(businessId);
      dispatch({ type: 'TOGGLE_FAVORITE', businessId });
      notify(
        willBeFavorite ? `Guardaste ${business.name} en tus favoritos.` : `Quitaste ${business.name} de tus favoritos.`,
        willBeFavorite ? 'success' : 'info',
      );
      return willBeFavorite;
    },
    [state.businesses, state.favorites, notify],
  );

  const toggleFollow = useCallback(
    (businessId: string): boolean => {
      const business = state.businesses.find((item) => item.id === businessId);
      if (!business) return false;
      const willFollow = !state.followed.includes(businessId);
      dispatch({ type: 'TOGGLE_FOLLOW', businessId });
      notify(
        willFollow ? `Ahora sigues a ${business.name}.` : `Dejaste de seguir a ${business.name}.`,
        willFollow ? 'success' : 'info',
      );
      return willFollow;
    },
    [state.businesses, state.followed, notify],
  );

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = normalizeEmail(email);
      if (!isValidEmail(normalized)) {
        return { ok: false, error: 'Ingresa un correo electrónico válido.' };
      }
      if (typeof password !== 'string' || password.length < 4) {
        return { ok: false, error: 'Ingresa tu contraseña (mínimo 4 caracteres).' };
      }
      const user = state.users.find((item) => item.email === normalized);
      if (!user) {
        return { ok: false, error: 'No encontramos una cuenta con ese correo. Puedes crear una en pocos pasos.' };
      }
      // La contraseña solo se usa como gesto simulado: nunca se guarda ni se compara con datos almacenados.
      dispatch({ type: 'LOGIN', userId: user.id });
      notify(`¡Hola de nuevo, ${user.name.split(' ')[0]}!`);
      return { ok: true };
    },
    [state.users, notify],
  );

  const loginDemo = useCallback(() => {
    dispatch({ type: 'LOGIN', userId: DEMO_USER.id });
    notify('Sesión de demostración iniciada. Puedes explorar el panel de Dulce Faro.');
  }, [notify]);

  const loginWithGoogle = useCallback((): AuthResult => {
    const existing = state.users.find((item) => item.email === GOOGLE_DEMO_EMAIL);
    if (existing) {
      dispatch({ type: 'LOGIN', userId: existing.id });
      notify('Continuaste con Google (simulado).');
      return { ok: true };
    }
    const user: User = {
      id: 'user-google-demo',
      name: 'Sofía Martínez',
      email: GOOGLE_DEMO_EMAIL,
      provider: 'google',
      regionId: null,
      commune: null,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'UPSERT_USER', user, makeCurrent: true });
    notify('Continuaste con Google (simulado). Tu cuenta quedó creada.');
    return { ok: true };
  }, [state.users, notify]);

  const register = useCallback(
    (input: RegisterInput): AuthResult => {
      const name = input.name.trim();
      const normalized = normalizeEmail(input.email);
      if (name.length < 2) return { ok: false, error: 'Ingresa tu nombre (mínimo 2 caracteres).' };
      if (!isValidEmail(normalized)) return { ok: false, error: 'Ingresa un correo electrónico válido.' };
      if (typeof input.password !== 'string' || input.password.length < 6) {
        return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
      }
      if (state.users.some((user) => user.email === normalized)) {
        return { ok: false, error: 'Ya existe una cuenta con ese correo. Intenta iniciar sesión.' };
      }
      const regionId = input.regionId ?? null;
      const commune = regionId && input.commune && isValidLocation(regionId, input.commune) ? input.commune : null;
      const user: User = {
        id: createId('user'),
        name,
        email: normalized,
        provider: 'email',
        regionId,
        commune,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'UPSERT_USER', user, makeCurrent: true });
      if (regionId) dispatch({ type: 'SET_LOCATION', regionId, commune });
      if (input.interests && input.interests.length > 0) {
        dispatch({ type: 'SET_INTERESTS', interests: input.interests });
      }
      notify(`¡Bienvenida/o a Vitrinea, ${name.split(' ')[0]}!`);
      return { ok: true };
    },
    [state.users, notify],
  );

  const logout = useCallback(() => {
    dispatch({ type: 'LOGOUT' });
    notify('Cerraste sesión. Puedes seguir explorando sin registrarte.', 'info');
  }, [notify]);

  const updateProfile = useCallback(
    (input: ProfileInput): AuthResult => {
      if (!currentUser) return { ok: false, error: 'Debes iniciar sesión.' };
      const name = input.name.trim();
      if (name.length < 2) return { ok: false, error: 'Ingresa tu nombre (mínimo 2 caracteres).' };
      const validRegion =
        input.regionId && input.commune && isValidLocation(input.regionId, input.commune)
          ? input.regionId
          : null;
      const commune = validRegion ? input.commune : null;
      dispatch({ type: 'UPSERT_USER', user: { ...currentUser, name, regionId: validRegion, commune } });
      notify('Tus datos se actualizaron.');
      return { ok: true };
    },
    [currentUser, notify],
  );

  const saveBusiness = useCallback((business: Business) => dispatch({ type: 'SAVE_BUSINESS', business }), []);
  const deleteBusiness = useCallback((businessId: string) => dispatch({ type: 'DELETE_BUSINESS', businessId }), []);
  const saveProduct = useCallback((product: Product) => dispatch({ type: 'SAVE_PRODUCT', product }), []);
  const deleteProduct = useCallback((productId: string) => dispatch({ type: 'DELETE_PRODUCT', productId }), []);
  const recordStat = useCallback(
    (businessId: string, kind: StatKind) => dispatch({ type: 'ADD_STAT', businessId, kind }),
    [],
  );
  const resetData = useCallback(() => {
    dispatch({ type: 'RESET_DATA' });
    notify('Datos de demostración restablecidos.', 'info');
  }, [notify]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      currentUser,
      theme: state.preferences.theme,
      toasts,
      notify,
      dismissToast,
      setTheme,
      toggleTheme,
      setLocation,
      setInterests,
      toggleFavorite,
      toggleFollow,
      isFavorite,
      isFollowed,
      login,
      loginWithGoogle,
      loginDemo,
      register,
      logout,
      updateProfile,
      saveBusiness,
      deleteBusiness,
      saveProduct,
      deleteProduct,
      recordStat,
      resetData,
    }),
    [
      state,
      currentUser,
      toasts,
      notify,
      dismissToast,
      setTheme,
      toggleTheme,
      setLocation,
      setInterests,
      toggleFavorite,
      toggleFollow,
      isFavorite,
      isFollowed,
      login,
      loginWithGoogle,
      loginDemo,
      register,
      logout,
      updateProfile,
      saveBusiness,
      deleteBusiness,
      saveProduct,
      deleteProduct,
      recordStat,
      resetData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp debe usarse dentro de AppProvider');
  return context;
}
