// Tiến độ học, lưu trong trình duyệt (localStorage).
import { WORDS, LESSONS, wordById, lessonByN } from "./data.js";

const KEY = "saa-english";

// Nhớ thêm một lần thì chờ lâu hơn rồi mới ôn lại (tính bằng ngày). Quên thì quay về đầu.
const GAPS = [1, 3, 7, 14, 30, 60];

const pad = (n) => String(n).padStart(2, "0");
const dayNo = (iso) => Date.parse(iso) / 864e5;
const fromDayNo = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
const plusDays = (iso, n) => fromDayNo(dayNo(iso) + n);
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(dayNo(s));
const isCount = (n) => Number.isInteger(n) && n >= 0;

// Chỉ giữ lại những gì đúng dạng, để dữ liệu hỏng không làm sập trang.
// words: { mã từ: { b: đang chờ bao lâu (vị trí trong GAPS), m: số lần quên, s: ngày chấm gần nhất } }
// run: chuỗi ngày học liền nhau gần nhất
function clean(raw) {
  const out = { words: {}, lessons: {}, exams: {}, run: null, draft: null };
  if (!raw || typeof raw !== "object") return out;
  for (const [id, w] of Object.entries(raw.words ?? {})) {
    if (wordById.has(id) && isCount(w?.b) && w.b < GAPS.length && isCount(w.m) && isDay(w.s)) out.words[id] = { b: w.b, m: w.m, s: w.s };
  }
  for (const [n, l] of Object.entries(raw.lessons ?? {})) {
    if (lessonByN.has(Number(n)) && isDay(l?.on) && isCount(l.score)) out.lessons[n] = { on: l.on, score: l.score };
  }
  for (const [n, ok] of Object.entries(raw.exams ?? {})) {
    if (lessonByN.has(Number(n)) && typeof ok === "boolean") out.exams[n] = ok;
  }
  if (isDay(raw.run?.from) && isDay(raw.run.to) && raw.run.from <= raw.run.to) out.run = { from: raw.run.from, to: raw.run.to };
  if (isDraft(raw.draft)) out.draft = raw.draft;
  return out;
}

// Bài đang học dở: { n: buổi, stage: phần, i: vị trí, queue: các câu, first: kết quả lần đầu }
function isDraft(d) {
  if (!d || !lessonByN.has(d.n) || !isCount(d.i)) return false;
  if (d.stage === "cards") return d.i < lessonByN.get(d.n).words.length;
  if (!Array.isArray(d.queue) || !d.queue.every((q) => wordById.has(q?.id)) || !d.first) return false;
  return d.stage === "exam" || (d.stage === "quiz" && d.i < d.queue.length);
}

function load() {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return clean(null);
  }
}

const state = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Trình duyệt chặn lưu (chế độ ẩn danh, hết chỗ): vẫn học được, chỉ là không nhớ cho lần sau.
  }
}

const dueOn = (w) => plusDays(w.s, GAPS[w.b]);

export const knows = (id) => id in state.words;
export const learnedCount = () => Object.keys(state.words).length;
export const oftenMissed = (id) => (state.words[id]?.m ?? 0) >= 2;
export const lessonState = (n) => state.lessons[n];
export const examState = (n) => state.exams[n];
export const nextLesson = () => LESSONS.map((l) => l.n).find((n) => !state.lessons[n]);
export const lessonsDoneOn = (day) => LESSONS.map((l) => l.n).filter((n) => state.lessons[n]?.on === day);
export const dueIds = (day = isoDay()) =>
  Object.keys(state.words)
    .filter((id) => dueOn(state.words[id]) <= day)
    .sort((a, b) => dueOn(state.words[a]).localeCompare(dueOn(state.words[b])));

export const anyDraft = () => state.draft;
export const draftOf = (n) => (state.draft?.n === n ? state.draft : null);
export function saveDraft(draft) {
  state.draft = draft;
  save();
}

// Nối hai chuỗi ngày nếu chúng liền nhau, không thì lấy chuỗi mới hơn.
function joinRuns(a, b) {
  if (!a || !b) return a ?? b;
  if (a.from > plusDays(b.to, 1) || b.from > plusDays(a.to, 1)) return a.to > b.to ? a : b;
  return { from: a.from < b.from ? a.from : b.from, to: a.to > b.to ? a.to : b.to };
}

const markDay = (day) => { state.run = joinRuns(state.run, { from: day, to: day }); };

export function streak(day = isoDay()) {
  const { run } = state;
  return run && run.to >= plusDays(day, -1) ? dayNo(run.to) - dayNo(run.from) + 1 : 0;
}

