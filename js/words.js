// Phần tiếng Anh: danh sách buổi, học một buổi, câu tập đọc đề, tra từ.
import { PHASES, LESSONS, WORDS, wordById, lessonByN } from "./data.js";
import { STEPS, ASKS } from "../data/doc-de.js";
import * as store from "./store.js";
import { splitExample, shortMeaning, makeQueue, makeOptions } from "./quiz.js";
import { say, hush } from "./speak.js";
import { toIndex, search } from "./search.js";
import { quickPick, askQuestion } from "./question.js";
import { main, esc, sayBtn, closeBtn, plainExample, markedExample, cue, bubble, markOf, on, onControl, show, toTop } from "./ui.js";

const TAB = "buoi";

/* ---------- Từ ---------- */

export const wordRow = (w, { from = false } = {}) => `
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
        ${cue(w.hint)}
        ${from ? `<p><a href="#/buoi/${w.n}">Buổi ${w.n}: ${esc(lessonByN.get(w.n).title)}</a></p>` : ""}
      </div>
    </details>
    ${sayBtn(w.en)}
  </li>`;

// Mặt thẻ của một từ. corner: chữ nhỏ ở góc phải, open: đã mở nghĩa chưa.
export const wordCard = (w, corner, open = true) => `
  <article class="sheet ruled">
    <p class="pos">${esc(w.pos)}<span>${corner}</span></p>
    <h1 class="term" lang="en">${esc(w.en)}</h1>
    <p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>
    ${open ? `<p class="mean">${esc(w.vi)}</p>` : ""}
    <p class="ex ${open ? "draw" : ""}" lang="en">${markedExample(w)} ${sayBtn(plainExample(w))}</p>
    ${open ? `<p class="ex-vi">${esc(w.exVi)}</p>` : ""}
  </article>
  ${open ? cue(w.hint) : ""}`;

/* ---------- Các buổi ---------- */

export function lessonsPage() {
  const next = store.nextLesson();
  show(`
    <h1>${LESSONS.length} buổi tiếng Anh</h1>
    <p class="lead">Mỗi buổi 10 từ và 1 câu tập đọc đề, chừng 15 phút.</p>
    <div class="btns">
      <a class="btn quiet" href="#/tra">Tra từ</a>
      <a class="btn quiet" href="#/de">Tập đọc đề</a>
    </div>
    ${PHASES.map((p, i) => `
      <section class="block">
        <h2>Chặng ${i + 1}: ${esc(p.title)}</h2>
        <ul class="rows">${p.lessons.map((l) => {
          const done = store.lessonState(l.n);
          return `<li><a href="#/buoi/${l.n}">${bubble(l.n, done ? "is-done" : l.n === next ? "is-next" : "")}<span>${esc(l.title)}</span>${done ? `<small>${done.score}/10</small>` : ""}</a></li>`;
        }).join("")}</ul>
      </section>`).join("")}`, { title: "Tiếng Anh", tab: TAB });
}

