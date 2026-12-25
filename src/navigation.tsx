import { createContext, useContext } from 'react'
import type { PanelSelection } from './content/experiences'
// Stable public slugs, independent of Three.js and the lazy content bundle.
const projectIds=new Set(['impact-studio','cddc','korbit','er-overwatch','combocraft','lantern','sallys-pos','afterlife-metro','dementia','unwrap','out-here','family-computer'])
// Only events have their own pages; old organization (and #community/<event>) links land on the community board.
const eventIds=new Set(['beaverhacks2026','innovationJam2026','engineersWeek'])
const aboutItems=['story','experience','leadership','skills','contact','design-for-america']
const communityIds=new Set(['esc','startup','beaverhacks','ai-club',...eventIds])
// Links in the content data keep their old-site URLs for provenance; the old site is offline, so render them as in-site routes.
const legacyPages:[RegExp,string][]=[[/eweek\.html/,'#events/engineersWeek'],[/innovation-jam-2026\.html/,'#events/innovationJam2026'],[/beaverhacks-2026\.html/,'#events/beaverhacks2026'],[/projects\.html#design-graphics/,'#design'],[/projects\.html#project-([\w-]+)/,'#projects/$1']]
export function legacyRoute(href:string):string|null{if(!/^https?:\/\/allyytc\.github\.io\//.test(href))return null;for(const [pattern,route] of legacyPages){const match=href.match(pattern);if(match)return route.replace('$1',match[1]??'')}return null}
export function parseRoute(hash:string):{selection:PanelSelection|null;invalid:boolean}{
 let parts:string[];try{parts=decodeURIComponent(hash.replace(/^#\/?/,'')).split('/').filter(Boolean)}catch{return {selection:null,invalid:true}}
 const [section,item]=parts;if(!section)return {selection:null,invalid:false}
 if(section==='projects')return {selection:{type:'projects',...(item&&projectIds.has(item)?{item}:{})},invalid:parts.length>2||Boolean(item&&!projectIds.has(item))}
 if(section==='events')return {selection:{type:'community',...(item&&eventIds.has(item)?{item}:{})},invalid:!item||!eventIds.has(item)||parts.length>2}
 if(section==='community'&&item==='dfa')return {selection:{type:'about',item:'design-for-america'},invalid:parts.length>2} // it is experience now, not a club
 if(section==='community')return {selection:{type:'community'},invalid:parts.length>2||Boolean(item&&!communityIds.has(item))}
 // Experience, Skills, Contact, Resume and Profiles are merged into About: their old links open its matching band.
 if(['experience','skills','contact'].includes(section))return {selection:{type:'about',item:section},invalid:parts.length>1}
 if(section==='resume')return {selection:{type:'resume'},invalid:parts.length>1}
 if(section==='profiles')return {selection:{type:'about',item:'contact'},invalid:Boolean(parts[1]&&!['github','linkedin'].includes(parts[1]))||parts.length>2}
 if(section==='design')return {selection:{type:'design',...(item==='unwrap'?{item}:{})},invalid:parts.length>2||Boolean(item&&item!=='unwrap')}
 if(section==='about')return {selection:{type:'about',...(item&&aboutItems.includes(item)?{item}:{})},invalid:parts.length>2||Boolean(item&&!aboutItems.includes(item))}
 if(section==='stickers')return {selection:{type:'stickers'},invalid:parts.length>1}
 return {selection:null,invalid:true}
}
export function formatRoute(selection:PanelSelection|null):string{
 if(!selection)return ''
 if(selection.type==='archive')return '#experience'
 if(selection.type==='skills')return '#skills'
 if(selection.type==='resume')return '#resume'
 if(selection.type==='contact'||selection.type==='external')return '#contact'
 if(selection.type==='about'&&selection.item&&['experience','skills','contact'].includes(selection.item))return `#${selection.item}`
 if(selection.type==='community')return selection.item&&eventIds.has(selection.item)?`#events/${selection.item}`:'#community'
 return `#${selection.type}${selection.item?'/'+encodeURIComponent(selection.item):''}`
}
export function updateRouteTitle(selection:PanelSelection|null){document.title=selection?`${selection.type==='archive'?(selection.item==='skills'?'Skills':'Experience'):selection.type.charAt(0).toUpperCase()+selection.type.slice(1)} | Ally Chen`:'Ally Chen | Creative Studio'}
export function writeRoute(selection:PanelSelection|null){const hash=formatRoute(selection);if(location.hash!==hash)history.pushState(null,'',location.pathname+location.search+hash);updateRouteTitle(selection)}
export const ContentRouteContext=createContext<(selection:PanelSelection)=>void>(()=>{})
export const useContentRoute=()=>useContext(ContentRouteContext)
