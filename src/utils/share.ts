export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'unsupported';

interface SharePayload {
  title: string;
  text: string;
  url: string;
}

/**
 * Comparte usando Web Share API cuando existe; si no, copia el enlace.
 * No usa servicios de terceros.
 */
export async function shareContent(payload: SharePayload): Promise<ShareResult> {
  if (!payload || typeof payload.url !== 'string' || !payload.url) return 'unsupported';
  const { title, text, url } = payload;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return 'copied';
    }
  } catch {
    // El navegador puede bloquear el portapapeles sin gesto de usuario.
  }

  return 'unsupported';
}
