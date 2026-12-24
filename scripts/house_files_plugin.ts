import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'

const folders = ['rooms', 'painted', 'painted/plates', 'painted/map', 'painted/book', 'decoders/draco', 'media/world'], single = ['models/bunny.glb', 'painted/ally/avatar-face.webp', 'media/heads/about.webp']
/** Keeps src/world/house-files.json, the size of every file the house is made of, true to what is in public, so that the loading screen can count honestly. */
export function houseFiles(): Plugin {
  let root = ''
  return {
    name: 'house-files',
    configResolved(config) { root = config.root },
    async buildStart() {
      const files: Record<string, number> = {}, note = resolve(root, 'src/world/house-files.json')
      const add = async (path: string) => { const s = await stat(join(root, 'public', path)); if (s.isFile() && !path.split('/').pop()!.startsWith('.')) files[path] = s.size }
      for (const folder of folders) for (const name of (await readdir(join(root, 'public', folder))).sort()) await add(`${folder}/${name}`)
      for (const path of single) await add(path)
      const text = `${JSON.stringify(files, null, 1)}\n`
      if (await readFile(note, 'utf8').catch(() => '') !== text) await writeFile(note, text)
    },
  }
}
