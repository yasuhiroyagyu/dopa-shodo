# ドパ書道

一画ごとに即時報酬が返ってくる、スマホ向けのウェブ書道ゲームです。2026 DNG 冬合宿で作った、HCI研究のプロトタイプです。

## 遊び方

1. `index.html` をブラウザで開きます(スマホの縦画面が前提です)。
2. テレビの部屋で、まんなかのテレビを押して中に入ります。
3. 半紙に指で書きます。速く書くと細く、ゆっくり書くと太い線になります。墨が減るとかすれます。
4. 「審」ボタンで審査に出します。テレビの外に出ると、作品が書き順どおりに再放送されます。
5. 下のキャプションを上にスワイプすると、次のお題に進みます。

## ローカルで動かす

ビルドはありません。1ファイル(HTML・CSS・JavaScript)だけで動きます。

```sh
python3 -m http.server 8000
```

同じWi-Fiにつないだスマホから `http://<PCのIPアドレス>:8000` を開くと遊べます。

## しくみ

- **筆モデル:** 筆の速さと筆圧で線の太さが変わります。一画ごとに墨が減り、減るとかすれ(飛白)が出ます。墨の種類は「墨」「ゲーミング墨」「金箔」「髭題目」の4つです。
- **報酬:** 画面フラッシュ、煽り文字、虹色の筆跡、コンボ倍率、ボーナス抽選、レベル、実績、FEVER、審査ランクがあります。
- **音:** Web Audioでその場で合成しています。筆音、団扇太鼓、FEVER中のBGMが鳴ります。iPhoneでは、音を `<audio>` 要素経由で鳴らします。

## 参考にした研究

- Danna et al. (2015). The effect of real-time auditory feedback on learning new characters. *Human Movement Science*.
- Xu et al. (2005). Virtual hairy brush for digital painting and calligraphy. *Science in China Ser. F*.
- Chu & Tai (2004). Real-time Painting with an Expressive Virtual Chinese Brush. *IEEE CG&A*.
- Gong, Tao & Ma (2025). CalliSense: An Interactive Educational Tool for Process-based Learning in Chinese Calligraphy. *CHI 2025*.
- Fang et al. (2024). An Accessible, Three-Axis Plotter for Enhancing Calligraphy Learning through Generated Motion. *CHI 2024*.
