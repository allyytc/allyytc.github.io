import type { ReactNode } from 'react'

// The intro box every popup section opens with (same look as the Community "Campus & Community" box):
// optional photo, title, intro paragraphs and buttons that scroll to sections further down.
// The buttons only scroll, so they never duplicate a real action elsewhere in the panel.
export function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}

export function SectionHero({ title, intro = [], media, actions = [], extra }: {
  title: ReactNode
  extra?: ReactNode
  intro?: readonly ReactNode[]
  media?: ReactNode
  actions?: readonly { label: string; target: string }[]
}) {
  return <header className={`involvement-hero section-hero${media ? '' : ' section-hero--text'}`}>
    {media && <div className="involvement-hero-photo">{media}</div>}
    <div className="involvement-hero-copy">
      <h3 aria-hidden="true">{title}</h3>{/* visual only: the dialog's hidden h2 already names the section */}
      {intro.length > 0 && <div className="involvement-hero-intro">{intro.map((paragraph, index) => <p className="panel-intro" key={index}>{paragraph}</p>)}</div>}
      {extra}
      {actions.length > 0 && <div className="involvement-actions">{actions.map((action, index) => <button key={action.target} className={index === 0 ? 'primary-link' : 'secondary-link'} onClick={() => jumpTo(action.target)}>{action.label}</button>)}</div>}
    </div>
  </header>
}

// A titled, tinted section box (same look as the Community "Events" box).
export function PanelBand({ id, title, children, className = '' }: { id: string; title: string; children: ReactNode; className?: string }) {
  return <section className={`panel-band ${className}`.trim()} id={id} aria-labelledby={`${id}-title`}>
    <h3 id={`${id}-title`}>{title}</h3>
    {children}
  </section>
}
