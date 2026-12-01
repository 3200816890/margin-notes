'use strict';
(() => {
  const md = window.NotebookMarkdown;
  const form = document.querySelector('#editor-form');
  const status = document.querySelector('#save-state');
  const preview = document.querySelector('#editor-preview');
  const fields = Object.fromEntries(['title','category','date','summary','body','kind','tags'].map(k=>[k,document.querySelector('#edit-'+k)]));
  const key = 'margin-notes:draft:v1';
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  fields.date.value = date;
  let slug = '', timer, dirty = false;
  function readForm() {
    return Object.fromEntries(Object.entries(fields).map(([k,input])=>[k,input.value]));
  }
  function setForm(value) {
    for (const [k,input] of Object.entries(fields)) {
      if (typeof value[k] === 'string') input.value = value[k];
    }
  }
  function draw() {
    const p = readForm();
    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = [p.kind === 'note' ? '学习笔记' : '博客文章', p.category, ...md.tagList(p.tags).map(t=>'#'+t), p.date].filter(Boolean).join(' · ');
    const title = document.createElement('h2');
    title.className = 'preview-title';
    title.textContent = p.title.trim() || '文章标题';
    const lead = document.createElement('p');
    lead.className = 'preview-summary';
    lead.textContent = p.summary;
    const body = document.createElement('div');
    body.className = 'prose';
    if (p.body.trim()) body.innerHTML = md.render(p.body).html;
    else body.textContent = '输入正文后，这里会显示排版效果。';
    preview.replaceChildren(meta,title,lead,body);
  }
  function getSlug() {
    if (!slug) {
      const id = new Uint8Array(5);
      crypto.getRandomValues(id);
      slug='note-'+(fields.date.value || date).replaceAll('-','')+'-'+Array.from(id,n=>n.toString(16).padStart(2,'0')).join('');
    }
    return slug;
  }
  function save() {
    clearTimeout(timer);
    if (!dirty) return true;
    try {
      localStorage.setItem(key,JSON.stringify({slug:getSlug(),...readForm()}));
      dirty = false;
      status.textContent = '草稿已保存到本机';
      return true;
    } catch {
      status.textContent = '本机未能保存，请导出 Markdown 备份。';
      return false;
    }
  }
  function readDraft() {
    const stored = localStorage.getItem(key);
    if (!stored) return;
    const value = JSON.parse(stored);
    if (!value || typeof value !== 'object' || typeof value.body !== 'string') throw new Error();
    setForm({kind:'article',tags:'',...value});
    slug = typeof value.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug) ? value.slug : '';
    status.textContent = '已恢复本机草稿';
  }
  try { readDraft(); } catch { status.textContent = '本机草稿无法读取，可导入已备份的 Markdown。'; }
  draw();
  form.addEventListener('input',event=>{
    if (!Object.values(fields).includes(event.target)) return;
    dirty = true;
    status.textContent = '正在保存草稿…';
    draw();
    clearTimeout(timer);
    timer=setTimeout(save,250);
  });
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') save(); });
  window.addEventListener('storage',event=>{
    if (event.key !== key || !event.newValue || dirty) return;
    try { readDraft(); draw(); } catch { status.textContent = '另一页的草稿无法读取。'; }
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const post = readForm();
    for (const k of ['title','category','body']) {
      if (post[k].trim()) continue;
      status.textContent = '请填写标题、分类和正文。';
      fields[k].focus();
      return;
    }
    if (!md.validDate(post.date)) { status.textContent='请填写有效的文章日期。'; fields.date.focus(); return; }
    const saved = save();
    const blob = new Blob([md.serialize(post)],{type:'text/markdown;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url; a.download=getSlug()+'.md'; document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    status.textContent = saved ? '已导出 Markdown 文件' : '已导出文件，本机草稿未能保存。';
  });
  const uploader = document.querySelector('#import-file');
  uploader.addEventListener('change',async()=>{
    const file = uploader.files?.[0];
    uploader.value = '';
    if (!file) return;
    try {
      const raw = (await file.text()).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
      if (!raw.trim()) throw new Error('文件内容为空。');
      const name = file.name.replace(/\.(md|markdown)$/i,'');
      let post;
      if (raw.startsWith('---\n')) post = md.parseFile(raw);
      else {
        const heading = raw.match(/^# (.+)(?:\n+|$)/);
        post = {title:heading?.[1] || name,category:'日常观察',kind:'article',tags:'',date,summary:'',body:heading ? raw.slice(heading[0].length) : raw};
      }
      if ((fields.title.value.trim() || fields.body.value.trim()) && !confirm('用导入的文章替换当前草稿？如需保留，请先导出当前草稿。')) return;
      slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ? name : '';
      setForm(post);
      dirty=true; draw();
      if (save()) status.textContent = '文章已导入并保存到本机';
    } catch (err) { status.textContent = `导入失败。${err.message}`; }
  });
  document.querySelector('#new-draft').addEventListener('click',()=>{
    if ((fields.title.value.trim() || fields.body.value.trim()) && !confirm('开始新文章并替换本机草稿？如需保留，请先导出当前草稿。')) return;
    setForm({title:'',kind:'article',tags:'',category:'日常观察',date,summary:'',body:''});
    slug=''; dirty=true; draw(); save(); fields.title.focus();
  });
})();
