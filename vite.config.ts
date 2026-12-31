import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/**
 * Calcula la ruta base pública de la app.
 * - En GitHub Actions usa el nombre del repositorio como subruta (GitHub Pages de proyecto).
 * - Si el repositorio es `<usuario>.github.io`, la base es la raíz.
 * - Permite sobreescribir con VITE_BASE_PATH para despliegues personalizados.
 */
export function resolveBasePath(env: NodeJS.ProcessEnv = process.env): string {
  const override = env.VITE_BASE_PATH?.trim();
  if (override) {
    if (override === '/') return '/';
    return `/${override.replace(/^\/+|\/+$/g, '')}/`;
  }

  // Cloudflare Pages publica en la raíz de su subdominio.
  if (env.CF_PAGES === '1') return '/';

  const repo = env.GITHUB_REPOSITORY?.split('/')[1];
  if (env.GITHUB_ACTIONS === 'true' && repo) {
    if (repo.toLowerCase().endsWith('.github.io')) return '/';
    return `/${repo}/`;
  }

  return '/';
}

export default defineConfig({
  base: resolveBasePath(),
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    restoreMocks: true,
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
