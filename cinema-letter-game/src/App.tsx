import { useEffect, useState } from "react";

type GameStatus = "intro" | "reading" | "finale";

type Quiz = {
  question: string;
  options: string[];
  answer: number;
  correctNote: string;
  wrongNote: string;
  letterLine: string;
};

type Clue = {
  id: number;
  /** 对应 castLayers 的角色 key，答对后该角色图层揭幕 */
  key: string;
  x: number;
  y: number;
  label: string;
  quiz: Quiz;
};

const clues: Clue[] = [
  {
    id: 1,
    key: "yuan-hua",
    x: 30,
    y: 71,
    label: "雪地里的那封信",
    quiz: {
      question:
        "十年前的第一封。区长家的儿子，一朝落魄出海打渔。每次他情绪要爆发，总有一首 BGM 抢先响起，下到今天都没停。这封信署着谁的名字？",
      options: ["周东海", "袁华", "大华哥"],
      answer: 1,
      correctNote: "答对啦～一剪梅一响，就是他来了。那场雪，下了快十年还没停！",
      wrongNote: "再想想～听到《一剪梅》该想起谁呢？",
      letterLine: "十三年前，有个演员的故事悄悄开始了，从雪地里那个少年讲起。",
    },
  },
  {
    id: 2,
    key: "su-sansheng",
    x: 8,
    y: 38,
    label: "雨夜里的那封信",
    quiz: {
      question:
        "他一出场自带雷雨 BGM。叛变而来的特工，阴狠、偏执、丧心病狂地帅，对姐姐却亲情极重。他说，要做别人拔不出来的眼中钉。他是？",
      options: ["承瑞贝勒", "苏三省", "苏哲"],
      answer: 1,
      correctNote: "没错～又疯又深情的反派，这封是雨夜写给他的。",
      wrongNote: "不对哦～提示：这位在《麻雀》里，是从军统叛变过去的。",
      letterLine: "有人把偏执活成了眼中钉，也把眼泪留给了雨夜。",
    },
  },
  {
    id: 3,
    key: "gao-qiu",
    x: 42,
    y: 77,
    label: "迷路的人的信",
    quiz: {
      question:
        "大内高手、汉王特使，高冷得不行的帅哥，实则是个路痴，撒花瓣、干呆萌小事，行走表情包。这封「迷路了」的信，是写给谁的？",
      options: ["山鸡", "乔慕渔", "高酋"],
      answer: 2,
      correctNote: "哈哈对～穿衣高冷，脱衣呆萌，不熟不伺候！",
      wrongNote: "再想想～这位可是会迷路的高手哦。",
      letterLine: "有人把高冷留给世界，把呆萌留给自己人。",
    },
  },
  {
    id: 4,
    key: "lu-li",
    x: 28,
    y: 39,
    label: "桦城雨夜里的那封信",
    quiz: {
      question:
        "桦城的雨一直在下。他是刑侦队长，天资出众却活得像没有情绪。父亲被指为凶手后信念崩塌，抓了一年又一年罪犯，还是问出「这个世界并没有变好，我这个警察有什么用」。这封信，写给谁？",
      options: ["傅子遇", "陆离", "包朗"],
      answer: 1,
      correctNote: "答对啦～雨还在下，但他骨子里守着的正义和善意没有变。",
      wrongNote: "再看看～提示：桦城的刑侦队长，和池震从仇敌变成唯一的知己。",
      letterLine: "有人在桦城的雨里怀疑过正义，却始终没有放开手。",
    },
  },
  {
    id: 5,
    key: "shang-xirui",
    x: 58,
    y: 27,
    label: "水云楼的那封信",
    quiz: {
      question:
        "民国北平的梨园魁首，台上是风华绝代的男旦，台下是抱着大肘子的干饭人。要戏不要命，粉丝见了都想喊一声「老板」。他是？",
      options: ["商细蕊", "唐僧", "素水"],
      answer: 0,
      correctNote: "商老板本人～台上贵妃，台下肘子，这封信他收下了！",
      wrongNote: "不对哦～提示：水云楼的班主，是唱旦角的那位。",
      letterLine: "有人要戏不要命，台上是贵妃，台下是干饭人。",
    },
  },
  {
    id: 6,
    key: "li-jiahui",
    x: 74,
    y: 39,
    label: "真话写成的信",
    quiz: {
      question:
        "一群电影人困在别墅里只想扬名立万，只有他想知道真相。前记者、编剧，因坚持真话被封杀，爬通风管道探案是他的高光。他是？",
      options: ["明浩", "托尼", "李家辉"],
      answer: 2,
      correctNote: "答对啦～打火机的微光里，他从来只说真话。",
      wrongNote: "再想想～「我既然张嘴就要说真话」是谁说的来着？",
      letterLine: "众人只想扬名立万，只有他，只想说真话。",
    },
  },
  {
    id: 7,
    key: "zhou-huange",
    x: 78,
    y: 28,
    label: "寄给大海的信",
    quiz: {
      question:
        "名字自带反差。总给别人带来热闹，自己却没能从海上回来。小镇摩托青年、车队大哥，浮夸爱吹牛，讲义气也欠外债。这封寄给大海的信，署着谁？",
      options: ["周欢歌", "杨十月", "艾青"],
      answer: 0,
      correctNote: "答对啦～欢歌一响，命运登场。大海记得那个少年。",
      wrongNote: "再猜猜～他可是《四海》里想搞酒吧的车队大哥。",
      letterLine: "有人把欢歌留在了海上，少年没有回来。",
    },
  },
  {
    id: 8,
    key: "jin-xiaotian",
    x: 75,
    y: 73,
    label: "戏台上的那封信",
    quiz: {
      question:
        "京剧花脸名角，专演楚霸王。被人顶替、一度颓唐，最后顶着大帅的枪，一字不改唱完了原版《霸王别姬》。这封戏台上的信，是写给谁的？",
      options: ["陈默", "金啸天", "商细蕊"],
      answer: 1,
      correctNote: "对啦～枪顶在头上也不改戏，这才是真霸王的气魄！",
      wrongNote: "不对哦～提示：这位是唱花脸的，和唱旦角的那位不是一个人。",
      letterLine: "枪顶在头上，一字不改，戏比天大。",
    },
  },
  {
    id: 9,
    key: "xiaodao-xingfu",
    x: 70,
    y: 73,
    label: "深渊寄来的信",
    quiz: {
      question:
        "最沉的一封。表面斯文温和的纪录片导演，讲究「客观记录」，实则把暴行说得文质彬彬。观众说：大鬼不吃人，把人送去给小鬼吃。他是？",
      options: ["威廉", "小岛幸夫", "万虎"],
      answer: 1,
      correctNote: "答对啦～这个角色他演完缓了很久，是「文明外壳下的恶」。",
      wrongNote: "再想想～这位是《反人类暴行》里的日本纪录片导演。",
      letterLine: "也有人把恶演得文质彬彬，提醒我们深渊的模样。",
    },
  },
  {
    id: 10,
    key: "sun-yuqiang-3",
    x: 56,
    y: 75,
    label: "最后一封 · 半米也很好",
    quiz: {
      question:
        "最后一封。还是那个副驾，只是戴上了眼镜、揣起了保温杯。大雾里他说：就算只开半米，你也开得很好。这封信，写给谁？",
      options: ["孙宇强", "十二少", "方俊生"],
      answer: 0,
      correctNote: "「半米也很好」～最后一封，稳稳寄到！",
      wrongNote: "再想想～张驰的老搭档，从第一部陪到了终章。",
      letterLine: "最后，还是那句话：就算只开半米，你也开得很好。",
    },
  },
];

