import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { MapPin, Phone } from 'lucide-react';
import { getReseller } from '@/lib/resellers';
import ResellerContactForm from './ResellerContactForm';
import styles from '../storefront.module.css';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const reseller = await getReseller(slug);
  if (!reseller) notFound();

  return {
    title: 'Contato · ' + reseller.displayName,
    description: 'Fale com ' + reseller.displayName + ' sobre equipamentos Macsport e cotações.',
    alternates: { canonical: '/revenda/' + encodeURIComponent(slug) + '/contato' },
  };
}

export default async function ContactPage({ params }: Props) {
  const { slug } = await params;
  const reseller = await getReseller(slug);
  if (!reseller) notFound();

  return (
    <main className={styles.frame + ' ' + styles.section}>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Fale com {reseller.displayName}</h1>
      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-border bg-card-bg p-5 sm:p-7">
          {reseller.whatsapp ? (
            <ResellerContactForm resellerName={reseller.displayName} whatsapp={reseller.whatsapp} />
          ) : (
            <p className="leading-7 text-text-muted">Consulte os dados de contato da revenda.</p>
          )}
        </div>
        <aside className="space-y-5 rounded-2xl border border-border bg-card-bg p-5 sm:p-7" aria-label="Dados da revenda">
          <h2 className="text-xl font-bold">{reseller.name}</h2>
          {reseller.location && (
            <div className="flex items-start gap-3">
              <MapPin size={21} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
              <div>
                <h3 className="font-semibold">Endereço</h3>
                <p className="mt-1 text-text-muted">{reseller.location}</p>
                <a className="mt-2 inline-block text-sm font-semibold underline underline-offset-4" href={reseller.maps} target="_blank" rel="noreferrer">
                  Como chegar
                </a>
              </div>
            </div>
          )}
          {reseller.phone && (
            <div className="flex items-start gap-3">
              <Phone size={20} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
              <div>
                <h3 className="font-semibold">Telefone</h3>
                <p className="mt-1 text-text-muted">
                  {reseller.whatsapp ? <a className="hover:underline" href={'tel:+' + reseller.whatsapp}>{reseller.phone}</a> : reseller.phone}
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
