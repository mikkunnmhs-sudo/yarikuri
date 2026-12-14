async function ykPreview(payload){
  try{
    const cache=await caches.open('yk-preview-v1');
    if(await cache.match('./show-details'))return self.ykNotice(payload);
  }catch{}
  return ['共有やりくり',{body:'家計簿に新しいお知らせがあります。',icon:'./icon.png'}];
}
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.openWindow(self.registration.scope));
});
importScripts('https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js',
              'https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js');
importScripts('./push-init.js');
firebase.initializeApp(self.ykPushConfig.firebase);
firebase.messaging().onBackgroundMessage(async payload=>self.registration.showNotification(...await ykPreview(payload)));

self.addEventListener('message',e=>{if(e.data==='activate-preview')e.waitUntil(self.skipWaiting())});
