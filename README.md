# 像素与词 · haer

haer 的个人博客与 Web 程序设计课程作品集，整理计算机视觉、多模态学习和 Web 实践。个人简介、项目与一页简历共用一份公开资料。

[在线主页](https://3200816890.github.io/margin-notes/) · [博客文章](https://3200816890.github.io/margin-notes/blog.html) · [项目作品](https://3200816890.github.io/margin-notes/projects.html) · [学习笔记](https://3200816890.github.io/margin-notes/notes.html) · [一页简历 PDF](https://3200816890.github.io/margin-notes/assets/resume.pdf)

## 五个入口

| 入口 | 可以做什么 |
| --- | --- |
| 首页 / 关于我 | 认识作者与兴趣，从 GitHub 联系或查看公开作品。在图像分块实验中切换块大小，点击图像或用方向键观察对应局部。 |
| 博客文章 | 按分类和标签组合筛选。标签链接可直接分享，浏览器后退可以回到上一次筛选。日常观察栏目收录读书与随笔。 |
| 项目与作品 | 查看「约个时间」和「像素与词」各自的问题、方法与结果，进入真实演示和源码。 |
| 学习笔记 | 阅读 ViT 和 CLIP 论文笔记、图像轴转换技术总结与照片裁剪记录。笔记附原文或官方文档，资料栏汇总常用来源。 |
| 简历 | 在线阅读或下载单页 A4 PDF，内含项目演示、代码、学习方向与 GitHub 联系入口。 |

页头提供全文搜索，页脚可打开归档、浏览器本机收藏和 RSS。初始文章包含用于课程展示的原创内容与编排日期。论文条目是对公开论文的学习笔记。

## 本地运行

在本目录使用 Node.js 20 或以上版本运行。构建只用内置模块。

~~~sh
node preview.cjs
~~~

打开 `http://127.0.0.1:4173/`。按 Ctrl+C 可停止预览。只生成静态页面可执行 `node build.cjs`，输出在 `dist/`。静态页面可以离线阅读，使用本地 HTTP 预览可以在相同来源下演示收藏与草稿。

## 更新文章和个人资料

1. 在「写作台」选择博客文章或学习笔记，填写标题、分类与正文。标签用逗号分隔，摘要选填。预览随输入更新，刷新可恢复本机草稿。
2. 导出 .md 文件，通过写作台的 GitHub 入口上传到 `content/` 并提交到 `main`。GitHub Actions 会构建页面、全文索引、归档和 RSS 并发布到 GitHub Pages。更新旧稿时保留原文件名即可保留阅读链接。
3. Markdown 文件顶部需要 `title`、`date`、`category`、`summary`。`kind` 取 `article` 或 `note`，旧稿省略时归入博客文章；`tags` 选填。导入导出会保留这些字段。原始 HTML 会转义。
4. 在 `portfolio.json` 修改姓名、已公开联系方式、项目或简历经历。邮箱和 Scholar 均可选，有实际值才会显示。编辑公开资料后运行 `node export-resume.cjs`，检查新生成的 `assets/resume.pdf`，把资料和 PDF 一起提交。导出使用已安装的 Chrome 或 Edge，也可用 `CHROME_PATH` 指定浏览器，然后用 `node preview.cjs` 预览。
5. 写作台的单篇草稿和文章收藏存在当前浏览器。导出 Markdown 后可以跨设备继续写作。

## 课堂展示（约三分钟）

1. 打开首页，介绍署名与兴趣。先请观众猜图块边长减半会发生什么，再把 32 px 切换为 16 px，结果从 7 × 7 的 49 块变为 14 × 14 的 196 块。点击不同位置，对照右侧局部。
2. 打开「项目作品」，用「约个时间」的三个小段说明真实问题、计算方式和可验证结果。两个按钮分别打开在线作品和源码。
3. 浏览「学习笔记」，筛选「论文阅读」和「ViT」，点进原文笔记。用 Ctrl+K（Mac 使用 ⌘K）搜索「分钟数」可以找到正文匹配的日程文章。
4. 进入「简历」下载一页 PDF。需要展示内容维护时，进入写作台添加一条带标签的笔记，刷新后恢复，再导出 .md。

## 技术与答辩

| 老师可能会问 | 回答要点 |
| --- | --- |
| 用了哪些技术？ | HTML5 构建导航、文章、表单和原生搜索弹窗，CSS Grid、Flexbox、媒体查询和打印样式处理不同屏幕及 A4 版面。原生 JavaScript 负责交互与本机存储，Node.js 构建静态网站，GitHub Actions 和 Pages 负责发布。 |
| 搜索与筛选有什么区别？ | 搜索同时匹配标题、正文、标签和作品资料，并优先显示标题匹配项。页面筛选取分类和当前标签的交集，把条件写进网址以便分享。 |
| 照片交互怎么算？ | 输入是真正缩放到 224 × 224 的图像。每边的块数为 224 除以块边长。点击位置换算成行列，放大镜按同一图像上的对应范围显示。这里只演示切块步骤。 |
| 论文笔记、作品与简历怎样维护？ | 笔记和博客共用 Markdown 解析及索引，通过 kind 区分。作品与简历复用结构化资料，PDF 使用简历页面的打印样式导出。 |
| 新稿怎样公开？ | localStorage 保存本机草稿，提交到 GitHub 后才触发公开构建。RSS 使用静态 XML 和文章的永久链接，阅读器可以订阅。 |

## 主要源码与素材

- `build.cjs` 生成各页面、站内索引与 RSS。`portfolio.cjs` 和 `portfolio.json` 管理个人资料、作品、简历和学习入口。
- `assets/site.js`、`assets/portfolio.js` 和 `assets/editor.js` 分别处理通用功能、图像实验与筛选、写作台。`assets/markdown.js` 是前后端共享的解析器。
- `assets/site.css` 和 `assets/portfolio.css` 提供响应式排版与简历打印样式。
- Chelsea 照片由 Stefan van der Walt 以 CC0 发布，本项目将其中心裁剪并缩放至 224 × 224。[scikit-image 照片说明](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.chelsea)
- 论文资料来自作者公开的原文。[ViT](https://arxiv.org/abs/2010.11929) · [CLIP](https://proceedings.mlr.press/v139/radford21a.html)
