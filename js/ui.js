import { PRESET_ORDER } from './presets.js';
import { LOCALES, getLocale, setLocale, subscribe, t } from './i18n.js';

const SECTIONS = [
  {
    titleKey: 'section.sea',
    controls: [
      { type: 'slider', key: 'seaState', labelKey: 'seaState', min: 0, max: 1, step: 0.01 },
      { type: 'color', key: 'seaColor', labelKey: 'seaColor' },
      { type: 'color', key: 'shallowColor', labelKey: 'shallowColor' },
      { type: 'slider', key: 'shallowBrightness', labelKey: 'shallowBrightness', min: 0, max: 2, step: 0.01 }
    ]
  },
  {
    titleKey: 'section.light',
    controls: [
      { type: 'slider', key: 'timeOfDay', labelKey: 'timeOfDay', min: 0, max: 1, step: 0.001, readout: timeOfDayLabel },
      { type: 'slider', key: 'backlight', labelKey: 'backlight', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'glitterStrength', labelKey: 'glitterStrength', min: 0, max: 2, step: 0.01 },
      { type: 'slider', key: 'glitterSharpness', labelKey: 'glitterSharpness', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'waveShadow', labelKey: 'waveShadow', min: 0, max: 1, step: 0.01 }
    ]
  },
  {
    titleKey: 'section.waves',
    controls: [
      { type: 'slider', key: 'waveHeight', labelKey: 'waveHeight', min: 0.15, max: 2.2, step: 0.01 },
      { type: 'slider', key: 'waveSpacing', labelKey: 'waveSpacing', min: 0.45, max: 2.1, step: 0.01 },
      { type: 'slider', key: 'peakedness', labelKey: 'peakedness', min: 0.15, max: 1.4, step: 0.01 },
      { type: 'slider', key: 'crestCurl', labelKey: 'crestCurl', min: 0, max: 1.5, step: 0.01 }
    ]
  },
  {
    titleKey: 'section.foam',
    controls: [
      { type: 'slider', key: 'whitecaps', labelKey: 'whitecaps', min: 0, max: 1.6, step: 0.01 },
      { type: 'slider', key: 'foamScale', labelKey: 'foamScale', min: 0.35, max: 2.6, step: 0.01 },
      { type: 'slider', key: 'foamLifetime', labelKey: 'foamLifetime', min: 1, max: 16, step: 0.1, suffixKey: 'suffix.seconds' },
      { type: 'slider', key: 'foamExpansion', labelKey: 'foamExpansion', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'foamDetail', labelKey: 'foamDetail', min: 0.4, max: 2.4, step: 0.01 },
      { type: 'slider', key: 'foamShadow', labelKey: 'foamShadow', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'rippleFoam', labelKey: 'rippleFoam', min: 0, max: 1, step: 0.01 }
    ]
  }
];

function timeOfDayLabel(value) {
  if (value < 0.08 || value > 0.93) return t('tod.night');
  if (value < 0.16) return t('tod.dawn');
  if (value < 0.3) return t('tod.morning');
  if (value < 0.58) return t('tod.day');
  if (value < 0.74) return t('tod.afternoon');
  if (value < 0.86) return t('tod.dusk');
  return t('tod.night');
}

function formatValue(control, value) {
  if (control.readout) return control.readout(value);
  const digits = control.step < 0.1 ? 2 : 1;
  const text = Number(value).toFixed(digits);
  return control.suffixKey ? `${text} ${t(control.suffixKey)}` : text;
}

function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
}

