export type Route =
  | { name: 'home' | 'templates' | 'dashboard' | 'admin' | 'showcase' | 'notFound' }
  | { name: 'studio' | 'invite'; param: string };

export function matchRoute(pathname: string): Route {
  const [head = '', param, ...rest] = pathname.split('/').filter(Boolean);
  if (rest.length) return { name: 'notFound' };
  if (param) {
    if (head === 'studio') return { name: 'studio', param };
    if (head === 'i') return { name: 'invite', param };
    return { name: 'notFound' };
  }
  switch (head) {
    case '':
      return { name: 'home' };
    case 'templates':
    case 'dashboard':
    case 'admin':
    case 'showcase':
      return { name: head };
    default:
      return { name: 'notFound' };
  }
}
