'use strict';
const one = sel => document.querySelector(sel);
const all = sel => Array.from(document.querySelectorAll(sel));
const root = document.documentElement;
const zh = root.lang.startsWith('zh');
const t = (en,cn) => zh ? cn : en;
const menu = one('#menu');
const nav = one('#nav');
const theme = one('#theme');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e=>{if (!menu.contains(e.target)) setMenu(false)});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e=>{
  if (!one('header').contains(e.target)) setMenu(false);
});
theme.setAttribute('aria-pressed', String(root.dataset.theme==='dark'));
theme.onclick = () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed',String(dark));
  try { localStorage.setItem('sl-theme',root.dataset.theme) } catch {}
};

const dialogs = all('dialog');
for(const dlg of dialogs){
  dlg.querySelector('.close').onclick = () => dlg.close();
  dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close() });
}
all('[data-modal]').forEach(trigger=>trigger.onclick = event=>{
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  const dlg = document.getElementById(trigger.dataset.modal);
  dlg.showModal();
  dlg.scrollTop=0;
});

const records=all('.paper');
const firstCount=records.filter(el=>el.dataset.first==='true').length;
const filters=all('[data-filter]');
const search=one('#search');
const expand=one('#expand');
let mode='selected';
const normalized = s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
const index=records.map(el=>normalized(el.dataset.key+el.querySelector('h3').textContent+
  el.querySelector('.paper-body p').textContent+el.querySelector('.venue').textContent));
function filter(next=mode) {
  mode=next;
  const words = search.value.trim().toLowerCase().split(/\s+/).map(normalized).filter(Boolean);
  let count=0;
  records.forEach((el,i)=>{
    const data=el.dataset;
    const visible = mode==='all' || (mode==='selected' && data.selected==='true') ||
      (mode==='first' && data.first==='true') || mode===data.tag;
    el.hidden=!visible || !words.every(word=>index[i].includes(word));
    if(!el.hidden) count++;
  });
  filters.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.filter)));
  one('#empty').hidden=count>0;
  expand.hidden=mode==='all' || words.length>0;
  const nextMode=mode==='selected' && count<firstCount ? 'first' : 'all';
  expand.dataset.next=nextMode;
  all('[data-more]').forEach(label=>label.hidden=label.dataset.more!==nextMode);
  one('#result-count').textContent=mode==='selected' || mode==='first'
    ? t(`First / co-first author · ${count} of ${firstCount}`, `一作与共一 · ${count} / ${firstCount} 篇`)
    : t(`${count} of ${records.length}`, `显示 ${count} / ${records.length}`);
}
filters.forEach(b=>b.onclick=()=>filter(b.dataset.filter));
search.oninput = () => filter(mode==='selected' && search.value.trim() ? 'all' : mode);
function showAll() {
  search.value='';
  filter('all');
}
one('#reset').onclick=()=>{showAll();search.focus()};
expand.onclick=()=>{
  filter(expand.dataset.next);
  one('#pubs').scrollIntoView();
  one('[data-filter][aria-pressed="true"]').focus({preventScroll:true});
};
one('[data-all]').onclick = showAll;
one('.stat[href="#pubs"]').onclick=showAll;
all('[data-record]').forEach(a=>a.onclick=()=>{
  a.closest('dialog').close();
  showAll();
});
function revealTarget() {
  const target=document.getElementById(location.hash.slice(1));
  if(target?.classList.contains('paper')) {
    if(target.hidden) showAll();
    target.scrollIntoView();
  }
  const lang=one('#lang');
  lang.hash=location.hash;
}
filter();
addEventListener('hashchange',revealTarget);
revealTarget();

const bib=one('#bibtex');
const notice=one('#notice');
all('.cite').forEach(b=>b.onclick=()=>{
  bib.textContent=b.closest('article').querySelector('template').content.textContent;
  notice.textContent='';
  one('#citation').showModal();
});
one('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(bib.textContent);
    notice.textContent=t('Copied','已复制');
  } catch {
    const range=document.createRange();
    range.selectNodeContents(bib);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    notice.textContent=t('Selected. Use Ctrl/Cmd+C to copy.','已选中，请按 Ctrl/Cmd+C 复制。');
  }
};

const links=all('nav a');
const sections=links.map(link=>one(link.hash));
let previous=-1;
function markSection() {
  const last=window.scrollY+innerHeight >= root.scrollHeight-4;
  let active=last ? sections.length-1 : sections.findLastIndex(el=>el.getBoundingClientRect().top<=130);
  active=Math.max(active,0);
  if(active===previous)return;
  links[previous]?.removeAttribute('aria-current');
  links[active].setAttribute('aria-current','location');
  previous=active;
}
root.classList.add('enhanced');
markSection();
addEventListener('scroll',markSection,{passive:true});
addEventListener('resize',markSection);
if ('IntersectionObserver' in window) {
  const view = new IntersectionObserver(([entry])=>{
    one('.visual').classList.toggle('paused',!entry.isIntersecting);
  });
  view.observe(one('.visual'));
}
