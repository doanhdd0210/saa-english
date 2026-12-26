// Tạo câu hỏi từ 10 từ của một buổi.
export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Nghĩa rút gọn để làm đáp án: bỏ phần trong ngoặc vì hay chứa luôn tên viết tắt.
export const shortMeaning = (vi) => vi.replace(/\s*\([^)]*\)/g, "").trim();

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
  const others = pool.filter((o) => o.id !== w.id && !w.near.includes(o.id) && !o.near.includes(w.id));
  return shuffle([w, ...shuffle(others).slice(0, 3)]).map((o) => ({ id: o.id, text: text(o) }));
}