export function createUI(params, hooks) {
  const panel = document.querySelector('#panel');
  const presetRow = document.createElement('div');
  presetRow.className = 'presets';
  const presetButtons = new Map();

  PRESET_ORDER.forEach((id) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset';
    button.dataset.preset = id;
    button.addEventListener('click', () => {
      const drift = params.drift;
      const preset = hooks.preset(id);
      Object.assign(params, preset, { preset: id, drift });
      syncInputs();
      setActivePreset(id);
      hooks.onChange();
      if (preset.view) hooks.onFrame(preset.view);
    });
    presetButtons.set(id, button);
    presetRow.appendChild(button);
  });

  const customChip = document.createElement('span');
  customChip.className = 'chip';
  customChip.hidden = true;
  presetRow.appendChild(customChip);
  panel.appendChild(presetRow);

  const inputs = new Map();
  const headings = [];

  SECTIONS.forEach((section) => {
    const block = document.createElement('section');
    const heading = document.createElement('h2');
    heading.dataset.i18nKey = section.titleKey;
    headings.push(heading);
    block.appendChild(heading);

    section.controls.forEach((control) => {
      const row = document.createElement('label');
      row.className = 'field';
      const head = document.createElement('span');
      head.className = 'field-label';
      const name = document.createElement('span');
      name.dataset.i18nKey = control.labelKey;
      const value = document.createElement('span');
      value.className = 'field-value';
      head.append(name, value);

      const input = document.createElement('input');
      input.dataset.key = control.key;
      if (control.type === 'color') {
        input.type = 'color';
        input.value = params[control.key];
        value.textContent = params[control.key].toUpperCase();
        input.addEventListener('input', () => {
          params[control.key] = input.value;
          value.textContent = input.value.toUpperCase();
          markCustom();
          hooks.onChange();
        });
      } else {
        input.type = 'range';
        input.min = String(control.min);
        input.max = String(control.max);
        input.step = String(control.step);
        input.value = String(params[control.key]);
        value.textContent = formatValue(control, params[control.key]);
        input.addEventListener('input', () => {
          const next = Number(input.value);
          params[control.key] = next;
          value.textContent = formatValue(control, next);
          markCustom();
          hooks.onChange();
        });
      }

      inputs.set(control.key, { input, value, control, name });
      row.append(head, input);
      block.appendChild(row);
    });

    panel.appendChild(block);
  });

  const driftButton = document.querySelector('#drift');
  const panelToggle = document.querySelector('#panel-toggle');
  const shell = document.querySelector('#panel-shell');
  const langGroup = document.querySelector('#langs');

  LOCALES.forEach((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lang';
    button.dataset.lang = item.id;
    button.textContent = item.short;
    button.addEventListener('click', () => setLocale(item.id));
    langGroup.appendChild(button);
  });

  function setDrift(on) {
    params.drift = on;
    driftButton.setAttribute('aria-pressed', on ? 'true' : 'false');
    driftButton.textContent = on ? t('driftOn') : t('drift');
  }

  driftButton.addEventListener('click', () => {
    setDrift(!params.drift);
  });

  panelToggle.addEventListener('click', () => {
    shell.classList.toggle('is-hidden');
    panelToggle.setAttribute('aria-expanded', shell.classList.contains('is-hidden') ? 'false' : 'true');
  });

  window.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.code === 'Space') {
      event.preventDefault();
      setDrift(!params.drift);
    } else if (event.key === 'h' || event.key === 'H') {
      panelToggle.click();
    }
  });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) setDrift(false);

  function setActivePreset(id) {
    presetButtons.forEach((button, key) => {
      button.classList.toggle('is-active', key === id);
    });
    customChip.hidden = id !== 'custom';
  }

  function markCustom() {
    params.preset = 'custom';
    setActivePreset('custom');
  }

  function syncInputs() {
    inputs.forEach(({ input, value, control }, key) => {
      if (document.activeElement !== input) input.value = params[key];
      value.textContent = control.type === 'color'
        ? String(params[key]).toUpperCase()
        : formatValue(control, params[key]);
    });
  }

  function applyLocale() {
    applyStatic();
    headings.forEach((heading) => {
      heading.textContent = t(heading.dataset.i18nKey);
    });
    inputs.forEach(({ name }) => {
      name.textContent = t(name.dataset.i18nKey);
    });
    presetButtons.forEach((button, id) => {
      button.textContent = t(`preset.${id}`);
    });
    customChip.textContent = t('custom');
    langGroup.setAttribute('aria-label', t('aria.lang'));
    langGroup.querySelectorAll('.lang').forEach((button) => {
      const id = button.dataset.lang;
      button.title = t(`lang.${id}`);
      button.setAttribute('aria-pressed', id === getLocale() ? 'true' : 'false');
      button.classList.toggle('is-active', id === getLocale());
    });
    panel.setAttribute('aria-label', t('aria.panel'));
    document.title = t('brand.title');
    setDrift(params.drift);
    syncInputs();
  }

  subscribe(applyLocale);
  applyLocale();
  setActivePreset(params.preset);

  return {
    setFps(fps) {
      document.querySelector('#fps').textContent = `${Math.round(fps)} fps`;
    },
    setBackend(name) {
      const node = document.querySelector('#backend');
      node.removeAttribute('data-i18n');
      node.textContent = name;
    },
    setDrift,
    syncInputs,
    setActivePreset
  };
}
