// 認証済みの呼び出しからのみ登録する
function pushDevice_(token, active) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_:-]{40,512}$/.test(token) || typeof active !== 'boolean')
    throw new Error('通知の登録情報が不正です');
  const p = PropertiesService.getScriptProperties();
  const id = 'ykDevice_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  if (active) p.setProperty(id, token);
  else p.deleteProperty(id);
  return JSON.stringify({active});
}

// やりくり支出の新規確定と再集計後に一度だけ呼ぶ
function pushHousehold_(shop, amount, remaining) {
  const data=householdNotice_(shop, amount, remaining);
  if (!data) return;
  const p = PropertiesService.getScriptProperties();
  const project = p.getProperty('YK_FIREBASE_PROJECT');
  if (!project || !/^[a-z][a-z0-9-]{4,29}$/.test(project)) return;
  const all = p.getProperties();
  Object.keys(all).filter(k=>k.startsWith('ykDevice_')).forEach(id=>{
    try {
      const response = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/'+project+'/messages:send',{
        method:'post', contentType:'application/json', muteHttpExceptions:true, followRedirects:false,
        headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},
        payload:JSON.stringify({message:{token:all[id], data,webpush:{headers:{TTL:'3600'}}}})
      });
      const code=response.getResponseCode();
      if (code===404 && JSON.parse(response.getContentText()).error.details.some(d=>d.errorCode==='UNREGISTERED'))
        p.deleteProperty(id);
      else if(code!==200) console.warn('通知送信エラー '+code);
    } catch(e) {console.warn('通知先に接続できません');}
  });
}

function householdNotice_(shop, amount, remaining) {
  if (!Number.isSafeInteger(amount) || amount<=0 || !Number.isSafeInteger(remaining)) return null;
  const yen=n=>Math.abs(n).toLocaleString('ja-JP')+'円';
  const name=String(shop||'').trim().slice(0,80)||'店名未登録';
  return {title:name+' で '+yen(amount)+' 利用',
    body:remaining<0?'やりくり予算を '+yen(remaining)+' 超過':'今月のやりくり残額 '+yen(remaining)};
}
