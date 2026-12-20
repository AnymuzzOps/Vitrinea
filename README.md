# Vitrinea

Plataforma de descubrimiento comercial para emprendimientos de Chile: permite explorar vitrinas, productos y servicios por región, comuna, categoría y presupuesto.

## Stack

- React 19 + TypeScript + Vite
- React Router (`HashRouter`) para rutas compatibles con GitHub Pages
- CSS Modules y tokens de diseño propios
- Vitest + Testing Library

## Cómo correr el proyecto

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev`: servidor de desarrollo.
- `npm run typecheck`: verificación de tipos con TypeScript.
- `npm run test:run`: ejecuta la suite de tests una vez.
- `npm run build`: typecheck y build de producción en `dist/`.
- `npm run preview`: previsualiza el build localmente.

## Estructura

```text
src/
  components/   # layout, UI y ErrorBoundary
  config/       # catálogo de categorías, regiones, identidad y campañas
  data/         # datos semilla y helpers
  pages/        # páginas de la aplicación
  services/     # persistencia en localStorage
  state/        # contexto global y reducer
  styles/       # tokens y estilos base
  test/         # setup y smoke tests
  types/        # tipos compartidos
  utils/        # búsqueda, formato, validación, WhatsApp, imágenes y slugs
```

## Deploy

El deploy a GitHub Pages se ejecuta automáticamente en cada push a `main` mediante `.github/workflows/deploy.yml` (con typecheck, tests y build previos).

- **Sitio publicado:** https://TU-USUARIO.github.io/vitrinea/ (reemplazar `TU-USUARIO` por el usuario de GitHub del repositorio).
