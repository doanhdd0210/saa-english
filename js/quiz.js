// Trộn thứ tự, và tạo câu hỏi từ 10 từ của một buổi.
export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Cùng một số thì ra cùng một dãy, để mở lại bài thi vẫn thấy đáp án đứng đúng chỗ cũ.
export function seeded(seed) {
  let x = (seed % 2147483646) + 1;
  return () => {
    x = (x * 48271) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

// Nghĩa rút gọn để làm đáp án: bỏ phần trong ngoặc vì hay chứa luôn tên viết tắt.
export const shortMeaning = (vi) => vi.replace(/\s*\([^)]*\)/g, "").trim();

// Nghĩa thật gọn cho ô nhỏ trong trò chơi: dài quá thì chỉ lấy ý đầu.
export function briefMeaning(vi) {
  const short = shortMeaning(vi);
  return short.length > 26 ? short.split(/\s*[,;:]\s*/)[0] : short;
}

const meanings = (x) => (x.vi ? shortMeaning(x.vi).toLowerCase().split(/\s*[,;:]\s*/) : []);
// Hai mục gần nghĩa, hay có chung một nghĩa như team và group, thì không đặt cạnh nhau.
export const clash = (a, b) => a.near.includes(b.id) || b.near.includes(a.id) || meanings(a).some((m) => meanings(b).includes(m));

// Lấy thêm cho đủ n mục, đôi một không lẫn nghĩa với nhau.
export function apart(list, n, start = []) {
  const out = [...start];
  for (const x of list) {
    if (out.length >= n) break;
    if (!out.some((y) => y === x || clash(x, y))) out.push(x);
  }
  return out;
}

// Tách câu ví dụ thành ba phần: trước, chỗ chứa từ đang học, sau.
export function splitExample(w) {
  const [, before, form, after] = w.ex.match(/^(.*?)\*\*(.+?)\*\*(.*)$/);
  return { before, form, after };
}

const formOf = (w) => {
  const { form } = splitExample(w);
  return w.en === w.en.toLowerCase() ? form.toLowerCase() : form;
};

// Dễ trước, khó sau: nhìn từ chọn nghĩa, nhìn nghĩa chọn từ, rồi điền vào câu.
const KINDS = ["mean", "mean", "mean", "mean", "word", "word", "word", "gap", "gap", "gap"];

export const makeQueue = (words) => shuffle(words).map((w, i) => ({ id: w.id, kind: KINDS[i % KINDS.length] }));

export function makeOptions(w, kind, pool) {
  const text = { mean: (o) => shortMeaning(o.vi), word: (o) => o.en, gap: formOf }[kind];
  return shuffle(apart(shuffle(pool), 4, [w])).map((o) => ({ id: o.id, text: text(o) }));
}
