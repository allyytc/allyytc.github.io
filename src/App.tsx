import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { parseRoute, writeRoute, updateRouteTitle, ContentRouteContext } from './navigation'
import PortfolioDialog from './components/PortfolioDialog'
import type { PanelSelection, PanelType } from './content/experiences'
import HouseBook, { BookButton, roomFor } from './components/HouseBook'
import LoadingScreen from './components/LoadingScreen'
import TopLinks from './components/TopLinks'
import BobHint from './components/BobHint'
import SceneBoundary from './components/SceneBoundary'
import IntroScroll from './intro/IntroScroll'
import { useReducedMotion } from './hooks/useReducedMotion'

import { interactions } from './studio/interactions'
import type { InteractionId, NavigationRequest } from './studio/interactions'
import { overviewOf, placeOf } from './studio/cameraViews'
import type { CameraViewName } from './studio/cameraViews'
import { pantry, stock } from './world/larder'
import { coverWith, house, onHouse, placeNames, route, setVeil, want } from './rooms/place'
import type { Place } from './rooms/place'

const Studio = lazy(() => import('./studio/Studio'))
const StickerBookDialog = lazy(() => import('./components/StickerBookDialog'))

// The intro plays once per browser tab; with reduced motion it is a few still pictures. Direct links go straight to the studio; ?intro replays it.
const wantsIntro = () => {
  if (location.hash) return false
  if (new URLSearchParams(location.search).has('intro')) return true
  try { return !sessionStorage.getItem('intro-seen') } catch { return true }
}

