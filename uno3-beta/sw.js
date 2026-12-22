/* UNO 三人局 · 离线缓存
   改版本号 = 让所有设备下次打开时换新缓存（v5 → v6）。
   v5：只预缓存"能开局"的三件（页面/清单/脚本），图标按需缓存。
       理由：隧道或弱网下，图标下不下来不该拖住"离线可玩"。
   v6：日志不再泄露电脑"手里有没有牌"，没牌摸和主动摸对外表现一致。 */
const CACHE = 'uno3-v6';
const CORE = './index.html';
const ESSENTIAL = ['./', './index.html', './manifest.webmanifest'];

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 单个资源最多等 20 秒，超时就跳过，绝不把整包卡死 */
function timeout(ms) {
  return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));
}

async function grab(cache, asset) {
  if (await cache.match(asset, { ignoreSearch: true })) return true;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await Promise.race([fetch(asset, { cache: 'no-store' }), timeout(20000)]);
      if (res && res.ok) { await cache.put(asset, res.clone()); return true; }
    } catch (err) { await sleep(400); }
  }
  return false;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const a of ESSENTIAL) { await grab(c, a); }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;      /* 站外请求不接管（这套东西本来也没有） */

  /* 导航请求：先给缓存（离线也能开），后台顺手更新 */
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.match(CORE, { ignoreSearch: true }).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) caches.open(CACHE).then(c => c.put(CORE, res.clone()));
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  /* 其他资源（图标等）：缓存优先，未命中再取网络并补进缓存 */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(CORE)))
  );
});