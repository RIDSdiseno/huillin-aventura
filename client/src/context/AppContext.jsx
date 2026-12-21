// Consentimiento de cookies (Ley 21.719) + avisos tipo "toast".
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRIVACY_VERSION } from '../config/site.js';

const AppContext = createContext(null);
const CONSENT_KEY = 'huillin-consent-v1';

function readConsent() {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY));
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [consent, setConsentState] = useState(readConsent);
  const [toast, setToast] = useState('');
  const [cookieOpen, setCookieOpen] = useState(false);

  const setConsent = useCallback((choice) => {
    const value = { ...choice, at: new Date().toISOString(), version: PRIVACY_VERSION };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(value));
    } catch {
      /* modo privado */
    }
    setConsentState(value);
    setCookieOpen(false);
  }, []);

  const notify = useCallback((msg) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <AppContext.Provider value={{ consent, setConsent, cookieOpen, setCookieOpen, notify }}>
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
