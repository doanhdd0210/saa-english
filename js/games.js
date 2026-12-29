// Trò chơi từ vựng. Không bắt buộc: chơi đúng không đổi lịch ôn, chữ trượt thì người chơi tự chọn có ôn lại không.
import { LESSONS, WORDS, SERVICES, wordById } from "./data.js";
import { PRACTICE } from "./bank.js";
import * as store from "./store.js";
import { shuffle, briefMeaning, apart, makeOptions } from "./quiz.js";
import { say, canSpeak } from "./speak.js";
import { english, pieces, pieceHtml, glossChip } from "./english.js";
import { quickPick, questionText, signs, keyMarks } from "./question.js";
import { wordRow, explainWord } from "./words.js";
import { serviceRow } from "./services.js";
import { main, LETTERS, esc, sayBtn, closeBtn, bubble, on, onControl, show, toTop } from "./ui.js";

/* ---------- Lấy chữ để chơi ----------
   slow, fast: chữ rơi lâu nhất và nhanh nhất mấy mili giây. Dịch vụ có nghĩa dài nên rơi chậm hơn. */

const DECKS = {
  words: {
    all: WORDS, knows: store.knows, missed: store.oftenMissed, forget: (id) => store.forget("words", id),
    front: (w) => w.en, back: (w) => briefMeaning(w.vi), row: wordRow, unit: "chữ", slow: 7000, fast: 2400,
  },
  svc: {
    all: [...SERVICES].sort((a, b) => a.w - b.w), knows: store.knowsService, missed: () => false, forget: (id) => store.forget("svc", id),
    front: (s) => s.name, back: (s) => s.what, row: serviceRow, unit: "dịch vụ", slow: 11000, fast: 4500,
  },
};
const MIN = 20; // chơi với ít nhất ngần này chữ, học chưa đủ thì mượn chữ của buổi sắp tới

// Khoảng một phần ba là chữ hay quên, còn lại là chữ đã học.
function handful({ all, knows, missed }, size) {
  const known = shuffle(all.filter((x) => knows(x.id)));
  const often = known.filter((x) => missed(x.id)).slice(0, Math.ceil(size / 3));
  const soon = all.filter((x) => !knows(x.id)).slice(0, Math.max(0, MIN - known.length));
  return [...new Set([...often, ...known, ...soon])].slice(0, size);
}

/* ---------- Khung chung ---------- */

const pageOf = (game) => ({ title: game.name, focus: true });
const barHtml = (middle) => `<div class="bar">${closeBtn("#/choi", "Thoát trò chơi")}${middle}</div>`;
const meterHtml = (fill, note) => barHtml(`<div class="meter" style="--fill:${fill}"></div><span class="left">${note}</span>`);
const minutes = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// value: số để so kỷ lục. missed: những mục bị trượt, lấy trong deck.
function finish(game, { value, remark, missed = [], deck }) {
  const old = store.saveBest(game.id, value, game.low);
  const beat = old !== undefined && (game.low ? value < old : value > old);
  let record = `Kỷ lục là ${game.text(old)}.`;
  if (old === undefined) record = "Ván đầu tiên, lấy làm mốc.";
  else if (beat) record = `Kỷ lục mới, lần trước là ${game.text(old)}.`;
  const known = missed.filter((x) => deck.knows(x.id));
  show(`
    <h1>${game.name}</h1>
    <section class="sheet marks">
      <div><h2>Kết quả</h2><p class="red big">${game.short(value)}</p></div>
      <div><h2>Lời phê</h2><p class="red">${remark}</p><p class="red">${record}</p></div>
    </section>
    <div class="btns">
      <button type="button" class="btn" data-act="again">Chơi lại</button>
      <a class="btn quiet" href="#/choi">Trò khác</a>
    </div>
    ${missed.length ? `
      <section class="block">
        <h2>${missed.length} ${deck.unit} bị trượt</h2>
        ${known.length ? `<p class="note try">Chỉ lỡ tay thì bỏ qua. Quên thật thì <button type="button" class="link" data-act="forget">cho vào phần ôn ngày mai</button></p>` : ""}
        <ul class="words">${missed.map((x) => deck.row(x)).join("")}</ul>
      </section>` : ""}`, { title: `Xong ${game.name.toLowerCase()}`, tab: "buoi" });
  on.acts = {
    again: () => { game.play(game); toTop(); },
    forget: (el) => {
      for (const x of known) deck.forget(x.id);
      el.closest("p").textContent = `Đã xếp ${known.length} ${deck.unit} vào phần ôn ngày mai.`;
    },
  };
  on.keys = null;
  on.leave = null;
  toTop();
}

