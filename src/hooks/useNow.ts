import { useEffect, useState } from 'react';
/** Re-renders every `ms` so relative times ("12 seconds ago") stay honest. */
export function useNow(ms = 15_000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return now;
}
