import { PHASES, LESSONS, WORDS, wordById, lessonByN } from "./data.js";
import { SAMPLE, STEPS, ASKS, FACTS } from "../data/doc-de.js";
import * as store from "./store.js";
import { shuffle, splitExample, shortMeaning, makeQueue, makeOptions } from "./quiz.js";
import { say, hush, canSpeak } from "./speak.js";

const main = document.querySelector("#main");
const LETTERS = "ABCDE";
const REVIEW_BATCH = 30;

/* ---------- Tiện ích dựng HTML ---------- */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const en = (s) => `<span lang="en">${esc(s)}</span>`;

const ICON_SAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.4V5.6L7.4 9.5H4Z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6M18.2 6.4a7.9 7.9 0 0 1 0 11.2"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

const sayBtn = (text) =>
  canSpeak ? `<button class="say" type="button" data-act="say" data-text="${esc(text)}" aria-label="Nghe đọc: ${esc(text)}" title="Bấm lần nữa để nghe chậm">${ICON_SAY}</button>` : "";

const plainExample = (w) => w.ex.replaceAll("**", "");
const markedExample = (w) => {
  const { before, form, after } = splitExample(w);
  return `${esc(before)}<mark>${esc(form)}</mark>${esc(after)}`;
};

// Tô các cụm từ khoá trong một câu của đề.
function markKeys(text, keys, on) {
  if (!on) return esc(text);
  const hits = keys
    .map(([phrase]) => [text.indexOf(phrase), phrase])
    .filter(([at]) => at >= 0)
    .sort((a, b) => a[0] - b[0]);
  let out = "";
  let from = 0;
  for (const [at, phrase] of hits) {
    if (at < from) continue;
    out += `${esc(text.slice(from, at))}<mark>${esc(phrase)}</mark>`;
    from = at + phrase.length;
  }
  return out + esc(text.slice(from));
}

const cue = (w) => `<div class="cue"><h3>Gặp trong đề</h3><p>${esc(w.hint)}</p></div>`;

const wordRow = (w, { from = false } = {}) => `
  <li class="word">
    <details>
      <summary>
        <span class="w-en" lang="en">${esc(w.en)}</span>
        <span class="ipa">${esc(w.ipa)}</span>
        <span class="w-vi"><span>${esc(w.vi)}</span></span>
      </summary>
      <div class="w-more">
        <p class="ex" lang="en">${markedExample(w)}</p>
        <p class="ex-vi">${esc(w.exVi)}</p>
        ${cue(w)}
        ${from ? `<p><a href="#/buoi/${w.n}">Buổi ${w.n}: ${esc(lessonByN.get(w.n).title)}</a></p>` : ""}
      </div>
    </details>
    ${sayBtn(w.en)}
  </li>`;

const bubble = (label, state = "") => `<span class="bubble ${state}" aria-hidden="true">${label}</span>`;

/* ---------- Khung trang ---------- */

let acts = {};
let keys = null;

const commonActs = {
  say: (el) => say(el.dataset.text),
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (el) (acts[el.dataset.act] ?? commonActs[el.dataset.act])?.(el);
});

document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, textarea")) return;
  keys?.(e);
});

const onControl = () => document.activeElement?.closest("button, a, summary");

