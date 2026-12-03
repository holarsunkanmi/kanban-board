/** Inline script for <head>: applies the saved or system theme before the page paints. */
export function themeScript(storageKey) {
  return `try{var t=localStorage.getItem('${storageKey}');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark'}}catch(e){}`
}
