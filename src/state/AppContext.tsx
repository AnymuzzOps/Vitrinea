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
import { createInitialState, catalogueBusiness } from '../data/seed';
import { fetchCatalog } from '../services/publications';
import { loadState, saveState } from '../services/storage';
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

  // Shared catalogue, independent from device-local preferences.
  useEffect(() => {
    if(initialState || import.meta.env.MODE==='test') return;
    const controller=new AbortController();
    fetchCatalog(controller.signal).then(entries=>{
      for(const entry of entries){
        const existing=createInitialState().businesses.find(b=>b.id==='ig-'+entry.handle);
        const record=catalogueBusiness(entry);
        dispatch({type:'SAVE_BUSINESS',business:{...record,cover:entry.cover||existing?.cover||record.cover,logo:entry.logo||existing?.logo,gallery:entry.gallery?.length?entry.gallery:existing?.gallery||[]}});
      }
    }).catch(()=>{ /* static published catalogue remains available during a network outage */ });
    return ()=>controller.abort();
  }, [initialState]);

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

  // Authentication and catalogue writes are mediated by GitHub, not a simulated browser session.
  const authUnavailable = (): AuthResult => ({ ok: false, error: 'Usa Publicar para inscribir tu emprendimiento.' });
  const login = useCallback((_email: string, _password: string): AuthResult => authUnavailable(), []);
  const loginWithGoogle = useCallback((): AuthResult => authUnavailable(), []);
  const loginDemo = useCallback(() => notify('El modo de demostración está deshabilitado.', 'info'), [notify]);
  const register = useCallback((_input: RegisterInput): AuthResult => authUnavailable(), []);
  const logout = useCallback(() => dispatch({ type: 'LOGOUT' }), []);
  const updateProfile = useCallback((_input: ProfileInput): AuthResult => authUnavailable(), []);
  const saveBusiness = useCallback((_business: Business) => notify('Publica desde el formulario de inscripción.', 'info'), [notify]);
  const deleteBusiness = useCallback((_id: string) => notify('La gestión del catálogo corresponde al administrador de Vitrinea.', 'info'), [notify]);
  const saveProduct = useCallback((_product: Product) => notify('La gestión del catálogo corresponde al administrador de Vitrinea.', 'info'), [notify]);
  const deleteProduct = useCallback((_id: string) => notify('La gestión del catálogo corresponde al administrador de Vitrinea.', 'info'), [notify]);
  const recordStat = useCallback(
    (businessId: string, kind: StatKind) => dispatch({ type: 'ADD_STAT', businessId, kind }),
    [],
  );
  const resetData = useCallback(() => {
    dispatch({ type: 'RESET_DATA' });
    notify('Preferencias restablecidas.', 'info');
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
