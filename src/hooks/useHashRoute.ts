import { useEffect, useState } from 'react';

export const ROUTES = ['overview', 'releases', 'integrations', 'activity', 'settings'] as const;
export type Route = (typeof ROUTES)[number];

const read = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, '') as Route;
  return ROUTES.includes(h) ? h : 'overview';
};

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
