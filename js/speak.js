// Đọc phát âm bằng giọng có sẵn trên máy.
export const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

const GOOD = /samantha|ava|allison|zoe|evan|nathan|google us english|aria|jenny|guy|premium|enhanced|natural/i;
// macOS có nhiều giọng đùa (robot, thì thầm, hát...), không dùng để học.
const JOKE = /albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox/i;

function bestVoice() {
  const score = (v) => {
    const lang = v.lang.replace("_", "-").toLowerCase();
    if (!lang.startsWith("en")) return -1;
    return (lang === "en-us" ? 4 : 1) + (GOOD.test(v.name) ? 3 : 0) - (JOKE.test(v.name) ? 5 : 0);
  };
  const [top] = speechSynthesis.getVoices().map((v) => [score(v), v]).sort((a, b) => b[0] - a[0]);
  return top && top[0] > 0 ? top[1] : null;
}

let last = { text: "", at: 0, slow: false };

// Bấm lần đầu đọc tốc độ thường, bấm lại ngay thì đọc chậm.
export function say(text) {
  if (!canSpeak) return;
  const now = Date.now();
  const slow = last.text === text && now - last.at < 8000 && !last.slow;
  last = { text, at: now, slow };
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  const voice = bestVoice();
  if (voice) u.voice = voice;
  u.rate = slow ? 0.55 : 0.95;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export function hush() {
  if (canSpeak) speechSynthesis.cancel();
}

if (canSpeak) speechSynthesis.getVoices(); // gọi sớm để trình duyệt nạp danh sách giọng
