// Trợ lý AI: soạn sẵn câu hỏi theo đúng chỗ đang học, rồi mở Claude hay ChatGPT với câu hỏi đó,
// hoặc trả lời ngay trong trang nếu người học đã cài khoá của Google.
import { WEEKS, WORDS, SERVICES, wordById, serviceById, lessonByN } from "./data.js";
import { DOMAINS, questionById } from "./bank.js";
import * as store from "./store.js";
import { shuffle } from "./quiz.js";
import { pace } from "./plan.js";
import { getKey, setKey, testKey, ask } from "./gemini.js";
import { main, LETTERS, esc, more, on, show, sure } from "./ui.js";

/* ---------- Soạn câu hỏi ----------
   Mã của một việc là tên việc, dấu gạch ngang, rồi phần riêng: tu-queue, dv-sqs, tuan-5. */

const ME = "Mình đang tự học thi AWS SAA-C03, mới học AWS và tiếng Anh còn yếu.";
const HOW = "Trả lời bằng tiếng Việt, câu ngắn, dễ hiểu. Chữ tiếng Anh nào khó thì ghi nghĩa trong ngoặc. Chỗ nào không chắc thì nói rõ là không chắc.";
const lines = (...parts) => parts.flat().join("\n");
const names = (list) => list.map((x) => x.name).join(", ");

// Mười chữ nên nhắc lại: hay quên trước, rồi tới chữ chưa nhớ chắc. Chưa học gì thì lấy buổi sắp tới.
function tenWords() {
  const known = shuffle(WORDS.filter((w) => store.knows(w.id)));
  const soon = lessonByN.get(store.nextLesson())?.words ?? [];
  const list = [...known.filter((w) => store.oftenMissed(w.id)), ...known.filter((w) => !store.knowsWell(w.id)), ...known, ...soon];
  return [...new Set(list)].slice(0, 10).map((w) => w.en).join(", ");
}

const domainsOf = (w) => (w.review ?? [1, 2, 3, 4]).map((d) => DOMAINS[d]).join(", ");
const questionOf = (id) => questionById.get(id) ?? lessonByN.get(Number(id.slice(1)))?.q;

