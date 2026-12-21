// Cliente de la API. En producción habla con Express (/api).
// Con VITE_DEMO=1 (versión estática para Netlify) usa la demo en el navegador (lib/demo.js).
export const DEMO = import.meta.env.VITE_DEMO === '1';

export async function api(path, { method = 'GET', body } = {}) {
  if (DEMO) {
    const { demoApi } = await import('./demo.js');
    return demoApi(path, { method, body });
  }
  const res = await fetch('/api' + path, {
    method,
    credentials: 'same-origin',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      // Header anti-CSRF: el servidor rechaza POST/PATCH sin él.
      ...(method !== 'GET' ? { 'X-Requested-With': 'fetch' } : {})
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* respuesta vacía */
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || 'No pudimos completar la solicitud. Intenta de nuevo.');
    err.status = res.status;
    err.field = data && data.field;
    throw err;
  }
  return data;
}
