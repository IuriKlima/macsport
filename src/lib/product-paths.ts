export type ProductPathFields = {
  linha?: string;
  nome?: string;
  title?: string;
  sku?: string;
  codigo?: string;
  canonicalSlug?: string;
};

export function slugify(text: string) {
  if (!text) return '';
  return text.toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

function getLineSlug(product: ProductPathFields) {
  return slugify(product.linha || '') || 'macsport';
}

function getNameSlug(product: ProductPathFields) {
  return slugify(product.nome || product.title || '');
}

export function generateProductSlug(product: ProductPathFields) {
  const base = getNameSlug(product);
  return product.sku && product.sku !== 'N/A' ? `${base}-${slugify(product.sku)}` : base;
}

function getCodeSlug(product: ProductPathFields) {
  return [product.sku, product.codigo]
    .map((code) => slugify(code || ''))
    .find((code) => code && code !== 'n-a') || '';
}

export function getProductPath(product: ProductPathFields) {
  const slug = product.canonicalSlug || generateProductSlug(product);
  return `/produto/${getLineSlug(product)}/${encodeURIComponent(slug)}`;
}

export function getResellerProductPath(resellerSlug: string, product: ProductPathFields) {
  return `/revenda/${encodeURIComponent(resellerSlug)}${getProductPath(product)}`;
}

export function assignProductSlugs<T extends ProductPathFields & { id: string }>(products: T[]) {
  // The original lookup used Firestore's ascending document ID order for name-only paths.
  const ordered = [...products].sort((a, b) => {
    if (a.id === b.id) return 0;
    return a.id < b.id ? -1 : 1;
  });
  const assigned = new Map<T, string>();
  const occupied = new Set<string>();

  // Reserve every published name path before assigning any SKU or code suffixes.
  for (const product of ordered) {
    const slug = getNameSlug(product);
    const path = `${getLineSlug(product)}/${slug}`;
    if (slug && !occupied.has(path)) {
      assigned.set(product, slug);
      occupied.add(path);
    }
  }

  for (const product of ordered) {
    if (assigned.has(product)) continue;

    const name = getNameSlug(product) || 'equipamento';
    const line = getLineSlug(product);
    const code = getCodeSlug(product);
    const codeSlug = `${name}-${code}`;
    // Name and code slugs cannot contain '--', so the document ID fallback is unambiguous.
    const slug = code && !occupied.has(`${line}/${codeSlug}`) ? codeSlug : `${name}--${product.id}`;
    assigned.set(product, slug);
    occupied.add(`${line}/${slug}`);
  }

  return products.map((product) => ({ ...product, canonicalSlug: assigned.get(product)! }));
}

export function findProductByPath<T extends ProductPathFields>(products: T[], line: string, slug: string) {
  const inLine = products.filter((product) => getLineSlug(product) === line);
  return inLine.find((product) => product.canonicalSlug === slug)
    || inLine.find((product) => getNameSlug(product) === slug || generateProductSlug(product) === slug)
    || null;
}
