// Luyện đề: câu theo tuần, sổ câu sai, thi thử có bấm giờ, và bảng xem đã thi được chưa.
import { WEEKS } from "./data.js";
import { DOMAINS, PRACTICE, PAPERS, questionById } from "./bank.js";
import { FACTS } from "../data/doc-de.js";
import * as store from "./store.js";
import { shuffle, seeded } from "./quiz.js";
import { askQuestion, questionText, optionList, signs, askAi, optionsOf, isRight, togglePick } from "./question.js";
import { main, esc, bubble, markOf, closeBtn, dayText, on, sure, show, toTop } from "./ui.js";

const TAB = "luyen";
const GOAL = 80; // mốc phần trăm của trang này, để có khoảng dư so với điểm đậu
const FULL = { minutes: 130, extra: 30 };
const SHORT = { size: 20, minutes: 40, byDomain: [6, 5, 5, 4] };
const SCOPE = WEEKS.filter((w) => w.learn).length;
const KIND = { f: "Đề số 1", g: "Đề số 2", h: "Đề số 3", s: `Đề ngắn ${SHORT.size} câu`, o: "Đề ngoài" };
const SAVE_FOR = { f: 23, g: 24, h: 25 }; // tuần nên làm từng đề
const SIZE = PAPERS.f.length; // cả ba đề như nhau

const sum = (list) => list.reduce((a, b) => a + b, 0);
const percent = (m) => (m.k === "o" ? m.pct : Math.round((sum(m.r) / sum(m.n)) * 100));

/* ---------- Trang chính của phần luyện đề ---------- */

// Đề lạ: đề ngoài, hoặc lần đầu làm một đề trên trang. Làm lại thì nhớ đáp án nên không tính.
const freshMocks = () => store.mocks().filter((m, i, all) => m.k === "o" || (PAPERS[m.k] && all.findIndex((x) => x.k === m.k) === i));

function readiness() {
  const weeks = WEEKS.filter((w, i) => w.learn && store.ticked(i + 1, store.DONE)).length;
  const kinds = Object.keys(PAPERS);
  const sat = kinds.filter((k) => store.mocks().some((m) => m.k === k)).length;
  const fresh = freshMocks().slice(-2).map(percent);
  return [
    [weeks === SCOPE, "Đi hết phạm vi đề", `${weeks}/${SCOPE} tuần trong lộ trình`],
    [sat === kinds.length, `Làm đủ ba đề ${SIZE} câu trên trang này`, sat ? `Đã làm ${sat}/${kinds.length} đề` : "Để dành tới tuần 23, làm sớm thì phí đề"],
    [fresh.length === 2 && fresh.every((p) => p >= GOAL), `Hai đề lạ gần nhất đạt ${GOAL}%`, fresh.length ? `${fresh.map((p) => `${p}%`).join(", ")}${fresh.length < 2 ? ", còn thiếu một đề" : ""}` : "Tính cả đề làm lần đầu trên trang này và đề từ nguồn khác"],
  ];
}

