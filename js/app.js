// Trang chính, phần ôn hằng ngày, và điều hướng giữa các trang.
import { WEEKS, wordById, serviceById, lessonByN, tableById } from "./data.js";
import { SAMPLE } from "../data/doc-de.js";
import * as store from "./store.js";
import { shuffle } from "./quiz.js";
import { hush } from "./speak.js";
import { unitsOf } from "./gloss.js";
import { english, wordOf, glossChip } from "./english.js";
import { main, esc, bubble, closeBtn, on, onControl, show, toTop } from "./ui.js";
import { wordRow, wordCard, lessonsPage, lessonPage, study, readingPage, readingQuestion, lookup } from "./words.js";
import { serviceRow, serviceCard, servicesPage, studyCards, tablesPage, tablePage } from "./services.js";
import { nextTask, weekMap, planPage, weekPage } from "./plan.js";
import { practicePage, questionSet, examRoom, sitExam, examResult, examAnswer } from "./practice.js";
import { playGame } from "./games.js";
import { aiPage } from "./ai.js";

const REVIEW_BATCH = 30;
const REVIEW_DAY = 90; // khoảng 18 phút. Học đều thì hiếm khi tới mức này, nghỉ vài ngày thì thẻ dồn hơn nhiều

/* ---------- Trang chính ---------- */

// Thẻ tới hạn chia ra: left là phần còn phải ôn hôm nay, later là phần dồn, để mấy ngày sau.
function cardsToday() {
  const due = store.dueCards().length;
  const left = Math.min(due, Math.max(0, REVIEW_DAY - store.reviewed()));
  return { left, later: due - left };
}

function reviewRow({ left, later }) {
  if (left) {
    const rest = later ? `. Còn ${later} thẻ để mấy ngày sau, hết dồn rồi mới học chữ mới` : "";
    return { title: `Ôn ${left} thẻ cũ`, note: `Khoảng ${Math.ceil(left / 5)} phút${rest}`, href: "#/on", action: "Ôn" };
  }
  if (later) return { done: true, title: `Đã ôn ${store.reviewed()} thẻ cũ`, note: `Đủ phần hôm nay. Còn ${later} thẻ, để mấy ngày sau ôn tiếp`, href: "#/on", action: "Ôn thêm" };
  return { done: true, title: "Ôn thẻ cũ", note: "Hôm nay không còn thẻ nào đến hạn" };
}

function lessonRow() {
  const next = store.nextLesson();
  const today = store.lessonsDoneOn(store.isoDay());
  const draft = store.anyDraft();
  const name = (n) => lessonByN.get(n).name;
  const full = (n) => `${name(n)}: ${esc(lessonByN.get(n).title)}`;
  if (draft) return { title: full(draft.n), note: "Đang học dở", href: `#/hoc/${draft.n}`, action: "Học tiếp" };
  if (today.length) {
    return {
      done: true, title: `Đã học ${today.map((n) => name(n).toLowerCase()).join(", ")}`,
      note: next ? "Còn sức thì học thêm, không thì mai học tiếp" : "Đã đi hết các buổi tiếng Anh",
      href: next && `#/hoc/${next}`, action: "Học thêm",
    };
  }
  if (next) return { title: full(next), note: lessonByN.get(next).pattern ? "10 chữ nền, 1 mẫu câu, 1 câu đọc dễ, khoảng 15 phút" : "10 từ và 1 câu đọc đề, khoảng 15 phút", href: `#/hoc/${next}`, action: "Học" };
  return { done: true, title: "Đã học hết phần tiếng Anh", note: "Giờ chỉ cần ôn mỗi ngày", href: "#/de", action: "Đọc đề" };
}

function planRow() {
  const step = nextTask();
  if (!step) return null;
  const { week, late, left, task } = step;
  if (!task) return { title: `Đủ việc của tuần ${week}`, note: "Đánh dấu xong để sang tuần sau", href: `#/lo-trinh/${week}`, action: "Mở" };
  const more = [left > 1 && `còn ${left} việc`, late && `chậm lịch ${late} tuần`].filter(Boolean).join(", ");
  return { title: `Tuần ${week}: ${esc(WEEKS[week - 1].title)}`, note: `${esc(task.title)}${more ? ` (${more})` : ""}`, href: task.href, action: "Làm" };
}

function todayRows(isNew) {
  const start = { title: "Lên lịch 26 tuần", note: "Chọn ngày bắt đầu để biết mỗi tuần làm gì", href: "#/lo-trinh", action: "Mở" };
  const cards = cardsToday();
  const paused = cards.later && !store.anyDraft() && !store.lessonsDoneOn(store.isoDay()).length; // đang dồn thẻ thì khoan học chữ mới
  const rows = [!isNew && reviewRow(cards), !paused && lessonRow(), store.planStart() ? planRow() : null].filter(Boolean);
  return store.planStart() ? rows : [start, ...rows];
}

