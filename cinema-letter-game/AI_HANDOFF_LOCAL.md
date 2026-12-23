# 光影来信 · 交接文档（整理归档版 2026-12-16）

> 本文档面向继续执行的 AI / 窗口。旧版按时间倒序堆叠了六轮改版记录，已压缩进底部「历史归档」；顶部只保留**当前真实状态**。每完成一步请更新「当前进度」。

## 项目一句话

尹正粉丝向互动网站小游戏「光影来信」：一幅挂着的电影拼贴画框里藏着 **10 封署着角色名的信**，玩家依次拆信、答对角色名，答对谁画里谁淡出，10 封全寄到后进入「最佳收信人奖」终幕。核心理念来自「寄信不颁奖」：不评、不比，只有一个收信人。

## 技术栈与运行

- React 19 + TypeScript + Vite 8 + Tailwind CSS v4（`@tailwindcss/vite`）
- 依赖：`npx -y pnpm@9 install`（或 `npm install`；本机 pnpm 不在 PATH）
- 启动：`npx vite`，端口 **5175**，打开 http://localhost:5175
- 类型检查：`npx tsc --noEmit`
- Node 20+（本机 v22.22.2 OK）

## 玩法（当前版本：猜角色 10 封）

- 状态机：`GameStatus = "intro" | "reading" | "finale"`（App.tsx 顶部）。无倒计时、无胜负、答错无限重试，纯叙事体验。
- **clues 数组**（App.tsx，10 项）：顺序 = 角色叙事线：袁华、苏三省、高酋、陆离、商细蕊、李家辉、周欢歌、金啸天、小岛幸夫、孙宇强（「最后一封 · 半米也很好」收尾）。每项 `id/key/x/y/label/quiz{question,options,answer,correctNote,wrongNote,letterLine}`。
  - 答案全是角色名 3 选 1；干扰项全部用尹正其他作品角色（不用 10 个主角色互为干扰）
  - 陆离**不用「翻白眼」梗**（用户明确要求），用桦城雨夜/信念崩塌的人物内核
  - 10 句 `letterLine` 连起来是一篇小散文，finale 逐行点亮（delay 公式 `1.4 + i*0.5s`）
- **揭幕机制**：`castLayers` 12 层，每层带 `char` key；`revealedChars = new Set(delivered.map(d => d.key))`。答对谁，映射同一 char 的图层一起淡出（商细蕊 2 张、孙宇强 2 张都成对消隐）。样式 `.cast-layer.is-revealed { opacity: 0; blur(3px) }`，0.8s 过渡。
- 一封一封解锁：同一时刻只有当前封的光点 `is-current` 可点，已送达的信显示信封图标。答对后反馈 1.5 秒，再解锁下一封；全部答完进 finale。
- 终幕 finale：大标题 + 尹正人物升起动画 + 金色飘带 + 颁奖词逐行点亮 + 落款「第1届 · 给电影人的情书 · 收信人奖 / by shubai」+「再读一遍」按钮。

## 画框对齐（2026-12-16 修复，重要）

用户反馈「全黑的区域对不上，下面和左侧有空余」后，用 **Figma 节点真值 CSV**（868:3719-3730）做了精确对齐：

