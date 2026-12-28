// Phần tiếng Anh: danh sách buổi, học một buổi, câu tập đọc đề, tra từ.
import { PHASES, LESSONS, WORDS, wordById, lessonByN } from "./data.js";
import { STEPS, ASKS } from "../data/doc-de.js";
import * as store from "./store.js";
import { shortMeaning, makeQueue, makeOptions } from "./quiz.js";
import { say, hush } from "./speak.js";
import { toIndex, search } from "./search.js";
import { unitsOf, entries } from "./gloss.js";
import { english, example, wordOf, glossChip } from "./english.js";
import { quickPick, askQuestion } from "./question.js";
import { main, esc, sayBtn, closeBtn, cue, bubble, markOf, more, aiBox, on, onControl, show, toTop } from "./ui.js";

const TAB = "buoi";

/* ---------- Từ ---------- */

// from: ghi kèm từ này ở buổi nào.
export const wordRow = (w, { from = false } = {}) => `
  <li class="word">
    <details>
      <summary>
        <span class="w-en" lang="en">${esc(w.en)}</span>
        <span class="ipa">${esc(w.ipa)}</span>
        <span class="w-vi"><span>${esc(w.vi)}</span></span>
      </summary>
      <div class="w-more" data-more="word" data-id="${w.id}" ${from ? "data-from" : ""}></div>
    </details>
    ${sayBtn(w.en)}
  </li>`;

more.word = ({ id, from }) => {
  const w = wordById.get(id);
  const l = lessonByN.get(w.n);
  return `
    <p class="ex" lang="en">${example(w)}</p>
    <p class="ex-vi">${esc(w.exVi)}</p>
    ${cue(w.hint)}
    ${from === undefined ? "" : `<p><a href="#/buoi/${w.n}">${l.name}: ${esc(l.title)}</a></p>`}
    ${aiBox(`tu-${id}`, "Nhờ AI giảng thêm")}`;
};

// Mặt thẻ của một từ. corner: chữ nhỏ ở góc phải, open: đã mở nghĩa chưa.
export const wordCard = (w, corner, open = true) => `
  <article class="sheet ruled">
    <p class="pos">${esc(w.pos)}<span>${corner}</span></p>
    <h1 class="term" lang="en">${esc(w.en)}</h1>
    <p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>
    ${open ? `<p class="mean">${esc(w.vi)}</p>` : ""}
    <p class="ex ${open ? "draw" : ""}" lang="en">${example(w, { hide: !open })} ${sayBtn(w.ex.replaceAll("**", ""))}</p>
    ${open ? `<p class="ex-vi">${esc(w.exVi)}</p>` : ""}
  </article>
  ${open ? cue(w.hint) : ""}
  <div class="tools">${glossChip()}</div>`;

// Mẫu câu của một buổi chữ nền. closed: bản dịch đang che, để tự dịch thử trước.
const patternLines = (p, closed = false) => `
  <article class="sheet question">${p.lines.map(([text, vi]) => `
    <div class="line">
      <p lang="en">${english(text)} ${sayBtn(text)}${closed ? '<button type="button" class="tr" data-act="line" aria-expanded="false">dịch</button>' : ""}</p>
      <p class="ex-vi" ${closed ? "hidden" : ""}>${esc(vi)}</p>
    </div>`).join("")}</article>
  <div class="tools">${glossChip()}</div>`;

/* ---------- Các buổi ---------- */

export function lessonsPage() {
  const next = store.nextLesson();
  show(`
    <h1>${LESSONS.length} buổi tiếng Anh</h1>
    <p class="lead">Mỗi buổi 10 từ và 1 câu tập đọc, chừng 15 phút. Trong câu tiếng Anh, chữ nào cũng có nghĩa ghi ngay bên dưới. Chạm vào chữ để xem kỹ hơn và nghe đọc. Từ nào ôn mà nhớ chắc rồi thì tự hết ghi nghĩa.</p>
    <div class="btns">
      <a class="btn quiet" href="#/tra">Tra từ</a>
      <a class="btn quiet" href="#/de">Tập đọc đề</a>
      <a class="btn quiet" href="#/choi">Trò chơi</a>
    </div>
    ${PHASES.map((p, i) => `
      <section class="block">
        <h2>Chặng ${i + 1}: ${esc(p.title)}</h2>
        ${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}
        <ul class="rows">${p.lessons.map((l) => {
          const done = store.lessonState(l.n);
          return `<li><a href="#/buoi/${l.n}">${bubble(l.no, done ? "is-done" : l.n === next ? "is-next" : "")}<span>${esc(l.title)}</span>${done ? `<small>${done.score}/10</small>` : ""}</a></li>`;
        }).join("")}</ul>
      </section>`).join("")}`, { title: "Tiếng Anh", tab: TAB });
}

