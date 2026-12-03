import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, MessageCircle } from 'lucide-react';
import ReviewsSlider from '@/components/ReviewsSlider';
import { normalizeCatalogText } from '@/lib/catalog';
import { getProducts } from '@/lib/products';
import { getReseller } from '@/lib/resellers';
import { resellerProduct } from '@/lib/reseller-storefront';
import ResellerHero from './ResellerHero';
import ResellerProducts, { ResellerProductTile } from './ResellerProducts';
import styles from './storefront.module.css';

export const dynamic = 'force-dynamic';

const featuredLines = [
  {
    line: 'Uranos',
    machine: 'leg press regulavel',
    image: '/revendas-hero-uranos.webp',
    mobileImage: '/revendas-hero-uranos-mobile.webp',
  },
  {
    line: 'Sigma',
    machine: 'supino multi funcional',
    image: '/revendas-hero-sigma.webp',
    mobileImage: '/revendas-hero-sigma-mobile.webp',
  },
];
const macsportGoogle = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Macsport Av. Senador Teotônio Vilela 8500 São Paulo');

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const reseller = await getReseller(slug);
  if (!reseller) notFound();

  return {
    title: reseller.displayName + ' · Revenda autorizada',
    description: 'Conheça ' + reseller.displayName + ', revenda autorizada Macsport. Acesse o catálogo e fale com a loja.',
    alternates: { canonical: '/revenda/' + encodeURIComponent(slug) },
    ...(reseller.logo ? { openGraph: { images: [{ url: reseller.logo, alt: 'Logo ' + reseller.displayName }] } } : {}),
  };
}

export default async function ResellerPage({ params }: Props) {
  const { slug } = await params;
  const [reseller, allProducts] = await Promise.all([getReseller(slug), getProducts()]);
  if (!reseller) notFound();

  const base = '/revenda/' + encodeURIComponent(slug);
  const about = reseller.about || (
    'Conheça os equipamentos profissionais da Macsport e fale com a equipe da ' + reseller.displayName +
    ' sobre os modelos, a disponibilidade e as condições para o seu projeto.'
  );
  const products = allProducts.map(item => resellerProduct(slug, item));
  const catalog = products.map(({ id, name, code, image, line, href }) => ({ id, name, code, image, line, href }))
    .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'));
  const featured = featuredLines.flatMap(({ line, machine }) => {
    const candidates = products.filter(product => normalizeCatalogText(product.line) === line.toLowerCase() && product.image);
    const product = candidates.find(candidate => normalizeCatalogText(candidate.name).includes(machine)) ?? candidates[0];
    return product ? [product] : [];
  });
  const slides = featuredLines.map(({ line, image, mobileImage }) => ({
    line,
    image,
    mobileImage,
    href: base + '/catalogo?linha=' + encodeURIComponent(line),
  }));

  return (
    <main>
      <ResellerHero slides={slides}>
        <Link href="/revendas" className="mb-5 inline-block text-sm font-semibold text-text-muted hover:underline">
          Todas as revendas
        </Link>
        {reseller.logo && (
          <div className={styles.heroLogo}>
            <Image
              src={reseller.logo}
              alt={'Logo ' + reseller.displayName}
              fill
              preload
              sizes="(max-width: 700px) 85vw, 28rem"
            />
          </div>
        )}
        <p className="text-sm font-semibold text-text-muted">Revenda autorizada Macsport</p>
        <h1 id="revenda-heading" className={reseller.logo ? 'sr-only' : styles.heroTitle}>{reseller.displayName}</h1>
        {reseller.service && <p className="text-xl font-semibold tracking-tight sm:text-2xl">{reseller.service}</p>}
        <p className="mt-4 max-w-xl whitespace-pre-line leading-7 text-text-muted">{about}</p>
        {reseller.city && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-text-muted">
            <MapPin size={17} aria-hidden /> {reseller.city}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#catalogo" className={styles.button + ' ' + styles.primary}>Ver catálogo</a>
          <Link href={base + '/contato'} className={styles.button + ' ' + styles.heroSecondary}>
            <MessageCircle size={19} aria-hidden />
            Falar com a revenda
          </Link>
        </div>
      </ResellerHero>

      {featured.length > 0 && (
        <section className={styles.section + ' border-b border-border'} aria-labelledby="destaques">
          <div className={styles.frame}>
            <h2 id="destaques" className="mb-6 text-3xl font-bold tracking-tight">Equipamentos em destaque</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
              {featured.map(product => <ResellerProductTile key={product.id} product={product} />)}
            </div>
          </div>
        </section>
      )}

      <ResellerProducts products={catalog} initialLine="" heading="h2" />
      <section id="avaliacoes" className={styles.frame + ' pb-14'} aria-label="Avaliações da fabricante">
        <ReviewsSlider title="Avaliações da Macsport no Google" googleUrl={macsportGoogle} />
      </section>
    </main>
  );
}
