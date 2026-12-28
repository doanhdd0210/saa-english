// Hỏi Gemini của Google bằng khoá của chính người học. Khoá chỉ nằm trong trình duyệt này và chỉ gửi tới Google.
// Cách gọi: https://ai.google.dev/gemini-api/docs/streaming và /api-errors, xem ngày 28/12/2026.
const SLOT = "saa-english-ai"; // để riêng, không nằm chung với tiến độ
const API = "https://generativelanguage.googleapis.com/v1beta/";
const MODEL = "gemini-helium"; // có trong gói miễn phí

const TEACHER = `Bạn là gia sư cho một người Việt mới học AWS, tiếng Anh còn yếu, đang ôn thi AWS Certified Solutions Architect Associate (SAA-C03).
Trả lời bằng tiếng Việt, câu ngắn, dễ hiểu. Chữ tiếng Anh khó thì ghi nghĩa trong ngoặc.
Dùng gạch đầu dòng và chữ đậm vừa phải, không dùng bảng.
Không bịa. Điều gì không chắc hoặc có thể đã đổi gần đây thì nói rõ, và bảo xem lại tài liệu của AWS.`;

export function getKey() {
  try {
    return localStorage.getItem(SLOT) ?? "";
  } catch {
    return "";
  }
}

// Để trống là xoá khoá.
export function setKey(key) {
  if (key) localStorage.setItem(SLOT, key);
  else localStorage.removeItem(SLOT);
}

/* ---------- Báo lỗi bằng tiếng Việt ---------- */

// Dò theo mã HTTP và mã lỗi của Google, lấy dòng khớp đầu tiên.
const PROBLEMS = [
  [/401|api_key_invalid|authentication/, "Google không nhận khoá này. Khoá mới tạo thì đợi một phút rồi thử lại, vẫn vậy thì chép khoá lại ở trang Trợ lý AI."],
  [/429|rate_limit|quota|too_many/, "Hết lượt miễn phí. Đợi một phút rồi hỏi lại, vẫn vậy thì hôm nay đã hết lượt."],
  [/403|permission/, "Google chưa cho khoá này dùng Gemini. Mở Google AI Studio xem lại khoá."],
  [/ not_found/, "Cuộc trò chuyện này đã cũ, Google không còn giữ. Bấm “Hỏi ngay ở đây” để bắt đầu lại."],
  [/404|model_not_found/, "Google đã đổi model nên trang chưa hỏi được. Tạm dùng nút ChatGPT hoặc Claude."],
  [/5\d\d|unavailable|deadline|api_error/, "Máy chủ Google đang bận. Đợi chút rồi hỏi lại."],
];

function reason(status, body) {
  const error = [body].flat()[0]?.error ?? {};
  const code = error.details?.find((d) => d.reason)?.reason ?? error.code ?? "";
  const found = PROBLEMS.find(([sign]) => sign.test(`${status} ${code}`.toLowerCase()));
  return found?.[1] ?? `Google báo lỗi: ${error.message ?? status}`;
}

const offline = () => { throw new Error("Không nối được tới Google. Xem lại mạng rồi hỏi lại."); };

async function call(path, options) {
  const res = await fetch(API + path, options).catch(offline);
  if (!res.ok) throw new Error(reason(res.status, await res.json().catch(() => null)));
  return res;
}

// Thử khoá trước khi lưu. Chỉ hỏi thông tin model nên không tốn lượt.
export const testKey = (key) => call(`models/${MODEL}`, { headers: { "x-goog-api-key": key } });

/* ---------- Hỏi ---------- */

// Google trả lời thành từng sự kiện, cách nhau bằng một dòng trống. Một sự kiện có thể bị cắt làm nhiều gói.
async function* events(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read().catch(offline);
    rest += decoder.decode(value, { stream: !done });
    const blocks = rest.split(/\r?\n\r?\n/);
    rest = done ? "" : blocks.pop();
    for (const block of blocks) {
      const data = block.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5)).join("\n").trim();
      if (data && data !== "[DONE]") yield JSON.parse(data);
    }
    if (done) return;
  }
}

// after: mã của lượt trước, để AI nhớ đang nói chuyện gì. onText: nhận cả câu trả lời tính tới lúc đó.
// Trả về mã của lượt này.
export async function ask(input, { after, signal, onText }) {
  const res = await call("interactions?alt=sse", {
    method: "POST",
    signal,
    headers: { "content-type": "application/json", "x-goog-api-key": getKey() },
    body: JSON.stringify({
      model: MODEL,
      input,
      system_instruction: TEACHER,
      generation_config: { thinking_level: "low" }, // nghĩ ít thôi cho mau có câu trả lời
      stream: true,
      ...(after && { previous_interaction_id: after }),
    }),
  });
  let id = after;
  let text = "";
  for await (const e of events(res.body)) {
    if (e.error) throw new Error(reason("", e));
    id = e.interaction?.id ?? id;
    if (e.event_type === "step.delta" && e.delta?.type === "text") {
      text += e.delta.text;
      onText(text);
    }
  }
  if (!text) throw new Error("AI không trả lời câu này. Thử hỏi cách khác.");
  return id;
}
