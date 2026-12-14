# 共有やりくりの通知設定

1. Firebase のウェブアプリと Cloud Messaging API（HTTP v1）、ウェブプッシュ公開鍵を用意。push-init.js の null を {firebase: ウェブアプリの設定オブジェクト, vapidKey: '公開鍵'} に置換。秘密鍵、端末トークン、家計簿の合言葉は公開しない。
2. Apps Script に Push.gs を追加。既存の合言葉検証に成功した場合だけ apiPushDevice を受け付け、pushDevice_(args[1], args[2]) の結果を通常の成功応答に入れる。やりくり支出を新規確定した時だけ、再集計後に pushHousehold_(店名, 今回の利用額, 今月のやりくり予算 - 今月のやりくり使用額) を一度呼ぶ。金額は整数の円。編集、入金、振替、再取り込み、定期メールは対象外。
3. スクリプトプロパティ YK_FIREBASE_PROJECT にプロジェクト ID を指定。従来の認可範囲を維持し https://www.googleapis.com/auth/firebase.messaging と https://www.googleapis.com/auth/script.external_request を追加。実行者に通知送信権限が必要。再認可後、既存デプロイを更新する。
4. iPhone のホーム画面から起動し、通知を登録。テスト送信で前面・背面・タップ・停止を確認。メールは維持する。端末移行時は旧端末で停止して新端末で登録する。
