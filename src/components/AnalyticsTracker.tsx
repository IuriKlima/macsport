"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { incrementPageViews, trackWebsiteEvent } from "@/lib/analytics";

export function AnalyticsTracker() {
  const tracked = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!tracked.current && !window.location.pathname.startsWith("/admin")) {
      incrementPageViews();
      tracked.current = true;
    }
  }, []);

  useEffect(() => {
    if (pathname !== '/equipamentos') return;
    let recorded = false;
    const recordVisit = () => {
      if (!recorded) recorded = trackWebsiteEvent('catalogo_visualizado');
    };
    recordVisit();
    window.addEventListener('macsport-cookie-consent', recordVisit);
    return () => window.removeEventListener('macsport-cookie-consent', recordVisit);
  }, [pathname]);

  return null;
}
