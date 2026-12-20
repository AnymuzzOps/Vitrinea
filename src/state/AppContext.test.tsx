import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppProvider, useApp } from './AppContext';
import { IDENTITY } from '../config/identity';

function StateProbe() {
  const { state } = useApp();
  return <output data-testid="probe">{`${state.businesses.length}:${state.favorites.join(',')}`}</output>;
}

describe('hidratación de AppProvider', () => {
  it('cae a los datos semilla cuando localStorage tiene JSON corrupto', () => {
    localStorage.setItem(IDENTITY.storageKey, '{{{corrupto');
    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    );
    const [count] = (screen.getByTestId('probe').textContent ?? '').split(':');
    expect(Number(count)).toBeGreaterThan(0);
  });

  it('cae a los datos semilla cuando el estado guardado no tiene emprendimientos', () => {
    localStorage.setItem(
      IDENTITY.storageKey,
      JSON.stringify({
        version: IDENTITY.stateVersion,
        users: [],
        currentUserId: null,
        businesses: [],
        products: [],
        favorites: [],
        followed: [],
        preferences: { regionId: null, commune: null, theme: 'light', interests: [] },
        stats: {},
      }),
    );
    render(
      <AppProvider>
        <StateProbe />
      </AppProvider>,
    );
    const [count] = (screen.getByTestId('probe').textContent ?? '').split(':');
    expect(Number(count)).toBeGreaterThan(0);
  });
});
