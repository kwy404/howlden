<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://cdn.jsdelivr.net/gh/kwy404/howlden@4dfbdbaa4ad0f17231a3b8f7fe80e2777161d428/assets/banner-dark.svg">
    <img src="https://cdn.jsdelivr.net/gh/kwy404/howlden@4dfbdbaa4ad0f17231a3b8f7fe80e2777161d428/assets/banner.svg" width="880" alt="howlden のバナー：狼の Luna がヘッドセットのマイクに向かって遠吠えしている">
  </picture>
</p>

<h1 align="center">howlden</h1>

<p align="center">ブラウザ同士で使える、最大5人の友だちのためのグループチャット、音声通話、ビデオ通話。アカウントは不要で、間に私たちのサーバーもありません。</p>

<p align="center">
  <a href="https://github.com/kwy404/howlden/actions/workflows/ci.yml"><img src="https://github.com/kwy404/howlden/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="https://github.com/kwy404/howlden/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-a33a24" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://kwy404.github.io/howlden/app/"><b>アプリを開く</b></a> &middot;
  <a href="https://kwy404.github.io/howlden/ja/">サイト</a> &middot;
  <a href="https://github.com/kwy404/howlden/blob/main/README.md">English</a> &middot;
  <a href="https://github.com/kwy404/howlden/blob/main/i18n/README.pt-BR.md">Português</a> &middot;
  <a href="https://github.com/kwy404/howlden/blob/main/i18n/README.es.md">Español</a>
</p>

howlden は、ブラウザの中だけで動く小さなグループチャットです。テキストチャンネル、音声チャンネル、ビデオ、画面共有を備えた den を作れます。名前とアバターを選び、6つの単語を友だちに伝えれば、もう会話が始まります。メッセージ、通話、ファイルは、WebRTC によってブラウザ同士で直接やり取りされ、エンドツーエンドで暗号化されます。

## クイックスタート

1. **[kwy404.github.io/howlden/app](https://kwy404.github.io/howlden/app/)** を開いて、名前とアバターを選びます。
2. den を作って**招待**を押します。6つの単語を友だちに読み上げるか、普段使っているメッセージアプリで送ります。
3. 友だちが単語を入力、貼り付け、またはスキャンすれば参加完了です。2つ目の手順はありません。

インストールは不要です。最新の Chrome、Edge、Firefox、Safari で、パソコンでもスマホでも動作し、ブラウザからアプリとしてインストールすることもできます。

## 機能

- テキストチャンネル、音声チャンネル、メンバー一覧を備えた、最大5人の **den**。
- 書式、返信、メンション、履歴付きの編集、リアクション、届くと動く Luna のスタンプに対応した**テキストチャット**。
- **スレッド、ピン留め、アンケート、音声メッセージ**に加え、フィルター付き検索、チャンネルごとのファイルギャラリー、転送、/poll や /roll などのコマンド。
- あなたのデバイスに保存される**保存メッセージとリマインダー**、既読マーカー、自動で消えるステータス。
- **どこでも同じメニュー**：メッセージ、人、チャンネル、ファイル、通話の画面を右クリック、長押し、または Shift+F10。Ctrl+K でどこへでも移動でき、Ctrl+/ で全ショートカットを表示します。
- **人ごとの音量とミュート**、切り離せる通話ウィンドウ、den ごとの通知レベル、おやすみ時間、任意の既読通知。
- 音声チャンネルでの**音声、ビデオ、画面共有**。ミュート、スピーカーオフ、ノイズ抑制つき。
- ホーム画面から**友だちに電話**：ワンタップで6つの単語が作られ、共有メニューが開きます。
- **プッシュトゥトーク**。スマホには大きな「押して話す」ボタンがあります。
- **音楽モード**：ノイズと反響のフィルターを切り、対応デバイスならステレオ、最大128 kbps。
- 通話の**ローカル録音**。保存はあなたのデバイスだけで、通話中の全員に通知と音でお知らせします。
- ブラウザからブラウザへ直接送る**ファイル**。
- **ローカルプロフィール**：名前、アバター、あなたのデバイスで作られる ID キー。PIN で守ることも、暗号化したバックアップで別のデバイスに移すこともできます。
- 6つの単語と QR コードによる**招待**。コピーするリンクも、貼り付ける技術的なものもありません。
- **追加のプライバシー**：den の任意の合言葉と、見比べられる接続フィンガープリント。
- **特別な日**：ハロウィン、クリスマス、カーニバル、夏至祭などの時期には、Luna と仲間たちが仮装し、季節のスタンプとリアクションが登場します。ボタンひとつで全部オフにできます。

## プライバシーと制限

- 私たちのサーバーが、あなたのメッセージ、音声、ビデオ、ファイルを見ることはありません。サイトとアプリは静的ファイルです。
- WebRTC はすべての接続を DTLS で、音声とビデオを SRTP で暗号化します。
- 6単語の握手は、暗号文しか見えない公開 MQTT リレーを通じて、封印されたまま届きます。単語を知っている人は、10分で無効になるまで入れるので、招待する人にだけ伝えてください。
- 友だちと den のメンバーは保存され、2人ともアプリを開けば、新しい招待なしで自動的に再接続します。
- プロフィール、設定、den、メッセージはあなたのブラウザの中にあります。バックアップがない限り、サイトのデータを消すとすべて消えます。
- プライベートは匿名ではありません。den のメンバーは直接つながるので、お互いのネットワークアドレスが見えることがあります。
- 全員が同時にオンラインである必要があります。オンラインの人が、あなたが見逃した分を共有してくれます。
- 両側が制限の厳しい NAT の内側にいる場合は、TURN リレーが必要です。howlden はやさしい言葉で知らせ、設定から追加できるようにしています。

## 自分で動かす

howlden は静的ファイルでできています。`docs/` フォルダを、HTTPS に対応した任意の静的ホスティングで公開してください (ブラウザは、安全なページでしかマイクとカメラを許可しません)。

```bash
git clone https://github.com/kwy404/howlden.git
cd howlden
npm install
npm run serve   # http://127.0.0.1:8080/
```

開発用のコマンドは[英語の README](https://github.com/kwy404/howlden/blob/main/README.md#development) にあります。

サイトは英語、ポルトガル語、スペイン語、日本語で用意されていて、[Monsoon](https://github.com/kwy404/monsoon)、[Voodoo.js](https://github.com/kwy404/Voodoo.js)、[glyphfox](https://github.com/kwy404/glyphfox) で作られています。

## 作者

**Alexandre Kohler** が作りました ([GitHub](https://github.com/kwy404)、[LinkedIn](https://www.linkedin.com/in/alexandre-silva-173687256/))。

## ライセンス

[MIT](https://github.com/kwy404/howlden/blob/main/LICENSE) 2026 Alexandre Kohler
