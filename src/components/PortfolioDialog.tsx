import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { identity } from '../content/identity'
import { resume } from '../content/resume'
import StudioIcon from './StudioIcon'
import ConnectFooter from './ConnectFooter'
import PageDustlings from '../dustlings/PageDustlings'
const ExperienceContent = lazy(() => import('./ExperiencePanels').then(module => ({ default: module.ExperienceContent })))
import type { PanelSelection, PanelType } from '../content/experiences'
import type { InteractionId } from '../studio/interactions'
class PanelContentBoundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<section role="alert"><h3>Portfolio content could not load.</h3><p>You can still read the text portfolio, open the resume, or contact Ally directly.</p><nav className="related-links" aria-label="Content recovery"><a href={`${import.meta.env.BASE_URL}content.html`}>Read the text portfolio →</a><a href={`${import.meta.env.BASE_URL}${resume.url}`} target="_blank" rel="noopener noreferrer">Open Resume PDF ↗</a><a href={`mailto:${identity.email}`}>Email {identity.email} ↗</a><button onClick={()=>location.reload()}>Retry by reloading</button></nav></section>:this.props.children}
}
/** The page folds away before it is removed; reduced motion closes at once. */
export function leave(dialog: HTMLDialogElement | null, done: () => void) {
  if (!dialog?.animate || dialog.dataset.leaving || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (!dialog?.dataset.leaving) done(); return }
  dialog.dataset.leaving = 'true'
  const out = dialog.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(22px) scale(.985)' }], { duration: 200, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' })
  // A busy computer may not draw the frames the animation waits for: it closes all the same.
  let left = false; const end = () => { if (!left) { left = true; done() } }
  out.onfinish = end; out.oncancel = end; setTimeout(end, 350)
}
export type Panel = PanelType | null
const titles: Record<PanelType, string> = { projects: 'Selected projects.', resume: 'My resume.', design: 'Design work · Unwrap', community: 'Leadership', stickers: 'The sticker book', about: 'About me', archive: 'Experience', skills: 'Skills', contact: 'Get in touch', external: 'Around the web' }
const sectionOptions: { id: InteractionId; type: PanelType; label: string }[] = [
  {id:'projects',type:'projects',label:'Projects'}, {id:'design',type:'design',label:'Design'}, {id:'community',type:'community',label:'Leadership'}, {id:'about',type:'about',label:'About'}, {id:'resume',type:'resume',label:'Resume'},
]
/** About is one page with several addresses. It has its own contact page, so the footer is left off. */
const isAbout = (type: PanelType) => ['about', 'archive', 'skills', 'contact', 'external'].includes(type)
export default function PortfolioDialog({ selection, onClose, onNavigate }: { selection: PanelSelection; onClose: () => void; onReset?: () => void; onNavigate: (id: InteractionId) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const header = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { // scroll reveal: blocks and cards rise into place as they enter the popup's view (CSS off under reduced motion)
    const root = body.current, dialog = ref.current
    if (!root || !dialog || typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const selector = '.involvement-hero, .involvement-clubs, .involvement-events > h3, .involvement-contact, .event-card, .panel-band, .project-group-title, .project-tile, .case-section, .featured-unwrap'
    const seen = new WeakSet<Element>()
    const io = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.reveal = 'in'; io.unobserve(entry.target) } }, { root: dialog, rootMargin: '0px 0px -6% 0px' })
    const scan = () => root.querySelectorAll<HTMLElement>(selector).forEach(element => {
      if (seen.has(element)) return
      seen.add(element)
      const siblings = element.parentElement ? [...element.parentElement.children].filter(child => child.matches(selector)) : []
      element.style.setProperty('--reveal-delay', `${Math.min(6, Math.max(0, siblings.indexOf(element))) * 70}ms`)
      element.dataset.reveal = 'out'; io.observe(element)
    })
    scan()
    const mo = new MutationObserver(scan); mo.observe(root, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
  const previous = useRef(`${selection.type}-${selection.item ?? ''}`)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const invoker = document.activeElement as HTMLElement | null
    dialog.showModal(); dialog.querySelector<HTMLElement>('.close-button')?.focus() // the tabs come first in the DOM; start on Close
    return () => { dialog.close(); if (invoker?.isConnected && invoker !== document.body) invoker.focus() }
  }, [])
  useEffect(() => {
    const key = `${selection.type}-${selection.item ?? ''}`
    if (key === previous.current) return
    previous.current = key
    if (ref.current) { ref.current.scrollTop = 0; ref.current.querySelector<HTMLElement>('#panel-title')?.focus() }
  }, [selection.type, selection.item])
  useEffect(() => {
    const element = header.current
    if (!element || !ref.current) return
    const update = () => ref.current?.style.setProperty('--studio-panel-head-height', `${element.getBoundingClientRect().height}px`)
    const observer = new ResizeObserver(update); observer.observe(element); update()
    return () => observer.disconnect()
  }, [])
  return <dialog ref={ref} className={`portfolio-dialog experience-${selection.type}${isAbout(selection.type) ? ' about-dialog' : ''}`} aria-labelledby="panel-title" onCancel={event => { event.preventDefault(); leave(ref.current, onClose) }}>
    <div className="dialog-head" ref={header}>
      <SectionMenu current={selection.type} onNavigate={onNavigate} />
      <button className="close-button" onClick={() => leave(ref.current, onClose)} aria-label="Close panel" autoFocus><StudioIcon name="close" /></button>
    </div><PageDustlings key={`${selection.type}-${selection.item ?? ''}`} within={ref} /><div className="dialog-body" ref={body}><div className="panel-swap" key={selection.type}><h2 id="panel-title" className="sr-only" tabIndex={-1}>{selection.type==='community'&&selection.item==='beaverhacks2026'?'BeaverHacks 2026':titles[selection.type]}</h2><PanelContentBoundary key={`${selection.type}-${selection.item??''}`}><Suspense fallback={<p role="status" className="panel-intro">Opening this part of the portfolio…</p>}><ExperienceContent key={`${selection.type}-${selection.item ?? ''}`} selection={selection} onNavigate={onNavigate} />{!isAbout(selection.type) && <ConnectFooter resume={selection.type !== 'resume'} />}</Suspense></PanelContentBoundary></div></div>
  </dialog>
}

