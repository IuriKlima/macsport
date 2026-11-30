'use client';

import { useEffect, useState } from 'react';
import { defaultSettings, getSettings } from '@/lib/settings';

export function useSiteSettings(enabled = true) {
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void getSettings().then(current => {
      if (active) setSettings(current);
    });
    return () => { active = false; };
  }, [enabled]);

  return settings;
}