/* ---------- Chữ rơi ---------- */

const LIVES = 3;
const STEP = 5; // bắt được ngần này chữ thì nhanh thêm một nấc

function falling(game, deckId) {
  const deck = DECKS[deckId];
  const pool = handful(deck, 60);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // máy tắt chuyển động thì đếm giây thay cho rơi
  const missed = new Set();
  let line = shuffle(pool);
  let caught = 0;
  let lives = LIVES;
  let now = null;
  let open = false; // đang chờ trả lời
  let fall = null;
  let wait = 0;
  let go = null; // việc của nút trong bảng tạm dừng

  show(`
    ${barHtml('<p class="clock" id="caught"></p><span class="left" id="speed"></span><span class="lives" role="img"></span>')}
    <section class="field" aria-live="polite"><p class="slip" lang="en" hidden></p><p class="count" hidden></p><div class="panel"></div></section>
    <ul class="opts ${deckId === "svc" ? "is-tall" : ""}">${'<li><button type="button" class="opt is-gone" disabled></button></li>'.repeat(3)}</ul>`, pageOf(game));
  const [field, slip, count, panel, opts] = [".field", ".slip", ".count", ".panel", ".opts"].map((s) => main.querySelector(s));

  const level = () => 1 + Math.floor(caught / STEP);
  const time = () => Math.max(deck.fast, deck.slow * 0.88 ** (level() - 1));

  function head() {
    main.querySelector("#caught").textContent = `${caught} ${deck.unit}`;
    main.querySelector("#speed").textContent = `Tốc độ ${level()}`;
    const box = main.querySelector(".lives");
    box.setAttribute("aria-label", `Còn được trượt ${lives} lần`);
    box.innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < lives ? "is-on" : ""}"></i>`).join("");
  }

  function pause(html, label, then) {
    go = then;
    panel.innerHTML = `${html}<button type="button" class="btn" data-act="go">${label}</button>`;
    panel.hidden = false;
    panel.querySelector(".btn").focus({ preventScroll: true });
  }

  function drop() {
    if (!line.length) line = shuffle(pool);
    now = line.shift();
    fall?.cancel();
    opts.innerHTML = shuffle(apart(shuffle(pool), 3, [now])).map((o, i) => `<li><button type="button" class="opt" data-act="pick" data-id="${o.id}">${bubble(LETTERS[i])}<span>${esc(deck.back(o))}</span></button></li>`).join("");
    panel.hidden = true;
    slip.hidden = false;
    slip.className = `slip ${still ? "is-still" : ""}`;
    slip.textContent = deck.front(now);
    slip.style.left = still ? "" : `${Math.round(Math.random() * (field.clientWidth - slip.offsetWidth))}px`;
    fall = slip.animate(still ? [] : { top: ["0", `calc(100% - ${slip.offsetHeight}px)`] }, { duration: time(), fill: "forwards" });
    fall.onfinish = () => answer(null);
    if (document.hidden) fall.pause();
    open = true;
  }

  function answer(id) {
    if (!open) return;
    open = false;
    fall.pause();
    const ok = id === now.id;
    slip.classList.add(ok ? "is-ok" : "is-no");
    for (const el of opts.querySelectorAll(".opt")) {
      el.disabled = true;
      const state = el.dataset.id === now.id ? "is-ok" : el.dataset.id === id ? "is-no" : null;
      if (state) for (const part of [el, el.firstElementChild]) part.classList.add(state);
    }
    if (ok) caught += 1;
    else lives -= 1;
    head();
    if (ok) {
      wait = setTimeout(drop, 450);
      return;
    }
    missed.add(now);
    line.splice(3, 0, now); // vài chữ nữa gặp lại
    pause(`<p class="term" lang="en">${esc(deck.front(now))} ${sayBtn(deck.front(now))}</p><p>${esc(deck.back(now))}</p>`, lives ? "Tiếp tục" : "Xem kết quả", lives ? drop : end);
  }

  // Chuyển sang app khác thì chữ dừng lại chờ.
  const onHide = () => { if (open) document.hidden ? fall.pause() : fall.play(); };
  document.addEventListener("visibilitychange", onHide);
  const ticker = still && setInterval(() => {
    count.hidden = !open;
    if (open) count.textContent = Math.ceil((fall.effect.getTiming().duration - fall.currentTime) / 1000);
  }, 200);
  const stop = () => {
    fall?.cancel();
    clearTimeout(wait);
    clearInterval(ticker);
    document.removeEventListener("visibilitychange", onHide);
  };

  function end() {
    stop();
    finish(game, { value: caught, remark: `Bắt được ${caught} ${deck.unit}, lên tới tốc độ ${level()}.`, missed: [...missed], deck });
  }

  head();
  pause(`<p>${still ? "Chọn nghĩa trước khi hết giờ." : "Chọn nghĩa trước khi chữ chạm đất."} Trượt ${LIVES} lần là hết ván.</p>`, "Bắt đầu", drop);
  on.leave = stop;
  on.acts = { pick: (el) => answer(el.dataset.id), go: () => { main.focus({ preventScroll: true }); go(); } };
  on.keys = (e) => {
    const at = e.key.length === 1 ? Math.max("123".indexOf(e.key), "abc".indexOf(e.key.toLowerCase())) : -1;
    if (open && at >= 0) answer(opts.querySelectorAll(".opt")[at]?.dataset.id);
    else if (!open && !panel.hidden && e.key === "Enter" && !onControl()) go();
  };
}

