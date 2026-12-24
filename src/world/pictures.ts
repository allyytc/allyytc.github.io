import { DataTexture, Loader, Texture, TextureLoader, Vector2 } from 'three'
import type { WebGLRenderer } from 'three'
import { opened } from '../rooms/place'

/**
 * Pictures are unpacked beside the page, not in the middle of a frame: the browser turns the file into pixels on its own thread and only the finished pixels are
 * handed to the graphics card. (An ordinary image tag is unpacked at the moment of handing over, which held everything still for a third of a second per room picture.)
 */
export class PictureLoader extends Loader<Texture> {
  upright: boolean
  /** `upright` pictures have their first row at the bottom, as flat shapes expect; room paintings are stored the other way round. */
  constructor(upright = false) { super(); this.upright = upright }
  load(url: string, onLoad?: (texture: Texture) => void, _onProgress?: (event: ProgressEvent) => void, onError?: (error: unknown) => void) {
    const texture = new Texture(); texture.flipY = false
    const plain = () => { new TextureLoader().load(url, t => { texture.image = t.image; texture.flipY = this.upright; texture.needsUpdate = true; onLoad?.(texture) }, undefined, onError) }
    if (typeof createImageBitmap === 'undefined') { plain(); return texture }
    fetch(this.manager.resolveURL(url)).then(r => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob() })
      .then(file => createImageBitmap(file, { imageOrientation: this.upright ? 'flipY' : 'from-image', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then(bitmap => { texture.image = bitmap; texture.needsUpdate = true; onLoad?.(texture) }).catch(plain)
    return texture
  }
}
export class UprightPictureLoader extends PictureLoader { constructor() { super(true) } }

/** An empty canvas on the graphics card the size of a picture, to be filled by `pour`. */
export function blank(picture: Texture) {
  const { width, height } = picture.image as { width: number; height: number }, canvas = new DataTexture(null, width, height)
  canvas.source.dataReady = false; canvas.flipY = false; canvas.needsUpdate = true; return canvas
}
/** How many rows go over in one frame: a few while somebody is walking about, many while the loading screen is up. */
const rows = () => opened.now ? 64 : 8192
/** Hands a large picture over in strips, one per frame, so that nothing on screen waits for it. Calls back when the last one is in; returns a way to stop. */
export function pour(gl: WebGLRenderer, picture: Texture, canvas: DataTexture, done: () => void) {
  const image = picture.image as ImageBitmap, corner = new Vector2(); let frame = 0, y = 0, stopped = false
  gl.initTexture(canvas); canvas.generateMipmaps = false
  const next = async () => {
    const ROWS = rows(), whole = !y && ROWS >= image.height
    const strip = new Texture(whole ? image : await createImageBitmap(image, 0, y, image.width, Math.min(ROWS, image.height - y), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
    if (stopped) return
    strip.flipY = false; strip.colorSpace = canvas.colorSpace
    frame = requestAnimationFrame(() => {
      const last = y + ROWS >= image.height; if (last) canvas.generateMipmaps = true
      gl.copyTextureToTexture(strip, canvas, null, corner.set(0, y)); if (!whole) (strip.image as ImageBitmap).close(); y += ROWS
      if (last) done(); else void next()
    })
  }
  void next()
  return () => { stopped = true; cancelAnimationFrame(frame) }
}