function show(html, { title = "", tab = "", focus = false } = {}) {
  main.innerHTML = html;
  document.title = title ? `${title} · SAA English` : "SAA English: 300 từ để đọc được đề AWS";
  document.body.classList.toggle("in-study", focus);
  for (const a of document.querySelectorAll(".nav a")) {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

function toTop() {
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

/* ---------- Trang chính ---------- */

const planRow = ({ done, title, note, href, action, primary }) => `
  <li class="${done ? "is-done" : ""}">
    ${bubble(done ? "✓" : "", done ? "is-done" : "")}
    <div><strong>${title}</strong><span>${note}</span></div>
    ${href ? `<a class="btn ${primary ? "" : "quiet"}" href="${href}">${action}</a>` : ""}
  </li>`;

function todayPlan() {
  const learned = store.learnedCount();
  const due = store.dueIds().length;
  const next = store.nextLesson();
  const doneToday = store.lessonsDoneOn(store.isoDay());
  const draft = store.anyDraft();
  const rows = [];

  if (learned) {
    rows.push(planRow(due
      ? { title: `Ôn ${due} từ cũ`, note: `Khoảng ${Math.ceil(due / 5)} phút`, href: "#/on", action: "Ôn", primary: true }
      : { done: true, title: "Ôn từ cũ", note: "Hôm nay không còn từ nào đến hạn" }));
  }
  if (draft) {
    rows.push(planRow({
      title: `Buổi ${draft.n}: ${esc(lessonByN.get(draft.n).title)}`, note: "Đang học dở",
      href: `#/hoc/${draft.n}`, action: "Học tiếp", primary: !due,
    }));
  } else if (doneToday.length) {
    rows.push(planRow({
      done: true, title: `Đã học buổi ${doneToday.join(", ")}`,
      note: next ? "Còn sức thì học thêm, không thì mai học tiếp" : "Đã đi hết 30 buổi",
      href: next ? `#/hoc/${next}` : "", action: `Học buổi ${next}`,
    }));
  } else if (next) {
    rows.push(planRow({
      title: `Buổi ${next}: ${esc(lessonByN.get(next).title)}`, note: "10 từ và 1 câu đọc đề, khoảng 15 phút",
      href: `#/hoc/${next}`, action: `Học`, primary: !due,
    }));
  } else {
    rows.push(planRow({
      done: true, title: "Đã học hết 30 buổi", note: "Giờ chỉ cần ôn mỗi ngày và làm lại các câu đọc đề",
      href: "#/de", action: "Đọc đề",
    }));
  }
  const allDone = learned > 0 && !due && !draft && (doneToday.length > 0 || !next);
  return { rows, allDone, learned, next };
}

function samplePassage(next) {
  const ids = [...new Set(SAMPLE.parts.filter(Array.isArray).map(([, id]) => id))];
  const lit = ids.filter(store.knows).length;
  const soon = next ? ids.filter((id) => wordById.get(id).n === next).length : 0;
  const text = SAMPLE.parts.map((p) => {
    if (!Array.isArray(p)) return esc(p);
    return store.knows(p[1])
      ? `<button type="button" class="lit" data-act="gloss" data-id="${p[1]}"><mark>${esc(p[0])}</mark></button>`
      : esc(p[0]);
  }).join("");
  let note = "Bấm vào chữ đã sáng để xem lại nghĩa.";
  if (!lit) note = "Học tới đâu, đoạn này sáng tới đó.";
  if (soon) note += ` Buổi ${next} làm sáng thêm ${soon} cụm.`;
  return `
    <section class="sheet sample">
      <header><h2>Đoạn đề mẫu</h2><p>Đã sáng ${lit}/${ids.length} cụm</p></header>
      <p class="passage" lang="en">${text}</p>
      <p class="gloss" aria-live="polite">${note}</p>
      <button type="button" class="link" data-act="sample-vi" aria-expanded="false">Dịch cả đoạn</button>
      <p class="ex-vi" hidden>${esc(SAMPLE.vi)}</p>
    </section>`;
}

const lessonMap = (next) => `
  <section class="map">
    <h2>30 buổi</h2>
    ${PHASES.map((p) => `
      <div class="phase">
        <h3>${esc(p.title)}</h3>
        <div class="dots">${p.lessons.map((l) => {
          const done = store.lessonState(l.n);
          const state = done ? "is-done" : l.n === next ? "is-next" : "";
          return `<a class="bubble ${state}" href="#/buoi/${l.n}" aria-label="Buổi ${l.n}: ${esc(l.title)}${done ? ", đã học" : ""}" title="${esc(l.title)}">${l.n}</a>`;
        }).join("")}</div>
      </div>`).join("")}
  </section>`;

const isApple = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isInstalled = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

const keepSection = () => `
  <section class="keep">
    ${isApple && !isInstalled ? `
      <h2>Thêm vào màn hình chính</h2>
      <p>Bấm nút Chia sẻ của Safari, chọn “Thêm vào MH chính”, rồi luôn mở từ đó. Tiến độ sẽ không bị Safari tự xoá khi lâu không vào.</p>` : ""}
    <h2>Học trên máy khác</h2>
    <p>Tiến độ nằm trong trình duyệt này. Chép mã ở đây, dán vào máy kia là học tiếp được.</p>
    <div class="btns">
      <button type="button" class="btn quiet" data-act="copy-code">Chép mã</button>
      <button type="button" class="btn quiet" data-act="open-paste">Dán mã</button>
    </div>
    <div class="keep-out" aria-live="polite"></div>
  </section>`;

function home() {
  const { rows, allDone, learned, next } = todayPlan();
  const days = store.streak();
  const date = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "numeric" }).format(new Date());
  show(`
    <div class="home">
      <div class="col">
        <section class="today">
          ${learned
            ? `<p class="date">${esc(date)}${days > 1 ? `, học ${days} ngày liền` : ""}</p>
               <h1>${allDone ? "Xong việc hôm nay" : "Hôm nay"}</h1>`
            : `<h1>300 từ để đọc được đề <span class="nowrap">AWS SAA</span></h1>
               <p class="lead">Chia thành 30 buổi, mỗi buổi 10 từ và 1 câu tập đọc đề. Mỗi ngày học một buổi, chừng 15 phút.</p>`}
          <ul class="plan">${rows.join("")}</ul>
        </section>
        ${samplePassage(next)}
      </div>
      <div class="col">
        ${lessonMap(next)}
        ${keepSection()}
      </div>
    </div>`, { tab: "home" });

  const out = main.querySelector(".keep-out");
  acts = {
    gloss: (el) => {
      const w = wordById.get(el.dataset.id);
      main.querySelector(".gloss").innerHTML = `<b lang="en">${esc(w.en)}</b>: ${esc(w.vi)}`;
      say(w.en);
    },
    "sample-vi": (el) => {
      const vi = el.nextElementSibling;
      vi.hidden = !vi.hidden;
      el.setAttribute("aria-expanded", String(!vi.hidden));
      el.textContent = vi.hidden ? "Dịch cả đoạn" : "Ẩn bản dịch";
    },
    "copy-code": async () => {
      const code = store.exportCode();
      try {
        await navigator.clipboard.writeText(code);
        out.innerHTML = "<p>Đã chép. Mở trang này trên máy kia, bấm “Dán mã”.</p>";
      } catch {
        out.innerHTML = `<label for="code-out">Trình duyệt không cho chép tự động. Chọn hết rồi chép tay:</label><textarea id="code-out" readonly rows="3">${esc(code)}</textarea>`;
        out.querySelector("textarea").select();
      }
    },
    "open-paste": () => {
      out.innerHTML = `<label for="code-in">Dán mã đã chép từ máy kia:</label><textarea id="code-in" rows="3" spellcheck="false" autocapitalize="off"></textarea><button type="button" class="btn" data-act="import-code">Nhập tiến độ</button>`;
      out.querySelector("textarea").focus();
    },
    "import-code": () => {
      const got = store.importCode(out.querySelector("textarea").value);
      if (!got) {
        out.querySelector("label").textContent = "Mã không đúng. Chép lại toàn bộ mã từ máy kia rồi dán vào đây:";
        return;
      }
      home();
      main.querySelector(".keep-out").innerHTML = `<p>Đã nhập ${got.words} từ, ${got.lessons} buổi.</p>`;
    },
  };
}

/* ---------- Các buổi ---------- */

function lessonsPage() {
  const next = store.nextLesson();
  show(`
    <h1>30 buổi</h1>
    ${PHASES.map((p, i) => `
      <section class="block">
        <h2>Chặng ${i + 1}: ${esc(p.title)}</h2>
        <ul class="rows">${p.lessons.map((l) => {
          const done = store.lessonState(l.n);
          return `<li><a href="#/buoi/${l.n}">${bubble(l.n, done ? "is-done" : l.n === next ? "is-next" : "")}<span>${esc(l.title)}</span>${done ? `<small>${done.score}/10</small>` : ""}</a></li>`;
        }).join("")}</ul>
      </section>`).join("")}`, { title: "Các buổi", tab: "buoi" });
}

function lessonPage(n) {
  const l = lessonByN.get(n);
  const done = store.lessonState(n);
  const draft = store.draftOf(n);
  show(`
    <a class="back" href="#/buoi">Các buổi</a>
    <h1>Buổi ${n}: ${esc(l.title)}</h1>
    <p class="lead">${esc(l.intro)}</p>
    <div class="btns">
      <a class="btn" href="#/hoc/${n}">${draft ? "Học tiếp" : done ? "Học lại" : "Học buổi này"}</a>
      <a class="btn quiet" href="#/de/${n}">Câu đọc đề</a>
    </div>
    <section class="block">
      <header class="split">
        <h2>10 từ của buổi này</h2>
        <button type="button" class="chip" data-act="hide-vi" aria-pressed="false">Che nghĩa</button>
      </header>
      <ul class="words">${l.words.map((w) => wordRow(w)).join("")}</ul>
    </section>
    <nav class="pager" aria-label="Chuyển buổi">
      ${n > 1 ? `<a href="#/buoi/${n - 1}">Buổi ${n - 1}</a>` : "<span></span>"}
      ${n < LESSONS.length ? `<a href="#/buoi/${n + 1}">Buổi ${n + 1}</a>` : "<span></span>"}
    </nav>`, { title: `Buổi ${n}`, tab: "buoi" });
  acts = {
    "hide-vi": (el) => {
      const on = main.querySelector(".words").classList.toggle("hide-vi");
      el.setAttribute("aria-pressed", String(on));
    },
  };
}

/* ---------- Học một buổi: xem từ, làm thử, đọc đề ---------- */

const STAGES = [["cards", "Xem từ"], ["quiz", "Làm thử"], ["exam", "Đọc đề"]];

const studyBar = (stage, done, total) => `
  <div class="bar">
    <a class="icon" href="#/" aria-label="Thoát, lưu lại chỗ đang học">${ICON_CLOSE}</a>
    <ol class="stages">${STAGES.map(([id, name]) => {
      const at = STAGES.findIndex(([s]) => s === stage);
      const me = STAGES.findIndex(([s]) => s === id);
      const fill = me < at ? 1 : me === at ? done / total : 0;
      return `<li ${me === at ? 'aria-current="step"' : ""} style="--fill:${fill}"><span>${name}</span></li>`;
    }).join("")}</ol>
  </div>`;

const verdict = (w, chosen) => `
  <section class="verdict ${chosen === w ? "is-ok" : "is-no"}" aria-live="polite">
    <h2>${chosen === w ? "Đúng" : "Chưa đúng"}</h2>
    <p class="answer"><b lang="en">${esc(w.en)}</b> ${sayBtn(w.en)}<span>${esc(w.vi)}</span></p>
    <p class="ex" lang="en">${markedExample(w)}</p>
    <p class="ex-vi">${esc(w.exVi)}</p>
    ${cue(w)}
    ${chosen === w ? "" : `<p class="mixed">Đừng lẫn với <b lang="en">${esc(chosen.en)}</b>: ${esc(chosen.vi)}</p>`}
  </section>`;

function study(n) {
  const lesson = lessonByN.get(n);
  let s = store.draftOf(n) ?? { n, stage: "cards", i: 0 };
  const page = { title: `Học buổi ${n}`, focus: true };

  function go(change) {
    s = { ...s, ...change };
    store.saveDraft(s);
    render();
    toTop();
  }

  function cards() {
    const w = lesson.words[s.i];
    const lastCard = s.i === lesson.words.length - 1;
    show(`
      ${studyBar("cards", s.i + 1, lesson.words.length)}
      <article class="sheet ruled">
        <p class="pos">${esc(w.pos)}<span>${s.i + 1}/${lesson.words.length}</span></p>
        <h1 class="term" lang="en">${esc(w.en)}</h1>
        <p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>
        <p class="mean">${esc(w.vi)}</p>
        <p class="ex draw" lang="en">${markedExample(w)} ${sayBtn(plainExample(w))}</p>
        <p class="ex-vi">${esc(w.exVi)}</p>
      </article>
      ${cue(w)}
      <div class="dock">
        <button type="button" class="btn quiet" data-act="prev" ${s.i ? "" : "disabled"}>Trước</button>
        <button type="button" class="btn grow" data-act="next">${lastCard ? "Làm thử 10 câu" : "Từ tiếp theo"}</button>
      </div>`, page);
    const next = () => (lastCard ? go({ stage: "quiz", i: 0, queue: makeQueue(lesson.words), first: {} }) : go({ i: s.i + 1 }));
    const prev = () => s.i && go({ i: s.i - 1 });
    acts = { next, prev };
    keys = (e) => {
      if (e.key === "ArrowRight" || (e.key === "Enter" && !onControl())) next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " " && !onControl()) { e.preventDefault(); say(w.en); }
    };
  }

  function quiz() {
    const { id, kind } = s.queue[s.i];
    const w = wordById.get(id);
    const options = makeOptions(w, kind, lesson.words);
    let picked = null;
    const { before, after } = splitExample(w);
    const prompt = {
      mean: `<p class="todo">Từ này nghĩa là gì?</p><h1 class="term" lang="en">${esc(w.en)}</h1><p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>`,
      word: `<p class="todo">Từ nào mang nghĩa này?</p><h1 class="term is-vi">${esc(shortMeaning(w.vi))}</h1>`,
      gap: `<p class="todo">Chọn từ điền vào chỗ trống</p><h1 class="gap" lang="en">${esc(before)}<span class="hole" role="img" aria-label="chỗ trống"></span>${esc(after)}</h1><p class="ex-vi">${esc(w.exVi)}</p>`,
    }[kind];

    function draw() {
      const last = s.i === s.queue.length - 1;
      show(`
        ${studyBar("quiz", s.i + (picked ? 1 : 0), s.queue.length)}
        <section class="prompt">${prompt}</section>
        <ul class="opts">${options.map((o, i) => {
          let state = "";
          if (picked && o.id === id) state = "is-ok";
          else if (picked === o.id) state = "is-no";
          return `<li><button type="button" class="opt ${state}" data-act="pick" data-id="${o.id}" ${picked ? "disabled" : ""}>${bubble(LETTERS[i], state)}<span ${kind === "mean" ? "" : 'lang="en"'}>${esc(o.text)}</span></button></li>`;
        }).join("")}</ul>
        ${picked ? verdict(w, wordById.get(picked)) : ""}
        <div class="dock">${picked ? `<button type="button" class="btn grow" data-act="next">${last ? "Sang câu đọc đề" : "Câu tiếp theo"}</button>` : ""}</div>`, page);
    }

    function pick(answer) {
      if (picked) return;
      picked = answer;
      const ok = answer === id;
      // Sai thì hỏi lại từ đó ở cuối lượt.
      s = { ...s, first: { ...s.first, [id]: s.first[id] ?? ok }, queue: ok ? s.queue : [...s.queue, { id, kind }] };
      draw();
      main.querySelector(".verdict").scrollIntoView({ block: "nearest", behavior: "smooth" });
      main.querySelector(".dock .btn").focus({ preventScroll: true });
    }

    const next = () => picked && (s.i + 1 < s.queue.length ? go({ i: s.i + 1 }) : go({ stage: "exam", i: 0 }));
    draw();
    acts = { pick: (el) => pick(el.dataset.id), next };
    keys = (e) => {
      const at = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
      if (!picked && e.key.length === 1 && options[at]) pick(options[at].id);
      else if (e.key === "Enter" && picked && !onControl()) next();
    };
  }

  function exam() {
    show(`${studyBar("exam", 0, 1)}<div class="exam"></div>`, page);
    runExam(lesson, main.querySelector(".exam"), {
      after: "Xem điểm",
      onNext: (ok) => {
        store.finishLesson(n, s.first);
        result(ok);
        toTop();
      },
    });
  }

  function result(examOk) {
    const missed = lesson.words.filter((w) => s.first[w.id] === false);
    const score = lesson.words.length - missed.length;
    const names = missed.map((w) => en(w.en)).join(", ");
    const remark = missed.length ? `Nhầm ${missed.length} từ: ${names}. Mai ôn lại.` : "Đúng hết 10 từ. Mai ôn lại một lượt cho chắc.";
    const next = store.nextLesson();
    show(`
      <h1>Xong buổi ${n}</h1>
      <section class="sheet marks">
        <div><h2>Điểm</h2><p class="red big">${score}</p></div>
        <div><h2>Lời phê</h2><p class="red">${remark}</p><p class="red">${examOk ? "Câu đọc đề làm đúng." : "Câu đọc đề còn sai, nên làm lại một lần."}</p></div>
      </section>
      <div class="btns">
        <a class="btn" href="#/">Về trang chính</a>
        ${next ? `<a class="btn quiet" href="#/hoc/${next}">Học luôn buổi ${next}</a>` : ""}
      </div>
      ${missed.length ? `<section class="block"><h2>Từ cần nhìn lại</h2><ul class="words">${missed.map((w) => wordRow(w)).join("")}</ul></section>` : ""}`,
      { title: `Xong buổi ${n}`, tab: "home" });
    acts = {};
    keys = null;
  }

  function render() {
    hush();
    ({ cards, quiz, exam })[s.stage]();
  }
  render();
}