export default function App() {
  const [routeEpoch,setRouteEpoch]=useState(0)
  const [routeNotice,setRouteNotice]=useState(false)
  const [shutRoom, setShutRoom] = useState<Place | null>(null)
  const [selection, setSelection] = useState<PanelSelection | null>(null)
  const [printing, setPrinting] = useState(false)
  const reducedMotion = useReducedMotion()
  const [intro, setIntro] = useState(wantsIntro)
  const endIntro = useCallback(() => {
    try { sessionStorage.setItem('intro-seen', '1') } catch { /* private mode: the intro simply replays */ }
    setIntro(false)
  }, [])
  const [request, setRequest] = useState<NavigationRequest>({ id: null, view: 'default', serial: 0, keyboard: false })
  const [settled, setSettled] = useState(0)
  const [ready, setReady] = useState(false)
  const [paperReady, setPaperReady] = useState(false)
  const [touchEnabled, setTouchEnabled] = useState(true) // the page itself never scrolls, so a finger can always look around
  const lightRendering=false // the Lighter 3D rendering toggle was removed at the owner's request
  const [flat, setFlat] = useState(false)
  const onUnavailable=useCallback(()=>{coverWith(0);setFlat(true);setReady(false);setIntro(false)},[]) // without 3D there is no walk to scroll: show the plain page at once
  // The whole house is fetched before it opens, so that no walk ever waits. Without 3D there is nothing to fetch; on a data saver only what is seen first is.
  const [stocked, setStocked] = useState(false)
  useEffect(() => {
    const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
    for (const code of [import('./studio/Studio'), import('./components/ExperiencePanels'), import('./components/StickerBookDialog')]) code.catch(() => {}) // the code comes along at the same time, the pages' too
    const probe = document.createElement('canvas').getContext('webgl2'); probe?.getExtension('WEBGL_lose_context')?.loseContext()
    // The rooms next to the living room are put together one at a time, as soon as their files are in and the one before is finished.
    const due: Place[] = [], serve = () => { if (due.length && [...house.wanted].every(p => house.loaded.has(p))) want(due.shift()!) }
    if (thrifty || !probe) { pantry.full = true; setStocked(true) } else void stock(innerWidth <= 600, turn => { if (!turn) setStocked(true); else if (turn < 4) due.push((['sitting', 'study', 'community'] as const)[turn - 1]); serve() })
    return onHouse(serve)
  }, [])
  const serial = useRef(0)
  const consumed = useRef(0)
  const pending = useRef<PanelSelection | null>(null)
  const panel = selection?.type ?? null
  const onReady = useCallback(() => setReady(true), [])
  const onSettled = useCallback((value: number) => setSettled(value), [])
  const onPrinted = useCallback(() => setPaperReady(true), [])
  const [bookOpen, setBookOpen] = useState(false), openBook = useCallback(() => { setBookOpen(true); setBookTip(false); try { localStorage.setItem('book-opened', '1') } catch { /* private mode: it says so again next time */ } }, [])
  // The bubble beside the book: whenever the opening has just been seen, and for anyone who has not opened the book yet.
  const [bookTip, setBookTip] = useState(() => { try { return intro || !localStorage.getItem('book-opened') } catch { return true } })
  const place = placeOf(request.view)
  // The book is for indoors. Out on the path and in the garden the same things are plain links along the top.
  const [now, setNow] = useState(house.now), inside = flat || ready && now !== 'garden'
  useEffect(() => { setNow(house.now); return onHouse(() => setNow(house.now)) }, [])
  const links = { onQuickView: openBook, onResume: () => { endIntro(); direct('resume') }, onContact: () => { endIntro(); direct('contact') } }
  /** Back to the overview of wherever you are; `where` moves to another room or the garden. */
  const reset = (syncURL=true, where: CameraViewName = overviewOf[place]) => {
    if(syncURL)writeRoute(null)
    else updateRouteTitle(null)
    pending.current = null; setShutRoom(null)
    consumed.current = ++serial.current
    setSelection(null); setPrinting(false)
    setRequest({ id: null, view: where, serial: serial.current, keyboard: false })
  }
  const direct = (value: PanelType, item?: string, syncURL=true) => {
    if(syncURL){setRouteNotice(false);writeRoute({type:value,item})}
    else updateRouteTitle({type:value,item})
    consumed.current = serial.current
    setPrinting(false)
    if (ready && settled !== request.serial && !reducedMotion) pending.current = { type: value, item }
    else { pending.current = null; setSelection({ type: value, item }) }
  }
  /** Closing a page also steps back from whatever was being looked at, so nobody is left with their nose to the desk. */
  const closePanel = () => { if (request.view !== overviewOf[place]) { reset(); return } writeRoute(null); pending.current = null; setSelection(null); setPrinting(false) }
  const navigate = (id: InteractionId, keyboard = false, view?: CameraViewName) => {
    const item = interactions[id], viewName = view ?? item.view
    if (item.direct) { direct(item.panel, item.item); return }
    // External tabs are opened only by the current user gesture, never by an
    // asynchronous camera completion (which would be popup-blocked).
    if (item.panel === 'external' && item.href) {
      window.open(item.href, '_blank', 'noopener,noreferrer')
      return
    }
    const target = { type: item.panel, item: item.item }
    setRouteNotice(false);setShutRoom(null);writeRoute(target)
    pending.current = null
    if (selection && viewName === request.view && settled === request.serial) {
      consumed.current = serial.current
      setSelection(target)
      return
    }
    const next = ++serial.current
    setSelection(null); setPaperReady(reducedMotion); setPrinting(item.panel === 'resume')
    setRequest({ id, view: viewName, serial: next, keyboard })
    if (!ready || reducedMotion) {
      consumed.current = next; setSelection(target)
    }
  }
  // From inside an open popup: swap its content in place (no close/reopen) and
  // move the camera behind it so closing lands on the matching part of the room.
  const switchPanel = (id: InteractionId) => {
    const item = interactions[id]
    if (item.panel === 'external' && item.href) {
      window.open(item.href, '_blank', 'noopener,noreferrer')
      return
    }
    const target = { type: item.panel, item: item.item }
    setRouteNotice(false); writeRoute(target)
    pending.current = null
    setPrinting(item.panel === 'resume'); setPaperReady(true)
    setSelection(target)
    if (!item.direct && item.view !== request.view) {
      const next = ++serial.current
      consumed.current = next
      setRequest({ id, view: item.view, serial: next, keyboard: false })
    }
  }
  useEffect(() => {
    if (ready && request.serial !== settled) return
    if (pending.current) { setSelection(pending.current); pending.current = null; return }
    if (!request.id || consumed.current >= request.serial) return
    const item = interactions[request.id]
    if (item.panel === 'resume' && !paperReady) return
    consumed.current = request.serial
    setSelection({ type: item.panel, item: item.item })
  }, [request, settled, paperReady, ready])
  // If a room on the way cannot be fetched, the visitor stays where they are and what they came for opens as a page.
  const turnBack = useRef<() => void>(() => {})
  turnBack.current = () => {
    const to = placeOf(request.view), blocked = to === house.now ? undefined : route(house.now, to).find(r => house.failed.has(r))
    if (!blocked) return
    const held = request.id ?? roomFor(to)?.holds, next = ++serial.current, asked = pending.current ?? (held ? { type: interactions[held].panel, item: interactions[held].item } as PanelSelection : null)
    consumed.current = next; pending.current = null; coverWith(0)
    setShutRoom(blocked); setPrinting(false); setSelection(asked); writeRoute(asked)
    setRequest({ id: null, view: overviewOf[house.now], serial: next, keyboard: false })
  }
  useEffect(() => { turnBack.current(); return onHouse(() => turnBack.current()) }, [request])
  const browserRoute=useRef<()=>void>(()=>{})
  browserRoute.current=()=>{const route=parseRoute(location.hash);setRouteNotice(route.invalid);setRouteEpoch(epoch=>epoch+1);if(route.selection)direct(route.selection.type,route.selection.item,false);else reset(false)}
  useEffect(()=>{if(location.hash)browserRoute.current();const apply=()=>{endIntro();browserRoute.current()};window.addEventListener('hashchange',apply);return()=>{window.removeEventListener('hashchange',apply)}},[endIntro])
  // DEV-ONLY: the cabin editor's review buttons reuse the normal camera request path (no panel opens).
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const onView = (event: Event) => { const next = ++serial.current; consumed.current = next; setSelection(null); setRequest({ id: null, view: (event as CustomEvent<CameraViewName>).detail, serial: next, keyboard: false }) }
    window.addEventListener('cabin-editor-view', onView)
    return () => window.removeEventListener('cabin-editor-view', onView)
  }, [])
  const focused = request.id ? interactions[request.id] : null

  return (
    <div className="site-shell midnight-cabin">
      {intro && <IntroScroll ready={ready} inside={inside} onDone={endIntro} onBook={openBook} onResume={links.onResume} onContact={links.onContact} />}
      {/* For the keyboard and screen readers: seen only while focused, and independent of the 3D house. */}
      {!intro && <TopLinks shown={!inside} last={ready ? { label: 'Go inside', onPress: () => reset(true, 'default') } : undefined} {...links} />}

      <main inert={intro}>
        {routeNotice&&<p className="route-notice" role="status">That portfolio link is unavailable. Everything is in the house book, in the corner.</p>}
        {shutRoom&&!selection&&<p className="route-notice" role="status">The {roomFor(shutRoom)?.name.toLowerCase() ?? 'next room'} couldn’t load just now. The rest of the house is open, and every page is in the house book. <button type="button" onClick={() => location.reload()}>Try again</button></p>}
        {!intro && <h1 className="sr-only">Ally Chen</h1>}
        <section className="studio-stage" aria-label="Interactive miniature creative studio">
          <SceneBoundary onUnavailable={onUnavailable}>
            {stocked && <Suspense fallback={null}>
              <Studio lightRendering={lightRendering} onUnavailable={onUnavailable} onNavigate={(id, view) => navigate(id, false, view)} onEnter={() => reset(true, 'default')} onGo={view => reset(true, view)} onMap={openBook} onProject={id => direct('projects', id)} request={request} onSettled={onSettled} onReset={()=>reset()} ready={ready} onReady={onReady} touchEnabled={touchEnabled} onPrinted={onPrinted} panel={panel} paperOut={printing || panel === 'resume'} reducedMotion={reducedMotion} />
            </Suspense>}
          </SceneBoundary>
          {!intro && !flat && <LoadingScreen done={ready} />}
          <div className="room-veil" ref={setVeil} aria-hidden="true" />
          {!intro && <BookButton shown={inside} tip={bookTip && !selection} onTip={() => setBookTip(false)} onOpen={openBook} />}
          <BobHint show={!intro && ready && !flat && !selection && !bookOpen && !bookTip} opened={Boolean(selection)} />
        </section>

        <p className="sr-only" role="status">{focused ? `${focused.title}${ready && settled !== request.serial ? ', moving camera' : ', view ready'}` : placeNames[place]}</p>
      </main>

      {bookOpen && <HouseBook place={intro || flat && !ready ? 'garden' : place} flat={flat && !ready} touchEnabled={touchEnabled} onTouch={setTouchEnabled} onClose={() => setBookOpen(false)} onGo={view => { endIntro(); reset(true, view) }} onPage={id => { endIntro(); if (id === 'projects' || id === 'contact') switchPanel(id); else direct(interactions[id].panel, interactions[id].item) }} onAward={id => { endIntro(); direct('projects', id) }} onReset={() => reset()} />}
      {selection && <ContentRouteContext.Provider value={writeRoute}><Suspense fallback={<p role="status" className="sr-only">Opening the sticker book…</p>}>{selection.type === 'stickers' ? <StickerBookDialog key={routeEpoch} onClose={closePanel} /> : <PortfolioDialog key={routeEpoch} selection={selection} onClose={closePanel} onReset={()=>reset()} onNavigate={switchPanel} />}</Suspense></ContentRouteContext.Provider>}
    </div>
  )
}