// first: { mã từ: lần trả lời đầu tiên có đúng không }
export function finishLesson(n, first, day = isoDay()) {
  for (const { id } of lessonByN.get(n).words) {
    const old = state.words[id];
    const ok = first[id] !== false;
    if (old && ok) continue; // học lại mà vẫn nhớ thì giữ nguyên lịch ôn
    state.words[id] = { b: 0, m: (old?.m ?? 0) + (ok ? 0 : 1), s: day };
  }
  state.lessons[n] = { on: day, score: Object.values(first).filter(Boolean).length };
  state.draft = null;
  markDay(day);
  save();
}

export function grade(id, ok, day = isoDay()) {
  const w = state.words[id];
  state.words[id] = { b: ok ? Math.min(w.b + 1, GAPS.length - 1) : 0, m: w.m + (ok ? 0 : 1), s: day };
  markDay(day);
  save();
}

export function setExam(n, ok) {
  state.exams[n] = ok;
  save();
}

/* ---------- Mã mang tiến độ sang máy khác ----------
   Chỉ gồm chữ, số và dấu chấm để gửi qua tin nhắn không bị hỏng:
   SAA1.<từ>.<buổi>.<câu đọc đề>.<chuỗi ngày>, theo đúng thứ tự trong dữ liệu, mục chưa có ghi là z. */

const packDay = (iso) => dayNo(iso).toString(36).padStart(3, "0");
const unpackDay = (s) => fromDayNo(parseInt(s, 36));

export function exportCode() {
  const pack = (list, one) => list.map((x) => one(x) ?? "z").join("").replace(/z+$/, "");
  const words = pack(WORDS, ({ id }) => {
    const w = state.words[id];
    return w && `${w.b}${Math.min(w.m, 34).toString(36)}${packDay(w.s)}`;
  });
  const lessons = pack(LESSONS, ({ n }) => {
    const l = state.lessons[n];
    return l && `${l.score.toString(36)}${packDay(l.on)}`;
  });
  const exams = pack(LESSONS, ({ n }) => (n in state.exams ? Number(state.exams[n]) : null));
  const run = state.run ? packDay(state.run.from) + packDay(state.run.to) : "z";
  return `SAA1.${words}.${lessons}.${exams}.${run}`;
}

// Cắt chuỗi thành từng mục dài size ký tự. Trả về null nếu chuỗi bị cụt.
function cut(text, size, ids) {
  const out = [];
  let at = 0;
  for (const id of ids) {
    if (at >= text.length) break;
    if (text[at] !== "z") out.push([id, text.slice(at, at + size)]);
    at += text[at] === "z" ? 1 : size;
  }
  return at === text.length ? out : null;
}

// Gộp chứ không ghi đè: từ nào máy nào chấm gần đây hơn thì lấy theo máy đó.
export function importCode(code) {
  const part = code.replace(/\s+/g, "").match(/^SAA1\.([0-9a-z]*)\.([0-9a-z]*)\.([01z]*)\.(z|[0-9a-z]{6})$/);
  if (!part) return null;
  const words = cut(part[1], 5, WORDS.map((w) => w.id));
  const lessons = cut(part[2], 4, LESSONS.map((l) => l.n));
  const exams = cut(part[3], 1, LESSONS.map((l) => l.n));
  if (!words || !lessons || !exams) return null;
  const other = clean({
    words: Object.fromEntries(words.map(([id, t]) => [id, { b: parseInt(t[0], 36), m: parseInt(t[1], 36), s: unpackDay(t.slice(2)) }])),
    lessons: Object.fromEntries(lessons.map(([n, t]) => [n, { score: parseInt(t[0], 36), on: unpackDay(t.slice(1)) }])),
    exams: Object.fromEntries(exams.map(([n, t]) => [n, t === "1"])),
    run: part[4] === "z" ? null : { from: unpackDay(part[4].slice(0, 3)), to: unpackDay(part[4].slice(3)) },
  });
  for (const [id, w] of Object.entries(other.words)) {
    const mine = state.words[id];
    if (!mine || w.s > mine.s || (w.s === mine.s && w.b > mine.b)) state.words[id] = w;
  }
  for (const [n, l] of Object.entries(other.lessons)) {
    if (!state.lessons[n] || l.on > state.lessons[n].on) state.lessons[n] = l;
  }
  state.exams = { ...other.exams, ...state.exams };
  state.run = joinRuns(state.run, other.run);
  save();
  return { words: Object.keys(other.words).length, lessons: Object.keys(other.lessons).length };
}