export function practicePage() {
  const live = store.livePaper();
  const wrong = store.wrongIds().length;
  const history = [...store.mocks()].reverse();
  show(`
    <h1>Luyện đề</h1>
    <section class="block">
      <h2>Đã thi được chưa?</h2>
      <ul class="plan">${readiness().map(([done, title, note]) => `
        <li class="${done ? "is-done" : ""}">${bubble(done ? "✓" : "", done ? "is-done" : "")}<div><strong>${title}</strong><span>${note}</span></div></li>`).join("")}</ul>
      <p class="note">Đủ cả ba thì đăng ký thi. Mốc ${GOAL}% do trang này đặt ra để có khoảng dư, không phải của AWS.</p>
    </section>

    <section class="block">
      <h2>Thi thử</h2>
      <p>${live ? `Đang làm dở câu ${live.i + 1}/${live.ids.length}, còn ${clock(live.left)}.` : `Ba đề đủ ${SIZE} câu trong ${FULL.minutes} phút, và đề ngắn ${SHORT.size} câu trong ${SHORT.minutes} phút.`}</p>
      <div class="btns">
        <a class="btn" href="${live ? "#/thi/lam" : "#/thi"}">${live ? "Làm tiếp" : "Vào phòng thi"}</a>
        ${store.lastPaper() ? '<a class="btn quiet" href="#/thi/ket-qua">Xem bài vừa nộp</a>' : ""}
      </div>
    </section>

    <section class="block">
      <h2>Sổ câu sai</h2>
      <p>${wrong ? `Có ${wrong} câu lần gần nhất làm sai. Làm lại đúng thì câu đó tự ra khỏi sổ.` : "Chưa có câu nào. Câu luyện và câu thi thử làm sai sẽ tự vào đây."}</p>
      ${wrong ? `<div class="btns"><a class="btn quiet" href="#/luyen/sai">Làm lại ${wrong} câu</a></div>` : ""}
    </section>

    <section class="block">
      <h2>Câu luyện theo tuần</h2>
      <ul class="rows">${WEEKS.slice(0, SCOPE).map((w, i) => {
        const list = PRACTICE.filter((q) => q.w === i + 1);
        const right = list.filter((q) => store.quizState(q.id)).length;
        const tried = list.some((q) => store.quizState(q.id) !== undefined);
        return `<li><a href="#/luyen/tuan-${i + 1}">${bubble(i + 1, right === list.length ? "is-ok" : "")}<span>${esc(w.title)}</span><small>${tried ? `${right}/${list.length} đúng` : ""}</small></a></li>`;
      }).join("")}</ul>
      <p class="note">Câu hỏi do trang này tự soạn, không phải đề thật. Cuối lộ trình vẫn nên làm thêm đề từ nguồn khác.</p>
    </section>

    <section class="block">
      <h2>Ghi điểm đề ngoài</h2>
      <p>Có thể bắt đầu với <a href="${FACTS.practice}" target="_blank" rel="noopener">bộ 20 câu miễn phí của AWS</a>, sau đó tìm thêm đề 65 câu có bấm giờ.</p>
      <form class="line-form">
        <label for="pct">Số câu đúng (%)</label>
        <input type="number" id="pct" min="0" max="100" step="1" inputmode="numeric" required>
        <button type="submit" class="btn">Lưu điểm</button>
      </form>
      ${history.length ? `
        <table class="history">
          <caption>Các lần thi thử</caption>
          <thead><tr><th>Ngày</th><th>Đề</th><th>Đúng</th><td></td></tr></thead>
          <tbody>${history.map((m, i) => `<tr><td>${dayText(m.on, true)}</td><td>${KIND[m.k]}</td><td>${percent(m)}%</td><td><button type="button" class="link" data-act="drop" data-i="${i}" aria-label="Xoá lần thi ngày ${dayText(m.on)}">Xoá</button></td></tr>`).join("")}</tbody>
        </table>` : ""}
    </section>

    <section class="block">
      <h2>Kỳ thi SAA-C03</h2>
      <ul class="facts">${FACTS.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="note">Theo trang của AWS, xem ngày ${FACTS.checked}: ${FACTS.links.map(([name, url]) => `<a href="${url}" target="_blank" rel="noopener">${esc(name)}</a>`).join(", ")}.</p>
    </section>`, { title: "Luyện đề", tab: TAB });

  main.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    store.addMock({ k: "o", on: store.isoDay(), pct: Math.round(Number(main.querySelector("#pct").value)) });
    practicePage();
  });
  on.acts = {
    drop: (el) => {
      if (!sure(el, "Xoá hẳn")) return;
      store.removeMock(history[Number(el.dataset.i)]);
      practicePage();
    },
  };
}

/* ---------- Làm một bộ câu: theo tuần, theo mảng, hoặc trong sổ câu sai ---------- */

const weekLink = (q) => `<p><a href="#/lo-trinh/${q.w}">Phần này ở tuần ${q.w}: ${esc(WEEKS[q.w - 1].title)}</a></p>`;

function setOf(key) {
  const [kind, arg] = key.split("-");
  const n = Number(arg);
  if (kind === "tuan" && WEEKS[n - 1]?.learn) {
    return { title: `Câu luyện tuần ${n}`, list: PRACTICE.filter((q) => q.w === n), back: `#/lo-trinh/${n}`, backText: `Tuần ${n}` };
  }
  if (kind === "mang" && DOMAINS[n]) {
    return { title: `Câu luyện mảng ${DOMAINS[n]}`, list: PRACTICE.filter((q) => q.d === n), back: "#/luyen", backText: "Luyện đề" };
  }
  if (kind === "sai") {
    const list = shuffle(store.wrongIds(n)).map((id) => questionById.get(id));
    return { title: DOMAINS[n] ? `Câu sai mảng ${DOMAINS[n]}` : "Sổ câu sai", list, back: "#/luyen", backText: "Luyện đề", fresh: true };
  }
  return null;
}

