'use client'

import { useCallback, useSyncExternalStore } from 'react'

// The theme lives on <html class="dark">, set before first paint by the inline script in layout.js.
// useSyncExternalStore keeps React in sync with it without a hydration mismatch.
function subscribe(callback) {
  const observer = new MutationObserver(callback)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}
const getSnapshot = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')
const getServerSnapshot = () => 'light'

export function useTheme(storageKey) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const toggle = useCallback(() => {
    const next = getSnapshot() === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    document.documentElement.style.colorScheme = next
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      /* storage unavailable */
    }
  }, [storageKey])
  return { theme, toggle }
}
