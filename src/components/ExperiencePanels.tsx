import { resume } from '../content/resume'
import { useEffect, useRef, useState } from 'react'
import { useContentRoute } from '../navigation'
import { usePanelReturn } from '../hooks/usePanelReturn'
import StickerBook from './StickerBook'
import { ResponsiveImage, ScreenshotCarousel } from './case-study/Media'
import CaseStudy from './case-study/CaseStudy'
import ExpandingProjects from './ExpandingProjects'
import { SectionHero, PanelBand } from './SectionHero'
import { designWork } from '../content/design-work'
import type { ImageAsset } from './case-study/Media'
import { caseStudies } from '../content/catalog'
import { projects, projectGroups } from '../content/projects'
import { AboutExperience, CommunityStories } from './ProfileExperiences'
import type { PanelSelection, PortfolioMedia } from '../content/experiences'
import type { InteractionId } from '../studio/interactions'

export interface ExperienceProps { selection: PanelSelection; onNavigate: (id: InteractionId) => void }

/** Reusable media viewer: only real records create images; missing media stays honest. */
export function MediaGallery({ items, label }: { items: readonly PortfolioMedia[]; label: string }) {
  const [selected, setSelected] = useState<string | null>(null)
  const item = items.find(item => item.id === selected)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (selected) heading.current?.focus() }, [selected])
  if (!items.length) return <p className="empty-state" role="status">{label} artwork is reserved here. No verified images have been added to this gallery yet.</p>
  if (item) return <div className="media-detail"><button className="panel-link" onClick={() => { setSelected(null); requestAnimationFrame(() => document.getElementById(`media-card-${item.id}`)?.focus()) }}>← Back to gallery</button><h3 ref={heading} tabIndex={-1}>{item.title}</h3><figure><img src={`${import.meta.env.BASE_URL}${item.src}`} alt={item.alt} /><figcaption>{item.caption}</figcaption></figure></div>
  return <div className="media-grid" aria-label={label}>{items.map(item => <button className="media-card" id={`media-card-${item.id}`} key={item.id} onClick={() => setSelected(item.id)}><img src={`${import.meta.env.BASE_URL}${item.src}`} alt={item.alt} loading="lazy" /><strong>{item.title}</strong><small>{item.caption}</small></button>)}</div>
}

/** Demo slots require an explicit URL; no fabricated Unwrap screen or live embed. */
export function ProjectDemo({ href, label }: { href?: string; label: string }) {
  return href ? <a className="text-link" href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a> : <p className="verification-note">Screenshots and interactive demonstration pending verification.</p>
}