export function questionSet(key) {
  const set = setOf(key);
  if (!set?.list.length) return practicePage();
  const { title, list, back, backText, fresh } = set;
  const today = new Map(); // kết quả trong lượt này
  const stateOf = (q) => today.get(q.id) ?? (fresh ? undefined : store.quizState(q.id));

  function open(i) {
    const q = list[i];
    const last = i === list.length - 1;
    const dots = () => list.map((x, k) => `<button type="button" class="bubble ${markOf(stateOf(x))} ${k === i ? "is-here" : ""}" data-act="go" data-i="${k}" aria-label="Câu ${k + 1}" ${k === i ? 'aria-current="true"' : ""}>${k + 1}</button>`).join("");
    show(`
      <a class="back" href="${back}">${backText}</a>
      <h1 class="small">${title}</h1>
      <nav class="dots" aria-label="Các câu">${dots()}</nav>
      <div class="exam"></div>`, { title, tab: TAB });
    askQuestion(q, main.querySelector(".exam"), {
      after: last ? `Về ${backText.toLowerCase()}` : "Câu tiếp theo",
      more: weekLink(q),
      onCheck: (ok) => {
        today.set(q.id, ok);
        store.setQuiz(q.id, ok);
        main.querySelector(".dots").innerHTML = dots();
      },
      onNext: () => {
        if (last) location.hash = back;
        else go(i + 1);
      },
    });
    on.acts.go = (el) => go(Number(el.dataset.i));
  }

  const go = (i) => { open(i); toTop(); };
  const start = list.findIndex((q) => !stateOf(q));
  open(Math.max(0, start));
}

/* ---------- Phòng thi: chọn đề ---------- */

export const clock = (seconds) => {
  const s = Math.ceil(seconds);
  const two = (n) => String(n).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};

const studied = () => PRACTICE.filter((q) => store.ticked(q.w, store.DONE) || store.quizState(q.id) !== undefined);

// Đề ngắn trộn câu của những tuần đã học. Học chưa đủ thì lấy trong cả kho câu luyện.
function shortList() {
  const seen = studied();
  const pool = shuffle(seen.length >= SHORT.size ? seen : PRACTICE);
  const picked = SHORT.byDomain.flatMap((n, i) => pool.filter((q) => q.d === i + 1).slice(0, n));
  const more = pool.filter((q) => !picked.includes(q)).slice(0, SHORT.size - picked.length);
  return shuffle([...picked, ...more]);
}

