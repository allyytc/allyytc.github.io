import { useEffect, useId, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { useContentRoute } from '../navigation'
import { profile } from '../content/profile'
import { aboutPage } from '../content/about-page'
import { designForAmerica } from '../content/community'
import { identity } from '../content/identity'
import { resume } from '../content/resume'
import type { InteractionId } from '../studio/interactions'
import type { PanelSelection } from '../content/experiences'
import { Avatar } from './Avatar'
import { headCopy } from './SectionHero'
import { CaseStudySections } from './case-study/CaseStudy'
import { ExternalLinks, ResponsiveImage, ScreenshotCarousel } from './case-study/Media'
import type { ImageAsset } from './case-study/Media'

// About: who Ally is on a card beside the drawing, and four plain pages of details. Anything on the card is not said again on the About page itself.
type Tab = 'about' | 'experience' | 'skills' | 'contact'
const tabs: { id: Tab; label: string; route: PanelSelection }[] = [
  { id: 'about', label: 'About', route: { type: 'about' } },
  { id: 'experience', label: 'Experience', route: { type: 'about', item: 'experience' } },
  { id: 'skills', label: 'Skills', route: { type: 'about', item: 'skills' } },
  { id: 'contact', label: 'Contact', route: { type: 'about', item: 'contact' } },
]
const DFA = 'design-for-america'
/** Old links ask for a part of the page by other names. */
const tabFor = (focus?: string): Tab => tabs.find(tab => tab.id === focus)?.id ?? (focus === 'leadership' || focus === DFA ? 'experience' : 'about')
const linkName = (href: string) => href.startsWith('mailto') ? 'Email' : href.startsWith('tel') ? 'Phone' : href.includes('linkedin') ? 'LinkedIn' : 'GitHub'
const resumeHref = resume.url ? `${import.meta.env.BASE_URL}${resume.url}` : null

export function AboutPage({ onNavigate, focus }: { onNavigate: (id: InteractionId) => void; focus?: string }) {
  const asked = tabFor(focus), [tab, setTab] = useState<Tab>(asked)
  useEffect(() => setTab(asked), [asked])
  const route = useContentRoute(), base = useId()
  const open = (id: Tab, move = false) => {
    setTab(id); route(tabs.find(item => item.id === id)!.route)
    const button = document.getElementById(`${base}-tab-${id}`), scroller = button?.closest('dialog'), row = button?.parentElement
    if (scroller && row && scroller.scrollTop > row.offsetTop) scroller.scrollTop = 0
    if (move) button?.focus()
  }
  const onKey = (event: KeyboardEvent) => {
    const at = tabs.findIndex(item => item.id === tab), next = event.key === 'ArrowRight' ? at + 1 : event.key === 'ArrowLeft' ? at - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null
    if (next === null) return
    event.preventDefault(); open(tabs[(next + tabs.length) % tabs.length].id, true)
  }
  const [role, place] = identity.role.split(' @ '), education = profile.education[0], current = profile.experience[0]
  const panel = (id: Tab, children: ReactNode) => <div key={id} role="tabpanel" id={`${base}-${id}`} aria-labelledby={`${base}-tab-${id}`} className={`me-panel me-panel--${id}`} hidden={tab !== id}>{children}</div>
  return <article className="me">
    <div className="me-side">
      <header className="me-card">
        <h3>{identity.name}</h3>
        <p><strong>{role} <span className="me-at">@ {place}</span></strong><span>{current.dates}</span></p>
        <p><strong>{education.degree}</strong><span>Minor in {education.minor}</span></p>
        <p><strong>{education.institution}</strong><span>Graduating {education.graduation}</span></p>
        <div className="me-actions">{resumeHref && <a className="primary-link" href={resumeHref} target="_blank" rel="noopener noreferrer">Resume ↗</a>}<button type="button" className="secondary-link" onClick={() => onNavigate('projects')}>View projects</button></div>
      </header>
      <Avatar kind="full" className="me-ally" alt="Illustration of Ally: very long dark wavy hair, a long taupe coat over a white T-shirt, wide grey trousers and white trainers, holding a laptop" />
      <Avatar kind="bust" className="me-ally-bust" alt="" />
    </div>
    <div className="me-main">
      <div className="me-tabs" role="tablist" aria-label="About Ally" onKeyDown={onKey}>
        {tabs.map(item => <button key={item.id} type="button" role="tab" id={`${base}-tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`${base}-${item.id}`} tabIndex={tab === item.id ? 0 : -1} onClick={() => open(item.id)}>{item.label}</button>)}
      </div>
      {panel('about', <>
        <div className="me-story">
          <h3>{aboutPage.hello}</h3>
          {aboutPage.text.map(text => <p key={text}>{text}</p>)}
        </div>
        <div className="me-beside">
          <ResponsiveImage asset={headCopy(profile.media.find(item => item.id === 'headshot.jpg') as ImageAsset, 'about')} eager />
          <dl className="me-facts">{aboutPage.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
        </div>
      </>)}
      {panel('experience', <Roles onNavigate={onNavigate} first={focus === DFA ? DFA : undefined} />)}
      {panel('skills', <><h3>Skills</h3><dl className="me-skills">{profile.skills.map(group => <div key={group.id}><dt>{group.title}</dt><dd>{group.items.join(', ')}</dd></div>)}</dl></>)}
      {/* The resume is on the card, so it is not a second button here. */}
      {panel('contact', <div id="site-connect"><h3>Contact me</h3><ul className="me-links">{profile.links.filter(link => /^(https?|mailto|tel):/.test(link.href)).map(link => { const away = link.href.startsWith('http'); return <li key={link.id}><a href={link.href} target={away ? '_blank' : undefined} rel="noopener noreferrer"><strong>{linkName(link.href)}</strong><span>{link.label}{away && ' ↗'}</span></a></li> })}</ul></div>)}
    </div>
  </article>
}

/** Each role is one line that opens; the first is open to begin with. */
function Roles({ onNavigate, first = profile.experience[0].id }: { onNavigate: (id: InteractionId) => void; first?: string }) {
  const [open, setOpen] = useState<readonly string[]>([first]), base = useId()
  const groups = [{ title: 'Experience', roles: profile.experience.filter(role => role.group !== 'leadership') }, { title: 'Leadership', roles: profile.experience.filter(role => role.group === 'leadership') }]
  return <>{groups.map(group => <section key={group.title}>
    <h3>{group.title}</h3>
    {group.roles.map(role => {
      const shown = open.includes(role.id)
      return <div className="me-role" key={role.id}>
        <h4><button type="button" aria-expanded={shown} aria-controls={`${base}-${role.id}`} onClick={() => setOpen(ids => shown ? ids.filter(id => id !== role.id) : [...ids, role.id])}><strong>{role.title}</strong><span>{role.organization}</span><span className="me-dates">{role.dates}</span></button></h4>
        <div id={`${base}-${role.id}`} className="me-role-detail" hidden={!shown}>
          <CaseStudySections sections={role.sections} media={[]} /><ExternalLinks links={role.links ?? []} />
          {role.id === DFA && <details className="me-aside"><summary>The story and photos</summary><CaseStudySections sections={designForAmerica.sections.map(section => ({ ...section, title: undefined }))} media={[]} /><ScreenshotCarousel label={designForAmerica.title} items={designForAmerica.media.filter((item): item is ImageAsset => item.kind === 'image')} /></details>}
          {role.id === DFA && <ExternalLinks links={designForAmerica.links} />}
        </div>
      </div>
    })}
    {group.title === 'Leadership' && <button type="button" className="secondary-link me-onward" onClick={() => onNavigate('community')}>Clubs &amp; events →</button>}
  </section>)}</>
}
