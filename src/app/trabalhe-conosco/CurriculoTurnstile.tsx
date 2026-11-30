'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

interface TurnstileApi {
  ready(callback: () => void): void;
  render(container: HTMLElement, options: {
    sitekey: string;
    language: string;
    appearance: 'interaction-only';
    'response-field': false;
    callback: (token: string) => void;
    'expired-callback': () => void;
    'timeout-callback': () => void;
    'error-callback': () => void;
  }): string | undefined;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export default function CurriculoTurnstile({ siteKey, onTokenChange }: {
  siteKey: string;
  onTokenChange: (token: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [verificationError, setVerificationError] = useState(false);

  useEffect(() => {
    const turnstile = window.turnstile;
    const element = container.current;
    if (!scriptReady || !turnstile || !element) return;

    let active = true;
    let widgetId: string | undefined;
    const clearToken = () => onTokenChange('');
    const showError = () => {
      clearToken();
      setVerificationError(true);
    };

    turnstile.ready(() => {
      if (!active) return;
      try {
        widgetId = turnstile.render(element, {
          sitekey: siteKey,
          language: 'pt-br',
          appearance: 'interaction-only',
          'response-field': false,
          callback: (token) => {
            setVerificationError(false);
            onTokenChange(token);
          },
          'expired-callback': clearToken,
          'timeout-callback': clearToken,
          'error-callback': showError,
        });
        if (!widgetId) showError();
      } catch {
        showError();
      }
    });

    return () => {
      active = false;
      if (widgetId) turnstile.remove(widgetId);
    };
  }, [onTokenChange, scriptReady, siteKey]);

  return (
    <>
      <div ref={container} />
      <Script
        id="curriculo-turnstile"
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => {
          if (window.turnstile) setScriptReady(true);
          else setVerificationError(true);
        }}
        onError={() => setVerificationError(true)}
      />
      {verificationError && (
        <p role="alert" className="text-sm text-red-500">
          A verificação de segurança falhou. Atualize a página para tentar novamente.
        </p>
      )}
    </>
  );
}