export function lessonPage(n) {
  const l = lessonByN.get(n);
  const at = LESSONS.indexOf(l);
  const done = store.lessonState(n);
  const draft = store.draftOf(n);
  const side = (other) => (other ? `<a href="#/buoi/${other.n}">${other.name}</a>` : "<span></span>");
  show(`
    <a class="back" href="#/buoi">Các buổi</a>
    <h1>${l.name}: ${esc(l.title)}</h1>
    <p class="lead">${esc(l.intro)}</p>
    <div class="btns">
      <a class="btn" href="#/hoc/${n}">${draft ? "Học tiếp" : done ? "Học lại" : "Học buổi này"}</a>
      ${draft || done ? "" : '<button type="button" class="btn quiet" data-act="skip">Làm thử luôn</button>'}
      <a class="btn quiet" href="#/de/${n}">Câu đọc đề</a>
    </div>
    <section class="block">
      <header class="split">
        <h2>10 từ của buổi này</h2>
        <button type="button" class="chip is-switch" data-act="hide-vi" aria-pressed="false">Che nghĩa</button>
      </header>
      <ul class="words">${l.words.map((w) => wordRow(w)).join("")}</ul>
    </section>
    ${l.pattern ? `
      <section class="block pattern">
        <h2>Mẫu câu: ${esc(l.pattern.title)}</h2>
        <p class="try">${esc(l.pattern.note)}</p>
        ${patternLines(l.pattern)}
      </section>` : ""}
    <nav class="pager" aria-label="Chuyển buổi">${side(LESSONS[at - 1])}${side(LESSONS[at + 1])}</nav>`, { title: l.name, tab: TAB });
  on.acts = {
    skip: () => {
      store.saveDraft({ n, stage: "quiz", i: 0, queue: makeQueue(l.words), first: {} });
      location.hash = `#/hoc/${n}`;
    },
    "hide-vi": (el) => {
      const hidden = main.querySelector(".words").classList.toggle("hide-vi");
      el.setAttribute("aria-pressed", String(hidden));
    },
  };
}

/* ---------- Học một buổi: xem từ, làm thử, xem mẫu câu (chỉ chữ nền), đọc đề ---------- */

const STAGES = [["cards", "Xem từ"], ["quiz", "Làm thử"], ["pattern", "Mẫu câu"], ["exam", "Đọc đề"]];

const barOf = (stages, stage, done, total) => `
  <div class="bar">
    ${closeBtn("#/", "Thoát, lưu lại chỗ đang học")}
    <ol class="stages">${stages.map(([, name], me) => {
      const at = stages.findIndex(([id]) => id === stage);
      const fill = me < at ? 1 : me === at ? done / total : 0;
      return `<li ${me === at ? 'aria-current="step"' : ""} style="--fill:${fill}"><span>${name}</span></li>`;
    }).join("")}</ol>
  </div>`;

export const explainWord = (w, chosen) => `
  <section class="verdict ${chosen === w ? "is-ok" : "is-no"}" aria-live="polite">
    <h2>${chosen === w ? "Đúng" : "Chưa đúng"}</h2>
    <p class="answer"><b lang="en">${esc(w.en)}</b> ${sayBtn(w.en)}<span>${esc(w.vi)}</span></p>
    <p class="ex" lang="en">${example(w)}</p>
    <p class="ex-vi">${esc(w.exVi)}</p>
    ${cue(w.hint)}
    ${chosen === w ? "" : `<p class="mixed">Đừng lẫn với <b lang="en">${esc(chosen.en)}</b>: ${esc(chosen.vi)}</p>`}
  </section>`;

