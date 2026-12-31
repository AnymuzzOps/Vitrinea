# Vitrinea · Directorio público

[**Abrir Vitrinea Chile**](https://vitrineachile.pages.dev/) · [Versión de respaldo](https://anymuzzops.github.io/Vitrinea/)

Vitrina de emprendimientos de Chile. La edición inaugural contiene diez espacios destacados, iniciando con BCM IA. Los espacios libres se muestran como disponibles, no como negocios simulados. No se cobran inscripciones, espacios, ni comisiones en esta etapa.

## Publicaciones reales

- [Inscribir emprendimiento](https://anymuzzops.github.io/Vitrinea/#/publicar): completa el perfil público de Instagram, nombre, categoría, ubicación, descripción, horarios y condiciones de entrega. El sitio web acepta dominios sin escribir https://. Adjunta el logo/foto de perfil y la portada de forma independiente (se convierten a JPEG y se comprimen en el dispositivo), o usa enlaces HTTPS autorizados.
- Pulsa **Enviar mi postulación**. No necesitas GitHub, registro de Vitrinea o contraseña de Instagram. El comprobante confirma recepción en la base de datos, no publicación.
- [Administrar solicitudes](https://vitrinea-publicaciones.spunkydrive.chatgpt.site/admin): el propietario ingresa con su cuenta ChatGPT, revisa el negocio, y aprueba o rechaza. Al aprobar, la ficha pasa al catálogo público sin reconstruir GitHub Pages.
- Los primeros diez negocios destacados ocupan el escaparate; el resto aparece en Explorar. Los espacios vacíos jamás simulan negocios.

### Arquitectura

GitHub Pages sirve el cliente React/Vite; el servicio alojado en ChatGPT Sites/Cloudflare contiene una base D1, con solicitudes pendientes y publicadas. `src/data/catalog.json` conserva la ficha inicial de BCM IA como respaldo, y `src/services/publications.ts` consume la API pública de catálogo e inscripción. El servidor valida campos y permisos; las solicitudes sin aprobación no son públicas. La moderación usa identidad de ChatGPT comprobada por el servidor, no un rol del navegador. El código portable del Worker y migraciones se guardan en `backend/`; la configuración de identidad del propietario vive en el despliegue privado, no en este repositorio. No se guardan contraseñas, tokens o imágenes privadas de Instagram. No se requiere ni activa un servicio de pago para los visitantes.

La publicación por issues de GitHub queda como mecanismo técnico legado y no aparece en la interfaz. La sección «¿Falta algo? Coméntamelo…» guarda sugerencias privadas en la base y permite al administrador leerlas en el panel. No hay pagos, importación automática de Instagram, ni autenticación OAuth de Instagram. Los favoritos y preferencias son locales; las fichas son compartidas. La moderación inicial debe revisar propiedad del perfil y autorización de fotos. El servicio limita solicitudes por día y por perfil pendiente.

## Desarrollo y pruebas

```sh
npm ci
npm run dev
npm run check
node --experimental-strip-types --test scripts/catalog-admin.test.mjs
node --test backend/worker.test.mjs
```

El workflow de Pages ejecuta typecheck, unitarias, compilación y prueba en Chrome a 320, 390, 768 y 1440 px sobre la subruta de publicación. El despliegue se verifica con una consulta al sitio público.

## Alojamiento gratuito en Cloudflare Pages

La aplicación también está preparada para compilar en la raíz de un subdominio `pages.dev`; consulta [CLOUDFLARE.md](CLOUDFLARE.md). No desactives GitHub Pages hasta comprobar las inscripciones, el catálogo y el panel desde el nuevo dominio.

También admite despliegues de archivos estáticos en Cloudflare Workers con `wrangler.worker.jsonc`.

Las fichas muestran el tiempo desde la última aprobación real (no una garantía de que el local esté abierto). Una postulación posterior con el mismo Instagram reemplaza los datos al aprobarse, conserva las imágenes no sustituidas y no crea un duplicado.
