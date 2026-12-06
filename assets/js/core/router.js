// Hash router: '#/claims/CLM-1042' -> { view: 'claims', params: ['CLM-1042'] }. Back/forward and deep links work.

export function parseHash(hash = location.hash) {
  const path = hash.replace(/^#\/?/, '');
  const [pathPart, queryPart = ''] = path.split('?');
  const parts = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  return { view: parts[0] || '', params: parts.slice(1), query: new URLSearchParams(queryPart) };
}

export function buildHash(view, ...params) {
  return `#/${[view, ...params].map((p) => encodeURIComponent(p)).join('/')}`;
}

/**
 * @param {(route: ReturnType<typeof parseHash>) => void} onRoute
 * @param {string} fallback default view key
 */
export function createRouter(onRoute, fallback) {
  const handle = () => {
    const route = parseHash();
    if (!route.view) {
      history.replaceState(null, '', buildHash(fallback));
      onRoute(parseHash());
      return;
    }
    onRoute(route);
  };
  window.addEventListener('hashchange', handle);
  return {
    start: handle,
    navigate(view, ...params) {
      const next = buildHash(view, ...params);
      if (location.hash === next) handle();
      else location.hash = next;
    },
    stop() { window.removeEventListener('hashchange', handle); },
  };
}
