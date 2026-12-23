# 光影来信 · 交接文档（整理归档版 2026-12-23）

> 本文档面向继续执行的 AI / 窗口。旧版按时间倒序堆叠了多轮改版记录，已压缩进底部「历史归档」；顶部只保留**当前真实状态**与**待办**。每完成一步请更新「当前状态」，过程细节写完即归档。

## 项目一句话

尹正粉丝向互动网站小游戏「光影来信」：一幅挂着的电影拼贴画框里藏着 **10 封署着角色名的信**，玩家依次拆信、答对角色名，答对谁画里谁淡出，10 封全寄到后进入「最佳收信人奖」终幕。核心理念来自「寄信不颁奖」：不评、不比，只有一个收信人。

## 技术栈与运行

- React 19 + TypeScript + Vite 8 + Tailwind CSS v4（`@tailwindcss/vite`）
- 依赖：`npx -y pnpm@9 install`（或 `npm install`；本机 pnpm 不在 PATH）
- 启动：`npx vite`，端口 **5175**，打开 http://localhost:5175
- 类型检查：`npx tsc --noEmit`
- Node 20+（本机 v22.22.2 OK）
- **双构建线**：
  - 网页：`npx vite build` → `dist/` → GitHub Pages（gh-pages 分支只放构建产物，推时只 add dist 内容）
  - 小红书：`npx vite build --config vite.minitool.config.ts` → `dist-minitool/` → `cinema-letter-minitool.zip`
- **zip 审计**：`python -I .claude/skills/minitool-zip-builder/scripts/audit_artifact.py <path>`（须在仓库根运行）
- **zip 打包铁律：永远按平台白名单扩展名过滤**（jpg/css/aac/gif/svg/png/js/webp/wav/woff/mp4/mp3/jpeg/json/html/woff2/m4a），别整目录打包——曾因 vite build 拷入 `.gitattributes` 被平台拒收
- gh-pages 部署用 worktree：`git worktree add ../tmp-gh-pages origin/gh-pages`（实际路径 `C:/Users/zhangfan/tmp-gh-pages`），部署后 `git worktree remove --force` 清理

## 玩法（当前版本：猜角色 10 封）

- 状态机：`GameStatus = "intro" | "reading" | "finale"`（App.tsx 顶部）。无倒计时、无胜负、答错无限重试，纯叙事体验。
- **clues 数组**（App.tsx，10 项）：顺序 = 角色叙事线：袁华、苏三省、高酋、陆离、商细蕊、李家辉、周欢歌、金啸天、小岛幸夫、孙宇强（「最后一封 · 半米也很好」收尾）。
  - 答案全是角色名 3 选 1；干扰项全部用尹正其他作品角色（不用 10 个主角色互为干扰）
  - 陆离**不用「翻白眼」梗**（用户明确要求），用桦城雨夜/信念崩塌的人物内核
  - 10 句 `letterLine` 连起来是一篇小散文，finale 逐行点亮
- **揭幕机制**：`castLayers` 12 层，每层带 `char` key；`revealedChars = new Set(delivered.map(d => d.key))`。答对谁，映射同一 char 的图层一起淡出（商细蕊 2 张、孙宇强 2 张都成对消隐）。样式 `.cast-layer.is-revealed { opacity: 0 }`（过渡只留 opacity，不碰 filter，防手机 GPU 重栅格化），0.8s。
- 一封一封解锁：同一时刻只有当前封的光点 `is-current` 可点，已送达的信显示信封图标。答对后反馈 900ms，再解锁下一封；全部答完进 finale。
- 终幕 finale：kicker + 尹正人物升起动画 + 金色飘带 + 颁奖词逐行点亮（`1.0 + i*0.28`）+ 落款 + 「再读一遍」按钮（3s 后出现）。**无大标题**（「最佳收信人奖」大标题已删，寄信不颁奖更彻底）。终幕下 `.game-shell` 挂 `is-finale` 类，影院暗角不渲染。

