import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { stickerPages } from '../content/sticker-book'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { ResponsiveImage } from './case-study/Media'
import StudioIcon from './StudioIcon'
import '../sticker-book.css'

type BookPage = typeof stickerPages[number]
type Turn = { from: number; to: number; direction: 1 | -1 }
type Pose = readonly [x: number, y: number, width: number, height: number, angle: number]
const positions: Record<number, { desktop: readonly Pose[]; phone: readonly Pose[] }> = {
  3: {
    desktop: [[5, 2, 39, 42, -4], [56, 3, 39, 43, 4], [29, 55, 42, 43, -3]],
    phone: [[0, 1, 44, 39, -4], [56, 3, 44, 40, 4], [19, 55, 62, 42, -3]],
  },
  6: {
    desktop: [[4, 0, 29, 46, -2], [35, 2, 29, 44, 2], [66, 1, 29, 46, -2], [4, 55, 29, 44, 2], [35, 54, 29, 46, -2], [66, 55, 29, 44, 2]],
    phone: [[1, 0, 44, 28, -4], [55, 2, 44, 28, 4], [1, 36, 44, 28, -4], [55, 35, 44, 28, 4], [1, 71, 44, 28, -4], [55, 71, 44, 28, 4]],
  },
  4: {
    desktop: [[5, 0, 43, 46, -3], [51, 2, 43, 44, 3], [6, 55, 42, 44, 3], [51, 54, 43, 46, -3]],
    phone: [[1, 0, 44, 44, -4], [55, 3, 44, 40, 4], [1, 56, 44, 43, 4], [55, 54, 44, 45, -4]],
  },
  5: {
    desktop: [[0, 0, 29, 46, -4], [35, 3, 32, 40, 4], [74, 0, 25, 46, 4], [1, 55, 43, 44, -4], [55, 60, 44, 36, -4]],
    phone: [[1, 0, 44, 31, -4], [55, 3, 44, 28, 4], [55, 39, 44, 32, 4], [1, 39, 44, 31, -4], [8, 79, 84, 19, -4]],
  },
}
// Per-page overrides: the American Nuclear Society stickers fill more of the sheet (owner request, 2026-12-19).
const pagePositions: Record<string, { desktop: readonly Pose[]; phone: readonly Pose[] }> = {
  'american-nuclear-society': {
    desktop: [[1, 0, 45, 50, -4], [54, 1, 45, 50, 4], [28, 53, 44, 47, -3]],
    phone: [[0, 0, 49, 44, -4], [51, 2, 49, 44, 4], [10, 50, 80, 50, -3]],
  },
}
function poseStyle(pose: Pose, phone: Pose): CSSProperties {
  const values: Record<string, string> = {}
  for (const [prefix, valuesForScreen] of [['sticker', pose], ['phone', phone]] as const) {
    for (const [index, name] of ['x', 'y', 'width', 'height', 'angle'].entries()) values[`--${prefix}-${name}`] = `${valuesForScreen[index]}${name === 'angle' ? 'deg' : '%'}`
  }
  return values as CSSProperties
}
// Round the generated alpha contour, then restore a crisp edge without blurring artwork.
function StickerContour({ radius, result, input = "SourceAlpha" }: { radius: number; result: string; input?: string }) {
  const rounding = radius >= 9 ? 5 : radius >= 5 ? 3.5 : 1
  return <>
    <feMorphology in={input} operator="dilate" radius={radius} result={`${result}-expanded`} />
    <feGaussianBlur in={`${result}-expanded`} stdDeviation={rounding} result={`${result}-rounded`} />
    <feComponentTransfer in={`${result}-rounded`} result={result}><feFuncA type="linear" slope="16" intercept="-7.5" /></feComponentTransfer>
  </>
}
function PageSurface({ page }: { page: BookPage }) {
  const layout = pagePositions[page.id] ?? positions[page.images.length]
  const titleCurveId = useId()
  return <div className={`sticker-book-leaf sticker-book-leaf--${page.theme}`}>
    <div className="sticker-book-sheet">
      <header className="sticker-book-page-heading"><div><h4 aria-label={page.title}><svg className="sticker-title-ribbon" viewBox="0 0 900 150" aria-hidden="true"><g className="sticker-ribbon-tails"><path d="M116 48 34 66 68 94 44 133 167 113 157 69ZM784 48 866 66 832 94 856 133 733 113 743 69Z" /><path className="sticker-ribbon-fold" d="M116 82 167 113 164 76ZM784 82 733 113 736 76Z" /></g><path className="sticker-ribbon-face" d="M108 26Q450-3 792 26Q802 27 800 38L788 105Q450 79 112 105L100 38Q98 28 108 26Z" /><defs><path id={titleCurveId} d="M134 78Q450 52 766 78" /></defs><text><textPath href={`#${titleCurveId}`} startOffset="50%" textAnchor="middle">{page.title}</textPath></text><g className="sticker-ribbon-stars"><path d="m74 20 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1Zm751-4 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1Z" /><path d="M198 119l3 6 7 1-5 5 1 7-6-4-6 4 2-7-6-5 7-1Zm504-2 2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1Z" /></g></svg></h4>{page.subtitle && <p>{page.subtitle}</p>}</div></header>
      <div className="sticker-book-collage" data-sticker-count={page.images.length}>
        <svg className="sticker-sheet-doodles" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
          {[ [30, 24, -12], [955, 32, 10], [335, 247, 12], [665, 255, -8], [45, 468, 9], [953, 475, -8] ].map(([x, y, angle], index) => <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}><path d="M0 -10 3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z" /><circle cx="17" cy="-12" r="2" /></g>)}
          <path d="M477 23q-8-12-13-3t13 17q18-10 13-17t-13 3M470 478q7-12 13-3t13-3M17 242l8-5m-7 16 10-1m943-22 8 5m-10 5 9 2" />
          <circle cx="504" cy="244" r="3" /><path d="M492 231v-8m-4 4h8M507 485l4-8 4 8" />
        </svg>
        {page.images.map((asset, index) => <figure className="sticker-cutout" data-sticker-id={asset.id} key={asset.id} style={poseStyle(layout.desktop[index], layout.phone[index])}><ResponsiveImage asset={asset} eager />{asset.caption && <figcaption className="sr-only">{asset.caption}</figcaption>}</figure>)}
      </div>
    </div>
  </div>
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
  const reducedMotion = useReducedMotion()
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
    timer.current = setTimeout(finishTurn, 500)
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
  const basePage = turn?.direction === -1 ? stickerPages[turn.from] : page
  const turningPage = turn?.direction === 1 ? stickerPages[turn.from] : page
  return <section className={`sticker-book${onClose ? ' sticker-book--standalone' : ''}`} aria-labelledby="sticker-book-title">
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
    <header className="sticker-book-heading"><h3 id="sticker-book-title">The Sticker Book</h3><p>{stickerPages.length} collections, {total} original stickers</p></header>
    <div className="sticker-book-cover">
      <div className="sticker-book-spine" aria-hidden="true" />
      {onClose && <button className="sticker-book-close" onClick={onClose} aria-label="Close sticker book"><StudioIcon name="close" /></button>}

      <div className="sticker-book-stage" role="tabpanel" id="sticker-book-page" aria-labelledby={`sticker-tab-${page.id}`} aria-busy={preparing || !!turn} tabIndex={0} data-turn={turn ? turn.direction === 1 ? 'forward' : 'backward' : undefined}>
        <PageSurface page={basePage} />
        {turn && <div className="sticker-book-turn-plane" aria-hidden="true" inert onAnimationEnd={event => { if (event.target === event.currentTarget) finishTurn() }}>
          <PageSurface page={turningPage} />
          <div className={`sticker-book-turn-back sticker-book-leaf--${turningPage.theme}`} />
        </div>}
      </div>

    </div>
    <aside className="sticker-book-navigation" aria-label="Sticker book collections">
      <div className="sticker-book-tabs" role="tablist" aria-label="Sticker collections">
        {stickerPages.map((collection, index) => <button key={collection.id} className={`sticker-book-tab--${collection.theme}`} ref={node => { tabs.current[index] = node }} role="tab" id={`sticker-tab-${collection.id}`} aria-controls="sticker-book-page" aria-selected={pageIndex === index} tabIndex={pageIndex === index ? 0 : -1} onPointerEnter={() => warmPage(index)} onFocus={() => warmPage(index)} onClick={() => turnTo(index)} onKeyDown={event => handleTabKey(event, index)}><span>{collection.label}</span></button>)}
      </div>
    </aside>
    <p className="sticker-book-credit">Existing owner artwork from the portfolio. Organization marks retain their respective rights.</p>
  </section>
}
