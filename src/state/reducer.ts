import { isCategoryId } from '../config/categories';
import { isValidLocation, isValidRegion } from '../config/chile';
import { createInitialState } from '../data/seed';
import type {
  AppState,
  Business,
  CategoryId,
  LocalStats,
  Product,
  Theme,
  User,
} from '../types';

export type StatKind = keyof LocalStats;

export type AppAction =
  | { type: 'SET_THEME'; theme: Theme }
  | { type: 'SET_LOCATION'; regionId: string | null; commune: string | null }
  | { type: 'SET_INTERESTS'; interests: CategoryId[] }
  | { type: 'TOGGLE_FAVORITE'; businessId: string }
  | { type: 'TOGGLE_FOLLOW'; businessId: string }
  | { type: 'LOGIN'; userId: string }
  | { type: 'LOGOUT' }
  | { type: 'UPSERT_USER'; user: User; makeCurrent?: boolean }
  | { type: 'ADD_STAT'; businessId: string; kind: StatKind }
  | { type: 'SAVE_BUSINESS'; business: Business }
  | { type: 'DELETE_BUSINESS'; businessId: string }
  | { type: 'SAVE_PRODUCT'; product: Product }
  | { type: 'DELETE_PRODUCT'; productId: string }
  | { type: 'RESET_DATA' };

/** Reduce puro y testeable de la aplicación. */
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, preferences: { ...state.preferences, theme: action.theme } };

    case 'SET_LOCATION': {
      if (action.regionId === null) {
        return { ...state, preferences: { ...state.preferences, regionId: null, commune: null } };
      }
      if (!isValidRegion(action.regionId)) return state;
      const commune =
        action.commune && isValidLocation(action.regionId, action.commune) ? action.commune : null;
      return { ...state, preferences: { ...state.preferences, regionId: action.regionId, commune } };
    }

    case 'SET_INTERESTS': {
      const interests = Array.from(new Set(action.interests.filter(isCategoryId)));
      return { ...state, preferences: { ...state.preferences, interests } };
    }

    case 'TOGGLE_FAVORITE': {
      if (!state.businesses.some((business) => business.id === action.businessId)) return state;
      const exists = state.favorites.includes(action.businessId);
      return {
        ...state,
        favorites: exists
          ? state.favorites.filter((id) => id !== action.businessId)
          : [...state.favorites, action.businessId],
      };
    }

    case 'TOGGLE_FOLLOW': {
      if (!state.businesses.some((business) => business.id === action.businessId)) return state;
      const exists = state.followed.includes(action.businessId);
      return {
        ...state,
        followed: exists
          ? state.followed.filter((id) => id !== action.businessId)
          : [...state.followed, action.businessId],
      };
    }

    case 'LOGIN': {
      if (!state.users.some((user) => user.id === action.userId)) return state;
      return { ...state, currentUserId: action.userId };
    }

    case 'LOGOUT':
      return { ...state, currentUserId: null };

    case 'UPSERT_USER': {
      const exists = state.users.some((user) => user.id === action.user.id);
      const users = exists
        ? state.users.map((user) => (user.id === action.user.id ? action.user : user))
        : [...state.users, action.user];
      return {
        ...state,
        users,
        currentUserId: action.makeCurrent ? action.user.id : state.currentUserId,
      };
    }

    case 'ADD_STAT': {
      if (!state.businesses.some((business) => business.id === action.businessId)) return state;
      const current = state.stats[action.businessId] ?? { visits: 0, contacts: 0, shares: 0 };
      return {
        ...state,
        stats: {
          ...state.stats,
          [action.businessId]: { ...current, [action.kind]: current[action.kind] + 1 },
        },
      };
    }

    case 'SAVE_BUSINESS': {
      const exists = state.businesses.some((business) => business.id === action.business.id);
      return {
        ...state,
        businesses: exists
          ? state.businesses.map((business) =>
              business.id === action.business.id ? action.business : business,
            )
          : [...state.businesses, action.business],
      };
    }

    case 'DELETE_BUSINESS': {
      if (!state.businesses.some((business) => business.id === action.businessId)) return state;
      const stats = { ...state.stats };
      delete stats[action.businessId];
      return {
        ...state,
        businesses: state.businesses.filter((business) => business.id !== action.businessId),
        products: state.products.filter((product) => product.businessId !== action.businessId),
        favorites: state.favorites.filter((id) => id !== action.businessId),
        followed: state.followed.filter((id) => id !== action.businessId),
        stats,
      };
    }

    case 'SAVE_PRODUCT': {
      if (!state.businesses.some((business) => business.id === action.product.businessId)) return state;
      const exists = state.products.some((product) => product.id === action.product.id);
      return {
        ...state,
        products: exists
          ? state.products.map((product) => (product.id === action.product.id ? action.product : product))
          : [...state.products, action.product],
      };
    }

    case 'DELETE_PRODUCT':
      return { ...state, products: state.products.filter((product) => product.id !== action.productId) };

    case 'RESET_DATA': {
      const fresh = createInitialState();
      return { ...fresh, preferences: { ...fresh.preferences, theme: state.preferences.theme } };
    }

    default:
      return state;
  }
}