## 改动入口速查

| 想改什么 | 去哪改 |
|---|---|
| 题目/选项/答对答错文案/颁奖词行 | `src/App.tsx` 的 `clues` 数组（文案文档版见 `TEXT_CONTENT.md`） |
| 光点位置 | `clues` 每项的 `x/y`（百分比，需落在对应角色图层框内） |
| 图层几何 | `src/index.css`「12 个角色图层坐标」一节（基准 4028×1840 内容区） |
| 开场弹窗/画框 caption 文案 | App.tsx intro 弹窗 + gallery-caption 三元表达式 |
| 揭幕节奏/答题反馈时长 | App.tsx `answerClue` 里的 `900ms` setTimeout |
| finale 逐行点亮节奏 | App.tsx 内联 `animationDelay`（`1.0 + i*0.28`） |

## 当前状态（2026-12-23）

- **网页线**：线上 https://shubai-lab.github.io/counting-game/cinema-letter-game/ ，gh-pages 08818ac5，JS hash `OCpc34-Y`。终幕最新态：图黑遮罩清除 + 标题人物空行修复 + 边缘暗角移除，均已上线。
- **小红书线**：zip 26 文件 587KB，白名单过滤 + audit PASS，最新版尚未上传平台（暗角移除版）。
- **待用户操作**：重新上传 zip 到小红书。
- 全部已交付工作见底部「历史归档」12-17 ~ 12-23 各条。

## 进行中 · 待修（小红书端预览反馈，根因未定）

用户在小红书容器里预览后反馈两点（网页版正常）：

1. **人物和标题之间距离比网页宽**。疑点方向：
   - `.finale-person-wrap` 外层 `width: min(630px, 100vw)`——vw 按整个视口算，小红书内嵌 webview 容器比视口窄时画框偏大 → 间距偏大；若确认可把 `100vw` 改 `100%`（相对父容器 `.finale-stage`）
   - 竖屏旋转布局里 100vh/100svh 在 Chrome 61 回退 vh 的计算基准差异
2. **人物阴影没了**（「把我们人物的阴影还回来」）。已查明：
   - CSS 层面无丢失：`.finale-person` 的 `filter: drop-shadow(25px 24px 16px rgba(0,0,0,0.42))` 与 `.finale-ribbon` 的 `drop-shadow(0 12px 10px rgba(29,6,0,0.38))` 在源码和两个构建产物里都完整存在
   - 图像层面：图内脚下阴影基本完好（贴体阴影 2,357px 全在，rows 600~799 每 25 行段只丢 32~83 个）；头部区丢失的 8,955px 是距实体>3px 的孤立 veil（黑遮罩清除的目标，预期删除）
   - 真因待查：疑为 Chrome 61 webview 对 filter 的支持/渲染差异，或容器缩放导致 drop-shadow 视觉变淡。下一步可考虑加大 drop-shadow 参数或改用图内烘焙阴影
   - 对照图：`shadow-compare.png`（左原图右当前 webp，深棕红底衬阴影像素）

## 关键真值（改图/改几何前必读）

### 终幕两图几何（2026-12-22/23 实测，最重要的真值）

- 两张终幕图共用画布比例 **4918×2614**（网页版 1500×796），**必须重叠对齐，不能单独裁图**
- `.finale-person-wrap` 框高 = 画布 87%（`padding-top: 46.24%` 基线 / `aspect-ratio: 4918/2274`），图片 `left:0; bottom:0; width:100%` 底部锚定，顶部 13% 固有透明区探出框外不可见
- 画布顶部 rows 0~103 全透明（飘带 faint 首行 row 104、人物 solid 首行 row 132）；**若将来换终幕图，新图顶部 13% 内必须无可见内容，否则要重算框比例**
- `.person-halo` 定位 `top:-10.34%`（画布坐标换算，别动）
- 人物图 d5a0c15c68cf2670.webp 已清除顶部孤立暗色 veil（alpha 1~180 & RGB max<50 & 距实体>3px，共 26,086px）；veil 判定标准与清除脚本思路见历史归档 12-22 条