const TASKS = {
  // Câu vừa làm: mã câu, thứ tự đáp án trên màn hình, các đáp án đã chọn (số là chỗ trong dữ liệu).
  cau(arg) {
    const [id, order, picks] = arg.split("-");
    const q = questionOf(id);
    const all = [...q.right, ...q.wrong].map(([text]) => text);
    const letters = (ats) => [...ats].map((at) => LETTERS[order.indexOf(at)]).sort().join(", ");
    const right = letters(q.right.keys());
    const mine = letters(picks);
    let result = `Mình chọn ${mine}.`;
    if (!mine) result = "Mình bỏ trống câu này.";
    else if (mine === right) result = "Mình chọn đúng, nhưng muốn hiểu kỹ hơn.";
    return lines(
      `${ME} Giải thích giúp mình câu trắc nghiệm này.`, "",
      q.lines.map(([text]) => text), q.ask[0],
      [...order].map((at, i) => `${LETTERS[i]}. ${all[at]}`), "",
      `Đáp án đúng là ${right}. ${result}`, "",
      "1. Dịch đề cho sát.",
      "2. Chỉ ra những chữ trong đề quyết định đáp án.",
      "3. Nói vì sao đáp án đúng là đúng, và vì sao từng đáp án còn lại sai.",
      "4. Cho một mẹo để lần sau gặp câu tương tự thì nhận ra.", "",
      HOW,
    );
  },

  // Đoạn lấy ở chỗ khác, dán vào trang Tra từ.
  dan: (text) => lines(
    `${ME} Mình gặp đoạn này:`, "", text, "",
    "Dịch sát từng câu. Nếu là câu trắc nghiệm thì chỉ ra những chữ quyết định đáp án, chọn đáp án, và nói vì sao các đáp án kia sai.", HOW,
  ),

  tu(id) {
    const w = wordById.get(id);
    const near = w.near.map((x) => wordById.get(x).en);
    return lines(
      `${ME} Giảng giúp mình từ tiếng Anh “${w.en}” (${w.vi}), theo cách nó hay xuất hiện trong đề SAA.`, "",
      "1. Nghĩa và cách dùng, nói thật đơn giản.",
      "2. Ba câu ví dụ ngắn về AWS, mỗi câu kèm bản dịch.",
      `3. Những chữ dễ nhầm với nó${near.length ? `, như ${near.join(", ")}` : ""}, và cách phân biệt.`,
      "4. Một câu đố nhỏ để mình tự kiểm tra. Đợi mình trả lời rồi mới chữa.", "",
      HOW,
    );
  },

  dv(id) {
    const s = serviceById.get(id);
    const near = s.near.map((x) => serviceById.get(x)).filter(Boolean);
    return lines(
      `${ME} Giảng giúp mình dịch vụ ${s.name}.`, "",
      "1. Nó làm việc gì, ví với một thứ ngoài đời cho dễ hình dung.",
      "2. Khi nào thì đề SAA chọn nó, khi nào thì không.",
      `3. Khác gì ${near.length ? names(near) : "những dịch vụ hay bị nhầm với nó"}.`,
      "4. Một câu trắc nghiệm ngắn kiểu SAA. Đợi mình trả lời rồi mới chữa.", "",
      HOW,
    );
  },

  tuan(n) {
    const w = WEEKS[n - 1];
    return lines(
      w.learn
        ? [`${ME} Tuần này mình học phần “${w.title}”. Giảng lại cho mình những ý sau, như cho người chưa biết gì:`, ...w.learn.map((t) => `- ${t}`)]
        : [`${ME} Mình đang ôn lại trước khi thi. Nhắc lại cho mình những điểm hay ra nhất của mảng ${domainsOf(w)}.`], "",
      "Mỗi ý vài câu, có ví dụ thực tế. Xong thì hỏi lại mình 3 câu để kiểm tra, mỗi lần một câu.", "",
      HOW,
    );
  },

  them(n) {
    const w = WEEKS[n - 1];
    const cards = SERVICES.filter((s) => s.w === Number(n));
    return lines(
      `${ME} Ra cho mình 5 câu trắc nghiệm kiểu đề SAA-C03 về ${w.learn ? `phần “${w.title}”` : `mảng ${domainsOf(w)}`}.${cards.length ? ` Các dịch vụ trong phần này: ${names(cards)}.` : ""}`, "",
      "Đề bằng tiếng Anh đơn giản, bốn đáp án. Mỗi lần hỏi một câu, đợi mình trả lời rồi mới chữa: dịch đề, chỉ ra từ khoá, giải thích từng đáp án.",
      "Chỉ hỏi những điều còn đúng với AWS hiện nay.", "",
      HOW,
    );
  },

  do: () => lines(
    `${ME} Đố mình 10 chữ tiếng Anh này: ${tenWords()}.`, "",
    "Mỗi lần hỏi một chữ, đặt trong một câu ngắn về AWS, để mình đoán nghĩa. Đợi mình trả lời rồi mới chữa và sang chữ sau. Cuối cùng liệt kê những chữ mình sai.", "",
    HOW,
  ),

  chuyen: () => lines(
    `${ME} Viết cho mình một câu chuyện tiếng Anh thật ngắn, khoảng 120 chữ, câu đơn giản, dùng hết các chữ này: ${tenWords()}.`, "",
    "In đậm các chữ đó. Dưới mỗi đoạn có bản dịch tiếng Việt. Cuối cùng hỏi mình 3 câu để xem mình có hiểu chuyện không.", "",
    HOW,
  ),

  loi(n, typed) {
    const { lab } = WEEKS[n - 1];
    return lines(
      `${ME} Mình đang tự làm trên AWS thì bị lỗi.`, "",
      typed, "",
      lab ? ["Bài thực hành của tuần này:", ...lab.steps.map((t) => `- ${t}`), ""] : [],
      "Nói giúp mình nguyên nhân hay gặp nhất, cách kiểm tra từng bước, và cách sửa.", HOW,
    );
  },

  hoi: (arg, typed) => lines(`${ME} ${HOW}`, "", `Câu hỏi của mình: ${typed}`),
};

