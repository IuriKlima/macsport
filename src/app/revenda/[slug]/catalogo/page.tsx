import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { normalizeCatalogText, readCatalogQuery, type CatalogSearchParams } from '@/lib/catalog';
import { getProducts } from '@/lib/products';
import { getReseller } from '@/lib/resellers';
import { resellerProduct } from '@/lib/reseller-storefront';
import ResellerProducts from '../ResellerProducts';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<CatalogSearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const reseller = await getReseller(slug);
  if (!reseller) notFound();

  return {
    title: 'Catálogo · ' + reseller.displayName,
    description: 'Veja os equipamentos Macsport no catálogo de ' + reseller.displayName + ' e monte sua cotação.',
    alternates: { canonical: '/revenda/' + encodeURIComponent(slug) + '/catalogo' },
  };
}

export default async function CatalogPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [reseller, allProducts, query] = await Promise.all([getReseller(slug), getProducts(), searchParams]);
  if (!reseller) notFound();

  const products = allProducts.map(item => resellerProduct(slug, item))
    .map(({ id, name, code, image, line, href }) => ({ id, name, code, image, line, href }))
    .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'));
  const filter = normalizeCatalogText(readCatalogQuery(query).linha);
  const initialLine = products.some(product => normalizeCatalogText(product.line) === filter) ? filter : '';
  return <main><ResellerProducts key={initialLine} products={products} initialLine={initialLine} /></main>;
}
