import { useEffect, useState } from 'react'

const KEY = 'bob-hint-seen', still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
/** Said once, to somebody new: how to tell what can be opened. It goes away when it is put away, or as soon as anything has been opened. */
export default function BobHint({ show, opened }: { show: boolean; opened: boolean }) {
  const [known, setKnown] = useState(() => { try { return Boolean(localStorage.getItem(KEY)) } catch { return false } })
  const learn = () => { try { localStorage.setItem(KEY, '1') } catch { /* private mode: said again next time */ } setKnown(true) }
  useEffect(() => { if (opened && show === false && !known) learn() }, [opened, show, known])
  if (known || !show) return null
  return <div className="bob-hint" role="note"><p>{still ? 'The house book lists all there is to open' : 'Things that bob can be opened'}</p><button type="button" onClick={learn}>Got it</button></div>
}
