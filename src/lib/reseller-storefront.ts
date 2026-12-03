import { toCatalogCard, type CatalogProduct } from '@/lib/catalog';
import { getResellerProductPath } from '@/lib/product-paths';

export function publicImageUrl(value: string) {
  return /^(?:https?:\/\/|\/(?!\/))/i.test(value) ? value : '';
}

export function resellerProduct(slug: string, product: CatalogProduct) {
  const card = toCatalogCard(product);
  const code = [product.codigo, product.sku]
    .map(value => String(value ?? '').trim())
    .find(value => value && value.toUpperCase() !== 'N/A') ?? '';
  return {
    ...card,
    code,
    image: publicImageUrl(card.image),
    href: getResellerProductPath(slug, product),
  };
}

export function resellerWhatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (/^55\d{10,11}$/.test(digits)) return digits;
  return /^\d{10,11}$/.test(digits) ? '55' + digits : '';
}

export function resellerWhatsappUrl(number: string, message?: string) {
  if (!number) return '';
  const url = 'https://wa.me/' + number;
  return message ? url + '?text=' + encodeURIComponent(message) : url;
}

export type ResellerQuoteProduct = { id: string; name: string; code: string };
export type ResellerQuoteLine = ResellerQuoteProduct & { quantity: number };

export function resellerQuoteUrl(number: string, items: ResellerQuoteLine[]) {
  if (!items.length) return '';
  const lines = items.map(item => [
    item.quantity + ' × ' + item.name,
    item.code ? ' (' + item.code + ')' : '',
  ].join(''));
  const message = ['Olá! Gostaria de cotar estes equipamentos Macsport.', '', ...lines].join('\n');
  return resellerWhatsappUrl(number, message);
}
