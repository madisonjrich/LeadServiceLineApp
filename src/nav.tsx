// Very small screen stack: go(screen) moves forward, back() returns.
// No swipe gestures on purpose (gloves); every screen has a big Back button.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { BackHandler } from 'react-native';
import type { PhotoSpot } from './types';

export type Route =
  | { name: 'home' }
  | { name: 'addresses'; pick?: 'inspect' }
  | { name: 'address'; id: string }
  | { name: 'point'; id: string; spot: Exclude<PhotoSpot, 'context'> }
  | { name: 'camera'; id?: string; spot?: PhotoSpot }
  | { name: 'photos'; id: string }
  | { name: 'submit'; id: string }
  | { name: 'exception'; id: string }
  | { name: 'customers'; id?: string }
  | { name: 'report' }
  | { name: 'reportQty' }
  | { name: 'reportNotes' }
  | { name: 'switch' }
  | { name: 'sync' }
  | { name: 'cHome' }
  | { name: 'cAddress'; id: string }
  | { name: 'cStep'; id: string; step: 'arrived' | 'material' | 'qty' | 'done' }
  | { name: 'cUpcoming' };

interface Nav {
  route: Route;
  go: (r: Route) => void;
  back: () => void;
  /** Replace the whole stack (used for Home and role switch). */
  reset: (r: Route) => void;
}

const Ctx = createContext<Nav | null>(null);

export function NavProvider({ children, start }: { children: ReactNode; start: Route }) {
  const [stack, setStack] = useState<Route[]>([start]);
  const go = useCallback((r: Route) => setStack((s) => [...s, r]), []);
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const reset = useCallback((r: Route) => setStack([r]), []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        back();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack, back]);

  return <Ctx.Provider value={{ route: stack[stack.length - 1], go, back, reset }}>{children}</Ctx.Provider>;
}

export function useNav(): Nav {
  const n = useContext(Ctx);
  if (!n) throw new Error('useNav outside NavProvider');
  return n;
}