// Chỉ nút của việc đầu tiên chưa xong được tô đậm.
function rowsHtml(rows) {
  const first = rows.find((r) => !r.done);
  return rows.map((r) => `
    <li class="${r.done ? "is-done" : ""}">
      ${bubble(r.done ? "✓" : "", r.done ? "is-done" : "")}
      <div><strong>${r.title}</strong><span>${r.note}</span></div>
      ${r.href ? `<a class="btn ${r === first ? "" : "quiet"}" href="${r.href}">${r.action}</a>` : ""}
    </li>`).join("");
}

function samplePassage() {
  const next = lessonByN.get(store.nextLesson());
  const units = unitsOf(SAMPLE.text).map((u) => ({ ...u, word: wordOf(u.key) })).filter((u) => u.word);
  const lit = units.filter((u) => store.knows(u.word.id));
  const soon = next ? units.filter((u) => u.word.n === next.n).length : 0;
  // Hai chữ sáng đứng liền nhau thì tô chung một nét.
  const marks = [];
  for (const u of lit) {
    const last = marks.at(-1);
    if (last && SAMPLE.text.slice(last[1], u.at) === " ") last[1] = u.end;
    else marks.push([u.at, u.end]);
  }
  let note = "Nhớ chắc chữ nào thì chữ đó hết ghi nghĩa.";
  if (!lit.length) note = "Học tới đâu, đoạn này sáng tới đó. Chạm vào chữ để nghe đọc.";
  if (soon) note += ` ${next.name} làm sáng thêm ${soon} chỗ.`;
  return `
    <section class="sheet sample">
      <header><h2>Đoạn đề mẫu</h2><p>Đã sáng ${lit.length}/${units.length} chỗ</p></header>
      <p class="passage" lang="en">${english(SAMPLE.text, { marks })}</p>
      <p class="note">${note}</p>
      <div class="tools">${glossChip()}<button type="button" class="link" data-act="sample-vi" aria-expanded="false">Dịch cả đoạn</button></div>
      <p class="ex-vi" hidden>${esc(SAMPLE.vi)}</p>
    </section>`;
}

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
  const isNew = store.isNew();
  const rows = todayRows(isNew);
  const days = store.streak();
  const date = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "numeric" }).format(new Date());
  show(`
    <div class="home">
      <div class="col">
        <section class="today">
          ${isNew
            ? `<h1>Từ con số 0 tới ngày thi <span class="nowrap">AWS SAA</span></h1>
               <p class="lead">Lộ trình 26 tuần, mỗi tuần 6 đến 7 giờ: học theo video, tự làm trên AWS, học tiếng Anh để đọc đề, làm câu luyện rồi thi thử.</p>`
            : `<p class="date">${esc(date)}${days > 1 ? `, học ${days} ngày liền` : ""}</p>
               <h1>${rows.every((r) => r.done) ? "Xong việc hôm nay" : "Hôm nay"}</h1>`}
          <ul class="plan">${rowsHtml(rows)}</ul>
          <h2 class="aside">Thích thì dùng thêm</h2>
          <div class="extra">
            <a href="#/choi"><strong>Trò chơi từ vựng</strong><span>Rảnh vài phút thì chơi cho nhớ chữ</span></a>
            <a href="#/ai"><strong>Trợ lý AI</strong><span>Nhờ giảng lại, đố chữ, hỏi lỗi</span></a>
          </div>
        </section>
        ${samplePassage()}
      </div>
      <div class="col">
        ${weekMap()}
        ${keepSection()}
      </div>
    </div>`, { tab: "home" });

  const out = main.querySelector(".keep-out");
  on.acts = {
    "sample-vi": (el) => {
      const vi = main.querySelector(".sample .ex-vi");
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
      main.querySelector(".keep-out").innerHTML = `<p>Đã nhập ${got.words} từ, ${got.services} thẻ dịch vụ, ${got.questions} câu luyện.</p>`;
    },
  };
}

/* ---------- Ôn thẻ đến hạn: từ tiếng Anh và dịch vụ ---------- */

const DECKS = {
  words: { get: (id) => wordById.get(id), row: wordRow, card: (w, open) => wordCard(w, lessonByN.get(w.n).name, open) },
  svc: { get: (id) => serviceById.get(id), row: serviceRow, card: (s, open) => serviceCard(s, `Tuần ${s.w}`, open) },
};

