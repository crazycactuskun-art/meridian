# Meridian

A realtime open ocean: Gerstner swell, a glittering backlight path, teal light in the faces that face the sun, and foam that is born on folding crests, carried along the surface, and dissolved.

The interface is in English by default. The panel can switch to Traditional Chinese, French, or Spanish. The choice is remembered in the browser.

The page is static. Three.js r187 is vendored, so a local file server is enough. No build step.

## Run

```bash
python3 -m http.server 8734
```

Open `http://127.0.0.1:8734/`. ES modules do not load from `file://`.

Drag to orbit, scroll to move in, right-drag to pan. Space toggles a slow drift. H hides the panel. The camera can skim just above the water or pull back into a high orbit. Backlight keeps the sun in front of the view, which is where the glitter path lives.

The renderer starts on WebGPU and uses the same materials on a WebGL 2 backend when WebGPU is missing or the device is lost. The badge in the panel shows which one is running. `?webgl=1` forces the WebGL 2 path.

## What the picture is made of

The water is one projected grid. Each vertex is a ray from the camera through the screen, intersected with the sea plane, so the mesh stays dense up close and still reaches the horizon when you look down or orbit high.

Eight Gerstner waves ride on that grid. Wavelengths run from a long swell down to a few metres, directions fan around the wind, and each wave keeps the analytic tangent and binormal. Crest curl shoves the lip of the two longest swells forward. Steepness is clamped so the sum cannot fold through itself.

The glitter is a second surface. A four-octave fractal noise plus a finer value noise, sampled with a finite difference, tilts the normal at capillary scale. A wide specular lobe draws the sun’s lane. A much tighter lobe on the noisy normal breaks that lane into points. Bloom is only there so the points spill a little. Glitter strength and sharpness are the two sliders for this.

Teal is not a tint on the whole sea. The body color stays a dark blue. Shallow water color is mixed in only where a crest faces the light and the view is not a pure reflection. A little extra of that color sits under the sun lane, which is the green you see inside the glitter path.

Foam is a 512² simulation, not a stencil on the crest. Each frame samples the previous field upstream of the Gerstner orbital velocity (plus a little wind), lets it bleed into its neighbors, and multiplies by an exponential lifetime. New foam is injected where the Jacobian collapses on a crest, gated by a broad noise so the break is patchy. In the shading, Worley cells and wind-stretched streaks punch holes through that density and the foam normal picks up light, so the white has thickness instead of sitting on the water like a decal.

The sky is one function — sun disk, halo, moon, zero-centered cloud noise, horizon haze — used both on the dome and in the water’s reflection. Time of day moves the sun. Backlight swings its azimuth toward wherever the camera is looking. ACES tone mapping sits after a small bloom.

## Presets

Choosing a preset restores that sea and the camera framing from the matching still.

| Preset | What it is |
| --- | --- |
| Backlight | Low sun, dark water, glitter lane, teal in the path, foam on the breaking crests |
| High orbit | The same daylight sea from above, so the crests and foam read across the surface |
| Lagoon | Clearer water, brighter shallows, lighter sea, less foam |
| Overcast | Grey-green water, heavy cloud, a weak glitter |
| Moonlit | Night sea, moon glitter, more foam, darker troughs |

Moving any slider marks the setup Custom.

## Shots

`?shot=` frames a still for comparison. Time is frozen after the foam field has been warmed.

- `?shot=glitter` — low view down the backlight path
- `?shot=orbit` — higher orbit
- `?shot=moon` — moonlit
- `?shot=okinawa` — lagoon, clearer shallows

Screenshots from those views are in `screenshots/`.

## Layout

```
index.html          page, import map
css/lab.css
js/main.js          renderer, camera, loop
js/ocean.js         projected grid and water shading
js/gerstner.js      wave sum, normals, Jacobian, orbital velocity
js/foam.js          ping-pong advection
js/sky.js           shared sky
js/atmosphere.js    time of day and preset colors
js/presets.js
js/ui.js
vendor/three/       three.js r187 (MIT)
```

## License

The ocean code in this repo is original. Three.js, under `vendor/three/`, is MIT, copyright 2010–2026 Three.js Authors.
