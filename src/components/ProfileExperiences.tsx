import { useEffect, useRef, useState } from 'react'
import { useContentRoute } from '../navigation'
import { usePanelReturn } from '../hooks/usePanelReturn'
import { organizations, events, communityOverview } from '../content/community'
import { caseStudies } from '../content/catalog'
import type { PanelSelection } from '../content/experiences'
import type { InteractionId } from '../studio/interactions'
import CaseStudy, { CaseStudySections } from './case-study/CaseStudy'
import { ResponsiveImage } from './case-study/Media'
import type { ImageAsset } from './case-study/Media'
import EventStory from './EventStory'
import { SectionHero, headCopy } from './SectionHero'

type Navigate = (id: InteractionId) => void
function focus(id: string) { requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true })) }

export function CommunityStories({ selection, onNavigate }: { selection: PanelSelection; onNavigate: Navigate }) {
  const route=useContentRoute()
  const chooseStory=(id:string)=>{route({type:'community',item:id});setSelected(id)}
  const overviewPosition=usePanelReturn()
  // Only event stories have their own page (opened from the Events section); any other item shows the community board.
  const initialEvent=events.some(item=>item.id===selection.item)?selection.item:undefined
  const returnCard=useRef(initialEvent)
  const visitedStory=useRef(Boolean(initialEvent))
  const [selected,setSelected]=useState(initialEvent)
  const [projectId,setProjectId]=useState<string|null>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const event=events.find(item=>item.id===selected)
  useEffect(()=>{if(selected&&!projectId){heading.current?.focus();if(event)document.title=`${event.title} | Ally Chen`}},[selected,projectId,event?.title])
  const back=()=>{route({type:'community'});setSelected(undefined);overviewPosition.restore(`community-card-${returnCard.current??selected}`)}
  if(projectId&&caseStudies[projectId])return <CaseStudy project={caseStudies[projectId]} onBack={()=>{setProjectId(null);route({type:'community',item:selected});focus('community-project-link')}} onSelect={setProjectId} backLabel="Back to Leadership" />
  if(event)return <article className="community-detail event-story event--feature"><EventStory event={event} heading={heading} onBack={back} /></article>
  // Only the first open honours the pinboard/sign target; returning from an event restores the saved scroll position instead.
  return <CommunityOverview focusItem={visitedStory.current?null:selection.item} onStory={id=>{visitedStory.current=true;overviewPosition.save();returnCard.current=id;chooseStory(id)}} onProject={id=>{route({type:'projects',item:id});setProjectId(id)}} onNavigate={onNavigate} />
}
// Mirrors the website's involvement page: hero, clubs (tabs + photo carousel panel), event cards, contact.
function CommunityOverview({ focusItem, onStory, onProject, onNavigate }: { focusItem?: string | null; onStory: (id: string) => void; onProject: (id: string) => void; onNavigate: Navigate }) {
  // From a pinboard photo: a club id opens with that club's tab selected; `card-<event>` points at that event's card.
  const focusOrg=organizations.some(o=>o.id===focusItem)?focusItem:undefined
  const focusEvent=focusItem&&focusItem.startsWith('card-')&&events.some(e=>`card-${e.id}`===focusItem)?focusItem.slice(5):undefined
  const [orgId,setOrgId]=useState(focusOrg??organizations[0].id)
  const top=useRef<HTMLElement>(null)
  const jump=(id:string,smooth=true)=>document.getElementById(id)?.scrollIntoView({behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto',block:'start'})
  useEffect(()=>{
    const target=focusOrg?`community-card-${focusOrg}`:focusEvent?`community-card-${focusEvent}`:null
    if(!target){ // the Community sign opens the top of the board, whichever ancestor is the scroller
      if(focusItem!==undefined)return
      for(let node=top.current?.parentElement;node;node=node.parentElement)if(node.scrollTop>0)node.scrollTop=0
      return
    }
    // Section heading at the top (same as the hero's See Events / See Clubs jumps), then focus the club tab or event card.
    const frame=requestAnimationFrame(()=>{const el=document.getElementById(target);if(!el)return;jump(focusOrg?'involvement-clubs':'involvement-events',false);el.focus({preventScroll:true})})
    return()=>cancelAnimationFrame(frame)
  },[focusItem,focusOrg,focusEvent])
  const [photo,setPhoto]=useState(0)
  const org=organizations.find(o=>o.id===orgId)??organizations[0]
  const photos=org.media.filter(a=>a.kind==='image') as ImageAsset[]

  const select=(id:string)=>{setOrgId(id);setPhoto(0)}
  const step=(delta:number)=>setPhoto(index=>(index+delta+photos.length)%photos.length)
  // The website's calls to action point at its own pages; inside the studio they open the matching gallery or case study.
  // Event stories open only from the Events section below (owner request, 2026-12-19), so club links to event pages are left out.
  const eventPage=(href:string)=>/eweek|innovation-jam|beaverhacks-2026/.test(href)
  const actionFor=(href:string)=>href.includes('design-graphics')?()=>onNavigate('design'):href.includes('project-cddc')?()=>onProject('cddc'):null
  return <section ref={top} className="community-memories involvement">
    <SectionHero title="Leadership" intro={communityOverview.intro} media={<ResponsiveImage asset={headCopy(communityOverview.media as ImageAsset, 'leadership')} eager />} extra={<div className="page-actions"><button className="secondary-link" onClick={()=>jump('involvement-events')}>See events</button></div>} />
    <section className="involvement-clubs" id="involvement-clubs" aria-labelledby="involvement-clubs-title"><h3 id="involvement-clubs-title">Clubs</h3>
      <div className="org-layout"><div className="org-tab-list" role="group" aria-label="Clubs and organizations">{organizations.map(o=><button key={o.id} id={`community-card-${o.id}`} className="org-tab" aria-pressed={o.id===org.id} onClick={()=>select(o.id)}><strong>{o.title}</strong><small>{o.role}</small></button>)}</div>
        {/* Every club's panel sits in the same grid cell (only the selected one visible), so the box keeps the tallest club's size. */}
        <div className="org-panel-stack">{organizations.map(o=>{const active=o.id===org.id,images=o.media.filter(a=>a.kind==='image') as ImageAsset[],links=o.links.filter(link=>!eventPage(link.href));return <div key={o.id} className="org-panel" data-active={active} aria-hidden={!active} inert={!active} aria-live={active?'polite':undefined}>
          {images.length>0&&<div className="org-photo-frame">{active&&<ResponsiveImage key={images[photo]?.src} asset={images[photo]} />}{images.length>1&&<><button className="org-photo-arrow org-photo-arrow--prev" onClick={()=>step(-1)} aria-label="Previous photo">←</button><button className="org-photo-arrow org-photo-arrow--next" onClick={()=>step(1)} aria-label="Next photo">→</button><span className="org-photo-counter">{(active?photo:0)+1} / {images.length}</span></>}</div>}
          <div className="org-panel-copy"><h3 className="org-panel-title">{o.role}</h3><p className="org-panel-name">{o.title}</p>{o.dates&&<p className="timeline-date">{o.dates}</p>}<CaseStudySections sections={o.sections.map(section=>({...section,title:undefined}))} media={[]} />
            {links.length>0&&<div className="org-panel-ctas">{links.map(link=>{const open=actionFor(link.href);return open?<button key={link.id} className="text-link" onClick={open}>{link.label}</button>:<a key={link.id} className="text-link" href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>})}</div>}</div>
        </div>})}</div>
</div>
    </section>
    <section className="involvement-events" id="involvement-events" aria-labelledby="involvement-events-title"><h3 id="involvement-events-title">Events</h3>
      <div className="event-card-grid">{events.map((event,i)=><button key={event.id} id={`community-card-${event.id}`} className="event-card" onClick={()=>onStory(event.id)}><span className="event-card-image"><ResponsiveImage asset={communityOverview.eventCards[i].media as ImageAsset} /></span><strong>{event.title}</strong><span className="event-card-desc">{communityOverview.eventCards[i].overview}</span><span className="event-card-more" aria-hidden="true">Learn More →</span></button>)}</div>
    </section>
  </section>
}

