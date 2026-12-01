# AI4Health @ Hunan University

湖南大学 BioHAI / AI4Health 实验室网站。静态 HTML 入口、Vue 3.5.24 本地运行库、CSS 响应式布局，直接兼容 GitHub Pages；不需要安装依赖或执行前端构建。

## 本地运行

### 本地内容管理（推荐日常维护）

Windows 双击仓库中的 **`启动内容管理.cmd`**；Mac 双击 **`启动内容管理.command`**。也可以在仓库目录运行：

```sh
npm run admin
```

浏览器打开 **`http://127.0.0.1:8001/`**。只需要本机已有 Node.js 和 Git，不需要安装 npm 依赖或配置 GitHub token。Mac 首次若提示没有执行权限，在终端运行 `chmod +x 启动内容管理.command`，也可直接使用上面的 npm 命令。

1. 在左侧选择 **团队成员 / 研究论文 / 奖励与荣誉**，搜索已有记录进行修改，或点击“新增”。
2. 填写表单并上传 JPG、PNG、WebP 图片。成员照片支持最大 50 MB，上传时自动压缩为网站照片和轻量预览；电脑中的原文件不变。论文、荣誉仍保留上传的高清原图（最大 15 MB），并生成轻量预览。未保存的上传只暂存在本机。
3. 点击 **保存到本地**，或 **保存并预览**。预览窗口支持电脑和手机宽度，也可在新窗口打开。
4. 检查后点击 **一键发布**：校验内容 → Git 提交 → 推送 `main` → 等待 GitHub Pages 部署。界面显示真实的发布进度和结果，失败时保留本地内容。

教师资料会自动同步到 People 与 Openings；学生按学位、年份归类，人数自动更新。论文的来源、现有指标和同步识别信息会保留；CCF / IF 需填写已核实的来源。荣誉卡片使用自动生成的预览，点击查看高清图片。

发布沿用本机 Git 凭据管理器中的 GitHub 登录，账号需要 `BioHAI/BioHAI.github.io` 写入权限。使用代理时，在“连接设置”填写代理地址（如本机实际使用的 `http://127.0.0.1:7897`）。界面不收集或保存 GitHub 密码、token。首次 Git 提交需要已配置 `user.name`、`user.email`。

保存前会自动备份受影响的数据到 **`.local-admin/backups/`**；上传暂存、代理设置与发布记录也都在 `.local-admin/`，已加入 Git 忽略列表。备份用于必要时手动恢复，不会进入公开网站。两处同时编辑或外部脚本修改数据时，会提示刷新，避免覆盖新内容。

一键发布只处理管理界面维护的数据、上传图片和生成页面；发现其他未提交的代码改动、远端未同步更新、分支或仓库不符时会停止并说明原因。不会强制推送或自动合并冲突。

管理服务仅监听 `127.0.0.1`，带本机会话、请求来源与写入校验。`tools/admin/` 不进入 GitHub Pages 发布包，线上访问不到管理入口。测试命令为 `npm run test:admin`。

### 从后台增加前台模块

工作台可以查看内容数量、待发布文件，并控制页面底部的“交流合作入口”和“访客地图”。原有成员、论文和荣誉录入方式不变。

1. 选择 **前台模块 → 新增模块**，从公告、图文卡片、资源链接、常见问答中选择一种。
2. 填写标题和内容，勾选一个或多个显示页面，选择“页面介绍下方”或“主要内容下方”。首页模块始终位于完整首屏之后。
3. 图文模块支持逐项上传配图，自动压缩至 320 KB 以内；每个列表模块最多 12 项，可以调整条目顺序。编辑区的即时预览与前台使用相同组件。
4. 新模块默认隐藏。**保存并预览** 可以在本机临时查看隐藏模块，正式页面仍遵守显示开关；开启“在前台显示”并保存，再点击一键发布才会展示到线上。
5. 列表支持按页面和显示状态筛选、上下移动、复制、隐藏和移除。复制产生隐藏副本；移除前会备份原内容。同一页面、同一位置的模块按列表顺序排列。

