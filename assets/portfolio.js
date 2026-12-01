'use strict';
(() => {
  for (const lab of document.querySelectorAll('[data-patch-lab]')) {
    const photo=lab.querySelector('.patch-photo');
    const zoom=lab.querySelector('.patch-zoom');
    const position=lab.querySelector('.patch-pos');
    const count=lab.querySelector('.patch-count');
    const buttons=[...lab.querySelectorAll('[data-size]')];
    let grid=7, col=3, row=2;
    function paint() {
      lab.style.setProperty('--col',col);
      lab.style.setProperty('--row',row);
      lab.style.setProperty('--grid',grid);
      zoom.style.backgroundPosition=`${100*col/(grid-1)}% ${100*row/(grid-1)}%`;
      position.textContent=`第 ${row+1} 行 · 第 ${col+1} 列`;
      photo.setAttribute('aria-label',`选择图块，当前第 ${row+1} 行、第 ${col+1} 列。使用方向键移动。`);
      count.textContent=`${grid} × ${grid} = ${grid*grid} 块`;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.size)*grid===224)));
    }
    for (const b of buttons) b.addEventListener('click',()=>{
      const next=224/Number(b.dataset.size);
      col=Math.floor((col+.5)/grid*next);
      row=Math.floor((row+.5)/grid*next);
      grid=next;
      paint();
    });
    photo.addEventListener('click',event=>{
      if (!event.detail) return;
      const rect=photo.getBoundingClientRect();
      col=Math.max(0,Math.min(grid-1,Math.floor((event.clientX-rect.left)/rect.width*grid)));
      row=Math.max(0,Math.min(grid-1,Math.floor((event.clientY-rect.top)/rect.height*grid)));
      paint();
    });
    const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    photo.addEventListener('keydown',event=>{
      if (!Object.hasOwn(moves,event.key)) return;
      event.preventDefault();
      const [x,y]=moves[event.key];
      col=Math.min(grid-1,Math.max(0,col+x));
      row=Math.min(grid-1,Math.max(0,row+y));
      paint();
    });
  }
  const demo = document.querySelector('#patch-preview');
  if (demo) {
    const link = document.querySelector('[data-open-demo]');
    link.addEventListener('click', event => {
      if (!demo.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      demo.showModal();
      demo.querySelector('.patch-photo').focus();
    });
    demo.querySelector('[data-close-demo]').addEventListener('click', () => demo.close());
    demo.addEventListener('close', () => link.focus());
  }
  const library=document.querySelector('[data-library]');
  if (!library) return;
  const category=library.querySelector('[data-by-category]');
  const tag=library.querySelector('[data-by-tag]');
  const clear=library.querySelector('[data-filter-clear]');
  const entries=[...library.querySelectorAll('[data-category]')].map(el=>({el,category:el.dataset.category,tags:JSON.parse(el.dataset.tags)}));
  function apply() {
    let matched=0;
    for (const entry of entries) {
      entry.el.hidden=Boolean(category.value && entry.category!==category.value || tag.value && !entry.tags.includes(tag.value));
      if (!entry.el.hidden) matched++;
    }
    library.querySelector('.library-count').textContent=`${matched} 篇`;
    library.querySelector('[data-no-matches]').hidden=matched!==0;
    clear.hidden=!category.value&&!tag.value;
  }
  function readURL() {
    const search=new URLSearchParams(location.search);
    category.value=search.get('category')||'';
    tag.value=search.get('tag')||'';
    apply();
  }
  function change() {
    const url=new URL(location.href);
    for (const [k,v] of [['category',category.value],['tag',tag.value]]) {
      if (v) url.searchParams.set(k,v);
      else url.searchParams.delete(k);
    }
    if (url.href!==location.href) {
      try { history.pushState(null,'',url); } catch { /* Local files still support filtering. */ }
    }
    apply();
  }
  clear.addEventListener('click',()=>{category.value='';tag.value='';change();category.focus();});
  category.addEventListener('change',change);
  tag.addEventListener('change',change);
  window.addEventListener('popstate',readURL);
  readURL();
})();
