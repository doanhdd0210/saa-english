// Mất mạng vẫn mở được: có mạng thì lấy bản mới, mạng chậm hoặc mất thì dùng bản đã lưu.
const CACHE = "saa-english-6";
const WAIT = 3000;
const FILES = [
  "./", "style.css", "manifest.webmanifest",
  "js/ai.js", "js/app.js", "js/bank.js", "js/data.js", "js/english.js", "js/games.js", "js/gemini.js", "js/gloss.js", "js/plan.js", "js/practice.js", "js/question.js", "js/quiz.js",
  "js/search.js", "js/services.js", "js/speak.js", "js/store.js", "js/ui.js", "js/words.js",
  "data/nghia.js", "data/chang-nen.js", "data/chang-1.js", "data/chang-2.js", "data/chang-3.js", "data/chang-4.js", "data/chang-5.js", "data/chang-6.js",
  "data/doc-de.js", "data/lo-trinh.js", "data/dich-vu.js", "data/so-sanh.js",
  "data/luyen-1.js", "data/luyen-2.js", "data/luyen-3.js", "data/luyen-4.js", "data/de-thu-1a.js", "data/de-thu-1b.js",
  "data/de-thu-2a.js", "data/de-thu-2b.js", "data/de-thu-3a.js", "data/de-thu-3b.js",
  "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

// GitHub Pages cho trình duyệt giữ file 10 phút. Luôn hỏi lại máy chủ, để không lẫn file của hai bản.
const newest = (url) => new Request(url, { cache: "no-cache" });

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map(newest))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // Tên miền github.io dùng chung với các trang khác, nên chỉ dọn cache của trang này.
  const old = (names) => names.filter((n) => n.startsWith("saa-english-") && n !== CACHE);
  e.waitUntil(caches.keys().then((names) => Promise.all(old(names).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});

async function networkFirst(e, key) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(key);
  const fresh = fetch(newest(key)).then(async (res) => {
    if (res.ok) await cache.put(key, res.clone());
    return res;
  });
  if (!saved) return fresh;
  const usable = fresh.then((res) => (res.ok ? res : null), () => null);
  e.waitUntil(usable);
  const slow = new Promise((resolve) => setTimeout(resolve, WAIT, null));
  return (await Promise.race([usable, slow])) ?? saved;
}

async function cacheFirst(e) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(e.request);
  if (saved) return saved;
  const res = await fetch(e.request);
  if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
  return res;
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const { origin, hostname, pathname } = new URL(e.request.url);
  if (origin === location.origin) e.respondWith(networkFirst(e, origin + pathname)); // bỏ phần sau dấu ?
  else if (hostname === "fonts.googleapis.com" || hostname === "fonts.gstatic.com") e.respondWith(cacheFirst(e));
});
