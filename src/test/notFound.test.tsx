import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { AppProvider } from '../state/AppContext';
import { createInitialState } from '../data/seed';

describe('ruta 404 con HashRouter', () => {
  beforeEach(() => {
    window.location.hash = '#/ruta-que-no-existe';
  });

  it('muestra la página 404 y un enlace para volver al inicio', async () => {
    render(
      <AppProvider initialState={createInitialState()}>
        <App />
      </AppProvider>,
    );

    expect(await screen.findByRole('heading', { name: /esta página no existe/i })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: /ir al inicio/i })).toHaveAttribute('href', '#/');
    expect(main.getByRole('link', { name: /^explorar$/i })).toHaveAttribute('href', '#/explorar');
  });
});
