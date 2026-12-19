export default function StudioIcon({ name }: { name: 'leaf' | 'menu' | 'close' | 'play' | 'pause' }) {
  return <svg className={`studio-icon icon-${name}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === 'leaf' ? <><path d="M19 4C10 3 4 7 5 13c1 6 10 7 13 1 1-3 0-6 1-10Z" /><path d="M4 21 15 9M8 17l-1-5M11 14l5-1" /></> : name === 'menu' ? <><path d="M4 6h16M4 12h16M4 18h16" /></> : name === 'play' ? <path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none" /> : name === 'pause' ? <><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></> : <path d="m6 6 12 12M18 6 6 18" />}
  </svg>
}
