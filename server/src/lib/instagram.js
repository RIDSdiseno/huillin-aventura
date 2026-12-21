// Últimas publicaciones de @huillinaventura (Instagram API con inicio de sesión de Instagram).
// El token se guarda cifrado en la base y se renueva solo cada 50 días.
const GRAPH = 'https://graph.instagram.com';
const CACHE_MS = 30 * 60 * 1000;
const REFRESH_MS = 50 * 24 * 60 * 60 * 1000;

export function createInstagram(store) {
  let cache = { at: 0, posts: [] };
  const meta = () => store.db.meta;

  async function refreshIfNeeded() {
    const m = meta();
    if (!m.igToken || Date.now() - (m.igTokenAt || 0) < REFRESH_MS) return;
    try {
      const r = await fetch(`${GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(m.igToken)}`, { signal: AbortSignal.timeout(8000) });
      if (r.ok) {
        const d = await r.json();
        if (d.access_token) {
          m.igToken = d.access_token;
          m.igTokenAt = Date.now();
          store.save();
        }
      }
    } catch {
      /* se reintenta en la próxima carga */
    }
  }

  return {
    connected: () => Boolean(meta().igToken),
    async setToken(token) {
      meta().igToken = token;
      meta().igTokenAt = Date.now();
      store.save();
      cache = { at: 0, posts: [] };
    },
    async posts() {
      if (!meta().igToken) return { connected: false, posts: [] };
      if (Date.now() - cache.at < CACHE_MS) return { connected: true, posts: cache.posts };
      await refreshIfNeeded();
      try {
        const r = await fetch(`${GRAPH}/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=12&access_token=${encodeURIComponent(meta().igToken)}`, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error(String(r.status));
        const d = await r.json();
        const posts = (d.data || [])
          .map((p) => ({ id: p.id, url: p.permalink, image: p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url, caption: (p.caption || '').slice(0, 140) }))
          .filter((p) => p.image);
        cache = { at: Date.now(), posts };
        return { connected: true, posts };
      } catch (e) {
        console.error('[instagram]', e.message);
        return { connected: true, posts: cache.posts };
      }
    }
  };
}
