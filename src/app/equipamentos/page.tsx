import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { redirect } from 'next/navigation';
import {
  CATALOG_TERM_LIMIT,
  catalogHref,
  getCatalogPage,
  readCatalogQuery,
  type CatalogSearchParams,
} from '@/lib/catalog';
import { getProducts } from '@/lib/products';
import { WhatsAppBanner } from '@/components/WhatsAppBanner';
import { EquipamentosGrid } from './EquipamentosGrid';

export const dynamic = 'force-dynamic';

type PageProps = { searchParams: Promise<CatalogSearchParams> };

const title = 'Equipamentos Profissionais para Academias';
const description = 'Explore o catálogo Macsport de musculação, cardio, estações, acessórios e peso livre.';

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const query = readCatalogQuery(await searchParams);
  const canonical = catalogHref(query);
  const filtered = Boolean(query.busca || query.categoria || query.linha);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function EquipamentosPage({ searchParams }: PageProps) {
  const query = readCatalogQuery(await searchParams);
  const result = getCatalogPage(await getProducts(), query);
  if (result.page !== query.pagina) {
    redirect(catalogHref({ ...query, pagina: result.page }));
  }
  const filtersActive = Boolean(query.categoria || query.linha);
  const controlClass = 'min-h-12 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground focus-visible:border-macsport focus-visible:outline-none';
  const paginationClass = 'inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-border bg-card-bg px-3.5 py-2 text-sm font-semibold text-foreground hover:border-macsport focus-visible:outline-2 focus-visible:outline-macsport';

  return (
    <div className="min-h-screen bg-background pb-16 text-foreground">
      <section className="bg-[#111] px-4 pb-16 pt-12 text-white md:px-8 md:pb-20 md:pt-16">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Caminho da página" className="mb-5 flex items-center gap-2 text-sm text-gray-300">
            <Link href="/" className="hover:text-white">Início</Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="font-semibold text-macsport">Equipamentos</span>
          </nav>
          <h1 className="mb-3 text-4xl font-bold sm:text-5xl md:text-6xl">Equipamentos</h1>
          <p className="max-w-2xl text-base text-gray-300 md:text-lg">
            Encontre equipamentos de musculação, cardio, estações, peso livre e acessórios.
          </p>
        </div>
      </section>

      <section className="relative mx-auto -mt-8 mb-16 max-w-7xl px-4 md:px-8">
        <Form
          key={catalogHref({ ...query, pagina: 1 })}
          action="/equipamentos"
          prefetch={false}
          role="search"
          aria-label="Buscar equipamentos"
          className="rounded-[1.5rem] border border-border bg-card-bg p-3 md:rounded-[2rem] md:p-5"
        >
          <label htmlFor="catalog-search" className="sr-only">Nome ou código do equipamento</label>
          <div className="flex items-stretch gap-2 sm:gap-3">
            <div className="relative min-w-0 flex-1">
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted" />
              <input
                id="catalog-search"
                name="busca"
                type="search"
                defaultValue={query.busca}
                maxLength={CATALOG_TERM_LIMIT}
                placeholder="Busque por nome ou código"
                className={controlClass + ' pl-10'}
              />
            </div>
            <button type="submit" className="rounded-xl bg-macsport px-4 text-sm font-bold text-black hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macsport md:px-7">
              Buscar
            </button>
          </div>

          <details open={filtersActive || undefined} className="group mt-3 border-t border-border">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal aria-hidden className="h-4 w-4 text-text-muted" />
              Filtros{filtersActive && ' aplicados'}
              <ChevronDown aria-hidden className="ml-auto h-4 w-4 text-text-muted group-open:rotate-180" />
            </summary>
            <div className="grid gap-3 pb-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
              <label className="grid gap-1 text-sm font-medium text-text-muted">
                Categoria
                <select name="categoria" defaultValue={result.selectedCategory} className={controlClass}>
                  <option value="">Todas as categorias</option>
                  {result.categories.map(category => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-medium text-text-muted">
                Linha
                <select name="linha" defaultValue={result.selectedLine} className={controlClass}>
                  <option value="">Todas as linhas</option>
                  {result.lines.map(line => <option key={line}>{line}</option>)}
                </select>
              </label>
              <button type="submit" className="min-h-12 rounded-xl border border-border px-4 text-sm font-bold text-foreground hover:border-macsport focus-visible:outline-2 focus-visible:outline-macsport">
                Aplicar filtros
              </button>
            </div>
          </details>
        </Form>

        <div className="my-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold" id="catalog-results">
            {result.total.toLocaleString('pt-BR')} {result.total === 1 ? 'equipamento' : 'equipamentos'}
          </h2>
          {(filtersActive || query.busca) && (
            <Link href="/equipamentos" className="text-sm font-semibold underline underline-offset-4 hover:text-text-muted">
              Limpar busca e filtros
            </Link>
          )}
        </div>

        {result.products.length > 0 ? (
          <EquipamentosGrid products={result.products} />
        ) : (
          <p className="rounded-[1.5rem] border border-border bg-card-bg p-8 text-center text-text-muted">
            Nenhum equipamento encontrado. Tente outro nome ou código, ou ajuste os filtros.
          </p>
        )}

        {result.pages > 1 && (
          <nav aria-label="Paginação dos equipamentos" className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div>
              {result.page > 1 && (
                <Link href={catalogHref({ ...query, pagina: result.page - 1 })} prefetch={false} className={paginationClass}>
                  <ChevronLeft aria-hidden size={16} />
                  Anterior
                </Link>
              )}
            </div>
            <p className="text-center text-sm text-text-muted">Página {result.page} de {result.pages}</p>
            <div className="justify-self-end">
              {result.page < result.pages && (
                <Link href={catalogHref({ ...query, pagina: result.page + 1 })} prefetch={false} className={paginationClass}>
                  Próxima
                  <ChevronRight aria-hidden size={16} />
                </Link>
              )}
            </div>
          </nav>
        )}
      </section>

      <WhatsAppBanner />
    </div>
  );
}