export function examRoom() {
  const live = store.livePaper();
  const seen = studied().length;
  const kinds = Object.keys(PAPERS);
  const lastOf = (k) => store.mocks().filter((m) => m.k === k).at(-1);
  const next = kinds.find((k) => !lastOf(k)) ?? kinds[0];
  show(`
    <a class="back" href="#/luyen">Luyện đề</a>
    <h1>Phòng thi thử</h1>
    <p class="lead">Trong lúc làm không có nghĩa dưới chữ, không có bản dịch, không báo đúng sai, giống thi thật. Nộp bài xong mới xem được giải thích. Rời trang giữa chừng thì đồng hồ dừng, quay lại làm tiếp được.</p>
    ${live ? `
      <section class="block">
        <h2>Bài đang làm dở</h2>
        <p>${KIND[live.k]}: đang ở câu ${live.i + 1}, còn ${clock(live.left)}.</p>
        <div class="btns">
          <a class="btn" href="#/thi/lam">Làm tiếp</a>
          <button type="button" class="btn quiet" data-act="drop">Bỏ bài này</button>
        </div>
      </section>` : `
      <section class="block">
        <h2>Đề ${SIZE} câu, ${FULL.minutes} phút</h2>
        <p>Chia theo tỉ lệ các mảng của đề thật: ${Object.entries(DOMAINS).map(([d, name]) => `${PAPERS.f.filter((q) => q.d === Number(d)).length} câu ${name.toLowerCase()}`).join(", ")}. Câu của đề số 1 ngắn hơn, đề số 2 và số 3 dài như đề thật.</p>
        <fieldset class="papers">
          <legend>Chọn đề</legend>
          ${kinds.map((k) => {
            const last = lastOf(k);
            const side = last ? `Làm ngày ${dayText(last.on)}, đúng ${percent(last)}%` : `Để dành tới tuần ${SAVE_FOR[k]}`;
            return `<label class="check"><input type="radio" name="paper" value="${k}" ${k === next ? "checked" : ""}> ${KIND[k]} <small>${side}</small></label>`;
          }).join("")}
        </fieldset>
        <p class="note">Đề đã làm rồi thì còn nhớ đáp án, điểm lần sau sẽ cao hơn sức thật.</p>
        <label class="check"><input type="checkbox" id="extra"> Thêm ${FULL.extra} phút, nếu sẽ xin ESL +30</label>
        <div class="btns"><button type="button" class="btn" data-act="full">Bắt đầu tính giờ</button></div>
      </section>
      <section class="block">
        <h2>Đề ngắn ${SHORT.size} câu, ${SHORT.minutes} phút</h2>
        <p>${seen >= SHORT.size ? "Trộn câu luyện của những tuần đã học. Làm lại nhiều lần được, mỗi lần một đề khác." : "Mới học ít tuần nên đề này sẽ có cả phần chưa học. Đi hết khoảng 5 tuần rồi hãy làm."}</p>
        <div class="btns"><button type="button" class="btn quiet" data-act="short">Bắt đầu tính giờ</button></div>
      </section>`}`, { title: "Phòng thi thử", tab: TAB });

  const begin = (k, list, minutes) => {
    const left = minutes * 60;
    store.saveLive({ k, ids: list.map((q) => q.id), seed: Math.floor(Math.random() * 1e9), picks: {}, flags: [], i: 0, left, total: left });
    location.hash = "#/thi/lam";
  };
  on.acts = {
    full: () => {
      const k = main.querySelector('[name="paper"]:checked').value;
      begin(k, shuffle(PAPERS[k]), FULL.minutes + (main.querySelector("#extra").checked ? FULL.extra : 0));
    },
    short: () => begin("s", shortList(), SHORT.minutes),
    drop: (el) => {
      if (!sure(el, "Bấm lần nữa để bỏ hẳn")) return;
      store.saveLive(null);
      examRoom();
    },
  };
}

/* ---------- Đang thi ---------- */

// Đáp án xáo theo số của bài, nên mở lại hay xem lại vẫn đứng đúng chỗ cũ.
function sheetsOf(paper) {
  const random = seeded(paper.seed);
  return paper.ids.map((id) => {
    const q = questionById.get(id);
    return { q, options: shuffle(optionsOf(q), random), picks: paper.picks[id] ?? [] };
  });
}

