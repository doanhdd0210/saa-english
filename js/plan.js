// Lộ trình 26 tuần: đang ở tuần nào, tuần này còn việc gì, kịp lịch hay không.
import { WEEKS, SERVICES, TABLES, LESSONS } from "./data.js";
import { PRACTICE, DOMAINS } from "./bank.js";
import * as store from "./store.js";
import { main, esc, bubble, markOf, dayText, aiBox, on, show } from "./ui.js";

const { VIDEO, LAB, DONE } = store;
const TAB = "lo-trinh";
const LESSONS_PER_WEEK = 5;
const PARTS = [["Học hết phạm vi đề", 1, 19], ["Ôn theo mảng", 20, 22], ["Thi thử rồi thi", 23, 26]];

/* ---------- Đang ở đâu ---------- */

// now: tuần đầu tiên chưa đánh dấu xong, 0 là đã xong hết. due: tuần theo lịch.
export function pace() {
  const start = store.planStart();
  const now = WEEKS.findIndex((_, i) => !store.ticked(i + 1, DONE)) + 1;
  const due = start ? Math.floor(store.daysBetween(start, store.isoDay()) / 7) + 1 : 0;
  return { start, now, due, late: start && now ? Math.max(0, due - now) : 0 };
}

const weekText = (start, n, withYear = false) =>
  `${dayText(store.plusDays(start, (n - 1) * 7))} đến ${dayText(store.plusDays(start, n * 7 - 1), withYear)}`;

// Việc của một tuần, theo đúng thứ tự nên làm.
export function weekTasks(n) {
  const w = WEEKS[n - 1];
  const here = `#/lo-trinh/${n}`;
  if (w.todo) return w.todo.map((title, bit) => ({ title, bit, done: store.ticked(n, bit), href: here }));

  const cards = SERVICES.filter((s) => s.w === n);
  const tables = TABLES.filter((t) => t.w === n);
  const questions = PRACTICE.filter((q) => q.w === n);
  const lessons = LESSONS.slice((n - 1) * LESSONS_PER_WEEK, n * LESSONS_PER_WEEK);
  const todo = tables.find((t) => !store.tableState(t.id));
  return [
    { id: "video", title: "Xem video", done: store.ticked(n, VIDEO), href: here },
    { id: "cards", title: "Học thẻ dịch vụ", list: cards, done: cards.every((s) => store.knowsService(s.id)), href: `#/the/${n}` },
    { id: "tables", title: "Phân biệt những thứ hay nhầm", list: tables, done: !todo, href: `#/so-sanh/${todo?.id}` },
    { id: "lab", title: "Tự làm trên AWS", done: store.ticked(n, LAB), href: here },
    { id: "questions", title: "Làm câu luyện", list: questions, done: questions.every((q) => store.quizState(q.id)), href: `#/luyen/tuan-${n}` },
    { id: "lessons", title: "Học tiếng Anh", list: lessons, done: lessons.every((l) => store.lessonState(l.n)), href: "#/buoi" },
  ].filter((t) => !t.list || t.list.length);
}

// Dòng trong danh sách hôm nay: việc kế tiếp của tuần đang học. Buổi tiếng Anh đã có dòng riêng nên bỏ qua.
export function nextTask() {
  const { now, late } = pace();
  if (!now) return null;
  const left = weekTasks(now).filter((t) => !t.done && t.id !== "lessons");
  return { week: now, late, left: left.length, task: left[0] ?? null };
}

export const weekMap = () => {
  const { now } = pace();
  return `
    <section class="map">
      <h2>26 tuần tới ngày thi</h2>
      ${PARTS.map(([title, from, to]) => `
        <div class="phase">
          <h3>${title}</h3>
          <div class="dots">${WEEKS.slice(from - 1, to).map((w, i) => {
            const n = from + i;
            const done = store.ticked(n, DONE);
            return `<a class="bubble ${done ? "is-done" : n === now ? "is-next" : ""}" href="#/lo-trinh/${n}" aria-label="Tuần ${n}: ${esc(w.title)}${done ? ", đã xong" : ""}" title="${esc(w.title)}">${n}</a>`;
          }).join("")}</div>
        </div>`).join("")}
    </section>`;
};

/* ---------- Trang lộ trình ---------- */

const startForm = (label, value) => `
  <form class="line-form" data-form="start">
    <label for="start">Ngày bắt đầu tuần 1</label>
    <input type="date" id="start" value="${value}" min="2026-01-01" max="2090-12-31" required>
    <button type="submit" class="btn">${label}</button>
  </form>`;

