(async function(){
  const info=document.getElementById('pushInfo'), btn=document.getElementById('pushToggle');
  const say=s=>info.textContent=s;
  if(!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone)
    return say('iPhoneではSafariの共有メニューから「ホーム画面に追加」し、追加したアイコンから開いてください。');
  if(!('Notification' in window)||!navigator.serviceWorker||!window.PushManager)
    return say('この環境では通知を利用できません。');
  try{await import('./push-init.js?v=2');}catch{return say('通知設定を読み込めません。通信を確認してください。');}
  const config=self.ykPushConfig;
  if(!config?.firebase?.appId||!config.vapidKey)return say('通知設定を読み込めません。アプリを開き直してください。');
  const sdk='https://www.gstatic.com/firebasejs/10.13.2/firebase-';
  async function register(token,active){
    const r=await fetch('https://script.google.com/macros/s/AKfycbw8vrjl742Xa1QXFhiq0zAmryMlKTjQnwUtg60a7iNqfRGhAYojkHYLuWwyYepT70Gi/exec',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({fn:'apiPushDevice',args:[K,token,active]})});
    const j=await r.json();
    if(!j.ok)throw Error();
  }
  try{
    const {initializeApp}=await import(sdk+'app.js');
    const {getMessaging,getToken,deleteToken,onMessage}=await import(sdk+'messaging.js');
    const messaging=getMessaging(initializeApp(config.firebase));
    await navigator.serviceWorker.register('./notify-worker.js',{updateViaCache:'none'});
    const sw=await navigator.serviceWorker.ready;
    const key='ykPush';
    const label=()=>{
      btn.hidden=false;
      btn.textContent=localStorage.getItem(key)?'通知を停止する':'通知を受け取る';
      say(Notification.permission==='denied'?'端末の設定で通知を許可してください。':
        localStorage.getItem(key)?'通知を登録済みです。':'通知に店名・利用額・やりくり残額が表示されます。ロック画面のプレビュー設定をご確認ください。');
    };
    onMessage(messaging,payload=>sw.showNotification(...self.ykNotice(payload)));
    label();
    btn.onclick=async()=>{
      btn.disabled=true;
      try{
        const old=localStorage.getItem(key);
        if(old){
          await register(old,false);
          localStorage.removeItem(key);
          await deleteToken(messaging);
        }else{
          if(await Notification.requestPermission()!=='granted')return say('通知が許可されていません。');
          const token=await getToken(messaging,{vapidKey:config.vapidKey,serviceWorkerRegistration:sw});
          if(!token)throw Error();
          await register(token,true);
          localStorage.setItem(key,token);
        }
        label();
      }catch{say('通知設定を確認できません。通信環境を確認して再度お試しください。');}
      finally{btn.disabled=false;}
    };
  }catch{say('通知サービスに接続できません。再読み込みしてください。');}
})();