模块配置保存在 `assets/data/site-modules.json`。发布时构建脚本将配置嵌入七个入口页面，无需新增运行时接口或数据库；本机预览会读取最新保存的配置。线上不会多等待一次模块配置网络请求。链接支持完整 http/https 地址、`mailto:` 和现有站内页面，例如 `People.html`、`Openings.html`；正文为纯文本，不支持嵌入脚本或任意 HTML。隐藏只是展示状态，公开仓库中的内容并非私密草稿。

当前可组合这四种模块。需要在线报名、账号登录等带服务端的新业务功能时，仍需单独开发与接入。模块测试：`npm run test:modules`；保存、冲突保护、图片和发布测试：`npm run test:admin`。

### 照片自动压缩

成员照片在浏览器本地按比例缩放，不裁切、不拉伸、不放大小图。网站照片最大 960 × 1200 像素、目标上限 180 KB；列表预览最大 360 × 450 像素、目标上限 40 KB。算法优先选择较高画质，通过质量二分搜索满足体积限制；超过限制时逐步缩小尺寸。优先输出 WebP，不支持 WebP 编码的浏览器自动使用 JPEG。上传后会显示压缩前后大小，服务端还会检查体积，防止未经压缩的大照片进入发布包。

历史照片可使用 `python tools/compress-portraits.py` 检查，再用 `python tools/compress-portraits.py --apply` 批量优化（需要 Python 与 Pillow）。脚本先备份原图和相关数据，更新公开引用后移走旧大图，备份保存在 `.local-admin/backups/photos-*/`，重复执行不会再次压缩已达标照片。日常从管理界面上传照片无需安装 Python。

压缩测试：`npm run test:admin`；批量迁移与真实图片编码测试：`python -B tools/test_compress_portraits.py`。

### 仅预览网站

安装 Node.js 18 或更新版本后，在仓库目录运行：

```sh
npm run dev
```

打开 `http://127.0.0.1:8000/`。修改代码或数据后刷新浏览器。若端口已占用，可以直接打开现有服务，或设置 `PORT` 使用其他端口。

```sh
npm run check
```

检查论文去重、元数据、图片和页面资源路径及 JavaScript 语法。无需 `npm install`。

## 页面与维护

| 页面 | 内容 |
| --- | --- |
| `index.html` | 论文主图画廊，年份 / 方向 / 出版类型筛选、搜索、排序和分页 |
| `People.html` | 导师介绍与成员名录；学生独立按博士 / 硕士、入学年份筛选，支持姓名与邮箱搜索 |
| `Publication.html` | 按年份整理的论文条目、搜索、筛选和分页 |
| `News.html` | 研究进展、原站奖项与团队活动 |
| `Research.html` | 研究方向、项目与荣誉 |
| `Openings.html` | 导师招生计划、申请步骤与课题组培养介绍 |
| `OtherStu.html` | 原站校友去向 |

- 共享组件及交互：`assets/js/site.js`。
- 共享设计、深浅主题和响应式样式：`assets/css/site.css`。
- 浅色导航、蓝色配色、统一阅读字号、Manrope / Noto Sans SC 字体和新版专题页样式：`assets/css/blue-refresh.css`。
- Research / Openings 组件：`assets/js/lab-pages.js`；内容及来源为 `assets/data/lab-content.json`。招生名额应按导师主页逐项核对，不自动滚动年份。
- 论文数据：`assets/data/publications.json`；新增记录需使用唯一 `id`，补齐标题、年份、作者、期刊 / 会议和可核实来源。
- 成员数据：`assets/data/people.json`。类别为 `faculty`、`visiting`、`postdoc`、`phd`、`master`；保留原站入学年份，不根据年份推断毕业状态。
- 封面来源：`assets/data/figure-sources.json`；记录原图地址、原文页面，PDF 提取图另含页码与裁剪区域。所有论文均显示在首页与 Publication；缺图记录使用期刊 / 会议与年份的文字封面，找到原始 Figure 1 后自动替换。
- 静态页面标题、描述等入口模板：`tools/build-pages.cjs`。调整后运行 `npm run build:pages`；发布打包也会自动重建入口，为 CSS / JavaScript 附加内容版本号，避免浏览器缓存旧代码。
- 初始化加载画面：`assets/css/loading.css` 与入口模板中的 `site-loader`。使用现有 Logo 和 SVG DNA 动画，页面初始化结束即淡出，不添加等待时长；初始化失败也会退出加载层，减少动态效果模式显示静态版本。
- 导航、页脚和加载画面使用 `images/brand/ai4health-logo-transparent.png`（带透明通道的 PNG，并非 SVG）；原白底文件 `ai4health-logo.png` 保留作为源文件。
- News 荣誉卡片使用 `images/news/award-previews/` 中的 WebP 预览，点击后才加载高清原图。新增荣誉后运行 `python tools/optimize-news-images.py` 生成预览（需要 Pillow），保留 `image_file` 原始文件路径。

