'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const catalog = window.NotebookCatalog;
  const base = document.body.dataset.base || '';
  const postURL = p => `${base}articles/${p.slug}.html`;
  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }
  for (const lab of document.querySelectorAll('[data-lab]')) {
    const slider = lab.querySelector('input');
    const sample = lab.querySelector('.sample-text');
    const output = lab.querySelector('output');
    function update() {
      output.textContent = `${slider.value}%`;
      sample.style.width = `${slider.value}%`;
      slider.setAttribute('aria-valuetext', `版心宽度的百分之${slider.value}`);
    }
    slider.addEventListener('input', update);
    update();
  }
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  for (const button of filters) {
    button.addEventListener('click', () => {
      for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
      const category = button.dataset.filter;
      for (const card of cards) card.hidden = Boolean(category && card.dataset.category !== category);
      $('#filter-status').textContent = `显示 ${cards.filter(c=>!c.hidden).length} 篇${category || ''}文章`;
    });
  }
  const search = $('#search-dialog');
  const input = $('#search-input');
  const resultBox = $('#search-results');
  let opener;
  function renderResults() {
    const terms = input.value.trim().toLocaleLowerCase().split(/\s+/u).filter(Boolean);
    const matches = catalog.map(p => {
      const txt = [p.title,p.category,p.summary,p.plain].join('\n').toLocaleLowerCase();
      if (!terms.every(term=>txt.includes(term))) return null;
      const score = terms.reduce((n,t)=>n+(p.title.toLowerCase().includes(t) ? 5 : 0)+(p.category.includes(t) ? 2 : 0),0);
      return { p, score };
    }).filter(Boolean).sort((a,b)=>b.score-a.score);
    $('#search-count').textContent = terms.length ? (matches.length ? `找到 ${matches.length} 篇文章` : '没有找到文章，可以缩短关键词再试。') : '最近发布';
    const fragment = document.createDocumentFragment();
    for (const {p} of matches) {
      const link = element('a','search-item');
      link.href = postURL(p);
      link.append(element('strong','',p.title));
      const line = element('span');
      const plain = p.plain.toLowerCase();
      const term = terms.find(t=>plain.includes(t));
      if (term) {
        const start = plain.indexOf(term);
        const before = Math.max(0,start-15);
        const end = Math.min(p.plain.length,start+term.length+36);
        line.append((before ? '…' : '')+p.plain.slice(before,start),element('mark','',p.plain.slice(start,start+term.length)),p.plain.slice(start+term.length,end)+(end < p.plain.length ? '…' : ''));
      } else line.textContent = `${p.category} · ${p.summary}`;
      link.append(line);
      fragment.append(link);
    }
    resultBox.replaceChildren(fragment);
  }
  function openSearch(trigger) {
    if (search.open) return;
    opener = trigger || document.activeElement;
    input.value = '';
    renderResults();
    search.showModal();
    input.focus();
  }
  $('[data-open-search]').addEventListener('click',event=>openSearch(event.currentTarget));
  $('[data-close-search]').addEventListener('click',()=>search.close());
  search.addEventListener('keydown',event=>{
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      search.close();
    }
  });
  search.addEventListener('close',()=>{ if (opener?.isConnected) opener.focus(); });
  search.addEventListener('click',event=>{
    if (event.target !== search) return;
    const rect = search.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) search.close();
  });
  input.addEventListener('input',renderResults);
  document.addEventListener('keydown',event=>{
    const typing = event.target.matches?.('input, textarea, select, [contenteditable="true"]');
    if ((event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey)) {
      event.preventDefault();
      openSearch();
    }
  });
  if (/mac|iphone|ipad/i.test(navigator.platform)) $('[data-open-search] kbd').textContent = '⌘ K';
  const storageKey = 'margin-notes:saved:v1';
  function readSaved() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
    } catch { return []; }
  }
  function toggle(slug, message) {
    const saved = readSaved();
    const next = saved.includes(slug) ? saved.filter(id=>id!==slug) : [slug,...saved];
    try { localStorage.setItem(storageKey,JSON.stringify(next)); }
    catch { message.classList.remove('sr'); message.textContent = '浏览器未允许保存收藏。'; return false; }
    return true;
  }
  const bookmark = $('[data-bookmark]');
  function updateBookmark() {
    if (!bookmark) return;
    const saved = readSaved().includes(document.body.dataset.slug);
    bookmark.setAttribute('aria-pressed',String(saved));
    bookmark.textContent = saved ? '取消收藏' : '收藏文章';
  }
  bookmark?.addEventListener('click',()=>{
    const message = $('[data-save-status]');
    if (toggle(document.body.dataset.slug, message)) {
      updateBookmark();
      message.textContent = bookmark.getAttribute('aria-pressed') === 'true' ? '已加入本机收藏。' : '已移出本机收藏。';
    }
  });
  function renderSaved() {
    const target = $('#saved-list');
    if (!target) return;
    const saved = readSaved().map(slug=>catalog.find(p=>p.slug===slug)).filter(Boolean);
    const fragment = document.createDocumentFragment();
    if (saved.length) {
      const list = element('ul','archive-list');
      for (const p of saved) {
        const li = element('li','saved-row');
        const link = element('a','archive-row');
        link.href = postURL(p);
        const time = element('time','',p.date.slice(5).replace('-','.'));
        time.dateTime = p.date;
        link.append(time,element('span','',p.title),element('small','',p.category));
        const button = element('button','secondary','移出收藏');
        button.type = 'button';
        button.setAttribute('aria-label',`移出收藏：${p.title}`);
        button.addEventListener('click',()=>{
          if (toggle(p.slug,$('[data-saved-status]'))) {
            renderSaved();
            (target.querySelector('button') || target.querySelector('a'))?.focus();
          }
        });
        li.append(link,button);
        list.append(li);
      }
      fragment.append(list);
    } else {
      const box = element('section','empty');
      const link = element('a','text-link','去归档挑一篇');
      link.href = `${base}archive.html`;
      box.append(element('h2','','收藏夹还是空的'),element('p','','打开喜欢的文章，点击作者旁边的「收藏文章」。'),link);
      fragment.append(box);
    }
    const message = element('p','sr');
    message.dataset.savedStatus = '';
    message.setAttribute('role','status');
    fragment.append(message);
    target.replaceChildren(fragment);
  }
  function syncSaved() { updateBookmark(); renderSaved(); }
  window.addEventListener('storage',e=>{ if (e.key === storageKey || e.key === null) syncSaved(); });
  window.addEventListener('pageshow',syncSaved);
  syncSaved();
})();
