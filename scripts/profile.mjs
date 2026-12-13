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
          <div class="role">${t('PhD Candidate, HKUST ECE','香港科技大学 ECE 博士生')}<i></i>${ext(contact.fellow,t('IEEE LAD Fellow','IEEE LAD Fellow'))}</div>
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
      summary:t('Testing chip design agents on 94 tasks across 30 open-source designs, from RTL to physical layout.',
        '用 30 个开源设计中的 94 项任务，评测智能体从 RTL 到物理版图的设计能力。'),
      detail:t('A design can pass simulation and still miss its clock target. SiliconBench tests agents on real SystemVerilog projects. Depending on the task, the grader checks functionality, synthesis, timing and physical layout.',
        '通过仿真后，设计仍然可能达不到时钟频率要求。SiliconBench 使用真实的 SystemVerilog 工程，根据任务要求分别检查功能、综合、时序和物理版图。'),
      extra:t('In one 500 MHz scheduler task, a single cycle allows 2 ns. A solution that passed simulation took 2.62 ns on its critical path. Splitting the logic into two pipeline stages brought that delay down to 1.48 ns.',
        '在一项 500 MHz 的调度器任务中，每周期只有 2 ns。一个通过仿真的方案，其关键路径延迟为 2.62 ns。将逻辑拆为两级流水线后，延迟降至 1.48 ns。')
    },
    {
      id:'rtlcoder', title:'RTLCoder', source:'tcad25-rtlcoder',
      meta:'IEEE TCAD 2025 · LAD 2024',
      summary:t('An open 7B language model that generates Verilog from natural language specifications.',
        '将自然语言规格转换为 Verilog 代码的 7B 开源语言模型。'),
      detail:t('We built a dataset of 27,000 RTL tasks and used compiler feedback to rank candidate programs during training. Engineers can run the resulting model locally to keep design specifications private.',
        '我们构建了包含 2.7 万项 RTL 任务的数据集，训练时用编译器反馈为候选代码排序。工程师可以在本地运行模型，保护设计规格的隐私。'),
      extra:t('The 2024 IEEE LAD workshop paper received a Best Paper Nomination. The journal version appeared in IEEE TCAD in 2025.',
        '2024 年的 IEEE LAD 论文获得最佳论文提名。期刊版本发表于 2025 年 IEEE TCAD。')
    },
    {
      id:'fabo', title:'FABO', source:'arxiv26-fabo', meta:t('Preprint · 2026','预印本 · 2026'),
      summary:t('AI agents discover how to shorten routing trees while respecting path length constraints.',
        '用智能体发现布线树优化算法，在满足路径约束的同时缩短总线长。'),
      detail:t('When several paths share a wire, deciding where they split changes the total wirelength. Our search with Synopsys researchers led to a method that optimizes these branching decisions together under per-path stretch constraints.',
        '多条路径共用导线时，分支点的位置决定了总线长。我们与 Synopsys 研究人员合作，通过智能体搜索发现了在每条路径伸长率约束下联合优化分支点的方法。'),
      extra:t('Across 1.29 million ICCAD 2015 nets, FABO reduced mean normalized wirelength relative to SALT at all 20 stretch settings. For nets with 30 or more pins, the largest reduction was 2.66%.',
        '在 ICCAD 2015 的 129 万条线网上，FABO 在 20 种伸长率设置下的平均归一化线长均低于 SALT。对至少有 30 个引脚的线网，最大降幅为 2.66%。')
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
    return modal('detail-'+p.id,p.title,`<div class="project-meta">${p.meta}</div><p>${p.detail}</p><p>${p.extra}</p>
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
