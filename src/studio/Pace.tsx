import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

const STEPS = [1, .84, .7, .58, .48]
/** Keeps the picture moving at the screen's own pace while there is something to see, and stops when the page is hidden, a panel covers the room, or motion is reduced. */
export function Ticker({ still, blocked }: { still: boolean; blocked: boolean }) {
  const { invalidate } = useThree()
  useEffect(() => {
    if (still || blocked) return
    let frame = 0
    const tick = () => { invalidate(); frame = requestAnimationFrame(tick) }
    const wake = () => { cancelAnimationFrame(frame); if (!document.hidden) frame = requestAnimationFrame(tick) }
    wake(); document.addEventListener('visibilitychange', wake)
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', wake) }
  }, [still, blocked, invalidate])
  return null
}

/** The picture is drawn at the screen's own sharpness. If a device cannot keep up it is drawn a little smaller, one step at a time, and goes back up once there is room again. */
export function Sharpness({ compact, onScale }: { compact: boolean; onScale: (scale: number) => void }) {
  const seen = useRef({ gaps: [] as number[], step: 0, last: 0, calm: 0, wait: 4000, raised: 0, born: 0 })
  useFrame(() => {
    const s = seen.current, now = performance.now(), gap = now - s.last; s.last = now; s.born ||= now; if (now - s.born < 4000) return // the first seconds are busy with arriving
    if (gap > 140) { s.gaps.length = 0; return } // a pause or a room arriving, not the pace of drawing
    s.gaps.push(gap); if (s.gaps.length < 40) return
    const typical = [...s.gaps].sort((a, b) => a - b)[24]; s.gaps.length = 0
    if (typical > (compact ? 27 : 21)) {
      if (s.step < STEPS.length - 1) { s.step++; onScale(STEPS[s.step]) }
      if (s.raised && now - s.raised < 5000) s.wait = Math.min(60000, s.wait * 2.5) // it was too soon: try again later
      s.raised = 0; s.calm = now
    } else if (typical > (compact ? 21 : 18.5)) s.calm = now
    else if (s.step > 0 && now - s.calm > s.wait) { s.step--; onScale(STEPS[s.step]); s.raised = s.calm = now }
  })
  return null
}
