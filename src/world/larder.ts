import { DefaultLoadingManager } from 'three'
import sizes from './house-files.json' with { type: 'json' }

/** Everything the house is made of is fetched once, before the door opens, and kept here. After that a walk never waits for a download, and a room that was let go of comes back from here. */
const kept = new Map<string, string>(), full = (path: string) => new URL(path, document.baseURI).href, base = import.meta.env.BASE_URL
DefaultLoadingManager.setURLModifier(url => kept.get(full(url)) ?? url)

const files: Record<string, number> = sizes
let share = 0; const listeners = new Set<() => void>()
/** How far along the opening is, from 0 to 1: nine tenths are the downloads, counted in bytes, and the last tenth is putting the rooms together. */
export const progress = () => share
export const onProgress = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }
export function tellProgress(value: number) { if (value > share) { share = Math.min(1, value); listeners.forEach(l => l()) } }

/** The files this screen will use: small paintings for a phone, large ones otherwise. */
export function shoppingList(compact: boolean, all: Record<string, number> = files) {
  const tall = innerWidth < innerHeight
  return Object.keys(all).filter(path => {
    const name = path.split('/').pop()!
    if (path.startsWith('rooms/') && name.endsWith('.webp')) return `${path.replace(/(-small)?\.webp$/, '')}-small.webp` in all ? name.includes('-small') === compact : true
    if (path.startsWith('painted/opening-')) return false
    if (path.startsWith('painted/map/floor-')) return name.includes('-small') || !compact && devicePixelRatio > 1
    if (path.startsWith('painted/map/paper-')) return false
    if (path.startsWith('painted/book/')) return name === 'cover-small.webp' || name === (tall ? 'tall.webp' : 'wide.webp')
    return name !== 'draco_decoder.js' // only for browsers without WebAssembly
  })
}

/** What is put together first is fetched first: the garden and the living room, then room by room in the order they are met, then the book and the art room. */
const turns = [/^(models|decoders)|^painted\/[^/]+$|^painted\/plates|^rooms\/living|screen-projects/, /^rooms\/sitting/, /^rooms\/study/, /^rooms\/community|^media/, /./]
/** Whether everything is here. */
export const pantry = { full: false }
let stocking: Promise<void> | undefined
/** Fetches the lot, six at a time, and says each time another part of the house is complete. A file that will not come is left for whoever needs it to ask for again. */
export function stock(compact: boolean, complete: (turn: number) => void) {
  return stocking ??= (async () => {
    const list = shoppingList(compact), total = list.reduce((sum, path) => sum + files[path], 0), turnOf = (path: string) => turns.findIndex(t => t.test(path)), left = turns.map((_, i) => list.filter(p => turnOf(p) === i).length), queue = list.sort((a, b) => turnOf(a) - turnOf(b) || files[b] - files[a]); let got = 0, said = 0
    const fetchOne = async (path: string) => {
      let mine = 0; const count = (n: number) => { const more = Math.min(n, files[path] - mine); if (more <= 0) return; mine += more; got += more; tellProgress(got / total * .9) }
      for (let attempt = 0; attempt < 2; attempt++) try {
        const answer = await fetch(base + path); if (!answer.ok || !answer.body) throw new Error(`${answer.status} ${path}`)
        const reader = answer.body.getReader(), parts: BlobPart[] = []; let read = 0
        for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value as Uint8Array<ArrayBuffer>); read += value.length; count(read - mine) }
        kept.set(full(base + path), URL.createObjectURL(new Blob(parts, { type: answer.headers.get('content-type') ?? '' }))); break
      } catch { /* once more, then without it */ }
      count(files[path]); left[turnOf(path)]--; while (said < turns.length && !left[said]) complete(said++)
    }
    await Promise.all(Array.from({ length: 6 }, async () => { for (let path = queue.shift(); path; path = queue.shift()) await fetchOne(path) }))
    pantry.full = true
  })()
}
