import type { Metadata } from 'next';
import { connection } from 'next/server';
import OrcamentoClient from './OrcamentoClient';

export const metadata: Metadata = {
  title: 'Solicitar Orçamento',
  description: 'Monte seu orçamento personalizado de equipamentos Macsport para sua academia ou studio.',
  openGraph: {
    title: 'Solicitar Orçamento',
    description: 'Monte seu orçamento personalizado de equipamentos Macsport para sua academia ou studio.',
  },
};

export default async function OrcamentoPage() {
  await connection();
  const siteKey = process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  return <OrcamentoClient siteKey={siteKey} />;
}