// 角色抠图层：叠加在拼贴底图上，答对对应角色后该图层淡出揭幕
const castLayers = [
  { src: "02f29a6c41791f1c.png", className: "zhou-huange", char: "zhou-huange" },
  { src: "7ad3d441828ec681.png", className: "shang-xirui-2", char: "shang-xirui" },
  { src: "9a60589aa15f52a0.png", className: "su-sansheng", char: "su-sansheng" },
  { src: "1a42bc6c232780eb.png", className: "sun-yuqiang-1", char: "sun-yuqiang-3" },
  { src: "f920026776fd8bcd.png", className: "lu-li", char: "lu-li" },
  { src: "abf02158a224b41a.png", className: "shang-xirui", char: "shang-xirui" },
  { src: "d29d29c297332a97.png", className: "yuan-hua", char: "yuan-hua" },
  { src: "347c695212575951.png", className: "gao-qiu", char: "gao-qiu" },
  { src: "e1be08eb0737a7ba.png", className: "sun-yuqiang-3", char: "sun-yuqiang-3" },
  { src: "0eee2ccc0d0356c5.png", className: "li-jiahui", char: "li-jiahui" },
  { src: "2a4f50640ce3663b.png", className: "jin-xiaotian", char: "jin-xiaotian" },
  { src: "05c4ac8c55323f50.png", className: "xiaodao-xingfu", char: "xiaodao-xingfu" },
];

