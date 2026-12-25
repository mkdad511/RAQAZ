// يعرض إشعارات الطلبات الجديدة ويفتح لوحة الإدارة عند الضغط عليها.
// لا يخزّن أي ملفات ولا يعترض أي طلبات شبكة.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let message = {};
  try {
    message = event.data?.json() || {};
  } catch (error) {
    console.warn('Unreadable push message:', error);
  }
  event.waitUntil((async () => {
    await self.registration.showNotification(message.title || 'RAQAZ — طلب جديد', {
      body: message.body || 'لديك طلب جديد من الموقع',
      tag: message.tag,
      lang: 'ar',
      dir: 'rtl',
      requireInteraction: true
    });
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    pages.forEach((page) => page.postMessage({ type: 'raqaz-order-pushed', orderId: message.orderId }));
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const page = pages.find((client) => client.url.includes('#admin')) || pages[0];
    if (page) {
      page.postMessage({ type: 'raqaz-open-orders' });
      await page.focus();
      return;
    }
    await self.clients.openWindow(event.notification.data?.url || './#admin');
  })());
});
