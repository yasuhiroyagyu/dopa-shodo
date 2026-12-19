# CLAUDE.md

ドパ書道の開発メモです。Claude Code でこのリポジトリを触るときに読んでください。

## 概要

- スマホ縦画面向けのウェブ書道ゲームです。ビルドはなく、外部依存は Google Fonts だけです。
- 構成:`index.html`(骨組み)/ `src/style.css`(見た目)/ `src/main.js`(全ロジック)
- 確認方法:`python3 -m http.server 8000` で配信し、スマホ幅(390×844)で見ます。

## main.js の地図

| 部分 | 主な関数・変数 |
| --- | --- |
| 音 | `audio()` `tone()` `drum()` `hiss()` `brushSound()`。`VOLS` で音量を3段階に切り替えます。iPhone では `outEl`(MediaStream → `<audio>`)経由で鳴らします。 |
| 筆モデル | `dab()` `seg()` `drawStroke()` `redraw()`。点は `x,y,r` を半紙の幅で正規化して持ちます。`k` は墨の量、`s` はかすれのシードです。 |
| 髭題目・太鼓 | `makeHige()` `drawHige()` `taiko()` `daimokuRoll()`。`zen()` は題目モードかどうかを返します。 |
| 入力 | `pointerdown` / `pointermove` / `endStroke()` |
| 報酬 | `hypeUp()` `jackpot()` `checkLevel()` `achieve()` `beat()` `drawTrail()` `startFever()` |
| お題 | `RAR`(レア度・重み・倍率)、`ODAI`、`gacha()`、`setOdai()` |
| 審査 | `judge()`。ランクは B / A / S / SS / SSS / 神 です。 |
| テレビの部屋 | `roomLoop()` `enter()` `leave()` `zoomFor()` `makeReplay()` `stepReplay()` |

## 守ること

- 題目(南無妙法蓮華経)のときは、茶化す言葉を出しません。`DMC` の言い回しを使います。宗派の紋は使いません。
- `prefers-reduced-motion` のときは、揺れや点滅を抑えます(`RM` フラグ)。
- 1秒に3回を超える点滅を作らないでください。
- 半紙のサイズは、`getBoundingClientRect` ではなく `clientWidth` / `clientHeight` で取ります(電源オン演出の transform 中にずれるのを防ぐため)。

## やりたいこと

- iPhone 実機で音が鳴るかを確認する。
- 評価実験用のログ(画数・時間・条件)を取れるようにする。条件は「報酬あり」と「墨だけ」。
