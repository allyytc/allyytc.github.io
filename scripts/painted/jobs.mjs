/* global paintCloud, paintWisps */
export const jobs = {
  'cloud-tower': { code: pal => paintCloud(pal, { w: 1280, h: 1280, seed: 7, forms: [[.5, .2, .13], [.4, .27, .12], [.6, .3, .13], [.36, .42, .14], [.52, .44, .17], [.66, .46, .13], [.26, .58, .13], [.42, .62, .18], [.6, .62, .17], [.76, .64, .12], [.16, .74, .1], [.3, .78, .14], [.5, .8, .16], [.7, .79, .14], [.86, .78, .09]] }) },
  'cloud-bank': { code: pal => paintCloud(pal, { w: 1600, h: 800, seed: 19, forms: [[.1, .74, .15], [.2, .6, .19], [.32, .52, .23], [.42, .66, .2], [.54, .58, .2], [.64, .7, .18], [.75, .62, .17], [.86, .74, .14], [.3, .78, .2], [.52, .82, .17], [.73, .83, .15], [.93, .82, .08]] }) },
  'cloud-puff': { code: pal => paintCloud(pal, { w: 800, h: 480, seed: 41, detail: .8, forms: [[.2, .7, .16], [.36, .54, .24], [.52, .6, .23], [.68, .64, .19], [.82, .76, .11]] }) },
  'cloud-wisps': { code: pal => paintWisps(pal, 1024, 384, 77) },
}
Object.assign(jobs, {
  'leaf-clumps': { code: () => window.paintLeafClumps(), quality: .82 },
  bark: { code: () => window.paintBark(), quality: .8 },
  grass: { code: () => window.paintGrass(), quality: .82 },
  flowers: { code: pal => window.paintFlowers(pal), quality: .88 },
  meadow: { code: () => window.paintMeadow(), quality: .76 },
  earth: { code: () => window.paintEarth(), quality: .78 },
  stone: { code: () => window.paintStone(), quality: .78 },
  shingles: { code: () => window.paintShingles(), quality: .8 },
  planks: { code: () => window.paintPlanks(), quality: .8 },
  plaster: { code: () => window.paintPlaster(), quality: .8 },
  timber: { code: () => window.paintTimber(), quality: .8 },
})
