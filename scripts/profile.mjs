import { scholar, works, downloads, models, papers, number, ext, resources } from './library.mjs';
import { icon } from './icons.mjs';
import { traces } from './art.mjs';

export const contact = {
  github:'https://github.com/DevinShang', email:'sliudx@connect.ust.hk',
  linkedin:'https://www.linkedin.com/in/shang-liu-771811224',
  advisor:'https://zhiyaoxie.com/', models:'https://huggingface.co/ishorn5',
  fellow:'https://www.iclad.ai/lad26-fellows',
  talk:'https://calendar.hkust.edu.hk/events/department-electronic-computer-engineering-ece-future-leaders-pg-seminar-series-33',
  nomination:'https://zhiyaoxie.github.io/files-record/record_RTLCoder.pdf'
};

const asOf = (ts,t) => new Date(ts).toLocaleDateString(t('en-GB','zh-CN'), {
  timeZone:'Asia/Hong_Kong', day:'numeric',month:'short',year:'numeric'
});

export function modal(id,title,body,t) {
  return `<dialog id="${id}" aria-labelledby="${id}-heading">
    <div class="dialog-body"><div class="heading"><h2 id="${id}-heading">${title}</h2>
    <button type="button" class="round close" aria-label="${t('Close','关闭')}">${icon('x',22)}</button></div>${body}</div>
  </dialog>`;
}

export function header(t) {
  const links = [
    ['about',t('About','关于我')],['research',t('Research','研究')],
    ['talks',t('Talks & Honors','报告与荣誉')],['pubs',t('Publications','论文')],
    ['experience',t('Experience','经历')]
  ];
  return `<a class="skip" href="#about">${t('Skip to content','跳至主要内容')}</a>
  <header><div class="wrap bar">
    <a href="#about" class="brand"><img src="favicon.svg" width="32" height="32" alt="">Shang Liu</a>
    <nav id="nav" aria-label="${t('Sections','目录')}">
      ${links.map(([id,label])=>`<a href="#${id}">${label}</a>`).join('')}
    </nav>
    <div class="controls">
      <a id="lang" href="${t('zh.html','index.html')}" lang="${t('zh-Hans','en')}">${icon('language',18)} ${t('中文','EN')}</a>
      <button id="theme" aria-label="${t('Dark mode','深色模式')}" aria-pressed="false">${icon('moon',20)}${icon('sun',21)}</button>
      <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="${t('Menu','菜单')}">${icon('menu',22)}${icon('x',22)}</button>
    </div>
  </div></header>`;
}

export function hero(t) {
  const stat = (url,value,label) => `<a class="stat" href="${url}" ${url.startsWith('https')?'target="_blank" rel="noopener noreferrer"':''}>
    <strong>${value}</strong><span>${label} ${icon(url.startsWith('#')?'down':'arrow',13)}</span></a>`;
  const mentor = ext(contact.advisor,t('Prof. Zhiyao Xie','谢知遥教授'));
  const org = `<a href="#experience">${t('Tencent Hunyuan','腾讯混元')}</a>`;
  const modelCount = downloads>=10000 ? Math.floor(downloads/1000)+'K<span>+</span>' : number(downloads);
  return `<section class="hero" id="about" aria-labelledby="name">
    <div class="intro">
      <div class="identity">
        <img src="assets/site/shang-liu.jpg" alt="Shang Liu" width="98" height="98">
        <div>
          <h1 id="name">${t('Shang Liu <span lang="zh-Hans">刘尚</span>','刘尚 <span lang="en">Shang Liu</span>')}</h1>
          <div class="role">${t('PhD Candidate, HKUST ECE','香港科技大学 ECE 博士生')}</div>
        </div>
      </div>
      <div class="bio">
        <p>${t(`I study <b>AI for chip design</b> under the supervision of ${mentor} at HKUST. I explore how AI agents can help engineers write RTL, optimize circuits, and discover new algorithms for electronic design automation.`,
             `我在香港科技大学电子与计算机工程系攻读博士学位。在${mentor}的指导下，我研究<b>智能芯片设计</b>，探索智能体如何帮助工程师编写 RTL、优化电路和发现新的电子设计自动化算法。`)}</p>
        <p>${t(`As a Research Intern at ${org}, I focus on <b>post‑training and evaluation</b> for language models and agents.`,
             `我目前在${org}担任研究实习生，主要研究<b>大语言模型与智能体的后训练和评测</b>。`)}</p>
      </div>
      <div class="social">
        <a class="email" href="mailto:${contact.email}">${icon('mail')}${t('Email','邮件')}</a>
        ${ext(scholar.source,icon('scholar',20)+'Google Scholar')}
        ${ext(contact.github,icon('github',19)+'GitHub')}
        ${ext(contact.linkedin,icon('linkedin',19)+'LinkedIn')}
      </div>
    </div>
    <div class="visual" aria-hidden="true">${traces()}
      <img fetchpriority="high" src="assets/site/chip.webp" width="1402" height="1122" alt="">
    </div>
    <div class="stats">
      ${stat(scholar.source,number(scholar.citations.all),t('Scholar citations','Google Scholar 引用'))}
      ${stat(contact.models,modelCount,t('Hugging Face downloads','Hugging Face 下载'))}
      ${stat('#pubs',papers.length,t('Papers & preprints','论文及预印本'))}
      <button data-modal="metrics" class="metric-info round" aria-label="${t('Data sources and h-index','数据来源与 h 指数')}" title="${t('Data sources and h-index','数据来源与 h 指数')}">${icon('info',16)}</button>
    </div>
  </section>`;
}

