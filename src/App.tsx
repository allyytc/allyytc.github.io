import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { parseRoute, writeRoute, updateRouteTitle, ContentRouteContext } from './navigation'
import QuickView from './components/QuickView'
import PortfolioDialog from './components/PortfolioDialog'
import type { PanelSelection, PanelType } from './content/experiences'
import SceneBoundary from './components/SceneBoundary'
import { useReducedMotion } from './hooks/useReducedMotion'

import { interactions } from './studio/interactions'
import type { InteractionId, NavigationRequest } from './studio/interactions'
import type { CameraViewName } from './studio/cameraViews'

const Studio = lazy(() => import('./studio/Studio'))
const StickerBookDialog = lazy(() => import('./components/StickerBookDialog'))

export default function App() {
  const [routeEpoch,setRouteEpoch]=useState(0)
  const [routeNotice,setRouteNotice]=useState(false)
  const [selection, setSelection] = useState<PanelSelection | null>(null)
  const [printing, setPrinting] = useState(false)
  const reducedMotion = useReducedMotion()
  const [request, setRequest] = useState<NavigationRequest>({ id: null, view: 'default', serial: 0, keyboard: false })
  const [settled, setSettled] = useState(0)
  const [ready, setReady] = useState(false)
  const [paperReady, setPaperReady] = useState(false)
  const [touchEnabled, setTouchEnabled] = useState(false)
  const lightRendering=false // the Lighter 3D rendering toggle was removed from Studio Menu at the owner's request
  const onUnavailable=useCallback(()=>setReady(false),[])
  const [command, setCommand] = useState({ serial: 0, zoomDelta: 0 })
  const serial = useRef(0)
  const consumed = useRef(0)
  const pending = useRef<PanelSelection | null>(null)
  const panel = selection?.type ?? null
  const onReady = useCallback(() => setReady(true), [])
  // Warm the popup page code once the room is up so the first page opens with its content instead of waiting for a download (owner request, 2026-12-19).
  useEffect(() => {
    if (!ready) return
    const warm = () => { void import('./components/ExperiencePanels'); void import('./components/StickerBookDialog') }
    const timer = setTimeout(warm, 600)
    return () => clearTimeout(timer)
  }, [ready])
  const onSettled = useCallback((value: number) => setSettled(value), [])
  const onPrinted = useCallback(() => setPaperReady(true), [])
  const reset = (syncURL=true) => {
    if(syncURL)writeRoute(null)
    else updateRouteTitle(null)
    pending.current = null
    consumed.current = ++serial.current
    setSelection(null); setPrinting(false)
    setRequest({ id: null, view: 'default', serial: serial.current, keyboard: false })
  }
  const direct = (value: PanelType, item?: string, syncURL=true) => {
    if(syncURL){setRouteNotice(false);writeRoute({type:value,item})}
    else updateRouteTitle({type:value,item})
    consumed.current = serial.current
    setPrinting(false)
    if (ready && settled !== request.serial && !reducedMotion) pending.current = { type: value, item }
    else { pending.current = null; setSelection({ type: value, item }) }
  }
  const closePanel = () => { writeRoute(null); pending.current = null; setSelection(null); setPrinting(false) }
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
    setRouteNotice(false);writeRoute(target)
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
  const browserRoute=useRef<()=>void>(()=>{})
  browserRoute.current=()=>{const route=parseRoute(location.hash);setRouteNotice(route.invalid);setRouteEpoch(epoch=>epoch+1);if(route.selection)direct(route.selection.type,route.selection.item,false);else reset(false)}
  useEffect(()=>{if(location.hash)browserRoute.current();const apply=()=>browserRoute.current();window.addEventListener('hashchange',apply);return()=>{window.removeEventListener('hashchange',apply)}},[])
  // DEV-ONLY: the cabin editor's review buttons reuse the normal camera request path (no panel opens).
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const onView = (event: Event) => { const next = ++serial.current; consumed.current = next; setSelection(null); setRequest({ id: null, view: (event as CustomEvent<CameraViewName>).detail, serial: next, keyboard: false }) }
    window.addEventListener('cabin-editor-view', onView)
    return () => window.removeEventListener('cabin-editor-view', onView)
  }, [])
  const focused = request.id ? interactions[request.id] : null
  const zoom = (zoomDelta: number) => setCommand(value => ({ serial: value.serial + 1, zoomDelta }))

  return (
    <div className="site-shell midnight-cabin">
      <a className="skip-link" href="#studio-destinations" onClick={event=>{event.preventDefault();document.getElementById('studio-destinations')?.focus()}}>Skip to portfolio navigation</a>

      <main>
        {routeNotice&&<p className="route-notice" role="status">That portfolio link is unavailable. Choose a destination from Studio Menu.</p>}
        <h1 className="sr-only">Ally Chen’s creative studio</h1>
        <section className="studio-stage" aria-label="Interactive miniature creative studio">
          <SceneBoundary onUnavailable={() => setReady(false)}>
            <Suspense fallback={<div className="scene-loading" role="status">Opening the studio<span className="loading-dots">…</span></div>}>
              <Studio lightRendering={lightRendering} onUnavailable={onUnavailable} onNavigate={(id, view) => navigate(id, false, view)} request={request} command={command} onSettled={onSettled} onReset={()=>reset()} ready={ready} onReady={onReady} touchEnabled={touchEnabled} onPrinted={onPrinted} panel={panel} paperOut={printing || panel === 'resume'} reducedMotion={reducedMotion} />
            </Suspense>
          </SceneBoundary>
          <div className="camera-toolbar" role="group" aria-label="Camera controls">
            <button disabled={!ready || settled !== request.serial} onClick={() => zoom(-.1)} aria-label="Zoom out">−</button>
            <button disabled={!ready || settled !== request.serial} onClick={() => zoom(.1)} aria-label="Zoom in">+</button>
            <button onClick={()=>reset()}>Reset View</button>
            <button className="touch-toggle" aria-pressed={touchEnabled} onClick={() => setTouchEnabled(v => !v)}>Touch controls {touchEnabled ? 'on' : 'off'}</button>
          </div>

        </section>

        <p className="sr-only" role="status">{focused ? `${focused.title}${ready && settled !== request.serial ? ', moving camera' : ', view ready'}` : 'Studio overview'}</p>
        {focused && !selection && settled === request.serial && <section className="focus-card" aria-label="Focused studio zone"><div><p className="eyebrow">In the studio</p><h2>{focused.title}</h2><button onClick={() => direct(focused.panel, focused.item)}>Open {focused.shortLabel}</button></div><button onClick={()=>reset()}>Back to Studio</button></section>}
        <QuickView onDirect={direct} onExplore={navigate} />
      </main>

      {selection && <ContentRouteContext.Provider value={writeRoute}><Suspense fallback={<p role="status" className="sr-only">Opening the sticker book…</p>}>{selection.type === 'stickers' ? <StickerBookDialog key={routeEpoch} onClose={closePanel} /> : <PortfolioDialog key={routeEpoch} selection={selection} onClose={closePanel} onReset={()=>reset()} onNavigate={switchPanel} />}</Suspense></ContentRouteContext.Provider>}
    </div>
  )
}
