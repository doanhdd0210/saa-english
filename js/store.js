// Tiến độ học, lưu trong trình duyệt (localStorage).
import { LESSONS, SERVICES, TABLES, WEEKS, wordById, lessonByN, serviceById, tableById } from "./data.js";
import { QUESTIONS, PAPERS, questionById } from "./bank.js";

const KEY = "saa-english";

// Nhớ thêm một lần thì chờ lâu hơn rồi mới ôn lại (tính bằng ngày). Quên thì quay về đầu.
const GAPS = [1, 3, 7, 14, 30, 60];

// Dấu tích của một tuần là các bit: 0 video, 1 tự làm (tuần ôn thì 0 đến 3 là từng việc), 4 xong cả tuần.
export const VIDEO = 0;
export const LAB = 1;
export const DONE = 4;

const pad = (n) => String(n).padStart(2, "0");
const dayNo = (iso) => Date.parse(iso) / 864e5;
const fromDayNo = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
export const plusDays = (iso, n) => fromDayNo(dayNo(iso) + n);
export const daysBetween = (from, to) => dayNo(to) - dayNo(from);
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(dayNo(s));
const isCount = (n) => Number.isInteger(n) && n >= 0;
const isBool = (v) => typeof v === "boolean";

/* ---------- Đọc lại dữ liệu đã lưu ----------
   Chỉ giữ những gì đúng dạng, để dữ liệu hỏng không làm sập trang.
   words, svc: { mã: { b: đang chờ bao lâu (vị trí trong GAPS), m: số lần quên, s: ngày chấm gần nhất } }
   exams, cmp, quiz: { mã: lần gần nhất có đúng không }
   mocks: các lần thi thử, k là f, g, h (ba đề 65 câu), s (đề ngắn) hoặc o (đề ngoài), r và n là số câu đúng
          và số câu theo mảng
   plan: { start: ngày bắt đầu, t: { tuần: các bit đã tích } }
   run: chuỗi ngày học liền nhau gần nhất
   gloss: có ghi nghĩa dưới từng chữ không, game: kỷ lục từng trò chơi, reviews: ngày ôn gần nhất và số thẻ đã ôn
   trong ngày đó (ba thứ này riêng cho từng máy, không đi theo mã)
   live, last: bài thi đang làm và bài vừa nộp */

const isCard = (c) => isCount(c?.b) && c.b < GAPS.length && isCount(c.m) && isDay(c.s);
const isSat = (k) => k === "s" || Object.keys(PAPERS).includes(k); // bài làm trên trang này
const isFour = (a) => Array.isArray(a) && a.length === 4 && a.every((n) => isCount(n) && n < 36);
const isMock = (m) => isDay(m?.on) && (m.k === "o"
  ? isCount(m.pct) && m.pct <= 100
  : isSat(m.k) && isFour(m.r) && isFour(m.n) && m.r.every((r, i) => r <= m.n[i]) && m.n.some(Boolean) && isCount(m.min));

const isPaper = (p) => Boolean(p?.picks) && isSat(p.k) && isCount(p.seed)
  && Array.isArray(p.ids) && p.ids.length > 0 && p.ids.every((id) => questionById.has(id))
  && Object.values(p.picks).every((at) => Array.isArray(at) && at.every(isCount));
const isLive = (p) => isPaper(p) && Array.isArray(p.flags) && isCount(p.i) && p.i < p.ids.length && p.left > 0 && p.left <= p.total;

// Bài đang học dở: { n: buổi, stage: phần, i: vị trí, queue: các câu, first: kết quả lần đầu }
function isDraft(d) {
  if (!d || !lessonByN.has(d.n) || !isCount(d.i)) return false;
  if (d.stage === "cards") return d.i < lessonByN.get(d.n).words.length;
  if (!Array.isArray(d.queue) || !d.queue.every((q) => wordById.has(q?.id)) || !d.first) return false;
  if (d.stage === "pattern") return Boolean(lessonByN.get(d.n).pattern);
  return d.stage === "exam" || (d.stage === "quiz" && d.i < d.queue.length);
}

