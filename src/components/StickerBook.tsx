import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { stickerPages } from '../content/sticker-book'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { ResponsiveImage } from './case-study/Media'
import StudioIcon from './StudioIcon'
import './sticker-journal.css'

type BookPage = typeof stickerPages[number]
type Turn = { from: number; to: number; direction: 1 | -1 }
type Side = 'left' | 'right'
/** Where a sticker lies, in hundredths of its page. */
type Pose = readonly [x: number, y: number, width: number, height: number, angle: number]
/** Wide windows show a spread: the first stickers share the left page with the title, the rest fill the right page. */
const spreads: Record<number, { left: readonly Pose[]; right: readonly Pose[] }> = {
  3: { left: [[14, 42, 74, 52, -3]], right: [[10, 3, 78, 46, 3], [10, 51, 78, 46, -3]] },
  4: { left: [[10, 42, 80, 53, -3]], right: [[4, 5, 52, 38, -4], [47, 8, 50, 42, 4], [13, 50, 74, 47, -2]] },
  5: { left: [[5, 43, 43, 50, -4], [50, 45, 45, 50, 4]], right: [[6, 2, 40, 45, -3], [48, 5, 48, 43, 3], [8, 50, 84, 46, -3]] },
  6: { left: [[4, 43, 46, 52, -3], [50, 45, 46, 50, 3]], right: [[5, 2, 44, 46, -3], [51, 5, 44, 44, 3], [6, 51, 44, 45, 3], [51, 50, 44, 46, -3]] },
}
/** Tall windows show one page at a time, with everything on it. */
const single: Record<number, readonly Pose[]> = {
  3: [[6, 26, 56, 34, -4], [42, 45, 54, 32, 4], [6, 66, 58, 31, -3]],
  4: [[5, 27, 45, 33, -4], [50, 29, 46, 32, 4], [5, 63, 44, 33, 3], [50, 62, 46, 34, -3]],
  5: [[5, 27, 45, 27, -4], [52, 28, 42, 26, 4], [5, 53, 44, 26, 3], [54, 53, 40, 26, -4], [12, 79, 74, 18, -2]],
  6: [[5, 26, 45, 24, -4], [51, 27, 45, 24, 4], [5, 50, 45, 24, 3], [51, 51, 45, 24, -3], [5, 74, 45, 24, -3], [51, 74, 45, 24, 3]],
}
const place = ([x, y, width, height, angle]: Pose): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%`, rotate: `${angle}deg` })
// Round the generated alpha contour, then restore a crisp edge without blurring artwork.
function StickerContour({ radius, result, input = "SourceAlpha" }: { radius: number; result: string; input?: string }) {
  const rounding = radius >= 9 ? 5 : radius >= 5 ? 3.5 : 1
  return <>
    <feMorphology in={input} operator="dilate" radius={radius} result={`${result}-expanded`} />
    <feGaussianBlur in={`${result}-expanded`} stdDeviation={rounding} result={`${result}-rounded`} />
    <feComponentTransfer in={`${result}-rounded`} result={result}><feFuncA type="linear" slope="16" intercept="-7.5" /></feComponentTransfer>
  </>
}
/** A small painted view held by photo corners, and the collection's name on a taped paper label. */
function PageTitle({ page }: { page: BookPage }) {
  return <header className="journal-title"><span className="journal-view" aria-hidden="true"><i /><i /><i /><i /></span><h4 className={page.title.length > 20 ? 'is-long' : undefined}>{page.title}</h4>{page.subtitle && <p>{page.subtitle}</p>}</header>
}
/** What is stuck on one page. `part` limits a curling strip to the pieces that reach it. */
function PageContent({ page, side, tall, part }: { page: BookPage; side: Side; tall: boolean; part?: readonly [number, number] }) {
  const spread = spreads[page.images.length], first = side === 'right' && !tall ? spread.left.length : 0, poses = tall ? single[page.images.length] : spread[side]
  const near = ([x, , width]: Pose) => !part || x - 12 < part[1] * 100 && x + width + 12 > part[0] * 100
  return <>
    {(tall || side === 'left') && <PageTitle page={page} />}
    {poses.map((pose, i) => { const asset = page.images[first + i]; return near(pose) && <figure className="sticker-cutout" data-sticker-id={asset.id} data-large={page.images.length > 5 || undefined} key={asset.id} style={place(pose)}><ResponsiveImage asset={asset} eager />{asset.caption && <figcaption className="sr-only">{asset.caption}</figcaption>}</figure> })}
    <span className={`journal-curve journal-curve--${side}`} aria-hidden="true" />
  </>
}
const STRIPS = 9
/** The page in mid-air: narrow strips hinged to each other, so that it bends as it goes over. */
function TurningLeaf({ front, back, tall, direction, onEnd }: { front: BookPage; back: BookPage | null; tall: boolean; direction: 1 | -1; onEnd: () => void }) {
  const strip = (i: number) => <div className={i ? 'journal-strip' : 'journal-strip journal-strip--root'} onAnimationEnd={i ? undefined : event => { if (event.target === event.currentTarget) onEnd() }}>
    <div className="journal-face"><div className={`journal-sheet journal-sheet--right journal-page--${front.theme}`} style={{ left: `${-i * 100}%` }}><PageContent page={front} side="right" tall={tall} part={[i / STRIPS, (i + 1) / STRIPS]} /></div></div>
    <div className="journal-face journal-face--back"><div className={`journal-sheet journal-sheet--left${back ? ` journal-page--${back.theme}` : ''}`} style={{ left: `${-(STRIPS - 1 - i) * 100}%` }}>{back && <PageContent page={back} side="left" tall={tall} part={[1 - (i + 1) / STRIPS, 1 - i / STRIPS]} />}</div></div>
    {i < STRIPS - 1 && strip(i + 1)}
  </div>
  return <div className="journal-turn" data-direction={direction === 1 ? 'forward' : 'backward'} aria-hidden="true" inert><span className="journal-turn-shade" />{strip(0)}</div>
}
const imageCache = new Map<string, Promise<void>>()
function preparePage(index: number, priority: 'high' | 'low' = 'high') {
  return Promise.all(stickerPages[index].images.map(asset => {
    let ready = imageCache.get(asset.src)
    if (!ready) {
      ready = new Promise<void>(resolve => {
        const image = new Image()
        image.decoding = 'async'
        image.fetchPriority = priority
        image.src = `${import.meta.env.BASE_URL}${asset.src}`
        image.decode().then(() => resolve(), () => resolve())
      })
      imageCache.set(asset.src, ready)
    }
    return ready
  }))
}

export default function StickerBook({ onClose }: { onClose?: () => void }) {
  const reducedMotion = useReducedMotion(), tall = useMediaQuery('(max-aspect-ratio: 9/10)')
  const [pageIndex, setPageIndex] = useState(0)
  const [turn, setTurn] = useState<Turn | null>(null)
  const [preparing, setPreparing] = useState(false)
  const motion = useRef(reducedMotion)
  motion.current = reducedMotion
  const current = useRef(0)
  const desired = useRef(0)
  const direction = useRef<1 | -1>(1)
  const busy = useRef(false)
  const activeTurn = useRef<Turn | null>(null)
  const mounted = useRef(true)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const page = stickerPages[pageIndex]
  const total = stickerPages.reduce((count, collection) => count + collection.images.length, 0)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; if (timer.current) clearTimeout(timer.current) }
  }, [])
  useEffect(() => { if (reducedMotion) finishTurn() }, [reducedMotion])
  useEffect(() => {
    const warmNextPage = () => { void preparePage((pageIndex + 1) % stickerPages.length, 'low') }
    if ('requestIdleCallback' in window) {
      const idle = window.requestIdleCallback(warmNextPage, { timeout: 600 })
      return () => window.cancelIdleCallback(idle)
    }
    const warmup = setTimeout(warmNextPage, 150)
    return () => clearTimeout(warmup)
  }, [pageIndex])
  function finishTurn() {
    const finished = activeTurn.current
    if (!finished || !mounted.current) return
    if (timer.current) clearTimeout(timer.current)
    activeTurn.current = null
    current.current = finished.to
    busy.current = false
    setTurn(null)
    if (desired.current !== current.current) queueMicrotask(() => { if (mounted.current) void beginTurn() })
  }
  async function beginTurn() {
    const from = current.current, to = desired.current, turnDirection = direction.current
    if (busy.current || from === to || !mounted.current) return
    busy.current = true
    setPreparing(true)
    // Decode only the requested sheet before exposing it under the turning page.
    if (!motion.current) await preparePage(to)
    if (!mounted.current) return
    if (to !== desired.current) { busy.current = false; setPreparing(false); void beginTurn(); return }
    setPreparing(false)
    setPageIndex(to)
    if (motion.current) { current.current = to; busy.current = false; return }
    const nextTurn = { from, to, direction: turnDirection }
    activeTurn.current = nextTurn
    setTurn(nextTurn)
    timer.current = setTimeout(finishTurn, 1100)
  }
  const warmPage = (index: number) => { void preparePage((index + stickerPages.length) % stickerPages.length, 'low') }
  function turnTo(index: number, turnDirection?: 1 | -1) {
    const next = (index + stickerPages.length) % stickerPages.length
    direction.current = turnDirection ?? (next >= current.current ? 1 : -1)
    desired.current = next
    void beginTurn()
  }
  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % stickerPages.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + stickerPages.length - 1) % stickerPages.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = stickerPages.length - 1
    else return
    event.preventDefault()
    turnTo(next)
    tabs.current[next]?.focus()
  }
  const from = turn ? stickerPages[turn.from] : page, forward = turn?.direction !== -1
  // While a leaf is in the air, the page it is leaving and the page it uncovers show on either side of it.
  const leftPage = forward ? from : page, rightPage = forward ? page : from
  return <section className={`sticker-book sticker-journal${onClose ? ' sticker-book--standalone' : ''}`} aria-labelledby="sticker-book-title">
    <svg className="sticker-outline-definitions" aria-hidden="true" width="0" height="0"><defs>
      <filter id="sticker-artwork-white-border" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feMorphology in="SourceAlpha" operator="dilate" radius="20" result="joinedAlpha" />
        <feMorphology in="joinedAlpha" operator="erode" radius="20" result="closedAlpha" />
        <feGaussianBlur in="closedAlpha" stdDeviation="4" result="softAlpha" />
        <feComponentTransfer in="softAlpha" result="solidAlpha"><feFuncA type="linear" slope="16" intercept="-7.5" /></feComponentTransfer>
        <feComposite in="solidAlpha" in2="SourceAlpha" operator="over" result="protectedAlpha" />
        <StickerContour input="protectedAlpha" radius={12} result="stickerEdge" />
        <feFlood floodColor="#fffdf8" /><feComposite in2="stickerEdge" operator="in" result="stickerWhite" />
        <feMerge><feMergeNode in="stickerWhite" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs></svg>
    <header className="sr-only"><h3 id="sticker-book-title">The Sticker Book</h3><p>{stickerPages.length} collections, {total} original stickers</p></header>
    <div className="journal-desk" aria-hidden="true" />
    <div className="journal-plate">
      <div className="journal-spread" role="tabpanel" id="sticker-book-page" aria-labelledby={`sticker-tab-${page.id}`} aria-busy={preparing || !!turn} tabIndex={0}>
        {!tall && <div className={`journal-page journal-page--${leftPage.theme}`}><PageContent page={leftPage} side="left" tall={false} /></div>}
        <div className={`journal-page journal-page--right journal-page--${rightPage.theme}`}><PageContent page={rightPage} side="right" tall={tall} /></div>
        {turn && <TurningLeaf key={`${turn.from}-${turn.to}`} front={forward ? from : page} back={tall ? null : forward ? page : from} tall={tall} direction={turn.direction} onEnd={finishTurn} />}
      </div>
      <button className="journal-corner journal-corner--back" aria-label="Previous page" onPointerEnter={() => warmPage(pageIndex - 1)} onClick={() => turnTo(pageIndex - 1, -1)} />
      <button className="journal-corner" aria-label="Next page" onPointerEnter={() => warmPage(pageIndex + 1)} onClick={() => turnTo(pageIndex + 1, 1)} />
      <div className="sticker-book-tabs" role="tablist" aria-label="Sticker collections" aria-orientation={tall ? 'horizontal' : 'vertical'}>
        {stickerPages.map((collection, index) => <button key={collection.id} className={`journal-tab journal-tab--${collection.theme}`} ref={node => { tabs.current[index] = node }} role="tab" id={`sticker-tab-${collection.id}`} aria-controls="sticker-book-page" aria-selected={pageIndex === index} tabIndex={pageIndex === index ? 0 : -1} onPointerEnter={() => warmPage(index)} onFocus={() => warmPage(index)} onClick={() => turnTo(index)} onKeyDown={event => handleTabKey(event, index)}><span>{collection.label}</span></button>)}
      </div>
    </div>
    {onClose && <button className="sticker-book-close" onClick={onClose} aria-label="Close sticker book"><StudioIcon name="close" /></button>}
  </section>
}
