// Kho câu hỏi. Mã tiến độ đi theo thứ tự này, nên có câu mới thì tạo file mới và nối vào cuối.
import luyen1 from "../data/luyen-1.js";
import luyen2 from "../data/luyen-2.js";
import luyen3 from "../data/luyen-3.js";
import luyen4 from "../data/luyen-4.js";
import deThu1a from "../data/de-thu-1a.js";
import deThu1b from "../data/de-thu-1b.js";
import deThu2a from "../data/de-thu-2a.js";
import deThu2b from "../data/de-thu-2b.js";
import deThu3a from "../data/de-thu-3a.js";
import deThu3b from "../data/de-thu-3b.js";

export const PRACTICE = [...luyen1, ...luyen2, ...luyen3, ...luyen4];
// Ba đề thi thử 65 câu. Chữ cái là loại bài ghi trong tiến độ, xem mocks ở store.js.
export const PAPERS = { f: [...deThu1a, ...deThu1b], g: [...deThu2a, ...deThu2b], h: [...deThu3a, ...deThu3b] };
export const QUESTIONS = [...PRACTICE, ...PAPERS.f, ...PAPERS.g, ...PAPERS.h];
export const questionById = new Map(QUESTIONS.map((q) => [q.id, q]));

// Bốn mảng của đề, theo exam guide SAA-C03.
export const DOMAINS = { 1: "Bảo mật", 2: "Chịu lỗi", 3: "Hiệu năng", 4: "Chi phí" };