function statusOf({ start, now, due, late }) {
  if (!now) return "Đã đi hết 26 tuần.";
  if (due < 1) return `Tuần 1 bắt đầu ngày ${dayText(start, true)}.`;
  if (late) return `Đang ở tuần ${now}, chậm ${late} tuần so với lịch.`;
  return due === now ? `Đang ở tuần ${now}, đúng lịch.` : `Đang ở tuần ${now}, sớm hơn lịch ${now - due} tuần.`;
}

export function planPage() {
  const p = pace();
  const { start, now, late } = p;
  const today = store.isoDay();
  const moved = start && now ? store.plusDays(today, (1 - now) * 7) : null; // để tuần đang học bắt đầu từ hôm nay
  show(`
    <h1>Lộ trình 26 tuần</h1>
    ${start ? `
      <p class="lead">${statusOf(p)} Theo lịch này thì thi trong tuần ${weekText(start, 26, true)}.</p>
      ${late ? `<div class="btns"><button type="button" class="btn quiet" data-act="move">Dời lịch, thi trong tuần ${weekText(moved, 26, true)}</button></div>` : ""}
      <details class="fold"><summary>Đổi ngày bắt đầu</summary>${startForm("Lưu", start)}</details>`
    : `
      <p class="lead">Mỗi tuần khoảng 6 đến 7 giờ: xem video, học thẻ, tự làm trên AWS, làm câu luyện. Tuần 1 đến 19 đi hết phạm vi đề, 7 tuần cuối để ôn và thi thử.</p>
      ${startForm("Lên lịch", today)}`}
    ${PARTS.map(([title, from, to]) => `
      <section class="block">
        <h2>${title}</h2>
        <ul class="rows">${WEEKS.slice(from - 1, to).map((w, i) => {
          const n = from + i;
          const done = store.ticked(n, DONE);
          const side = done ? "Xong" : start ? dayText(store.plusDays(start, (n - 1) * 7)) : "";
          return `<li><a href="#/lo-trinh/${n}">${bubble(n, done ? "is-done" : n === now ? "is-next" : "")}<span>${esc(w.title)}</span><small>${side}</small></a></li>`;
        }).join("")}</ul>
      </section>`).join("")}`, { title: "Lộ trình", tab: TAB });
  main.querySelector('[data-form="start"]').addEventListener("submit", (e) => {
    e.preventDefault();
    store.setPlanStart(main.querySelector("#start").value);
    planPage();
  });
  on.acts = { move: () => { store.setPlanStart(moved); planPage(); } };
}

/* ---------- Trang của một tuần ---------- */

const tickBtn = (n, bit, text) => {
  const done = store.ticked(n, bit);
  return `<button type="button" class="chip" data-act="tick" data-bit="${bit}" aria-pressed="${done}">${done ? `✓ Đã ${text}` : `Đánh dấu đã ${text}`}</button>`;
};

const linkBtn = (href, text) => `<a class="btn quiet" href="${href}">${text}</a>`;

const BODY = {
  video: (n, w) => `
    <ul class="facts">${w.learn.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    ${tickBtn(n, VIDEO, "xem")}
    ${aiBox(`tuan-${n}`, "Xem chưa hiểu thì nhờ AI giảng lại")}`,
  cards: (n, w, { list, href }) => {
    const fresh = list.filter((s) => !store.knowsService(s.id)).length;
    return `
      <p lang="en">${list.map((s) => esc(s.name)).join(", ")}</p>
      ${linkBtn(href, fresh ? `Học ${fresh} thẻ mới` : "Học lại")}`;
  },
  tables: (n, w, { list }) => `
    <ul class="links">${list.map((t) => {
      const ok = store.tableState(t.id);
      return `<li><a href="#/so-sanh/${t.id}">${esc(t.title)}</a>${ok === undefined ? "" : ` <span class="${ok ? "good" : "bad"}">${ok ? "đúng hết" : "làm lại"}</span>`}</li>`;
    }).join("")}</ul>`,
  lab: (n, w) => `
    <ol class="lab">${w.lab.steps.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
    <p><strong class="bad">Dọn ngay sau khi làm.</strong> ${esc(w.lab.stop)}</p>
    ${tickBtn(n, LAB, "làm và dọn")}
    ${aiBox(`loi-${n}`, "Bị lỗi thì hỏi AI")}`,
  questions: (n, w, { list, href }) => `
    <div class="dots">${list.map((q, i) => `<a class="bubble ${markOf(store.quizState(q.id))}" href="${href}" aria-label="Câu ${i + 1}">${i + 1}</a>`).join("")}</div>
    ${linkBtn(href, list.every((q) => store.quizState(q.id)) ? "Làm lại" : "Mở câu luyện")}`,
  lessons: (n, w, { list }) => `
    <div class="dots">${list.map((l) => `<a class="bubble ${store.lessonState(l.n) ? "is-done" : ""}" href="#/buoi/${l.n}" aria-label="${l.name}: ${esc(l.title)}">${l.no}</a>`).join("")}</div>
    <p class="note">${list[0].pattern ? "Các buổi chữ nền. " : ""}Mỗi ngày một buổi, có sẵn ở trang Hôm nay.</p>`,
};

