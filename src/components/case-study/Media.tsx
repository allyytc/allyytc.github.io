import { useEffect, useRef, useState } from 'react'
import type { MediaAsset } from '../../content/schema'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import StudioIcon from '../StudioIcon'
import { legacyRoute } from '../../navigation'
export type ImageAsset = Extract<MediaAsset, { kind: 'image' }>
const url = (src: string) => /^(https?:)?\/\//.test(src) ? src : `${import.meta.env.BASE_URL}${src}`

export function ResponsiveImage({ asset, eager = false }: { asset: ImageAsset; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <p className="media-unavailable" role="status">This image couldn’t load.</p> : <img src={url(asset.src)} alt={asset.alt} width={asset.width} height={asset.height} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
}
export function ExternalLinks({ links }: { links: readonly { id: string; href: string; label: string }[] }) {
  if (!links.length) return null
  return <nav className="case-links" aria-label="Project links">{links.map(link => { const route = legacyRoute(link.href); return route ? <a className="panel-link" key={link.id} href={route}>{link.label.replace(/ →$/, '')} →</a> : <a className="panel-link" key={link.id} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a> })}</nav>
}
export function TechnologyTags({ items }: { items: readonly string[] }) {
  return items.length ? <ul className="tags" aria-label="Technologies">{items.map(item => <li key={item}>{item}</li>)}</ul> : null
}
export function VideoDemo({ asset }: { asset: Exclude<MediaAsset, { kind: 'image' }> }) {
  const [loaded, setLoaded] = useState(false)
  if (asset.kind === 'video') return <figure className="case-video"><video controls preload="metadata" muted={asset.muted} poster={asset.poster ? url(asset.poster) : undefined} aria-label={asset.title}><source src={url(asset.src)} type={asset.mime} /><a href={url(asset.src)}>Open {asset.title}</a></video>{asset.caption && <figcaption>{asset.caption}</figcaption>}</figure>
  return <figure className="case-video">{loaded ? <iframe src={asset.src} title={asset.title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <button className="video-load" onClick={() => setLoaded(true)}><span aria-hidden="true">▷</span> Load demo video</button>}{asset.caption && <figcaption>{asset.caption}</figcaption>}<a className="text-link" href={asset.watchURL} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></figure>
}
export function ScreenshotGallery({ items, label }: { items: readonly ImageAsset[]; label: string }) {
  if (!items.length) return null
  return <div className="screenshot-gallery" aria-label={label}>{items.map(asset => <figure key={asset.id}><div className="screenshot-button"><ResponsiveImage asset={asset} /></div>{asset.caption && <figcaption>{asset.caption}</figcaption>}</figure>)}</div>
}
/** A compact, manual gallery; all source images and captions remain available. */
export type CarouselAsset = ImageAsset | Extract<MediaAsset, { kind: 'video' }>
export function ScreenshotCarousel({ items, label }: { items: readonly CarouselAsset[]; label: string }) {
  const [active, setActive] = useState(0)
  if (!items.length) return null
  const item = items[active]
  const step = (direction: number) => setActive(index => (index + direction + items.length) % items.length)
  return <div className="screenshot-carousel" role="region" aria-roledescription="carousel" aria-label={label} onKeyDown={event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); step(event.key === 'ArrowLeft' ? -1 : 1) }
  }}>
    <figure>{item.kind === 'video' ? <div className="screenshot-button screenshot-video"><video key={item.id} className={item.muted ? 'video-always-muted' : undefined} controls preload="metadata" muted={item.muted} onVolumeChange={item.muted ? event => { event.currentTarget.muted = true } : undefined} playsInline poster={item.poster ? url(item.poster) : undefined} aria-label={item.title}><source src={url(item.src)} type={item.mime} /><a href={url(item.src)}>Open {item.title}</a></video></div> : <div className="screenshot-button"><ResponsiveImage key={item.id} asset={item} /></div>}{item.caption && <figcaption>{item.caption}</figcaption>}</figure>
    {items.length > 1 && <div className="screenshot-carousel-controls"><button aria-label="Previous screenshot" onClick={() => step(-1)}>←</button><span aria-live="polite" aria-atomic="true">{active + 1} / {items.length}</span><button aria-label="Next screenshot" onClick={() => step(1)}>→</button></div>}
  </div>
}

export function DesignShowcase({ items, label }: { items: readonly ImageAsset[]; label: string }) {
  return <ScreenshotGallery items={items} label={label} />
}

