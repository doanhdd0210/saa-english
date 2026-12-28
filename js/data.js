// Đọc dữ liệu trong thư mục data và đặt tên cho từng phần. Cách ghi dữ liệu: xem README.md
import changNen from "../data/chang-nen.js";
import chang1 from "../data/chang-1.js";
import chang2 from "../data/chang-2.js";
import chang3 from "../data/chang-3.js";
import chang4 from "../data/chang-4.js";
import chang5 from "../data/chang-5.js";
import chang6 from "../data/chang-6.js";
import services, { GROUPS, LEVELS, NEAR } from "../data/dich-vu.js";
import tables from "../data/so-sanh.js";
import WEEKS from "../data/lo-trinh.js";

export { GROUPS, LEVELS, WEEKS };

export const wordId = (en) => en.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const toWord = (n) => ([en, ipa, pos, vi, ex, exVi, hint, near = []]) => ({
  id: wordId(en), n, en, ipa, pos, vi, ex, exVi, hint, near: near.map(wordId),
});

// Câu tập đọc lấy mã theo số buổi: b1, b2. Câu luyện và câu thi có mã riêng, không trùng kiểu này.
const toLessons = (raw) => raw.map((l) => ({ ...l, q: { ...l.q, id: `b${l.n}` }, words: l.words.map(toWord(l.n)) }));

// Các chặng xếp theo thứ tự học.
export const PHASES = [
  { title: "Chữ nền", note: "200 chữ có mặt trong gần như mọi câu của đề. Học phần này trước, rồi các chặng sau mới đọc trọn câu được.", lessons: toLessons(changNen) },
  { title: "Đọc hiểu câu hỏi", lessons: toLessons(chang1) },
  { title: "Chạy ứng dụng ổn định", lessons: toLessons(chang2) },
  { title: "Lưu trữ và dữ liệu", lessons: toLessons(chang3) },
  { title: "Mạng và bảo mật", lessons: toLessons(chang4) },
  { title: "Chi phí và bẫy đáp án", lessons: toLessons(chang5) },
  { title: "Từ hay gặp trong đề mẫu", lessons: toLessons(chang6) },
];

// n là mã để lưu tiến độ, name là tên hiện trên trang. Chữ nền soạn sau nên n lớn hơn, nhưng học trước và đếm riêng.
const [base, ...rest] = PHASES;
const nameAll = (kind, lessons) => lessons.forEach((l, i) => { l.no = i + 1; l.name = `${kind} ${i + 1}`; });
nameAll("Buổi nền", base.lessons);
nameAll("Buổi", rest.flatMap((p) => p.lessons));

export const LESSONS = PHASES.flatMap((p) => p.lessons);
export const WORDS = LESSONS.flatMap((l) => l.words);
export const wordById = new Map(WORDS.map((w) => [w.id, w]));
export const lessonByN = new Map(LESSONS.map((l) => [l.n, l]));

export const SERVICES = services.map(([id, name, group, w, level, what, cue, cueVi, hint]) => ({
  id, name, group, w, level, what, cue, cueVi, hint, near: NEAR[id] ?? [],
}));
export const serviceById = new Map(SERVICES.map((s) => [s.id, s]));

export const TABLES = tables.map(([id, w, title, key, rows]) => ({
  id, w, title, key, rows: rows.map(([name, when, cue, cueVi]) => ({ name, when, cue, cueVi })),
}));
export const tableById = new Map(TABLES.map((t) => [t.id, t]));
