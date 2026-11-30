import { db } from "./firebase";
import { doc, getDoc, setDoc, updateDoc, increment } from "firebase/firestore";

type WebsiteEvent = 'catalogo_visualizado' | 'orcamento_recebido' | 'orcamento_whatsapp';
type ClarityWindow = Window & { clarity?: (action: 'event', event: WebsiteEvent) => void };

export function trackWebsiteEvent(event: WebsiteEvent) {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem('macsport-cookie-consent') !== 'true') return false;
    const clarity = (window as ClarityWindow).clarity;
    if (!clarity) return false;
    clarity('event', event);
    return true;
  } catch {
    return false;
  }
}

export async function incrementPageViews() {
  try {
    const docRef = doc(db, "analytics", "pageviews");
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      await updateDoc(docRef, {
        count: increment(1)
      });
    } else {
      await setDoc(docRef, {
        count: 1
      });
    }
  } catch (error) {
    console.error("Failed to increment page views:", error);
  }
}
