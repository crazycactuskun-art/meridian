// Sea presets. Colors are sRGB hex; the renderer converts them to linear.
// `exposure` feeds ACES. `cloud` is analytic cloud cover. `wind` is radians,
// measured so  -π/2 sends the dominant swell toward a camera looking down -Z.

const backlight = {
    name: 'Backlight',
    seaState: 0.52,
    timeOfDay: 0.2,
    backlight: 0.88,
    seaColor: '#06283a',
    shallowColor: '#1ec9a4',
    shallowBrightness: 1.25,
    glitterStrength: 1.35,
    glitterSharpness: 0.74,
    waveShadow: 0.74,
    waveHeight: 0.92,
    waveSpacing: 1.0,
    peakedness: 0.84,
    crestCurl: 0.62,
    whitecaps: 1.05,
    foamScale: 1.15,
    foamLifetime: 7.5,
    foamExpansion: 0.38,
    foamDetail: 1.35,
    foamShadow: 0.66,
    rippleFoam: 0.32,
    cloud: 0.4,
    zenith: '#1d5eae',
    horizon: '#8eb4d4',
    exposure: 0.86,
    wind: -1.42,
    bloom: 0.28,
    bloomThreshold: 0.78,
    view: { position: [3, 8.4, 54], target: [0, 1.15, -16] }
  };

export const PRESETS = {
  backlight,
  orbit: {
    ...backlight,
    name: 'High orbit',
    view: { position: [48, 34, 72], target: [0, 0, 0] }
  },
  okinawa: {
    name: 'Lagoon',
    seaState: 0.3,
    timeOfDay: 0.28,
    backlight: 0.72,
    seaColor: '#075868',
    shallowColor: '#5dffe0',
    shallowBrightness: 1.55,
    glitterStrength: 1.05,
    glitterSharpness: 0.52,
    waveShadow: 0.36,
    waveHeight: 0.58,
    waveSpacing: 1.18,
    peakedness: 0.48,
    crestCurl: 0.28,
    whitecaps: 0.36,
    foamScale: 1.05,
    foamLifetime: 5.5,
    foamExpansion: 0.22,
    foamDetail: 1.2,
    foamShadow: 0.42,
    rippleFoam: 0.16,
    cloud: 0.22,
    zenith: '#2f93d8',
    horizon: '#e7f6fb',
    exposure: 1.08,
    wind: -1.25,
    bloom: 0.2,
    bloomThreshold: 0.86,
    view: { position: [6, 5.4, 32], target: [0, 0.45, -6] }
  },
  overcast: {
    name: 'Overcast',
    seaState: 0.58,
    timeOfDay: 0.46,
    backlight: 0.35,
    seaColor: '#1c3334',
    shallowColor: '#7f9e86',
    shallowBrightness: 0.62,
    glitterStrength: 0.32,
    glitterSharpness: 0.38,
    waveShadow: 0.28,
    waveHeight: 0.95,
    waveSpacing: 0.92,
    peakedness: 0.7,
    crestCurl: 0.4,
    whitecaps: 0.7,
    foamScale: 1.25,
    foamLifetime: 8.5,
    foamExpansion: 0.42,
    foamDetail: 1.15,
    foamShadow: 0.4,
    rippleFoam: 0.22,
    cloud: 0.9,
    zenith: '#8e99a3',
    horizon: '#c9d0cc',
    exposure: 0.9,
    wind: -1.7,
    bloom: 0.08,
    bloomThreshold: 0.95,
    view: { position: [12, 8, 40], target: [0, 0.4, -8] }
  },
  moonlit: {
    name: 'Moonlit',
    seaState: 0.66,
    timeOfDay: 0.97,
    backlight: 0.94,
    seaColor: '#07111a',
    shallowColor: '#2a6d88',
    shallowBrightness: 0.55,
    glitterStrength: 0.95,
    glitterSharpness: 0.78,
    waveShadow: 0.78,
    waveHeight: 1.12,
    waveSpacing: 0.96,
    peakedness: 0.95,
    crestCurl: 0.78,
    whitecaps: 1.12,
    foamScale: 0.92,
    foamLifetime: 10.5,
    foamExpansion: 0.5,
    foamDetail: 1.65,
    foamShadow: 0.82,
    rippleFoam: 0.42,
    cloud: 0.58,
    zenith: '#16345c',
    horizon: '#2a4468',
    exposure: 0.7,
    wind: -1.55,
    bloom: 0.42,
    bloomThreshold: 0.42,
    view: { position: [10, 6.8, 28], target: [1.2, 0.35, -7] }
  }
};

export const PRESET_ORDER = ['backlight', 'orbit', 'okinawa', 'overcast', 'moonlit'];

export function createParams() {
  return { ...PRESETS.backlight, preset: 'backlight', drift: false };
}

// Eight-component swell. Directions cluster around the camera's forward axis
// so crests cross the view, with shorter waves fanned wider like a real wind sea.
// `ka` is amplitude * wavenumber (steepness). `q` is Gerstner choppiness before the slider.
export const SPECTRUM = [
  { L: 64, ka: 0.15, q: 0.82, angle: -1.48 },
  { L: 41, ka: 0.19, q: 0.9, angle: -1.12 },
  { L: 27, ka: 0.22, q: 0.96, angle: -1.88 },
  { L: 17, ka: 0.17, q: 0.78, angle: -0.72 },
  { L: 11, ka: 0.13, q: 0.66, angle: -2.15 },
  { L: 7.2, ka: 0.09, q: 0.55, angle: -1.02 },
  { L: 4.8, ka: 0.06, q: 0.46, angle: -1.68 },
  { L: 3.2, ka: 0.04, q: 0.4, angle: -0.42 }
];