/* ---------- Câu đọc đề ---------- */

function runExam(lesson, mount, { after, onNext }) {
  const { q } = lesson;
  const need = q.right.length;
  const options = shuffle([...q.right.map((o) => ({ o, ok: true })), ...q.wrong.map((o) => ({ o, ok: false }))]);
  const rows = [...q.lines, q.ask];
  const picks = new Set();
  const openVi = new Set();
  let keysOn = false;
  let done = false;
  let right = false;

  function draw() {
    const line = ([text, vi], i) => {
      const open = done || openVi.has(i);
      return `<div class="line ${i === q.lines.length ? "is-ask" : ""}">
        <p lang="en">${markKeys(text, q.keys, keysOn || done)}${done ? "" : ` <button type="button" class="tr" data-act="line" data-i="${i}" aria-expanded="${open}">dịch</button>`}</p>
        ${open ? `<p class="ex-vi">${esc(vi)}</p>` : ""}
      </div>`;
    };
    const option = ({ o: [text, vi, why], ok }, i) => {
      const mine = picks.has(i);
      const state = done ? (ok ? "is-ok" : mine ? "is-no" : "") : mine ? "is-done" : "";
      const showVi = done || openVi.size === rows.length;
      return `<li><button type="button" class="opt ${state}" data-act="pick" data-i="${i}" aria-pressed="${mine}" ${done ? "disabled" : ""}>
        ${bubble(LETTERS[i], state)}
        <span><span lang="en">${esc(text)}</span>${showVi ? `<span class="opt-vi">${esc(vi)}</span>` : ""}${done ? `<span class="opt-why">${esc(why)}</span>` : ""}</span>
      </button></li>`;
    };
    mount.innerHTML = `
      <article class="sheet question">${rows.map(line).join("")}</article>
      ${done ? `
        <section class="verdict ${right ? "is-ok" : "is-no"}" aria-live="polite">
          <h2>${right ? "Đúng" : "Chưa đúng"}</h2>
          <h3>Cách nhận biết</h3>
          <ul class="signs">${q.keys.map(([phrase, note]) => `<li><mark lang="en">${esc(phrase)}</mark> <span>${esc(note)}</span></li>`).join("")}</ul>
        </section>` : `
        <div class="tools">
          <button type="button" class="chip" data-act="keys" aria-pressed="${keysOn}">Tô từ khoá</button>
          <button type="button" class="chip" data-act="all-vi" aria-pressed="${openVi.size === rows.length}">Dịch cả đề</button>
        </div>`}
      <ul class="opts">${options.map(option).join("")}</ul>
      <div class="dock">${done
        ? `<button type="button" class="btn grow" data-act="next">${after}</button>`
        : `<button type="button" class="btn grow" data-act="check" ${picks.size === need ? "" : "disabled"}>${need > 1 && picks.size < need ? `Chọn đủ ${need} đáp án` : "Chấm"}</button>`}</div>`;
  }

  function pick(i) {
    if (done || !options[i]) return;
    if (picks.has(i)) picks.delete(i);
    else {
      if (picks.size === need) picks.delete([...picks][need === 1 ? 0 : picks.size - 1]);
      picks.add(i);
    }
    draw();
    mount.querySelector(`.opt[data-i="${i}"]`).focus({ preventScroll: true });
  }

  function check() {
    if (done || picks.size !== need) return;
    done = true;
    right = [...picks].every((i) => options[i].ok);
    store.setExam(lesson.n, right);
    draw();
    mount.querySelector(".verdict").scrollIntoView({ block: "center", behavior: "smooth" });
    mount.querySelector(".dock .btn").focus({ preventScroll: true });
  }

  draw();
  acts = {
    line: (el) => {
      const i = Number(el.dataset.i);
      if (openVi.has(i)) openVi.delete(i);
      else openVi.add(i);
      draw();
      mount.querySelector(`.tr[data-i="${i}"]`).focus({ preventScroll: true });
    },
    "all-vi": () => {
      if (openVi.size === rows.length) openVi.clear();
      else rows.forEach((_, i) => openVi.add(i));
      draw();
    },
    keys: () => { keysOn = !keysOn; draw(); },
    pick: (el) => pick(Number(el.dataset.i)),
    check,
    next: () => onNext(right),
  };
  keys = (e) => {
    const num = "12345".indexOf(e.key);
    const at = num >= 0 ? num : "abcde".indexOf(e.key.toLowerCase());
    if (e.key.length === 1 && at >= 0) pick(at);
    else if (e.key === "Enter" && (!onControl() || onControl().matches(".opt"))) {
      if (done) onNext(right);
      else if (picks.size === need) { e.preventDefault(); check(); }
    }
  };
}