/* ---------- Ghép cặp ---------- */

const BOARDS = 3;
const PAIRS = 5;
const FINE = 3; // ghép sai cộng ngần này giây

function pairing(game, deckId) {
  const deck = DECKS[deckId];
  let rest = handful(deck, 45);
  const boards = Array.from({ length: BOARDS }, () => {
    const board = apart(shuffle(rest), PAIRS);
    rest = rest.filter((x) => !board.includes(x));
    return board;
  });
  const total = boards.flat().length;
  const missed = new Set();
  let at = 0;
  let matched = 0;
  let wrong = 0;
  let seconds = 0;
  let picked = null;
  let wait = 0;
  let timer = 0; // chạm ô đầu tiên mới tính giờ

  show(`
    ${meterHtml(0, minutes(0))}
    <h1 class="small">Ghép ${deck.unit} với nghĩa</h1>
    <p class="note">Bấm một ô bên trái, rồi bấm nghĩa của nó bên phải. Ghép sai cộng ${FINE} giây.</p>
    <div class="pair-up"></div>`, pageOf(game));
  const grid = main.querySelector(".pair-up");
  const meter = main.querySelector(".meter");
  const clock = main.querySelector(".left");

  const tile = (x, side) => `<button type="button" class="tile" data-act="pick" data-side="${side}" data-id="${x.id}" ${side === "front" ? 'lang="en"' : ""}>${esc(deck[side](x))}</button>`;
  function board() {
    const backs = shuffle(boards[at]);
    grid.innerHTML = boards[at].map((x, i) => tile(x, "front") + tile(backs[i], "back")).join("");
  }

  function tick() {
    if (document.hidden || matched === total) return;
    seconds += 1;
    clock.textContent = minutes(seconds);
  }

  function pick(el) {
    if (el.matches(".is-ok")) return;
    timer ||= setInterval(tick, 1000);
    if (!picked || picked.dataset.side === el.dataset.side) { // chọn lại trong cùng một cột
      picked?.classList.remove("is-done");
      picked = picked === el ? null : el;
      picked?.classList.add("is-done");
      return;
    }
    const pair = [picked, el];
    picked = null;
    const ok = pair[0].dataset.id === pair[1].dataset.id;
    for (const b of pair) {
      b.classList.remove("is-done", "is-no");
      b.classList.add(ok ? "is-ok" : "is-no");
      if (ok) b.setAttribute("aria-disabled", "true");
    }
    if (!ok) {
      wrong += 1;
      missed.add(boards[at].find((x) => x.id === pair.find((b) => b.dataset.side === "front").dataset.id));
      setTimeout(() => pair.forEach((b) => b.classList.remove("is-no")), 600);
      return;
    }
    matched += 1;
    meter.style.setProperty("--fill", matched / total);
    if (grid.querySelector(".tile:not(.is-ok)")) return;
    at += 1;
    wait = setTimeout(at < BOARDS ? board : end, 500);
  }

  const stop = () => { clearInterval(timer); clearTimeout(wait); };

  function end() {
    stop();
    const fine = wrong ? `, sai ${wrong} lần nên cộng ${wrong * FINE} giây` : ", không sai lần nào";
    finish(game, { value: seconds + wrong * FINE, remark: `Ghép ${total} cặp trong ${minutes(seconds)}${fine}.`, missed: [...missed], deck });
  }

  board();
  on.leave = stop;
  on.acts = { pick };
}

