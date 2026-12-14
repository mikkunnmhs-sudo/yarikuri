// Firebase のウェブアプリ設定と公開鍵だけを指定する
const ykDeliveryEnabled=false;
self.ykPushConfig=ykDeliveryEnabled ? {
  firebase:{
    apiKey:'AIzaSyChl6ffhwGJpsuiB60pNwHkjKCvdG4ts9o',
    projectId:'yarikuri-notify',
    messagingSenderId:'398654188974',
    appId:'1:398654188974:web:590930ed1c94292cc8ac3f'
  },
  vapidKey:'BGCm6GOWaXHoALoo7qJKjUJGswEwJlRPA3Ivm2upAwcx6LFmGJeUsZm_q4u-dzwKUjkmgpdkuDgXRew2tlF5HdA'
}:null;
self.ykNotice=function(payload){
  const data=payload.data||{};
  return [data.title||'共有やりくり',{body:data.body||'家計簿を確認してください。',icon:'./icon.png'}];
};
