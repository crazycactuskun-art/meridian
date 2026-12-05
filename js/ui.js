import { PRESETS, PRESET_ORDER } from './presets.js';

const SECTIONS = [
  {
    title: 'Sea',
    controls: [
      { type: 'slider', key: 'seaState', label: 'Sea state', min: 0, max: 1, step: 0.01 },
      { type: 'color', key: 'seaColor', label: 'Sea color' },
      { type: 'color', key: 'shallowColor', label: 'Shallow color' },
      { type: 'slider', key: 'shallowBrightness', label: 'Shallow brightness', min: 0, max: 2, step: 0.01 }
    ]
  },
  {
    title: 'Light',
    controls: [
      { type: 'slider', key: 'timeOfDay', label: 'Time of day', min: 0, max: 1, step: 0.001, readout: timeOfDayLabel },
      { type: 'slider', key: 'backlight', label: 'Backlight', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'glitterStrength', label: 'Glitter strength', min: 0, max: 2, step: 0.01 },
      { type: 'slider', key: 'glitterSharpness', label: 'Glitter sharpness', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'waveShadow', label: 'Wave shadow', min: 0, max: 1, step: 0.01 }
    ]
  },
  {
    title: 'Waves',
    controls: [
      { type: 'slider', key: 'waveHeight', label: 'Wave height', min: 0.15, max: 2.2, step: 0.01 },
      { type: 'slider', key: 'waveSpacing', label: 'Wave spacing', min: 0.45, max: 2.1, step: 0.01 },
      { type: 'slider', key: 'peakedness', label: 'Peakedness', min: 0.15, max: 1.4, step: 0.01 },
      { type: 'slider', key: 'crestCurl', label: 'Crest curl', min: 0, max: 1.5, step: 0.01 }
    ]
  },
  {
    title: 'Foam',
    controls: [
      { type: 'slider', key: 'whitecaps', label: 'Whitecaps', min: 0, max: 1.6, step: 0.01 },
      { type: 'slider', key: 'foamScale', label: 'Foam scale', min: 0.35, max: 2.6, step: 0.01 },
      { type: 'slider', key: 'foamLifetime', label: 'Foam lifetime', min: 1, max: 16, step: 0.1, suffix: 's' },
      { type: 'slider', key: 'foamExpansion', label: 'Foam expansion', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'foamDetail', label: 'Foam detail', min: 0.4, max: 2.4, step: 0.01 },
      { type: 'slider', key: 'foamShadow', label: 'Foam shadow', min: 0, max: 1, step: 0.01 },
      { type: 'slider', key: 'rippleFoam', label: 'Ripple into foam', min: 0, max: 1, step: 0.01 }
    ]
  }
];

function timeOfDayLabel(value) {
  if (value < 0.08 || value > 0.93) return 'Night';
  if (value < 0.16) return 'Dawn';
  if (value < 0.3) return 'Morning';
  if (value < 0.58) return 'Day';
  if (value < 0.74) return 'Afternoon';
  if (value < 0.86) return 'Dusk';
  return 'Night';
}

function formatValue(control, value) {
  if (control.readout) return control.readout(value);
  const digits = control.step < 0.1 ? 2 : 1;
  const text = Number(value).toFixed(digits);
  return control.suffix ? `${text}${control.suffix}` : text;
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
    button.textContent = PRESETS[id].name;
    button.addEventListener('click', () => {
      const drift = params.drift;
      Object.assign(params, PRESETS[id], { preset: id, drift });
      syncInputs();
      setActivePreset(id);
      hooks.onChange();
    });
    presetButtons.set(id, button);
    presetRow.appendChild(button);
  });

  const customChip = document.createElement('span');
  customChip.className = 'chip';
  customChip.textContent = 'Custom';
  customChip.hidden = true;
  presetRow.appendChild(customChip);
  panel.appendChild(presetRow);

  const inputs = new Map();

  SECTIONS.forEach((section) => {
    const block = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = section.title;
    block.appendChild(heading);

    section.controls.forEach((control) => {
      const row = document.createElement('label');
      row.className = 'field';
      const head = document.createElement('span');
      head.className = 'field-label';
      const name = document.createElement('span');
      name.textContent = control.label;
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

      inputs.set(control.key, { input, value, control });
      row.append(head, input);
      block.appendChild(row);
    });

    panel.appendChild(block);
  });

  const driftButton = document.querySelector('#drift');
  const panelToggle = document.querySelector('#panel-toggle');
  const shell = document.querySelector('#panel-shell');

  function setDrift(on) {
    params.drift = on;
    driftButton.setAttribute('aria-pressed', on ? 'true' : 'false');
    driftButton.textContent = on ? 'Drift on' : 'Drift';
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
      input.value = params[key];
      value.textContent = control.type === 'color'
        ? String(params[key]).toUpperCase()
        : formatValue(control, params[key]);
    });
  }

  setActivePreset(params.preset);
  setDrift(params.drift);

  return {
    setFps(fps) {
      const node = document.querySelector('#fps');
      node.textContent = `${Math.round(fps)} fps`;
    },
    setBackend(name) {
      document.querySelector('#backend').textContent = name;
    },
    setDrift,
    syncInputs,
    setActivePreset
  };
}