/** 拼接带 vite base 的素材绝对路径（直接写 "/assets/.." 会丢掉子目录前缀） */
const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;

export default function App() {
  const [status, setStatus] = useState<GameStatus>("intro");
  const [current, setCurrent] = useState(0);
  const [delivered, setDelivered] = useState<Clue[]>([]);
  const [activeClue, setActiveClue] = useState<Clue | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; note: string } | null>(null);

  useEffect(() => {
    if (status !== "finale") return;
    window.scrollTo({ top: 0 });
  }, [status]);

  // 开场弹窗期间把画框底图、12 张角色图层、终幕两张图统统预解码：
  // 手机上「已下载」不等于「已解码」，首答/进终幕时才补栅格化，
  // 会出现整批图层几秒不画的黑块。趁用户读开场文案的空档提前做掉。
  useEffect(() => {
    const sources = [
      "1cb621dbf9524df1.webp",
      ...castLayers.map((l) => l.src),
      "d5a0c15c68cf2670.webp",
      "c3725f53beb9f5d2.webp",
    ];
    for (const src of sources) {
      const img = new Image();
      img.src = asset(src);
      img.decode?.().catch(() => {});
    }
  }, []);

  // 安卓 Chromium 已知缺陷：竖屏旋转布局（.game-shell rotate(90deg)）下，
  // 弹窗内嵌套滚动条（.modal-backdrop / .game-card）触摸手势命中了却不滚动
  // （iOS Safari 由原生滚动接管，一切正常）。
  // 兜底：只对安卓触屏启用。touchmove 之间若原生 scrollTop 没动，说明原生
  // 滚动已失效，手动把设备横向位移换算成 scrollTop（页面被旋转 90°，滚动
  // 轴向对应设备的横轴）；原生滚动一旦在工作，scrollTop 自己会变，此兜底
  // 自动让位，不会双重滚动。iOS 走 UA 门控直接跳过，行为零变化。
  useEffect(() => {
    const isAndroidTouch = /android/i.test(navigator.userAgent) && "ontouchstart" in window;
    if (!isAndroidTouch) return;
    let scroller: HTMLElement | null = null;
    let lastX = 0;
    let lastY = 0;
    let lastTop = 0;
    let engaged = false;
    let accumulated = 0;
    const onTouchStart = (e: TouchEvent) => {
      scroller =
        e.target instanceof HTMLElement
          ? e.target.closest<HTMLElement>(".modal-backdrop, .game-card")
          : null;
      engaged = false;
      accumulated = 0;
      if (!scroller) return;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
      lastTop = scroller.scrollTop;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!scroller) return;
      const x = e.touches[0].clientX;
      const y = e.touches[0].clientY;
      const dX = x - lastX;
      const dY = y - lastY;
      lastX = x;
      lastY = y;
      if (!engaged) {
        if (scroller.scrollTop !== lastTop) {
          // 原生滚动正常工作，全程不插手
          lastTop = scroller.scrollTop;
          return;
        }
        accumulated += Math.abs(dX) + Math.abs(dY);
        if (accumulated < 4) return; // 过滤点按的轻微抖动
        engaged = true;
      }
      const before = scroller.scrollTop;
      // 旋转布局：设备横向 = 页面滚动轴向；万一在未旋转场景下失效，纵向兜底
      scroller.scrollTop += dX;
      if (scroller.scrollTop === before) scroller.scrollTop -= dY;
      if (scroller.scrollTop !== before) {
        lastTop = scroller.scrollTop;
        e.preventDefault();
      }
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  // 已送达的角色 key：答对谁，画里谁就淡出
  const revealedChars = new Set(delivered.map((d) => d.key));

  function startGame() {
    setDelivered([]);
    setCurrent(0);
    setActiveClue(null);
    setQuizFeedback(null);
    setStatus("reading");
  }

  // 跳过答题，直接带着全部十封信进入终幕
  function skipToFinale() {
    setDelivered([...clues]);
    setActiveClue(null);
    setQuizFeedback(null);
    setStatus("finale");
  }

  function openClue(clue: Clue) {
    if (status !== "reading" || activeClue) return;
    if (clue.id !== clues[current].id) return;
    setActiveClue(clue);
    setQuizFeedback(null);
  }

  function answerClue(optionIndex: number) {
    if (!activeClue) return;
    if (optionIndex === activeClue.quiz.answer) {
      const nextDelivered = [...delivered, activeClue];
      setDelivered(nextDelivered);
      setQuizFeedback({ ok: true, note: activeClue.quiz.correctNote });
      window.setTimeout(() => {
        setActiveClue(null);
        setQuizFeedback(null);
        if (nextDelivered.length === clues.length) {
          setStatus("finale");
        } else {
          setCurrent((c) => c + 1);
        }
      }, 900);
    } else {
      setQuizFeedback({ ok: false, note: activeClue.quiz.wrongNote });
    }
  }

  // 阅读阶段：只渲染已送达的 + 当前这封
  const visibleClues = clues.slice(0, Math.min(current + 1, clues.length));
  const currentClue = clues[current];

  return (
    <main className="game-shell">
      <div className="ambient-light" aria-hidden="true" />
      <div className="curtain curtain-left" aria-hidden="true" />
      <div className="curtain curtain-right" aria-hidden="true" />

      {status !== "finale" && (
        <>
          <header className="topbar">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              光影来信 · 互动篇
            </div>
            {status === "reading" && (
              <div className="game-stats" aria-live="polite">
                <div>
                  <small>来信进度</small>
                  <strong>
                    {delivered.length} / {clues.length}
                  </strong>
                </div>
                <span className="stats-divider" />
                <div>
                  <small>正在拆</small>
                  <strong>第 {current + 1} 封</strong>
                </div>
                <button className="skip-finale-btn" onClick={skipToFinale}>
                  直达终幕 →
                </button>
              </div>
            )}
          </header>

          <section className="stage" aria-label="拆开电影里的十封来信">
            <div className="gallery-column">
              <div className="hanging-chain chain-left" aria-hidden="true">
                <img src={asset("c3b3809d163749d7.svg")} alt="" />
              </div>
              <div className="hanging-chain chain-right" aria-hidden="true">
                <img src={asset("83625de5bcf2881b.svg")} alt="" />
              </div>

              <div className="painting-frame">
                <img className="frame-shadow" src={asset("f8beedd7eb071188.svg")} alt="" />
                <img className="frame-edge frame-top" src={asset("29666ed52774fc17.svg")} alt="" />
                <img className="frame-edge frame-right" src={asset("ed0bdc047808ef0a.svg")} alt="" />
                <img className="frame-edge frame-bottom" src={asset("1290a50083a412b6.svg")} alt="" />
                <img className="frame-edge frame-left" src={asset("c1b4b91bcff51296.svg")} alt="" />
                <div className="painting">
                  <div className="collage-clip">
                    <img
                      className="collage"
                      src={asset("1cb621dbf9524df1.webp")}
                      alt="由多部电影片段组成的暖色光影拼贴"
                    />
                  </div>
                  <div className="cast-collage" aria-hidden="true">
                    {castLayers.map((layer) => (
                      <img
                        key={layer.src}
                        className={`cast-layer ${layer.className} ${
                          revealedChars.has(layer.char) ? "is-revealed" : ""
                        }`}
                        src={asset(layer.src)}
                        alt=""
                      />
                    ))}
                  </div>
                  <div className="painting-vignette" />
                  {visibleClues.map((clue) => {
                    const isFound = delivered.some((d) => d.id === clue.id);
                    const isCurrent = status === "reading" && clue.id === currentClue?.id;
                    return (
                      <button
                        key={clue.id}
                        className={`clue ${isFound ? "is-found" : ""} ${isCurrent ? "is-current" : ""}`}
                        style={{ left: `${clue.x}%`, top: `${clue.y}%` }}
                        onClick={() => openClue(clue)}
                        aria-label={isFound ? `已送达：${clue.label}` : "拆开这封来信"}
                        disabled={!isCurrent || activeClue !== null}
                      >
                        <span className="clue-ring" />
                        <span className="clue-star">{isFound ? "✉" : "✦"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="gallery-caption">
                {status === "intro"
                  ? "画框里，藏着十封署着他角色名字的信"
                  : delivered.length > 0
                    ? delivered.length === clues.length - 1
                      ? `最后一封信的光，在画里等着你`
                      : `第 ${delivered.length} 封已送达。画里的他，悄悄退了一步……`
                    : "画里有一处微微在闪，那是第一封信，在等你拆开"}
              </p>
            </div>
          </section>
        </>
      )}

      {status === "finale" && (
        <section className="stage finale-stage" aria-label="最佳收信人奖">
          <div className="finale-copy">
            <p className="finale-kicker">THE LETTER TO CINEMA</p>
          </div>
          <div className="finale-person-wrap">
            <div className="person-halo" />
            <img className="finale-person" src={asset("d5a0c15c68cf2670.webp")} alt="身着黑色礼服的获奖者" />
            <img className="finale-ribbon" src={asset("c3725f53beb9f5d2.webp")} alt="写有尹正的金色飘带" />
          </div>
          <div className="finale-letter">
            <p className="finale-lead" style={{ animationDelay: "0.5s" }}>
              十封信都寄到了。那么：
            </p>
            {delivered.map((clue, i) => (
              <p key={clue.id} style={{ animationDelay: `${1.0 + i * 0.28}s` }}>
                {clue.quiz.letterLine}
              </p>
            ))}
            <p style={{ animationDelay: `${1.0 + delivered.length * 0.28}s` }}>
              入行十三年，十三个角色，封封有回响。
            </p>
            <p style={{ animationDelay: `${1.15 + delivered.length * 0.28}s` }}>
              第1届 · 给电影人的情书 · 收信人奖
            </p>
            <p className="finale-name" style={{ animationDelay: `${1.3 + delivered.length * 0.28}s` }}>
              尹正
            </p>
            <cite style={{ animationDelay: `${1.5 + delivered.length * 0.28}s` }}>by shubai</cite>
          </div>
          <button className="gold-button finale-replay" onClick={startGame}>
            <span>再读一遍这十封信</span>
            <b>↻</b>
          </button>
        </section>
      )}

      {status === "intro" && (
        <div className="modal-backdrop">
          <section className="game-card" role="dialog" aria-modal="true">
            <p className="card-number">01</p>
            <div className="card-ornament">✦</div>
            <p className="card-kicker">颁奖礼特别环节</p>
            <h2>拆开散落在电影里的信</h2>
            <p className="card-description">
              电影是一封写了百年的情书，而你心里也有想寄的人。
              他的十个角色，此刻正藏在这幅画框里。信要一封一封地拆，
              每一封都署着一个名字，认出他，信才算是寄到了。
              不用赶时间，读信的人，从来不该被催。
            </p>
            <button className="gold-button" onClick={startGame}>
              <span>拆开第一封</span>
              <b>→</b>
            </button>
          </section>
        </div>
      )}

      {status === "reading" && activeClue && (
        <div className="modal-backdrop">
          <section className="game-card quiz-card" role="dialog" aria-modal="true">
            <div className="card-ornament">✉</div>
            <p className="card-kicker">
              第 {delivered.length + 1} 封 · {activeClue.label}
            </p>
            <h2 className="quiz-question">{activeClue.quiz.question}</h2>
            <div className="quiz-options">
              {activeClue.quiz.options.map((option, i) => (
                <button
                  key={i}
                  className={`quiz-option ${quizFeedback?.ok === true ? "is-locked" : ""}`}
                  onClick={() => answerClue(i)}
                  disabled={quizFeedback?.ok === true}
                >
                  <span className="quiz-option-mark">{["A", "B", "C"][i]}</span>
                  {option}
                </button>
              ))}
            </div>
            {quizFeedback && (
              <p className={`quiz-feedback ${quizFeedback.ok ? "ok" : "no"}`}>
                {quizFeedback.ok ? "✔ " : "✘ "}
                {quizFeedback.note}
              </p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