/* ---------- Nghe đoán nghĩa ---------- */

function listening(game) {
  const deck = DECKS.words;
  const pool = handful(deck, 60);
  const words = shuffle(pool).slice(0, 10);
  const missed = [];

  function ask(i) {
    const w = words[i];
    const last = i === words.length - 1;
    quickPick({
      page: pageOf(game),
      head: (picked) => `
        ${meterHtml((i + (picked ? 1 : 0)) / words.length, `câu ${i + 1}/${words.length}`)}
        <section class="prompt hear"><p class="todo">Nghe rồi chọn nghĩa. Bấm lần nữa để nghe chậm.</p>${sayBtn(w.en, true)}</section>`,
      options: makeOptions(w, "mean", pool),
      answer: w.id,
      english: false,
      explain: (id) => explainWord(w, wordById.get(id)),
      after: () => (last ? "Xem kết quả" : "Câu tiếp theo"),
      onPick: (ok) => { if (!ok) missed.push(w); },
      onNext: () => {
        if (last) {
          const right = words.length - missed.length;
          finish(game, { value: right, remark: missed.length ? `Nghe đúng ${right}/${words.length} chữ.` : "Nghe đúng hết.", missed, deck });
          return;
        }
        ask(i + 1);
        say(words[i + 1].en);
        toTop();
      },
    });
  }
  ask(0);
}

/* ---------- Xếp câu ---------- */

const PUZZLES = 5;

// Câu ví dụ và mẫu câu của những buổi đã học, dài 4 đến 8 mảnh, câu ngắn xếp trước.
function puzzles() {
  const learned = LESSONS.filter((l) => store.lessonState(l.n));
  const lessons = learned.length > 1 ? learned : LESSONS.slice(0, 2);
  const lines = lessons.flatMap((l) => [...(l.pattern?.lines ?? []), ...l.words.map((w) => [w.ex.replaceAll("**", ""), w.exVi])]);
  const out = [];
  for (const [en, vi] of shuffle(lines)) {
    const parts = pieces(en);
    if (parts.length >= 4 && parts.length <= 8 && parts.every((p) => !p.space.trim())) out.push({ en, vi, parts });
    if (out.length === PUZZLES) break;
  }
  return out.sort((a, b) => a.parts.length - b.parts.length);
}

