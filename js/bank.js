// Kho câu hỏi. Mã tiến độ đi theo thứ tự này, nên có câu mới thì tạo file mới và nối vào cuối.
import luyen1 from "../data/luyen-1.js";
import luyen2 from "../data/luyen-2.js";
import luyen3 from "../data/luyen-3.js";
import luyen4 from "../data/luyen-4.js";
import deThu1a from "../data/de-thu-1a.js";
import deThu1b from "../data/de-thu-1b.js";

export const PRACTICE = [...luyen1, ...luyen2, ...luyen3, ...luyen4];
export const MOCK = [...deThu1a, ...deThu1b];
export const QUESTIONS = [...PRACTICE, ...MOCK];
export const questionById = new Map(QUESTIONS.map((q) => [q.id, q]));

// Bốn mảng của đề, theo exam guide SAA-C03.
export const DOMAINS = { 1: "Bảo mật", 2: "Chịu lỗi", 3: "Hiệu năng", 4: "Chi phí" };
