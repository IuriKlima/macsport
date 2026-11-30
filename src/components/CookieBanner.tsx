"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

const consentKey = "macsport-cookie-consent";

function subscribeToConsent(callback: () => void) {
  window.addEventListener(consentKey, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(consentKey, callback);
    window.removeEventListener("storage", callback);
  };
}

function shouldShowConsent() {
  try {
    return localStorage.getItem(consentKey) !== "true";
  } catch {
    return true;
  }
}

export function CookieBanner() {
  const [dismissed, setDismissed] = useState(false);
  const show = useSyncExternalStore(subscribeToConsent, shouldShowConsent, () => false);

  const acceptCookies = () => {
    try {
      localStorage.setItem(consentKey, "true");
      window.dispatchEvent(new Event(consentKey));
    } catch {
      setDismissed(true);
    }
  };

  if (!show || dismissed) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-sm text-white z-[9999] px-4 py-4 border-t border-yellow-500/30">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-gray-300">
          <p>
            Utilizamos cookies para melhorar sua experiência em nosso site e personalizar conteúdo. Ao continuar navegando, você concorda com a nossa{" "}
            <Link href="/politica-de-privacidade" className="text-macsport hover:underline font-medium">Política de Privacidade</Link> e{" "}
            <Link href="/termos-de-uso" className="text-macsport hover:underline font-medium">Termos de Uso</Link>.
          </p>
        </div>
        <div className="flex-shrink-0 flex gap-3 w-full sm:w-auto">
          <button 
            onClick={acceptCookies}
            className="w-full sm:w-auto px-6 py-2 bg-macsport text-black font-semibold rounded hover:bg-yellow-400 transition-colors"
          >
            Aceitar e Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
