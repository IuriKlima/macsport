import type { Metadata } from 'next';
import { getProductPath, type ProductPathFields } from './product-paths';

type ProductMetadataFields = ProductPathFields & {
  resumo_catalogo?: string;
  descricao?: string;
  description?: string;
  imagem_url?: string;
  imageUrl?: string;
};

export function getProductMetadata(product: ProductMetadataFields): Metadata {
  const name = product.nome || product.title || 'Equipamento';
  const code = [product.codigo, product.sku]
    .map((value) => String(value ?? '').trim())
    .find((value) => value && value.toUpperCase() !== 'N/A');
  const title = [name, product.linha, code].filter(Boolean).join(' · ');
  const canonical = getProductPath(product);
  const image = product.imagem_url || product.imageUrl;
  const fallbackDescription = `Conheça ${name}${code ? ` (${code})` : ''} da Macsport. Confira os detalhes do equipamento e solicite um orçamento.`;
  const productDescription = [product.resumo_catalogo, product.descricao, product.description]
    .map((value) => value?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim())
    .find(Boolean) || fallbackDescription;
  const description = productDescription.length > 160
    ? `${productDescription.slice(0, 159).trimEnd()}…`
    : productDescription;
  const socialTitle = `${title} | Macsport`;
  const socialImage = image || '/Logo Macsport Amarela.png';

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: 'Macsport',
      url: canonical,
      title: socialTitle,
      description,
      images: [{ url: socialImage, alt: image ? name : 'Macsport' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [socialImage],
    },
  };
}
