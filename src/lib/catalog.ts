import { getProductPath } from '@/lib/product-paths';

export const CATALOG_TERM_LIMIT = 120;
const PAGE_SIZE = 12;
const CARD_SUMMARY_LIMIT = 190;
const SHOWCASE_LIMIT = 6;

type Product = {
  id: string;
  nome?: string;
  title?: string;
  linha?: string;
  category?: string;
  categoria?: string;
  subcategory?: string;
  codigo?: string;
  sku?: string;
  beneficios?: string | string[];
  descricao_resumo?: string;
  short_description?: string;
  descricao?: string;
  description?: string;
  imagem_url?: string;
  imageUrl?: string;
  canonicalSlug?: string;
};

export type CatalogQuery = {
  busca: string;
  categoria: string;
  linha: string;
  pagina: number;
};

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export type CatalogCard = {
  id: string;
  name: string;
  line: string;
  code: string;
  summary: string;
  image: string;
  href: string;
};

export type HomeShowcaseSection = {
  slug: string;
  logo: string;
  products: CatalogCard[];
};

const showcaseLines = [
  { slug: 'New Evo', logo: '/new-evo.png' },
  { slug: 'Sigma', logo: '/sigma.png' },
  { slug: 'Uranos', logo: '/uranos.png' },
  { slug: 'Cromus', logo: '/cromus.png' },
  { slug: 'Evo', logo: '/evo.png' },
];

function normalize(value: string | undefined) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

function firstParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

function filterParam(value: string | string[] | undefined) {
  const text = firstParam(value).slice(0, CATALOG_TERM_LIMIT);
  return normalize(text) === 'todas' ? '' : text;
}

export function readCatalogQuery(params: CatalogSearchParams): CatalogQuery {
  const page = Number(firstParam(params.pagina));
  return {
    busca: firstParam(params.busca).slice(0, CATALOG_TERM_LIMIT),
    categoria: filterParam(params.categoria),
    linha: filterParam(params.linha),
    pagina: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function catalogHref(query: Partial<CatalogQuery> = {}) {
  const params = new URLSearchParams();
  if (query.busca) params.set('busca', query.busca);
  if (query.categoria) params.set('categoria', query.categoria);
  if (query.linha) params.set('linha', query.linha);
  if (query.pagina && query.pagina > 1) params.set('pagina', String(query.pagina));
  const search = params.toString();
  return search ? '/equipamentos?' + search : '/equipamentos';
}

function productLine(product: Product) {
  return product.linha || product.category || '';
}

function productCategory(product: Product) {
  return product.categoria || product.subcategory || '';
}

function options(values: string[], selected: string) {
  const labels = new Map(values.filter(Boolean).map(value => [normalize(value), value]));
  const selection = normalize(selected);
  if (selected && !labels.has(selection)) labels.set(selection, selected);
  return [...labels.values()].sort((left, right) => left.localeCompare(right, 'pt-BR'));
}

function toCard(product: Product): CatalogCard {
  const benefit = Array.isArray(product.beneficios) ? product.beneficios[0] : product.beneficios;
  const summary = String(benefit || product.descricao_resumo || product.short_description || product.descricao || product.description || '');
  return {
    id: product.id,
    name: product.nome || product.title || 'Equipamento Macsport',
    line: productLine(product) || 'Macsport',
    code: product.codigo || product.sku || '',
    summary: summary.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, CARD_SUMMARY_LIMIT),
    image: product.imagem_url || product.imageUrl || '',
    href: getProductPath(product),
  };
}

export type { Product as CatalogProduct };
export { normalize as normalizeCatalogText, toCard as toCatalogCard };

export function getCatalogPage(products: Product[], query: CatalogQuery) {
  const terms = normalize(query.busca).split(/\s+/).filter(Boolean);
  const category = normalize(query.categoria);
  const line = normalize(query.linha);

  const matches = products.filter(product => {
    if (category && normalize(productCategory(product)) !== category) return false;
    if (line && normalize(productLine(product)) !== line) return false;
    if (terms.length === 0) return true;
    const searchable = [product.nome, product.title, product.codigo, product.sku].map(normalize).join(' ');
    return terms.every(term => searchable.includes(term));
  });

  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(query.pagina, pages);
  const offset = (page - 1) * PAGE_SIZE;
  const categories = options(products.map(productCategory), query.categoria);
  const lines = options(products.map(productLine), query.linha);

  return {
    products: matches.slice(offset, offset + PAGE_SIZE).map(toCard),
    total: matches.length,
    pages,
    page,
    categories,
    lines,
    selectedCategory: categories.find(label => normalize(label) === category) ?? '',
    selectedLine: lines.find(label => normalize(label) === line) ?? '',
  };
}

export function getHomeShowcase(products: Product[]): HomeShowcaseSection[] {
  const activeLines = new Set(products.map(product => normalize(productLine(product))));
  return showcaseLines.filter(section => activeLines.has(normalize(section.slug))).map(section => {
    const line = normalize(section.slug);
    const cards = products
      .filter(product => normalize(productLine(product)) === line || normalize(productCategory(product)) === line)
      .slice(0, SHOWCASE_LIMIT)
      .map(toCard);
    return { ...section, products: cards };
  });
}