export function lessonPage(n) {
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
    </nav>`, { title: `Buổi ${n}`, tab: TAB });
  on.acts = {
    "hide-vi": (el) => {
      const hidden = main.querySelector(".words").classList.toggle("hide-vi");
      el.setAttribute("aria-pressed", String(hidden));
    },
  };
}

/* ---------- Học một buổi: xem từ, làm thử, đọc đề ---------- */

const STAGES = [["cards", "Xem từ"], ["quiz", "Làm thử"], ["exam", "Đọc đề"]];

const studyBar = (stage, done, total) => `
  <div class="bar">
    ${closeBtn("#/", "Thoát, lưu lại chỗ đang học")}
    <ol class="stages">${STAGES.map(([, name], me) => {
      const at = STAGES.findIndex(([id]) => id === stage);
      const fill = me < at ? 1 : me === at ? done / total : 0;
      return `<li ${me === at ? 'aria-current="step"' : ""} style="--fill:${fill}"><span>${name}</span></li>`;
    }).join("")}</ol>
  </div>`;

const explainWord = (w, chosen) => `
  <section class="verdict ${chosen === w ? "is-ok" : "is-no"}" aria-live="polite">
    <h2>${chosen === w ? "Đúng" : "Chưa đúng"}</h2>
    <p class="answer"><b lang="en">${esc(w.en)}</b> ${sayBtn(w.en)}<span>${esc(w.vi)}</span></p>
    <p class="ex" lang="en">${markedExample(w)}</p>
    <p class="ex-vi">${esc(w.exVi)}</p>
    ${cue(w.hint)}
    ${chosen === w ? "" : `<p class="mixed">Đừng lẫn với <b lang="en">${esc(chosen.en)}</b>: ${esc(chosen.vi)}</p>`}
  </section>`;

export function study(n) {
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
      ${wordCard(w, `${s.i + 1}/${lesson.words.length}`)}
      <div class="dock">
        <button type="button" class="btn quiet" data-act="prev" ${s.i ? "" : "disabled"}>Trước</button>
        <button type="button" class="btn grow" data-act="next">${lastCard ? "Làm thử 10 câu" : "Từ tiếp theo"}</button>
      </div>`, page);
    const next = () => (lastCard ? go({ stage: "quiz", i: 0, queue: makeQueue(lesson.words), first: {} }) : go({ i: s.i + 1 }));
    const prev = () => s.i && go({ i: s.i - 1 });
    on.acts = { next, prev };
    on.keys = (e) => {
      if (e.key === "ArrowRight" || (e.key === "Enter" && !onControl())) next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " " && !onControl()) { e.preventDefault(); say(w.en); }
    };
  }

  function quiz() {
    const { id, kind } = s.queue[s.i];
    const w = wordById.get(id);
    const { before, after } = splitExample(w);
    const prompt = {
      mean: `<p class="todo">Từ này nghĩa là gì?</p><h1 class="term" lang="en">${esc(w.en)}</h1><p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>`,
      word: `<p class="todo">Từ nào mang nghĩa này?</p><h1 class="term is-vi">${esc(shortMeaning(w.vi))}</h1>`,
      gap: `<p class="todo">Chọn từ điền vào chỗ trống</p><h1 class="gap" lang="en">${esc(before)}<span class="hole" role="img" aria-label="chỗ trống"></span>${esc(after)}</h1><p class="ex-vi">${esc(w.exVi)}</p>`,
    }[kind];
    const at = s.i;
    quickPick({
      page,
      head: (picked) => `${studyBar("quiz", at + (picked ? 1 : 0), s.queue.length)}<section class="prompt">${prompt}</section>`,
      options: makeOptions(w, kind, lesson.words),
      answer: id,
      english: kind !== "mean",
      explain: (chosen) => explainWord(w, wordById.get(chosen)),
      after: () => (s.i === s.queue.length - 1 ? "Sang câu đọc đề" : "Câu tiếp theo"),
      onPick: (ok) => {
        // Sai thì hỏi lại từ đó ở cuối lượt.
        s = { ...s, first: { ...s.first, [id]: s.first[id] ?? ok }, queue: ok ? s.queue : [...s.queue, { id, kind }] };
      },
      onNext: () => (s.i + 1 < s.queue.length ? go({ i: s.i + 1 }) : go({ stage: "exam", i: 0 })),
    });
  }

  function exam() {
    show(`${studyBar("exam", 0, 1)}<div class="exam"></div>`, page);
    askQuestion(lesson.q, main.querySelector(".exam"), {
      after: "Xem điểm",
      onCheck: (ok) => store.setExam(n, ok),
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
    const names = missed.map((w) => `<span lang="en">${esc(w.en)}</span>`).join(", ");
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
      { title: `Xong buổi ${n}`, tab: TAB });
    on.acts = {};
    on.keys = null;
  }

  function render() {
    hush();
    ({ cards, quiz, exam })[s.stage]();
  }
  render();
}

/* ---------- Câu tập đọc đề ---------- */