### 画框对齐（2026-12-16 定版，勿再动）

- `.painting` aspect-ratio **4028/1840**（Figma 画框内容区真值）；12 个图层定位按 Figma 节点 CSV 真值换算成百分比（index.css「12 个角色图层坐标」一节）
- `.collage-clip` 按 Figma 真值定位：`left 2.9783% / top 6.5217% / width 94.8868% / height 91.5761%`（= (120,120,3822,1685) 映射到 4028×1840）。Figma 里底图不铺满画框，是个缩进去的独立框
- **对齐问题只能靠 CSV 真值修，不能从 Figma AI 导出版拷 CSS**（那边也是近似值）；改坐标基准前先问用户要 Figma 真值，别用居中假设推算
- 10 个光点坐标已核对，全部落在对应角色图层框内

### 小红书容器（Chrome 61）兼容要点

- 无 `aspect-ratio`：所有比例框先写 `padding-top` 百分比基线，`aspect-ratio` 作渐进增强
- 无 `:focus-visible`、无 `dvh/svh`（回退 `vh`）、无 `align-content: safe center`
- 竖屏旋转布局：`@media (max-width: 620px) and (orientation: portrait)` 下 `.game-shell` 整体 `rotate(90deg)`，`transform-origin: 0 0`，100vh/100svh 做宽；旋转断点内终幕画框 `width: min(510px, 93%)`
- 安卓 Chromium 在 rotate 容器内嵌套 overflow 滚动有已知缺陷：App.tsx 有 UA 门控的 touchmove 兜底（只对安卓触屏启用，iOS 零变化）
- 弹窗：`.modal-backdrop` 必须保持 `flex`（block 流里 margin:auto 垂直算 0 会贴顶）；带 backdrop-filter 的遮罩不做入场动画

### 渲染性能铁律（2026-12-17 踩坑总结）

- `.cast-layer` 揭幕过渡**只动 opacity，不动 filter**——手机 GPU 碰 filter 动画整层重栅格化
- 终幕图靠 `index.html` 的 `<link rel="prefetch">` 预取（href 必须带 vite base 前缀 `/counting-game/cinema-letter-game/assets/`）；开场弹窗挂载的 useEffect 里全量素材 `new Image() + decode()` 预解码
- `.cast-layer` 有 `will-change: opacity`（防 iOS 丢弃旋转容器栅格缓存）
- 素材瘦身定版：角色层 1500px 宽，全部在 `public/assets/`，无外链；原图备份在项目外 `cinema-letter-game-original-assets/`

## 可能的坑

- `pnpm` 不在 PATH，用 `npx -y pnpm@9` 或 `npm`
- 停 dev server：用后台任务管理方式停（`taskkill //F //IM node.exe` 会误杀其他 node）
- 图像分析用普通 `python`（有 Pillow 12.3.0 + numpy，无 scipy）；`python -I` 找不到 PIL，只用于 audit 脚本
- Windows Python 打不开 `/tmp` 路径，传 `C:/...` 形式；临时文件放仓库根用相对路径，**修完要清理**
- 验证线上版本是否更新：看线上 index.html 引用的 JS hash

## 历史归档（压缩版，详细过程见 git/对话记录）

