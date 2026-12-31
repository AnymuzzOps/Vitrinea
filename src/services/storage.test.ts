import { describe, expect, it } from 'vitest';
import { clearState, loadState, sanitizeState, saveState } from './storage';
import { createInitialState } from '../data/seed';
import { IDENTITY } from '../config/identity';

describe('catálogo público y preferencias locales',()=>{
  it('publica BCM IA y no contiene usuarios ni productos ficticios',()=>{
    const state=createInitialState();
    expect(state.businesses.some(b=>b.socials.instagram==='https://www.instagram.com/ia.bcm/')).toBe(true);
    expect(state.businesses.every(b=>!b.isDemo)).toBe(true);
    expect(state.users).toEqual([]);expect(state.products).toEqual([]);
  });
  it('persiste solo preferencias y favoritos; respeta la fuente canónica',()=>{
    const state=createInitialState();const id=state.businesses[0].id;
    state.favorites=[id];state.followed=[id];state.preferences.theme='dark';
    expect(saveState(state)).toBe(true);
    const raw=JSON.parse(localStorage.getItem(IDENTITY.storageKey)!);
    expect(raw.businesses).toBeUndefined();expect(raw.users).toBeUndefined();
    expect(loadState()?.favorites).toEqual([id]);expect(loadState()?.preferences.theme).toBe('dark');
  });
  it('ignora negocios, cuentas y filtros inválidos introducidos en el navegador',()=>{
    const state=sanitizeState({version:IDENTITY.stateVersion,businesses:[{id:'fake'}],users:[{id:'fake'}],favorites:['fake'],preferences:{theme:'bogus'}});
    expect(state?.businesses.some(b=>b.id==='fake')).toBe(false);expect(state?.users).toEqual([]);expect(state?.favorites).toEqual([]);expect(state?.preferences.theme).toBe('light');
  });
  it('maneja localStorage vacío o corrupto',()=>{
    expect(loadState()).toBeNull();localStorage.setItem(IDENTITY.storageKey,'{mal');expect(loadState()).toBeNull();
    expect(clearState()).toBe(true);expect(loadState()).toBeNull();
  });
});
