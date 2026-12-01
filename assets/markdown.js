/* A shared, deliberately small Markdown format for posts and the live editor. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NotebookMarkdown = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const required = ['title', 'date', 'category', 'summary'];
  const fields = [...required, 'kind', 'tags'];
  const tagList = value => [...new Set(String(value || '').split(/[,，、]/u).map(t=>t.trim()).filter(Boolean))];
  function escape(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }
  function inline(value) {
    const pattern = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;
    let out = '', cursor = 0;
    for (const m of value.matchAll(pattern)) {
      out += escape(value.slice(cursor, m.index));
      if (m[1] !== undefined) out += `<code>${escape(m[1])}</code>`;
      else if (m[2] !== undefined) out += `<strong>${escape(m[2])}</strong>`;
      else if (/^(https?:\/\/|#[\w-]+$)/i.test(m[4])) out += `<a href="${escape(m[4])}">${escape(m[3])}</a>`;
      else out += escape(m[3]);
      cursor = m.index + m[0].length;
    }
    return out + escape(value.slice(cursor));
  }
  function render(markdown) {
    const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
    const blocks = [], headings = [], words = [];
    const special = /^(?:\s*$|#{1,3}\s|```|~~~|[-*]\s|>\s?)/;
    let i = 0;
    while (i < lines.length) {
      const line = lines[i++];
      if (!line.trim()) continue;
      if (/^(?:```|~~~)/.test(line)) {
        const fence = line.slice(0, 3);
        const code = [];
        while (i < lines.length && lines[i].trim() !== fence) code.push(lines[i++]);
        if (i < lines.length) i++;
        blocks.push(`<pre><code>${escape(code.join('\n'))}</code></pre>`);
        words.push(code.join(' '));
      } else if (/^#{1,3}\s/.test(line)) {
        const label = line.replace(/^#{1,3}\s+/, '');
        const level = line.startsWith('###') ? 'h3' : 'h2';
        const id = `section-${headings.length + 1}`;
        headings.push({ id, title: label });
        blocks.push(`<${level} id="${id}">${inline(label)}</${level}>`);
        words.push(label);
      } else if (/^[-*]\s/.test(line)) {
        const items = [line.slice(2)];
        while (i < lines.length && /^[-*]\s/.test(lines[i])) items.push(lines[i++].slice(2));
        blocks.push('<ul>' + items.map(item => `<li>${inline(item)}</li>`).join('') + '</ul>');
        words.push(...items);
      } else if (/^>/.test(line)) {
        const quote = [line.replace(/^>\s?/, '')];
        while (i < lines.length && /^>/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
        blocks.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`);
        words.push(...quote);
      } else {
        const para = [line.trim()];
        while (i < lines.length && !special.test(lines[i])) para.push(lines[i++].trim());
        blocks.push(`<p>${inline(para.join(' '))}</p>`);
        words.push(...para);
      }
    }
    const plain = words.join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '');
    return { html: blocks.join('\n'), headings, plain };
  }
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function parseFile(text) {
    const match = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/);
    if (!match) throw new Error('文件开头需要一段由两行 --- 包围的文章资料。');
    const meta = {kind:'article', tags:''};
    for (const line of match[1].split('\n')) {
      const pair = line.match(/^(\w+):\s*(.*)$/);
      if (!pair || !fields.includes(pair[1])) continue;
      meta[pair[1]] = pair[2].startsWith('"') ? JSON.parse(pair[2]) : pair[2].trim();
    }
    if (required.some(k => typeof meta[k] !== 'string') || !meta.title.trim() || !meta.category.trim() || !validDate(meta.date)) {
      throw new Error('请检查文章标题、分类、日期和摘要。日期格式为 YYYY-MM-DD。');
    }
    if (!['article','note'].includes(meta.kind) || typeof meta.tags !== 'string') throw new Error('请检查栏目和标签格式。');
    meta.tags = tagList(meta.tags).join(', ');
    const body = match[2].trim();
    if (!body) throw new Error('文章正文为空。');
    return { ...meta, body };
  }
  function serialize(post) {
    const values = {...post, kind:post.kind || 'article', tags:tagList(post.tags).join(', ')};
    const metadata = fields.map(key => `${key}: ${JSON.stringify(String(values[key] || ''))}`).join('\n');
    return `---\n${metadata}\n---\n\n${post.body.trim()}\n`;
  }
  return { escape, render, parseFile, serialize, validDate, tagList };
});
