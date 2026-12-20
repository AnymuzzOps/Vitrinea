import { describe, expect, it } from 'vitest';
import { clearState, loadState, sanitizeState, saveState } from './storage';
import { createInitialState } from '../data/seed';
import { IDENTITY } from '../config/identity';

describe('persistencia en localStorage', () => {
  it('guarda y recupera el estado correctamente', () => {
    const state = createInitialState();
    state.favorites = ['b01', 'b02'];
    state.followed = ['b03'];
    state.preferences.theme = 'dark';

    expect(saveState(state)).toBe(true);
    const loaded = loadState();
    expect(loaded).not.toBeNull();
    expect(loaded?.favorites).toEqual(['b01', 'b02']);
    expect(loaded?.followed).toEqual(['b03']);
    expect(loaded?.preferences.theme).toBe('dark');
    expect(loaded?.businesses.length).toBeGreaterThan(0);
    expect(loaded?.businesses.some((business) => business.id === 'b01')).toBe(true);
    expect(loaded?.products.length).toBeGreaterThan(0);
  });

  it('devuelve null cuando no existe la clave almacenada', () => {
    expect(localStorage.getItem(IDENTITY.storageKey)).toBeNull();
    expect(loadState()).toBeNull();
  });

  it('devuelve null ante JSON corrupto sin lanzar errores', () => {
    localStorage.setItem(IDENTITY.storageKey, '{ esto no es json válido');
    expect(() => loadState()).not.toThrow();
    expect(loadState()).toBeNull();
  });

  it('devuelve null cuando faltan colecciones obligatorias (estado incompleto)', () => {
    localStorage.setItem(
      IDENTITY.storageKey,
      JSON.stringify({ version: IDENTITY.stateVersion, users: [], businesses: [] }),
    );
    expect(loadState()).toBeNull();
    expect(sanitizeState({ version: IDENTITY.stateVersion, businesses: [], products: [], users: [] })).toBeNull();
  });

  it('un estado sin emprendimientos cae a los datos semilla', () => {
    const emptyState = {
      version: IDENTITY.stateVersion,
      users: [],
      currentUserId: null,
      businesses: [],
      products: [],
      favorites: [],
      followed: [],
      preferences: { regionId: null, commune: null, theme: 'light', interests: [] },
      stats: {},
    };
    localStorage.setItem(IDENTITY.storageKey, JSON.stringify(emptyState));
    expect(loadState()).toBeNull();
    expect(createInitialState().businesses.length).toBeGreaterThan(0);
  });

  it('descarta referencias inválidas y campos desconocidos al sanitizar', () => {
    const state = createInitialState();
    const raw = {
      ...state,
      favorites: ['b01', 'no-existe'],
      password: 'no-debe-persistir',
    };
    const sanitized = sanitizeState(raw);
    expect(sanitized?.favorites).toEqual(['b01']);
    expect(sanitized && 'password' in sanitized).toBe(false);
  });

  it('clearState elimina la clave almacenada', () => {
    expect(saveState(createInitialState())).toBe(true);
    expect(clearState()).toBe(true);
    expect(localStorage.getItem(IDENTITY.storageKey)).toBeNull();
  });
});
