'use client';

import type { FormEvent } from 'react';
import {
  CommercialFormChallenge, CommercialFormConfirmation, CommercialFormError, useCommercialForm,
} from '@/components/CommercialForm';
import { assuntosContato, limitesFormulario } from '@/lib/commercial-form-options';

const fieldClass = 'w-full bg-background border border-border rounded-[2rem] px-4 py-3 text-foreground focus:outline-none focus:border-[#F5C400] transition-colors';
const labelClass = 'text-sm font-medium text-text-muted';

export default function ContatoForm({ siteKey }: { siteKey?: string }) {
  const { pending, success, error, submit, reset, token, setToken, verificationAttempt } = useCommercialForm('contato');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(Object.fromEntries(new FormData(event.currentTarget)));
  }

  if (success) {
    return (
      <div className="space-y-4 py-8 text-center">
        <CommercialFormConfirmation className="text-2xl font-bold">Mensagem enviada</CommercialFormConfirmation>
        <p className="text-text-muted">Sua mensagem foi encaminhada à equipe da Macsport.</p>
        <button type="button" onClick={reset} className="rounded-full border border-[#F5C400] px-6 py-3 font-bold hover:bg-[#F5C400] hover:text-black">
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={pending} className="space-y-6">
      <CommercialFormError error={error} />
      <fieldset disabled={pending} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="nome" className={labelClass}>Nome completo</label>
            <input required type="text" id="nome" name="nome" autoComplete="name" maxLength={limitesFormulario.nome} className={fieldClass} placeholder="Seu nome" />
          </div>
          <div className="space-y-2">
            <label htmlFor="empresa" className={labelClass}>Empresa / Academia (opcional)</label>
            <input type="text" id="empresa" name="empresa" autoComplete="organization" maxLength={limitesFormulario.empresa} className={fieldClass} placeholder="Nome da sua academia" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="email" className={labelClass}>E-mail</label>
            <input required type="email" id="email" name="email" autoComplete="email" maxLength={limitesFormulario.email} className={fieldClass} placeholder="seu@email.com" />
          </div>
          <div className="space-y-2">
            <label htmlFor="telefone" className={labelClass}>Telefone / WhatsApp (opcional)</label>
            <input type="tel" id="telefone" name="telefone" autoComplete="tel" maxLength={limitesFormulario.telefone} className={fieldClass} placeholder="(00) 00000-0000" />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="assunto" className={labelClass}>Assunto</label>
          <select required id="assunto" name="assunto" defaultValue="" className={fieldClass}>
            <option value="">Selecione um assunto</option>
            {Object.entries(assuntosContato).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="mensagem" className={labelClass}>Mensagem</label>
          <textarea required id="mensagem" name="mensagem" rows={5} maxLength={limitesFormulario.mensagem} className={`${fieldClass} resize-y`} placeholder="Como podemos te ajudar?" />
        </div>
      </fieldset>

      <CommercialFormChallenge siteKey={siteKey} attempt={verificationAttempt} onTokenChange={setToken} />

      <button type="submit" disabled={pending || !token} className="w-full rounded-[2rem] bg-[#F5C400] py-4 text-lg font-bold text-black transition-colors hover:bg-yellow-500 disabled:opacity-70">
        {pending ? 'Enviando...' : 'Enviar mensagem'}
      </button>
    </form>
  );
}