1. `.painting` 加 `aspect-ratio: 4028/1840`（Figma 画框内容区真值，用户指定），去掉 `height: 100%`；`.painting-frame` 移除 `aspect-ratio: 4062/1925`。内容盒比例锁定后，`object-fit: cover` 不再随视口宽度漂移裁切，图层百分比在任何宽度下都 1:1 对应底图。
2. 12 个图层定位类全部按 CSV 换算成 **4028×1840** 百分比重写（index.css `/* 12 个角色图层坐标 */` 一节）。孙宇强1 保留 `rotate(3.44deg)`。
3. CSV 原值：周欢歌(2135,152,1978,732) 商细蕊2(447,112,1584,908) 苏三省(93,112,490,1189) 孙宇强1(153.4,712,1646,1141,3.44°) 陆离(305,316,1656,793) 商细蕊(1723,112,1187,754) 袁华(305,768,1763,1071) 高酋(1341,1011,690,828) 孙宇强3(1905,929,742,914) 李家辉(2031,316,1898,814) 金啸天(2094,867,1858,960) 小岛幸夫(1946,827,1718,1039)。周欢歌 x+width=4113 略超 4096（0.4% 溢出，可接受）。
4. 注意：Figma AI 导出版（`C:\Users\zhangfan\Pictures\鹅\头像\cinema-letter-game\`）的 CSS 里图层值和本项目旧值**一样是近似值**。对齐问题只能靠 CSV 修，不能从那边再拷。素材本身两边已完全一致（`public/assets` 同步过，12 张角色抠图 PNG + 2 条挂链 SVG 都在）。
5. 10 个光点坐标已核对，全部落在对应角色图层框内，无需调整。

## 底图对齐（2026-12-16 第二轮，最终修复，用户已确认）

第一轮修完后用户仍反馈「顶部有坐标偏移」。排查链条（结论已用 PIL 逐一验证）：

1. 底图 PNG 实测 4096×1885 RGBA，**无透明边**（alpha bbox = 全图）
2. 12 张角色抠图 PNG 宽高比与 CSV 框**全部一致**（PNG 是 CSV 框的 1.25~1.72 倍等比放大，cover 不会裁切错位），图层素材没问题
3. **真正的错位源头**：Figma 里底图框真值是 **(591, 511) 3822×1685**（外层 frame 原点），相对内容区 (471, 391) 偏移 +120,+120，且**小于内容区**（3822×1685 < 4028×1840）。Figma 里底图根本不铺满画框，是个缩进去的独立框（角色图层溢出底图摆放）；此前网页一直把底图当整个画框，底图被拉大、和图层错位
4. **修复**：`.collage-clip` 从 `inset: 0` 改为 Figma 真值百分比：`left 2.9783% / top 6.5217% / width 94.8868% / height 91.5761%`（= (120,120,3822,1685) 映射到 4028×1840）。底图在小框内 `object-fit: cover` 居中（同 Figma 默认填充），12 个图层保持内容区基准
5. 中间试过 `object-position: 50% 0` 和 `object-fit: fill` 都不对。偏移不是裁切方向问题，是容器框位置本身错了。**改坐标基准前先问用户要 Figma 真值，别用居中假设推算**

## 布局（新版单列舞台）

`.stage` flex 单列（width min(100%,1080px)）；`.gallery-column` aspect-ratio 4918/2614 + padding-top 7.95%；`.painting-frame` width 82.6% + padding clamp(13px,1.6vw,25px)；挂链 top:0 高 16%（left 24.4% / right 20.8%）；移动端断点 620px。finale 用独立的 `.finale-stage`。

## 改动入口速查

| 想改什么 | 去哪改 |
|---|---|
| 题目/选项/答对答错文案/颁奖词行 | `src/App.tsx` 的 `clues` 数组 |
| 光点位置 | `clues` 每项的 `x/y`（百分比，需落在对应角色图层框内） |
| 图层几何 | `src/index.css`「12 个角色图层坐标」一节（基准 4096×1885） |
| 开场弹窗/画框 caption 文案 | App.tsx intro 弹窗 + gallery-caption 三元表达式 |
| 揭幕节奏/答题反馈时长 | App.tsx `answerClue` 里的 `1500ms` setTimeout |
| finale 逐行点亮节奏 | App.tsx 内联 `animationDelay`（`1.4 + i*0.5`） |

## 当前进度

- [x] 源码迁移 + 配置重写（脱离 Figma Make，独立 Vite 项目）
- [x] 玩法从 v2 尹正问答改到 v3 纯叙事节奏，再改到 v4 猜角色 10 封全覆盖（孙宇强两封合并为一封）
- [x] Figma AI 新版素材 + castLayers 揭幕同步
- [x] 文案全面重写（读信感 + 尹正语气）
- [x] 画框布局同步新版单列舞台
- [x] 图层坐标按 Figma CSV 精确对齐 + `.painting` 比例锁定（2026-12-16 第一轮）
- [x] 底图框对齐修复：`.collage-clip` 按 Figma 真值 (120,120,3822,1685) 定位（2026-12-16 第二轮，用户已确认对齐 OK）
- [x] build / 打包（2026-12-16：`npx vite build` 通过，`tsc --noEmit` 零错误；dist/ 共 49MB，含 79 个 assets 文件，JS 233KB/gzip 75KB、CSS 20.7KB/gzip 6.2KB，素材全在本地无外链）
- [x] 部署 GitHub Pages（2026-12-17 上线）：https://shubai-lab.github.io/counting-game/cinema-letter-game/ 。gh-pages 分支只放构建产物；往那边推时只 add dist 内容
- [x] 手机横板适配（2026-12-17）：竖屏窄视口整页 CSS rotate(90deg) 旋转，无提示；弹窗限高 750px 超高可滑；终幕由旋转容器内部接管滚动
- [x] 文案清理（2026-12-17）：全文去破折号与装饰 emoji，箭头写成文字（collab 57801314）；答对答错语气词（～/啦/哦）与界面图标（→ ✉ ✦ ↻ ✔ ✘）属刻意设计，保留
- [x] 渲染性能修复（2026-12-17，collab 4fe1b788）：见下节
- [x] 二次加固（2026-12-17，collab d2fe6edf / gh-pages af698367）：开场弹窗预解码全量素材 + cast-layer 合成器层提升，见下节
- [x] 细节四连（2026-12-17，collab 739e3497 / gh-pages 7c456714）：题干固定 15px、答对自动关闭 1500→900ms、终幕移除「最佳收信人奖」大标题（.finale-title 样式一并删除，寄信不颁奖更彻底）、暗角滚动黑线修复（.game-shell::after 改 fixed；旋转布局覆盖为三段式渐变——上下贴滚动起终点、左右全程，滚动中途上下无暗角属预期取舍）。验证线上版本：看 index.html 引用 JS hash 是否为 `C3cZkFgm`
- [x] 终幕人物/名字放大（2026-12-17，collab 621f4c5f / gh-pages 052b4454）：人物图 min(420px,74vw)→min(630px,100vw)、名字 clamp(26~36px)→clamp(39~54px)、移动端两套断点同步放大（340→510 / 300→450）。配套把两张终幕 WebP 从 1200px 重导为 1500px 宽（57KB+235KB），避免 630px 显示时发虚。线上版本 JS hash `CVzpAOZ1`
- [x] 安卓触摸滚动兜底（2026-12-17，collab 4137455f / gh-pages 563ec8ea）：安卓 Chromium 在 rotate(90deg) 容器内嵌套 overflow 滚动有已知缺陷，弹窗手势命中却不滚（用户朋友安卓机反馈无法滑动弹窗；iOS 正常）。App.tsx 加 touchmove 兜底：只对安卓触屏启用（UA 门控，iOS 零变化）；touchmove 之间原生 scrollTop 未动则判定失效，把设备横向位移换算成 scrollTop（页面旋转 90°，滚动轴向=设备横轴）；原生滚动恢复工作自动让位。线上版本 JS hash `Dja7mNtJ`
- [x] 小红书小工具打包链（2026-12-18~21，collab 87ede17f）：独立 `vite.minitool.config.ts`（base `./`、内联单文件约束），产物 `dist-minitool/` → `cinema-letter-minitool.zip`；Chrome 61 兼容回退（无 aspect-ratio 用 padding-top 基线，见各组件 CSS 注释）。审计脚本 `python -I .claude/skills/minitool-zip-builder/scripts/audit_artifact.py`（仓库根运行）。zip 已打包成功并上传小红书（590KB）
- [x] 小红书端问题弹窗不居中修复（2026-12-21，collab 6545ff0e）：竖屏旋转断点下 `.modal-backdrop` 误写 `display: block`，block 流里 `margin: auto` 垂直方向计算为 0 → 弹窗贴顶。改回 `flex` 恢复垂直居中
- [x] 开场正文一句话强制单行（2026-12-21，collab dd3e74fc）：`clamp` 字号自适应窄屏，防小红书容器内换行破坏版式
- [x] TEXT_CONTENT.md 文案文档化（collab 0b8a02a4）：10 封信文案 + 终幕颁奖词抽成独立文档
- [x] 终幕获奖者图替换（2026-12-21，collab fff960d5 / 双线重建 + zip 重打包 + 双审计 PASS）：新图 4918×2614 缩至 1500×796 转 webp（54KB）覆盖 `assets/d5a0c15c68cf2670.webp`，画布比例与飘带图（c3725f53beb9f5d2.webp）保持一致以维持重叠对齐
- [x] 终幕图黑遮罩清除（2026-12-22）：d5a0c15c68cf2670.webp 顶部 rows 20~280 有素材导出遗留的孤立暗色半透明像素（alpha 1~180 & RGB max<50，与实体距离>3px，共 26,086 个）显形为「黑色遮罩」。已用 numpy+PIL 脚本清除（solid 实体像素零损伤、画布尺寸不变、底部正常羽化边保留），数据+视觉双验证通过
- [x] 终幕标题与人物间大空行修复（2026-12-22，CSS 几何方案）：根因=两张终幕图画布顶部 0~13%（rows 0~103）固有透明区被 `.finale-person-wrap` 的 padding-top 53.15% 撑出视觉空行。实测该区只有 alpha≤1 的噪声像素（飘带 faint 首行 row 104、人物 solid 首行 row 132）。修法：画框比例 4918/2614 → **4918/2274**（padding-top 46.24%），`.finale-person`/`.finale-ribbon` 改为 `left:0; bottom:0; width:100%` 去掉 object-fit:contain（图片按画布比例自然高、顶部透明区探出框外不可见，两图同几何重叠对齐不变）；`.person-halo` top 4% → -10.34%（画布坐标换算）。双线 build + 双 audit PASS + zip 重打包 587KB 完成
- [x] 终幕移除边缘暗角（2026-12-23，collab 944ef30d / gh-pages 08818ac5）：用户反馈「黑遮罩还在」——实为 `.game-shell::after` 全站影院暗角（inset box-shadow，旋转布局下为三段式渐变），罩在人物图四周大量透明画布区上显形为黑色遮罩。修法：App.tsx 给 `.game-shell` 按状态加 `is-finale` 类，index.css 新增 `.game-shell.is-finale::after { content: none }`（基线）与 `background: none`（旋转断点覆盖），终幕不渲染暗角，画框页暗角保留。双 audit PASS，zip 重打包 587KB。线上版本 JS hash `OCpc34-Y`
- [x] minitool zip 白名单过滤（2026-12-23）：小红书上传报「不支持的文件类型 .gitattributes」（dist-minitool 里被 vite build 拷入的 LFS 标记文件）。重打包脚本改为按平台白名单扩展名过滤（jpg/css/aac/gif/svg/png/js/webp/wav/woff/mp4/mp3/jpeg/json/html/woff2/m4a），zip 现 26 文件 587KB，audit PASS。**以后重打 zip 都要走这个过滤，别整目录打包**

## 二次加固（2026-12-17，针对用户手机复测到的「遮罩全消失 3 秒 / 终幕 3~5 秒才出现」）

用户复测的数字与旧版构建精确吻合（3s≈旧终幕动画链、5s≈旧逐行公式），大概率是手机缓存旧版；但为堵旧版可能的漏网根因，加了两层保险：

1. **素材预解码**（App.tsx 开场弹窗挂载的 useEffect）：底图 + 12 张角色层 + 终幕两图全部 `new Image()` + `decode()`。手机上「已下载 ≠ 已解码」，首次答题才补栅格化会整批卡几秒；趁用户读开场文案的空档提前解码掉。
2. **`.cast-layer` 加 `will-change: opacity`**（index.css）：竖屏下整页躺在 `rotate(90deg)` 容器里，opacity 过渡若不独立成层，iOS 会把整个旋转容器的已栅格化缓存整块丢弃重画，正是「全部遮罩消失 → 3 秒后恢复」的形态。

已部署：gh-pages af698367（index-BQJL-M4x.js / index-BoonJNww.css）。验证新版本是否生效：看线上 index.html 引用的 JS hash 是否为 `BQJL-M4x`。

## 渲染性能修复（2026-12-17，用户手机实测反馈）

用户反馈四个现象：①打开后油画呈全遮罩态 ②答第一封后全部遮罩消失变全显示 ③约 3 秒后才恢复正确遮罩 ④终幕人物约 3 秒才出现、文本约 5 秒才刷新。根因与修法：

1. ①②③ 同源：`.cast-layer` 揭幕过渡原来同时跑 `opacity + filter: blur(3px)`。手机 GPU 碰 filter 动画要整层重栅格化，一答对触发整批图层变化，合成器把已画好图层全丢，等解码/重栅格化完成才恢复。修法：过渡只留 `opacity`，揭幕感不变（index.css `.cast-layer`）。
2. ④ 前半：终幕人物图要等 React 渲染 DOM 后才开始下载，又叠了 0.6s 动画延迟。修法：index.html 加 `<link rel="prefetch">` 预取两张终幕图（注意 href 必须带 vite base 前缀 `/counting-game/cinema-letter-game/assets/`，和运行时 asset() 一致）；人物动画 delay 去掉。
3. ④ 后半：颁奖词逐行点亮原 0.5s/行，10 行落款要等 8 秒。收紧为 0.28s/行（App.tsx 内联 animationDelay 公式 `1.0 + i*0.28`），「再读一遍」按钮 5s 改 3s。
4. 素材瘦身：12 张角色 PNG 原宽 2100~3100px，等比缩到 1500px；底图/终幕/幕布 WebP 重压。素材总重约 690KB 降到 393KB。原图备份在项目外 `cinema-letter-game-original-assets/`。
5. 弹窗遮罩一帧裸画框（用户更早反馈）：`.modal-backdrop` 带 backdrop-filter 的元素做 opacity 入场动画时 blur 被合成器丢弃。修法：遮罩不做入场动画，直接以最终态出现（collab 083e5f3a）。

## 终幕两图几何真值（2026-12-22 分析，改空行时用）

- 两张终幕图共用画布比例 4918×2614（ratio 1.882），当前网页版 1500×796，**必须保持重叠对齐，不能单独裁图**
- 人物图 d5a0c15c68cf2670.webp：实体 solid rows 132~795（顶部 0~16.6% 为固有透明区）、内容中心 X 35.0%；已清除顶部孤立暗色 veil（rows<500 且距实体>3px）
- 飘带图 c3725f53beb9f5d2.webp：rows 41~103 只有 alpha≤1 噪声像素（不可见），faint 渐变从 row 104（13.0%）起、solid rows 172~640、内容中心 X 68.6%
- veil 判定标准：alpha∈[1,180] & RGB max<50（半透明暗色）；实体 solid：alpha>200
- **空行已修**：`.finale-person-wrap` 框高现为画布 87%（比例 4918/2274），两图 bottom 锚定上探 13%（全透明）。若将来换终幕图，新图顶部 13% 内必须无可见内容，否则要重算框比例

## 可能的坑

- `pnpm` 不在 PATH，用 `npx -y pnpm@9` 或 `npm`
- 停 dev server：用后台任务管理方式停（`taskkill //F //IM node.exe` 会误杀其他 node）
- 不要从 Figma AI 版再拷 CSS 图层值，那边也是近似值，CSV 才是真值
- 素材全部在 `public/assets/`，无外链
- 图像分析用普通 `python`（有 Pillow 12.3.0 + numpy，无 scipy）；`python -I` 找不到 PIL。/tmp 路径 Windows Python 打不开，临时文件放仓库根用相对路径，**修完要清理**