export function sitExam() {
  const live = store.livePaper();
  if (!live) return location.replace("#/thi");
  const sheets = sheetsOf(live);
  const total = sheets.length;
  const page = { title: "Đang thi thử", focus: true };
  let view = "question"; // hoặc "list" (bảng câu), "submit" (hỏi lại trước khi nộp)

  const answered = (s) => s.picks.length === s.q.right.length;
  const flagged = (s) => live.flags.includes(s.q.id);
  const isLow = () => live.left < 600;

  const bar = () => `
    <div class="bar">
      ${closeBtn("#/thi", "Rời phòng thi, bài được giữ lại")}
      <p class="clock ${isLow() ? "is-low" : ""}" role="timer">${clock(live.left)}</p>
      <span class="left">Câu ${live.i + 1}/${total}</span>
      <button type="button" class="chip" data-act="list" aria-pressed="${view !== "question"}">Bảng câu</button>
    </div>`;

  function question() {
    const s = sheets[live.i];
    show(`
      ${bar()}
      <div class="exam">
        ${questionText(s.q, { bare: true })}
        <div class="tools"><button type="button" class="chip" data-act="flag" aria-pressed="${flagged(s)}">Đánh dấu xem lại</button></div>
        ${optionList(s.options, s.picks, { bare: true })}
        <div class="dock">
          <button type="button" class="btn quiet" data-act="prev" ${live.i ? "" : "disabled"}>Trước</button>
          <button type="button" class="btn grow" data-act="next">${live.i === total - 1 ? "Xem lại bài" : "Câu tiếp theo"}</button>
        </div>
      </div>`, page);
  }

  function list() {
    const open = sheets.filter((s) => !answered(s)).length;
    show(`
      ${bar()}
      <h1 class="small">Bảng câu</h1>
      <p class="note">Đã trả lời ${total - open}, chưa xong ${open}, đánh dấu ${live.flags.length}. Bấm vào số để mở câu đó.</p>
      <div class="dots">${sheets.map((s, i) => `<button type="button" class="bubble ${answered(s) ? "is-done" : ""} ${flagged(s) ? "is-flag" : ""} ${i === live.i ? "is-here" : ""}" data-act="go" data-i="${i}" aria-label="Câu ${i + 1}${answered(s) ? ", đã trả lời" : ", chưa xong"}${flagged(s) ? ", đánh dấu" : ""}">${i + 1}</button>`).join("")}</div>
      <div class="dock">${view === "submit"
        ? `<button type="button" class="btn quiet" data-act="back">Chưa nộp</button><button type="button" class="btn grow" data-act="submit">${open ? `Nộp dù còn ${open} câu` : "Nộp luôn"}</button>`
        : `<button type="button" class="btn quiet" data-act="back">Về câu ${live.i + 1}</button><button type="button" class="btn grow" data-act="ask">Nộp bài</button>`}</div>`, page);
  }

  function draw() {
    if (view === "question") question();
    else list();
  }

  function go(change) {
    Object.assign(live, change);
    view = "question";
    store.saveLive(live);
    draw();
    toTop();
  }

  function finish() {
    const r = [0, 0, 0, 0];
    const n = [0, 0, 0, 0];
    const marks = {};
    for (const { q, picks } of sheets) {
      marks[q.id] = isRight(q, picks);
      n[q.d - 1] += 1;
      r[q.d - 1] += Number(marks[q.id]);
    }
    stop();
    store.finishPaper(live, { k: live.k, on: store.isoDay(), r, n, min: Math.round((live.total - live.left) / 60) }, marks);
    location.hash = "#/thi/ket-qua";
  }

  // Đồng hồ chỉ chạy khi đang mở trang này. Máy ngủ hay chuyển sang tab khác thì tạm dừng.
  let last = Date.now();
  let beats = 0;
  const timer = setInterval(() => {
    const now = Date.now();
    const gap = (now - last) / 1000;
    last = now;
    if (document.hidden || gap > 5) return;
    live.left = Math.max(0, live.left - gap);
    if (!live.left) return finish();
    const el = main.querySelector(".clock");
    el.textContent = clock(live.left);
    el.classList.toggle("is-low", isLow());
    beats += 1;
    if (beats % 10 === 0) store.saveLive(live);
  }, 1000);
  const stop = () => clearInterval(timer);

  function pick(i) {
    const s = sheets[live.i];
    if (view !== "question" || !s.options[i]) return;
    s.picks = togglePick(s.picks, s.options[i].at, s.q.right.length);
    live.picks[s.q.id] = s.picks;
    store.saveLive(live);
    draw();
    main.querySelector(`.opt[data-i="${i}"]`).focus({ preventScroll: true });
  }

  function flag() {
    const { id } = sheets[live.i].q;
    live.flags = live.flags.includes(id) ? live.flags.filter((x) => x !== id) : [...live.flags, id];
    store.saveLive(live);
    draw();
    main.querySelector('[data-act="flag"]').focus({ preventScroll: true });
  }

  const see = (to) => { view = to; draw(); toTop(); };
  const next = () => (live.i < total - 1 ? go({ i: live.i + 1 }) : see("list"));
  const prev = () => live.i && go({ i: live.i - 1 });

  draw();
  on.leave = () => { stop(); if (store.livePaper()) store.saveLive(live); };
  on.acts = {
    pick: (el) => pick(Number(el.dataset.i)),
    go: (el) => go({ i: Number(el.dataset.i) }),
    list: () => see(view === "question" ? "list" : "question"),
    back: () => see(view === "submit" ? "list" : "question"),
    ask: () => see("submit"),
    submit: finish,
    flag, next, prev,
  };
  on.keys = (e) => {
    if (view !== "question") return;
    const at = "123456".indexOf(e.key);
    if (at >= 0) pick(at);
    else if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key.toLowerCase() === "f") flag();
  };
}

