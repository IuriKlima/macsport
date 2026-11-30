import type { Metadata } from 'next';
import { connection } from 'next/server';
import SejaRevendaClient from './SejaRevendaClient';

export const metadata: Metadata = {
  title: 'Seja uma Revenda Autorizada',
  description: 'Seja um revendedor autorizado Macsport. Ofereça os melhores equipamentos fitness do Brasil com alta rentabilidade e suporte total da fábrica.',
  openGraph: {
    title: 'Seja uma Revenda Autorizada',
    description: 'Seja um revendedor autorizado Macsport. Ofereça os melhores equipamentos fitness do Brasil com alta rentabilidade e suporte total da fábrica.',
  },
};

export default async function SejaRevendaPage() {
  await connection();
  const siteKey = process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  return <SejaRevendaClient siteKey={siteKey} />;
}
