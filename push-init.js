// Firebase のウェブアプリ設定と公開鍵だけを指定する
self.ykPushConfig=null;
self.ykNotice=function(payload){
  const data=payload.data||{};
  return [data.title||'共有やりくり',{body:data.body||'家計簿を確認してください。',icon:'./icon.png'}];
};
