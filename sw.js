const CACHE_NAME = 'jeanic-gate-pwa-v6.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).then(() =>
      // Thư viện đọc QR: thiếu file cũng không làm hỏng việc cài app
      Promise.all(['./zxing-reader.js', './zxing_reader.wasm'].map((f) => cache.add(f).catch(() => {})))
    ))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = event.request.url;
  if (url.includes('script.google.com') || url.includes('googleusercontent.com') || url.includes('gstatic.com') || url.includes('googleapis.com')) {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// ---------------------------------------------------------------------------
// NHẬN THÔNG BÁO ĐẨY (FCM gửi dạng "data", tự hiển thị ở đây)
// Không cần thư viện Firebase trong service worker.
// ---------------------------------------------------------------------------
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    try { payload = { data: { title: 'Cổng Jeanic', body: event.data.text() } }; } catch (e2) {}
  }
  // FCM bọc dữ liệu trong payload.data; chấp nhận cả dạng phẳng / dạng notification
  const d = (payload && payload.data && typeof payload.data === 'object') ? payload.data : (payload || {});
  const n = (payload && payload.notification) || {};
  const title = d.title || n.title || 'Cổng Jeanic';
  const options = {
    body: d.body || n.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    requireInteraction: d.role === 'giamdoc',
    vibrate: [200, 100, 200],
    data: d
  };
  if (d.approveUrl && d.rejectUrl) {
    // Nút trên thông báo (Android). iPhone bỏ qua phần này và dùng link khi chạm vào thông báo.
    options.actions = [
      { action: 'approve', title: '✅ Duyệt' },
      { action: 'reject', title: '❌ Từ chối' }
    ];
  }
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const d = event.notification.data || {};
  let target = d.link || './index.html#dash';
  if (event.action === 'approve' && d.approveUrl) target = d.approveUrl;
  if (event.action === 'reject' && d.rejectUrl) target = d.rejectUrl;
  const abs = new URL(target, self.registration.scope).href;
  event.waitUntil(clients.openWindow(abs));
});
