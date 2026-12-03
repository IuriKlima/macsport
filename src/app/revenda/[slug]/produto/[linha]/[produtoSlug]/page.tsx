import { cache } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Dumbbell, MessageCircle } from 'lucide-react';
import { getProductBySlugAndLinha, getProducts } from '@/lib/products';
import { getProductMetadata } from '@/lib/product-metadata';
import { getReseller } from '@/lib/resellers';
import { resellerProduct, resellerQuoteUrl } from '@/lib/reseller-storefront';
import { ProductTabs } from '@/app/produto/[linha]/[slug]/ProductTabs';
import { ShareButton } from '@/components/ShareButton';
import ReviewsSlider from '@/components/ReviewsSlider';
import { ResellerProductTile } from '../../../ResellerProducts';
import { AddToQuote } from '../../../ResellerQuote';
import styles from '../../../storefront.module.css';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string; linha: string; produtoSlug: string }> };
const getProduct = cache(getProductBySlugAndLinha);

export async function generateMetadata({ params }: Props) {
  const { linha, produtoSlug } = await params;
  const product = await getProduct(linha, produtoSlug);
  if (!product) notFound();
  return getProductMetadata(product);
}

export default async function ResellerProductPage({ params }: Props) {
  const { slug, linha, produtoSlug } = await params;
  const [reseller, data] = await Promise.all([getReseller(slug), getProduct(linha, produtoSlug)]);
  if (!reseller || !data) notFound();

  const home = '/revenda/' + encodeURIComponent(slug);
  const product = resellerProduct(slug, data);
  const whatsapp = resellerQuoteUrl(reseller.whatsapp, [{ id: product.id, name: product.name, code: product.code, quantity: 1 }]);
  const descriptionLines = String(data.descricao || data.description || '')
    .replace(/<[^>]*>/g, ' ').split(/\.\s+|\r?\n/).map(line => line.trim()).filter(Boolean);
  const benefits: string[] = Array.isArray(data.beneficios)
    ? data.beneficios.filter((item: unknown): item is string => typeof item === 'string' && !!item.trim())
    : [];
  const alternatives = (await getProducts())
    .filter(item => item.id !== product.id)
    .map(item => resellerProduct(slug, item));
  const related = [
    ...alternatives.filter(item => item.line === product.line),
    ...alternatives.filter(item => item.line !== product.line),
  ].slice(0, 3);

  return (
    <main className={styles.frame + ' py-9 sm:py-12'}>
      <Link href={home + '/catalogo'} className="mb-6 inline-block text-sm font-semibold text-text-muted hover:underline">
        Catálogo de {reseller.displayName}
      </Link>

      <div className="grid items-center gap-7 lg:grid-cols-2 lg:gap-12">
        <div className={styles.featureImage + ' overflow-hidden rounded-2xl border border-border'}>
          {product.image ? (
            <Image src={product.image} alt={product.name} fill preload sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain p-5 sm:p-8" />
          ) : (
            <Dumbbell size={54} className="text-text-muted" aria-hidden />
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-text-muted">
            <span>{product.line}</span>
            {product.code && <span>Cód. {product.code}</span>}
          </div>
          <h1 className="mt-2.5 text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">{product.name}</h1>
          {product.summary && <p className="mt-4 max-w-xl leading-7 text-text-muted">{product.summary}</p>}

          <div className="mt-6 rounded-xl border border-border bg-card-bg p-4 sm:p-5">
            <p className="mb-3 text-sm font-medium text-text-muted">Valores e disponibilidade sob consulta.</p>
            {whatsapp ? (
              <div className="grid gap-3">
                <AddToQuote product={product} />
                <a href={whatsapp} target="_blank" rel="noreferrer" className={styles.button + ' ' + styles.secondary + ' w-full'}>
                  <MessageCircle size={19} aria-hidden />
                  Cotar este equipamento no WhatsApp
                </a>
              </div>
            ) : (
              <Link href={home + '/contato'} className={styles.button + ' ' + styles.secondary}>Contato da revenda</Link>
            )}
          </div>
          <div className="mt-4"><ShareButton productName={product.name} /></div>
        </div>
      </div>

      {benefits.length > 0 && (
        <section aria-labelledby="reseller-benefits" className="mt-10 rounded-xl border border-border bg-card-bg p-5 sm:p-7">
          <h2 id="reseller-benefits" className="mb-4 text-xl font-bold">Benefícios</h2>
          <ul className="grid list-inside list-disc gap-2 text-text-muted sm:grid-cols-2">
            {benefits.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
        </section>
      )}

      <div className="mt-10">
        <ProductTabs
          descriptionLines={descriptionLines}
          productName={product.name}
          pdfUrl={data.pdf_url}
          comoUsarImg={data.como_usar_img}
          productImage={product.image}
          productSku={product.code || 'N/A'}
          productCategory={product.line}
        />
      </div>

      <ReviewsSlider />

      {related.length > 0 && (
        <section className="mt-12 border-t border-border pt-9" aria-labelledby="mais-equipamentos">
          <h2 id="mais-equipamentos" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Mais equipamentos</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map(item => <ResellerProductTile key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </main>
  );
}