/* ---------- Kết quả và xem lại từng câu ---------- */

const unpicked = (s) => !s.picks.length;

export function examResult() {
  const paper = store.lastPaper();
  if (!paper) return examRoom();
  const sheets = sheetsOf(paper);
  const total = sheets.length;
  const right = sum(paper.r);
  const pct = percent(paper);
  const need = Math.ceil((total * GOAL) / 100) - right;
  const share = paper.r.map((r, i) => (paper.n[i] ? r / paper.n[i] : null));
  const known = share.filter((s) => s !== null);
  const low = Math.min(...known);
  const weakest = Math.max(...known) > low ? share.flatMap((s, i) => (s === low ? DOMAINS[i + 1] : [])) : [];
  show(`
    <a class="back" href="#/luyen">Luyện đề</a>
    <h1>Kết quả ${KIND[paper.k].toLowerCase()}</h1>
    <section class="sheet marks">
      <div><h2>Đúng</h2><p class="red big">${right}</p></div>
      <div>
        <h2>Lời phê</h2>
        <p class="red">${right}/${total} câu là ${pct}%, làm trong ${paper.min} phút${paper.left ? "" : ", hết giờ nên bài tự nộp"}. ${need > 0 ? `Thêm ${need} câu nữa là tới ${GOAL}%.` : `Qua mốc ${GOAL}%.`}</p>
        ${weakest.length ? `<p class="red">Yếu nhất: ${weakest.join(", ")}.</p>` : ""}
      </div>
    </section>
    <section class="block">
      <h2>Theo từng mảng</h2>
      <ul class="meters">${share.map((s, i) => (s === null ? "" : `<li><span>${DOMAINS[i + 1]}</span><span class="track" style="--fill:${s}"></span><span>${paper.r[i]}/${paper.n[i]}</span></li>`)).join("")}</ul>
      <p class="note">Vạch đứng là mốc ${GOAL}%. AWS chấm theo thang riêng, nên phần trăm ở đây không đổi thẳng ra mốc 720 điểm được.</p>
    </section>
    <section class="block">
      <h2>Xem lại từng câu</h2>
      <div class="dots">${sheets.map((s, i) => `<a class="bubble ${markOf(isRight(s.q, s.picks))}" href="#/thi/cau-${i + 1}" aria-label="Câu ${i + 1}, ${isRight(s.q, s.picks) ? "đúng" : "sai"}">${i + 1}</a>`).join("")}</div>
      <p class="note">Câu sai đã nằm trong sổ câu sai.</p>
    </section>`, { title: "Kết quả thi thử", tab: TAB });
}

export function examAnswer(n) {
  const paper = store.lastPaper();
  const sheets = paper ? sheetsOf(paper) : [];
  const s = sheets[n - 1];
  if (!s) return examResult();
  const ok = isRight(s.q, s.picks);
  const wrong = sheets.flatMap((x, i) => (isRight(x.q, x.picks) ? [] : i + 1));
  const nextWrong = wrong.find((i) => i > n);
  let title = ok ? "Đúng" : "Chưa đúng";
  if (unpicked(s)) title = "Bỏ trống";
  show(`
    <a class="back" href="#/thi/ket-qua">Kết quả</a>
    <h1 class="small">Câu ${n}, mảng ${DOMAINS[s.q.d]}</h1>
    <div class="exam">
      ${questionText(s.q, { done: true })}
      ${signs(s.q, ok, { title, more: weekLink(s.q) })}
      ${optionList(s.options, s.picks, { done: true })}
      ${askAi(s.q, s.options, s.picks)}
      <div class="dock">
        <a class="btn quiet" href="${n > 1 ? `#/thi/cau-${n - 1}` : "#/thi/ket-qua"}">Trước</a>
        ${n < sheets.length ? `<a class="btn quiet" href="#/thi/cau-${n + 1}">Sau</a>` : ""}
        <a class="btn grow" href="${nextWrong ? `#/thi/cau-${nextWrong}` : "#/thi/ket-qua"}">${nextWrong ? "Câu sai tiếp" : "Về kết quả"}</a>
      </div>
    </div>`, { title: `Xem lại câu ${n}`, tab: TAB });
}