export function metrics(t) {
  const total = tag => works.filter(p=>p.status===tag).length;
  return modal('metrics',t('Research metrics','研究数据'),`
    <h3>${ext(scholar.source,'Google Scholar '+icon('arrow',16))}</h3>
    <p>${asOf(scholar.updated_at,t)} · ${number(scholar.citations.all)} ${t('citations','次引用')} · h-index ${scholar.h_index.all} · i10-index ${scholar.i10_index.all}</p>
    <h3>${ext(models.source,'RTLCoder · Hugging Face '+icon('arrow',16))}</h3>
    <p>${asOf(models.updated_at,t)} · ${number(downloads)} ${t('all-time downloads across official checkpoints. Community conversions are excluded.','次累计下载，仅统计官方发布的模型，不含社区转换版本。')}</p>
    <ul class="breakdown">${Object.entries(models.models).map(([id,count])=>`<li>${ext('https://huggingface.co/'+id,id.split('/')[1])}<b>${number(count)}</b></li>`).join('')}</ul>
    <h3>${t('Publication count','统计口径')}</h3>
    <p>${t(`${total('published')} published papers, ${total('accepted')} accepted papers and ${total('preprint')} preprints. Conference and journal articles count separately. SiliconBench is listed as a benchmark and excluded from the paper count.`,
      `已发表 ${total('published')} 篇，已录用 ${total('accepted')} 篇，预印本 ${total('preprint')} 篇。会议和期刊版本分别统计，SiliconBench 作为基准项目单列，不计入论文数。`)}</p>`,t);
}

function projects(t) {
  return [
    {
      id:'siliconbench', title:'SiliconBench', source:'siliconbench',
      meta:t('Benchmark · 2026','基准项目 · 2026'),
      summary:t('A benchmark for AI agents across the chip design process, from RTL to physical layout.',
        '评测 AI 智能体在芯片设计各环节的能力，涵盖从 RTL 到物理版图的任务。'),
      detail:t('SiliconBench evaluates AI agents on 94 chip design tasks drawn from 30 open-source projects. Depending on the task, it checks whether a design works as intended and meets timing and layout constraints that simulation alone can miss.',
        'SiliconBench 包含来自 30 个开源项目的 94 项芯片设计任务。除了验证智能体生成的设计能否实现预期功能，评测还会根据任务要求，检查设计能否满足时序和版图约束。')
    },
    {
      id:'rtlcoder', title:'RTLCoder', source:'tcad25-rtlcoder',
      meta:'IEEE TCAD 2025 · LAD 2024',
      summary:t('An open 7B language model that generates Verilog from natural language specifications.',
        '将自然语言规格转换为 Verilog 代码的 7B 开源语言模型。'),
      detail:t('RTLCoder turns natural language specifications into Verilog. We released the model and its training dataset so researchers can study RTL generation and engineers can run the model locally without sharing proprietary designs.',
        'RTLCoder 根据自然语言描述生成 Verilog 代码。我们公开了模型和训练数据集，方便研究者复现和改进 RTL 生成方法。工程师也可以在本地运行模型，无需上传内部设计资料。')
    },
    {
      id:'fabo', title:'FABO', source:'arxiv26-fabo', meta:t('Preprint · 2026','预印本 · 2026'),
      summary:t('We used AI agents to discover a new algorithm for timing-driven routing trees.',
        '我们借助 AI 智能体发现了一种优化时序驱动布线树的新算法。'),
      detail:t('Shortening the total wirelength of a routing tree can make some individual paths longer. In collaboration with researchers at Synopsys, we used AI agents to discover FABO, an algorithm that optimizes branch points together to reduce wirelength while respecting each path’s length limit.',
        '在芯片布线中，缩短总线长有时会让个别路径变长。我们与 Synopsys 的研究人员合作，借助 AI 智能体发现了 FABO 算法。它通过联合优化多个分支点，在满足每条路径长度约束的同时缩短总线长。')
    }
  ];
}
export function research(t) {
  return `<section class="block" id="research" aria-labelledby="research-heading">
    <div class="heading"><h2 id="research-heading">${t('Selected Research','代表研究')}</h2>
      <a href="#pubs" class="go" data-all>${t('All publications','全部论文')} ${icon('down',16)}</a></div>
    <div class="projects">${projects(t).map(p=>`
      <article class="project">
        <div class="cover"><img src="assets/site/${p.id}.svg" width="480" height="210" alt=""></div>
        <div class="project-meta">${p.meta}</div>
        <h3><a data-modal="detail-${p.id}" href="#${p.source}">${p.title} ${icon('arrow',19)}</a></h3>
        <p>${p.summary}</p>
      </article>`).join('')}
    </div>
    </section>`;
}
export function projectDetails(t) {
  return projects(t).map(p=>{
    const paper=works.find(item=>item.id===p.source);
    return modal('detail-'+p.id,p.title,`<div class="project-meta">${p.meta}</div><p>${p.detail}</p>
      <div class="related"><h3>${paper.title}</h3><p>${paper.authors.join(', ')}</p>
        <div class="resources">${resources(paper,t)}<a href="#${p.source}" data-record>${t('Full entry','查看条目')} ${icon('down',14)}</a></div>
      </div>`,t);
  }).join('');
}

