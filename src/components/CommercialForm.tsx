'use client';

import type { ReactNode } from 'react';
import { useRef, useState } from 'react';

type CommercialFormType = 'contato' | 'revenda' | 'orcamento';
const sendError = 'Houve um erro ao enviar o formulário. Tente novamente mais tarde.';

export function useCommercialForm(formType: CommercialFormType) {
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  async function submit(fields: Record<string, unknown>) {
    if (inFlight.current) return false;

    inFlight.current = true;
    setPending(true);
    setError('');

    try {
      const response = await fetch(`/api/forms/${formType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      const result: { success?: unknown; error?: unknown } | null = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        setError(typeof result?.error === 'string' ? result.error : sendError);
        return false;
      }

      setSuccess(true);
      return true;
    } catch {
      setError(sendError);
      return false;
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  return { pending, error, success, reset: () => setSuccess(false), submit };
}

export function CommercialFormError({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-xl border border-red-500 bg-red-500/10 p-4 text-sm font-medium text-red-500">
      {error}
    </p>
  );
}

export function CommercialFormConfirmation({ children, className }: { children: ReactNode; className: string }) {
  return (
    <h2 ref={(heading) => { heading?.focus(); }} tabIndex={-1} className={className}>
      {children}
    </h2>
  );
}