function building(game) {
  const list = puzzles();
  let score = 0;

  function ask(i) {
    const { en, vi, parts } = list[i];
    const last = i === list.length - 1;
    const tiles = shuffle(parts);
    let placed = []; // các mảnh đã xếp, theo thứ tự
    let tries = 0;
    let gaveUp = false;

    const fits = (p, at) => p.shown === parts[at].shown; // hai chữ the giống nhau thì đặt chữ nào trước cũng được
    const full = () => placed.length === parts.length;
    const right = () => full() && placed.every(fits);

    function message() {
      if (!right()) return full() ? '<p class="bad">Chưa khớp. Mảnh viền đỏ đang sai chỗ, bấm vào để gỡ ra.</p>' : "";
      return `
        <section class="verdict ${gaveUp ? "is-no" : "is-ok"}">
          <h2>${gaveUp ? "Câu đúng là" : tries === 1 ? "Đúng ngay lần đầu" : "Đúng rồi"}</h2>
          <p class="ex" lang="en">${english(en)} ${sayBtn(en)}</p>
        </section>`;
    }

    function draw() {
      const done = right();
      show(`
        ${meterHtml((i + (done ? 1 : 0)) / list.length, `câu ${i + 1}/${list.length}`)}
        <section class="prompt"><p class="todo">Xếp các mảnh thành câu tiếng Anh</p><h1 class="term is-vi">${esc(vi)}</h1></section>
        ${done ? "" : `
          <ol class="tray" aria-label="Câu đang xếp">${placed.map((p, at) => `<li><button type="button" class="tile ${full() && !fits(p, at) ? "is-no" : ""}" lang="en" data-act="back" data-at="${at}">${pieceHtml(p)}</button></li>`).join("")}</ol>
          <ul class="tiles" aria-label="Các mảnh">${tiles.map((p, k) => `<li><button type="button" class="tile" lang="en" data-act="put" data-k="${k}" ${placed.includes(p) ? "disabled" : ""}>${pieceHtml(p)}</button></li>`).join("")}</ul>`}
        <div aria-live="polite">${message()}</div>
        <div class="tools">${glossChip()}</div>
        <div class="dock">${done
          ? `<button type="button" class="btn grow" data-act="next">${last ? "Xem kết quả" : "Câu tiếp theo"}</button>`
          : tries ? '<button type="button" class="btn quiet grow" data-act="give-up">Xem câu đúng</button>' : ""}</div>`, pageOf(game));
    }

    function change(next) {
      if (right()) return;
      placed = next;
      if (full()) tries += 1;
      if (right() && tries === 1) score += 1;
      draw();
      (main.querySelector(".dock [data-act=next]") ?? main.querySelector(".tiles .tile:not(:disabled)") ?? main.querySelector(".tray .tile.is-no"))?.focus({ preventScroll: true });
    }

    const next = () => {
      if (last) return finish(game, { value: score, remark: `Xếp đúng ngay lần đầu ${score}/${list.length} câu.` });
      ask(i + 1);
      toTop();
    };
    draw();
    on.acts = {
      put: (el) => change([...placed, tiles[Number(el.dataset.k)]]),
      back: (el) => change(placed.filter((_, at) => at !== Number(el.dataset.at))),
      "give-up": () => { gaveUp = true; placed = parts; draw(); },
      next,
    };
    on.keys = (e) => {
      if (e.key === "Backspace" && placed.length) change(placed.slice(0, -1));
      else if (e.key === "Enter" && right() && !onControl()) next();
    };
  }
  ask(0);
}

/* ---------- Soi từ khoá ---------- */

const ROUNDS = 3;
const SLIPS = 4; // chạm nhầm ngần này lần thì mở đáp án

// Câu đã làm rồi, chưa đủ thì thêm câu của các buổi đầu. Không đụng tới đề thi thử, để dành cho mấy tuần cuối.
function readings() {
  const done = [...LESSONS.filter((l) => store.examState(l.n) !== undefined).map((l) => l.q), ...PRACTICE.filter((q) => store.quizState(q.id) !== undefined)];
  const first = LESSONS.map((l) => l.q).filter((q) => !done.includes(q)).slice(0, Math.max(0, ROUNDS * 2 - done.length));
  return shuffle([...done, ...first]).slice(0, ROUNDS);
}

