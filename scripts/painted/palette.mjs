// Writes src/theme/palette.css from src/theme/palette.json, so pages and 3D share one palette.
import { readFileSync, writeFileSync } from 'node:fs'
const at = path => new URL(`../../src/theme/${path}`, import.meta.url)
const colors = JSON.parse(readFileSync(at('palette.json'), 'utf8'))
const kebab = name => name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
writeFileSync(at('palette.css'), `/* Generated from palette.json by scripts/painted/palette.mjs. Edit the JSON, not this file. */\n:root {\n${Object.entries(colors).map(([k, v]) => `  --${kebab(k)}: ${v};`).join('\n')}\n}\n`)