function review() {
  const queue = shuffle(store.dueCards().slice(0, REVIEW_BATCH)).map(({ deck, id }) => ({ deck, id, item: DECKS[deck].get(id) }));
  const total = queue.length;
  const first = new Map(); // thẻ: lần trả lời đầu tiên có nhớ không
  let i = 0;
  let open = false;

  if (!total) {
    show(`
      <h1>Không có thẻ nào đến hạn</h1>
      <p class="lead">Thẻ đã học sẽ quay lại sau 1 ngày, rồi 3 ngày, 7 ngày, 14 ngày và lâu hơn nữa.</p>
      <div class="btns"><a class="btn" href="#/">Về trang chính</a></div>`, { title: "Ôn thẻ", tab: "home" });
    return;
  }

  function draw() {
    const { deck, item } = queue[i];
    const left = total - first.size;
    show(`
      <div class="bar">
        ${closeBtn("#/", "Thoát")}
        <div class="meter" style="--fill:${i / queue.length}"></div>
        <span class="left">${left ? `còn ${left}` : "xem lại"}</span>
      </div>
      ${DECKS[deck].card(item, open)}
      <div class="dock">${open
        ? '<button type="button" class="btn no grow" data-act="forgot">Quên</button><button type="button" class="btn ok grow" data-act="knew">Nhớ</button>'
        : `<button type="button" class="btn grow" data-act="open">${deck === "svc" ? "Xem đáp án" : "Xem nghĩa"}</button>`}</div>`, { title: "Ôn thẻ", focus: true });
  }

  function answer(ok) {
    if (!open) return;
    const card = queue[i];
    if (!first.has(card)) {
      first.set(card, ok);
      store.grade(card.deck, card.id, ok);
    }
    if (!ok) queue.push(card); // quên thì gặp lại lần nữa ở cuối lượt
    i += 1;
    open = false;
    hush();
    if (i < queue.length) draw();
    else finish();
    toTop();
  }

  function finish() {
    const missed = [...first].filter(([, ok]) => !ok).map(([card]) => card);
    const { left, later } = cardsToday();
    const again = left || later ? `<button type="button" class="btn ${left ? "" : "quiet"}" data-act="again">${left ? `Ôn tiếp, còn ${left} thẻ` : "Ôn thêm"}</button>` : "";
    const back = `<a class="btn ${left ? "quiet" : ""}" href="#/">Về trang chính</a>`;
    show(`
      <h1>Ôn xong ${total} thẻ</h1>
      <p class="lead">${missed.length ? `Nhớ ${total - missed.length}, quên ${missed.length}. Thẻ nào quên thì mai gặp lại.` : "Nhớ hết. Lần tới các thẻ này sẽ quay lại thưa hơn."}${later && !left ? ` Đủ phần hôm nay rồi, còn ${later} thẻ để mấy ngày sau.` : ""}</p>
      <div class="btns">${left ? again + back : back + again}</div>
      ${missed.length ? `<section class="block"><h2>Thẻ vừa quên</h2><ul class="words">${missed.map(({ deck, item }) => DECKS[deck].row(item)).join("")}</ul></section>` : ""}`,
      { title: "Ôn xong", tab: "home" });
    on.acts = { again: () => { review(); toTop(); } };
    on.keys = null;
  }

  const reveal = () => {
    open = true;
    draw();
    main.focus({ preventScroll: true });
  };
  draw();
  on.acts = { open: reveal, forgot: () => answer(false), knew: () => answer(true) };
  on.keys = (e) => {
    if (!open && (e.key === " " || e.key === "Enter") && !onControl()) { e.preventDefault(); reveal(); }
    else if (open && (e.key === "1" || e.key === "ArrowLeft")) answer(false);
    else if (open && (e.key === "2" || e.key === "ArrowRight")) answer(true);
  };
}

/* ---------- Điều hướng ---------- */

const isLesson = (n) => lessonByN.has(n);
const EXAM = { lam: sitExam, "ket-qua": examResult };

const PAGES = {
  "lo-trinh": (n) => (WEEKS[n - 1] ? weekPage(n) : planPage()),
  buoi: (n) => (isLesson(n) ? lessonPage(n) : lessonsPage()),
  hoc: (n) => (isLesson(n) ? study(n) : lessonsPage()),
  de: (n) => (isLesson(n) ? readingQuestion(n) : readingPage()),
  tra: lookup,
  on: review,
  the: (n) => (WEEKS[n - 1]?.learn ? studyCards(n) : servicesPage()),
  "dich-vu": servicesPage,
  "so-sanh": (n, arg) => (tableById.has(arg) ? tablePage(arg) : tablesPage()),
  luyen: (n, arg) => (arg ? questionSet(arg) : practicePage()),
  choi: (n, arg) => playGame(arg),
  ai: (n, arg) => aiPage(arg),
  thi: (n, arg) => (arg.startsWith("cau-") ? examAnswer(Number(arg.slice(4))) : (EXAM[arg] ?? examRoom)()),
};

function route() {
  hush();
  on.leave?.();
  Object.assign(on, { acts: {}, keys: null, leave: null });
  const [, page = "", arg = ""] = location.hash.split("/");
  (PAGES[page] ?? home)(Number(arg), arg);
}

window.addEventListener("hashchange", () => { route(); toTop(); });
route();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
