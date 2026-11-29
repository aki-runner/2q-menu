# 2Q MENU (2q.akirunner.com)

フルマラソン向けの練習メニュー作成ツール。レース日とベースの週間距離（ピーク週の距離）から、ダニエルズの2Q（ポイント練習が週2回）の考え方で、今日の練習とその週のメニューを出す。

- 元は akirunner.com の記事「フルマラソンの2Q練習メニュー作成ツール」（https://akirunner.com/2026/11/02/daniels-2q-weekly-menu/ 、aki-runner/akirunner-site の `src/content/posts/2026/11/02/daniels-2q-weekly-menu/index.md`）に入っていたツール
- ビルドなしの静的サイト（Cloudflare Pages：ビルドコマンドなし、出力ディレクトリ `/`）。main に push すると自動で公開

## ファイル

- `index.html`：ヘッダー・ツール本体の HTML・広告・フッター
- `app.js`：計算と画面の動き。**記事のツールの JS をそのまま使っている**（変えたのは保存キー `akmenu_blog_v3` → `2qmenu_v1` だけ）。最後に広告とフッターの年を足した
- `style.css`：色の値・ヘッダー・フッターは akirunner のツール共通（PACE BAND / RUNPACE / COURSE 3D と同じ）。アクセントは赤（ライト `#D93A3A`／ダーク `#FF6262`）
- `privacy.html`、`_headers`、`fonts/`（Manrope）、`assets/`（狼ロゴ・ほかのツールのアイコン）

## 計算（記事のツールと同じ。変えるときは先に相談）

- ペース：VDOT からダニエルズの換算式（E＝VDOTの74〜59%、T＝88%、M＝VDOTのフルのタイム÷42.195）
- パワー：CP に対する%（E 68〜76%、T 94〜97%、M は設定値・初期値 85%）
- 練習に使う VDOT：最初の6週は「直近のレースの VDOT」と「本番の予想 VDOT−2」の低いほう、中期6週は+1、最終期6週はさらに+1
- 上限：M は週間距離の20%、T は1回10%（設定で変えられる）、ロング走は25〜30%
- テーパー：3週前85%・2週前70%・レース週50%（設定で変えられる）
- 入力と書き換えたメニューはブラウザ（localStorage `2qmenu_v1`）に自動保存

## E・M・T の見分け

色は足さず、アクセントの赤の強さで分ける：E＝グレーの札、M＝赤の枠、T と本番＝赤の塗り、Q1/Q2＝文字色の塗り、休養＝薄い枠。

## ローカルで動かす

```
python3 -m http.server 8765   # → http://localhost:8765/?ads=demo（広告枠の位置だけ出る）
```

## 更新するとき（キャッシュ対策）

CSS/JS の読み込みに `?v=番号` を付けている。直したら index.html と privacy.html の番号をまとめて上げる（ブラウザに古い CSS/JS が残らないように）。

```
grep -rl "?v=1.0.2" index.html privacy.html | xargs sed -i "" "s/?v=1.0.2/?v=1.0.1/g"
```

## 広告・アクセス解析

- AdSense：`ca-pub-2476309358811533`。読み込みタグは index.html / privacy.html の `<head>`。広告ユニット「2Q MENU ページ下部」5731407935 を app.js の `ADSENSE.slotBottom` に設定（空なら出ない）
- GA4：プロパティ「2Q MENU」（GA アカウント akirunner.com）、測定 ID `G-DR5P3FKQ7E`。タグは index.html / privacy.html の `<head>`

## まだのこと

- アイコン（favicon・PWA 用）：今の `favicon.svg` は仮。ほかのツールと同じ形（太めの線・塗り、人は入れない）で作り直す
- 言語切り替え：ヘッダーに場所（`.lang-slot`）だけ用意。今は日本語だけ