export function readingPage() {
  show(`
    <a class="back" href="#/buoi">Tiếng Anh</a>
    <h1>Tập đọc đề</h1>
    <section class="block">
      <h2>Bốn bước đọc một câu hỏi</h2>
      <ol class="steps">${STEPS.map(([name, text], i) => `<li>${bubble(i + 1)}<div><strong>${esc(name)}</strong><p>${esc(text)}</p></div></li>`).join("")}</ol>
    </section>
    <section class="block">
      <h2>${LESSONS.length} câu tập đọc</h2>
      <ul class="rows">${LESSONS.map((l) => {
        const ok = store.examState(l.n);
        return `<li><a href="#/de/${l.n}">${bubble(l.n, markOf(ok))}<span>${esc(l.title)}</span>${ok === undefined ? "" : `<small>${ok ? "Đúng" : "Làm lại"}</small>`}</a></li>`;
      }).join("")}</ul>
    </section>
    <section class="block">
      <h2>Sáu câu chốt hay gặp</h2>
      <ul class="asks">${ASKS.map(([text, vi, note]) => `<li><p lang="en">${esc(text)} ${sayBtn(text)}</p><p class="ex-vi">${esc(vi)}</p><p class="note">${esc(note)}</p></li>`).join("")}</ul>
    </section>`, { title: "Tập đọc đề", tab: TAB });
}

export function readingQuestion(n) {
  const l = lessonByN.get(n);
  const next = n < LESSONS.length ? `#/de/${n + 1}` : "#/de";
  show(`
    <a class="back" href="#/de">Tập đọc đề</a>
    <h1 class="small">Câu ${n}: ${esc(l.title)}</h1>
    <div class="exam"></div>`, { title: `Câu đọc đề ${n}`, tab: TAB });
  askQuestion(l.q, main.querySelector(".exam"), {
    after: n < LESSONS.length ? "Câu tiếp theo" : "Về danh sách",
    onCheck: (ok) => store.setExam(n, ok),
    onNext: () => { location.hash = next; },
  });
}

/* ---------- Tra từ ---------- */

const INDEX = toIndex(WORDS, (w) => w);
const FILTERS = [["all", "Tất cả"], ["known", "Đã học"], ["missed", "Hay quên"]];

export function lookup() {
  let only = "all";
  show(`
    <a class="back" href="#/buoi">Tiếng Anh</a>
    <h1>Tra từ</h1>
    <input class="search" id="q" type="search" placeholder="Tiếng Anh, tiếng Việt hoặc tên dịch vụ" aria-label="Tìm từ" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div class="tools" role="group" aria-label="Lọc từ">${FILTERS.map(([id, name]) => `<button type="button" class="chip" data-act="filter" data-id="${id}" aria-pressed="${id === only}">${name}</button>`).join("")}</div>
    <p class="note" id="found" aria-live="polite"></p>
    <ul class="words" id="list"></ul>`, { title: "Tra từ", tab: TAB });
  const input = main.querySelector("#q");
  const list = main.querySelector("#list");
  const found = main.querySelector("#found");

  function draw() {
    const passes = { all: () => true, known: (w) => store.knows(w.id), missed: (w) => store.oftenMissed(w.id) }[only];
    const hits = search(INDEX, input.value).filter(passes);
    list.innerHTML = hits.map((w) => wordRow(w, { from: true })).join("");
    if (hits.length) found.textContent = `${hits.length} từ`;
    else if (input.value.trim()) found.textContent = "Không có từ nào khớp. Thử gõ ngắn hơn, hoặc tìm ở trang Dịch vụ.";
    else found.textContent = only === "known" ? "Chưa học từ nào. Bắt đầu từ buổi 1." : "Chưa có từ nào bị quên từ hai lần trở lên.";
  }

  input.addEventListener("input", draw);
  on.acts = {
    filter: (el) => {
      only = el.dataset.id;
      for (const b of main.querySelectorAll(".chip")) b.setAttribute("aria-pressed", String(b === el));
      draw();
    },
  };
  draw();
}