function spotting(game) {
  const list = readings();
  let hits = 0;
  let total = 0;
  let slips = 0;

  function ask(i) {
    const q = list[i];
    const last = i === list.length - 1;
    // Mỗi dòng của đề: các mảnh, và mảnh đó thuộc cụm từ khoá nào.
    const rows = [...q.lines, q.ask].map(([text]) => {
      const marks = keyMarks(text, q.keys);
      return pieces(text, marks.flat()).map((p) => {
        const mark = marks.find(([from, to]) => p.u.at >= from && p.u.at < to);
        return { p, key: mark ? text.slice(...mark) : null };
      });
    });
    const keys = new Set(rows.flat().map((r) => r.key).filter(Boolean));
    const found = new Set();
    const off = new Set(); // các mảnh chạm nhầm
    let gaveUp = false;
    total += keys.size;

    const lineHtml = (row, r) => row.map(({ p, key }, k) => {
      const lit = found.has(key);
      const open = lit && row[k - 1]?.key !== key ? "<mark>" : "";
      const close = lit && row[k + 1]?.key !== key ? "</mark>" : "";
      return `${esc(p.space)}${open}<button type="button" class="hit ${off.has(p) ? "is-no" : ""}" data-act="hit" data-r="${r}" data-k="${k}">${pieceHtml(p)}</button>${close}`;
    }).join("");

    function draw() {
      const all = found.size === keys.size;
      const done = all || gaveUp || off.size === SLIPS;
      const left = keys.size - found.size;
      show(`
        ${meterHtml((i + (done ? 1 : 0)) / list.length, `câu ${i + 1}/${list.length}`)}
        ${done ? `
          ${questionText(q, { done: true })}
          ${signs(q, all, { title: all ? "Tìm đủ" : `Còn sót ${left} cụm` })}` : `
          <h1 class="small">Tìm ${left}${found.size ? " cụm nữa" : " cụm chữ quyết định đáp án"}</h1>
          <p class="note try" aria-live="polite">${off.size ? `Chạm nhầm ${off.size}/${SLIPS} lần.` : "Đọc đề rồi chạm vào chữ cho biết phải chọn gì: yêu cầu, con số, điều kiện."}</p>
          <article class="sheet question">${rows.map((row, r) => `<div class="line ${r === q.lines.length ? "is-ask" : ""}"><p lang="en">${lineHtml(row, r)}</p></div>`).join("")}</article>
          <div class="tools">${glossChip()}</div>`}
        <div class="dock">${done
          ? `<button type="button" class="btn grow" data-act="next">${last ? "Xem kết quả" : "Câu tiếp theo"}</button>`
          : '<button type="button" class="btn quiet grow" data-act="give-up">Xem đáp án</button>'}</div>`, pageOf(game));
      if (done) main.querySelector(".dock .btn").focus({ preventScroll: true });
    }

    const next = () => {
      if (last) {
        const slip = slips ? `, chạm nhầm ${slips} lần` : ", không chạm nhầm lần nào";
        return finish(game, { value: Math.round((hits / total) * 100), remark: `Tìm được ${hits}/${total} cụm${slip}.` });
      }
      ask(i + 1);
      toTop();
    };
    draw();
    on.acts = {
      hit: ({ dataset: { r, k } }) => {
        const { p, key } = rows[r][k];
        if (off.has(p) || found.has(key)) return;
        if (key) { found.add(key); hits += 1; }
        else { off.add(p); slips += 1; }
        draw();
        main.querySelector(`.hit[data-r="${r}"][data-k="${k}"]`)?.focus({ preventScroll: true });
      },
      "give-up": () => { gaveUp = true; draw(); toTop(); },
      next,
    };
  }
  ask(0);
}

/* ---------- Danh sách trò chơi ----------
   short: điểm viết ngắn để hiện to. text: điểm viết đủ. low: điểm càng thấp càng tốt. kind: chơi với gì, nếu trò đó có hai kiểu.
   mini: hình minh hoạ, [chữ, trái %, trên %, kiểu]. */

const count = (unit) => ({ short: String, text: (n) => `${n} ${unit}` });
const time = { low: true, short: minutes, text: minutes };
const outOf = (n) => ({ short: String, text: (x) => `${x}/${n}` });

