// Những mảnh dùng chung cho mọi trang: dựng HTML, vẽ trang, nhận nút bấm và phím.
import { say, canSpeak } from "./speak.js";

export const main = document.querySelector("#main");
export const LETTERS = "ABCDEF";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const ICON_SAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.4V5.6L7.4 9.5H4Z"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6M18.2 6.4a7.9 7.9 0 0 1 0 11.2"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

// secret: nút to, không cho biết là chữ gì, dùng khi phải nghe mà đoán.
export const sayBtn = (text, secret = false) =>
  canSpeak ? `<button class="say ${secret ? "is-big" : ""}" type="button" data-act="say" data-text="${esc(text)}" aria-label="Nghe đọc${secret ? "" : `: ${esc(text)}`}" title="Bấm lần nữa để nghe chậm">${ICON_SAY}</button>` : "";

export const closeBtn = (href, label) => `<a class="icon" href="${href}" aria-label="${label}">${ICON_CLOSE}</a>`;

export const cue = (text, title = "Gặp trong đề") => `<div class="cue"><h3>${title}</h3><p>${esc(text)}</p></div>`;

// Ô tròn như trên phiếu trả lời trắc nghiệm. state: is-done, is-next, is-ok, is-no hoặc để trống.
export const bubble = (label, state = "") => `<span class="bubble ${state}" aria-hidden="true">${label}</span>`;

// Màu của ô theo kết quả lần gần nhất: chưa làm, đúng, sai.
export const markOf = (ok) => (ok === undefined ? "" : ok ? "is-ok" : "is-no");

export const dayText = (iso, withYear = false) => {
  const [y, m, d] = iso.split("-").map(Number);
  return withYear ? `${d}/${m}/${y}` : `${d}/${m}`;
};

/* ---------- Khung trang ---------- */

// Trang đang mở đặt nút, phím và việc cần làm lúc rời trang vào đây.
export const on = { acts: {}, keys: null, leave: null };

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  if (on.acts[el.dataset.act]) on.acts[el.dataset.act](el);
  else if (el.dataset.act === "say") say(el.dataset.text);
});

document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, textarea")) return;
  on.keys?.(e);
});

// Việc xoá rồi không lấy lại được thì phải bấm hai lần: lần đầu nút đổi chữ để hỏi lại.
export function sure(el, question) {
  if (el.dataset.sure) return true;
  el.dataset.sure = "1";
  el.textContent = question;
  return false;
}

// Phần xổ xuống của một dòng chỉ dựng lúc bấm mở, để danh sách mấy trăm dòng vẫn nhẹ.
// Ô trống ghi data-more="loại" data-id="mã", mỗi loại đặt sẵn một hàm dựng ở đây.
export const more = {};
main.addEventListener("toggle", ({ target }) => {
  const box = target.open && target.querySelector(":scope > [data-more]:empty");
  if (box) box.innerHTML = more[box.dataset.more](box.dataset);
}, true);

// Chỗ hỏi AI, bấm mở mới soạn câu hỏi. task: mã việc, xem TASKS trong ai.js.
export const aiBox = (task, label) => `<details class="fold"><summary>${label}</summary><div data-more="ai" data-id="${esc(task)}"></div></details>`;

export const onControl = () => document.activeElement?.closest("button, a, summary");

export function show(html, { title = "", tab = "", focus = false } = {}) {
  main.innerHTML = html;
  document.title = title ? `${title} · SAA English` : "SAA English: lộ trình 26 tuần thi AWS SAA";
  document.body.classList.toggle("in-study", focus);
  for (const a of document.querySelectorAll(".nav a")) {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

export function toTop() {
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
