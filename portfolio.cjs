'use strict';
const data = require('./portfolio.json');
const { escape:e } = require('./assets/markdown.js');
const pdfPath = 'assets/resume.pdf';

function contacts() {
  const links = [`<a href="${e(data.github)}">GitHub · ${e(new URL(data.github).pathname.slice(1))}</a>`];
  if (data.email) links.push(`<a href="mailto:${e(data.email)}">${e(data.email)}</a>`);
  if (data.scholar) links.push(`<a href="${e(data.scholar)}">Google Scholar</a>`);
  return links.join('');
}
function patchLab(base = '') {
  return `<figure class="patch-lab" id="patch-demo" data-patch-lab style="--grid:7;--col:3;--row:2">
    <div class="patch-heading"><strong>图像分块实验</strong><span>224 × 224 px</span></div>
    <div class="patch-work"><button class="patch-photo" type="button" aria-label="选择图块，使用方向键移动"><img src="${base}assets/chelsea-224.png" alt="虎斑猫 Chelsea 的面部特写" width="224" height="224"><span class="patch-mesh"></span><span class="patch-picked"></span></button>
    <div class="patch-detail"><span>局部放大</span><div class="patch-zoom" aria-hidden="true" style="background-position:50% 33.333%"></div><output class="patch-pos">第 3 行 · 第 4 列</output><small>点照片或用方向键选块</small></div></div>
    <figcaption><div class="patch-controls" role="group" aria-label="图块边长"><button type="button" data-size="32" aria-pressed="true">32 px</button><button type="button" data-size="16" aria-pressed="false">16 px</button></div><output class="patch-count" aria-live="polite">7 × 7 = 49 块</output></figcaption></figure>`;
}
function front({ posts, competition = '' }) {
  const featured = posts.find(post => post.slug === 'vit-patches') || posts[0];
  const isPatchStory = featured.slug === 'vit-patches';
  const articleURL = `articles/${featured.slug}.html`;
  const title = isPatchStory ? featured.title.replace(/^ViT 读书笔记[：:]\s*/, '') : featured.title;
  const readingList = posts.filter(post => post.slug !== featured.slug).slice(0, 5).map(post =>
    `<li><a href="articles/${post.slug}.html"><div class="journal-row-head"><span>${e(post.category)}</span><time datetime="${post.date}">${post.date.replaceAll('-', '.')}</time></div><h3>${e(post.title)}</h3></a></li>`
  ).join('');
  const works = data.projects.map(project =>
    `<li><a class="journal-project" href="projects.html#${e(project.id)}"><span class="work-mini ${e(project.art)}" aria-hidden="true"><i></i><i></i><i></i></span><span><strong>${e(project.title)}</strong><small>${e(project.subtitle)}</small><span class="project-intent">${e(project.problem)}</span></span></a></li>`
  ).join('');
  const cover = isPatchStory ? `<figure class="contact-sheet">
    <div class="contact-images"><img class="contact-photo" src="assets/chelsea-source.png" width="451" height="300" alt="虎斑猫 Chelsea 的面部特写"><div class="contact-crops" aria-hidden="true"><i></i><i></i><i></i></div></div>
    <figcaption><span>原图与局部图块</span><span>Chelsea · scikit-image</span></figcaption></figure>` : '';
  const demo = isPatchStory ? `<dialog id="patch-preview" aria-labelledby="patch-preview-title"><div class="dialog-head"><h2 id="patch-preview-title">动手试切块</h2><button class="icon-btn" type="button" data-close-demo aria-label="关闭实验">×</button></div>${patchLab()}</dialog>` : '';
  return `<section class="front-story${cover ? '' : ' text-only'}"><div class="story-intro"><div class="story-meta"><span>本期选读</span><i aria-hidden="true"></i>${e(featured.category)}</div>
    <h1><a href="${articleURL}">${e(title)}</a></h1><p>${e(featured.summary)}</p><div class="story-actions"><a class="story-read" href="${articleURL}">${featured.kind === 'note' ? '阅读笔记' : '阅读全文'}</a>${isPatchStory ? `<a class="story-try" data-open-demo href="${articleURL}#patch-demo">动手试切块</a>` : ''}</div></div>${cover}</section>
    ${competition}<div class="front-index"><section><div class="front-section-title"><h2>最近更新</h2><a href="archive.html">文章归档</a></div><ul class="journal-entries">${readingList}</ul></section>
    <section><div class="front-section-title"><h2>项目与作品</h2><a href="projects.html">作品集</a></div><ul class="journal-projects">${works}</ul><nav class="journal-secondary" aria-label="继续浏览"><a href="notes.html">浏览学习笔记</a><a href="about.html">关于本站</a></nav></section></div>${demo}`;
}
function lead(kicker,title,description) {
  return `<header class="page-lead"><p class="eyebrow"><i></i>${e(kicker)}</p><h1>${e(title)}</h1><p>${e(description)}</p></header>`;
}
function projectsPage() {
  return lead('课程实践','项目与作品','每个作品都记录要解决的问题、实现方法和可以验证的结果。可以直接试用，也可以对照源码阅读。') +
    data.projects.map(p=>`<article class="project-sheet" id="${p.id}"><header><div class="project-glyph work-mini ${p.art}" aria-hidden="true"><i></i><i></i><i></i></div><div class="project-name"><p class="meta">${e(p.type)}</p><h2>${e(p.title)}</h2><p>${e(p.subtitle)}</p></div><div class="project-links"><a class="primary" href="${e(p.demo)}">在线体验</a><a class="text-link" href="${e(p.source)}">GitHub 源码</a></div></header>
    <dl class="project-facts">${[['问题',p.problem],['方法',p.method],['结果',p.result]].map(([label,v])=>`<div><dt>${label}</dt><dd>${e(v)}</dd></div>`).join('')}</dl><div class="topic-line">${p.topics.map(t=>`<span>${e(t)}</span>`).join('')}</div></article>`).join('');
}
function resources() {
  return `<aside class="reference-shelf"><h2>阅读资料</h2><p>笔记用到的原始论文和示例照片，可以从这里继续查。</p><ul>${data.readings.map(x=>`<li><a class="text-link" href="${e(x.url)}">${e(x.title)} 原文</a></li>`).join('')}<li><a class="text-link" href="https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.chelsea">Chelsea 图像资料 · Stefan van der Walt，CC0</a></li></ul></aside>`;
}
function library(items, isNotes, card) {
  const title = isNotes ? '学习笔记' : '博客文章';
  const categories = [...new Set(items.map(p=>p.category))];
  const tags = [...new Set(items.flatMap(p=>p.tags))];
  const options = values=>values.map(t=>`<option value="${e(t)}">${e(t)}</option>`).join('');
  const body = isNotes ? items.map(p=>`<article class="note-entry" data-category="${e(p.category)}" data-tags="${e(JSON.stringify(p.tags))}"><div class="note-meta"><span>${e(p.category)}</span><time datetime="${p.date}">${p.date}</time></div><div><h2><a href="articles/${p.slug}.html">${e(p.title)}</a></h2><p>${e(p.summary)}</p><div class="tag-links">${tagLinks(p)}</div></div></article>`).join('') : `<div class="card-grid">${items.map(p=>card(p)).join('')}</div>`;
  return lead(isNotes?'论文、技术与实践':'写作与日常',title,isNotes?'每篇从一个具体问题出发，留下一段解释、可以核对的例子和原始出处。':'这里收着前端实验、做项目时的取舍，以及读书和散步时的观察。') +
    `<section data-library><div class="library-filters"><label>分类<select data-by-category><option value="">全部分类</option>${options(categories)}</select></label><label>标签<select data-by-tag><option value="">全部标签</option>${options(tags)}</select></label><button class="filter-clear text-link" type="button" data-filter-clear hidden>清除筛选</button><span class="library-count" role="status">${items.length} 篇</span></div>${body}<p class="empty no-matches" data-no-matches hidden>这组分类和标签下暂时没有内容。可以清除筛选查看全部。</p></section>${isNotes?resources():''}`;
}
function tagLinks(p, base='') {
  const file=p.kind==='note'?'notes.html':'blog.html';
  return p.tags.map(t=>`<a href="${base}${file}?tag=${e(encodeURIComponent(t))}">#${e(t)}</a>`).join('');
}
function about() {
  return lead('关于本站','兴趣与实践',data.intro)+
    `<div class="about-grid"><section class="prose"><h2>我关心的问题</h2><p>在计算机视觉里，一张图怎样变成一串可以运算的表示？在多模态学习里，一句话怎样和一张图片比较？我把读原论文时能讲清楚的一小步写下来，附上出处，方便下次接着读。</p><h2>从作品认识我</h2><p>做课程项目时，我关心它离开特定场景后还能不能用，也希望独自在一台电脑上就能展示核心功能。你可以在作品页亲自验证日程输入怎样改变会议候选。</p><p><a href="projects.html">打开作品集</a>　<a href="notes.html">看学习笔记</a></p></section><aside class="about-card"><h2>公开资料</h2><p>${data.interests.map(e).join(' · ')}</p><div class="contact-links">${contacts()}</div><a class="text-link" href="resume.html">查看简历与 PDF</a></aside></div>`;
}
function resume() {
  const projects = data.projects.map(p=>`<section class="cv-project"><h3>${e(p.title)} <small>${e(p.subtitle)}</small></h3><p>${e(p.method)}</p><p><b>可验证结果</b>　${e(p.result)}</p><div class="cv-project-links"><a href="${e(p.demo)}">在线作品</a><a href="${e(p.source)}">项目源码</a></div></section>`).join('');
  return `<div class="cv-toolbar"><span>简历 / CV</span><a class="primary" href="${pdfPath}" download>下载一页 PDF</a></div>
    <article class="cv-paper"><header class="cv-head"><p>个人简历 <span>/</span> Curriculum Vitae</p><h1>${e(data.name)}</h1><p class="cv-deck">Web 程序设计课程作品与学习方向</p><div class="cv-contact">${contacts()}<a href="${e(data.site)}">个人主页 · ${e(new URL(data.site).host+new URL(data.site).pathname)}</a></div></header>
    <div class="cv-section"><h2>兴趣方向</h2><div><p>${data.interests.map(e).join('　/　')}</p><p>用可交互的网页整理问题和阅读记录，关注图像表示与图文匹配。</p></div></div>
    <div class="cv-section"><h2>项目经历</h2><div>${projects}</div></div>
    <div class="cv-section"><h2>实践技能</h2><div>${data.skills.map(s=>`<p><b>${e(s.name)}</b>　${e(s.detail)}</p>`).join('')}</div></div>
    <div class="cv-section"><h2>学习记录</h2><div>${data.readings.map(r=>`<p><b>${e(r.title)}</b>　${e(r.note)}</p>`).join('')}<p><a href="${e(data.site)}notes.html">阅读完整学习笔记</a></p></div></div></article>`;
}
module.exports={data, pdfPath, patchLab,front,projectsPage,library,tagLinks,about,resume};
