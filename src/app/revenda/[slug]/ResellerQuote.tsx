'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from 'zustand';
import { resellerQuoteUrl, type ResellerQuoteProduct } from '@/lib/reseller-storefront';
import { createResellerQuote } from '@/store/resellerQuoteStore';
import styles from './storefront.module.css';

type QuoteContextValue = {
  store: ReturnType<typeof createResellerQuote>;
  whatsapp: string;
  open: () => void;
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

function useQuote() {
  const value = useContext(QuoteContext);
  if (!value) throw new Error('A cotação precisa do contexto da revenda.');
  return value;
}

export function ResellerQuoteProvider({ slug, whatsapp, children }: {
  slug: string;
  whatsapp: string;
  children: ReactNode;
}) {
  const [store] = useState(() => createResellerQuote(slug));
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const persistence = store.persist;
    if (!persistence) return;
    void persistence.rehydrate();
    function sync(event: StorageEvent) {
      if (event.key === persistence.getOptions().name) void persistence.rehydrate();
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [store]);

  return (
    <QuoteContext.Provider value={{ store, whatsapp, open: () => dialog.current?.showModal() }}>
      {children}
      <QuoteDrawer dialog={dialog} />
    </QuoteContext.Provider>
  );
}

export function QuoteButton() {
  const { store, open } = useQuote();
  const units = useStore(store, state => state.items.reduce((count, item) => count + item.quantity, 0));

  return (
    <button
      type="button"
      onClick={open}
      className={styles.button + ' ' + styles.primary + ' shrink-0'}
      aria-haspopup="dialog"
      aria-label={'Minha cotação, ' + units + (units === 1 ? ' item' : ' itens')}
    >
      <ShoppingBag size={19} aria-hidden />
      <span className="hidden sm:inline">Minha cotação</span>
      <span className="grid min-w-6 place-items-center rounded bg-black/10 px-1 py-0.5 text-sm" aria-hidden>{units}</span>
    </button>
  );
}

export function AddToQuote({ product }: { product: ResellerQuoteProduct }) {
  const { store, whatsapp } = useQuote();
  const units = useStore(store, state => state.items.find(item => item.id === product.id)?.quantity ?? 0);
  if (!whatsapp) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => store.getState().add({ id: product.id, name: product.name, code: product.code })}
        aria-label={'Adicionar ' + product.name + ' à cotação'}
        className={styles.button + ' ' + styles.primary + ' w-full'}
      >
        <Plus size={18} aria-hidden />
        {units ? 'Adicionar mais' : 'Adicionar à cotação'}
      </button>
      <span className={units ? 'text-center text-xs text-text-muted' : 'sr-only'} aria-live="polite">
        {units ? units + ' na cotação' : ''}
      </span>
    </div>
  );
}

function QuoteDrawer({ dialog }: { dialog: React.RefObject<HTMLDialogElement | null> }) {
  const { store, whatsapp } = useQuote();
  const items = useStore(store, state => state.items);
  const sendUrl = resellerQuoteUrl(whatsapp, items);

  return (
    <dialog ref={dialog} className={styles.drawer} aria-labelledby="reseller-quote-title">
      <div className="flex items-start justify-between gap-4 border-b border-border p-6">
        <div>
          <h2 id="reseller-quote-title" className="text-2xl font-bold tracking-tight">Minha cotação</h2>
          <p className="mt-1 text-sm text-text-muted">A revenda confirma valores e disponibilidade.</p>
        </div>
        <form method="dialog">
          <button type="submit" aria-label="Fechar cotação" className={styles.button + ' ' + styles.secondary + ' px-2!'}>
            <X size={21} aria-hidden />
          </button>
        </form>
      </div>
      {items.length ? (
        <ul className="flex-1 overflow-y-auto divide-y divide-border px-6">
          {items.map(item => (
            <li key={item.id} className="py-5">
              <p className="font-semibold break-words">{item.name}</p>
              {item.code && <p className="mt-1 text-sm text-text-muted">Cód. {item.code}</p>}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  aria-label={'Diminuir quantidade de ' + item.name}
                  disabled={item.quantity === 1}
                  onClick={() => store.getState().setQuantity(item.id, item.quantity - 1)}
                  className={styles.button + ' ' + styles.secondary + ' px-2! disabled:opacity-40'}
                >
                  <Minus size={16} aria-hidden />
                </button>
                <output className="min-w-8 text-center font-semibold" aria-label={'Quantidade de ' + item.name}>{item.quantity}</output>
                <button
                  type="button"
                  aria-label={'Aumentar quantidade de ' + item.name}
                  onClick={() => store.getState().setQuantity(item.id, item.quantity + 1)}
                  className={styles.button + ' ' + styles.secondary + ' px-2!'}
                >
                  <Plus size={16} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={'Remover ' + item.name}
                  onClick={() => store.getState().setQuantity(item.id, 0)}
                  className="ml-auto rounded-lg p-3 text-text-muted hover:bg-background"
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid flex-1 place-content-center gap-3 p-6 text-center">
          <ShoppingBag size={32} className="mx-auto text-text-muted" aria-hidden />
          <p className="font-semibold">Sua cotação está vazia</p>
          <p className="text-sm text-text-muted">Adicione os equipamentos que deseja cotar.</p>
          <form method="dialog" className="mt-2">
            <button type="submit" className={styles.button + ' ' + styles.secondary}>Continuar vendo equipamentos</button>
          </form>
        </div>
      )}
      {sendUrl && (
        <div className="border-t border-border p-6">
          <a href={sendUrl} target="_blank" rel="noreferrer" className={styles.button + ' ' + styles.waButton + ' w-full'}>
            <MessageCircle size={20} aria-hidden />
            Enviar lista pelo WhatsApp
          </a>
        </div>
      )}
    </dialog>
  );
}