export function study(n) {
  const lesson = lessonByN.get(n);
  let s = store.draftOf(n) ?? { n, stage: "cards", i: 0 };
  const page = { title: `Học ${lesson.name.toLowerCase()}`, focus: true };
  const stages = STAGES.filter(([id]) => id !== "pattern" || lesson.pattern);
  const studyBar = (stage, done, total) => barOf(stages, stage, done, total);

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
    const prompt = {
      mean: `<p class="todo">Từ này nghĩa là gì?</p><h1 class="term" lang="en">${esc(w.en)}</h1><p class="ipa">${esc(w.ipa)} ${sayBtn(w.en)}</p>`,
      word: `<p class="todo">Từ nào mang nghĩa này?</p><h1 class="term is-vi">${esc(shortMeaning(w.vi))}</h1>`,
      gap: `<p class="todo">Chọn từ điền vào chỗ trống</p><h1 class="gap" lang="en">${example(w, { hole: true })}</h1><p class="ex-vi">${esc(w.exVi)}</p>`,
    }[kind];
    const at = s.i;
    quickPick({
      page,
      head: (picked) => `${studyBar("quiz", at + (picked ? 1 : 0), s.queue.length)}<section class="prompt">${prompt}</section>`,
      options: makeOptions(w, kind, lesson.words),
      answer: id,
      english: kind !== "mean",
      explain: (chosen) => explainWord(w, wordById.get(chosen)),
      after: () => {
        if (s.i < s.queue.length - 1) return "Câu tiếp theo";
        return lesson.pattern ? "Xem mẫu câu" : "Sang câu đọc đề";
      },
      onPick: (ok) => {
        // Sai thì hỏi lại từ đó ở cuối lượt.
        s = { ...s, first: { ...s.first, [id]: s.first[id] ?? ok }, queue: ok ? s.queue : [...s.queue, { id, kind }] };
      },
      onNext: () => (s.i + 1 < s.queue.length ? go({ i: s.i + 1 }) : go({ stage: lesson.pattern ? "pattern" : "exam", i: 0 })),
    });
  }

  function pattern() {
    const { title, note } = lesson.pattern;
    show(`
      ${studyBar("pattern", 1, 1)}
      <h1 class="small">Mẫu câu: ${esc(title)}</h1>
      <p class="lead">${esc(note)}</p>
      <p class="try">Tự dịch từng câu, rồi bấm “dịch” để so lại.</p>
      ${patternLines(lesson.pattern, true)}
      <div class="dock"><button type="button" class="btn grow" data-act="next">Sang câu đọc đề</button></div>`, page);
    const next = () => go({ stage: "exam", i: 0 });
    on.acts = {
      next,
      line: (el) => {
        const vi = el.closest(".line").querySelector(".ex-vi");
        vi.hidden = !vi.hidden;
        el.setAttribute("aria-expanded", String(!vi.hidden));
      },
    };
    on.keys = (e) => { if (e.key === "Enter" && !onControl()) next(); };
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
    const next = lessonByN.get(store.nextLesson());
    show(`
      <h1>Xong ${lesson.name.toLowerCase()}</h1>
      <section class="sheet marks">
        <div><h2>Điểm</h2><p class="red big">${score}</p></div>
        <div><h2>Lời phê</h2><p class="red">${remark}</p><p class="red">${examOk ? "Câu đọc đề làm đúng." : "Câu đọc đề còn sai, nên làm lại một lần."}</p></div>
      </section>
      <div class="btns">
        <a class="btn" href="#/">Về trang chính</a>
        ${next ? `<a class="btn quiet" href="#/hoc/${next.n}">Học luôn ${next.name.toLowerCase()}</a>` : ""}
      </div>
      ${missed.length ? `<section class="block"><h2>Từ cần nhìn lại</h2><ul class="words">${missed.map((w) => wordRow(w)).join("")}</ul></section>` : ""}`,
      { title: `Xong ${lesson.name.toLowerCase()}`, tab: TAB });
    on.acts = {};
    on.keys = null;
  }

  function render() {
    hush();
    ({ cards, quiz, pattern, exam })[s.stage]();
  }
  render();
}

/* ---------- Câu tập đọc đề ---------- */

const EASY = LESSONS.filter((l) => l.pattern);
const REAL = LESSONS.filter((l) => !l.pattern);

