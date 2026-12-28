// Phần dịch vụ AWS: danh sách, học thẻ theo tuần, và bảng so sánh những thứ hay nhầm.
import { SERVICES, TABLES, GROUPS, LEVELS, WEEKS, serviceById, tableById } from "./data.js";
import * as store from "./store.js";
import { shuffle } from "./quiz.js";
import { toIndex, search } from "./search.js";
import { quickPick } from "./question.js";
import { english, glossChip } from "./english.js";
import { main, esc, sayBtn, closeBtn, cue, bubble, markOf, more, aiBox, on, onControl, show, toTop } from "./ui.js";

const TAB = "dich-vu";
const BATCH = 7; // số thẻ mới mỗi lượt

const meterBar = (fill, note, exit) => `
  <div class="bar">
    ${closeBtn(exit, "Thoát")}
    <div class="meter" style="--fill:${fill}"></div>
    <span class="left">${note}</span>
  </div>`;

/* ---------- Dịch vụ ---------- */

export const serviceRow = (s) => `
  <li class="word is-service">
    <details>
      <summary>
        <span class="w-en" lang="en">${esc(s.name)}</span>
        <span class="w-vi">${esc(s.what)}</span>
      </summary>
      <div class="w-more" data-more="service" data-id="${s.id}"></div>
    </details>
    ${sayBtn(s.name)}
  </li>`;

more.service = ({ id }) => {
  const s = serviceById.get(id);
  return `
    <p class="ex" lang="en">${english(s.cue)}</p>
    <p class="ex-vi">${esc(s.cueVi)}</p>
    ${cue(s.hint, "Cách nhớ")}
    <p class="note">${LEVELS[s.level]}. Học ở <a href="#/lo-trinh/${s.w}">tuần ${s.w}</a>.</p>
    ${aiBox(`dv-${id}`, "Nhờ AI giảng thêm")}`;
};

// Mặt thẻ của một dịch vụ. Chưa mở thì chỉ thấy yêu cầu, phải tự nhớ ra tên, giống lúc đọc đề.
export const serviceCard = (s, corner, open = true) => `
  <article class="sheet ruled">
    <p class="pos">${esc(GROUPS[s.group])}<span>${corner}</span></p>
    ${open
      ? `<h1 class="term is-name" lang="en">${esc(s.name)} ${sayBtn(s.name)}</h1><p class="mean">${esc(s.what)}</p>`
      : `<h1 class="term is-name">Dịch vụ nào?</h1>`}
    <p class="ex" lang="en">${english(s.cue)} ${sayBtn(s.cue)}</p>
    ${open ? `<p class="ex-vi">${esc(s.cueVi)}</p>` : ""}
  </article>
  ${open ? cue(s.hint, "Cách nhớ") : ""}
  <div class="tools">${glossChip()}</div>`;

const INDEX = toIndex(SERVICES, (s) => ({ en: s.name, vi: s.what, hint: `${s.hint} ${s.cueVi}` }));

export function servicesPage() {
  const must = SERVICES.filter((s) => s.level === 1).length;
  let level = 0;
  show(`
    <h1>${SERVICES.length} dịch vụ trong phạm vi đề</h1>
    <p class="lead">Nhìn nhiều vậy thôi, chỉ ${must} cái phải nắm chắc. Học theo từng tuần trong lộ trình, ở đây để tra lại.</p>
    <div class="btns"><a class="btn quiet" href="#/so-sanh">Những thứ hay nhầm</a></div>
    <input class="search" type="search" placeholder="Tên dịch vụ hoặc việc cần làm" aria-label="Tìm dịch vụ" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div class="tools" role="group" aria-label="Lọc theo mức">${[[0, "Tất cả"], ...Object.entries(LEVELS)].map(([id, name]) => `<button type="button" class="chip" data-act="level" data-id="${id}" aria-pressed="${Number(id) === level}">${name}</button>`).join("")}</div>
    <p class="note" aria-live="polite" id="found"></p>
    <div id="list"></div>`, { title: "Dịch vụ", tab: TAB });
  const input = main.querySelector(".search");
  const list = main.querySelector("#list");
  const found = main.querySelector("#found");

  function draw() {
    const hits = search(INDEX, input.value).filter((s) => !level || s.level === level);
    const known = hits.filter((s) => store.knowsService(s.id)).length;
    found.textContent = hits.length ? `${hits.length} dịch vụ, đã học ${known}` : "Không có dịch vụ nào khớp. Thử gõ ngắn hơn.";
    // Đang tìm thì xếp theo độ khớp, không thì xếp theo nhóm.
    list.innerHTML = input.value.trim()
      ? `<ul class="words">${hits.map(serviceRow).join("")}</ul>`
      : Object.entries(GROUPS).map(([group, name]) => {
        const mine = hits.filter((s) => s.group === group);
        return mine.length ? `<section class="block"><h2>${esc(name)}</h2><ul class="words">${mine.map(serviceRow).join("")}</ul></section>` : "";
      }).join("");
  }

  input.addEventListener("input", draw);
  on.acts = {
    level: (el) => {
      level = Number(el.dataset.id);
      for (const b of main.querySelectorAll(".chip")) b.setAttribute("aria-pressed", String(b === el));
      draw();
    },
  };
  draw();
}