1. **迁移**（12-15 前后）：从 `cinema-letter-game-ai-share`（Figma Make 导出）复制 src/public/config，重写为独立 Vite 项目。
2. **玩法迭代**：v2 问答版（45s 倒计时 5 题）→ v3 纯叙事版（intro/reading/finale 状态机）→ v4 猜角色 10 封（答案全角色名，char key 按角色消隐，陆离不用白眼梗，孙宇强「半米也很好」收尾）→ v5 素材+揭幕同步（拷齐 29 个缺失素材，castLayers 移植）。
3. **画框对齐两轮**（12-16，collab 见 git）：第一轮 `.painting` 锁 4028/1840 + 12 图层按 CSV 百分比重写；第二轮发现真错位源头——Figma 底图框是缩进独立框 (591,511) 3822×1685，`.collage-clip` 按 (120,120,3822,1685) 定位修复，用户确认对齐 OK。
4. **首次部署 + 手机横板适配**（12-17）：gh-pages 上线；竖屏窄视口整页 rotate(90deg)，弹窗限高可滑，终幕由旋转容器内部接管滚动。
5. **文案清理**（12-17，collab 57801314）：全文去破折号与装饰 emoji，箭头写文字；语气词与界面图标属刻意设计保留。
6. **渲染性能修复**（12-17，collab 4fe1b788/083e5f3a）：cast-layer 过渡去掉 blur、终幕图 prefetch + 动画 delay 移除、逐行点亮 0.5→0.28s/行、素材 690KB→393KB 瘦身、遮罩不做入场动画。根因分析见「渲染性能铁律」。
7. **二次加固**（12-17，collab d2fe6edf / gh-pages af698367）：开场弹窗预解码全量素材 + cast-layer will-change，堵「遮罩全消失 3 秒/终幕 3~5 秒」旧版漏网根因。
8. **细节四连**（12-17，collab 739e3497）：题干固定 15px、答对自动关闭 1500→900ms、终幕删大标题、暗角滚动黑线修复（::after 改 fixed，旋转布局三段式渐变）。
9. **终幕人物/名字放大**（12-17，collab 621f4c5f）：人物 min(630px,100vw)、名字 clamp(39~54px)、终幕 WebP 1200→1500px 重导。
10. **安卓触摸滚动兜底**（12-17，collab 4137455f）：安卓 rotate 容器内 overflow 滚动失效，加 UA 门控 touchmove 兜底（iOS 不动）。
11. **小红书小工具打包链**（12-18~21，collab 87ede17f）：独立 vite.minitool.config.ts（base `./`、内联单文件约束）、Chrome 61 回退、audit 脚本，zip 590KB 首次上传成功。
12. **小红书弹窗不居中修复**（12-21，collab 6545ff0e）：旋转断点 `.modal-backdrop` 误写 display:block 贴顶，改回 flex。
13. **开场正文单行**（12-21，collab dd3e74fc）：clamp 字号自适应窄屏防换行。
14. **文案文档化**（collab 0b8a02a4）：TEXT_CONTENT.md。
15. **终幕获奖者图替换**（12-21，collab fff960d5）：新图 4918×2614 缩 1500×796 webp 54KB，画布比例与飘带图一致保持重叠对齐。
16. **终幕图黑遮罩清除**（12-22）：numpy+PIL 脚本清除顶部 26,086 个孤立暗色半透明像素（判定：alpha 1~180 & RGB max<50 & 距实体>3px），solid 零损伤、底部羽化边保留，数据+视觉双验证。
17. **终幕空行修复**（12-22，CSS 几何方案）：根因=画布顶部 0~13% 固有透明区被 padding-top 53.15% 撑出空行；框比例改 4918/2274（46.24%）、图改 left:0/bottom:0/width:100% 去 object-fit、halo top -10.34%。详见「终幕两图几何」。
18. **终幕边缘暗角移除**（12-23，collab 944ef30d / gh-pages 08818ac5）：用户反馈「黑遮罩还在」实为 `.game-shell::after` 全站影院暗角罩在透明画布区显形；App.tsx 按状态加 `is-finale` 类，终幕 `content:none`（基线）/`background:none`（旋转断点），画框页暗角保留。
19. **zip 白名单过滤**（12-23，collab 27730157）：`.gitattributes` 被 vite build 拷入 dist-minitool 致平台拒收；重打包脚本按白名单扩展名过滤，26 文件 587KB audit PASS。铁律已写入顶部「技术栈与运行」。

最后更新：2026-12-23（归档整理：12-17~12-23 全部交付压入历史归档；进行中小红书两问题单列「待修」）
