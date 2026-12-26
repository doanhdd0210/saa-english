// Các kiểu câu hỏi: chọn nhanh một đáp án ngắn, và câu dài kiểu đề thi.
import { main, esc, tuck, bubble, show, on, onControl, LETTERS } from "./ui.js";
import { shuffle } from "./quiz.js";

const pickedBy = (e, letters) => {
  if (e.key.length !== 1) return -1;
  const num = "12345".slice(0, letters.length).indexOf(e.key);
  return num >= 0 ? num : letters.indexOf(e.key.toLowerCase());
};

/* ---------- Chọn nhanh: từ, thẻ dịch vụ, bảng so sánh ----------
   options: [{ id, text }]. Ba phần đổi theo lượt chọn nên là hàm: head(đã chọn chưa) là phần trên,
   explain(mã đã chọn) là lời giải, after() là chữ trên nút đi tiếp. */

export function quickPick({ page, head, options, answer, english = true, explain, after, onPick, onNext }) {
  let picked = null;

  function draw() {
    show(`
      ${head(Boolean(picked))}
      <ul class="opts">${options.map((o, i) => {
        let state = "";
        if (picked && o.id === answer) state = "is-ok";
        else if (picked === o.id) state = "is-no";
        return `<li><button type="button" class="opt ${state}" data-act="pick" data-id="${esc(o.id)}" ${picked ? "disabled" : ""}>${bubble(LETTERS[i], state)}<span ${english ? 'lang="en"' : ""}>${esc(o.text)}</span></button></li>`;
      }).join("")}</ul>
      ${picked ? explain(picked) : ""}
      <div class="dock">${picked ? `<button type="button" class="btn grow" data-act="next">${after()}</button>` : ""}</div>`, page);
  }

  function pick(id) {
    if (picked) return;
    picked = id;
    onPick(id === answer, id);
    draw();
    main.querySelector(".verdict").scrollIntoView({ block: "nearest", behavior: "smooth" });
    main.querySelector(".dock .btn").focus({ preventScroll: true });
  }

  draw();
  on.acts = { pick: (el) => pick(el.dataset.id), next: () => picked && onNext() };
  on.keys = (e) => {
    const at = pickedBy(e, "abcde".slice(0, options.length));
    if (!picked && at >= 0) pick(options[at].id);
    else if (e.key === "Enter" && picked && !onControl()) onNext();
  };
}

/* ---------- Câu dài kiểu đề thi ---------- */

// Đáp án đúng đứng trước trong dữ liệu. at là chỗ trong dữ liệu, giữ nguyên dù có trộn.
export const optionsOf = (q) => [...q.right, ...q.wrong].map(([text, vi, why], at) => ({ at, text, vi, why, ok: at < q.right.length }));
export const isRight = (q, picks) => picks.length === q.right.length && picks.every((at) => at < q.right.length);

// Bấm lại thì bỏ chọn. Đủ số rồi mà chọn thêm thì thay cái chọn sau cùng.
export function togglePick(picks, at, need) {
  if (picks.includes(at)) return picks.filter((p) => p !== at);
  return [...(picks.length < need ? picks : picks.slice(0, -1)), at];
}

// Tô các cụm từ khoá trong một câu của đề.
function markKeys(text, keys) {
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
  return tuck(out + esc(text.slice(from)));
}

// openVi: các câu đang mở bản dịch. Không truyền vào thì không có nút dịch, như lúc thi thật.
export const questionText = (q, { openVi = null, marked = false, done = false } = {}) => `
  <article class="sheet question">${[...q.lines, q.ask].map(([text, vi], i) => {
    const open = done || openVi?.has(i);
    const button = openVi && !done ? ` <button type="button" class="tr" data-act="line" data-i="${i}" aria-expanded="${open}">dịch</button>` : "";
    return `<div class="line ${i === q.lines.length ? "is-ask" : ""}">
      <p lang="en">${marked || done ? markKeys(text, q.keys) : esc(text)}${button}</p>
      ${open ? `<p class="ex-vi">${esc(vi)}</p>` : ""}
    </div>`;
  }).join("")}</article>`;