## 历史归档（压缩版，详细过程见 git/对话记录）

1. **迁移**：从 `cinema-letter-game-ai-share`（Figma Make 导出）复制 src/public/config，弃用 vite.config.ts 和 index.html 的 Figma 依赖，重写为独立项目。
2. **v2 问答版（12-15）**：45s 倒计时 + 5 道尹正问答，答错 -5s。
3. **v3 纯叙事版（12-15）**：去掉计时器/胜负，改 `intro/reading/finale` 状态机，一封一封解锁，终幕颁奖词。
4. **Figma AI 新版审阅（12-16）**：Frame 5170/5171 双屏版，castLayers 拼片揭幕是其核心特色；差异表和缺失素材清单当时已整理。
5. **v5 素材+揭幕同步（12-16）**：拷齐 29 个缺失素材，移植 castLayers（revealAt 计数联动 delivered 进度），挂链换两条不同 SVG。
6. **v4 猜角色版（12-16）**：clues 从 5 封扩到 10 封，答案全角色名，揭幕改 `char` key 按角色消隐（商细蕊/孙宇强两张图层成对淡出），光点重排到角色位置，孙宇强「半米也很好」挪到最后收尾。陆离不用白眼梗。
7. **对齐修复（12-16）**：见上文「画框对齐」一节。

最后更新：2026-12-22（黑遮罩清除 + 终幕空行 CSS 修复均已完成，构建/审计/zip 均过，待 commit push）
