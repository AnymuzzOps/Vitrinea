# Vitrinea · Directorio público

[**Abrir Vitrinea**](https://anymuzzops.github.io/Vitrinea/)

Vitrina de emprendimientos de Chile. La edición inaugural contiene diez espacios destacados, iniciando con BCM IA. Los espacios libres se muestran como disponibles, no como negocios simulados. No se cobran inscripciones, espacios, ni comisiones en esta etapa.

## Publicaciones reales

El catálogo compartido es `src/data/catalog.json`: GitHub Pages distribuye el mismo catálogo para todos los visitantes. El navegador guarda únicamente preferencias y favoritos. La cuenta de demostración, el inicio de sesión de prueba y las publicaciones ficticias ya no se ofrecen en el sitio.

### Registra un emprendimiento

1. Abre [Publicar vitrina](https://anymuzzops.github.io/Vitrinea/#/publicar).
2. Ingresa el usuario o enlace de un perfil público de Instagram, el nombre, categoría, ubicación/atención online, descripción y, opcionalmente, enlaces HTTPS a una portada propia y sitio web. Confirma que los datos y fotos se pueden publicar.
3. Pulsa **Preparar solicitud** y **Enviar solicitud en GitHub**. GitHub requiere iniciar sesión; la solicitud contiene únicamente datos comerciales públicos. Revisa y envía el issue.
4. Las solicitudes abiertas por el propietario `AnymuzzOps` se procesan automáticamente. Otras solicitudes quedan pendientes de aprobación. Para aprobar una ficha externa, el propietario revisa el issue y aplica la etiqueta exacta `publicar-vitrina` (crearla en Issues → Labels si aún no existe).
5. El flujo `Publicar inscripción autorizada` valida la solicitud, agrega o actualiza una única entrada por usuario Instagram y dispara el despliegue de Pages. Espera que **Deploy a GitHub Pages** termine. Consulta [solicitudes](https://github.com/AnymuzzOps/Vitrinea/issues) y [Actions](https://github.com/AnymuzzOps/Vitrinea/actions) para ver el estado.

La gestión de publicación es autenticada vía GitHub; no se promete inicio de sesión con Instagram ni extracción automática de fotos de terceros, y no se solicitan contraseñas o tokens. No subir datos privados en el issue. La portada opcional debe ser pública y autorizada; si falta, se usa una ilustración neutra. El catálogo se puede editar directamente en GitHub por el propietario para moderar el orden, retirar un negocio o actualizar datos. No colocar secretos en archivos del repositorio.

## Producción y límites

- Portada estática con diez espacios (hasta diez registros reales destacados), navegación vertical y filtros.
- Favoritos y preferencias locales. Sin métricas globales inventadas.
- Publicación persistente en el repositorio vía flujo de GitHub Actions autorizado por el propietario. No hay backend de usuarios, pagos, autenticación OAuth de Instagram o subida a almacenamiento remoto general en esta fase. La apertura de una solicitud no equivale a su aprobación.
- Publicación gratuita. El futuro sistema de patrocinio/pago requiere implementar cobro y administración de campañas; no se cobra ni activa un servicio de pago.
- Los datos ficticios antiguos viven únicamente como fixtures de las pruebas de búsqueda y reducer, no se cargan en el catálogo público.

## Desarrollo y pruebas

```sh
npm ci
npm run dev
npm run check
node --experimental-strip-types --test scripts/catalog-admin.test.mjs
```

El workflow de Pages ejecuta typecheck, unitarias, compilación y prueba en Chrome a 320, 390, 768 y 1440 px sobre la subruta de publicación. El despliegue se verifica con una consulta al sitio público.
