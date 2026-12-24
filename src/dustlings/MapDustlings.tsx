import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { load } from './PageDustlings'
import { posed } from './poses'
import type { Act } from './poses'
import { shape } from './rig'
import type { Name } from './rig'
import { useDustlings } from './store'

/** Where each one is on the plan, in shares of the picture, and which way it looks. */
const folk: Record<'ground' | 'upper', readonly { name: Name; at: [number, number]; act: Act; way: number }[]> = {
  ground: [{ name: 'ember', at: [.425, .25], act: 'work', way: .8 }, { name: 'bristle', at: [.8, .56], act: 'work', way: .5 }, { name: 'pippin', at: [.3, .665], act: 'work', way: -.4 }, { name: 'pebble', at: [.5, .8], act: 'work', way: .2 }],
  upper: [{ name: 'misty', at: [.22, .24], act: 'work', way: -.7 }, { name: 'dozy', at: [.82, .3], act: 'sleep', way: .3 }, { name: 'doodle', at: [.31, .63], act: 'work', way: -.4 }, { name: 'sprout', at: [.8, .635], act: 'work', way: .5 }],
}
const SIZE = 64
/** Tiny dustlings going about the drawing. They are only drawn on it: nothing here can be pressed or gets in the way. */
export default function MapDustlings({ floor }: { floor: 'ground' | 'upper' }) {
  const out = useDustlings(), still = useReducedMotion(), home = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!out || !home.current) return; let frame = 0, last = 0, over = false; const canvases = [...home.current.querySelectorAll('canvas')], sharp = Math.min(3, (devicePixelRatio || 1) * 1.5)
    const draw = (snap: Awaited<ReturnType<typeof load>>, now: number) => canvases.forEach((canvas, i) => {
      const one = folk[floor][i], c = canvas.getContext('2d')!, t = now / 1000 + i * 7.3, unit = SIZE * .62 / (shape[one.name].w * 2)
      c.setTransform(sharp, 0, 0, sharp, 0, 0); c.clearRect(0, 0, SIZE, SIZE); c.fillStyle = '#2a150a55'; c.beginPath(); c.ellipse(SIZE / 2, SIZE - 7, 15, 4.5, 0, 0, 7); c.fill()
      snap(c, one.name, posed(one.name, { act: one.act, t: t % 14, clock: t, look: [0, .2], way: one.way, hop: -1, stretch: 1, blink: !still && t % 4.1 < .13, still }), { x: SIZE / 2, y: SIZE - 6, unit, wide: SIZE, tall: SIZE, sharp, clock: t })
    })
    void load().then(snap => { if (over) return; if (still) { draw(snap, 2000); return } const tick = (now: number) => { frame = requestAnimationFrame(tick); if (now - last < 80) return; last = now; draw(snap, now) }; frame = requestAnimationFrame(tick) }, () => {})
    canvases.forEach(c => { c.width = c.height = SIZE * sharp })
    return () => { over = true; cancelAnimationFrame(frame) }
  }, [out, still, floor])
  return out ? <div ref={home} className="map-dustlings" aria-hidden="true">{folk[floor].map(f => <canvas key={f.name} style={{ left: `${f.at[0] * 100}%`, top: `${f.at[1] * 100}%` }} />)}</div> : null
}
