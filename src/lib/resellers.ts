import { cache } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { slugify } from '@/lib/product-paths';
import { publicImageUrl, resellerWhatsappNumber } from '@/lib/reseller-storefront';

function textField(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export const getReseller = cache(async (slug: string) => {
  try {
    const snapshot = await getDocs(collection(db, 'revendas'));
    const record = snapshot.docs
      .map(document => document.data())
      .find(data => slugify(textField(data.nome)) === slug);
    if (!record) return null;

    const name = textField(record.nome);
    const [displayName, ...service] = name.split(/\s[-–—]\s/);
    const phone = textField(record.telefone);
    const city = textField(record.cidade);
    const location = [textField(record.endereco), city].filter(Boolean).join(', ');
    return {
      name,
      displayName,
      service: service.join(' — '),
      about: textField(record.sobre),
      phone,
      whatsapp: resellerWhatsappNumber(phone),
      city,
      location,
      maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location),
      logo: publicImageUrl(textField(record.logo_url)),
    };
  } catch (error) {
    console.error('Erro ao buscar revenda:', error);
    return null;
  }
});
