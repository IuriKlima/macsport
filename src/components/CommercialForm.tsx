'use client';

import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import TurnstileWidget from '@/components/TurnstileWidget';

type CommercialFormType = 'contato' | 'revenda' | 'orcamento';
const sendError = 'Houve um erro ao enviar o formulário. Tente novamente mais tarde.';

export function useCommercialForm(formType: CommercialFormType) {
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const inFlight = useRef(false);

  async function submit(fields: Record<string, unknown>) {
    if (!token || inFlight.current) return false;

    inFlight.current = true;
    setPending(true);
    setError('');

    try {
      const response = await fetch(`/api/forms/${formType}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, token }),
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
      setToken('');
      setVerificationAttempt((attempt) => attempt + 1);
      setPending(false);
      inFlight.current = false;
    }
  }

  return { pending, error, success, reset: () => setSuccess(false), submit, token, setToken, verificationAttempt };
}

export function CommercialFormChallenge({ siteKey, attempt, onTokenChange }: {
  siteKey?: string;
  attempt: number;
  onTokenChange: (token: string) => void;
}) {
  return siteKey ? (
    <TurnstileWidget key={attempt} siteKey={siteKey} onTokenChange={onTokenChange} />
  ) : (
    <p role="status" className="text-sm text-red-500">
      O envio por formulário está temporariamente indisponível.
    </p>
  );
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