export function talks(t) {
  const rows = [
    ['award','2026',t('IEEE LAD Fellowship','IEEE LAD Fellowship 奖学金'),t('Discovering Provably Better EDA Algorithms with AI Agents','利用 AI 智能体发现可证明更优的 EDA 算法'),contact.fellow],
    ['talk',t('10 Dec 2026','2026.12.10'),'LLMs and AI Agents for Autonomous VLSI Design',t('Speaker · ECE Future Leaders PG Seminar Series, HKUST','主讲人 · 香港科技大学 ECE Future Leaders PG Seminar Series'),contact.talk],
    ['cup','2024',t('Best Paper Nomination','最佳论文提名'),t('RTLCoder · IEEE LLM Aided Design Workshop (LAD)','RTLCoder · IEEE LAD 研讨会'),contact.nomination],
  ];
  return `<section class="block split" id="talks" aria-labelledby="talks-title">
    <h2 id="talks-title">${t('Talks & Honors','报告与荣誉')}</h2>
    <div>${rows.map(([mark,year,title,description,url])=>ext(url,`<span class="medal">${icon(mark,23)}</span>
      <div><h3>${title}</h3><p>${description}</p></div><time>${year}</time>${icon('arrow',16)}`,'event')).join('')}</div>
    </section>`;
}

export function experience(t) {
  const entries = [
    [t('Jan 2026 – Present','2026.01 至今'),t('Tencent Hunyuan','腾讯混元'),t('Research Intern · Shenzhen','研究实习生 · 深圳'),t('I build datasets, design rewards for reinforcement learning, and evaluate language models and agents.','构建训练数据，设计强化学习奖励，研究语言模型与智能体的评测方法。')],
    [t('Aug 2023 – Present','2023.08 至今'),t('Hong Kong University of Science and Technology','香港科技大学'),t('PhD Candidate · Electronic and Computer Engineering','电子与计算机工程系 · 博士研究生'),t('Under the supervision of Prof. Zhiyao Xie, I study AI for chip design, GPU algorithms, and high-performance computing.','师从谢知遥教授，研究智能芯片设计、GPU 算法与高性能计算。')],
    [t('Sep 2019 – Jul 2023','2019.09 – 2023.07'),t('Beihang University','北京航空航天大学'),t('BEng · Electrical Engineering','电气工程 · 工学学士'),t('Outstanding Graduate, Class of 2023.','2023 届优秀毕业生。')]
  ];
  return `<section class="block split" id="experience" aria-labelledby="exp-title"><h2 id="exp-title">${t('Experience','研究与教育经历')}</h2>
    <div>${entries.map(([date,org,role,desc])=>`<article class="position">
      <h3>${org}</h3><time>${date}</time><b>${role}</b><p>${desc}</p></article>`).join('')}</div></section>`;
}