// Hai việc này người học phải tự gõ, nên ô chữ chỉ có phần cần gõ. Lời dẫn được ghép vào lúc gửi.
const BLANKS = { hoi: "", loi: lines("Đang làm: ", "Lệnh đã chạy hoặc chỗ đã bấm: ", "Thông báo lỗi: ") };

const kindOf = (task) => task.split("-", 1)[0];
export const compose = (task, typed) => TASKS[kindOf(task)](task.slice(kindOf(task).length + 1), typed);

/* ---------- Ô hỏi AI ---------- */

const SITES = [["ChatGPT", "https://chatgpt.com/?q="], ["Claude", "https://claude.ai/new?q="]];
const LONGEST = 3400; // đã thử tới cỡ này thì ChatGPT vẫn nhận đủ. Dài hơn thì chỉ mở trang ra để tự dán
const linkTo = (url, text) => {
  const q = encodeURIComponent(text);
  return !q || q.length > LONGEST ? url.split("?")[0] : url + q;
};

function boxHtml(task) {
  const here = getKey();
  const kind = kindOf(task);
  const blank = BLANKS[kind];
  const prompt = blank === undefined ? compose(task) : "";
  return `
    <div class="ai" ${blank === undefined ? "" : `data-task="${esc(task)}"`}>
      ${kind === "loi" ? '<p class="note">Điền tiếp vào ba dòng dưới đây. Nhớ xoá access key, mật khẩu và số tài khoản trước khi gửi.</p>' : ""}
      <textarea rows="${blank === undefined ? 6 : 4}" aria-label="Câu hỏi gửi cho AI" placeholder="Ví dụ: NAT gateway khác internet gateway chỗ nào?" spellcheck="false">${esc(blank ?? prompt)}</textarea>
      <div class="btns">
        ${here ? '<button type="button" class="btn" data-ai="here">Hỏi ngay ở đây</button>' : ""}
        ${SITES.map(([name, url], i) => `<a class="btn ${here || i ? "quiet" : ""}" data-ai="out" data-url="${url}" href="${esc(linkTo(url, prompt))}" target="_blank" rel="noopener noreferrer">Hỏi ${name}</a>`).join("")}
        <button type="button" class="btn quiet" data-ai="copy">Chép</button>
      </div>
      <p class="note" role="status">${blank === undefined ? "Câu hỏi soạn sẵn, sửa tuỳ ý rồi gửi." : "Gõ tiếng Việt là được."} AI cũng có lúc nói sai, chỗ nào quan trọng thì xem lại tài liệu của AWS.</p>
      <div class="talk" aria-live="polite"></div>
    </div>`;
}
more.ai = ({ id }) => boxHtml(id);

// Câu hỏi đầy đủ để gửi đi. Chưa gõ gì thì trả về chuỗi rỗng.
function textOf(box) {
  const text = box.querySelector("textarea").value.trim();
  const { task } = box.dataset;
  if (!task) return text;
  return text === BLANKS[kindOf(task)].trim() ? "" : compose(task, text);
}

function copy(box, done) {
  const status = box.querySelector("[role=status]");
  const failed = () => {
    status.textContent = "Trình duyệt không cho chép tự động. Chọn hết chữ trong ô rồi chép tay.";
    box.querySelector("textarea").select();
  };
  if (!navigator.clipboard) return failed();
  navigator.clipboard.writeText(textOf(box)).then(() => { status.textContent = done; }, failed);
}

/* ---------- Trả lời ngay trong trang ---------- */

// Đổi các dấu AI hay dùng (**, -, 1., #, `) sang HTML. Mọi thứ khác giữ nguyên là chữ, không chạy được gì.
const inline = (text) => esc(text)
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/(^|[\s(“])\*([^\s*][^*]*)\*(?=[\s.,;:!?)”]|$)/g, "$1<i>$2</i>");

