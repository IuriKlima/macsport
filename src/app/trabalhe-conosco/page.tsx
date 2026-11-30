import type { Metadata } from 'next';
import { connection } from 'next/server';
import TrabalheConoscoClient from './TrabalheConoscoClient';

export const metadata: Metadata = {
  title: 'Trabalhe Conosco',
  description: 'Faça parte da equipe Macsport. Envie seu currículo e junte-se a nós.',
  openGraph: {
    title: 'Trabalhe Conosco',
    description: 'Faça parte da equipe Macsport. Envie seu currículo e junte-se a nós.',
  },
};

export default async function TrabalheConoscoPage() {
  await connection();
  const siteKey = process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  return <TrabalheConoscoClient siteKey={siteKey} />;
}
