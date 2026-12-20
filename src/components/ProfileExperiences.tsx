import { useEffect, useRef, useState } from 'react'
import { useContentRoute } from '../navigation'
import { usePanelReturn } from '../hooks/usePanelReturn'
import { profile } from '../content/profile'
import { organizations, events, communityOverview } from '../content/community'
import { caseStudies } from '../content/catalog'
import { identity } from '../content/identity'
import { resume } from '../content/resume'
import type { PanelSelection } from '../content/experiences'
import type { InteractionId } from '../studio/interactions'
import CaseStudy, { CaseStudySections } from './case-study/CaseStudy'
import { ExternalLinks, ResponsiveImage } from './case-study/Media'
import type { ImageAsset } from './case-study/Media'
import EventStory from './EventStory'
import { PanelBand } from './SectionHero'

type Navigate = (id: InteractionId) => void
function focus(id: string) { requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true })) }

// About is the one profile page (owner requests, 2026-12-19): name hero, About Me story, Experience timeline, Leadership timeline (with a link to the Community board), Skills,
// and Get in Touch (education lives in the hero; its separate band was removed at the owner's request) (contact links, GitHub, resume PDF). `#experience`, `#skills`, `#contact`, `#resume` and the
// matching room/menu entries open it scrolled to their band (`focus`).
const aboutBands: Record<string, string> = { story: 'about-story', experience: 'about-experience', leadership: 'about-leadership', awards: 'about-awards', skills: 'about-skills', contact: 'site-connect' }
const workRoles = profile.experience.filter(role => role.group !== 'leadership'), leadershipRoles = profile.experience.filter(role => role.group === 'leadership')
function RoleTimeline({ roles }: { roles: typeof profile.experience }) {
  return <section className="career-archive"><ol className="career-timeline">{roles.map(role=><li key={role.id}><span className="timeline-date">{role.dates}</span><h4>{role.title}</h4><p className="project-kind">{role.organization}</p><CaseStudySections sections={role.sections} media={[]} /><ExternalLinks links={role.links ?? []} /></li>)}</ol></section>
}
const resumeHref = resume.url ? `${import.meta.env.BASE_URL}${resume.url}` : null
export function AboutExperience({ onNavigate, focus: focusBand }: { onNavigate: Navigate; focus?: string }) {
  const jump = (id: string, smooth = true) => document.getElementById(id)?.scrollIntoView({ behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto', block: 'start' })
  useEffect(() => { const band = focusBand && aboutBands[focusBand]; if (!band) return; const frame = requestAnimationFrame(() => jump(band, false)); return () => cancelAnimationFrame(frame) }, [focusBand])
  const education = profile.education[0], current = profile.experience[0]
  return <article className="about-editorial">
    <header className="about-hero" aria-labelledby="about-name">
      <figure className="about-hero-photo"><ResponsiveImage asset={profile.media[1] as ImageAsset} eager /></figure>
      <div className="about-hero-copy">
        {education && <p className="about-hero-meta">{education.degree} · Minor in {education.minor}<br />{education.institution} · {education.graduation}</p>}
        <h3 id="about-name" className="about-hero-name">{identity.name}</h3>
        <p className="about-hero-role">{identity.role}{current?.dates ? ` · ${current.dates}` : ''}</p>
        <nav className="about-hero-links" aria-label="About shortcuts">
          <button onClick={() => onNavigate('projects')}>View Projects →</button>
          {resumeHref && <a href={resumeHref} target="_blank" rel="noopener noreferrer">Resume ↗</a>}
          <button onClick={() => jump('site-connect')}>Contact →</button>
        </nav>
      </div>
    </header>
    <section className="panel-band about-story-band" id="about-story" aria-labelledby="about-story-title"><div className="about-story-layout"><div className="about-story-copy"><h3 id="about-story-title" className="about-story-title">About Me</h3><CaseStudySections sections={profile.about.map(section=>({...section,title:undefined}))} media={profile.media} /></div><figure className="about-story-photo"><ResponsiveImage asset={profile.media[0] as ImageAsset} /></figure></div></section>
    <PanelBand id="about-experience" title="Experience"><RoleTimeline roles={workRoles} /></PanelBand>
    {profile.awards?.length ? <PanelBand id="about-awards" title="Awards &amp; Recognition"><ul className="award-list">{profile.awards.map(award=><li key={award.id}><span className="award-mark" aria-hidden="true">🏆</span><div><h4>{award.title}</h4><p className="project-kind">{award.event}</p></div>{award.projectId&&<a className="text-link" href={`#projects/${award.projectId}`}>View project →</a>}</li>)}</ul></PanelBand> : null}
    {leadershipRoles.length > 0 && <PanelBand id="about-leadership" title="Leadership"><RoleTimeline roles={leadershipRoles} />
      <button type="button" className="primary-link about-community-link" onClick={() => onNavigate('community')}>View Campus &amp; Community →</button></PanelBand>}
    <PanelBand id="about-skills" title="Skills &amp; Tools"><section className="skills-explorer"><div className="skills-grid">{profile.skills.map(group=><section key={group.id}><h3>{group.title}</h3><ul className="skill-buttons">{group.items.map(item=><li key={item}><span className="skill-label">{item}</span></li>)}</ul></section>)}</div></section></PanelBand>
  </article>
}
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
  if(projectId&&caseStudies[projectId])return <CaseStudy project={caseStudies[projectId]} onBack={()=>{setProjectId(null);route({type:'community',item:selected});focus('community-project-link')}} onSelect={setProjectId} backLabel="Back to Community" />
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
    <header className="involvement-hero"><div className="involvement-hero-photo"><ResponsiveImage asset={communityOverview.media as ImageAsset} eager /></div><div className="involvement-hero-copy"><h3>Campus &amp;<br />Community</h3><div className="involvement-hero-intro">{communityOverview.intro.map(p=><p className="panel-intro" key={p}>{p}</p>)}</div><div className="involvement-actions"><button className="primary-link" onClick={()=>jump('involvement-events')}>See Events</button><button className="secondary-link" onClick={()=>jump('involvement-clubs')}>See Clubs &amp; Organizations</button></div></div></header>
    <section className="involvement-clubs" id="involvement-clubs" aria-label="Clubs and organizations">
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