export function rich(text) {
  let html = "";
  let list = ""; // đang mở danh sách nào
  let code = null; // đang ở trong khối mã
  const to = (tag) => {
    if (list === tag) return;
    html += (list && `</${list}>`) + (tag && `<${tag}>`);
    list = tag;
  };
  for (const line of text.split("\n")) {
    if (/^\s*```/.test(line)) {
      to("");
      if (code) html += `<pre>${esc(code.join("\n"))}</pre>`;
      code = code ? null : [];
      continue;
    }
    if (code) { code.push(line); continue; }
    const item = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/);
    const head = line.match(/^#{1,6}\s+(.*)/);
    if (item) {
      to(item[1] ? "ol" : "ul");
      html += `<li${item[1] ? ` value="${item[1]}"` : ""}>${inline(item[2])}</li>`;
    } else if (line.trim() && !/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      to("");
      html += head ? `<h3>${inline(head[1])}</h3>` : `<p>${inline(line)}</p>`;
    }
  }
  to("");
  return html + (code ? `<pre>${esc(code.join("\n"))}</pre>` : "");
}

const lastTurn = new WeakMap(); // ô hỏi AI: mã lượt trước
let running = null; // mỗi lúc chỉ hỏi một câu
const stop = () => running?.abort();
window.addEventListener("hashchange", stop);

async function answer(box, text, after) {
  stop();
  const mine = new AbortController();
  running = mine;
  const talk = box.querySelector(".talk");
  talk.querySelector("form")?.remove();
  talk.insertAdjacentHTML("beforeend", `
    ${after ? `<p class="asked">${esc(text)}</p>` : ""}
    <article class="sheet reply" aria-busy="true"><p class="note">Đang nghĩ…</p></article>
    <div class="tools"><button type="button" class="chip" data-ai="stop">Dừng</button></div>`);
  const [reply, tools] = [...talk.children].slice(-2);
  reply.scrollIntoView({ block: "nearest" });
  let problem = "";
  try {
    lastTurn.set(box, await ask(text, {
      after,
      signal: mine.signal,
      onText: (soFar) => {
        if (reply.isConnected) reply.innerHTML = rich(soFar);
        else mine.abort(); // đã sang câu khác thì thôi, khỏi tốn lượt
      },
    }));
  } catch (e) {
    problem = mine.signal.aborted ? "Đã dừng." : e.message;
  }
  reply.setAttribute("aria-busy", "false");
  tools.remove();
  if (problem) {
    if (reply.querySelector(".note")) reply.remove(); // chưa kịp trả lời chữ nào
    talk.insertAdjacentHTML("beforeend", `<p class="bad" role="alert">${esc(problem)}</p>`);
  }
  if (!lastTurn.has(box)) return;
  // Hỏi tiếp mà bị lỗi thì giữ lại câu vừa gõ.
  talk.insertAdjacentHTML("beforeend", `
    <form class="follow">
      <input type="text" aria-label="Hỏi tiếp" placeholder="Hỏi tiếp, hoặc trả lời câu đố" value="${problem && after ? esc(text) : ""}" autocomplete="off" required>
      <button type="submit" class="btn">Gửi</button>
    </form>`);
}

const ACTS = {
  copy: (box) => copy(box, "Đã chép."),
  out: (box) => copy(box, "Đã chép sẵn câu hỏi. Mở ra mà ô chat còn trống thì dán vào."),
  here: (box) => {
    box.querySelector(".talk").innerHTML = "";
    lastTurn.delete(box);
    answer(box, textOf(box));
  },
  stop,
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-ai]");
  if (!el) return;
  const box = el.closest(".ai");
  if (el.dataset.ai === "stop" || textOf(box)) return ACTS[el.dataset.ai](box);
  e.preventDefault();
  box.querySelector("[role=status]").textContent = "Gõ câu hỏi vào ô trên trước đã.";
  box.querySelector("textarea").focus();
});
document.addEventListener("input", (e) => {
  if (!e.target.matches(".ai > textarea")) return;
  const box = e.target.closest(".ai");
  for (const a of box.querySelectorAll("a[data-url]")) a.href = linkTo(a.dataset.url, textOf(box));
});
document.addEventListener("submit", (e) => {
  if (!e.target.matches(".follow")) return;
  e.preventDefault();
  const box = e.target.closest(".ai");
  answer(box, e.target.querySelector("input").value.trim(), lastTurn.get(box));
});

/* ---------- Trang Trợ lý AI ---------- */

const keyBlock = () => {
  const key = getKey();
  if (key) return `
    <section class="block">
      <h2>Trả lời ngay trong trang này</h2>
      <p>Đang dùng khoá Google có đuôi <b>${esc(key.slice(-4))}</b>, lưu trong trình duyệt này.</p>
      <div class="btns"><button type="button" class="btn quiet" data-act="drop-key">Xoá khoá</button></div>
    </section>`;
  return `
    <section class="block">
      <h2>Muốn AI trả lời ngay trong trang này?</h2>
      <p class="try">Không bắt buộc. Cần một khoá miễn phí của Google, lấy một lần là xong.</p>
      <ol class="lab">
        <li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>, đăng nhập tài khoản Google.</li>
        <li>Chép khoá có sẵn. Chưa có khoá nào thì bấm “Create API key”.</li>
        <li>Dán khoá vào ô dưới đây rồi bấm Lưu.</li>
      </ol>
      <form class="line-form" data-form="key">
        <label for="key">Khoá của Google</label>
        <input type="password" id="key" autocomplete="off" spellcheck="false" required>
        <button type="submit" class="btn">Lưu</button>
      </form>
      <p class="try" id="key-note" role="status"></p>
      <ul class="facts">
        <li>Khoá chỉ nằm trong trình duyệt này và chỉ gửi tới Google. Mã chép tiến độ không có khoá.</li>
        <li>Đừng bật thanh toán cho khoá này thì không mất tiền. Hết lượt miễn phí, nó chỉ ngừng trả lời.</li>
        <li>Ở gói miễn phí, Google được dùng nội dung gửi lên và có thể cho người đọc. Đừng gửi khoá AWS, mật khẩu hay thông tin riêng.</li>
      </ul>
    </section>`;
};

export function aiPage(task) {
  const week = pace().now || WEEKS.length;
  const menu = [
    ["hoi", "Hỏi tự do"], [`tuan-${week}`, `Giảng lại tuần ${week}`], [`loi-${week}`, "Lỗi thực hành"],
    ["do", "Đố 10 chữ"], [`them-${week}`, "Ra thêm 5 câu"], ["chuyen", "Kể chuyện"],
  ];
  const [at] = menu.find(([id]) => id === task) ?? menu[0];
  show(`
    <a class="back" href="#/">Hôm nay</a>
    <h1>Trợ lý AI</h1>
    <p class="lead">Gõ câu hỏi, hoặc chọn một việc để trang soạn sẵn theo đúng chỗ đang học.</p>
    <nav class="tools" aria-label="Việc nhờ AI">${menu.map(([id, name]) => `<a class="chip" href="#/ai/${id}" ${id === at ? 'aria-current="true"' : ""}>${name}</a>`).join("")}</nav>
    ${boxHtml(at)}
    ${keyBlock()}`, { title: "Trợ lý AI", tab: "home" });

  main.querySelector('[data-form="key"]')?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const key = main.querySelector("#key").value.trim();
    const note = main.querySelector("#key-note");
    note.className = "try";
    note.textContent = "Đang thử khoá…";
    try {
      await testKey(key);
      setKey(key);
      aiPage(at);
    } catch (error) {
      note.className = "try bad";
      note.textContent = error.message;
    }
  });
  on.acts = { "drop-key": (el) => { if (sure(el, "Bấm lần nữa để xoá")) { setKey(""); aiPage(at); } } };
}
