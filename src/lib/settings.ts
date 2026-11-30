import { db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

export const defaultSettings = {
  emailContato: "contato@macsport.com.br",
  telefoneContato: "11975297371",
  endereco: "Av. Sen. Teotônio Vilela, 8500 - Jardim Casa Grande, São Paulo - SP, 04868-002",
  linkInstagram: "https://www.instagram.com/macsportoficial",
  linkFacebook: "https://www.facebook.com/macsportoficial/?locale=pt_BR",
  linkYoutube: "https://www.youtube.com/@macsportoficial",
  linkLinkedin: "https://www.linkedin.com/company/macsport-ltd/posts/?feedView=all",
  whatsapp: "5511975297371",
};

// Cache de configurações (5 minutos)
let cachedSettings: typeof defaultSettings | null = null;
let settingsCacheTimestamp = 0;
let settingsRequest: Promise<typeof defaultSettings> | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

async function readSettings() {
  try {
    const docRef = doc(db, "configuracoes", "geral");
    const docSnap = await getDoc(docRef);
    cachedSettings = docSnap.exists() ? { ...defaultSettings, ...docSnap.data() } : defaultSettings;
    settingsCacheTimestamp = Date.now();
    return cachedSettings;
  } catch (err) {
    console.error("Erro ao buscar configurações:", err);
    return cachedSettings ?? defaultSettings;
  }
}

export async function getSettings() {
  if (cachedSettings && Date.now() - settingsCacheTimestamp < CACHE_DURATION) {
    return cachedSettings;
  }
  settingsRequest ??= readSettings().finally(() => {
    settingsRequest = null;
  });
  return settingsRequest;
}
