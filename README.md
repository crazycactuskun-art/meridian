# Meridian

A realtime open ocean you can orbit: a glittering sun path, teal light in the faces that turn toward you, and foam that is born on a folding crest and then dissolves.

可以環繞觀看的即時海面。逆光裡有一條波光，朝向你的浪面透出青綠，泡沫從捲起的浪尖生成，再慢慢散掉。

The interface is English by default. The panel also speaks Traditional Chinese, French, and Spanish.

介面預設是英文，面板可以改成繁體中文、法文或西班牙文。

<p align="center">
  <img src="docs/hero.jpg" alt="Meridian, a glittering sea under a low sun" width="100%">
</p>

## See it / 看一看

| Backlight 逆光 | High orbit 高瞰 |
| --- | --- |
| <img src="docs/backlight.jpg" alt="Low sun, glitter lane, teal faces" width="100%"> | <img src="docs/orbit.jpg" alt="The same sea from above" width="100%"> |
| Lagoon 潟湖 | Moonlit 月夜 |
| <img src="docs/lagoon.jpg" alt="Clear, bright shallows" width="100%"> | <img src="docs/moonlit.jpg" alt="Night sea under a starry sky" width="100%"> |

## Run / 執行

This is a static page. Three.js r187 is vendored, so there is no build step. ES modules do not load from `file://`.

這是一個靜態頁面。Three.js r187 已經放在倉庫裡，不需要建置。瀏覽器不允許用 `file://` 載入 ES module。

```bash
python3 -m http.server 8734
```

Open `http://127.0.0.1:8734/`.

Drag to orbit, scroll to move in, right-drag to pan. Space toggles a slow drift. H hides the panel. `?webgl=1` forces the WebGL 2 path.

拖曳可以環視，滾輪拉近，右鍵平移。空白鍵開關漂流，H 隱藏面板。網址加上 `?webgl=1` 會改走 WebGL 2。

The renderer starts on WebGPU and falls back to WebGL 2 when WebGPU is missing or the device drops. The badge in the panel says which one is running.

渲染器先試 WebGPU。若沒有 WebGPU，或裝置中途失效，就改用同一套材質走 WebGL 2。面板上的標記會寫出目前用的是哪一個。

## What the picture is made of / 畫面怎麼來的

The water is one projected grid. Each vertex is a ray through the screen, intersected with the sea plane, so the mesh stays dense beside the camera and still reaches the horizon.

水面是一張投影網格。每個頂點都是一條穿過螢幕的射線，交在海平面上，所以靠近鏡頭的地方夠密，望向地平線也不會斷掉。

Eight Gerstner waves ride that grid, from a long swell down to a few metres. Each wave keeps an analytic tangent and binormal. A curl on the two longest swells pushes the lip forward. Steepness is clamped so the surface cannot fold through itself.

八條 Gerstner 波疊在這張網上，從長湧浪到幾公尺的短浪。每條波都帶著解析的切線與副法線。最長的兩條在浪尖再往前捲一點。陡度有上限，避免水面穿進自己。

Glitter is a second, much smaller surface. Fractal noise tilts the normal at capillary scale. A wide specular lobe draws the sun’s lane, and a tight lobe breaks that lane into points. A little bloom lets the points spill.

波光是另一層更細的表面。碎形噪聲把法線推到毛細波的尺度。較寬的高光畫出太陽的光帶，較窄的高光把光帶打成一點一點。少量 bloom 讓亮點微微溢出。

The teal is not a tint on the whole sea. Deep water stays blue. The shallow color shows up where a crest faces the light and the view is not a pure reflection.

青綠不是整片海的染色。深水保持藍色。淺水的顏色只出現在朝向光、又不是純倒影的浪面上。

Foam is a 512² simulation. Each frame it is carried by the wave’s orbital velocity, bleeds a little into its neighbors, and fades. New foam is injected only where the surface Jacobian says a crest is folding. Worley cells and wind-stretched streaks keep it from looking like a painted sticker.

泡沫是一張 512² 的模擬。每一幀跟著波浪的軌道速度走，稍微滲到旁邊，然後變淡。只有 Jacobian 顯示浪尖正在摺疊的地方，才會補上新的泡沫。Worley 細胞和順風的條紋，讓它不像貼上去的白漆。

One sky function — sun, moon, clouds, horizon haze — is shared by the dome and by the reflection in the water. Time of day moves the sun. Backlight swings that sun toward wherever you are looking. ACES sits after the bloom.

天空只有一個函式，太陽、月亮、雲和地平線的霾，圓頂和水面倒影共用。時段移動太陽。逆光會把太陽轉到你正在看的方向。Bloom 之後才做 ACES。

## Presets / 預設

Choosing a preset restores that sea and the camera framing.

選一個預設，會同時恢復那片海和當時的鏡頭。

| Preset | 說明 |
| --- | --- |
| Backlight 逆光 | Low sun, glitter lane, teal faces, foam on the breaking crests. 低太陽、波光帶、青綠浪面、碎浪上的泡沫。 |
| High orbit 高瞰 | The daylight sea from above. 同一片白晝海面，從高處看開。 |
| Lagoon 潟湖 | Clearer water, brighter shallows, less foam. 水更清，淺處更亮，泡沫更少。 |
| Overcast 陰天 | Grey-green water, heavy cloud, a weak glitter. 灰綠的水，雲層很厚，波光很弱。 |
| Moonlit 月夜 | Night sea, moon glitter, darker troughs. 夜海、月光的閃點、更深的浪谷。 |

## License / 授權

[MIT](LICENSE). Copyright 2026 crazycactus.

The vendored Three.js in `vendor/three/` is also MIT, copyright 2010–2026 Three.js Authors.

倉庫裡的 Three.js（`vendor/three/`）同樣是 MIT，著作權屬 2010–2026 Three.js Authors。
