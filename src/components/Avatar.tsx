import { useState } from 'react'

// Ally's own drawing (scripts/avatar/crop.mjs trims it). If a picture fails to load, the real photo stands in.
const base = import.meta.env.BASE_URL
const pictures = { full: { src: 'painted/ally/avatar.webp', width: 554, height: 1534 }, bust: { src: 'painted/ally/avatar-bust.webp', width: 470, height: 556 }, face: { src: 'painted/ally/avatar-face.webp', width: 312, height: 312 } } as const
export function Avatar({ kind, className, alt }: { kind: keyof typeof pictures; className?: string; alt: string }) {
  const [missing, setMissing] = useState(false), picture = pictures[kind]
  return missing
    ? <img className={`${className ?? ''} avatar-photo`} src={`${base}media/headshot.jpg`} alt={alt && 'Photo of Ally Chen'} />
    : <img className={className} src={base + picture.src} width={picture.width} height={picture.height} alt={alt} onError={() => setMissing(true)} />
}
