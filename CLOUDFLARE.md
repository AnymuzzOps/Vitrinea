# Publicar Vitrinea en Cloudflare Pages (plan gratuito)

Cloudflare Pages aloja el frontend desde el repositorio GitHub y proporciona un subdominio `pages.dev` sin comprar un dominio. Esta configuración no elimina el sitio existente ni modifica la base de datos.

1. En tu cuenta de Cloudflare, abre **Workers & Pages** → **Create application**; utiliza el enlace para continuar a **Pages**, e importa un repositorio de GitHub.
2. Autoriza solo el repositorio **AnymuzzOps/Vitrinea**. Selecciona **main** como rama de producción y un nombre de proyecto disponible (por ejemplo `vitrinea`).
3. Configuración:
   - Framework: React (Vite)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: raíz del repositorio (dejar vacío)
   - Variables: `VITE_BASE_PATH=/`, `NODE_VERSION=24`
4. Pulsa **Save and Deploy**. Cloudflare asignará la dirección real del proyecto. Antes de promocionarla, comunica esa URL para autorizarla en la API de publicaciones.

## Conservación de datos

El frontend usa actualmente la API persistente de ChatGPT Sites/Cloudflare D1. Los datos existentes no se recrean ni se pierden al cambiar el alojamiento del frontend. El servidor permite exclusivamente los orígenes de frontend autorizados, por lo que el nuevo dominio debe habilitarse explícitamente antes de abrir las inscripciones al público. No se ha habilitado un nombre `pages.dev` hipotético: podría pertenecer a otra persona.

Para una futura migración del backend bajo una cuenta Cloudflare propia, el cliente acepta la variable de compilación `VITE_PUBLICATIONS_ORIGIN` con el origen HTTPS del Worker. El backend y las migraciones están en `backend/`. No migrar ni desactivar la base actual hasta exportar y verificar los registros, las sugerencias y la autenticación del administrador.

[Documentación oficial de integración Git](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Configuración de build](https://developers.cloudflare.com/pages/configuration/build-configuration/)

## Alternativa: Workers con archivos estáticos (también gratis)

Si al importar Git el panel muestra "Configura tu proyecto Worker", usa esta alternativa. `wrangler.worker.jsonc` despliega el frontend Vite desde `dist` sin ejecutar un Worker para las solicitudes estáticas. No activa planes de pago.

- Nombre: `vitrinea`
- Compilación: `VITE_BASE_PATH=/ npm run build`
- Implementación: `npx wrangler deploy --config wrangler.worker.jsonc`
- Compilaciones de vista previa: puedes desactivarlas durante el lanzamiento.

La dirección será un subdominio `workers.dev` de tu cuenta. Comparte la dirección real para habilitar la API de publicaciones. [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/).

## Dominio de producción activado

El proyecto utiliza `https://vitrineachile.pages.dev/`. La API autoriza tanto ese origen como la versión existente de GitHub Pages; ambos consultan las mismas fichas y solicitudes en D1.
