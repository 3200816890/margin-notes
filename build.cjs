'use strict';
const fs = require('node:fs');
const path = require('node:path');
const md = require('./assets/markdown.js');
const { escape: e } = md;
const root = __dirname;
const outDir = path.join(root, 'dist');
const repository = 'https://github.com/3200816890/margin-notes';
const featuredSlug = 'comfortable-lines';
const artNames = { 'comfortable-lines': 'type', 'meeting-intervals': 'time', 'three-colors': 'palette', 'keyboard-search': 'keys', 'draft-mechanics': 'paper', 'question-card': 'card' };
const contentDir = path.join(root, 'content');
const posts = fs.readdirSync(contentDir).filter(f => f.endsWith('.md')).map(filename => {
  const slug = filename.slice(0, -3);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`文章文件名请用小写英文、数字和连字符：${filename}`);
  let post;
  try { post = md.parseFile(fs.readFileSync(path.join(contentDir, filename), 'utf8')); }
  catch (err) { throw new Error(`${filename}：${err.message}`); }
  const rendered = md.render(post.body);
  const count = (rendered.plain.match(/[\p{Script=Han}]|[a-z0-9]+/giu) || []).length;
  return { ...post, ...rendered, summary: post.summary || rendered.plain.slice(0, 75), slug, minutes: Math.max(1, Math.ceil(count / 250)), art: artNames[slug] || 'paper' };
}).sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
if (!posts.length) throw new Error('content 目录需要至少一篇文章。');
const categories = [...new Set(posts.map(p => p.category))];
const featured = posts.find(p => p.slug === featuredSlug) || posts[0];
const dateLabel = date => `${Number(date.slice(5, 7))} 月 ${Number(date.slice(8))} 日`;
const metadata = p => `<span class="category">${e(p.category)}</span><span class="metadot" aria-hidden="true">·</span><time datetime="${p.date}">${e(dateLabel(p.date))}</time><span class="metadot" aria-hidden="true">·</span><span>约 ${p.minutes} 分钟</span>`;
const postPath = (p, base = '') => `${base}articles/${p.slug}.html`;
function cover(p) {
  const pictures = {
    type: '<span class="cover-type">字<span>Aa</span></span>',
    time: '<div class="score"><i></i><i></i><i></i><b></b></div>',
    palette: '<div class="swatches"><i></i><i></i><i></i></div>',
    keys: '<div class="keys"><b>Ctrl</b><b>K</b></div>',
    paper: '<div class="mini-paper"><i></i><i></i><i></i></div><div class="pencil"></div>',
    card: '<div class="index-card"><span>?</span><i></i><i></i></div>'
  };
  return `<div class="cover cover-${p.art}" aria-hidden="true">${pictures[p.art]}</div>`;
}
function postCard(p, base = '') {
  return `<article class="post-card" data-category="${e(p.category)}"><a class="card-link" href="${postPath(p, base)}">${cover(p)}<div class="card-copy"><div class="meta">${metadata(p)}</div><h3>${e(p.title)}</h3><p>${e(p.summary)}</p></div></a></article>`;
}
function lab() {
  return `<figure class="lab" data-lab><div class="specimen" aria-hidden="true">
    <div class="graph-paper"></div><div class="ruler"></div><div class="register reg-a"></div><div class="register reg-b"></div>
    <div class="swatch-paper"></div><div class="spec-page"><div class="spec-top"><b>阅<span>。</span></b><small>活字<br>试样</small></div><div class="spec-rule"></div><div class="sample-window"><p class="sample-text">天光落在书页上。窗沿留着一道光，文字沿着纸面一行一行往前走。</p></div></div>
    <span class="proof-mark"></span></div><figcaption><label><span>试试行宽</span><input aria-label="排版试样行宽" type="range" min="50" max="100" value="78" step="1"><output>78%</output></label></figcaption></figure>`;
}
function navLink(key, text, file, active, base) {
  return `<a href="${base}${file}"${active === key ? ' aria-current="page"' : ''}>${text}</a>`;
}
function layout({ title, description, page, main, base = '', post = null, editor = false }) {
  const home = page === 'home';
  const pageTitle = home ? '页边手记 · 个人博客' : `${title} · 页边手记`;
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f8f7f2"><meta name="description" content="${e(description)}"><title>${e(pageTitle)}</title>
<link rel="icon" href="${base}assets/favicon.png" type="image/png"><link rel="stylesheet" href="${base}assets/site.css">
<script src="${base}assets/catalog.js" defer></script><script src="${base}assets/site.js" defer></script>${editor ? `<script src="${base}assets/markdown.js" defer></script><script src="${base}assets/editor.js" defer></script>` : ''}</head>
<body data-base="${base}" data-page="${page}"${post ? ` data-slug="${post.slug}"` : ''}><a class="skip" href="#main">跳到正文</a>
<header class="mast"><div class="wrap mast-inner"><a class="brand" href="${base}index.html" aria-label="页边手记首页"><i class="logo" aria-hidden="true"><b></b><b></b></i><span>页边手记<small>MARGIN NOTES</small></span></a>
<nav class="top-nav" aria-label="主导航">${navLink('home','首页','index.html',page,base)}${navLink('archive','归档','archive.html',page,base)}${navLink('saved','收藏','saved.html',page,base)}${navLink('about','关于','about.html',page,base)}</nav>
<div class="mast-tools"><button class="search-btn" type="button" data-open-search aria-label="站内搜索"><i class="glass" aria-hidden="true"></i><span>搜索</span><kbd>Ctrl K</kbd></button>${navLink('write','写作台','write.html',page,base)}</div></div></header>
<main id="main" class="wrap" tabindex="-1">${main}</main>
<footer><div class="wrap footer-inner"><span class="foot-name">页边手记 <i>/</i> <span>Margin Notes</span></span><div><a href="${base}archive.html">文章归档</a><a href="${base}write.html">写作台</a><a href="${repository}">GitHub 源码</a></div></div></footer>
<dialog id="search-dialog" aria-labelledby="search-title"><div class="dialog-head"><h2 id="search-title">站内搜索</h2><button class="icon-btn" type="button" data-close-search aria-label="关闭搜索">×</button></div><label class="search-field"><span class="glass" aria-hidden="true"></span><input type="search" id="search-input" placeholder="输入文章标题、分类或正文关键词" aria-label="搜索文章" autocomplete="off"></label><p id="search-count" class="muted" aria-live="polite"></p><div id="search-results" class="search-results"></div></dialog>
</body></html>`;
}
function homePage() {
  const more = posts.filter(p => p.slug !== featured.slug);
  const available = [...new Set(more.map(p => p.category))];
  const filters = ['', ...available].map((c,i) => `<button type="button" data-filter="${e(c)}" aria-pressed="${i === 0}">${c ? e(c) : '全部'}</button>`).join('');
  return layout({ page: 'home', description: '页边的个人博客，记录前端实验、项目里的设计取舍，以及日常观察。', main: `<section class="feature"><div class="feature-copy"><span class="eyebrow"><i></i>本期精选</span><h1>${e(featured.title)}</h1><p>${e(featured.summary)}</p><div class="hero-actions"><a class="primary" href="${postPath(featured)}">阅读这篇文章</a><span class="meta">${e(featured.category)} <span class="metadot" aria-hidden="true">·</span> 约 ${featured.minutes} 分钟</span></div></div>${featured.slug === featuredSlug ? lab() : cover(featured)}</section>
  ${more.length ? `<section class="journal" aria-labelledby="journal-title"><div class="section-line"><h2 id="journal-title">更多手记</h2><div class="filters" aria-label="筛选文章">${filters}</div></div><div class="card-grid">${more.map(p => postCard(p)).join('')}</div><p class="sr" id="filter-status" role="status"></p></section>` : ''}` });
}
function listRow(p, base = '') {
  return `<li><a class="archive-row" href="${postPath(p,base)}"><time datetime="${p.date}">${p.date.slice(5).replace('-', '.')}</time><span>${e(p.title)}</span><small>${e(p.category)}</small></a></li>`;
}
function archivePage() {
  const months = new Map();
  for (const p of posts) {
    const month = p.date.slice(0,7);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(p);
  }
  const sections = [...months].map(([m, pp]) => `<section class="archive-month"><h2>${m.slice(0,4)} 年 ${Number(m.slice(5))} 月</h2><ul class="archive-list">${pp.map(p => listRow(p)).join('')}</ul></section>`).join('');
  return layout({ page: 'archive', title: '文章归档', description: '按年月浏览页边手记的所有文章。', main: `<div class="page-lead"><p class="eyebrow"><i></i>按月浏览</p><h1>文章归档</h1><p>共 ${posts.length} 篇手记，最近更新于 ${posts[0].date.replaceAll('-', '.')}。</p></div>${sections}` });
}
function savedPage() {
  return layout({ page: 'saved', title: '我的收藏', description: '在本机找到收藏过的文章。', main: `<div class="page-lead"><p class="eyebrow"><i></i>稍后阅读</p><h1>我的收藏</h1><p>在文章页点「收藏文章」，以后可以在这个浏览器里接着读。</p></div><div id="saved-list" class="saved-list"><noscript>请启用 JavaScript 以读取本机收藏。</noscript></div>` });
}
function aboutPage() {
  return layout({ page:'about', title:'关于', description:'关于页边手记与写作者页边。', main:`<div class="page-lead"><p class="eyebrow"><i></i>关于这个博客</p><h1>你好，我是页边。</h1><p>「页边」是这个博客的笔名。这里收着可以动手试的小实验、做项目时留下的问题，以及偶尔从书页抬头看见的东西。</p></div>
  <div class="about-grid"><section class="about-copy prose"><h2>我在这里写什么</h2><p>做网页时，我喜欢追问一个细节：一行文字该有多长？按下 Esc 后，键盘焦点去了哪里？「前端实验」记录这些能亲手复现的问题。</p><p>「项目手记」把一次实现拆开来讲，包括为什么这样设计、数据怎样流动，以及哪些边界值得再测一次。「日常观察」则留给读书、散步和颜色。</p><h2>从哪一篇开始</h2><p>如果你喜欢边读边试，可以从首页的排版试样开始。如果你关心功能怎么运转，去归档里找日程交集和浏览器草稿这两篇。</p><a class="text-link" href="archive.html">浏览所有文章</a></section><aside class="about-card"><div class="large-logo"><i class="logo" aria-hidden="true"><b></b><b></b></i></div><h2>页边手记</h2><p>为 Web 程序设计课程制作的个人博客。首批文章和编排日期用于展示，写作台可以继续添加自己的内容。</p><a class="text-link" href="${repository}">查看项目源码</a></aside></div>` });
}
function articlePage(p) {
  const related = posts.filter(x => x.slug !== p.slug).sort((a,b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0,2);
  const toc = p.headings.length ? `<nav class="toc" aria-label="文章目录"><h2>本文目录</h2>${p.headings.map(h => `<a href="#${h.id}">${e(h.title)}</a>`).join('')}</nav>` : '';
  return layout({ page:'article', post:p, base:'../', title:p.title, description:p.summary, main:`<div class="article-top"><a class="text-link" href="../archive.html">文章归档</a><span aria-hidden="true"> / </span><span>${e(p.category)}</span></div><article class="reading"><header class="article-head"><div class="meta"><span>${e(p.category)}</span><span class="metadot">·</span><time datetime="${p.date}">${p.date.replaceAll('-', '.')}</time><span class="metadot">·</span><span>约 ${p.minutes} 分钟</span></div><h1>${e(p.title)}</h1><p class="standfirst">${e(p.summary)}</p><div class="byline"><span><i class="by-dot" aria-hidden="true"></i>页边</span><button class="secondary" data-bookmark type="button" aria-pressed="false">收藏文章</button></div><p class="sr" data-save-status role="status"></p></header><div class="reading-grid"><div class="prose">${p.slug === featuredSlug ? lab() : ''}${p.html}</div>${toc}</div></article>${related.length ? `<section class="related"><h2>接着读</h2><ul class="archive-list">${related.map(x => listRow(x,'../')).join('')}</ul></section>` : ''}` });
}
function writerPage() {
  return layout({ page:'write', editor:true, title:'写作台', description:'在浏览器中撰写 Markdown、预览排版并保存草稿。', main:`<div class="page-lead writer-lead"><p class="eyebrow"><i></i>本机草稿</p><h1>写作台</h1><p>在左边写，在右边读。草稿自动保存在当前浏览器，也可以导出成 Markdown 文件。</p></div>
<form id="editor-form"><div class="editor-tools"><span id="save-state" role="status">准备就绪</span><div><button class="secondary" id="new-draft" type="button">新建草稿</button><label class="secondary file-label">导入 Markdown<input type="file" id="import-file" accept=".md,.markdown,text/markdown,text/plain"></label><button class="primary" type="submit">导出 Markdown</button></div></div>
<div class="edit-grid"><section class="edit-pane"><h2>编辑文章</h2><label>标题<input id="edit-title" required maxlength="120" placeholder="给这篇手记起个名字"></label><div class="field-pair"><label>分类<input id="edit-category" required list="category-options" maxlength="30" value="日常观察"></label><datalist id="category-options">${categories.map(c=>`<option value="${e(c)}"></option>`).join('')}</datalist><label>文章日期<input id="edit-date" required type="date"></label></div><label>摘要 <small>选填</small><input id="edit-summary" maxlength="180" placeholder="用一句话告诉读者，这篇写了什么"></label><label>正文 <small>Markdown</small><textarea id="edit-body" required rows="13" placeholder="## 第一个小标题"></textarea></label><details><summary>支持的 Markdown 写法</summary><p>用 ## 或 ### 写小标题，- 开头写列表，&gt; 开头写引用。用 **文字** 加粗，三个反引号围住代码块，链接写成 [文字](https://example.com)。</p></details></section>
<section class="preview-pane" aria-label="文章实时预览"><div class="preview-caption">实时预览</div><div id="editor-preview"></div></section></div></form>
<section class="publish-note"><h2>怎样让别人读到？</h2><p>导出 .md 文件后，仓库维护者可以把文件上传到 GitHub 的 <code>content</code> 目录，提交到 <code>main</code> 分支。部署成功后，文章会自动出现在博客归档和搜索里。保留原文件名可更新同一篇文章。</p><a class="text-link" href="${repository}/upload/main/content">前往 GitHub 上传文章</a></section>` });
}
function write(relative, text) {
  const target = path.join(outDir, relative);
  fs.mkdirSync(path.dirname(target), { recursive:true });
  fs.writeFileSync(target, text, 'utf8');
}
fs.mkdirSync(outDir, { recursive:true });
fs.cpSync(path.join(root,'assets'), path.join(outDir,'assets'), {recursive:true});
const index = posts.map(({title,date,category,summary,slug,minutes,plain})=>({title,date,category,summary,slug,minutes,plain}));
write('assets/catalog.js', `window.NotebookCatalog = ${JSON.stringify(index).replace(/</g, '\\u003c')};\n`);
write('index.html',homePage()); write('archive.html',archivePage()); write('saved.html',savedPage());
write('about.html',aboutPage()); write('write.html',writerPage());
for (const post of posts) write(`articles/${post.slug}.html`, articlePage(post));
const articleDir = path.join(outDir,'articles');
for (const f of fs.readdirSync(articleDir)) {
  if (f.endsWith('.html') && !posts.some(p=>p.slug+'.html'===f)) fs.unlinkSync(path.join(articleDir,f));
}
write('.nojekyll','');
console.log(`已生成 ${posts.length} 篇文章、归档与全文索引，入口为 dist/index.html。`);
