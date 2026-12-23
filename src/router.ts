import { useEffect, useState } from 'react';
import { matchRoute } from './routes';

export function navigate(path: string) {
  if (path !== window.location.pathname + window.location.search) {
    window.history.pushState({ inApp: true }, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo(0, 0);
}

export function useRoute() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  useEffect(() => {
    const sync = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  return matchRoute(path.split('?')[0]);
}