// Tuần ôn: nút mở câu sai và câu luyện của từng mảng.
const reviewLinks = (domains) => domains.flatMap((d) => {
  const wrong = store.wrongIds(d).length;
  return [
    wrong ? [`#/luyen/sai-${d}`, `${wrong} câu sai mảng ${DOMAINS[d]}`] : null,
    [`#/luyen/mang-${d}`, `Câu luyện mảng ${DOMAINS[d]}`],
  ].filter(Boolean);
});

export function weekPage(n) {
  const w = WEEKS[n - 1];
  const start = store.planStart();
  const tasks = weekTasks(n);
  const left = tasks.filter((t) => !t.done).length;
  const closed = store.ticked(n, DONE);
  const last = n === WEEKS.length;
  const links = [...reviewLinks(w.review ?? []), ...(w.links ?? [])];
  let close = last ? "Xong lộ trình" : `Xong tuần ${n}, sang tuần ${n + 1}`;
  if (left && !last) close = `Để lại ${left} việc, sang tuần ${n + 1}`;

  show(`
    <a class="back" href="#/lo-trinh">Lộ trình</a>
    <h1>Tuần ${n}: ${esc(w.title)}</h1>
    <p class="lead">${esc(w.goal)}</p>
    ${start ? `<p class="note">${weekText(start, n)}</p>` : ""}
    <ol class="tasks">${tasks.map((t, i) => (t.id
      ? `<li>${bubble(t.done ? "✓" : i + 1, t.done ? "is-done" : "")}<div><h2>${t.title}</h2>${BODY[t.id](n, w, t)}</div></li>`
      : `<li class="is-line"><button type="button" class="bubble ${t.done ? "is-done" : ""}" data-act="tick" data-bit="${t.bit}" aria-pressed="${t.done}" aria-label="Đánh dấu đã làm">${t.done ? "✓" : ""}</button><p>${esc(t.title)}</p></li>`)).join("")}</ol>
    ${links.length ? `<div class="btns">${links.map(([href, text]) => linkBtn(href, text)).join("")}</div>` : ""}
    ${w.ask ? `
      <section class="block">
        <h2>Tự hỏi trước khi qua tuần sau</h2>
        <ul class="asks">${w.ask.map(([q, a]) => `<li><details><summary>${esc(q)}</summary><p class="ex-vi">${esc(a)}</p></details></li>`).join("")}</ul>
      </section>` : ""}
    <div class="btns">
      ${closed
        ? `<p class="note">Tuần này đã xong.</p><button type="button" class="link" data-act="close">Mở lại tuần này</button>`
        : `<button type="button" class="btn ${left ? "quiet" : ""}" data-act="close">${close}</button>`}
    </div>
    <nav class="pager" aria-label="Chuyển tuần">
      ${n > 1 ? `<a href="#/lo-trinh/${n - 1}">Tuần ${n - 1}</a>` : "<span></span>"}
      ${last ? "<span></span>" : `<a href="#/lo-trinh/${n + 1}">Tuần ${n + 1}</a>`}
    </nav>`, { title: `Tuần ${n}`, tab: TAB });

  on.acts = {
    tick: (el) => {
      store.toggleTick(n, Number(el.dataset.bit));
      weekPage(n);
      main.querySelector(`[data-act="tick"][data-bit="${el.dataset.bit}"]`).focus({ preventScroll: true });
    },
    close: () => {
      store.toggleTick(n, DONE);
      if (closed || last) weekPage(n);
      else location.hash = `#/lo-trinh/${n + 1}`;
    },
  };
}
