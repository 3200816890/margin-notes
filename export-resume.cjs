/* Print the same resume readers see online. Only the maintainer needs Chrome. */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
require('./build.cjs');
const candidates = [
  process.env.CHROME_PATH,
  process.env.ProgramFiles && path.join(process.env.ProgramFiles,'Google/Chrome/Application/chrome.exe'),
  process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'
];
const chrome = candidates.find(p=>p && fs.existsSync(p));
if (!chrome) throw new Error('请安装 Chrome，或用 CHROME_PATH 指向基于 Chromium 的浏览器。');
const temporaryRoot = fs.realpathSync(os.tmpdir());
const job = fs.mkdtempSync(path.join(temporaryRoot,'pixels-words-print-'));
try {
  const pdf = path.join(job,'cv.pdf');
  const result = spawnSync(chrome,[
    '--headless','--disable-background-networking','--disable-extensions','--no-first-run',
    '--no-pdf-header-footer','--user-data-dir='+path.join(job,'profile'),'--print-to-pdf='+pdf,
    pathToFileURL(path.join(__dirname,'dist/resume.html')).href
  ],{timeout:45000,windowsHide:true,encoding:'utf8'});
  if (result.error || result.status!==0 || !fs.existsSync(pdf)) throw new Error('简历导出失败。'+(result.error?.message || result.stderr || ''));
  const data=fs.readFileSync(pdf);
  if (data.subarray(0,5).toString()!=='%PDF-') throw new Error('浏览器输出的文件不是 PDF。');
  fs.writeFileSync(path.join(__dirname,'assets/resume.pdf'),data);
  fs.writeFileSync(path.join(__dirname,'dist/assets/resume.pdf'),data);
  console.log('已从简历页面导出 assets/resume.pdf。');
} finally {
  const resolved = fs.realpathSync(job);
  if (path.dirname(resolved)===temporaryRoot && path.basename(resolved).startsWith('pixels-words-print-')) {
    fs.rmSync(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:150});
  }
}
