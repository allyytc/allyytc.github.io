import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { Avatar } from './Avatar'
import AwardList from './AwardList'
import StudioIcon from './StudioIcon'
import { leave } from './PortfolioDialog'
import { identity } from '../content/identity'
import floors from '../rooms/floors.json' with { type: 'json' }
import MapDustlings from '../dustlings/MapDustlings'
import { showDustlings, useDustlings } from '../dustlings/store'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { Place } from '../rooms/place'
import type { CameraViewName } from '../studio/cameraViews'
import { interactions } from '../studio/interactions'
import type { InteractionId } from '../studio/interactions'
import './house-book.css'

const base = import.meta.env.BASE_URL
type Floor = keyof typeof floors
interface Room { key: Place & keyof (typeof floors.ground.rooms & typeof floors.upper.rooms); name: string; /** One small line: what is in there. */ has: string; view: CameraViewName; /** What the room is mainly for: opened instead of walking there when the house cannot be drawn. */ holds: InteractionId; shape?: string }
/** Every room on the plan, floor by floor. The living room bends round the library, so it has a shape of its own. */
const plan = {
  ground: { name: 'Ground floor', rooms: [
    { key: 'living', name: 'Living room', has: 'About me & awards', view: 'default', holds: 'about', shape: '0,0 100,0 100,100 31,100 31,58.2 0,58.2' },
    { key: 'sitting', name: 'Library', has: 'Experience & skills', view: 'sitting', holds: 'archive' },
  ] },
  upper: { name: 'Upstairs', rooms: [
    { key: 'study', name: 'Study', has: 'Projects & contact', view: 'study', holds: 'projects' },
    { key: 'community', name: 'Leadership room', has: 'Clubs & events', view: 'community', holds: 'community' },
    { key: 'art', name: 'Art room', has: 'Designs & stickers', view: 'art', holds: 'design' },
  ] },
} as unknown as Record<Floor, { name: string; rooms: readonly Room[] }>
const upstairs = (place: Place) => plan.upper.rooms.some(r => r.key === place)
/** What a room is mainly for, and what it is called, for when it cannot be walked into. */
export const roomFor = (place: Place) => { const room = [...plan.ground.rooms, ...plan.upper.rooms].find(r => r.key === place); return room && { name: room.name, holds: room.holds } }
const over = ([x0, y0, x1, y1]: readonly number[]) => ({ left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${(x1 - x0) * 100}%`, height: `${(y1 - y0) * 100}%` })

/** Two sections of two pages each. Wide windows show both pages at once; tall ones turn from one to the next. "About me" is a tab too, but it opens the About page itself. */
const sections = [{ key: 'house', tab: 'The house' }, { key: 'work', tab: 'My work' }] as const
const pages = ['Ground floor', 'Upstairs', 'My work', 'Contact me'] as const

export interface HouseBookProps {
  place: Place
  /** This browser cannot draw the house, so choosing a room opens what it holds instead of walking there. */
  flat: boolean
  touchEnabled: boolean; onTouch: (on: boolean) => void
  onClose: () => void; onGo: (view: CameraViewName) => void
  onPage: (id: InteractionId) => void; onAward: (projectId: string) => void
  onReset: () => void
}
type PageProps = HouseBookProps & { index: number; ghost?: boolean; awards: boolean; onAwards: (open: boolean) => void; shut: (then?: () => void) => void; walk: (go: () => void) => void }

const Here = () => <span className="map-here" aria-hidden="true"><Avatar kind="face" alt="" /><span>You are here</span></span>
/** One line of the book: what it is, and a few words about it. */
function Entry({ icon, title, note, href, onPress, id }: { icon: string; title: string; note: string; href?: string; onPress?: () => void; id?: string }) {
  const away = href?.startsWith('http'), inside = <><img src={`${base}painted/storybook/icons/${icon}.svg`} alt="" /><span className="book-entry-text"><strong>{title}</strong><span>{note}</span></span><span className="book-entry-go" aria-hidden="true">{away ? '↗' : '→'}</span></>
  return <li>{href ? <a className="book-entry" href={href} target={away ? '_blank' : undefined} rel="noopener noreferrer">{inside}{away && <span className="sr-only"> (opens in a new tab)</span>}</a> : <button id={id} className="book-entry" onClick={onPress}>{inside}</button>}</li>
}
function FloorPage({ floor, place, flat, ghost, shut, walk, onGo, onPage }: PageProps & { floor: Floor }) {
  const { name, rooms } = plan[floor], [width, height] = floors[floor].size
  return <>
    <h3>{name}</h3>
    <div className={`map-floor map-floor-${floor}`}>
      <img src={`${base}painted/map/floor-${floor}.webp`} srcSet={`${base}painted/map/floor-${floor}-small.webp 900w, ${base}painted/map/floor-${floor}.webp 1700w`} sizes="(max-aspect-ratio: 9/10) 88vw, 40vw" width={width} height={height} alt="" />
      {!ghost && <MapDustlings floor={floor} />}
      <ul className="map-rooms">{rooms.map(room => <li key={room.key} className={`map-room map-${room.key}`} style={over((floors[floor].rooms as Record<string, number[]>)[room.key])}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points={room.shape ?? '0,0 100,0 100,100 0,100'} vectorEffect="non-scaling-stroke" /></svg>
        <button className="map-area" aria-current={place === room.key ? 'location' : undefined} onClick={() => flat ? shut(() => onPage(room.holds)) : walk(() => onGo(room.view))}><span className="map-label"><strong>{room.name}</strong><span className="sr-only">: </span><span>{room.has}</span>{place === room.key && <span className="sr-only">, you are here</span>}</span></button>
        {place === room.key && <Here />}
      </li>)}</ul>
      {floor === 'ground' && !flat && <div className="map-garden"><button aria-current={place === 'garden' ? 'location' : undefined} onClick={() => walk(() => onGo(place === 'garden' ? 'default' : 'garden'))}>{place === 'garden' ? 'Go inside' : 'Step outside'}</button>{place === 'garden' && <Here />}</div>}
    </div>
  </>
}
const plainAddress = (href = '') => href.replace(/^https?:\/\/|\/$/g, '')
function BookPage(props: PageProps) {
  const { index, awards, onAwards, shut, onPage, onAward } = props, open = (id: InteractionId) => () => shut(() => onPage(id))
  if (index === 0) return <FloorPage {...props} floor="ground" />
  if (index === 1) return <FloorPage {...props} floor="upper" />
  if (index === 2 && awards) return <><button className="book-back" id="book-awards-back" onClick={() => onAwards(false)}><span aria-hidden="true">← </span>My work</button><AwardList className="book-awards" onOpen={id => shut(() => onAward(id))} /></>
  if (index === 2) return <><h3>My work</h3><ul className="book-entries">
    <Entry icon="code" title="Projects" note="Software & case studies" onPress={open('projects')} />
    <Entry icon="flag" title="Leadership" note="Clubs & events" onPress={open('community')} />
    <Entry icon="palette" title="Design" note="Flyers, stickers & merch" onPress={open('design')} />
    <Entry icon="book" title="Sticker book" note="Original artwork collections" onPress={open('stickers')} /></ul>
    <button className="book-more" id="book-awards-open" onClick={() => onAwards(true)}>Awards and recognition<span aria-hidden="true"> →</span></button></>
  // The same details as About's Contact page (profile.links), without loading that page's text here.
  return <><h3>Contact me</h3><ul className="book-entries">
    <Entry icon="letter" title="Email" note={identity.email} href={`mailto:${identity.email}`} />
    <Entry icon="net" title="LinkedIn" note={plainAddress(interactions.linkedin.href)} href={interactions.linkedin.href} />
    <Entry icon="branch" title="GitHub" note={plainAddress(interactions.github.href)} href={interactions.github.href} />
    <Entry icon="scroll" title="Resume" note="View or download" onPress={open('resume')} /></ul></>
}
/** Behind the small question mark: how to get about, for whoever wants to know, and the dustlings' switch. */
function Help({ flat, touchEnabled, onTouch, onReset, walk }: Pick<PageProps, 'flat' | 'touchEnabled' | 'onTouch' | 'onReset' | 'walk'>) {
  const out = useDustlings(), touch = useMediaQuery('(pointer: coarse)')
  return <div className="book-help" id="book-help" role="group" aria-labelledby="book-help-title">
    <h3 id="book-help-title">Controls</h3>
    {flat ? <p>The house can’t be drawn in this browser, but every page of it is in this book.</p> : <>
      <dl><div><dt>Open things</dt><dd>{touch ? 'Tap' : 'Click'} anything that bobs</dd></div><div><dt>Look around</dt><dd>{touch ? 'Drag' : 'Drag, or arrow keys'}</dd></div><div><dt>Move closer</dt><dd>{touch ? 'Pinch' : 'Scroll, or + and −'}</dd></div><div><dt>Skip a walk</dt><dd>{touch ? 'Tap' : 'Click, or Enter'}</dd></div></dl>
      <div className="book-help-row"><button onClick={() => walk(onReset)}>Reset view</button></div></>}
    {touch && !flat && <button className="book-switch" role="switch" aria-checked={touchEnabled} onClick={() => onTouch(!touchEnabled)}>Drag to look around</button>}
    <button className="book-switch" role="switch" aria-checked={out} onClick={() => showDustlings(!out)}>Show the dustlings</button>
  </div>
}

const STRIPS = 7
type Turn = { from: number; to: number; forward: boolean }
/** The page in mid-air: narrow strips hinged to each other, so that it bends as it goes over. */
function Leaf({ front, back, tall, forward, onEnd }: { front: ReactNode; back: ReactNode; tall: boolean; forward: boolean; onEnd: () => void }) {
  const face = (i: number, side: 'left' | 'right', content: ReactNode) => <div className={`book-face book-face--${side}`}><div className={`book-page book-page--${side} book-sheet`} style={{ left: `${-(side === 'right' ? i : STRIPS - 1 - i) * 100}%` }}>{content}</div></div>
  const strip = (i: number) => <div className={i ? 'book-strip' : 'book-strip book-strip--root'} onAnimationEnd={i ? undefined : event => { if (event.target === event.currentTarget) onEnd() }}>{face(i, 'right', front)}{face(i, tall ? 'right' : 'left', tall ? null : back)}{i < STRIPS - 1 && strip(i + 1)}</div>
  return <div className="book-leaf" data-direction={forward ? 'forward' : 'backward'} aria-hidden="true" inert>{strip(0)}</div>
}

/** The house book: the one button on the screen opens it. The first section is the map, drawn from the real rooms (scripts/rooms/floors.py); every room on it is one real button. */
export default function HouseBook(props: HouseBookProps) {
  const { place, onClose, onPage } = props, ref = useRef<HTMLDialogElement>(null), spread = useRef<HTMLDivElement>(null), asks = useRef<HTMLButtonElement>(null)
  const still = useReducedMotion(), tall = useMediaQuery('(max-aspect-ratio: 9/10)')
  const [page, setPage] = useState(() => tall && upstairs(place) ? 1 : 0), [turn, setTurn] = useState<Turn | null>(null), section = Math.floor(page / 2), [awards, setAwards] = useState(false), [help, setHelp] = useState(false)
  // Before paint, so focus is back on the button that opened the book in the same moment the book goes.
  useLayoutEffect(() => {
    const dialog = ref.current!, invoker = document.activeElement as HTMLElement | null
    dialog.showModal(); (dialog.querySelector<HTMLElement>('.book-spread [aria-current]') ?? dialog.querySelector<HTMLElement>('.book-tab'))?.focus({ preventScroll: true })
    return () => { dialog.close(); if (invoker?.isConnected && invoker !== document.body) invoker.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => { if (!turn) return; const timer = setTimeout(() => setTurn(null), 900); return () => clearTimeout(timer) }, [turn])
  const shut = (then?: () => void) => leave(ref.current, () => { onClose(); then?.() })
  /** A walk sets off while the book is still closing, so that nothing is waited for. */
  const walk = (go: () => void) => { if (ref.current?.dataset.leaving) return; if (still) { shut(go); return } go(); shut() }
  const top = () => spread.current?.querySelectorAll('.book-page').forEach(p => { p.scrollTop = 0 })
  const show = (to: number) => {
    const at = (p: number) => tall ? p : Math.floor(p / 2)
    setHelp(false); setAwards(false); if (to === page) return
    if (!still && at(to) !== at(page)) setTurn({ from: page, to, forward: to > page })
    setPage(to); top()
  }
  const listAwards = (open: boolean) => { setAwards(open); top(); requestAnimationFrame(() => document.getElementById(open ? 'book-awards-back' : 'book-awards-open')?.focus({ preventScroll: true })) }
  const draw = (index: number, ghost = false) => <BookPage {...props} index={index} ghost={ghost} awards={awards && !ghost} onAwards={listAwards} shut={shut} walk={walk} />
  const left = (p: number) => Math.floor(p / 2) * 2, right = (p: number) => tall ? p : left(p) + 1, from = turn?.from ?? page, forward = turn?.forward ?? true
  // While a leaf is in the air, the page it is leaving and the page it uncovers show on either side of it.
  const under = { left: forward ? left(from) : left(page), right: forward ? right(page) : right(from) }
  const other = page % 2 ? page - 1 : page + 1
  const press = (event: MouseEvent) => {
    const at = event.target as HTMLElement
    if (at === ref.current || at.classList.contains('book-stage')) shut()
    else if (help && !at.closest('.book-help, .book-ask')) setHelp(false)
  }
  return <dialog ref={ref} className="house-book" aria-labelledby="house-book-title" onCancel={event => { event.preventDefault(); if (help) { setHelp(false); asks.current?.focus() } else shut() }} onClick={press}>
    <h2 id="house-book-title" className="sr-only">The house book</h2>
    <div className="book-stage">
      <div className="book">
        <div className="book-cover" aria-hidden="true" />
        <nav className="book-tabs" aria-label="The house book">
          {sections.map((s, i) => <button key={s.key} className="book-tab" aria-current={section === i ? 'page' : undefined} onClick={() => show(i * 2)}>{s.tab}</button>)}
          <button className="book-tab" onClick={() => shut(() => onPage('about'))}>About me</button>
          <button ref={asks} className="book-ask" aria-label="Controls and settings" aria-expanded={help} aria-controls="book-help" onClick={() => setHelp(value => !value)}>?</button>
        </nav>
        <div className="book-spread" id="book-spread" ref={spread}>
          {!tall && <div className="book-page book-page--left" inert={Boolean(turn) && forward}>{draw(under.left, Boolean(turn) && forward)}</div>}
          <div className="book-page book-page--right" inert={Boolean(turn) && !forward}>{draw(under.right, Boolean(turn) && !forward)}</div>
          {turn && <Leaf key={`${turn.from}-${turn.to}`} front={draw(right(forward ? turn.from : turn.to), true)} back={draw(left(forward ? turn.to : turn.from), true)} tall={tall} forward={forward} onEnd={() => setTurn(null)} />}
        </div>
        {tall && <button className="book-turn" onClick={() => show(other)}>{other < page && <span aria-hidden="true">← </span>}{pages[other]}{other > page && <span aria-hidden="true"> →</span>}</button>}
        {help && <Help {...props} walk={walk} />}
      </div>
      <button className="book-close" onClick={() => shut()} aria-label="Close the book"><StudioIcon name="close" /></button>
    </div>
  </dialog>
}

/** The book lying closed in the corner: the only button on the screen indoors, and not there at all outside. It bobs like everything else that opens, and lifts its cover now and then.
 *  When the opening ends, a small bubble beside it says that it is there to be pressed, until it has been (or the bubble is put away). */
export function BookButton({ shown, tip, onTip, onOpen }: { shown: boolean; tip: boolean; onTip: () => void; onOpen: () => void }) {
  const touch = useMediaQuery('(pointer: coarse)')
  return <>
    <button id="house-book-button" className="book-button" data-shown={shown} inert={!shown} aria-haspopup="dialog" aria-label="Open the house book: map, projects, resume and contact" aria-describedby={shown && tip ? 'book-tip' : undefined} onClick={onOpen}>
      <span className="closed-shadow" /><span className="closed-book"><span className="closed-back" /><span className="closed-ribbon" /><span className="closed-pages" /><img src={`${base}painted/book/cover-small.webp`} width="300" height="360" alt="" /></span>
    </button>
    {shown && tip && <div className="book-tip" role="note">
      <p id="book-tip" onClick={onOpen}><strong>Start here</strong>{touch ? 'Tap' : 'Click'} the book for the map, my projects and contact info.</p>
      <button type="button" aria-label="Close this tip" onClick={() => { onTip(); document.getElementById('house-book-button')?.focus({ preventScroll: true }) }}><StudioIcon name="close" /></button>
    </div>}
  </>
}
