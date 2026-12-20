/** Convierte un texto en slug URL amigable (sin tildes ni caracteres especiales). */
export function slugify(input: string): string {
  if (typeof input !== 'string') return 'emprendimiento';
  const base = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/g, '');
  return base || 'emprendimiento';
}

/** Garantiza un slug único agregando un sufijo numérico cuando ya existe. */
export function uniqueSlug(base: string, existing: Iterable<string>): string {
  const clean = slugify(base);
  const used = new Set(existing ?? []);
  if (!used.has(clean)) return clean;
  let suffix = 2;
  while (used.has(`${clean}-${suffix}`)) suffix += 1;
  return `${clean}-${suffix}`;
}

/** Identificador local único; no requiere servidor. */
export function createId(prefix: string): string {
  const safePrefix = typeof prefix === 'string' && prefix.trim() ? prefix.trim() : 'id';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${safePrefix}-${crypto.randomUUID()}`;
  }
  return `${safePrefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
