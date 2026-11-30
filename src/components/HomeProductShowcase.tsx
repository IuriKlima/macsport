'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { EquipamentosGrid } from '@/app/equipamentos/EquipamentosGrid';
import type { HomeShowcaseSection } from '@/lib/catalog';

export function HomeProductShowcase({ sections }: { sections: HomeShowcaseSection[] }) {
  const [activeSlug, setActiveSlug] = useState(sections[0]?.slug);
  const active = sections.find(section => section.slug === activeSlug) ?? sections[0];
  if (!active) return null;

  return (
    <div className="w-full">
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4" role="group" aria-label="Linhas em destaque">
        {sections.map(section => (
          <button
            key={section.slug}
            type="button"
            aria-pressed={active.slug === section.slug}
            onClick={() => setActiveSlug(section.slug)}
            className={
              'relative aspect-[3/2] overflow-hidden rounded-[1.5rem] border bg-card-bg transition-colors hover:border-macsport focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macsport ' +
              (active.slug === section.slug ? 'border-macsport ring-2 ring-macsport/45' : 'border-border')
            }
          >
            <Image
              src={section.logo}
              alt={section.slug}
              fill
              className="object-cover"
              sizes="(max-width: 767px) 50vw, 240px"
            />
          </button>
        ))}
      </div>

      <EquipamentosGrid products={active.products} />

      <div className="mt-8 flex justify-center">
        <Link
          href={'/equipamentos?linha=' + encodeURIComponent(active.slug)}
          className="rounded-full bg-macsport px-7 py-3 text-sm font-bold text-black transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-macsport"
        >
          Ver todos da linha {active.slug}
        </Link>
      </div>
    </div>
  );
}
