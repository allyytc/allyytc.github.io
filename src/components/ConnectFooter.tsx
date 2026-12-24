import { profile } from '../content/profile'
import { resume } from '../content/resume'

// Shared “Let’s Connect” footer (owner request, 2026-12-19): ends every popup page except the sticker book.
// It replaced About’s Get in Touch band and the per-page copies on Community and event stories.
export default function ConnectFooter({ resume: withResume = true }: { /** Left out on the Resume page, which is all about it. */ resume?: boolean }) {
  const links = profile.links.filter(link => !link.href.includes('allychen-resume'))
  return <section className="involvement-contact connect-footer" id="site-connect" aria-labelledby="site-connect-title">
    <h3 id="site-connect-title">Let’s Connect</h3>
    <nav className="case-links" aria-label="Contact links">
      {withResume && resume.url && <a className="panel-link" href={`${import.meta.env.BASE_URL}${resume.url}`} target="_blank" rel="noopener noreferrer">Resume ↗</a>}
      {links.map(link => <a className="panel-link" key={link.id} href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{link.label}{link.href.startsWith('http') ? ' ↗' : ''}</a>)}
    </nav>
  </section>
}