function clean(raw) {
  const from = raw && typeof raw === "object" ? raw : {};
  const keep = (key, has, ok) => Object.fromEntries(Object.entries(from[key] ?? {}).filter(([id, v]) => has(id) && ok(v)));
  const isLesson = (n) => lessonByN.has(Number(n));
  const { run, plan } = from;
  return {
    words: keep("words", (id) => wordById.has(id), isCard),
    svc: keep("svc", (id) => serviceById.has(id), isCard),
    lessons: keep("lessons", isLesson, (l) => isDay(l?.on) && isCount(l.score)),
    exams: keep("exams", isLesson, isBool),
    cmp: keep("cmp", (id) => tableById.has(id), isBool),
    quiz: keep("quiz", (id) => questionById.has(id), isBool),
    mocks: Array.isArray(from.mocks) ? from.mocks.filter(isMock) : [],
    plan: {
      start: isDay(plan?.start) ? plan.start : null,
      t: Object.fromEntries(Object.entries(plan?.t ?? {}).filter(([n, bits]) => WEEKS[n - 1] && isCount(bits) && bits < 32)),
    },
    run: isDay(run?.from) && isDay(run.to) && run.from <= run.to ? run : null,
    gloss: from.gloss !== false,
    game: keep("game", (id) => /^[a-z-]{1,12}$/.test(id), (n) => isCount(n) && n < 1e4),
    reviews: isDay(from.reviews?.on) && isCount(from.reviews.n) ? from.reviews : null,
    draft: isDraft(from.draft) ? from.draft : null,
    live: isLive(from.live) ? from.live : null,
    last: isPaper(from.last) && isMock(from.last) ? from.last : null,
  };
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

// Mở trang ở hai tab: tab kia vừa lưu thì tab này lấy theo, để không ghi đè mất.
globalThis.addEventListener?.("storage", (e) => {
  if (e.key === KEY) Object.assign(state, load());
});

export const isNew = () => !state.plan.start && !state.draft && [state.words, state.svc, state.quiz, state.plan.t].every((part) => !Object.keys(part).length);

/* ---------- Ngày học ---------- */

// Nối hai chuỗi ngày nếu chúng liền nhau, không thì lấy chuỗi mới hơn.
function joinRuns(a, b) {
  if (!a || !b) return a ?? b;
  if (a.from > plusDays(b.to, 1) || b.from > plusDays(a.to, 1)) return a.to > b.to ? a : b;
  return { from: a.from < b.from ? a.from : b.from, to: a.to > b.to ? a.to : b.to };
}

const markDay = (day) => { state.run = joinRuns(state.run, { from: day, to: day }); };

export function streak(day = isoDay()) {
  const { run } = state;
  return run && run.to >= plusDays(day, -1) ? daysBetween(run.from, run.to) + 1 : 0;
}

/* ---------- Thẻ từ và thẻ dịch vụ ---------- */

const dueOn = (c) => plusDays(c.s, GAPS[c.b]);

export const knows = (id) => id in state.words;
export const knowsService = (id) => id in state.svc;
export const oftenMissed = (id) => (state.words[id]?.m ?? 0) >= 2;
export const knowsWell = (id) => (state.words[id]?.b ?? 0) >= 2; // đã ôn lại mà vẫn nhớ hai lần

export const glossOn = () => state.gloss;
export function setGloss(isOn) {
  state.gloss = isOn;
  save();
}

// Kỷ lục của một trò chơi. low: điểm càng thấp càng tốt, như số giây. Trả về kỷ lục cũ.
export const bestOf = (game) => state.game[game];
export function saveBest(game, score, low = false) {
  const old = state.game[game];
  if (old === undefined || (low ? score < old : score > old)) {
    state.game[game] = score;
    save();
  }
  return old;
}

// Thẻ tới hạn ôn, tới hạn trước đứng trước: [{ deck: "words" hoặc "svc", id }]
export const dueCards = (day = isoDay()) =>
  ["words", "svc"]
    .flatMap((deck) => Object.entries(state[deck]).map(([id, c]) => ({ deck, id, on: dueOn(c) })))
    .filter((c) => c.on <= day)
    .sort((a, b) => a.on.localeCompare(b.on));

// first: { mã thẻ: lần trả lời đầu tiên có đúng không }
export function learn(deck, ids, first, day = isoDay()) {
  for (const id of ids) {
    const old = state[deck][id];
    const ok = first[id] !== false;
    if (old && ok) continue; // học lại mà vẫn nhớ thì giữ nguyên lịch ôn
    state[deck][id] = { b: 0, m: (old?.m ?? 0) + (ok ? 0 : 1), s: day };
  }
  markDay(day);
  save();
}

function mark(deck, id, ok, day) {
  const c = state[deck][id];
  state[deck][id] = { b: ok ? Math.min(c.b + 1, GAPS.length - 1) : 0, m: c.m + (ok ? 0 : 1), s: day };
  markDay(day);
}

// Số thẻ tới hạn đã ôn trong ngày.
export const reviewed = (day = isoDay()) => (state.reviews?.on === day ? state.reviews.n : 0);

// Chấm một thẻ tới hạn.
export function grade(deck, id, ok, day = isoDay()) {
  mark(deck, id, ok, day);
  state.reviews = { on: day, n: reviewed(day) + 1 };
  save();
}

// Người học tự báo là quên, như chữ trượt trong trò chơi: mai ôn lại, không tính vào số thẻ đã ôn hôm nay.
export function forget(deck, id, day = isoDay()) {
  mark(deck, id, false, day);
  save();
}

/* ---------- Buổi học tiếng Anh ---------- */

export const lessonState = (n) => state.lessons[n];
export const examState = (n) => state.exams[n];
export const nextLesson = () => LESSONS.map((l) => l.n).find((n) => !state.lessons[n]);
export const lessonsDoneOn = (day) => LESSONS.map((l) => l.n).filter((n) => state.lessons[n]?.on === day);

export const anyDraft = () => state.draft;
export const draftOf = (n) => (state.draft?.n === n ? state.draft : null);
export function saveDraft(draft) {
  state.draft = draft;
  save();
}

export function finishLesson(n, first, day = isoDay()) {
  state.lessons[n] = { on: day, score: Object.values(first).filter(Boolean).length };
  state.draft = null;
  learn("words", lessonByN.get(n).words.map((w) => w.id), first, day);
}

export function setExam(n, ok) {
  state.exams[n] = ok;
  save();
}

/* ---------- Bảng so sánh, câu luyện, thi thử ---------- */

export const tableState = (id) => state.cmp[id];
export function setTable(id, ok, day = isoDay()) {
  state.cmp[id] = ok;
  markDay(day);
  save();
}

export const quizState = (id) => state.quiz[id];
export function setQuiz(id, ok, day = isoDay()) {
  state.quiz[id] = ok;
  markDay(day);
  save();
}

// Những câu lần gần nhất làm sai, có thể chỉ lấy một mảng.
export const wrongIds = (domain) => QUESTIONS.filter((q) => state.quiz[q.id] === false && (!domain || q.d === domain)).map((q) => q.id);

export const mocks = () => state.mocks;
const sortMocks = () => state.mocks.sort((a, b) => a.on.localeCompare(b.on));
export function addMock(mock) {
  state.mocks.push(mock);
  sortMocks();
  save();
}
export function removeMock(mock) {
  state.mocks = state.mocks.filter((m) => m !== mock);
  save();
}

export const livePaper = () => state.live;
export function saveLive(paper) {
  state.live = paper;
  save();
}

// marks: { mã câu: đúng hay sai }
export const lastPaper = () => state.last;
export function finishPaper(paper, mock, marks) {
  state.last = { ...mock, ids: paper.ids, picks: paper.picks, seed: paper.seed, left: paper.left };
  state.live = null;
  Object.assign(state.quiz, marks);
  markDay(mock.on);
  addMock(mock);
}

/* ---------- Lộ trình ---------- */

export const planStart = () => state.plan.start;
export function setPlanStart(day) {
  state.plan.start = day;
  save();
}

export const ticked = (week, bit) => Boolean((state.plan.t[week] ?? 0) & (1 << bit));
export function toggleTick(week, bit) {
  state.plan.t[week] = (state.plan.t[week] ?? 0) ^ (1 << bit);
  save();
}

/* ---------- Mã mang tiến độ sang máy khác ----------
   Chỉ gồm chữ, số và dấu chấm để gửi qua tin nhắn không bị hỏng. Các phần cách nhau bằng dấu chấm:
   SAA2, từ, buổi, câu đọc đề, chuỗi ngày, thẻ dịch vụ, bảng so sánh, câu luyện, thi thử, lộ trình, số kiểm tra.
   Trong mỗi phần các mục đứng đúng thứ tự của dữ liệu, mục chưa có ghi là z.
   Mã cũ SAA1 chỉ có bốn phần đầu và không có số kiểm tra. */

const b36 = (n, size = 1) => n.toString(36).padStart(size, "0");
const un36 = (s) => parseInt(s, 36);
const packDay = (iso) => b36(dayNo(iso), 3);
const unpackDay = (s) => fromDayNo(un36(s));

// Bỏ các mục chưa có ở cuối cho mã ngắn lại. Phải bỏ theo mục, vì một ngày cũng có thể kết thúc bằng z.
function packList(list, one) {
  const items = list.map((x) => one(x) ?? "z");
  while (items.at(-1) === "z") items.pop();
  return items.join("");
}
const packCards = (list, deck) => packList(list, ({ id }) => {
  const c = state[deck][id];
  return c && `${c.b}${b36(Math.min(c.m, 34))}${packDay(c.s)}`;
});
const packFlags = (ids, flags) => packList(ids, (id) => (id in flags ? Number(flags[id]) : null));
const packMock = (m) => {
  const marks = m.k === "o" ? "00000000" : [...m.r, ...m.n].map((n) => b36(n)).join("");
  return m.k + packDay(m.on) + marks + b36(m.k === "o" ? m.pct : Math.min(m.min, 999), 2);
};

// Xếp theo n chứ không theo thứ tự học, để mã chép từ bản trước vẫn khớp.
const byN = [...LESSONS].sort((a, b) => a.n - b.n);
const lessonIds = byN.map((l) => l.n);
const allWords = byN.flatMap((l) => l.words);
const tableIds = TABLES.map((t) => t.id);
const quizIds = QUESTIONS.map((q) => q.id);
const checksum = (text) => b36([...text].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 1296, 7), 2);

