import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {works, papers, scholar, models, downloads, bibtex, titleKey} from './library.mjs';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const unique = values => assert.equal(new Set(values).size,values.length,'Duplicate identifier');
unique(works.map(p=>p.id));
unique(works.map(p=>bibtex(p).split('\n')[0]));
for (const p of works) {
  assert(p.authors.includes('Shang Liu') && p.year >= 2023 && p.title,p.id);
  assert(['benchmark','preprint','accepted','published'].includes(p.status));
  assert(p.links.pdf || p.links.paper || p.links.arxiv || p.links.program || p.links.project,p.id);
  for (const href of Object.values(p.links)) assert.equal(new URL(href).protocol,'https:');
  if (p.equal) assert(p.equal.every(n=>p.authors[n]) && p.equal.length>1);
  if (p.role==='co-first') assert(p.equal.includes(p.authors.indexOf('Shang Liu')));
  if (p.role==='first') assert.equal(p.authors[0],'Shang Liu');
  assert(bibtex(p).includes(String(p.year)) && !bibtex(p).includes('undefined'));
}
assert(scholar.citations.all>0 && scholar.h_index.all>0 && scholar.papers.length>0);
assert(downloads>0 && Object.keys(models.models).length>0);
for (const file of ['index.html','zh.html']) {
  const html = readFileSync(file,'utf8');
  const captures = re=>[...html.matchAll(re)].map(m=>m[1]);
  const ids = captures(/\sid="([^"]+)"/g);
  unique(ids);
  for(const id of captures(/(?:href="#|aria-labelledby="|data-modal="|aria-controls=")([^"]+)"/g)) {
    assert(ids.includes(id),`Missing #${id} in ${file}`);
  }
  for(const path of captures(/(?:src|href)="([^"#]+)"/g)){
    if (!path.startsWith('https://') && !path.startsWith('mailto:')) {
      assert(existsSync(path),`Missing ${path}`);
    }
  }
  for(const p of works) assert(ids.includes(p.id),p.title);
  const firstIds = papers.filter(p=>p.authors[0]==='Shang Liu' ||
    (p.equal?.includes(0) && p.equal.includes(p.authors.indexOf('Shang Liu')))).map(p=>p.id);
  assert.deepEqual(captures(/class="paper" id="([^"]+)"[^>]*data-first="true"/g),firstIds);
  const selectedIds = captures(/class="paper" id="([^"]+)"[^>]*data-selected="true"/g);
  assert(selectedIds.length && selectedIds.every(id=>firstIds.includes(id)),file);
  assert(!html.match(/<section[^>]*id="about"[^>]*>[\s\S]*?<\/section>/)[0].includes('LAD Fellow'));
  assert(html.match(/<section[^>]*id="talks"[^>]*>[\s\S]*?<\/section>/)[0].includes('IEEE LAD Fellowship'));
  assert.equal(captures(/data-cite="([^"]+)"/g).length,works.length);
  assert(html.includes(scholar.citations.all.toLocaleString('en-US')));
  assert(html.includes(downloads.toLocaleString('en-US')));
  assert(!html.includes('undefined') && !html.includes('/data/home/'));
}
console.log(`Both pages checked. ${papers.length} papers and preprints, ${works.length-papers.length} benchmark, ${downloads} model downloads.`);

// A new Scholar result is a reminder to review authorship and publication status.
// It never becomes a publication without review.
const titles = new Set(works.flatMap(p=>[p.title,p.alternateTitle].filter(Boolean)).map(titleKey));
for(const item of scholar.papers) {
  if(!titles.has(titleKey(item.title))) {
    const title=item.title.replace(/[\r\n]/g,' ');
    console.warn('::warning::Review a new or renamed Google Scholar entry — '+title);
  }
}