/** Two identical strips form a seamless loop; native scrolling also supports touch. */
export function PhotoCarousel({ items, label }: { items: readonly ImageAsset[]; label: string }) {
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [dragging, setDragging] = useState(false)
  const reducedMotion = useReducedMotion()
  const viewport = useRef<HTMLDivElement>(null)
  const group = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const dragged = useRef(false)
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (reducedMotion || paused || hovered || focused || !visible || dragging) return
    let frame = 0, previous = 0, remainder = 0
    const advance = (now: number) => {
      const element = viewport.current, width = group.current?.getBoundingClientRect().width ?? 0
      if (element && width > 0 && previous && !document.hidden) {
        // Constant gentle drift; clamp elapsed time when returning from a background tab.
        remainder += Math.min(now - previous, 50) * .035
        const pixels = Math.floor(remainder)
        remainder -= pixels
        if (pixels) element.scrollLeft = (element.scrollLeft + pixels) % width
      }
      previous = now
      frame = requestAnimationFrame(advance)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [reducedMotion, paused, hovered, focused, visible, dragging])
  if (!items.length) return null
  const move = (direction: number) => {
    const element = viewport.current, width = group.current?.getBoundingClientRect().width ?? 0
    if (!element || !width) return
    const target = ((element.scrollLeft + direction * Math.round(element.clientWidth * .7)) % width + width) % width
    element.scrollLeft = target < 1 || width - target < 1 ? 0 : target
  }
  return <div className="photo-carousel" role="region" aria-roledescription="carousel" aria-label={`${label} photo carousel`}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }} onPointerLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
    onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); move(event.key === 'ArrowLeft' ? -1 : 1) } }}>
    <div className="photo-carousel-controls">
      <button aria-label={`Previous photos in ${label}`} onClick={() => move(-1)}>←</button>
      {!reducedMotion && <button className="photo-carousel-pause" aria-label={`${paused ? 'Play' : 'Pause'} ${label}`} aria-pressed={paused} onClick={() => setPaused(value => !value)}><StudioIcon name={paused ? 'play' : 'pause'} /></button>}
      <button aria-label={`Next photos in ${label}`} onClick={() => move(1)}>→</button>
    </div>
    <div ref={viewport} className="photo-carousel-viewport" tabIndex={0} aria-label={`${label}, use arrow keys or swipe to browse`}
      onPointerDown={event => { pointer.current = { x: event.clientX, y: event.clientY }; dragged.current = false; setDragging(true) }}
      onPointerMove={event => { if (pointer.current && Math.hypot(event.clientX - pointer.current.x, event.clientY - pointer.current.y) > 8) dragged.current = true }}
      onPointerUp={() => { pointer.current = null; setDragging(false) }} onPointerCancel={() => { pointer.current = null; dragged.current = true; setDragging(false) }}
      onScroll={() => { const element = viewport.current, width = group.current?.getBoundingClientRect().width ?? 0; if (element && width && element.scrollLeft >= width) element.scrollLeft -= width }}>
      <div className="photo-carousel-track">{[0, 1].map(copy => <div key={copy} ref={copy === 0 ? group : undefined} className="photo-carousel-group" aria-hidden={copy === 1 ? true : undefined}>
        {items.map(asset => <div key={asset.id} className="photo-carousel-item" style={{ width: asset.width && asset.height ? `min(${asset.width}px, calc(var(--strip-height) * ${asset.width / asset.height}))` : undefined }}><ResponsiveImage asset={asset} /></div>)}
      </div>)}</div>
    </div>
  </div>
}

export function StickerCarousel({ items, label, itemLabel = 'sticker' }: { items: readonly ImageAsset[]; label: string; itemLabel?: string }) {
  const [index, setIndex] = useState(0)
  if (!items.length) return null
  const item = items[index]
  const step = (delta: number) => setIndex(value => (value + delta + items.length) % items.length)
  return <div className="sticker-carousel" role="region" aria-roledescription="carousel" aria-label={label} onKeyDown={event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); step(event.key === 'ArrowLeft' ? -1 : 1) }
  }}>
    <figure>
      <div className="screenshot-button"><ResponsiveImage key={item.id} asset={item} /></div>
    </figure>
    {items.length > 1 && <div className="sticker-carousel-controls">
      <button aria-label={`Previous ${itemLabel}`} onClick={() => step(-1)}>←</button>
      <span aria-live="polite" aria-atomic="true">{index + 1} / {items.length}</span>
      <button aria-label={`Next ${itemLabel}`} onClick={() => step(1)}>→</button>
    </div>}
  </div>
}
/** Owner request: a gallery that opens in a pop-up from its section button instead of rendering inline. */
export function PopupGallery({ items, label, open, onClose }: { items: readonly ImageAsset[]; label: string; open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { const node = dialog.current; if (!node) return; if (open && !node.open) node.showModal(); if (!open && node.open) node.close() }, [open])
  return <dialog ref={dialog} className="popup-gallery" aria-label={label} onClose={onClose} onCancel={event => event.stopPropagation()} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="popup-gallery-head"><h4>{label}</h4><button className="panel-link" onClick={onClose} aria-label={`Close ${label}`}>Close ✕</button></div>
    <div className="popup-gallery-body">{items.map(asset => <figure key={asset.id}><ResponsiveImage asset={asset} />{asset.caption && <figcaption>{asset.caption}</figcaption>}</figure>)}</div>
  </dialog>
}
