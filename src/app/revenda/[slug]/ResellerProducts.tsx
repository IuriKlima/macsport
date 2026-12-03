'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Dumbbell, Search } from 'lucide-react';
import { CATALOG_TERM_LIMIT, normalizeCatalogText } from '@/lib/catalog';
import type { resellerProduct } from '@/lib/reseller-storefront';
import { AddToQuote } from './ResellerQuote';
import styles from './storefront.module.css';

type Product = Omit<ReturnType<typeof resellerProduct>, 'summary'>;
const pageSize = 12;

export function ResellerProductTile({ product }: { product: Product }) {
  return (
    <article className={styles.tile}>
      <Link href={product.href} prefetch={false} className="block flex-1 focus-visible:outline-offset-[-3px]!">
        <div className={styles.tileImage}>
          {product.image ? (
            <Image
              src={product.image}
              alt=""
              fill
              sizes="(max-width: 1023px) 50vw, 33vw"
              className="object-contain p-2.5 sm:p-6"
            />
          ) : (
            <Dumbbell size={40} className="text-text-muted" aria-hidden />
          )}
        </div>
        <div className="p-2.5 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted sm:gap-x-3 sm:text-sm">
            <span className="font-semibold">{product.line}</span>
            {product.code && <span>Cód. {product.code}</span>}
          </div>
          <h3 className="text-sm font-bold leading-snug tracking-tight wrap-anywhere sm:text-lg">{product.name}</h3>
          <span className="mt-2 inline-block text-xs font-semibold underline underline-offset-4 sm:mt-3 sm:text-sm">Ver detalhes</span>
        </div>
      </Link>
      <div className="px-2.5 pb-2.5 sm:px-5 sm:pb-5">
        <AddToQuote product={product} />
      </div>
    </article>
  );
}

export default function ResellerProducts({ products, initialLine, heading: Heading = 'h1' }: {
  products: Product[];
  initialLine: string;
  heading?: 'h1' | 'h2';
}) {
  const [search, setSearch] = useState('');
  const [line, setLine] = useState(initialLine);
  const [visible, setVisible] = useState(pageSize);
  const lines = [...new Map(products.map(product => [normalizeCatalogText(product.line), product.line])).entries()]
    .sort((left, right) => left[1].localeCompare(right[1], 'pt-BR'));
  const terms = normalizeCatalogText(search).split(/\s+/).filter(Boolean);
  const matched = products.filter(product => {
    if (line && normalizeCatalogText(product.line) !== line) return false;
    const searchable = normalizeCatalogText([product.name, product.code, product.line].join(' '));
    return terms.every(term => searchable.includes(term));
  });

  function selectLine(value: string) {
    setLine(value);
    setVisible(pageSize);
  }

  return (
    <section id="catalogo" aria-labelledby="catalogo-heading" className={styles.section}>
      <div className={styles.frame}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Heading id="catalogo-heading" className="text-4xl font-extrabold tracking-tight sm:text-5xl">Catálogo Macsport</Heading>
            <p className="mt-2 text-text-muted" aria-live="polite">
              {matched.length} {matched.length === 1 ? 'equipamento' : 'equipamentos'}
            </p>
          </div>
          <label className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-border bg-card-bg px-3.5 sm:w-84">
            <Search size={20} className="shrink-0 text-text-muted" aria-hidden />
            <span className="sr-only">Buscar equipamentos</span>
            <input
              type="search"
              value={search}
              maxLength={CATALOG_TERM_LIMIT}
              placeholder="Buscar por nome, código ou linha"
              className="min-w-0 flex-1 rounded-md bg-transparent py-2"
              onChange={event => {
                setSearch(event.target.value);
                setVisible(pageSize);
              }}
            />
          </label>
        </div>

        <div role="group" aria-label="Linhas de equipamentos" className="mt-5 flex flex-wrap gap-2">
          {[['', 'Todas as linhas'], ...lines].map(([value, label]) => (
            <button
              type="button"
              key={value}
              aria-pressed={line === value}
              onClick={() => selectLine(value)}
              className={
                'min-h-10 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ' +
                (line === value ? 'border-[#181b17] bg-[#181b17] text-white' : 'border-border bg-card-bg hover:border-[#929a8c]')
              }
            >
              {label}
            </button>
          ))}
        </div>

        {matched.length ? (
          <>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
              {matched.slice(0, visible).map(product => <ResellerProductTile key={product.id} product={product} />)}
            </div>
            {visible < matched.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisible(count => count + pageSize)}
                  className={styles.button + ' ' + styles.secondary}
                >
                  Mostrar mais equipamentos
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-7 rounded-xl border border-border bg-card-bg p-8 text-center">
            <p className="font-semibold">
              {products.length ? 'Nenhum equipamento encontrado.' : 'Consulte o catálogo com a revenda.'}
            </p>
            {products.length > 0 && (
              <button
                type="button"
                className={styles.button + ' ' + styles.secondary + ' mt-4'}
                onClick={() => { setSearch(''); selectLine(''); }}
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