/* ---------- Học thẻ của một tuần: xem thẻ, rồi đọc yêu cầu mà chọn dịch vụ ---------- */

// Ba đáp án nhiễu: ưu tiên cùng nhóm và đã học tới, bỏ những cái cũng làm được phần nào việc đó.
function rivals(s) {
  const rank = (o) => (o.w <= s.w ? 0 : 2) + (o.group === s.group ? 0 : 1);
  return shuffle(SERVICES.filter((o) => o.id !== s.id && !s.near.includes(o.id)))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 3);
}

export function studyCards(n) {
  const all = SERVICES.filter((s) => s.w === n);
  const fresh = all.filter((s) => !store.knowsService(s.id));
  const batch = (fresh.length ? fresh : shuffle(all)).slice(0, BATCH);
  const page = { title: `Thẻ dịch vụ tuần ${n}`, focus: true };
  const exit = `#/lo-trinh/${n}`;
  const steps = batch.length * 2; // mỗi thẻ xem một lần, hỏi một lần
  const queue = shuffle(batch);
  const first = {};

  function card(i) {
    const last = i === batch.length - 1;
    show(`
      ${meterBar((i + 1) / steps, `thẻ ${i + 1}/${batch.length}`, exit)}
      ${serviceCard(batch[i], LEVELS[batch[i].level])}
      <div class="dock">
        <button type="button" class="btn quiet" data-act="prev" ${i ? "" : "disabled"}>Trước</button>
        <button type="button" class="btn grow" data-act="next">${last ? "Làm thử" : "Thẻ tiếp theo"}</button>
      </div>`, page);
    const go = (to) => { to < batch.length ? card(to) : ask(0); toTop(); };
    on.acts = { next: () => go(i + 1), prev: () => i && go(i - 1) };
    on.keys = (e) => {
      if (e.key === "ArrowRight" || (e.key === "Enter" && !onControl())) go(i + 1);
      if (e.key === "ArrowLeft" && i) go(i - 1);
    };
  }

  function ask(i) {
    const s = queue[i];
    quickPick({
      page,
      head: (picked) => `
        ${meterBar((batch.length + Object.keys(first).length) / steps, `câu ${i + 1}/${queue.length}`, exit)}
        <section class="prompt"><p class="todo">Dịch vụ nào hợp với yêu cầu này?</p><h1 class="gap" lang="en">${english(s.cue)}</h1>${picked ? `<p class="ex-vi">${esc(s.cueVi)}</p>` : ""}</section>`,
      options: shuffle([s, ...rivals(s)]).map((o) => ({ id: o.id, text: o.name })),
      answer: s.id,
      explain: (id) => {
        const chosen = serviceById.get(id);
        return `
          <section class="verdict ${chosen === s ? "is-ok" : "is-no"}" aria-live="polite">
            <h2>${chosen === s ? "Đúng" : "Chưa đúng"}</h2>
            <p class="answer"><b lang="en">${esc(s.name)}</b> ${sayBtn(s.name)}<span>${esc(s.what)}</span></p>
            ${cue(s.hint, "Cách nhớ")}
            ${chosen === s ? "" : `<p class="mixed">Đừng lẫn với <b lang="en">${esc(chosen.name)}</b>: ${esc(chosen.what)}</p>`}
          </section>`;
      },
      after: () => (i === queue.length - 1 ? "Xem kết quả" : "Câu tiếp theo"),
      onPick: (ok) => {
        first[s.id] ??= ok;
        if (!ok) queue.push(s); // sai thì gặp lại ở cuối lượt
      },
      onNext: () => { i + 1 < queue.length ? ask(i + 1) : finish(); toTop(); },
    });
  }

  function finish() {
    store.learn("svc", batch.map((s) => s.id), first);
    const missed = batch.filter((s) => !first[s.id]);
    const more = Math.max(0, fresh.length - batch.length);
    show(`
      <h1>Xong ${batch.length} thẻ</h1>
      <p class="lead">${missed.length ? `Nhầm ${missed.length} thẻ.` : "Đúng hết ngay lần đầu."} Mai các thẻ này sẽ quay lại trong phần ôn hằng ngày.</p>
      <div class="btns">
        ${more ? `<button type="button" class="btn" data-act="more">Học tiếp ${Math.min(more, BATCH)} thẻ</button>` : ""}
        <a class="btn ${more ? "quiet" : ""}" href="${exit}">Về tuần ${n}</a>
      </div>
      ${missed.length ? `<section class="block"><h2>Thẻ cần nhìn lại</h2><ul class="words">${missed.map(serviceRow).join("")}</ul></section>` : ""}`,
      { title: "Xong thẻ dịch vụ", tab: "lo-trinh" });
    on.acts = { more: () => { studyCards(n); toTop(); } };
    on.keys = null;
  }

  card(0);
}

