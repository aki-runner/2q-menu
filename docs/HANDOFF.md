# 2Q MENU 引き継ぎ（v2 → v3、2026-12-01 昼）

次のスレッド「2Q MENU v3」は最初にこれを読む。README.md もあわせて読む。

## いまの状態

- 公開：https://2q.akirunner.com は v2.4.0（2026-12-02 公開。練習タブのQ1・Q2に「メニューを替える」（開いて選ぶ、今の案とおすすめの印、おすすめに戻す）と今週の練習バランス（PC は左の列）。スマホの書き換え画面は下からのシートで、下にスワイプ・外側で閉じる。✕ は PC だけ）
  - 画面は 練習／全体計画／設定 の3タブ（下に固定）
  - 1日だけの書き換え画面：時間とペースで距離を出す、いつものジョグのテンプレート、区間入力（分も可）
  - 練習タブに「週間距離（予定の合計 / 目標）」
  - PC（幅1000px以上）では練習タブが2列、書き換え画面は真ん中に出る（広いと2列）
- リポジトリ：aki-runner/2q-menu（Public）
  - main に push すると Cloudflare Pages「2q-menu」が自動で公開する（1〜2分）
  - ブランチを push するとプレビューが出る：`<ブランチ名の . を - にしたもの>.2q-menu.pages.dev`
  - 公開できたかは `gh api repos/aki-runner/2q-menu/commits/<sha>/check-runs` で確認する（このサンドボックスからは本番ページを直接 curl できない）
- 元のコード：akirunner.com の記事 `src/content/posts/2026/11/02/daniels-2q-weekly-menu/index.md`（aki-runner/akirunner-site、本番ブランチ import-wordpress）の中のツール
- GA4：プロパティ「2Q MENU」、測定 ID `G-DR5P3FKQ7E`
- AdSense：`ca-pub-2476309358811533`、広告ユニット `5731407935`（ページ下部）

## 守ること（ユーザーの決まり）

- 画面・デザイン・記事を変えるときは、案（スクショや絵）を見せて OK をもらってから作る。main への push（本番公開）は「本番に」と言われてから。「ok」は中身の OK であって、本番公開の OK とは限らない
- 計算の中身（ダニエルズ準拠、VDOT→ペース、CP%→パワー、E/M/T の上限、テーパー、自動で組む流れ）は元のツールと同じ。直したくなったら先に相談
- ペースはパワー（W）とセット。あおり文句・AI っぽい飾りは入れない。明朝体は使わない
- 更新のたびに index.html / privacy.html の `?v=` を上げる
- 2Q MENU は練習計画のツール。走った記録（実績）の管理はしない（2026-12-01 決定）
- 周知（ほかのツールのフッター・akirunner.com のツール一覧・元の記事の置き換え・X・YouTube）はまだしない

## コードの中身

- `app.js` の前半（`menus`・`plan`・`buildWeek`・`parseSeg`・`Z()` など、137行目あたりまで）は元のツールの計算。触らない
- 「2.0.0 画面」から下が表示と操作だけの層（`v-` で始まるクラス）
  - `renderPractice`（練習タブ）、`renderPlanTab`（全体計画）、`renderSettings`、`render`
  - `openEdit` / `renderEdit`：今週のメニューを変える（週間距離・Q1・Q2・日ごと・目安・練習バランス）
  - `openDay` / `renderDay`：1日だけの画面（`#akm-day`）。今日のカードの「この日を変える」とポイント練習の「この練習を変える」から開く
  - `initED` / `edHTML` / `wireED` / `edSave`：日ごとの書き換え欄（2つの画面で共通）
    - 書き換えは `S.weeks[週].edits[日]` に保存する。中身は `{title, txt, km, kind, zones, eparts, memo, how, countKm}`
    - `eparts` は区間 `[[ゾーン, km], ...]`。`segsOf` と `dayZones` は、書き換えた日なら eparts を優先する
    - `how` は入れ方：`{mode:'time', sec, pace}`、`{mode:'km'}`、`{mode:'seg', src}` のどれか
  - `parseSegT`：区間の文字を読む。「E15分-T20分」のような分、x2・3セット・かっこのくり返し、休み（距離に入れない）も読み、分は各ゾーンの目安ペース（`zSec`、E は幅の真ん中）で km に直す。元の `parseSeg` は変えていない
  - テンプレート：`S.tpls = [{name, mode, sec, pace} または {name, mode:'km', km}]`、最大5つ（`tplHTML` / `wireTpl`）
  - `S.lastRun`：最後に時間で入れた値。テンプレートが無いときだけ「前回と同じ」として出す。`S.edMode`：最後に使った入れ方
- 保存キー `2qmenu_v1`（localStorage）。v1.3 の保存データもそのまま読める

## スクショ・確認のやり方

- `tools/shots/` に Playwright のスクリプトがある（`v2shot.py` の `setup()` が、初回の質問からレース名・体重まで入れる）
- 使うもの：システムの Chrome（`/usr/bin/google-chrome`）、幅 390px、DPR 2、ダーク。外へのリクエストは止める。`python3 -m http.server 8765` をリポジトリのフォルダで動かしてから実行する
- dialog のスクショは、ビューポートの高さを中身に合わせて広げて撮る。撮る前にフォーカスを外す（blur）

## 残り（次にやること）

0. **v2.2.1（ブランチ v2.2.1-pc-tabs、未公開）**：PC（幅1000px以上）では下のタブバーをやめ、ヘッダーの真ん中にタブを出す（ヘッダーは上に残る）。区間のくり返し（T2x2・3セット・(T1-休1分)x5、休みは距離に入れない）、PC で書き換え画面の外側を押すと閉じる、も入っている。「本番に」と言われたら main にマージして push する
1. **紹介記事 akirunner-site PR #25**（ブランチ 2q-menu-guide、`src/content/posts/2026/11/29/2q-menu-guide/index.md`）
   - 2026-12-01：v2.2.1 の画面で撮り直し、「1日だけ変える」「パソコンで使うとき」などを足した（commit e8b8ed1）。スクショは tools/shots/artshot2.py で撮る。プレビュー https://2q-menu-guide.akirunner-site.pages.dev/2026/11/29/2q-menu-guide/
   - v2.2.1 の内容（PC のタブ・区間のくり返し）が書いてあるので、マージは 2q-menu の v2.2.1 を本番に出してから
   - 公開日（今は 2026-11-29T20:00 の仮）はマージのときに決める。サムネを作るなら1枚サンプルから。マージはオーナーの指示があってから
2. 公開した後：X の告知（下書きで止める）、YouTube の構成と概要欄の案（「マラソンまでの練習をダニエルズの2Qで組んでみる」）、GA4 のタブのイベント
3. 周知（保留中）：ほかのツールのフッターに 2Q MENU を足す（RUNPACE・RACE READY・PACE BAND・COURSE 3D・ハキクラベ）、akirunner.com のツール一覧（`src/site.config.ts` の tools）を 2q.akirunner.com に向ける、元の記事のツール部分をリンクカードに置き換える、アイコンの画像生成プロンプト（今の favicon.svg は仮）
4. ユーザーに頼むこと：実機の iPhone Safari と、本番の広告の見え方の確認
5. 気になっていること（ユーザーに相談してから）
   - Q1 の名前「Eのロング（水だけ）」が、実際は日曜にあるのに「水だけ」と出る（元のツールの名前）
   - 「Eのロング」の週は、日ごとの一覧の Q1 の行に「/km」だけが出る（元のツールからの表示）
