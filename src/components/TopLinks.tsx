interface Props { /** Seen as links along the top: through the opening and out in the garden. Indoors the book has them, and these are here for the keyboard alone. */ shown: boolean; /** Leaves room for the book while both are on screen. */ beside?: boolean; last?: { label: string; onPress: () => void }; onQuickView: () => void; onResume: () => void; onContact: () => void }

/** Quick View along the top. Resume and Contact are links for the keyboard alone, seen while they have the focus (owner request, 2026-12-23); everyone else finds them in Quick View. Independent of the 3D house. */
export default function TopLinks({ shown, beside, last, onQuickView, onResume, onContact }: Props) {
  const look = shown ? undefined : 'skip-link'
  return <nav className={shown ? 'top-links' : undefined} data-beside={beside || undefined} aria-label="Quick links">
    <button className={look} aria-haspopup="dialog" onClick={onQuickView}>Quick View</button>
    <button className="skip-link" onClick={onResume}>Resume</button>
    <button className="skip-link" onClick={onContact}>Contact</button>
    {last && shown && <button className="top-links-last" onClick={last.onPress}>{last.label}</button>}
  </nav>
}
