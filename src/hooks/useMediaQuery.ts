import { useSyncExternalStore } from 'react'

export const useMediaQuery = (query: string) => useSyncExternalStore(
  changed => { const media = matchMedia(query); media.addEventListener('change', changed); return () => media.removeEventListener('change', changed) },
  () => matchMedia(query).matches, () => false)
