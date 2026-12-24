import { useSyncExternalStore } from 'react'

/** Whether the dustlings are out, shared by the rooms and the page and remembered between visits. */
const KEY = 'dustlings', listeners = new Set<() => void>()
const read = () => { try { return localStorage.getItem(KEY) !== 'hidden' } catch { return true } }
let out = read()
export const dustlingsOut = () => out
export function showDustlings(next: boolean) { out = next; try { localStorage.setItem(KEY, next ? 'out' : 'hidden') } catch { /* private mode: only for this visit */ } listeners.forEach(l => l()) }
const watch = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useDustlings = () => useSyncExternalStore(watch, dustlingsOut)
/** Pebble's envelope has a real button lying over it (LetterButton.tsx); the room keeps it in place. */
export const letter = { button: null as HTMLButtonElement | null, hot: false }
