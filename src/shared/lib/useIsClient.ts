'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** true только после гидратации — безопасно для порталов и обращений к `document`. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