export function readingPage() {
  show(`
    <a class="back" href="#/buoi">Tiếng Anh</a>
    <h1>Tập đọc đề</h1>
    <section class="block">
      <h2>Bốn bước đọc một câu hỏi</h2>
      <ol class="steps">${STEPS.map(([name, text], i) => `<li>${bubble(i + 1)}<div><strong>${esc(name)}</strong><p>${esc(text)}</p></div></li>`).join("")}</ol>
    </section>
    ${[["câu dễ, toàn chữ nền", EASY], ["câu kiểu đề thi", REAL]].map(([name, list]) => `
      <section class="block">
        <h2>${list.length} ${name}</h2>
        <ul class="rows">${list.map((l) => {
          const ok = store.examState(l.n);
          return `<li><a href="#/de/${l.n}">${bubble(l.no, markOf(ok))}<span>${esc(l.title)}</span>${ok === undefined ? "" : `<small>${ok ? "Đúng" : "Làm lại"}</small>`}</a></li>`;
        }).join("")}</ul>
      </section>`).join("")}
    <section class="block">
      <h2>Sáu câu chốt hay gặp</h2>
      <ul class="asks">${ASKS.map(([text, vi, note]) => `<li><p lang="en">${english(text)} ${sayBtn(text)}</p><p class="ex-vi">${esc(vi)}</p><p class="note">${esc(note)}</p></li>`).join("")}</ul>
    </section>`, { title: "Tập đọc đề", tab: TAB });
}

export function readingQuestion(n) {
  const l = lessonByN.get(n);
  const next = LESSONS[LESSONS.indexOf(l) + 1];
  show(`
    <a class="back" href="#/de">Tập đọc đề</a>
    <h1 class="small">${l.name}: ${esc(l.title)}</h1>
    <div class="exam"></div>`, { title: `Câu đọc đề, ${l.name.toLowerCase()}`, tab: TAB });
  askQuestion(l.q, main.querySelector(".exam"), {
    after: next ? "Câu tiếp theo" : "Về danh sách",
    onCheck: (ok) => store.setExam(n, ok),
    onNext: () => { location.hash = next ? `#/de/${next.n}` : "#/de"; },
  });
}

/* ---------- Tra từ: gõ một chữ, hoặc dán cả câu đề ---------- */

const INDEX = toIndex(WORDS, (w) => w);
const FILTERS = [["all", "Tất cả"], ["known", "Đã học"], ["missed", "Hay quên"]];
const MOST = 40; // số chữ ngoài bài học hiện ra nhiều nhất

// Những chữ có trong từ điển mà không buổi nào dạy. Các dạng của cùng một chữ thì gộp làm một.
let others = null;
const otherIndex = () => (others ??= toIndex(
  entries().filter(([key, e]) => key === e.forms[0] && (e.vi || e.note) && !/^-|-$/.test(key) && !wordOf(key)).map(([, e]) => e),
  (e) => ({ en: e.forms, vi: e.vi, hint: e.note }),
));

// Hiện đúng dạng đang gõ: gõ php thì ra PHP, dù dòng đó mở đầu bằng JavaScript.
function otherRow(e, key) {
  const en = e.titles.find((t) => t.toLowerCase().startsWith(key)) ?? e.titles[0];
  return `
    <li class="word is-other">
      <p><span class="w-en" lang="en">${esc(en)}</span> ${e.vi ? `<span class="w-vi">${esc(e.vi)}</span>` : ""}${e.note ? `<span class="note tip-note">${esc(e.note)}</span>` : ""}</p>
      ${sayBtn(en)}
    </li>`;
}

// Từ bốn chữ trở lên, không có dấu tiếng Việt, và phần lớn là chữ từ điển biết.
function isSentence(text) {
  if (text.trim().split(/\s+/).length < 4 || /[\u0102\u0103\u0110\u0111\u01a0-\u01b0\u1ea0-\u1ef9]/.test(text)) return false;
  const units = unitsOf(text);
  return units.filter((u) => !u.unknown).length > units.length * 0.6;
}

// Chữ chép từ web hay PDF hay lẫn dấu cách lạ và chữ dính (ﬁ), để nguyên thì tra không ra.
const tidy = (text) => text.normalize("NFKC").replace(/[\u00ad\u200b-\u200d\ufeff]/g, "").replace(/[^\S\n]+/g, " ");

