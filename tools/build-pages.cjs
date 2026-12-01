const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const crypto=require('node:crypto');
const versioned=file=>file+'?v='+crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex').slice(0,12);
const mapConfig=JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'assets/data/visitor-map.json'),'utf8'))).replace(/</g,String.fromCharCode(92)+'u003c');
const moduleConfig=JSON.stringify(require('../assets/js/site-modules.js').validateConfig(JSON.parse(fs.readFileSync(path.join(root,'assets/data/site-modules.json'),'utf8')))).replace(/</g,String.fromCharCode(92)+'u003c');
const loadingGuard=fs.readFileSync(path.join(root,'assets/js/loading-guard.js'),'utf8');
const pages=[['index','home','AI4Health @ Hunan University','湖南大学 AI4Health 课题组：人工智能驱动的药物发现、生物医药基础模型与计算生物学研究。'],['People','people','People · AI4Health','认识 AI4Health 课题组的导师、访问教师、博士后与研究生。'],['Publication','publications','Publications · AI4Health','按年份、研究方向和关键词检索 AI4Health 的论文、原文与代码。'],['News','news','News · AI4Health','AI4Health 研究进展、学术交流与团队动态。'],['Research','research','Research · AI4Health','AI4Health 科研方向、项目与学术荣誉。'],['Openings','openings','Openings · AI4Health','欢迎加入 AI4Health，探索人工智能与生命科学。'],['OtherStu','alumni','Alumni · AI4Health','AI4Health 校友与毕业生去向。']];
for(const[file,page,title,description]of pages){fs.writeFileSync(path.join(root,file+'.html'),`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#174878">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <title>${title}</title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" as="image" href="images/brand/ai4health-logo-transparent.png" fetchpriority="high">
  <link rel="preload" as="image" href="images/brand/world-land.svg">
  <script type="application/json" id="visitor-map-config">${mapConfig}</script>
  <script type="application/json" id="site-modules-config">${moduleConfig}</script>
${page==='home'?'  <link rel="preload" as="image" href="images/brand/slogan.png" fetchpriority="high">':''}
  <link rel="stylesheet" href="${versioned('assets/css/site.css')}">
  <link rel="stylesheet" href="${versioned('assets/css/blue-refresh.css')}">
  <link rel="stylesheet" href="${versioned('assets/css/visitor-map.css')}">
  <link rel="stylesheet" href="${versioned('assets/css/loading.css')}">
  <link rel="stylesheet" href="${versioned('assets/css/refinements.css')}">
  <link rel="stylesheet" href="${versioned('assets/css/site-modules.css')}">
${page==='people'?'  <link rel="stylesheet" href="'+versioned('assets/css/people-directory.css')+'">':''}
  <script>try{document.documentElement.dataset.theme=localStorage.getItem('biohai-theme')||'light'}catch{}</script>
  <script defer src="${versioned('assets/js/vendor/vue.global.prod.js')}"></script>
  <script defer src="${versioned('assets/js/lab-pages.js')}"></script>
  <script defer src="${versioned('assets/js/visitor-map.js')}"></script>
${page==='people'?'  <script defer src="'+versioned('assets/js/student-cohorts.js')+'"></script>':''}
${page==='people'?'  <script defer src="'+versioned('assets/js/member-photo.js')+'"></script>':''}
  <script defer src="${versioned('assets/js/site-modules.js')}"></script>
  <script defer src="${versioned('assets/js/site.js')}"></script>
</head>
<body data-page="${page}">
  <div class="site-loader" id="site-loader" role="status" aria-live="polite" aria-label="正在加载页面">
    <div class="site-loader-content">
      <img class="site-loader-logo" src="images/brand/ai4health-logo-transparent.png" alt="AI4Health — Hunan University" width="1983" height="793" fetchpriority="high">
      <svg class="site-loader-dna" viewBox="0 0 200 64" aria-hidden="true">
        <g><line style="--bond:0" x1="20" y1="18" x2="20" y2="46"/><line style="--bond:1" x1="40" y1="21" x2="40" y2="43"/><line style="--bond:2" x1="60" y1="32" x2="60" y2="32"/><line style="--bond:3" x1="80" y1="21" x2="80" y2="43"/><line style="--bond:4" x1="100" y1="18" x2="100" y2="46"/><line style="--bond:5" x1="120" y1="21" x2="120" y2="43"/><line style="--bond:6" x1="140" y1="32" x2="140" y2="32"/><line style="--bond:7" x1="160" y1="21" x2="160" y2="43"/><line style="--bond:8" x1="180" y1="18" x2="180" y2="46"/></g>
        <path class="strand-blue" d="M20 18C60 18 60 46 100 46S140 18 180 18"/>
        <path class="strand-green" d="M20 46C60 46 60 18 100 18S140 46 180 46"/>
      </svg>
      <p class="site-loader-caption"><span>正在载入内容</span></p>
      <div class="loading-recovery" id="loading-recovery" hidden><p>网络响应较慢，你可以继续等待或重新加载</p><button type="button" id="loading-retry">重新加载</button></div>
    </div>
  </div>
  <script>${loadingGuard}</script>
  <div id="app" aria-busy="true"></div>
  <noscript><style>#site-loader{display:none}</style><main class="wrap content-section"><h1>${title}</h1><p>${description}</p><p>请启用 JavaScript 以使用论文筛选和成员目录。</p><a href="https://csee.hnu.edu.cn/people/zengxiangxiang">访问教师主页获取研究成果</a></main></noscript>
</body>
</html>
`);}
console.log('Generated '+pages.length+' static entry pages.');
