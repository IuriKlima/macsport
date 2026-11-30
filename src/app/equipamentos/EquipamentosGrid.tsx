import Image from 'next/image';
import Link from 'next/link';
import { ImageOff } from 'lucide-react';
import type { CatalogCard } from '@/lib/catalog';

export function EquipamentosGrid({ products }: { products: CatalogCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
      {products.map(product => (
        <article key={product.id} className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card-bg hover:border-macsport md:rounded-[2rem]">
          <div className="relative flex h-32 w-full items-center justify-center bg-card-bg md:h-56">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-2 md:p-4"
                sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 400px"
              />
            ) : (
              <ImageOff aria-hidden className="h-10 w-10 text-text-muted" />
            )}
          </div>
          <div className="flex flex-1 flex-col p-3 md:p-5">
            <div className="mb-2 flex flex-wrap items-start justify-between gap-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-[#8a6b00] dark:text-macsport md:text-xs">
                Linha {product.line}
              </span>
              {product.code && (
                <span className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
                  {product.code}
                </span>
              )}
            </div>
            <h3 className="mb-2 line-clamp-3 text-sm font-bold leading-tight text-foreground md:mb-3 md:text-lg">
              {product.name}
            </h3>
            {product.summary && (
              <p className="mb-4 hidden line-clamp-2 text-sm text-text-muted md:block">{product.summary}</p>
            )}
            <div className="mt-auto border-t border-border pt-2 md:pt-3">
              <Link
                href={product.href}
                aria-label={'Ver detalhes de ' + product.name}
                className="block rounded-full border border-border px-2 py-2 text-center text-xs font-bold text-foreground transition-colors before:absolute before:inset-0 group-hover:border-macsport group-hover:bg-macsport group-hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macsport md:text-sm"
              >
                Ver detalhes
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