function examPage(n) {
  const l = lessonByN.get(n);
  show(`
    <a class="back" href="#/de">Đọc đề</a>
    <h1 class="small">Câu ${n}: ${esc(l.title)}</h1>
    <div class="exam"></div>`, { title: `Câu đọc đề ${n}`, tab: "de" });
  runExam(l, main.querySelector(".exam"), {
    after: n < LESSONS.length ? "Câu tiếp theo" : "Về danh sách",
    onNext: () => { location.hash = n < LESSONS.length ? `#/de/${n + 1}` : "#/de"; },
  });
}

function readingPage() {
  show(`
    <h1>Đọc đề</h1>
    <section class="block">
      <h2>Bốn bước đọc một câu hỏi</h2>
      <ol class="steps">${STEPS.map(([name, text], i) => `<li>${bubble(i + 1)}<div><strong>${esc(name)}</strong><p>${esc(text)}</p></div></li>`).join("")}</ol>
    </section>
    <section class="block">
      <h2>30 câu tập đọc</h2>
      <ul class="rows">${LESSONS.map((l) => {
        const ok = store.examState(l.n);
        return `<li><a href="#/de/${l.n}">${bubble(l.n, ok ? "is-ok" : ok === false ? "is-no" : "")}<span>${esc(l.title)}</span>${ok === undefined ? "" : `<small>${ok ? "Đúng" : "Làm lại"}</small>`}</a></li>`;
      }).join("")}</ul>
    </section>
    <section class="block">
      <h2>Sáu câu chốt hay gặp</h2>
      <ul class="asks">${ASKS.map(([text, vi, note]) => `<li><p lang="en">${esc(text)} ${sayBtn(text)}</p><p class="ex-vi">${esc(vi)}</p><p class="note">${esc(note)}</p></li>`).join("")}</ul>
    </section>
    <section class="block">
      <h2>Kỳ thi SAA-C03</h2>
      <ul class="facts">${FACTS.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="note">Theo trang của AWS, xem ngày ${FACTS.checked}: ${FACTS.links.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${esc(name)}</a>`).join(", ")}.</p>
    </section>`, { title: "Đọc đề", tab: "de" });
}

/* ---------- Ôn từ đến hạn ---------- */

function review() {
  const queue = shuffle(store.dueIds().slice(0, REVIEW_BATCH));
  const total = queue.length;
  const first = {};
  let i = 0;
  let open = false;
  const page = { title: "Ôn từ", focus: true };

  if (!total) {
    show(`
      <h1>Không có từ nào đến hạn</h1>
      <p class="lead">Từ đã học sẽ quay lại sau 1 ngày, rồi 3 ngày, 7 ngày, 14 ngày và lâu hơn nữa.</p>
      <div class="btns"><a class="btn" href="#/">Về trang chính</a></div>`, { title: "Ôn từ", tab: "home" });
    return;
  }

  function draw() {
    const w = wordById.get(queue[i]);
    const left = total - Object.keys(first).length;
    show(`
      <div class="bar">
        <a class="icon" href="#/" aria-label="Thoát">${ICON_CLOSE}</a>
        <div class="meter" style="--fill:${i / queue.length}"></div>
        <span class="left">${left ? `còn ${left}` : "xem lại"}</span>
      </div>
      <article class="sheet ruled">
        <p class="pos">${esc(w.pos)}<span>Buổi ${w.n}</span></p>
        <h1 class="term" lang="en">${esc(w.en)}</h1>
        <p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>
        ${open ? `<p class="mean">${esc(w.vi)}</p>` : ""}
        <p class="ex" lang="en">${markedExample(w)} ${sayBtn(plainExample(w))}</p>
        ${open ? `<p class="ex-vi">${esc(w.exVi)}</p>` : ""}
      </article>
      ${open ? cue(w) : ""}
      <div class="dock">${open
        ? `<button type="button" class="btn no grow" data-act="forgot">Quên</button><button type="button" class="btn ok grow" data-act="knew">Nhớ</button>`
        : `<button type="button" class="btn grow" data-act="open">Xem nghĩa</button>`}</div>`, page);
  }

  function answer(ok) {
    if (!open) return;
    const id = queue[i];
    if (!(id in first)) {
      first[id] = ok;
      store.grade(id, ok);
    }
    if (!ok) queue.push(id); // quên thì gặp lại lần nữa ở cuối lượt
    i += 1;
    open = false;
    hush();
    if (i < queue.length) draw();
    else finish();
    toTop();
  }

  function finish() {
    const missed = Object.keys(first).filter((id) => !first[id]).map((id) => wordById.get(id));
    const more = store.dueIds().length;
    show(`
      <h1>Ôn xong ${total} từ</h1>
      <p class="lead">${missed.length ? `Nhớ ${total - missed.length}, quên ${missed.length}. Từ nào quên thì mai gặp lại.` : "Nhớ hết. Lần tới các từ này sẽ quay lại thưa hơn."}</p>
      <div class="btns">
        ${more ? `<button type="button" class="btn" data-act="again">Ôn tiếp ${more} từ</button>` : ""}
        <a class="btn ${more ? "quiet" : ""}" href="#/">Về trang chính</a>
      </div>
      ${missed.length ? `<section class="block"><h2>Từ vừa quên</h2><ul class="words">${missed.map((w) => wordRow(w)).join("")}</ul></section>` : ""}`,
      { title: "Ôn xong", tab: "home" });
    acts = { again: () => { review(); toTop(); } };
    keys = null;
  }

  const reveal = () => {
    open = true;
    draw();
    main.focus({ preventScroll: true });
  };
  draw();
  acts = { open: reveal, forgot: () => answer(false), knew: () => answer(true) };
  keys = (e) => {
    if (!open && (e.key === " " || e.key === "Enter") && !onControl()) { e.preventDefault(); reveal(); }
    else if (open && (e.key === "1" || e.key === "ArrowLeft")) answer(false);
    else if (open && (e.key === "2" || e.key === "ArrowRight")) answer(true);
  };
}

/* ---------- Tra từ ---------- */

// "hóa" và "hoá" là hai kiểu bỏ dấu của cùng một chữ: đưa dấu về cùng một chỗ rồi mới so.
const sameTone = (s) => s.toLowerCase().normalize("NFD").replace(/([ou])([\u0300\u0301\u0303\u0309\u0323])([aey])/g, "$1$3$2");
const noTone = (s) => sameTone(s).replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const INDEX = WORDS.map((w) => ({
  w, en: noTone(w.en), vi: sameTone(w.vi), hint: sameTone(w.hint), viPlain: noTone(w.vi), hintPlain: noTone(w.hint),
}));

// Điểm khớp càng cao càng đứng trên. Gõ có dấu thì chỉ tìm trong phần tiếng Việt.
function matchRank(f, typed) {
  const q = noTone(typed);
  const exact = sameTone(typed);
  if (q !== exact) {
    if (f.vi.includes(exact)) return 2;
    return f.hint.includes(exact) ? 1 : 0;
  }
  if (f.en.startsWith(q)) return 5;
  if (f.en.includes(` ${q}`)) return 4;
  if (f.viPlain.includes(q)) return 3;
  if (f.en.includes(q)) return 2;
  return f.hintPlain.includes(q) ? 1 : 0;
}

function lookup() {
  const filters = [["all", "Tất cả"], ["known", "Đã học"], ["missed", "Hay quên"]];
  let only = "all";
  show(`
    <h1>Tra từ</h1>
    <input class="search" id="q" type="search" placeholder="Tiếng Anh, tiếng Việt hoặc tên dịch vụ" aria-label="Tìm từ" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div class="tools" role="group" aria-label="Lọc từ">${filters.map(([id, name]) => `<button type="button" class="chip" data-act="filter" data-id="${id}" aria-pressed="${id === only}">${name}</button>`).join("")}</div>
    <p class="note" id="found" aria-live="polite"></p>
    <ul class="words" id="list"></ul>`, { title: "Tra từ", tab: "tra" });
  const input = main.querySelector("#q");
  const list = main.querySelector("#list");
  const found = main.querySelector("#found");

  function draw() {
    const q = input.value.trim();
    const hits = INDEX
      .filter(({ w }) => only === "all" || (only === "known" ? store.knows(w.id) : store.oftenMissed(w.id)))
      .map((f) => [q ? matchRank(f, q) : 1, f.w])
      .filter(([r]) => r)
      .sort((a, b) => b[0] - a[0])
      .map(([, w]) => w);
    list.innerHTML = hits.map((w) => wordRow(w, { from: true })).join("");
    if (hits.length) found.textContent = `${hits.length} từ`;
    else if (q) found.textContent = "Không có từ nào khớp. Thử gõ ngắn hơn.";
    else found.textContent = only === "known" ? "Chưa học từ nào. Bắt đầu từ buổi 1." : "Chưa có từ nào bị quên từ hai lần trở lên.";
  }

  input.addEventListener("input", draw);
  acts = {
    filter: (el) => {
      only = el.dataset.id;
      for (const b of main.querySelectorAll(".chip")) b.setAttribute("aria-pressed", String(b === el));
      draw();
    },
  };
  draw();
}

/* ---------- Điều hướng ---------- */

function route() {
  hush();
  acts = {};
  keys = null;
  const [, page = "", arg] = location.hash.split("/");
  const n = Number(arg);
  const has = lessonByN.has(n);
  if (page === "buoi") has ? lessonPage(n) : lessonsPage();
  else if (page === "hoc" && has) study(n);
  else if (page === "on") review();
  else if (page === "de") has ? examPage(n) : readingPage();
  else if (page === "tra") lookup();
  else home();
}

window.addEventListener("hashchange", () => { route(); toTop(); });
route();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
