import { readFileSync } from 'node:fs';
import { publications1 } from '../assets/data/content/publications-1.js';
import { publications2 } from '../assets/data/content/publications-2.js';
import { icon } from './icons.mjs';

const data = file => JSON.parse(readFileSync(new URL(`../assets/data/${file}.json`, import.meta.url), 'utf8'));
export const scholar = data('scholar');
export const models = data('models');
export const downloads = Object.values(models.models).reduce((a,b) => a+b,0);
export const works = [...publications1, ...publications2].sort((a,b) => b.year - a.year);
export const papers = works.filter(p=>p.status !== 'benchmark');
const firstPapers = new Set(papers.filter(p=>p.role==='first' || p.role==='co-first').map(p=>p.id));
const selection = new Set(['aspdac27-rap','arxiv26-fabo','dac26-rtlbenchmt','emnlp25-syncllm','tcad25-rtlcoder','aspdac24-rtllm']);
export const number = v => v.toLocaleString('en-US');
export const esc = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const ext = (url, label, cls='') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
export const titleKey = str => str.toLowerCase().replace(/[^a-z0-9]/g,'');
const journal = p => /TCAD|TODAES/.test(p.venueShort);
const publishedURL = p => p.links.project && p.status==='benchmark' ? p.links.project :
    p.links.paper || p.links.arxiv || p.links.pdf || p.links.program;
const documentURL = p => p.status === 'published'
  ? (p.links.pdf?.includes('zhiyaoxie') ? p.links.pdf : publishedURL(p))
  : publishedURL(p);

export function bibtex(p) {
  const preprint = p.status==='preprint', benchmark = p.status==='benchmark';
  const type = (preprint || benchmark) ? 'misc' : journal(p) ? 'article' : 'inproceedings';
  const key = p.authors[0].split(' ').at(-1).toLowerCase()+p.year+p.workId.replace(/[^a-z0-9]/g,'');
  const fields = {title: `{${p.title}}`, author: p.authors.join(' and ')};
  if (preprint) {
    fields.eprint = p.links.arxiv.split('/').at(-1);
    fields.archivePrefix = 'arXiv';
  } else if (!benchmark) {
    const [name] = p.venue.split(/, (?:Early Access|Vol\.|pp\.|20\d\d)/);
    fields[journal(p) ? 'journal' : 'booktitle'] = name;
    if (p.status==='accepted') fields.note = 'Accepted';
    const doi = p.links.paper?.match(/(10\.\d+\/.+)$/);
    if (doi) fields.doi = doi[1];
    const pages = p.venue.match(/pp\. (\d+)–(\d+)/);
    if (pages) fields.pages = pages[1]+'--'+pages[2];
    const vol = p.venue.match(/Vol\. (\d+), No\. (\d+)/);
    if (vol) [fields.volume, fields.number] = vol.slice(1);
  }
  fields.year=p.year;
  if (!p.links.program) fields.url=publishedURL(p);
  return `@${type}{${key},\n${Object.entries(fields).map(([k,v])=>`  ${k} = {${v}}`).join(',\n')}\n}`;
}

export function resources(p,t) {
  const items=[];
  if (p.status === 'benchmark') {
    items.push([p.links.project,t('Project','项目主页')],[p.links.leaderboard,t('Leaderboard','排行榜')]);
  } else if (p.links.program) {
    items.push([p.links.program,t('Lab listing','课题组目录')]);
  } else {
    if (p.links.pdf) items.push([p.links.pdf,'PDF']);
    if (p.links.arxiv) items.push([p.links.arxiv,'arXiv']);
    if (p.links.paper && p.links.paper !== p.links.arxiv && !p.links.pdf) items.push([p.links.paper,t('Paper','论文')]);
    if (p.id==='tcad25-rtlcoder') items.push(['https://huggingface.co/ishorn5',t('Models','模型')]);
  }
  if(p.links.code) items.push([p.links.code,t('Code','代码')]);
  return items.map(([url,label])=>ext(url,label+icon('arrow',12))).join('');
}

