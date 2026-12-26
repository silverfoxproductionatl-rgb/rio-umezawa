# RIO UMEZAWA | リニューアル提案サンプル

画家・ラジオDJ RIO UMEZAWA(梅澤リオ)公式サイト https://art-rio.net のリニューアル提案用サンプルです。
公式サイトではありません(noindex)。制作: Silver Fox Production ATL, Inc.

- 公開URL: https://silverfoxproductionatl-rgb.github.io/rio-umezawa/ (日本語) / https://silverfoxproductionatl-rgb.github.io/rio-umezawa/en/ (English)
- デザインコード: D04 Minimal / B04 Premium / S03 · C06 Frosted Glass · K04 Raised · G03 Compact / H02 Video Background · L02 Asymmetrical · P01 Full Bleed · M03 Translucent / BG1 White · CP1 Monochrome · T01 Modern Sans · A03 Lively

## 技術構成
静的サイト(HTML / CSS / JavaScript、ライブラリなし)。GitHub Pages(main ブランチのルート)で公開。

- `index.html` 日本語、`en/index.html` 英語
- `assets/style.css` デザイン、`assets/app.js` 共通カード操作(タップ拡大、左右スワイプ、マウスドラッグ、矢印、左右キー、下スワイプ・外側クリック・Esc で閉じる)
- `assets/img` 写真(WebP)とロゴ(PNG、原本のまま)、`assets/video/hero.mp4` トップ動画
- `_source/` ページを生成するスクリプト(`data.py` が文章、`build.py` がテンプレート)

## 更新方法
1. 文章は `_source/data.py`、構成は `_source/build.py`、見た目は `assets/style.css` を編集。
2. `_source/build.py` の `ROOT` をこのリポジトリの場所に合わせて `python3 _source/build.py` を実行(`index.html` と `en/index.html` を再生成。CSS と JS の `?v=` が内容のハッシュで自動更新され、古いキャッシュを参照しません)。
3. main に push すると GitHub Pages に自動で反映されます。

カードは `data-card` と `data-group` を付けるだけで同じ操作になります。

## 正式公開するとき
`noindex` の解除、canonical・OGP・hreflang を正式ドメインに変更、sitemap.xml の追加、お問い合わせフォームの接続、robots.txt の変更。

素材と文章の権利は Rio Umezawa 氏にあります。© 2021 Rio Umezawa