export function DesignExperience({ onNavigate, initialFeatured=false, embedded=false }: Pick<ExperienceProps, 'onNavigate'> & { initialFeatured?: boolean; embedded?: boolean }) {
  const route=useContentRoute()
  const readingPosition = usePanelReturn()
  const [featured, setFeatured] = useState(initialFeatured)
  if (featured) return <CaseStudy project={caseStudies.unwrap} onBack={() => { setFeatured(false); route({type:'design'}); readingPosition.restore('design-unwrap-link') }} onSelect={() => {}} />
  const intro = "These are some of the flyers, stickers, and promotional materials I've designed for campus events and organizations."
  // Owner request (Dec 19 2026): a condensed Design page with three carousels; only these flyers are shown.
  const slides = (items: typeof designWork, caption: (item: typeof designWork[number]) => string) => items.flatMap(item => item.media.filter(asset => asset.kind === 'image').map(asset => ({ ...asset, caption: caption(item) }))) as ImageAsset[]
  const byId = (ids: string[]) => ids.flatMap(id => designWork.filter(item => item.id === id))
  const flyers = slides(byId(['graphic-2', 'graphic-6', 'graphic-8', 'graphic-9']), item => `${item.title} · ${item.association}`)
  const stickers = slides(designWork.filter(item => item.category === 'Stickers'), item => `${item.title} · ${item.association}`)
  // Merch: Innovation Jam tote, badges and plaques, then the BeaverHacks jacket (the merch modeling photos are not shown, per owner).
  const ij = designWork.filter(item => item.association === 'Innovation Jam' && item.category !== 'Stickers')
  const ijOrder = ['ij tote', 'nametag attendee', 'plaque 1st'] // owner: one badge and one plaque
  const merchItems = [...byId(['bh-jacket']), ...ijOrder.flatMap(title => ij.filter(item => item.title === title))]
  const merchLabel = (title: string) => title === 'ij tote' ? 'Tote bag' : title.startsWith('nametag') ? 'Name badge' : title.startsWith('plaque') ? 'Award plaque' : title
  const merch = slides(merchItems, item => item.association === 'Innovation Jam' ? `Innovation Jam · ${merchLabel(item.title)}` : 'BeaverHacks · Jacket')
  // Owner request: no hero box on the Design page; the carousels start the page.
  const designHero = caseStudies.unwrap.media.find(asset => asset.id === 'unwrap-sketch-animation' && asset.kind === 'image') as ImageAsset | undefined
  return <>{embedded ? <p className="panel-intro">{intro}</p> : <SectionHero title="Design Work" intro={["A small sample of my design work, including flyers, stickers and merch I've made for campus organizations and events."]} media={designHero && <ResponsiveImage asset={designHero} eager />} extra={<div className="design-hero-links"><p className="panel-intro"><strong>Looking for my UI/UX design, animation or web design work?</strong><br />You'll find it in my projects.</p><div className="involvement-actions"><button className="primary-link" onClick={() => onNavigate('projects')}>View my projects →</button><button className="secondary-link" onClick={() => onNavigate('stickers')}>Open the sticker book →</button></div></div>} />}
    <div className="design-columns"><PanelBand id="design-flyers" title="Flyers"><div className="design-carousel"><ScreenshotCarousel label="Flyers" items={flyers} /></div></PanelBand>
    <PanelBand id="design-stickers" title="Stickers"><div className="design-carousel design-carousel--stickers"><ScreenshotCarousel label="Stickers" items={stickers} /></div></PanelBand></div>
    <PanelBand id="design-merch" title="Merch"><div className="design-carousel"><ScreenshotCarousel label="Merch" items={merch} /></div></PanelBand>
  </>
}
export function ProjectExplorer({ initialProject }: Pick<ExperienceProps, 'onNavigate'> & { initialProject?:string }) {
  const route=useContentRoute()
  const readingPosition = usePanelReturn()
  const [category, setCategory] = useState('All projects')
  const [selected, setSelected] = useState<string | null>(initialProject??null)
  const returnTarget = useRef<string | null>(null)
  const project = selected ? caseStudies[selected] : undefined
  if (project) return <CaseStudy project={project} onBack={() => { setSelected(null); route({type:'projects'}); readingPosition.restore(returnTarget.current ?? `project-card-${project.id}`) }} onSelect={id => { route({type:'projects',item:id}); readingPosition.clear(); returnTarget.current = `project-card-${id}`; const target = projects.find(item => item.id === id); if (target) setCategory(target.displayGroup); setSelected(id) }} related={projects} />
  // Owner request: the Projects hero is the ComboCraft team presenting on stage (moved here from the ComboCraft carousel).
  const projectsHero = caseStudies.combocraft.media.find(asset => asset.id === 'combocraft-event/DSC01845.JPG' && asset.kind === 'image') as ImageAsset | undefined
  const visible = category === 'All projects' ? projects : projects.filter(project => project.displayGroup === category)
  return <>
    <SectionHero title="Projects" intro={["A mix of first-place hackathon builds, class projects, and a university website that's now live, spanning full-stack web apps, computer vision, robotics, and UI/UX design.", "Click a card to see the full breakdown: what we built, what I worked on, and how it came together."]} media={projectsHero && <ResponsiveImage asset={projectsHero} eager />} extra={<nav className="panel-categories hero-categories" aria-label="Project categories">{['All projects',...projectGroups].map(value => <button key={value} aria-pressed={category === value} onClick={() => setCategory(value)}>{value}</button>)}</nav>} />
    <PanelBand id="project-browser" title="Browse Projects">
    <ExpandingProjects key={category} items={visible} onOpen={id => { readingPosition.save(); returnTarget.current = `project-card-${id}`; route({type:'projects',item:id}); setSelected(id) }} /></PanelBand>
  </>
}

export function StickerExperience() {
  return <StickerBook />
}

export function ExperienceContent({ selection, onNavigate }: ExperienceProps) {
  switch (selection.type) {
    case 'projects': return <ProjectExplorer initialProject={selection.item} onNavigate={onNavigate} />
    case 'community': return <CommunityStories selection={selection} onNavigate={onNavigate} />
    case 'design': return <DesignExperience initialFeatured={selection.item==='unwrap'} onNavigate={onNavigate} />
    case 'stickers': return <StickerExperience />
    case 'archive': return <AboutExperience onNavigate={onNavigate} focus="experience" />
    case 'skills': return <AboutExperience onNavigate={onNavigate} focus="skills" />
    case 'about': return <AboutExperience onNavigate={onNavigate} focus={selection.item} />
    case 'contact': return <AboutExperience onNavigate={onNavigate} focus="contact" />
    // Profiles and the Resume page are merged into About's Get in Touch band.
    case 'external': return <AboutExperience onNavigate={onNavigate} focus="contact" />
    case 'resume': return <ResumeExperience />
  }
}

// Resume page (owner request, 2026-12-19): opened by the printer after the paper prints, and by Studio Menu.
function ResumeExperience() {
  const href = resume.url ? `${import.meta.env.BASE_URL}${resume.url}` : null
  if (!href) return <section className="resume-page"><p className="panel-intro">The resume file is not available right now. Please reach out through the links below.</p></section>
  return <section className="resume-page" aria-labelledby="resume-page-title">
    <header className="resume-page-head">
      <h3 id="resume-page-title">Resume</h3>
      <div className="resume-page-actions">
        <a className="primary-link" href={href} target="_blank" rel="noopener noreferrer">Open PDF ↗</a>
        <a className="secondary-link" href={href} download="allychen-resume2028.pdf">Download</a>
      </div>
    </header>
    {/* A rendered image of the one-page PDF shows in every browser, phones included; it links to the real PDF.
        Regenerate files/allychen-resume2028-preview.png whenever the resume PDF changes. */}
    <a className="resume-sheet" href={href} target="_blank" rel="noopener noreferrer" aria-label="Open Ally Chen's resume PDF (opens in a new tab)">
      <img src={`${import.meta.env.BASE_URL}files/allychen-resume2028-preview.png`} width={1445} height={1870} alt="Page 1 of Ally Chen's resume" loading="eager" decoding="async" />
    </a>
  </section>
}
