import type { RefObject } from 'react'
import type { events } from '../content/community'
import { CaseStudySections } from './case-study/CaseStudy'
import { ExternalLinks, ResponsiveImage, StickerCarousel } from './case-study/Media'
import type { ImageAsset } from './case-study/Media'

type PortfolioEvent = typeof events[number]
export default function EventStory({ event, heading, onBack }: { event: PortfolioEvent; heading: RefObject<HTMLHeadingElement | null>; onBack: () => void }) {
  return <div className="beaverhacks-reference">
    <header className="beaverhacks-hero" data-event-id={event.id}>
      <ResponsiveImage asset={event.media.find(asset => asset.id === event.heroMediaId) as ImageAsset} eager />
      <div className="beaverhacks-hero-copy">
        <button className="bh-back" onClick={onBack}>← Back to Leadership</button>
        <h3 ref={heading} tabIndex={-1}>{event.title}</h3>
      </div>
    </header>
    <div className="bh-section"><div className="bh-section-body"><CaseStudySections sections={event.sections.slice(0, 1)} media={event.media} /></div></div>
    <div className="bh-section bh-photos"><div className="bh-section-body"><CaseStudySections sections={event.sections.slice(1, 2)} media={event.media} carouselLabels={['Event Photos']} /></div></div>
    <div className="bh-section"><div className="bh-section-body"><CaseStudySections sections={event.sections.slice(2, 3)} media={event.media} /><div className="bh-role-columns"><CaseStudySections sections={event.sections.slice(3, 6)} media={event.media} /></div></div></div>
    {event.sections.slice(6).map(section => {
      const galleries = section.blocks.filter(block => block.kind === 'gallery')
      const photoSection = galleries.some(block => block.label.endsWith('Photos'))
      if (photoSection) return <div className="bh-section bh-photos" key={section.id}><div className="bh-section-body"><CaseStudySections sections={[section]} media={event.media} carouselLabels={galleries.map(block => block.label)} /></div></div>
      if (galleries.length > 1) return <div className="bh-section bh-design" key={section.id}><div className="bh-section-body"><h4 className="sr-only" id={`case-${section.id}`}>{section.title}</h4><div className="event-design-grid">{galleries.map(gallery => <section key={gallery.label} className="event-design-group" aria-label={gallery.label}><h5>{gallery.label}</h5><StickerCarousel items={gallery.mediaIds.flatMap(id => { const asset = event.media.find(item => item.id === id); return asset?.kind === 'image' ? [asset] : [] })} label={gallery.label} itemLabel={gallery.label === 'Stickers' ? 'sticker' : gallery.label === 'Name Tags' ? 'name tag' : 'award plaque'} /></section>)}</div></div></div>
      return <div className="bh-section bh-design" key={section.id}><div className="bh-section-body bh-sticker-layout"><div><h4 className="event-design-title" id={`case-${section.id}`}>{section.title}</h4><CaseStudySections sections={[{ ...section, title: undefined, blocks: section.blocks.filter(block => block.kind !== 'gallery') }]} media={event.media} /></div><div>{galleries.map(gallery => <StickerCarousel key={gallery.label} items={gallery.mediaIds.flatMap(id => { const asset = event.media.find(item => item.id === id); return asset?.kind === 'image' ? [asset] : [] })} label={gallery.label} />)}</div></div></div>
    })}
    {event.links.length > 0 && <div className="bh-section"><div className="bh-section-body"><ExternalLinks links={event.links} /></div></div>}
  </div>
}
