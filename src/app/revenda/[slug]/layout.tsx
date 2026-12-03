import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, MessageCircle, Phone } from 'lucide-react';
import { getReseller } from '@/lib/resellers';
import { resellerWhatsappUrl } from '@/lib/reseller-storefront';
import { QuoteButton, ResellerQuoteProvider } from './ResellerQuote';
import styles from './storefront.module.css';

export default async function ResellerLayout({ children, params }: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const reseller = await getReseller(slug);
  if (!reseller) notFound();

  const home = '/revenda/' + encodeURIComponent(slug);
  const whatsapp = resellerWhatsappUrl(reseller.whatsapp);

  return (
    <div className={styles.shop}>
      <ResellerQuoteProvider key={slug} slug={slug} whatsapp={reseller.whatsapp}>
        <header className={styles.header}>
          <div className={styles.frame + ' ' + styles.headerInner}>
            <Link href={home} className={styles.brand} aria-label={'Página inicial de ' + reseller.displayName}>
              {reseller.logo ? (
                <Image src={reseller.logo} alt="" width={150} height={48} />
              ) : (
                <span className="truncate font-bold">{reseller.displayName}</span>
              )}
              {reseller.city && (
                <span className={styles.brandText + ' truncate text-xs font-medium text-[#c5ccc0]'}>{reseller.city}</span>
              )}
            </Link>
            <nav className={styles.headerNav} aria-label="Navegação da revenda">
              <Link href={home}>A revenda</Link>
              <Link href={home + '/catalogo'}>Catálogo</Link>
              <Link href={home + '/contato'}>Contato</Link>
            </nav>
            {whatsapp && <QuoteButton />}
          </div>
        </header>

        {children}

        <footer className={styles.footer}>
          <div className={styles.frame + ' grid gap-8 md:grid-cols-[1fr_auto] md:items-start'}>
            <div>
              <h2 className="max-w-xl text-2xl font-bold tracking-tight">{reseller.name}</h2>
              {reseller.location && (
                <a className="mt-4 flex items-start gap-2.5 text-[#d8dfd4]" href={reseller.maps} target="_blank" rel="noreferrer">
                  <MapPin size={19} className="mt-0.5 shrink-0 text-[#f5c400]" aria-hidden />
                  {reseller.location}
                </a>
              )}
              {reseller.phone && (
                <p className="mt-3 flex items-center gap-2.5 text-[#d8dfd4]">
                  <Phone size={17} className="text-[#f5c400]" aria-hidden />
                  {reseller.whatsapp ? <a href={'tel:+' + reseller.whatsapp}>{reseller.phone}</a> : reseller.phone}
                </p>
              )}
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <Link href={home + '/contato'} className={styles.button + ' ' + styles.primary}>
                <MessageCircle size={19} aria-hidden />
                Contato da revenda
              </Link>
              <Link href="/revendas" className="text-sm font-semibold text-[#d8dfd4]">Rede de revendas Macsport</Link>
              <Link href="/" aria-label="Site da fabricante Macsport" className="mt-1">
                <Image src="/Logo Macsport Amarela.png" alt="Macsport" width={145} height={46} className="h-10 w-auto object-contain" />
              </Link>
            </div>
          </div>
        </footer>
      </ResellerQuoteProvider>
    </div>
  );
}
