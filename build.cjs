'use strict';
const fs = require('node:fs');
const path = require('node:path');
const md = require('./assets/markdown.js');
const { escape: e } = md;
const root = __dirname;
const outDir = path.join(root, 'dist');
const repository = 'https://github.com/3200816890/margin-notes';
const portfolio = require('./portfolio.cjs');
const profile = portfolio.data;
const typeSpecimenSlug = 'comfortable-lines';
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
  return { ...post, ...rendered, tags:md.tagList(post.tags), summary: post.summary || rendered.plain.slice(0, 75), slug, minutes: Math.max(1, Math.ceil(count / 250)), art: artNames[slug] || 'paper' };
}).sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
if (!posts.length) throw new Error('content 目录需要至少一篇文章。');
const categories = [...new Set(posts.map(p => p.category))];
const articles = posts.filter(p=>p.kind === 'article');
const notes = posts.filter(p=>p.kind === 'note');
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
  return `<article class="post-card" data-category="${e(p.category)}" data-tags="${e(JSON.stringify(p.tags))}"><a class="card-link" href="${postPath(p, base)}">${cover(p)}<div class="card-copy"><div class="meta">${metadata(p)}</div><h3>${e(p.title)}</h3><p>${e(p.summary)}</p></div></a></article>`;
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
  const active = page === 'article' ? (post.kind === 'note' ? 'notes' : 'blog') : page === 'about' ? 'home' : page;
  const pageTitle = home ? `${profile.name} · ${profile.siteName}` : `${title} · ${profile.siteName}`;
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f8f7f2"><meta name="description" content="${e(description)}"><meta name="author" content="${e(profile.name)}"><title>${e(pageTitle)}</title>
<link rel="alternate" type="application/rss+xml" title="${e(profile.siteName)} RSS" href="${base}feed.xml"><link rel="icon" href="${base}assets/favicon.png" type="image/png"><link rel="stylesheet" href="${base}assets/site.css"><link rel="stylesheet" href="${base}assets/portfolio.css">
<script src="${base}assets/catalog.js" defer></script><script src="${base}assets/projects-index.js" defer></script><script src="${base}assets/site.js" defer></script><script src="${base}assets/portfolio.js" defer></script>${editor ? `<script src="${base}assets/markdown.js" defer></script><script src="${base}assets/editor.js" defer></script>` : ''}</head>
<body data-base="${base}" data-page="${page}"${post ? ` data-slug="${post.slug}"` : ''}><a class="skip" href="#main">跳到正文</a>
<header class="mast"><div class="wrap mast-inner"><a class="brand" href="${base}index.html" aria-label="${e(profile.siteName)}首页"><img class="brand-icon" src="${base}assets/favicon.png" width="37" height="37" alt=""><span>${e(profile.siteName)}<small>PIXELS &amp; WORDS</small></span></a>
<nav class="top-nav" aria-label="主导航">${[['home','首页','index.html'],['blog','博客文章','blog.html'],['projects','项目作品','projects.html'],['notes','学习笔记','notes.html'],['resume','简历','resume.html']].map(([key,label,file])=>navLink(key,label,file,active,base)).join('')}</nav>
<div class="mast-tools"><button class="search-btn" type="button" data-open-search aria-label="站内搜索"><i class="glass" aria-hidden="true"></i><span>搜索</span><kbd>Ctrl K</kbd></button>${navLink('write','写作台','write.html',active,base)}</div></div></header>
<main id="main" class="wrap" tabindex="-1">${main}</main>
<footer><div class="wrap footer-inner"><span class="foot-name">${e(profile.name)} <i>/</i> ${e(profile.siteName)}</span><div><a href="${base}about.html">关于我</a><a href="${base}archive.html">归档</a><a href="${base}saved.html">我的收藏</a><a href="${base}feed.xml">RSS 订阅</a><a href="${repository}">GitHub 源码</a></div></div></footer>
<dialog id="search-dialog" aria-labelledby="search-title"><div class="dialog-head"><h2 id="search-title">站内搜索</h2><button class="icon-btn" type="button" data-close-search aria-label="关闭搜索">×</button></div><label class="search-field"><span class="glass" aria-hidden="true"></span><input type="search" id="search-input" placeholder="搜索标题、标签、正文或作品" aria-label="站内搜索关键词" autocomplete="off"></label><p id="search-count" class="muted" aria-live="polite"></p><div id="search-results" class="search-results"></div></dialog>
</body></html>`;
}
function homePage() {
  return layout({page:'home',description:profile.intro,main:portfolio.front({notes,articles,card:postCard})});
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
  return layout({ page: 'archive', title: '文章归档', description: '按年月浏览博客文章与学习笔记。', main: `<div class="page-lead"><p class="eyebrow"><i></i>按月浏览</p><h1>文章归档</h1><p>共 ${posts.length} 篇手记，最近更新于 ${posts[0].date.replaceAll('-', '.')}。</p></div>${sections}` });
}
function savedPage() {
  return layout({ page: 'saved', title: '我的收藏', description: '在本机找到收藏过的文章。', main: `<div class="page-lead"><p class="eyebrow"><i></i>稍后阅读</p><h1>我的收藏</h1><p>在文章页点「收藏文章」，以后可以在这个浏览器里接着读。</p></div><div id="saved-list" class="saved-list"><noscript>请启用 JavaScript 以读取本机收藏。</noscript></div>` });
}
function aboutPage() {
  return layout({page:'about',title:'关于 '+profile.name,description:profile.intro,main:portfolio.about()});
}
function articlePage(p) {
  const related = posts.filter(x => x.slug !== p.slug).sort((a,b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0,2);
  const toc = p.headings.length ? `<nav class="toc" aria-label="文章目录"><h2>本文目录</h2>${p.headings.map(h => `<a href="#${h.id}">${e(h.title)}</a>`).join('')}</nav>` : '';
  return layout({ page:'article', post:p, base:'../', title:p.title, description:p.summary, main:`<div class="article-top"><a class="text-link" href="../${p.kind === 'note' ? 'notes.html' : 'blog.html'}">${p.kind === 'note' ? '学习笔记' : '博客文章'}</a><span aria-hidden="true"> / </span><span>${e(p.category)}</span></div><article class="reading"><header class="article-head"><div class="meta"><span>${e(p.category)}</span><span class="metadot">·</span><time datetime="${p.date}">${p.date.replaceAll('-', '.')}</time><span class="metadot">·</span><span>约 ${p.minutes} 分钟</span></div><h1>${e(p.title)}</h1><p class="standfirst">${e(p.summary)}</p><div class="tag-links">${portfolio.tagLinks(p,'../')}</div><div class="byline"><span><i class="by-dot" aria-hidden="true"></i>${e(profile.name)}</span><button class="secondary" data-bookmark type="button" aria-pressed="false">收藏文章</button></div><p class="sr" data-save-status role="status"></p></header><div class="reading-grid"><div class="prose">${p.slug === typeSpecimenSlug ? lab() : p.slug === 'vit-patches' ? portfolio.patchLab('../') : ''}${p.html}</div>${toc}</div></article>${related.length ? `<section class="related"><h2>接着读</h2><ul class="archive-list">${related.map(x => listRow(x,'../')).join('')}</ul></section>` : ''}` });
}
function writerPage() {
  return layout({ page:'write', editor:true, title:'写作台', description:'在浏览器中撰写 Markdown、预览排版并保存草稿。', main:`<div class="page-lead writer-lead"><p class="eyebrow"><i></i>本机草稿</p><h1>写作台</h1><p>在左边写，在右边读。草稿自动保存在当前浏览器，也可以导出成 Markdown 文件。</p></div>
