import { useEffect, useRef } from 'react'
import { setIntroProgress } from './introState'
import { follow } from './follow'
import { AT_WATER } from './introCamera'
import LoadingScreen from '../components/LoadingScreen'
import TopLinks from '../components/TopLinks'
import { BookButton } from '../components/HouseBook'
import './intro.css'

interface Props { ready: boolean; /** The walk has reached the living room. */ inside: boolean; onDone: () => void; onBook: () => void; onResume: () => void; onContact: () => void }

/** The scroll that walks you out of the wood. The scene itself is 3D; this holds the words, the quick links and the scroll track. */
export default function IntroScroll({ ready, inside, onDone, onBook, onResume, onContact }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    const element = root.current!
    element.focus({ preventScroll: true })
    let frame = 0, end = 0, words = 0, p = 0
    // The end of the scroll is not the end of the walk: the bunny goes home at its own pace, and the camera with it.
    const arrive = () => { if (!follow.live || follow.seen > .989) done.current(); else end = requestAnimationFrame(arrive) }
    const apply = () => {
      frame = 0
      p = Math.min(1, element.scrollTop / Math.max(1, element.scrollHeight - element.clientHeight))
      setIntroProgress(p)
      cancelAnimationFrame(end); if (p > .995) arrive()
    }
    // The words go by where the bunny is, not by the scrollbar, which is often far ahead of it: the welcome waits until it has reached the water (owner request, 2026-12-23).
    const speak = () => {
      words = requestAnimationFrame(speak)
      const at = follow.live ? follow.progress : p, seen = follow.live ? follow.seen : p, step = p < .1 && at < .17 ? 'start' : at > .17 && at < .36 ? 'forest' : at >= AT_WATER - .001 && seen < .87 ? 'welcome' : 'quiet'
      if (element.dataset.step !== step) element.dataset.step = step
    }
    const scroll = () => { frame ||= requestAnimationFrame(apply) }
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) done.current() } // with the book open, Escape only closes the book
    apply(); speak()
    element.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('keydown', key, true)
    return () => {
      cancelAnimationFrame(frame); cancelAnimationFrame(end); cancelAnimationFrame(words)
      element.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', key, true)
      setIntroProgress(null)
    }
  }, [])

  return (
    <div ref={root} className="intro" data-ready={ready} tabIndex={0} role="region" aria-label="Introduction. Scroll to reach the studio, or press Escape to skip.">
      <div className="intro-stage">
        {/* Only the name, what Ally does and these two lines are written over the walk (owner request, 2026-12-23). */}
        <div className="intro-caption intro-title"><h1>Ally Chen</h1><p>Developer · Designer · Product</p></div>
        <p className="intro-caption intro-line intro-forest">Follow the bunny…</p>
        <p className="intro-caption intro-line intro-welcome">Welcome to the studio</p>
        <BookButton shown={inside} tip={false} onTip={() => {}} onOpen={onBook} />
        <LoadingScreen done={ready} />
        <TopLinks shown beside={inside} last={{ label: 'Skip intro', onPress: onDone }} onQuickView={onBook} onResume={onResume} onContact={onContact} />
        {/* Stays up until the visitor stands in the living room (owner request, 2026-12-23). */}
        <p className="intro-hint" role="status" data-over={inside}>{ready ? <>Scroll<svg viewBox="0 0 16 30" aria-hidden="true"><path d="M8 2v24M2.500 20 8 26.500 13.500 20" /></svg></> : 'Opening the studio…'}</p>
      </div>
      <div className="intro-track" />
    </div>
  )
}
