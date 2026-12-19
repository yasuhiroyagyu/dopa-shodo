# ドパ書道 ⚡

> 一画ごとに脳汁ドバドバ。書いて、盛って、審査で「神」を引け。

**ドパ書道**は、一画書くたびに光・音・数字の報酬が返ってくる、スマホ向けのウェブ書道ゲームです。
2026 DNG 冬合宿で作った HCI 研究のプロトタイプで、「一画ごとに報酬を返したら、人はもっと書きたくなるのか?」を確かめるために作りました。

**▶ 遊ぶ:** https://yasuhiroyagyu.github.io/dopa-shodo/ (GitHub Pages を有効にすると、このURLで開けます)

| テレビの部屋 | 書く | 審査 | 放送 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/room.jpg" width="200" alt="ブラウン管テレビが積み上がった部屋"> | <img src="docs/screenshots/write.jpg" width="200" alt="FEVER中の書道画面"> | <img src="docs/screenshots/result.jpg" width="200" alt="SSSランクの審査結果"> | <img src="docs/screenshots/replay.jpg" width="200" alt="テレビで書き順リプレイが流れる部屋"> |

## 遊び方

1. スマホを縦にして開きます。テレビの部屋で、**まんなかのテレビ**をタップして中に入ります。
2. 半紙に指で書きます。**速く払うと細く**、**じっくり置くと太く**なります。
3. 右端の **「審」** を押すと審査に出せます。ランクは B から SSS、そして「神」まであります。
4. **「外」** でテレビの外に出ると、自分の作品が**書き順どおりにリプレイ放送**されます。
5. 下のキャプションを**上にスワイプ**すると、次のお題に進みます。

## 主な機能

| 分類 | 内容 |
| --- | --- |
| 筆 | 速さと筆圧で太さが変わります。一画ごとに墨が減り、減るとかすれ(飛白)が出て得点が ×1.3 になります。 |
| 墨の種類 | 墨 / ゲーミング墨 / 金箔 / 髭題目(線の終わりから光のような髭が伸びる) |
| お題ガチャ | N・R・SR・SSR・UR と、特別枠の「題目」(南無妙法蓮華経) |
| 見た目の報酬 | 画面フラッシュ、巨大な煽り文字、虹色の筆跡、紙吹雪、実績解除の通知 |
| 音の報酬 | 筆音(速さで変わる)、団扇太鼓、FEVER 中の BGM。すべて Web Audio でその場で合成しています。 |
| ゲームの報酬 | コンボ倍率、ボーナス抽選(大当たり/超大当たり)、レベル、ドパ値 MAX で 8 秒間の FEVER |

## ローカルで動かす

ビルドも依存パッケージもありません。静的なファイルを配信するだけで動きます。

```sh
git clone https://github.com/yasuhiroyagyu/dopa-shodo.git
cd dopa-shodo
python3 -m http.server 8000
```

- PC では http://localhost:8000 を開きます。
- スマホでは、同じ Wi-Fi につないだうえで `http://<PCのIPアドレス>:8000` を開きます。

> iPhone では、最初のタップで音が有効になります。黄色い「タップで音を出す」ボタンが出たら押してください。

## ファイル構成

```
.
├── index.html              # 画面の骨組み(部屋・書道画面・審査・説明シート)
├── src/
│   ├── style.css           # 見た目(ドパガキデザイン)
│   └── main.js             # 筆モデル・報酬・音・テレビの部屋・リプレイ
├── docs/
│   ├── research.md         # 参考にした HCI 研究と設計の根拠
│   └── screenshots/        # README 用のスクリーンショット
├── .github/workflows/
│   └── pages.yml           # main に push すると GitHub Pages に公開
└── CLAUDE.md               # Claude Code 向けの開発メモ
```

## GitHub Pages で公開する

1. リポジトリの **Settings → Pages** を開きます。
2. **Source** を **GitHub Actions** にします。
3. `main` に push すると、`.github/workflows/pages.yml` が自動で公開します。

## 研究としての位置づけ

設計の根拠にした HCI 研究と、これからの評価計画は [docs/research.md](docs/research.md) にまとめています。

## ライセンス

未定です。公開範囲を決めたら `LICENSE` を追加します。