export const optionList = (options, picks, { showVi = false, done = false } = {}) => `
  <ul class="opts">${options.map((o, i) => {
    const mine = picks.includes(o.at);
    const state = done ? (o.ok ? "is-ok" : mine ? "is-no" : "") : mine ? "is-done" : "";
    return `<li><button type="button" class="opt ${state}" data-act="pick" data-i="${i}" aria-pressed="${mine}" ${done ? "disabled" : ""}>
      ${bubble(LETTERS[i], state)}
      <span><span lang="en">${esc(o.text)}</span>${(showVi || done) && o.vi !== o.text ? `<span class="opt-vi">${esc(o.vi)}</span>` : ""}${done ? `<span class="opt-why">${esc(o.why)}</span>` : ""}</span>
    </button></li>`;
  }).join("")}</ul>`;

export const signs = (q, right, { title = right ? "Đúng" : "Chưa đúng", more = "" } = {}) => `
  <section class="verdict ${right ? "is-ok" : "is-no"}" aria-live="polite">
    <h2>${title}</h2>
    <h3>Cách nhận biết</h3>
    <ul class="signs">${q.keys.map(([phrase, note]) => `<li><mark lang="en">${esc(phrase)}</mark> <span>${esc(note)}</span></li>`).join("")}</ul>
    ${more}
  </section>`;

// Làm một câu: có nút dịch, tô từ khoá, chấm rồi giải thích từng đáp án.
export function askQuestion(q, mount, { after, more = "", onCheck, onNext }) {
  const need = q.right.length;
  const rows = q.lines.length + 1;
  const options = shuffle(optionsOf(q));
  const openVi = new Set();
  let picks = [];
  let marked = false;
  let done = false;

  function draw() {
    const allVi = openVi.size === rows;
    mount.innerHTML = `
      ${questionText(q, { openVi, marked, done })}
      ${done ? signs(q, isRight(q, picks), { more }) : `
        <div class="tools">
          <button type="button" class="chip" data-act="keys" aria-pressed="${marked}">Tô từ khoá</button>
          <button type="button" class="chip" data-act="all-vi" aria-pressed="${allVi}">Dịch cả đề</button>
        </div>`}
      ${optionList(options, picks, { showVi: allVi, done })}
      <div class="dock">${done
        ? `<button type="button" class="btn grow" data-act="next">${after}</button>`
        : `<button type="button" class="btn grow" data-act="check" ${picks.length === need ? "" : "disabled"}>${need > 1 && picks.length < need ? `Chọn đủ ${need} đáp án` : "Chấm"}</button>`}</div>`;
  }

  function pick(i) {
    if (done || !options[i]) return;
    picks = togglePick(picks, options[i].at, need);
    draw();
    mount.querySelector(`.opt[data-i="${i}"]`).focus({ preventScroll: true });
  }

  function check() {
    if (done || picks.length !== need) return;
    done = true;
    draw();
    onCheck(isRight(q, picks));
    mount.querySelector(".verdict").scrollIntoView({ block: "center", behavior: "smooth" });
    mount.querySelector(".dock .btn").focus({ preventScroll: true });
  }

  draw();
  on.acts = {
    line: (el) => {
      const i = Number(el.dataset.i);
      if (openVi.has(i)) openVi.delete(i);
      else openVi.add(i);
      draw();
      mount.querySelector(`.tr[data-i="${i}"]`).focus({ preventScroll: true });
    },
    "all-vi": () => {
      if (openVi.size === rows) openVi.clear();
      else for (let i = 0; i < rows; i += 1) openVi.add(i);
      draw();
    },
    keys: () => { marked = !marked; draw(); },
    pick: (el) => pick(Number(el.dataset.i)),
    check,
    next: () => onNext(isRight(q, picks)),
  };
  on.keys = (e) => {
    const at = pickedBy(e, "abcde");
    if (at >= 0) pick(at);
    else if (e.key === "Enter" && (!onControl() || onControl().matches(".opt"))) {
      if (done) onNext(isRight(q, picks));
      else if (picks.length === need) { e.preventDefault(); check(); }
    }
  };
}
