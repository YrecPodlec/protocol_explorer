'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

function getClientLabel(): string {
  return /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? '⌘' : 'Ctrl';
}

/** Подпись модификатора для горячих клавиш: «⌘» на Apple-устройствах, «Ctrl» на остальных. */
export function useModifierKeyLabel(): string {
  return useSyncExternalStore(subscribe, getClientLabel, () => 'Ctrl');
}
