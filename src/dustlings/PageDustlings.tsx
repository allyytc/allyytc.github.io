import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { shape } from './rig'
import type { Name } from './rig'
import { posed } from './poses'
import type { Act } from './poses'
import { useDustlings } from './store'

/** The 3D part is fetched only when one is about to appear. Without WebGL they stay at home. */
export const load = () => import('./snap').then(m => { if (!m.canSnap()) throw new Error('no 3D here'); return m.snap })
type Snap = Awaited<ReturnType<typeof load>>
const PEEKERS: readonly Name[] = ['pebble', 'sprout', 'bristle', 'misty', 'doodle', 'pippin', 'ember']
/** Edges worth peeking over: cards and bands of a page. */
const LEDGES = '.panel-band, .project-tile, .event-card, .case-section, .me-card, .page-head, .involvement-contact, .case-header'
const WIDE = 96, TALL = 80

/** Two at most on a page: one looks over the top of a card, and Dozy sleeps on another. They only take places where nothing is written and nothing can be pressed, keep nearly still, and are decoration to a screen reader. */
export default function PageDustlings({ within }: { within: RefObject<HTMLElement | null> }) {
  const out = useDustlings(), still = useReducedMotion(), layer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = within.current, home = layer.current; if (!out || !root || !home) return
    let over = false, frame = 0, last = 0; const mouse = { x: -1e4, y: -1e4 }, sharp = Math.min(2, devicePixelRatio || 1)
    interface One { name: Name; canvas: HTMLCanvasElement; act: Act; since: number; up: number; want: number; next: number; clock: number; check: number; x: number; y: number; placed: boolean }
    const make = (name: Name, i: number): One => { const canvas = document.createElement('canvas'); canvas.width = WIDE * sharp; canvas.height = TALL * sharp; canvas.className = 'page-dustling'; home.append(canvas); return { name, canvas, act: name === 'dozy' ? 'sleep' : 'peek', since: 0, up: still ? 1 : 0, want: still ? 1 : 0, next: performance.now() + 1400 + i * 2600, check: 0, clock: Math.random() * 40, x: 0, y: 0, placed: false } }
    const folk = [make(PEEKERS[Math.floor(Math.random() * PEEKERS.length)], 0), ...(Math.random() < .6 ? [make('dozy', 1)] : [])]
    /** Everything on the page that is written, shown or pressed, as boxes. */
    const taken = () => [...root.querySelectorAll('p, h3, h4, h5, li, dt, dd, figcaption, a, button, summary, input, img, video, iframe, [role=tab], .dialog-head')].map(el => el.getBoundingClientRect()).filter(r => r.width && r.height)
    /** Whether a patch of the page is bare: none of those under it. */
    const bare = (x: number, y: number, boxes: DOMRect[]) => boxes.every(q => q.left >= x + WIDE + 6 || q.right <= x - 6 || q.top >= y + TALL || q.bottom <= y)
    const place = (one: One) => {
      const frameBox = root.getBoundingClientRect(), others = folk.filter(f => f !== one && f.placed), boxes = taken(), found: [number, number][] = []
      for (const el of root.querySelectorAll<HTMLElement>(LEDGES)) { const r = el.getBoundingClientRect(); if (r.width < WIDE * 1.4 || r.top < frameBox.top + 90 || r.top > frameBox.bottom - 60) continue; for (const k of [.84, .12, .6]) { const x = r.left + (r.width - WIDE) * k, y = r.top - TALL; if (bare(x, y, boxes) && others.every(o => Math.abs(o.x - (x - frameBox.left)) > WIDE * 1.5 || Math.abs(o.y - (y - frameBox.top + root.scrollTop)) > 90)) found.push([x - frameBox.left + root.scrollLeft, y - frameBox.top + root.scrollTop]) } }
      const spot = found[Math.floor(Math.random() * found.length)]; one.placed = Boolean(spot); one.canvas.style.display = spot ? 'block' : 'none'; if (spot) { [one.x, one.y] = spot; Object.assign(one.canvas.style, { left: `${one.x}px`, top: `${one.y}px` }) }
      return one.placed
    }
    const draw = (one: One, snap: Snap, now: number) => {
      const c = one.canvas.getContext('2d')!, r = one.canvas.getBoundingClientRect(), dx = mouse.x - r.left - WIDE / 2, dy = mouse.y - r.top - 50, d = Math.hypot(dx, dy), s = shape[one.name], unit = (one.name === 'dozy' ? 74 : 66) / (s.w * 2), sunk = one.name === 'dozy' ? 0 : s.h * unit * .42
      c.clearRect(0, 0, one.canvas.width, one.canvas.height)
      const p = posed(one.name, { act: one.act, t: (now - one.since) / 1000, clock: one.clock + now / 1000, look: d < 420 ? [Math.max(-1.2, Math.min(1.2, dx / 90)), Math.max(-1, Math.min(1, dy / 90))] : [0, .2], way: 0, hop: -1, stretch: 1, blink: !still && (now / 1000 + one.clock) % 4.3 < .13, still })
      if (one.act === 'peek') p.paws = [[-52, -s.h * .42 - 8], [52, -s.h * .42 - 8]]
      snap(c, one.name, p, { x: WIDE / 2, y: TALL + sunk + (1 - one.up) * (TALL + 4), unit, wide: WIDE, tall: TALL, sharp, clock: still ? 2 : one.clock + now / 1000 })
    }
    void load().then(snap => {
      if (over) return
      if (still) { const once = () => folk.forEach(o => { if (place(o)) draw(o, snap, 0) }); const t = setTimeout(once, 900); stop = () => clearTimeout(t); return }
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick); if (now - last < 70) return; const dt = Math.min(.2, (now - last) / 1000); last = now
        for (const o of folk) {
          if (now > o.next) { if (o.want === 0) { o.act = o.name === 'dozy' ? 'sleep' : 'peek'; o.since = now; o.want = place(o) ? 1 : 0; o.next = now + (o.want ? (o.name === 'dozy' ? 60000 : 15000 + Math.random() * 12000) : 5000) } else { o.want = 0; o.next = now + 7000 + Math.random() * 9000 } }
          if (!o.placed) continue
          const at = o.y - root.scrollTop, moved = o.want && now > o.check; if (moved) o.check = now + 700 // the page can shift under them: a photograph arrives, a part opens
          if (o.want && (at < 40 || at > root.clientHeight - 30 || moved && !bare(o.x + root.getBoundingClientRect().left, at + root.getBoundingClientRect().top, taken()))) { o.placed = false; o.want = 0; o.up = 0; o.canvas.style.display = 'none'; o.next = now + 1600; continue } // scrolled away: come up again where the visitor is
          if (o.act !== 'peek' && o.act !== 'sleep' && now - o.since > 1700) { o.act = o.name === 'dozy' ? 'sleep' : 'peek'; o.since = now }
          o.up += (o.want - o.up) * (1 - Math.exp(-dt * 7)); if (o.want === 0 && o.up < .02) { o.placed = false; o.canvas.style.display = 'none'; continue }
          draw(o, snap, now)
        }
      }
      const run = () => { cancelAnimationFrame(frame); if (!document.hidden) frame = requestAnimationFrame(tick) }; run(); document.addEventListener('visibilitychange', run); stop = () => document.removeEventListener('visibilitychange', run)
    }, () => {})
    let stop = () => {}
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY }
    /** Hovering pleases them; a press sends them ducking, to come up somewhere else. */
    const over_ = (e: Event) => { const o = folk.find(f => f.canvas === e.target); if (o && !still) { o.act = o.act === 'sleep' ? 'puzzled' : 'glad'; o.since = performance.now() } }
    const press = (e: Event) => { const o = folk.find(f => f.canvas === e.target); if (!o || still) return; const now = performance.now(); o.act = 'startle'; o.since = now; o.next = now + 450 }
    root.addEventListener('pointermove', move, { passive: true }); home.addEventListener('pointerover', over_); home.addEventListener('click', press)
    return () => { over = true; stop(); cancelAnimationFrame(frame); root.removeEventListener('pointermove', move); home.removeEventListener('pointerover', over_); home.removeEventListener('click', press); home.replaceChildren() }
  }, [out, still, within])
  return <div ref={layer} className="page-dustlings" aria-hidden="true" />
}
