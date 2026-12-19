import { designWork } from './design-work'
import type { MediaAsset } from './schema'

type StickerImage = Extract<MediaAsset, { kind: 'image' }>

// Page names group the existing artwork; images, captions and source links stay authoritative.
const collections = [
  { id: 'beaverhacks', label: 'BeaverHacks 2026', title: 'BeaverHacks 2026', association: 'BeaverHacks', eventId: 'beaverhacks2026', theme: 'cocoa' },
  { id: 'startup-hub', label: 'Innovation Jam 2026', title: 'Innovation Jam 2026', association: 'Innovation Jam', eventId: 'innovationJam2026', theme: 'sand' },
  { id: 'engineers-week', label: 'Engineers’ Week 2026', title: 'Engineers’ Week 2026', association: 'Engineers’ Week', eventId: 'engineersWeek', theme: 'paper' },
  { id: 'startup-hub-collection', label: 'Startup Hub', title: 'Startup Hub', association: 'Startup Hub', theme: 'peach' },
  { id: 'american-nuclear-society', label: 'American Nuclear Society', title: 'American Nuclear Society', association: 'American Nuclear Society', theme: 'sky' },
] as const

export const stickerPages = collections.map(collection => {
  const designs = designWork.filter(work => work.category === 'Stickers' && work.association === collection.association)
  return {
    ...collection,
    subtitle: undefined,
    images: designs.flatMap(work => work.media.filter((asset): asset is StickerImage => asset.kind === 'image')),
    links: [...new Map(designs.flatMap(work => work.links ?? []).map(link => [link.href, link])).values()],
  }
})