// Section navigation is a dropdown (owner request, 2026-12-19); Stickers is reached from the room book and the house book.
const sectionOf = (type: PanelType): PanelType => ['archive', 'skills', 'contact', 'external'].includes(type) ? 'about' : type
function SectionMenu({ current, onNavigate }: { current: PanelType; onNavigate: (id: InteractionId) => void }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLElement>(null), toggle = useRef<HTMLButtonElement>(null)
  const active = sectionOf(current), label = sectionOptions.find(item => item.type === active)?.label ?? (active === 'stickers' ? 'Stickers' : active === 'resume' ? 'Resume' : 'Sections')
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    root.current?.querySelector<HTMLElement>('[aria-current=page], a')?.focus()
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  return <nav className="section-menu" ref={root} aria-label="Studio sections" onKeyDown={event => { if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); toggle.current?.focus() } }}>
    <button ref={toggle} type="button" className="section-menu-toggle" aria-expanded={open} aria-controls="section-menu-list" onClick={() => setOpen(value => !value)}>{label}<span aria-hidden="true" className="section-menu-caret">▾</span></button>
    {open && <ul id="section-menu-list" className="section-menu-list">{sectionOptions.map(item => <li key={item.type}><a href={`#${item.id}`} aria-current={item.type === active ? 'page' : undefined} onClick={event => { event.preventDefault(); setOpen(false); if (item.type !== active) onNavigate(item.id) }}>{item.label}</a></li>)}</ul>}
  </nav>
}
