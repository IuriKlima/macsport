'use client';

import { useState, type FormEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import { limitesFormulario } from '@/lib/commercial-form-options';
import { resellerWhatsappUrl } from '@/lib/reseller-storefront';
import styles from '../storefront.module.css';

const labelClass = 'mb-1.5 block text-sm font-semibold';

export default function ResellerContactForm({ resellerName, whatsapp }: { resellerName: string; whatsapp: string }) {
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('nome') ?? '').trim();
    const phone = String(fields.get('telefone') ?? '').trim();
    const email = String(fields.get('email') ?? '').trim();
    const message = String(fields.get('mensagem') ?? '').trim();

    if (!name || !phone || !message) {
      setError('Preencha nome, telefone e mensagem.');
      return;
    }

    setError('');
    const text = [
      'Olá, ' + resellerName + '! Vim pelo site da revenda.',
      '',
      'Nome: ' + name,
      'Telefone: ' + phone,
      ...(email ? ['E-mail: ' + email] : []),
      '',
      message,
    ].join('\n');
    window.location.assign(resellerWhatsappUrl(whatsapp, text));
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-xl font-bold">Envie sua mensagem</h2>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      <div>
        <label htmlFor="reseller-contact-name" className={labelClass}>Nome</label>
        <input id="reseller-contact-name" name="nome" autoComplete="name" maxLength={limitesFormulario.nome} required className={styles.field} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reseller-contact-phone" className={labelClass}>Telefone / WhatsApp</label>
          <input id="reseller-contact-phone" name="telefone" type="tel" autoComplete="tel" maxLength={limitesFormulario.telefone} required className={styles.field} />
        </div>
        <div>
          <label htmlFor="reseller-contact-email" className={labelClass}>E-mail (opcional)</label>
          <input id="reseller-contact-email" name="email" type="email" autoComplete="email" maxLength={limitesFormulario.email} className={styles.field} />
        </div>
      </div>
      <div>
        <label htmlFor="reseller-contact-message" className={labelClass}>Mensagem</label>
        <textarea id="reseller-contact-message" name="mensagem" rows={5} maxLength={2000} required className={styles.field + ' resize-y'} />
      </div>
      <button type="submit" className={styles.button + ' ' + styles.waButton}>
        <MessageCircle size={20} aria-hidden />
        Continuar no WhatsApp
      </button>
      <p className="text-sm text-text-muted">Revise e envie a mensagem na conversa com a loja.</p>
    </form>
  );
}