// Chép từ PDF thì câu hay bị ngắt giữa chừng: dòng sau mở đầu bằng chữ thường là nối vào dòng trước.
const pasted = (text) => `
  <article class="sheet question">${text.trim().replace(/\s*\n\s*(?=[a-z])/g, " ").split(/\n+/).map((line) => `<div class="line"><p lang="en">${english(line)}</p></div>`).join("")}</article>
  <div class="tools">
    ${glossChip()}
    <button type="button" class="chip" data-act="clear">Xoá, dán câu khác</button>
    <a class="chip" href="https://translate.google.com/?sl=en&tl=vi&text=${encodeURIComponent(text.trim().slice(0, 4000))}" target="_blank" rel="noopener">Dịch cả đoạn bằng Google</a>
  </div>
  ${aiBox(`dan-${text.trim()}`, "Hỏi AI về đoạn này")}`;

export function lookup() {
  let only = "all";
  show(`
    <a class="back" href="#/buoi">Tiếng Anh</a>
    <h1>Tra từ</h1>
    <p class="lead">Gõ một từ để tra. Gặp câu tiếng Anh ở chỗ khác, như đề trong khoá học, thì dán cả câu vào đây để xem nghĩa từng chữ.</p>
    <textarea class="search" id="q" rows="1" placeholder="Gõ từ, hoặc dán cả câu" aria-label="Gõ từ hoặc dán câu tiếng Anh" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
    <div id="out"></div>`, { title: "Tra từ", tab: TAB });
  const input = main.querySelector("#q");
  const out = main.querySelector("#out");

  function wordsHtml(typed) {
    const passes = { all: () => true, known: (w) => store.knows(w.id), missed: (w) => store.oftenMissed(w.id) }[only];
    const key = typed.trim().toLowerCase();
    const direct = wordOf(key); // gõ hosted thì ra ngay host
    const hits = [...new Set([direct, ...search(INDEX, typed)])].filter((w) => w && passes(w));
    const others = key && only === "all" ? search(otherIndex(), typed).slice(0, MOST) : [];
    const exact = others.filter((e) => e.forms.includes(key));
    const rest = others.filter((e) => !exact.includes(e));
    const count = hits.length + exact.length;
    let found = `${count} từ`;
    if (!count && key) found = rest.length ? "Không có đúng chữ này trong các buổi học." : "Không có từ nào khớp. Thử gõ ngắn hơn, hoặc tìm ở trang Dịch vụ.";
    else if (!count) found = only === "known" ? "Chưa học từ nào. Bắt đầu từ buổi nền 1." : "Chưa có từ nào bị quên từ hai lần trở lên.";
    return `
      <div class="tools" role="group" aria-label="Lọc từ">${FILTERS.map(([id, name]) => `<button type="button" class="chip" data-act="filter" data-id="${id}" aria-pressed="${id === only}">${name}</button>`).join("")}</div>
      <p class="note" id="found" aria-live="polite">${found}</p>
      ${count ? `<ul class="words">${exact.map((e) => otherRow(e, key)).join("")}${hits.map((w) => wordRow(w, { from: true })).join("")}</ul>` : ""}
      ${rest.length ? `<section class="block"><h2>Chữ khác trong từ điển</h2><ul class="words">${rest.map((e) => otherRow(e, key)).join("")}</ul></section>` : ""}`;
  }

  function draw() {
    const text = tidy(input.value);
    const whole = isSentence(text);
    input.style.height = "auto";
    input.style.height = `${input.scrollHeight + 3}px`; // cộng hai đường viền
    out.innerHTML = whole ? pasted(text) : wordsHtml(text);
    return whole;
  }

  // Dán cả câu thì đóng bàn phím, để thấy ngay nghĩa ở dưới.
  input.addEventListener("input", (e) => { if (draw() && e.inputType === "insertFromPaste") input.blur(); });
  // Đang gõ một từ mà bấm Enter thì chỉ đóng bàn phím, không xuống dòng.
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing && !input.value.includes("\n")) { e.preventDefault(); input.blur(); }
  });
  on.acts = {
    filter: (el) => { only = el.dataset.id; draw(); },
    clear: () => { input.value = ""; draw(); input.focus(); },
  };
  draw();
}
