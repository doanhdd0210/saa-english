// Câu tiếng Anh có nghĩa ghi ngay dưới từng chữ, như ghi bút chì vào đề. Chạm vào chữ thì hiện nghĩa đầy đủ.
import { WORDS, SERVICES, lessonByN } from "./data.js";
import { unitsOf, lookUp, roots } from "./gloss.js";
import * as store from "./store.js";
import { splitExample } from "./quiz.js";
import { esc, sayBtn } from "./ui.js";

/* ---------- Chữ trong câu ứng với từ nào trong các buổi học, hay dịch vụ nào ---------- */

const TAUGHT = new Map(WORDS.map((w) => [w.en.toLowerCase(), w]));
const seen = new Map([["news", null]]); // news là tin tức, không phải new thêm s

// needs, needed là từ need. larger, largest là từ large.
function findWord(key) {
  const forms = [key, ...lookUp(key).forms];
  for (const form of [...forms, ...forms.flatMap(roots)]) if (TAUGHT.has(form)) return TAUGHT.get(form);
  return [/(er|est)$/, /(r|st)$/].map((end) => TAUGHT.get(key.replace(end, ""))).find((w) => w?.pos === "tính từ") ?? null;
}

export function wordOf(key) {
  if (!seen.has(key)) seen.set(key, findWord(key));
  return seen.get(key);
}

const bareName = (name) => name.toLowerCase().replace(/^(amazon|aws) /, "");
// "Amazon Quick (QuickSight)" thì gọi tên nào cũng ra.
const SERVICE = new Map(SERVICES.flatMap((s) => s.name.split(/ \(|\)/).filter(Boolean).map((name) => [bareName(name), s])));

// Chỉ nhận khi từ điển ghi đó là tên riêng: backup là bản sao lưu, AWS Backup mới là dịch vụ.
function serviceOf(key) {
  const { name, forms } = lookUp(key);
  return name ? [key, ...forms].map((k) => SERVICE.get(bareName(k))).find(Boolean) : undefined;
}

/* ---------- Dựng câu ---------- */

const HOLE = '<span class="hole" role="img" aria-label="chỗ trống"></span>';

// shown là chữ kèm dấu câu dính liền. quiet: không ghi nghĩa ở dưới. tap: chạm vào được.
function unitHtml(u, shown, quiet, tap) {
  const word = wordOf(u.key);
  if (!u.vi && !u.note && !u.unknown && !word) return esc(shown); // số, mã lệnh
  const known = word && store.knowsWell(word.id);
  const under = u.vi && !quiet && !known ? `<small lang="vi">${esc(u.vi)}</small>` : "";
  return `<span class="u" ${tap ? `data-k="${esc(u.key)}" data-vi="${esc(u.vi)}"` : ""}><span>${esc(shown)}</span>${under}</span>`;
}

// Cắt câu thành từng mảnh: chữ kèm dấu câu dính liền hai bên, để dấu câu không rớt xuống dòng một mình.
// space là phần đứng trước mảnh, end là chỗ mảnh kết thúc. cuts: các vị trí phải cắt.
export function pieces(text, cuts = []) {
  const units = unitsOf(text, cuts);
  let from = 0;
  return units.map((u, i) => {
    const [, space, lead] = text.slice(from, u.at).match(/^(.*?)(\S*)$/s);
    const [tail] = text.slice(u.end, units[i + 1]?.at).match(/^\S*/);
    from = u.end + tail.length;
    return { u, space, lead, tail, end: from, shown: lead + text.slice(u.at, u.end) + tail };
  });
}

// Một mảnh kèm nghĩa ở dưới mà chạm vào không hiện bảng nhỏ, để trò chơi tự đặt nút.
export const pieceHtml = ({ u, shown }) => unitHtml(u, shown, false, false);

// marks: các đoạn cần tô, mỗi đoạn là [từ vị trí, tới vị trí].
// hide: không cho biết nghĩa của chữ được tô. hole: thay chữ được tô bằng chỗ trống.
// names: false thì không cho biết nghĩa của tên dịch vụ. tap: false thì chạm vào chữ không hiện gì.
export function english(text, { marks = [], hide = false, hole = false, names = true, tap = true } = {}) {
  const list = pieces(text, marks.flat());
  const markAt = (piece) => (piece ? marks.findIndex(([from, to]) => piece.u.at >= from && piece.u.at < to) : -1);
  let html = "";
  list.forEach((piece, i) => {
    const { u, space, lead, tail, shown } = piece;
    const mark = markAt(piece);
    const starts = mark >= 0 && markAt(list[i - 1]) !== mark;
    const ends = mark >= 0 && markAt(list[i + 1]) !== mark;
    if (hole && mark >= 0) {
      html += (starts ? esc(space + lead) + HOLE : "") + (ends ? esc(tail) : "");
      return;
    }
    const secret = hide && mark >= 0;
    html += esc(space) + (starts ? "<mark>" : "") + unitHtml(u, shown, secret || (u.name && !names), tap && !secret) + (ends ? "</mark>" : "");
  });
  return html + esc(text.slice(list.at(-1)?.end ?? 0));
}