<form id="editor-form"><div class="editor-tools"><span id="save-state" role="status">准备就绪</span><div><button class="secondary" id="new-draft" type="button">新建草稿</button><label class="secondary file-label">导入 Markdown<input type="file" id="import-file" accept=".md,.markdown,text/markdown,text/plain"></label><button class="primary" type="submit">导出 Markdown</button></div></div>
<div class="edit-grid"><section class="edit-pane"><h2>编辑文章</h2><label>标题<input id="edit-title" required maxlength="120" placeholder="给这篇手记起个名字"></label><div class="field-pair"><label>栏目<select id="edit-kind"><option value="article">博客文章</option><option value="note">学习笔记</option></select></label><label>标签 <small>逗号分隔</small><input id="edit-tags" placeholder="如 ViT, 计算机视觉"></label></div><div class="field-pair"><label>分类<input id="edit-category" required list="category-options" maxlength="30" value="日常观察"></label><datalist id="category-options">${categories.map(c=>`<option value="${e(c)}"></option>`).join('')}</datalist><label>文章日期<input id="edit-date" required type="date"></label></div><label>摘要 <small>选填</small><input id="edit-summary" maxlength="180" placeholder="用一句话告诉读者，这篇写了什么"></label><label>正文 <small>Markdown</small><textarea id="edit-body" required rows="13" placeholder="## 第一个小标题"></textarea></label><details><summary>支持的 Markdown 写法</summary><p>用 ## 或 ### 写小标题，- 开头写列表，&gt; 开头写引用。用 **文字** 加粗，三个反引号围住代码块，链接写成 [文字](https://example.com)。</p></details></section>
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
const index = posts.map(({title,date,category,tags,kind,summary,slug,minutes,plain})=>({title,date,category,tags,kind,summary,slug,minutes,plain}));
const projectIndex = profile.projects.map(p=>({title:p.title+' · '+p.subtitle,category:'项目作品',tags:p.topics,summary:p.problem,plain:[p.problem,p.method,p.result].join(' '),href:'projects.html#'+p.id}));
write('assets/catalog.js', `window.NotebookCatalog = ${JSON.stringify(index).replace(/</g, '\\u003c')};\n`);
write('assets/projects-index.js', `window.NotebookProjects = ${JSON.stringify(projectIndex).replace(/</g, '\\u003c')};\n`);
write('blog.html',layout({page:'blog',title:'博客文章',description:'按分类和标签阅读文章。',main:portfolio.library(articles,false,postCard)}));
write('notes.html',layout({page:'notes',title:'学习笔记',description:'论文阅读、技术总结与踩坑记录。',main:portfolio.library(notes,true,postCard)}));
write('projects.html',layout({page:'projects',title:'项目与作品',description:'问题、方法、结果和可访问的项目源码。',main:portfolio.projectsPage()}));
write('resume.html',layout({page:'resume',title:profile.name+' 的一页简历',description:'课程项目、技术实践和学习方向，附可下载的 PDF。',main:portfolio.resume()}));
write('index.html',homePage()); write('archive.html',archivePage()); write('saved.html',savedPage());
write('about.html',aboutPage()); write('write.html',writerPage());
for (const post of posts) write(`articles/${post.slug}.html`, articlePage(post));
const articleDir = path.join(outDir,'articles');
for (const f of fs.readdirSync(articleDir)) {
  if (f.endsWith('.html') && !posts.some(p=>p.slug+'.html'===f)) fs.unlinkSync(path.join(articleDir,f));
}
const channelUrl = profile.site;
const items = posts.map(p=>{
  const link=e(new URL(postPath(p),channelUrl).href);
  return `<item><title>${e(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><description>${e(p.summary)}</description><category>${e(p.category)}</category><pubDate>${new Date(p.date+'T00:00:00Z').toUTCString()}</pubDate></item>`;
}).join('\n');
write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${e(profile.siteName)} · ${e(profile.name)}</title><link>${e(channelUrl)}</link><atom:link href="${e(new URL('feed.xml',channelUrl).href)}" rel="self" type="application/rss+xml"/><description>${e(profile.intro)}</description><language>zh-CN</language>${items}</channel></rss>`);
write('.nojekyll','');
console.log(`已生成 ${posts.length} 篇文章、归档与全文索引，入口为 dist/index.html。`);
