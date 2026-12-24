import { useEffect, useState, useSyncExternalStore } from 'react'
import { onProgress, progress } from '../world/larder'
import './loading-screen.css'

/** A plain sheet with a line of text and a number, until the whole house is here. The links along the top work throughout. */
export default function LoadingScreen({ done }: { done: boolean }) {
  const percent = useSyncExternalStore(onProgress, () => Math.floor(progress() * 100)), [gone, setGone] = useState(done)
  useEffect(() => { if (!done) { setGone(false); return } const timer = setTimeout(() => setGone(true), 900); return () => clearTimeout(timer) }, [done])
  if (gone) return null
  return <div className="loading-screen" data-done={done}>
    <p>{percent < 90 ? 'Getting the house ready' : 'Lighting the fire'}</p>
    <p className="loading-percent" role="progressbar" aria-label="Loading the house" aria-valuemin={0} aria-valuemax={100} aria-valuenow={done ? 100 : percent}>{done ? 100 : percent}%</p>
  </div>
}