// Câu ví dụ của một từ, tô chính từ đó.
export function example(w, options) {
  const { before, form, after } = splitExample(w);
  return english(before + form + after, { marks: [[before.length, before.length + form.length]], ...options });
}

/* ---------- Nút bật tắt nghĩa dưới chữ, dùng chung cho cả trang ---------- */

export const glossChip = () => `<button type="button" class="chip is-switch" data-gloss aria-pressed="${store.glossOn()}">Nghĩa từng chữ</button>`;

const showGloss = () => document.body.classList.toggle("no-gloss", !store.glossOn());

/* ---------- Bảng nhỏ hiện ra khi chạm vào một chữ ---------- */

let tip = null;
let tipOf = null;

function tipHtml(el) {
  const { k: key, vi } = el.dataset;
  const form = el.firstElementChild.textContent.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu, "");
  const word = wordOf(key);
  const service = serviceOf(key);
  const { note } = lookUp(key);
  const same = word?.en.toLowerCase() === key;
  const meaning = same && word.vi.includes(vi) ? word.vi : vi;
  const lines = [`<p class="tip-en"><b lang="en">${esc(form)}</b> ${same ? `<span class="ipa">${esc(word.ipa)}</span>` : ""} ${sayBtn(form)}</p>`];
  if (meaning) lines.push(`<p class="tip-vi">${esc(meaning)}</p>`);
  if (same && word.vi !== meaning) lines.push(`<p>${esc(word.vi)}</p>`);
  if (word && !same) lines.push(`<p>Từ gốc: <b lang="en">${esc(word.en)}</b> <span class="ipa">${esc(word.ipa)}</span> ${esc(word.vi)}</p>`);
  if (service) lines.push(`<p>${esc(service.what)}</p>`);
  else if (note) lines.push(`<p class="tip-note">${esc(note)}</p>`);
  if (lines.length === 1) lines.push(`<p>Chữ này chưa có trong từ điển của trang. <a href="https://translate.google.com/?sl=en&tl=vi&text=${encodeURIComponent(form)}" target="_blank" rel="noopener">Tra bằng Google Dịch</a></p>`);
  if (word) lines.push(`<p><a href="#/buoi/${word.n}">Học ở ${lessonByN.get(word.n).name.toLowerCase()}</a></p>`);
  else if (service) lines.push(`<p><a href="#/lo-trinh/${service.w}">Học ở tuần ${service.w}</a></p>`);
  return lines.join("");
}

function closeTip() {
  tip?.remove();
  tipOf?.classList.remove("is-open");
  tip = null;
  tipOf = null;
}

function openTip(el) {
  tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("role", "status");
  tip.innerHTML = tipHtml(el);
  document.body.append(tip);
  tipOf = el;
  el.classList.add("is-open");
  // Nằm ngay dưới chữ. Sát đáy màn hình quá thì nằm trên, vì ở đáy còn thanh nút.
  const at = el.getBoundingClientRect();
  const edge = 16;
  const room = document.documentElement.clientWidth - tip.offsetWidth - edge;
  const below = at.bottom + 8 + tip.offsetHeight < window.innerHeight - 80;
  const top = below || at.top < tip.offsetHeight + 8 ? at.bottom + 8 : at.top - tip.offsetHeight - 8;
  tip.style.left = `${Math.max(edge, Math.min(at.left, room)) + window.scrollX}px`;
  tip.style.top = `${top + window.scrollY}px`;
}

document.addEventListener("click", (e) => {
  if (e.target.closest(".tip")) {
    if (e.target.closest("a")) closeTip();
    return;
  }
  const el = e.target.closest(".u[data-k]");
  const again = el === tipOf;
  closeTip();
  if (el && !again) openTip(el);

  const chip = e.target.closest("[data-gloss]");
  if (!chip) return;
  store.setGloss(!store.glossOn());
  chip.setAttribute("aria-pressed", String(store.glossOn()));
  showGloss();
});
document.addEventListener("keydown", closeTip);
window.addEventListener("hashchange", closeTip);
showGloss();
