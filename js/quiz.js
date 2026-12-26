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
