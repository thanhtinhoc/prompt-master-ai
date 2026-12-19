import { useSyncExternalStore } from 'react';

/** Định tuyến bằng hash (#/duong-dan) để chạy được trên mọi hosting tĩnh */
function current(): string {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h.split('?')[0] || 'home';
}

export function useRoute(): string {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('hashchange', cb);
      return () => window.removeEventListener('hashchange', cb);
    },
    current,
  );
}

export function navigate(route: string) {
  window.location.hash = `#/${route}`;
}

export function routeParam(name: string): string | null {
  const q = window.location.hash.split('?')[1];
  return q ? new URLSearchParams(q).get(name) : null;
}