const GAMES = Object.fromEntries(Object.entries({
  roi: { name: "Chữ rơi", kind: "từ vựng", ...count("chữ"), play: (g) => falling(g, "words") },
  "roi-dv": { name: "Dịch vụ rơi", kind: "dịch vụ", ...count("dịch vụ"), play: (g) => falling(g, "svc") },
  ghep: { name: "Ghép cặp", kind: "từ vựng", ...time, play: (g) => pairing(g, "words") },
  "ghep-dv": { name: "Ghép dịch vụ", kind: "dịch vụ", ...time, play: (g) => pairing(g, "svc") },
  nghe: { name: "Nghe đoán nghĩa", ...outOf(10), play: listening },
  xep: { name: "Xếp câu", ...outOf(PUZZLES), play: building },
  soi: { name: "Soi từ khoá", short: (n) => `${n}%`, text: (n) => `${n}%`, play: spotting },
}).map(([id, game]) => [id, { id, ...game }]));

const SHELF = [
  { ids: { roi: "Từ vựng", "roi-dv": "Dịch vụ AWS" }, about: "Chọn nghĩa trước khi chữ chạm đất. Càng bắt được nhiều, chữ rơi càng nhanh.", mini: [["cost", 12, 8], ["queue", 34, 52, "is-done"]] },
  { ids: { ghep: "Từ vựng", "ghep-dv": "Dịch vụ AWS" }, about: `Nối ${BOARDS * PAIRS} cặp chữ và nghĩa, xem mất bao lâu.`, mini: [["store", 4, 14, "is-ok"], ["lưu", 58, 14, "is-ok"], ["send", 4, 56], ["chạy", 53, 56]] },
  ...(canSpeak ? [{ ids: { nghe: "Chơi" }, about: "Nghe đọc 10 chữ, không nhìn mặt chữ, rồi chọn nghĩa.", mini: [["♪", 38, 28, "is-done"]] }] : []),
  { ids: { xep: "Chơi" }, about: `Nhìn câu tiếng Việt, xếp các mảnh thành câu tiếng Anh. Mỗi ván ${PUZZLES} câu.`, mini: [["The", 6, 14], ["app", 48, 14], ["runs", 26, 56, "is-done"]] },
  { ids: { soi: "Chơi" }, about: "Tìm những chữ quyết định đáp án trong câu kiểu đề thi. Trò này sát với lúc thi nhất.", mini: [["the", 6, 14, "is-text"], ["LEAST cost", 6, 50, "is-lit"]] },
];

const miniHtml = (slips) => `<span class="mini" aria-hidden="true">${slips.map(([text, left, top, kind = ""]) => `<i class="slip ${kind}" style="left:${left}%;top:${top}%">${text}</i>`).join("")}</span>`;

export function gamesPage() {
  const known = WORDS.filter((w) => store.knows(w.id)).length;
  show(`
    <a class="back" href="#/buoi">Tiếng Anh</a>
    <h1>Trò chơi từ vựng</h1>
    <p class="lead">Không bắt buộc. Rảnh vài phút thì chơi cho nhớ chữ, còn việc mỗi ngày vẫn nằm ở trang Hôm nay. ${known < MIN
      ? "Mới học ít chữ nên trò chơi mượn thêm chữ của mấy buổi sắp tới."
      : "Trò chơi lấy những chữ đã học, chữ hay quên thì gặp nhiều hơn."}</p>
    <ul class="games">${SHELF.map(({ ids, about, mini }) => {
      const games = Object.keys(ids).map((id) => GAMES[id]);
      const played = games.filter((g) => store.bestOf(g.id) !== undefined);
      const best = played.map((g) => (games.length > 1 ? `${g.kind} ${g.short(store.bestOf(g.id))}` : g.text(store.bestOf(g.id))));
      return `
        <li class="sheet game">
          ${miniHtml(mini)}
          <div>
            <h2>${games[0].name}</h2>
            <p>${about}</p>
            ${best.length ? `<p class="note">Kỷ lục: ${best.join(", ")}</p>` : ""}
          </div>
          <div class="btns">${games.map((g) => `<a class="btn quiet grow" href="#/choi/${g.id}" aria-label="${games[0].name}: ${ids[g.id]}">${ids[g.id]}</a>`).join("")}</div>
        </li>`;
    }).join("")}</ul>`, { title: "Trò chơi từ vựng", tab: "buoi" });
}

const open = SHELF.flatMap(({ ids }) => Object.keys(ids));
export const playGame = (id) => (open.includes(id) ? GAMES[id].play(GAMES[id]) : gamesPage());
