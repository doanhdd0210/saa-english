import chang1 from "../data/chang-1.js";
import chang2 from "../data/chang-2.js";
import chang3 from "../data/chang-3.js";
import chang4 from "../data/chang-4.js";
import chang5 from "../data/chang-5.js";

export const wordId = (en) => en.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const toWord = (n) => ([en, ipa, pos, vi, ex, exVi, hint, near = []]) => ({
  id: wordId(en), n, en, ipa, pos, vi, ex, exVi, hint, near: near.map(wordId),
});

const toLessons = (raw) => raw.map((l) => ({ ...l, words: l.words.map(toWord(l.n)) }));

export const PHASES = [
  { title: "Đọc hiểu câu hỏi", lessons: toLessons(chang1) },
  { title: "Chạy ứng dụng ổn định", lessons: toLessons(chang2) },
  { title: "Lưu trữ và dữ liệu", lessons: toLessons(chang3) },
  { title: "Mạng và bảo mật", lessons: toLessons(chang4) },
  { title: "Chi phí và bẫy đáp án", lessons: toLessons(chang5) },
];

export const LESSONS = PHASES.flatMap((p) => p.lessons);
export const WORDS = LESSONS.flatMap((l) => l.words);
export const wordById = new Map(WORDS.map((w) => [w.id, w]));
export const lessonByN = new Map(LESSONS.map((l) => [l.n, l]));
