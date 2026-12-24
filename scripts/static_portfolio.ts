import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'
import { caseStudies, projectCategories } from '../src/content/catalog'
import { profile } from '../src/content/profile'
import { organizations, events, designForAmerica } from '../src/content/community'
import { designWork } from '../src/content/design-work'
import { aboutPage } from '../src/content/about-page'
import { resume } from '../src/content/resume'
import { awards, recognition } from '../src/content/awards'
import type { CaseStudySection, ContentBlock, MediaAsset, RichText } from '../src/content/schema'
const escape=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
const href=(value:string)=>escape(value.includes('allychen-resume2028-pm.pdf')?resume.url!:value)
const rich=(value:RichText)=>value.map(p=>typeof p==='string'?escape(p):'href'in p?`<a href="${href(p.href)}">${escape(p.text)}</a>`:`<${p.emphasis}>${escape(p.text)}</${p.emphasis}>`).join('')
function media(asset:MediaAsset){return asset.kind==='image'?`<figure><a href="${escape(encodeURI(asset.src))}"><img loading="lazy" src="${escape(encodeURI(asset.src))}" alt="${escape(asset.alt)}"></a>${asset.caption?`<figcaption>${escape(asset.caption)}</figcaption>`:''}</figure>`:`<p><a href="${href(asset.kind==='embed'?asset.watchURL:asset.src)}">${escape(asset.title)}</a></p>${asset.caption&&asset.caption!==asset.title?`<p>${escape(asset.caption)}</p>`:''}`}
function block(b:ContentBlock,assets:readonly MediaAsset[]):string{switch(b.kind){case'paragraph':return `<p>${rich(b.content)}</p>`;case'list':return `<${b.ordered?'ol':'ul'}>${b.items.map(i=>`<li>${rich(i)}</li>`).join('')}</${b.ordered?'ol':'ul'}>`;case'tags':return `<p>${b.items.map(escape).join(' · ')}</p>`;case'links':return b.items.map(l=>`<p><a href="${href(l.href)}">${escape(l.label)}</a></p>`).join('');case'media':return assets.filter(a=>a.id===b.mediaId).map(media).join('');case'gallery':return b.mediaIds.flatMap(id=>assets.filter(a=>a.id===id)).map(media).join('');case'details':return `<details><summary>${escape(b.summary)}</summary>${b.blocks.map(v=>block(v,assets)).join('')}</details>`}}
const sections=(items:readonly CaseStudySection[],assets:readonly MediaAsset[])=>items.map(s=>`<section>${s.title?`<h3>${escape(s.title)}</h3>`:''}${s.blocks.map(b=>block(b,assets)).join('')}</section>`).join('')
function renderStaticPortfolio(){
 for(const a of awards)if(!caseStudies[a.projectId]?.awards?.some(line=>line.includes(a.source))||caseStudies[a.projectId].title!==a.project)throw new Error(`Award does not match its case study: ${a.source}`)
 for(const r of recognition)if(!caseStudies[r.projectId]?.recognition?.includes(r.event)||caseStudies[r.projectId].title!==r.project)throw new Error(`Recognition does not match its case study: ${r.event}`)
 const own=profile.about.flatMap(section=>section.blocks).flatMap(b=>b.kind==='paragraph'?b.content:[]).map(part=>typeof part==='string'?part:part.text).join(' ').toLowerCase()
 for(const line of [aboutPage.hello,...aboutPage.text,...aboutPage.facts.map(fact=>fact.value)])if(!own.includes(line.toLowerCase()))throw new Error(`The About page says something the owner's text does not: ${line}`)
 const awardHTML=`<article id="awards"><h2>Awards and recognition</h2><ul>${awards.map(a=>`<li><a href="#project-${a.projectId}">${escape(a.title)}, ${escape(a.event)} (${escape(a.project)})</a></li>`).join('')}${recognition.map(r=>`<li><a href="#project-${r.projectId}">Recognition: ${escape(r.event)} (${escape(r.project)})</a></li>`).join('')}</ul></article>`
 const projectHTML=Object.values(caseStudies).map(p=>`<article id="project-${p.id}"><h2>${escape(p.title)}</h2><p>${escape(projectCategories.find(category=>category.id===p.category)?.label??p.category)}</p><p>${escape(p.overview)}</p>${p.status?`<p>${escape(p.status)}</p>`:''}${p.awards?.map(a=>`<p>${escape(a)}</p>`).join('')??''}${p.recognition?.map(item=>`<p>Recognition: ${escape(item)}</p>`).join('')??''}${p.verification.notes?.map(n=>`<p>${escape(n)}</p>`).join('')??''}<p>${p.technologies.map(escape).join(' · ')}</p>${sections(p.sections,p.media)}${p.links.map(l=>`<a href="${href(l.href)}">${escape(l.label)}</a>`).join(' ')}</article>`).join('')
 const story=(e:(typeof organizations)[number]|(typeof events)[number])=>`<article id="${e.id}"><h2>${escape(e.title)}</h2>${e.role?`<p>${escape(e.role)}</p>`:''}${e.dates?`<p>${escape(e.dates)}</p>`:''}${'overview'in e?`<p>${escape(String(e.overview))}</p>`:''}${sections(e.sections,e.media)}${e.media.filter(m=>m.kind==='image').map(media).join('')}${e.links.map(l=>`<a href="${href(l.href)}">${escape(l.label)}</a>`).join(' ')}</article>`
 const community=[...organizations,...events].map(story).join('')
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Ally Chen | Text portfolio</title><meta name="description" content="Ally Chen's source-backed projects, experience, education and community stories."><style>body{color:#22353b;background:#fffdf6;max-width:850px;padding:56px 24px 80px;margin:auto}a{color:#0b5f9e;text-underline-offset:4px}a:focus-visible,summary:focus-visible{outline:3px solid #0a74bd;outline-offset:3px}h1,h2{color:#2f6048}img{max-width:100%;max-height:600px;object-fit:contain;border-radius:8px}article{border-top:1px solid #2f604852;margin:35px 0;padding-top:20px}nav{display:flex;gap:10px;flex-wrap:wrap}nav a{padding:8px 16px;border:1px solid #2f604852;border-radius:8px;background:#fffdf6;color:#22353b;text-decoration:none}figure{margin:24px 0}figcaption{font-size:16px}details{padding:15px}</style><link rel="stylesheet" href="typography.css"></head><body class="text-portfolio"><header><h1>Ally Chen</h1><p>Developer · Designer · Product</p><p>${escape(profile.preferredRole)}</p><nav aria-label="Text portfolio"><a href="./">Interactive studio</a><a href="#about">About</a><a href="#experience">Experience</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#community">Leadership</a><a href="#design">Design & stickers</a><a href="#contact">Contact</a></nav></header><main><article id="about"><h2>About & Education</h2>${sections(profile.about,profile.media)}${profile.education.map(e=>`<p>${escape(e.degree)} · Minor in ${escape(e.minor??'')} · ${escape(e.institution)} · ${escape(e.graduation??'')}</p>`).join('')}</article><article id="experience"><h2>Experience</h2>${profile.experience.map(e=>`<h3>${escape(e.title)}</h3><p>${escape(e.organization)} · ${escape(e.dates)}</p>${sections(e.sections,[])}${e.links?.map(link=>`<p><a href="${href(link.href)}">${escape(link.label)}</a></p>`).join('')??''}`).join('')}</article>${story(designForAmerica)}<article id="skills"><h2>Skills</h2>${profile.skills.map(s=>`<h3>${escape(s.title)}</h3><p>${s.items.map(escape).join(' · ')}</p>`).join('')}</article>${awardHTML}<section id="projects" aria-label="Projects">${projectHTML}</section><section id="design" aria-label="Design and stickers">${designWork.map(work=>`<article><h2>${escape(work.title)}</h2><p>${escape(work.association)} · ${escape(work.category)}</p>${work.media.map(media).join('')}${work.links?.map(link=>`<p><a href="${href(link.href)}">${escape(link.label)}</a></p>`).join('')??''}</article>`).join('')}</section><section id="community" aria-label="Leadership">${community}</section><article id="contact"><h2>Contact</h2>${profile.links.map(l=>`<p><a href="${href(l.href)}">${escape(l.label)}</a></p>`).join('')}</article></main><footer><a href="./">Back to the studio</a></footer></body></html>`
 return html
}
export function staticPortfolio(): Plugin {
 let root = ''
 const typography = async () => (await readFile(resolve(root, 'src/typography.css'), 'utf8')).replaceAll("url('/fonts/", "url('./fonts/")
 return {
  name: 'source-backed-text-portfolio',
  configResolved(config) { root = config.root },
  configureServer(server) {
   server.middlewares.use(async (req, res, next) => {
    const path = (req as typeof req & { url?: string }).url?.split('?')[0]
    if (path?.endsWith('/content.html')) {
     res.setHeader('Content-Type', 'text/html; charset=utf-8')
     res.end(renderStaticPortfolio())
    } else if (path === '/typography.css') {
     res.setHeader('Content-Type', 'text/css; charset=utf-8')
     res.end(await typography())
    } else next()
   })
  },
  async generateBundle() {
   this.emitFile({ type: 'asset', fileName: 'typography.css', source: await typography() })
   this.emitFile({ type: 'asset', fileName: 'content.html', source: renderStaticPortfolio() })
  },
 }
}
