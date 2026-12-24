import { awards, recognition } from '../content/awards'

/** The awards as plain text, each opening its project. Recognition is kept apart from wins. */
export default function AwardList({ onOpen, className = '' }: { onOpen: (projectId: string) => void; className?: string }) {
  return <section className={`award-list ${className}`} aria-labelledby="award-list-title"><h3 id="award-list-title">Awards and recognition</h3>
    <h4>Awards</h4>
    <ul>{awards.map(a => <li key={a.id}><button type="button" onClick={() => onOpen(a.projectId)}><strong>{a.title}, {a.event}</strong> <span>{a.project}</span></button></li>)}</ul>
    <h4>Recognition</h4>
    <ul>{recognition.map(r => <li key={r.projectId}><button type="button" onClick={() => onOpen(r.projectId)}><strong>{r.event}</strong> <span>{r.project}</span></button></li>)}</ul>
  </section>
}