筛选条件保存在当前 URL，分享或刷新后可以恢复。主图使用原图比例完整显示；成员照片保持固定尺寸。手机端提供折叠导航、单列研究卡片和双列成员卡片。支持键盘操作、原生对话框焦点管理与减少动态效果偏好。

## 自动同步 Latest research

来源为[曾湘祥教授官方主页](https://csee.hnu.edu.cn/people/zengxiangxiang)的编号论文列表，默认同步 2025 年起的记录。日期范围、标题别名及导入上限在 `assets/data/research-sync-config.json` 配置。脚本使用 Node.js 与系统自带的 `curl`，不需要 API key 或安装 npm 依赖。

```sh
npm run sync:research:check  # 只预览变化，不写文件
npm run sync:research        # 同步本地论文数据与可定位的原始 Figure 1
npm run research:watch       # 持续运行，每 6 小时自动同步一次
npm run test:research        # 验证新增导入、去重、错误恢复和封面匹配
```

本地 watcher 需要进程保持运行；关闭后停止检查。可以通过 `SYNC_INTERVAL_HOURS` 调整间隔（1–168 小时）。如本机需要代理，使用标准的 `HTTPS_PROXY` 环境变量，不把本地代理地址写入同步脚本。

同步按标题和明确的别名去重，保留人工校正过的年份、标题、原文链接、已有封面及指标标签。新增论文先进入首页、年份筛选、搜索与分页；只在匹配到原文中的 Figure 1 时自动补图，不把网站 Logo、宣传图或相似论文的图片当作论文封面。Crossref / arXiv 匹配要求标题及作者一致，找不到原文时仍提供教师主页来源。当前已核实的 CCF 分类与带年份的 IF 从 `venue-metrics.json` 读取，不推测或自动升级指标。

教师主页不可访问、文章区结构改变或解析失败时，脚本返回失败，保留已有论文数据；GitHub 构建会中止，线上站点继续使用上一个成功版本。单次补图最多处理 12 条缺图记录，并设有时间预算；未完成的条目在下次运行继续尝试。工作流缓存保留已同步记录和封面，避免被仓库中的旧快照覆盖。同步报告在 `assets/data/research-sync-status.json`，不在页面显示维护日期。

### 线上自动更新

`.github/workflows/update-research.yml` 已准备好：每天北京时间 **08:23 左右**、手动运行或 `main` 更新时，同步论文 → 运行检查 → 打包 → 发布 GitHub Pages。同步结果进入部署产物，不创建机器人 commit，也不会推送数据改动。部署时将 GitHub Pages 发布源设置为 GitHub Actions。

首次发布时，到 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**，然后运行 **Sync research and publish website**。无需额外个人访问令牌。发布包只包含 HTML、公开资源与图片，不包含 Git 仓库、工具脚本和同步缓存。

GitHub 的计划任务可能延迟；公开仓库长期无活动时，GitHub 可能停用计划任务，可在 Actions 中重新启用。配置规则见 [GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)与[定时触发说明](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)。

## 世界访客地图

所有页面的页脚前提供世界地图区域，组件为 `assets/js/visitor-map.js`，样式为 `assets/css/visitor-map.css`，配置为 `assets/data/visitor-map.json`。

地图提供真实的放大、缩小和复位按钮，放大后可拖动查看。聚焦地图后支持加减键缩放、方向键平移和 Home 键复位。缩放范围为 100%–300%，复用当前访客分布图片，不重新请求统计图片；统计详情仍由标题旁的独立链接提供（如已配置）。

已根据用户提供的 MapMyVisitors 嵌入代码填入真实的 `d` 标识，并将 `enabled` 设置为 `true`。仅在正式域名 `biohai.github.io` 加载统计地图；正式部署后启用线上统计。在 `localhost` / `127.0.0.1` 继续仅显示本地地图预览，不加载第三方统计请求、不计入访问量。预览标记点代表湖南大学所在地，不是访客。

真实统计使用 [MapMyVisitors 官方图片嵌入](https://mapmyvisitors.com/learn/tools/add-visitor-map-html/)，复用用户脚本里的专属标识，采用官方支持的图片嵌入。以下是配置字段说明：

```json
{
  "enabled": true,
  "provider": "mapmyvisitors",
  "siteHosts": ["biohai.github.io"],
  "widgetKey": "这里填真实的 d 参数值",
  "statsUrl": "https://mapmyvisitors.com/web/这里填真实地图编号"
}
```

上面仅是字段说明，不能作为可用统计代码；实际配置文件已填入用户提供的真实 Key。用户未提供 `/web/...` 统计详情页地址，因此 `statsUrl` 暂时留空，不推测页面编号，地图也不显示错误的详情链接。以后拿到详情地址后补入即可，不影响地图计数。统计 Key 是用于网页嵌入的公开标识，不要把账户密码或管理令牌填进配置。更换正式域名时同时更新 `siteHosts` 并在服务商处配置对应网站。

本地预览、未列出的域名与无效配置不会加载追踪图片，避免测试访问混入正式数据。启用后，每个页面只加载一个地图图片，由服务商统计访问与大致地域，不与浏览器定位权限联动；短暂停留也可能计入，因此不使用滚动到页脚后才加载的懒加载方式。访问次数与独立访客的口径以服务商说明为准。正式地图按容器实际宽度请求浅蓝陆地、浅色海洋配色，避免放大服务商默认的 180px 缩略图，也避免缩小大图时让计数字体变得过小。每次页面加载只确定一次图片宽度，窗口调整不会触发额外统计请求。图片加载过程中显示本地陆地轮廓，加载失败时显示错误状态，不伪造访问量。配置会随入口页面一起发布，修改配置后运行 `npm run build:pages`；打包时也会自动同步，避免多一次网络读取。地图等待时保持底图和尺寸稳定，10 秒仍未响应会显示慢加载提示；实际失败后提供手动重试，不自动轮询，以免重复计数。`npm run test:visitors` 可验证加载、慢响应、重试及本地不计数等行为。[服务商隐私说明](https://mapmyvisitors.com/b/policy)列出了 IP、浏览器与页面信息的处理方式。

预览底图为 Natural Earth 1:110m 陆地数据，不含国家边界；[数据属于公开领域](https://www.naturalearthdata.com/about/terms-of-use/)。原始数据来自 [Natural Earth 官方维护仓库](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)，生成工具是 `tools/build-world-map.cjs`，产物为 `images/brand/world-land.svg`。

## 研究资料

2026-11-26 的资料整理见 `RESEARCH-SOURCES.md`。`tools/fetch-*.cjs`、`tools/update-publications.cjs` 和 PDF 工具为资料整理脚本，不在网站运行时执行；缓存保存在仓库外的 `../.research-cache/`。PDF 工具需要 `pdfplumber`、`pypdfium2` 和 Pillow。下载工具中的代理地址用于当前本地环境，迁移环境时请按实际网络调整。

Vue 的 MIT 许可保留在 `assets/js/vendor/VUE-LICENSE.txt`。原站模板许可及署名保留于 `LICENSE.txt`、`README.txt` 和页脚。论文图片版权归原作者及出版方所有。

`tools/optimize-images.py` 使用 Pillow 生成论文与照片的 WebP 缩略图，并写入数据的 `thumbnail` 字段；论文原图仍供放大预览。修改图片后可重新执行该脚本。

`tools/subset-chinese-font.py` 使用 FontTools 与 Brotli，从缓存的 Google Fonts 原始字体生成站内中文 WOFF2 子集；新增中文内容后可重新运行。网站预览不需要安装这些资料整理依赖。两款字体的 OFL 许可位于 `assets/fonts/`。
