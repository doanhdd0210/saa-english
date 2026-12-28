// Tìm bằng tiếng Anh, hoặc tiếng Việt có dấu lẫn không dấu.

// "hóa" và "hoá" là hai kiểu bỏ dấu của cùng một chữ: đưa dấu về cùng một chỗ rồi mới so.
const sameTone = (s) => s.toLowerCase().normalize("NFD").replace(/([ou])([\u0300\u0301\u0303\u0309\u0323])([aey])/g, "$1$3$2");
const noTone = (s) => sameTone(s).replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

// en là một chữ, hoặc nhiều dạng của cùng một chữ.
export const toIndex = (items, read) => items.map((item) => {
  const { en, vi, hint } = read(item);
  return { item, en: [en].flat().map(noTone), vi: sameTone(vi), hint: sameTone(hint), viPlain: noTone(vi), hintPlain: noTone(hint) };
});

// Điểm khớp càng cao càng đứng trên. Gõ có dấu thì chỉ tìm trong phần tiếng Việt.
function rank(f, plain, exact) {
  if (plain !== exact) {
    if (f.vi.includes(exact)) return 2;
    return f.hint.includes(exact) ? 1 : 0;
  }
  if (f.en.includes(plain)) return 6;
  if (f.en.some((en) => en.startsWith(plain))) return 5;
  if (f.en.some((en) => en.includes(` ${plain}`))) return 4;
  if (f.viPlain.includes(plain)) return 3;
  if (f.en.some((en) => en.includes(plain))) return 2;
  return f.hintPlain.includes(plain) ? 1 : 0;
}

export function search(index, typed) {
  const plain = noTone(typed.trim());
  const exact = sameTone(typed.trim());
  if (!plain) return index.map((f) => f.item);
  return index
    .map((f) => [rank(f, plain, exact), f.item])
    .filter(([r]) => r)
    .sort((a, b) => b[0] - a[0])
    .map(([, item]) => item);
}