export function exportCode() {
  const { lessons, run, plan } = state;
  const body = [
    "SAA2",
    packCards(allWords, "words"),
    packList(lessonIds, (n) => lessons[n] && b36(lessons[n].score) + packDay(lessons[n].on)),
    packFlags(lessonIds, state.exams),
    run ? packDay(run.from) + packDay(run.to) : "z",
    packCards(SERVICES, "svc"),
    packFlags(tableIds, state.cmp),
    packFlags(quizIds, state.quiz),
    state.mocks.map(packMock).join(""),
    (plan.start ? packDay(plan.start) : "zzz") + WEEKS.map((_, i) => b36(plan.t[i + 1] ?? 0)).join(""),
  ].join(".");
  return `${body}.${checksum(body)}`;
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

const readCard = (t) => ({ b: un36(t[0]), m: un36(t[1]), s: unpackDay(t.slice(2)) });
function readMock(t) {
  const on = unpackDay(t.slice(1, 4));
  const last = un36(t.slice(12));
  if (t[0] === "o") return { k: "o", on, pct: last };
  const four = (from) => [...t.slice(from, from + 4)].map(un36);
  return { k: t[0], on, r: four(4), n: four(8), min: last };
}

function readCode(code) {
  const text = code.replace(/\s+/g, "");
  if (!/^SAA[12](\.[0-9a-z]*)+$/.test(text)) return null;
  const parts = text.split(".");
  if (parts[0] === "SAA1" && parts.length !== 5) return null;
  if (parts[0] === "SAA2" && (parts.length !== 11 || parts.pop() !== checksum(text.slice(0, -3)))) return null;
  const [, words, lessons, exams, run, svc = "", cmp = "", quiz = "", mocks = "", plan = "zzz"] = parts;
  if (!/^(z|.{6})$/.test(run) || mocks.length % 14 || plan.length < 3) return null;
  const lists = {
    words: cut(words, 5, allWords.map((w) => w.id)),
    svc: cut(svc, 5, SERVICES.map((s) => s.id)),
    lessons: cut(lessons, 4, lessonIds),
    exams: cut(exams, 1, lessonIds),
    cmp: cut(cmp, 1, tableIds),
    quiz: cut(quiz, 1, quizIds),
  };
  if (Object.values(lists).includes(null)) return null;
  const read = (key, one) => Object.fromEntries(lists[key].map(([id, t]) => [id, one(t)]));
  const readFlag = (t) => t === "1";
  return clean({
    words: read("words", readCard),
    svc: read("svc", readCard),
    lessons: read("lessons", (t) => ({ score: un36(t[0]), on: unpackDay(t.slice(1)) })),
    exams: read("exams", readFlag),
    cmp: read("cmp", readFlag),
    quiz: read("quiz", readFlag),
    mocks: (mocks.match(/.{14}/g) ?? []).map(readMock),
    run: run === "z" ? null : { from: unpackDay(run.slice(0, 3)), to: unpackDay(run.slice(3)) },
    plan: {
      start: plan.startsWith("zzz") ? null : unpackDay(plan.slice(0, 3)),
      t: Object.fromEntries([...plan.slice(3)].map((c, i) => [i + 1, un36(c)])),
    },
  });
}

// Gộp chứ không xoá phần đang có. Thẻ nào máy nào chấm gần đây hơn thì lấy theo máy đó.
// Những thứ không ghi ngày thì lấy theo mã, vì người học đang chủ động mang tiến độ từ máy kia sang.
export function importCode(code) {
  const other = readCode(code);
  if (!other) return null;
  for (const deck of ["words", "svc"]) {
    for (const [id, c] of Object.entries(other[deck])) {
      const mine = state[deck][id];
      if (!mine || c.s > mine.s || (c.s === mine.s && c.b > mine.b)) state[deck][id] = c;
    }
  }
  for (const [n, l] of Object.entries(other.lessons)) {
    if (!state.lessons[n] || l.on > state.lessons[n].on) state.lessons[n] = l;
  }
  for (const key of ["exams", "cmp", "quiz"]) Object.assign(state[key], other[key]);
  const seen = new Set(state.mocks.map(packMock));
  state.mocks.push(...other.mocks.filter((m) => !seen.has(packMock(m))));
  sortMocks();
  state.plan.start = other.plan.start ?? state.plan.start;
  for (const [n, bits] of Object.entries(other.plan.t)) state.plan.t[n] = (state.plan.t[n] ?? 0) | bits;
  state.run = joinRuns(state.run, other.run);
  save();
  return { words: Object.keys(other.words).length, services: Object.keys(other.svc).length, questions: Object.keys(other.quiz).length };
}
