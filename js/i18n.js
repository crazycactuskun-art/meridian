const STORAGE_KEY = 'meridian-lang';

const STRINGS = {
  en: {
    'brand.kicker': 'Field notes',
    'brand.title': 'Meridian',
    'brand.subtitle': 'Open water under a low sun.',
    hint: 'Drag to orbit · scroll to close in · right-drag to pan · Space drifts · H hides the panel',
    drift: 'Drift',
    driftOn: 'Drifting',
    panel: 'Panel',
    'backend.starting': 'Starting',
    custom: 'Custom',
    'boot.start': 'Starting the renderer…',
    'boot.foam': 'Carrying the first foam…',
    'boot.compile': 'Compiling the water…',
    'boot.fail': 'The sea did not start',
    'section.sea': 'Sea',
    'section.light': 'Light',
    'section.waves': 'Waves',
    'section.foam': 'Foam',
    seaState: 'Sea state',
    seaColor: 'Sea color',
    shallowColor: 'Shallow color',
    shallowBrightness: 'Shallow brightness',
    timeOfDay: 'Time of day',
    backlight: 'Backlight',
    glitterStrength: 'Glitter strength',
    glitterSharpness: 'Glitter sharpness',
    waveShadow: 'Wave shadow',
    waveHeight: 'Wave height',
    waveSpacing: 'Wave spacing',
    peakedness: 'Peakedness',
    crestCurl: 'Crest curl',
    whitecaps: 'Whitecaps',
    foamScale: 'Foam scale',
    foamLifetime: 'Foam lifetime',
    foamExpansion: 'Foam expansion',
    foamDetail: 'Foam detail',
    foamShadow: 'Foam shadow',
    rippleFoam: 'Ripple into foam',
    'preset.backlight': 'Backlight',
    'preset.orbit': 'High orbit',
    'preset.okinawa': 'Lagoon',
    'preset.overcast': 'Overcast',
    'preset.moonlit': 'Moonlit',
    'tod.night': 'Night',
    'tod.dawn': 'Dawn',
    'tod.morning': 'Morning',
    'tod.day': 'Day',
    'tod.afternoon': 'Afternoon',
    'tod.dusk': 'Dusk',
    'suffix.seconds': 's',
    'aria.panel': 'Sea controls',
    'aria.lang': 'Language',
    'lang.en': 'English',
    'lang.zh-Hant': '繁體中文',
    'lang.fr': 'Français',
    'lang.es': 'Español'
  },
  'zh-Hant': {
    'brand.kicker': '現場筆記',
    'brand.title': 'Meridian',
    'brand.subtitle': '開闊的海，低斜的陽光。',
    hint: '拖曳環視 · 滾輪拉近 · 右鍵平移 · 空白鍵漂流 · H 隱藏面板',
    drift: '漂流',
    driftOn: '漂流中',
    panel: '面板',
    'backend.starting': '啟動中',
    custom: '自訂',
    'boot.start': '正在啟動渲染器…',
    'boot.foam': '正在帶起第一層泡沫…',
    'boot.compile': '正在編譯水面…',
    'boot.fail': '海面沒有啟動',
    'section.sea': '海面',
    'section.light': '光線',
    'section.waves': '浪',
    'section.foam': '泡沫',
    seaState: '海況',
    seaColor: '海水顏色',
    shallowColor: '淺水顏色',
    shallowBrightness: '淺水亮度',
    timeOfDay: '時段',
    backlight: '逆光',
    glitterStrength: '波光強度',
    glitterSharpness: '波光銳度',
    waveShadow: '浪影',
    waveHeight: '浪高',
    waveSpacing: '浪距',
    peakedness: '浪尖',
    crestCurl: '浪頭捲曲',
    whitecaps: '白浪',
    foamScale: '泡沫尺度',
    foamLifetime: '泡沫壽命',
    foamExpansion: '泡沫展開',
    foamDetail: '泡沫細節',
    foamShadow: '泡沫陰影',
    rippleFoam: '細浪成沫',
    'preset.backlight': '逆光',
    'preset.orbit': '高瞰',
    'preset.okinawa': '潟湖',
    'preset.overcast': '陰天',
    'preset.moonlit': '月夜',
    'tod.night': '夜',
    'tod.dawn': '黎明',
    'tod.morning': '早晨',
    'tod.day': '白晝',
    'tod.afternoon': '午後',
    'tod.dusk': '黃昏',
    'suffix.seconds': '秒',
    'aria.panel': '海面控制',
    'aria.lang': '語言',
    'lang.en': 'English',
    'lang.zh-Hant': '繁體中文',
    'lang.fr': 'Français',
    'lang.es': 'Español'
  },
  fr: {
    'brand.kicker': 'Notes de terrain',
    'brand.title': 'Meridian',
    'brand.subtitle': 'Mer ouverte, soleil bas.',
    hint: 'Glisser pour orbiter · molette pour approcher · clic droit pour déplacer · Espace dérive · H masque le panneau',
    drift: 'Dérive',
    driftOn: 'En dérive',
    panel: 'Panneau',
    'backend.starting': 'Démarrage',
    custom: 'Perso',
    'boot.start': 'Démarrage du rendu…',
    'boot.foam': 'L’écume se met en route…',
    'boot.compile': 'Compilation de l’eau…',
    'boot.fail': 'La mer n’a pas démarré',
    'section.sea': 'Mer',
    'section.light': 'Lumière',
    'section.waves': 'Vagues',
    'section.foam': 'Écume',
    seaState: 'État de la mer',
    seaColor: 'Couleur de l’eau',
    shallowColor: 'Couleur des hauts-fonds',
    shallowBrightness: 'Clarté des hauts-fonds',
    timeOfDay: 'Heure',
    backlight: 'Contre-jour',
    glitterStrength: 'Intensité des éclats',
    glitterSharpness: 'Netteté des éclats',
    waveShadow: 'Ombre des vagues',
    waveHeight: 'Hauteur des vagues',
    waveSpacing: 'Espacement',
    peakedness: 'Crêtes',
    crestCurl: 'Recourbement',
    whitecaps: 'Moutons',
    foamScale: 'Échelle de l’écume',
    foamLifetime: 'Durée de l’écume',
    foamExpansion: 'Expansion',
    foamDetail: 'Détail de l’écume',
    foamShadow: 'Ombre de l’écume',
    rippleFoam: 'Ridules en écume',
    'preset.backlight': 'Contre-jour',
    'preset.orbit': 'Orbite haute',
    'preset.okinawa': 'Lagon',
    'preset.overcast': 'Couvert',
    'preset.moonlit': 'Clair de lune',
    'tod.night': 'Nuit',
    'tod.dawn': 'Aube',
    'tod.morning': 'Matin',
    'tod.day': 'Jour',
    'tod.afternoon': 'Après-midi',
    'tod.dusk': 'Crépuscule',
    'suffix.seconds': 's',
    'aria.panel': 'Réglages de la mer',
    'aria.lang': 'Langue',
    'lang.en': 'English',
    'lang.zh-Hant': '繁體中文',
    'lang.fr': 'Français',
    'lang.es': 'Español'
  },
  es: {
    'brand.kicker': 'Notas de campo',
    'brand.title': 'Meridian',
    'brand.subtitle': 'Mar abierto, sol bajo.',
    hint: 'Arrastra para orbitar · rueda para acercarte · clic derecho para desplazar · Espacio deriva · H oculta el panel',
    drift: 'Deriva',
    driftOn: 'Derivando',
    panel: 'Panel',
    'backend.starting': 'Iniciando',
    custom: 'A medida',
    'boot.start': 'Arrancando el render…',
    'boot.foam': 'La espuma empieza a viajar…',
    'boot.compile': 'Compilando el agua…',
    'boot.fail': 'El mar no arrancó',
    'section.sea': 'Mar',
    'section.light': 'Luz',
    'section.waves': 'Olas',
    'section.foam': 'Espuma',
    seaState: 'Estado del mar',
    seaColor: 'Color del mar',
    shallowColor: 'Color somero',
    shallowBrightness: 'Brillo somero',
    timeOfDay: 'Hora del día',
    backlight: 'Contraluz',
    glitterStrength: 'Fuerza del brillo',
    glitterSharpness: 'Nitidez del brillo',
    waveShadow: 'Sombra de la ola',
    waveHeight: 'Altura de la ola',
    waveSpacing: 'Separación',
    peakedness: 'Cresta',
    crestCurl: 'Rizo de la cresta',
    whitecaps: 'Cabrillas',
    foamScale: 'Escala de la espuma',
    foamLifetime: 'Vida de la espuma',
    foamExpansion: 'Expansión',
    foamDetail: 'Detalle de la espuma',
    foamShadow: 'Sombra de la espuma',
    rippleFoam: 'Rizos que espuman',
    'preset.backlight': 'Contraluz',
    'preset.orbit': 'Órbita alta',
    'preset.okinawa': 'Laguna',
    'preset.overcast': 'Nublado',
    'preset.moonlit': 'Luz de luna',
    'tod.night': 'Noche',
    'tod.dawn': 'Alba',
    'tod.morning': 'Mañana',
    'tod.day': 'Día',
    'tod.afternoon': 'Tarde',
    'tod.dusk': 'Ocaso',
    'suffix.seconds': 's',
    'aria.panel': 'Controles del mar',
    'aria.lang': 'Idioma',
    'lang.en': 'English',
    'lang.zh-Hant': '繁體中文',
    'lang.fr': 'Français',
    'lang.es': 'Español'
  }
};

export const LOCALES = [
  { id: 'en', short: 'EN', html: 'en' },
  { id: 'zh-Hant', short: '繁', html: 'zh-Hant' },
  { id: 'fr', short: 'FR', html: 'fr' },
  { id: 'es', short: 'ES', html: 'es' }
];

const listeners = new Set();
let locale = readLocale();

function readLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && STRINGS[saved]) return saved;
  } catch {
    // Private mode can block storage. English remains the default.
  }
  const lang = (navigator.language || 'en').toLowerCase();
  if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk') || lang.startsWith('zh-mo') || lang.includes('hant')) {
    return 'zh-Hant';
  }
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('es')) return 'es';
  return 'en';
}

export function getLocale() {
  return locale;
}

export function t(key) {
  return STRINGS[locale][key] || STRINGS.en[key] || key;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLocale(next) {
  if (!STRINGS[next] || next === locale) return;
  locale = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage failures. The choice still applies for this visit.
  }
  const html = LOCALES.find((item) => item.id === next)?.html || 'en';
  document.documentElement.lang = html;
  document.title = t('brand.title');
  listeners.forEach((listener) => listener(next));
}

document.documentElement.lang = LOCALES.find((item) => item.id === locale)?.html || 'en';