function record(p,t) {
  const authors=p.authors.map((a,i)=>{
    const name=esc(a)+(p.equal?.includes(i)?'<sup>*</sup>':'');
    return a==='Shang Liu' ? `<strong>${name}</strong>` : name;
  }).join(', ');
  const venue=p.venueShort.split("'")[0];
  const status = {
    benchmark:t('Benchmark','基准项目'), preprint:t('Preprint','预印本'), accepted:t('Accepted','已录用'),
    published: p.venue.includes('Early Access') ? t('Early access','在线发表') : ''
  }[p.status];
  // Only match unambiguous titles. Do not combine preprint and proceedings citations.
  const stat = works.filter(x=>titleKey(x.title)===titleKey(p.title)).length===1 &&
    scholar.papers.find(x=>titleKey(x.title)===titleKey(p.title));
  const badge = p.id==='lad24-rtlcoder' ? `<span class="nomination">${icon('cup',14)} ${t(p.award.en,p.award.zh)}</span>` : '';
  const citation = stat?.citations ? ext(stat.url, t(`Cited by ${stat.citations}`,`被引 ${stat.citations} 次`),'cited') : '';
  return `<article class="paper" id="${p.id}" data-year="${p.year}" data-tag="${p.status}"
      data-first="${firstPapers.has(p.id)}" data-selected="${firstPapers.has(p.id) && selection.has(p.id)}" data-key="${esc(p.venue+' '+p.workId)}">
    <div class="venue"><b>${p.status==='benchmark'?t('Project','项目'):esc(venue)} ${p.year}</b>${status?`<small>${status}</small>`:''}</div>
    <div class="paper-body">
      <h3>${ext(documentURL(p),esc(p.title))}</h3>
      <p>${authors}</p>
      <div class="resources">${resources(p,t)}
        <button type="button" class="cite" data-cite="${p.id}">BibTeX</button>
        ${citation}${badge}
      </div>
      <template class="bib">${esc(bibtex(p))}</template>
    </div>
  </article>`;
}

export function library(t) {
  const filters=[
    ['selected', t('Selected','精选')],
    ['first',t('First / co-first','一作与共一')],
    ['all',t('All works','全部成果')+` (${works.length})`],
    ['preprint',t('Preprints','预印本')]
  ];
  return `<section class="block" id="pubs" aria-labelledby="pub-title">
    <div class="heading"><h2 id="pub-title">${t('Publications','学术论文')}</h2>
      ${ext(scholar.source,'Google Scholar '+icon('arrow',16),'go')}</div>
    <div class="tools js-only">
      <div class="filters" role="group" aria-label="${t('Filter works','筛选成果')}">${filters.map(([key,name])=>`<button data-filter="${key}" aria-pressed="${key==='selected'}">${name}</button>`).join('')}</div>
      <label class="search">${icon('search',17)}<input id="search" type="search" autocomplete="off" aria-label="${t('Search title, author, venue or year','搜索题目、作者、会议或年份')}" placeholder="${t('Title, author, venue, year…','题目、作者、会议、年份…')}"></label>
    </div>
    <div class="pub-note"><p>${t('* Equal contribution','* 共同贡献')}</p>
      <span role="status" id="result-count"></span></div>
    <div id="records">${works.map(p=>record(p,t)).join('\n')}</div>
    <div id="empty" hidden>${t('No matching works.','没有符合条件的成果。')} <button class="go" id="reset">${t('Clear filters','重置筛选')}</button></div>
    <button id="expand" class="more js-only">
      <span data-more="first">${t(`View all ${firstPapers.size} first / co-first papers`,`查看全部 ${firstPapers.size} 篇一作与共一论文`)}</span>
      <span data-more="all" hidden>${t(`View all ${works.length} works`,`查看全部 ${works.length} 项成果`)}</span>
      ${icon('down',16)}</button>
  </section>`;
}
