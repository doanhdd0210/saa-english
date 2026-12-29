// Tách câu tiếng Anh thành từng chữ hoặc từng cụm, mỗi mảnh kèm nghĩa ngắn. Cách ghi từ điển: xem data/nghia.js
import dictionary from "../data/nghia.js";

// Khoá là chữ viết thường. forms: các dạng ghi cùng dòng, viết thường. titles: cũng vậy nhưng giữ chữ hoa.
const DICT = new Map();
let longest = 1;

for (const line of dictionary.split("\n")) {
  const [left, right] = line.split(" = ");
  if (right === undefined) continue;
  const [vi, note = ""] = right.split("|").map((s) => s.trim());
  const titles = left.replace(/^\+/, "").split(", ");
  const forms = titles.map((t) => t.toLowerCase());
  forms.forEach((key, i) => {
    DICT.set(key, { vi: vi.replace(/^\*/, ""), note, verb: i === 0 && left.startsWith("+"), name: vi.startsWith("*"), forms, titles });
    longest = Math.max(longest, key.split(" ").length);
  });
}

export const entries = () => [...DICT];

// Những chữ gốc có thể có của một chữ đã thêm đuôi: policies là policy, stopped là stop, replacing là replace.
export function roots(key) {
  const cut = (n, add = "") => key.slice(0, -n) + add;
  if (key.length < 4) return [];
  if (/'s$/.test(key)) return [cut(2)];
  if (/ies$/.test(key)) return [cut(3, "y"), cut(1)];
  if (/(s|x|z|o|ch|sh)es$/.test(key)) return [cut(2), cut(1)];
  if (/[^s]s$/.test(key)) return [cut(1)];
  if (/ied$/.test(key)) return [cut(3, "y")];
  if (/ed$/.test(key)) return [cut(1), cut(2), cut(3)];
  if (/ing$/.test(key)) return [cut(3, "e"), cut(3), cut(4)];
  if (/ly$/.test(key)) return [cut(2)];
  return [];
}

const TOKEN = /[\p{L}\p{N}][\p{L}\p{N}'’@.,/:%_-]*[\p{L}\p{N}%]|[\p{L}\p{N}]/gu;
const BE = new Set(["is", "are", "was", "were", "be"]);
const NOUN_NEXT = new Set(["a", "an", "the", "one"]);
const THING_NEXT = new Set([...NOUN_NEXT, "it", "them"]);
const QUANTITY = /^(\d.*|an?|the|one|two|three|four|five|six|seven|eight|nine|ten|several|many|at least|up to|more than|about|first|last)$/;
const NUMBER = /^(\d.*|two|three|four|five|six|seven|eight|nine|ten)$/;
const TIME = /^(year|month|week|day|hour|minute|second)s?$/;
const BEFORE_TIME = /^(only|a few|another|more)$/; // hay chen vào giữa: for only a few minutes, for 3 more years
const ADVERB = /ly$|^(also|always|better|never|not)$/;
const VERB_BEFORE_TO = /^(prefer|continue|forget|try|trie|begin|decide|like)s?$/;
const MEASURE = /^([tgm]b|\d.*|years?|months?|weeks?|days?|hours?|minutes?|seconds?)$/;

function forSomeTime(units, i) {
  let k = i + 1;
  while (QUANTITY.test(units[k]?.key ?? "") || BEFORE_TIME.test(units[k]?.key ?? "")) k += 1;
  return k > i + 1 && TIME.test(units[k]?.key ?? "");
}

// Động từ thêm -ed đứng sau be: be added là “được thêm”, be interrupted là “bị ngắt”.
const HARM = /^(bỏ|cấm|chặn|dừng|đánh|ghi đè|gỡ|hỏng|huỷ|làm hỏng|làm lộ|mất|ngắt|tính phí|từ chối|xoá)/;
function passive(units, i) {
  const { key, vi, verb, derived } = units[i];
  if (!derived || !verb || !vi || !key.endsWith("ed")) return null;
  const before = units[ADVERB.test(units[i - 1]?.key) ? i - 2 : i - 1]?.key ?? "";
  return /(^| )(is|are|was|were|be|been|being)( not)?$/.test(before) ? `${HARM.test(vi) ? "bị" : "được"} ${vi}` : null;
}

// Mấy chữ nhỏ đổi nghĩa theo chữ đứng cạnh.
// starts: chữ này mở đầu câu. comma: ngay trước chữ này là dấu phẩy. ends: ngay sau là dấu câu hoặc hết câu.
function inContext(units, i, { starts, comma, ends }) {
  const { key } = units[i], prev = units[i - 1]?.key ?? "", next = units[i + 1];
  if (key === "where") return i ? "nơi" : "ở đâu";
  if (/^(which|who)$/.test(key) && comma) return "mà";
  if (/^results?$/.test(key) && next?.key === "in" && /^(it|that|this|which|to|can|could|may|might|will|would)$/.test(prev)) return "dẫn tới";
  if (key === "first" && ends) return "trước";
  if (key === "too" && ends) return "nữa";
  if (key === "once" && starts) return "khi đã";
  if (key === "take" && (ends || next?.key === "to") && units.slice(0, i).some((u) => /\b(should|must)$/.test(u.key))) return "làm";
  if (!next) return passive(units, i);
  if (key === "as" && ["as", "as possible"].includes(units[i + 2]?.key)) return "";
  if (key === "as" && units[i - 2]?.key === "as") return "như";
  if (key === "to" && (next.verb || ADVERB.test(next.key) && units[i + 2]?.verb)) return VERB_BEFORE_TO.test(prev) ? "" : "để";
  if (key === "for" && forSomeTime(units, i)) return "trong";
  if (key === "by" && /[a-z]{2}ing$/.test(next.key)) return "bằng cách";
  if (key === "at" && /^\d/.test(next.key)) return next.key.endsWith("%") || units[i + 2]?.key === "usd" ? "ở mức" : "lúc";
  if (key === "of" && (/^\d/.test(next.key) || next.key === "about" || MEASURE.test(prev))) return "";
  if (key === "last" && NUMBER.test(next.key)) return "vừa qua";
  if (key === "more" && next.key !== "than" && (NUMBER.test(prev) || /^(one|several|a few)$/.test(prev))) return "nữa";
  if (key === "before" && /^\d/.test(next.key)) return "trước";
  if (key === "about") return QUANTITY.test(next.key) && next.key !== "the" || /^(once|twice|half)/.test(next.key) ? "khoảng" : "về";
  if (key === "as" && units.slice(Math.max(0, i - 3), i).some((u) => /\bsame$/.test(u.key))) return "với";
  if (/^starts?$/.test(key) && !ends && THING_NEXT.has(next.key)) return "bật";
  if (BE.has(key) && NOUN_NEXT.has(next.key)) return prev === "where" ? "" : "là";
  return passive(units, i);
}

// Cùng một chữ mà viết hoa hay viết thường thì khác nghĩa. Từ điển ghi nghĩa của it và US.
const CASED = { IT: "công nghệ thông tin", us: "chúng tôi" };

const BLANK = { vi: "", note: "", verb: false, name: false, forms: [], titles: [] };

// Không có đúng chữ đó thì thử chữ gốc (derived). Vẫn không có thì là chữ lạ (unknown), trừ số, chữ cái rời
// và mã lệnh.
export function lookUp(key) {
  const exact = DICT.get(key);
  if (exact) return exact;
  const root = DICT.get(roots(key).find((k) => k.length > 2 && DICT.has(k)));
  if (root) return { ...root, derived: true, vi: root.vi && !root.name && key.endsWith("'s") ? `của ${root.vi}` : root.vi };
  return { ...BLANK, unknown: /^[\p{L}'/-]{2,}$/u.test(key) };
}

// Chữ ghép lạ thì tách ra, mỗi phần một nghĩa: high-cost là cao, chi phí. Từ điển có sẵn vài phần chỉ dùng
// trong chữ ghép, như multi- và -based.
const pieces = (u) => [...u.key.matchAll(/[^/-]+/g)].map(({ index, 0: key }) => {
  const part = { at: u.at + index, end: u.at + index + key.length, key };
  return { ...part, ...(DICT.get(index ? `-${key}` : `${key}-`) ?? lookUp(key)) };
});

// cuts: những chỗ không được ghép cụm vắt qua, như hai đầu của chữ được tô.
// Trả về [{ at, end, key, vi, note, verb, name }], at và end là vị trí trong câu.
export function unitsOf(text, cuts = []) {
  const words = [...text.matchAll(TOKEN)].map((m) => ({
    at: m.index, end: m.index + m[0].length, low: m[0].toLowerCase().replaceAll("’", "'"),
  }));
  const joined = (i, n) => {
    const end = words[i + n - 1].end;
    if (cuts.some((c) => c > words[i].at && c < end)) return false;
    return words.slice(i, i + n - 1).every((w, k) => text.slice(w.end, words[i + k + 1].at) === " ");
  };
  const units = [];
  for (let i = 0; i < words.length;) {
    let n = Math.min(longest, words.length - i);
    while (n > 1 && !(DICT.has(words.slice(i, i + n).map((w) => w.low).join(" ")) && joined(i, n))) n -= 1;
    const key = words.slice(i, i + n).map((w) => w.low).join(" ");
    const unit = { at: words[i].at, end: words[i + n - 1].end, key, ...lookUp(key) };
    units.push(...(unit.unknown ? pieces(unit) : [unit]));
    i += n;
  }
  units.forEach((u, i) => {
    const before = text.slice(0, u.at), form = text.slice(u.at, u.end), after = text.slice(u.end);
    // Chữ A viết hoa có khi không phải “một”: tên gọi ở giữa câu (server A), hoặc chữ cái của đáp án (A. Use …).
    const letter = form === "A"
      && (/[^.?!:"“\s]\s$/.test(before) || /^[.):]/.test(after) || units[i + 1]?.verb && /^\s+\p{Lu}/u.test(after));
    u.vi = letter ? "" : CASED[form] ?? inContext(units, i, {
      starts: /^$|[.?!:]\s+$/.test(before), comma: /,\s+$/.test(before), ends: /^\S?\s*$|^[.,;:?!)]/.test(after),
    }) ?? u.vi;
  });
  return units;
}
