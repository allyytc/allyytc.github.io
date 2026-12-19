import { useEffect, useRef, useState } from 'react'
import { interactions } from '../studio/interactions'
import type { InteractionId } from '../studio/interactions'
import type { PanelType } from '../content/experiences'
import StudioIcon from './StudioIcon'
const destinations: readonly { id: InteractionId; title: string; note: string }[] = [
  {id:'contact',title:'Contact',note:'Email, profiles & resume'}, {id:'resume',title:'Resume',note:'View & download'},
  {id:'projects',title:'Projects',note:'Software & case studies'}, {id:'community',title:'Community',note:'Leadership & event stories'},
  {id:'about',title:'About',note:'Story, experience, skills & education'}, {id:'design',title:'Design',note:'Flyers, stickers & merch'},
  {id:'stickers',title:'Sticker book',note:'Original artwork collections'}, {id:'github',title:'GitHub',note:'Code & contributions'},
  {id:'linkedin',title:'LinkedIn',note:'Professional profile'},
]
export default function QuickView({ onDirect, onExplore }: { onDirect: (type: PanelType, item?: string) => void; onExplore: (id: InteractionId, keyboard?: boolean) => void }) {
  const [open,setOpen]=useState(false)
  // Studio Menu always opens panels directly (the “Focus room on selection” option was removed at the owner's request).
  const explore=false
  const root=useRef<HTMLElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(!open)return
    const outside=(event:MouseEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false)}
    document.addEventListener('click',outside)
    return()=>document.removeEventListener('click',outside)
  },[open])
  return <section ref={root} className="quick-view-disclosure" aria-label="Studio Menu" onKeyDown={event=>{if(event.key==='Escape'&&open){event.preventDefault();event.stopPropagation();setOpen(false);trigger.current?.focus()}}}>
    <button id="studio-destinations" ref={trigger} className="quick-view-trigger" aria-expanded={open} aria-controls="quick-view-links" onClick={()=>setOpen(value=>!value)}><StudioIcon name="menu" /><strong>Studio Menu</strong><span className="quick-view-description">Portfolio directory</span><span className="quick-view-chevron" aria-hidden="true">{open?'−':'+'}</span></button>
    <div id="quick-view-links" className="quick-view-drawer" hidden={!open}><div className="quick-view-heading"><button className="directory-close" aria-label="Close Studio Menu" onClick={()=>{setOpen(false);trigger.current?.focus()}}><StudioIcon name="close" /></button></div>
    <nav className="quick-view-grid" aria-label="Quick View destinations">{destinations.map(destination=>{
      const action=interactions[destination.id]
      // Resume, GitHub and LinkedIn have no page of their own: they are plain links to the PDF or profile.
      if(action.panel==='external'&&action.href)return <a key={action.id} href={action.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${destination.title} (opens in a new tab)`} onClick={()=>setOpen(false)}><strong>{destination.title}</strong><small>{destination.note}</small><span aria-hidden="true">↗</span></a>
      return <button key={action.id} aria-label={explore?action.keyboardLabel:`Open ${destination.title}`} onClick={event=>{
        trigger.current?.focus({preventScroll:true});setOpen(false)
        if(explore)onExplore(action.id,event.detail===0)
        else onDirect(action.panel,action.item)
      }}><strong>{destination.title}</strong><small>{destination.note}</small><span aria-hidden="true">↗</span></button>
    })}</nav></div>
  </section>
}
