# 九龍城寨　暮色 1990

![九龍城寨の路地](preview.jpg)

## 起動と操作
index.html を GPU アクセラレーションが有効なデスクトップ版 Chrome で開いてください。WebGL 2 と浮動小数点レンダーターゲットを使用します。外部サーバーやネット接続は不要です。画面をクリックするとマウス視点操作と環境音が有効になります。Esc でマウスを解放します。ポインターロックが使えない場合はドラッグで視点を変えられます。WASD または方向キーで移動、Shift を押しながら早歩き。音声が不要なときはタブをミュートしてください。

雲吞麵の看板を右手に進んでください。中庭の手前で左へ曲がると上り階段です。渡り廊下の向こう側から二つ目の階段を上がれます。地上で中庭を直進し、町工場を過ぎて右へ曲がると、もう一つの細い路地に入れます。

## 表現範囲
約1990年を想定した一街区の創作です。建物の配置、店舗名、価格、掲示、音声は史料の逐語的な再現ではありません。地上と高さ3.05 m、6.10 mの通路を歩けます。高層部と商店の奥、住戸内部は観察用です。人物モデルはありません。会話とラジオには macOS の広東語合成音声 Sinji を使用し、ほかの環境音は Web Audio で合成しています。

## 実装
- main.js が人の高さと衝突、重力、階段、描画、インスタンス化、光源選択を担当します。歩行半径は約20 cmです。すべての細いケーブルや小物には物理形状を持たせていません。
- 線形 HDR の手続き生成環境、半精度の描画バッファ、固定した局所光の減衰を3次元格子に格納して拡散した補助光、太陽のシャドウマップを組み合わせています。間接光は近似で、遮蔽物を考慮した光線追跡や物理的な多重反射ではありません。床の反射には別視点からの平面反射と粗さマップを使用します。
- post.js で画面深度からの近接遮蔽、輝度からの時間平滑化した自動露出、トーンマッピング、粒子感、レンズ歪みを合成します。
- district.js、facades.js、shops.js、details.js が街区の形状を生成し、air.js と sound.js が大気・音響を担当します。materials.js が tex のカラーと凹凸・粗さ・濡れ具合を読み込みます。
- 繁体字は端末の中国語・日本語フォントに従って描画されます。負荷とフレームレートはGPUに依存します。

## 再ビルド
リポジトリのルートで次のコマンドを実行すると、index.html が更新されます。

```sh
cd src
npm ci
sh build.sh
```

Node.js と npm が必要です。テクスチャは同梱済みです。任意で Python 3、NumPy、Pillow を用意し、src で python3 surface.py を実行すると素材を再生成できます。

## 参照した記録写真
- [Greg Girard, Kowloon Walled City—Alley View #3, 1990, M+](https://www.mplus.org.hk/en/collection/objects/kowloon-walled-cityalley-view-3-20183/)
- [Greg Girard, Kwong Ming Street, 1989, TheCollector 掲載](https://www.thecollector.com/kowloon-walled-city-lawlessness-and-claustrophobia/)
- [Ian Lambot, Dark Alley #2, 1989, Ocula](https://ocula.com/art-galleries/blue-lotus-gallery/artworks/ian-lambot/dark-alley-2-city-of-darkness-hong-kong/)
- [Ian Lambot, Caged Balconies #2, 1988, Ocula](https://ocula.com/art-galleries/blue-lotus-gallery/artworks/ian-lambot/caged-balconies-2-city-of-darkness-hong-kong/)

記録写真は観察のみに使用し、作品や素材には収録していません。Three.js は MIT ライセンスです。THREE-LICENSE.txt を参照してください。