/* ---------- Bảng so sánh ---------- */

const tableNote = (id) => ({ undefined: "", true: "Đúng hết", false: "Làm lại" })[store.tableState(id)];

export function tablesPage() {
  show(`
    <a class="back" href="#/dich-vu">Dịch vụ</a>
    <h1>Những thứ hay nhầm</h1>
    <p class="lead">Đề rất hay đặt hai thứ na ná nhau cạnh nhau. Mỗi bảng có một câu chốt để phân biệt, đọc xong thì che bảng rồi thử chọn.</p>
    <section class="block">
      <ul class="rows">${TABLES.map((t, i) => `<li><a href="#/so-sanh/${t.id}">${bubble(i + 1, markOf(store.tableState(t.id)))}<span>${esc(t.title)}</span><small>${tableNote(t.id)}</small></a></li>`).join("")}</ul>
    </section>`, { title: "Những thứ hay nhầm", tab: TAB });
}

const pairs = (t, missed = []) => `
  <ul class="pairs">${t.rows.map((r) => `
    <li>
      <h2><span lang="en">${esc(r.name)}</span>${missed.includes(r.name) ? ' <span class="bad">vừa nhầm</span>' : ""}</h2>
      <div><p>${esc(r.when)}</p><p class="ex" lang="en">${english(r.cue)}</p><p class="ex-vi">${esc(r.cueVi)}</p></div>
    </li>`).join("")}</ul>`;

export function tablePage(id) {
  const t = tableById.get(id);
  const at = TABLES.indexOf(t);
  const side = (other) => (other ? `<a href="#/so-sanh/${other.id}">${esc(other.title)}</a>` : "<span></span>");
  show(`
    <a class="back" href="#/so-sanh">Những thứ hay nhầm</a>
    <h1>${esc(t.title)}</h1>
    <p class="lead"><mark>${esc(t.key)}</mark></p>
    ${pairs(t)}
    <div class="btns">
      <button type="button" class="btn" data-act="try">Che bảng, thử chọn</button>
      <a class="btn quiet" href="#/lo-trinh/${t.w}">Tuần ${t.w}: ${esc(WEEKS[t.w - 1].title)}</a>
    </div>
    <nav class="pager" aria-label="Chuyển bảng">${side(TABLES[at - 1])}${side(TABLES[at + 1])}</nav>`, { title: t.title, tab: TAB });
  on.acts = { try: () => { tryTable(t); toTop(); } };
}

function tryTable(t) {
  const queue = shuffle(t.rows);
  const missed = [];
  const page = { title: t.title, focus: true };

  function ask(i) {
    const row = queue[i];
    quickPick({
      page,
      head: (picked) => `
        ${meterBar((i + (picked ? 1 : 0)) / queue.length, `câu ${i + 1}/${queue.length}`, `#/so-sanh/${t.id}`)}
        <section class="prompt"><p class="todo">Chọn cái nào?</p><h1 class="gap" lang="en">${english(row.cue)}</h1>${picked ? `<p class="ex-vi">${esc(row.cueVi)}</p>` : ""}</section>`,
      options: t.rows.map((r) => ({ id: r.name, text: r.name })),
      answer: row.name,
      explain: (name) => {
        const chosen = t.rows.find((r) => r.name === name);
        return `
          <section class="verdict ${chosen === row ? "is-ok" : "is-no"}" aria-live="polite">
            <h2>${chosen === row ? "Đúng" : "Chưa đúng"}</h2>
            <p><b lang="en">${esc(row.name)}</b>: ${esc(row.when)}</p>
            ${chosen === row ? "" : `<p class="mixed"><b lang="en">${esc(chosen.name)}</b>: ${esc(chosen.when)}</p>`}
          </section>`;
      },
      after: () => (i === queue.length - 1 ? "Xem lại bảng" : "Câu tiếp theo"),
      onPick: (ok) => { if (!ok) missed.push(row.name); },
      onNext: () => { i + 1 < queue.length ? ask(i + 1) : finish(); toTop(); },
    });
  }

  function finish() {
    store.setTable(t.id, !missed.length);
    show(`
      <h1>${missed.length ? `Đúng ${queue.length - missed.length}/${queue.length}` : "Đúng hết"}</h1>
      <p class="lead">${missed.length ? "Đọc lại những dòng ghi “vừa nhầm” rồi thử thêm một lượt." : esc(t.key)}</p>
      ${pairs(t, missed)}
      <div class="btns">
        ${missed.length ? '<button type="button" class="btn" data-act="again">Làm lại</button>' : ""}
        <a class="btn ${missed.length ? "quiet" : ""}" href="#/lo-trinh/${t.w}">Về tuần ${t.w}</a>
        <a class="btn quiet" href="#/so-sanh">Bảng khác</a>
      </div>`, { title: t.title, tab: TAB });
    on.acts = { again: () => { tryTable(t); toTop(); } };
    on.keys = null;
  }

  ask(0);
}
