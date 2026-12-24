import { Color } from 'three'
import colors from '../theme/palette.json' with { type: 'json' }

/** The one palette of the site, sampled from the owner's reference paintings. Pages read the same values from theme/palette.css. */
export type Tone = keyof typeof colors
export const tone = (name: Tone) => new Color(colors[name])
export const hex = (name: Tone) => colors[name] as string
