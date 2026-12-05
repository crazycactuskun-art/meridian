import * as THREE from 'three/webgpu';
import { uniform, pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { createParams, PRESETS } from './presets.js';
import { createWaveUniforms, syncSpectrum } from './gerstner.js';
import { createSky } from './sky.js';
import { createFoam } from './foam.js';
import { createOcean } from './ocean.js';
import { updateAtmosphere } from './atmosphere.js';
import { createUI } from './ui.js';
import { subscribe, t } from './i18n.js';

const SHOTS = {
  glitter: { preset: 'backlight', position: [3, 8.4, 54], target: [0, 1.15, -16], time: 24 },
  orbit: { preset: 'backlight', position: [48, 34, 72], target: [0, 0, 0], time: 24 },
  moon: { preset: 'moonlit', position: [10, 6.8, 28], target: [1.2, 0.35, -7], time: 28 },
  okinawa: { preset: 'okinawa', position: [6, 5.4, 32], target: [0, 0.45, -6], time: 18 },
  overcast: { preset: 'overcast', position: [12, 8, 40], target: [0, 0.4, -8], time: 16 }
};

const boot = document.querySelector('#boot');
const bootStatus = document.querySelector('#boot-status');
const bootError = document.querySelector('#boot-error');

let bootKey = 'boot.start';

function say(key) {
  bootKey = key;
  bootStatus.textContent = t(key);
}

function fail(error) {
  console.error(error);
  say('boot.fail');
  bootError.textContent = error && error.message ? error.message : String(error);
}

subscribe(() => {
  bootStatus.textContent = t(bootKey);
});

window.addEventListener('error', (event) => {
  if (!window.__oceanReady) fail(event.error || event.message);
});
window.addEventListener('unhandledrejection', (event) => {
  if (!window.__oceanReady) fail(event.reason);
});

const query = new URLSearchParams(location.search);
const shot = SHOTS[query.get('shot')] || null;

function choosePixelRatio() {
  const width = window.innerWidth;
  const ratio = window.devicePixelRatio || 1;
  if (width > 2200) return Math.min(ratio, 1.15);
  if (width > 1600) return Math.min(ratio, 1.35);
  return Math.min(ratio, 1.6);
}

function createUniforms() {
  return {
    time: uniform(0),
    dt: uniform(0.016),
    tan: uniform(new THREE.Vector2(0.4, 0.35)),
    far: uniform(8000),
    camPos: uniform(new THREE.Vector3()),
    right: uniform(new THREE.Vector3(1, 0, 0)),
    up: uniform(new THREE.Vector3(0, 1, 0)),
    look: uniform(new THREE.Vector3(0, 0, -1)),
    sunDir: uniform(new THREE.Vector3(0, 0.4, -1).normalize()),
    moonDir: uniform(new THREE.Vector3(0, 0.5, 1).normalize()),
    sunColor: uniform(new THREE.Vector3(1, 0.97, 0.9)),
    moonColor: uniform(new THREE.Vector3(0.7, 0.8, 1)),
    zenith: uniform(new THREE.Color('#3e7ec4')),
    horizon: uniform(new THREE.Color('#d5e3ee')),
    cloudTint: uniform(new THREE.Vector3(0.95, 0.96, 0.98)),
    cloudCover: uniform(0.45),
    night: uniform(0),
    glitterStrength: uniform(1.2),
    glitterSharpness: uniform(0.64),
    waveShadow: uniform(0.6),
    shallowBrightness: uniform(1),
    sea: uniform(new THREE.Color('#0c2c3c')),
    shallow: uniform(new THREE.Color('#1faf98')),
    curl: uniform(0.6),
    whitecaps: uniform(0.8),
    foamScale: uniform(1.1),
    foamLifetime: uniform(7),
    foamExpansion: uniform(0.35),
    foamDetail: uniform(1.3),
    foamShadow: uniform(0.65),
    rippleFoam: uniform(0.3),
    foamWorld: uniform(300),
    wind: uniform(new THREE.Vector2(0.15, -0.99)),
    capillary: uniform(1)
  };
}

async function createRenderer(forceWebGL) {
  const options = {
    antialias: true,
    alpha: false,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
    forceWebGL
  };

  try {
    const renderer = new THREE.WebGPURenderer(options);
    await renderer.init();
    return renderer;
  } catch (error) {
    if (forceWebGL) throw error;
    console.warn('WebGPU init failed, forcing WebGL 2.', error);
    const renderer = new THREE.WebGPURenderer({ ...options, forceWebGL: true });
    await renderer.init();
    return renderer;
  }
}

const driftOffset = new THREE.Vector3();
const driftSpherical = new THREE.Spherical();
const driftNext = new THREE.Vector3();

function applyDrift(camera, controls, dt, elapsed) {
  driftOffset.copy(camera.position).sub(controls.target);
  driftSpherical.setFromVector3(driftOffset);
  driftSpherical.theta += dt * 0.045;
  const desiredPhi = 1.08 + Math.sin(elapsed * 0.07) * 0.1;
  driftSpherical.phi += (desiredPhi - driftSpherical.phi) * Math.min(1, dt * 0.35);
  const desiredRadius = 42 + Math.sin(elapsed * 0.05) * 6;
  driftSpherical.radius += (desiredRadius - driftSpherical.radius) * Math.min(1, dt * 0.2);
  driftSpherical.phi = Math.max(0.42, Math.min(1.42, driftSpherical.phi));
  driftSpherical.makeSafe();
  camera.position.copy(controls.target).add(driftNext.setFromSpherical(driftSpherical));
}

async function main() {
  say('boot.start');
  const renderer = await createRenderer(query.has('webgl'));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.setClearColor(0x071018, 1);
  renderer.domElement.id = 'view';
  document.body.prepend(renderer.domElement);

  const backend = renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL 2';
  const params = createParams();
  if (shot) {
    Object.assign(params, PRESETS[shot.preset], { preset: shot.preset, drift: false });
  }

  const u = createUniforms();
  const waves = createWaveUniforms(uniform);
  syncSpectrum(waves, params);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.45, 200000);
  camera.position.set(...PRESETS.backlight.view.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...PRESETS.backlight.view.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.42;
  controls.zoomSpeed = 0.65;
  controls.panSpeed = 0.45;
  controls.minDistance = 4;
  controls.maxDistance = 260;
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.update();

  if (shot) {
    camera.position.set(shot.position[0], shot.position[1], shot.position[2]);
    controls.target.set(shot.target[0], shot.target[1], shot.target[2]);
    controls.update();
  }

  const sky = createSky(THREE, u);
  scene.add(sky);

  say('boot.foam');
  const foam = createFoam(THREE, renderer, waves, u);
  const ocean = createOcean(THREE, waves, foam.texture, u);
  scene.add(ocean);

  // A lost WebGPU device (some headless and software adapters) would leave a
  // blank frame. Reload once onto the WebGL 2 backend instead.
  if (renderer.backend.isWebGPUBackend && renderer.backend.device?.lost) {
    renderer.backend.device.lost.then((info) => {
      if (!info || info.reason === 'destroyed') return;
      const next = new URL(location.href);
      if (next.searchParams.get('webgl') === '1') return;
      next.searchParams.set('webgl', '1');
      location.replace(next);
    });
  }

  const ui = createUI(params, {
    onChange() {
      syncSpectrum(waves, params);
    },
    preset(id) {
      return PRESETS[id];
    },
    onFrame(view) {
      camera.position.set(view.position[0], view.position[1], view.position[2]);
      controls.target.set(view.target[0], view.target[1], view.target[2]);
      if (camera.position.y < 1.15) camera.position.y = 1.15;
      controls.update();
    }
  });
  ui.setBackend(backend);
  if (shot) {
    ui.syncInputs();
    ui.setActivePreset(shot.preset);
  }

  const scenePass = pass(scene, camera);
  const sceneColor = scenePass.getTextureNode('output');
  const bloomPass = bloom(sceneColor, params.bloom, 0.42, params.bloomThreshold);
  const pipeline = new THREE.RenderPipeline(renderer);
  pipeline.outputNode = sceneColor.add(bloomPass);

  let interacting = false;
  let resumeDriftAt = 0;
  controls.addEventListener('start', () => {
    interacting = true;
  });
  controls.addEventListener('end', () => {
    interacting = false;
    resumeDriftAt = performance.now() + 1400;
  });

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(choosePixelRatio());
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  function updateCameraUniforms() {
    camera.updateMatrixWorld();
    const elements = camera.matrixWorld.elements;
    u.right.value.set(elements[0], elements[1], elements[2]);
    u.up.value.set(elements[4], elements[5], elements[6]);
    u.look.value.set(-elements[8], -elements[9], -elements[10]);
    u.camPos.value.copy(camera.position);
    const tanY = Math.tan((camera.fov * Math.PI) / 360);
    u.tan.value.set(tanY * camera.aspect, tanY);
    u.far.value = Math.max(7000, camera.position.y * 720);
    sky.position.copy(camera.position);
    updateAtmosphere(params, camera, controls.target, u);
    renderer.toneMappingExposure = params.exposure;
    bloomPass.strength.value = params.bloom;
    bloomPass.threshold.value = params.bloomThreshold;
  }

  const frozen = Boolean(shot) || query.has('freeze');
  let elapsed = shot ? shot.time : 6;
  u.time.value = elapsed;
  u.dt.value = 1 / 30;
  updateCameraUniforms();

  for (let step = 0; step < 72; step += 1) {
    if (!frozen) {
      elapsed += 1 / 30;
      u.time.value = elapsed;
    }
    foam.step();
    if (step % 6 === 0) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }

  let last = performance.now();
  let fps = 60;
  let frames = 0;
  let running = true;

  function frame(time) {
    if (!running) return;
    const now = typeof time === 'number' ? time : performance.now();
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;

    if (!frozen) {
      elapsed += dt;
      u.time.value = elapsed;
    }
    u.dt.value = dt;

    if (params.drift && !interacting && now > resumeDriftAt) {
      applyDrift(camera, controls, dt, elapsed);
    }
    controls.update(dt);
    if (camera.position.y < 1.15) camera.position.y = 1.15;

    try {
      syncSpectrum(waves, params);
      updateCameraUniforms();
      foam.step();
      pipeline.render();
    } catch (error) {
      running = false;
      renderer.setAnimationLoop(null);
      fail(error);
      return;
    }

    fps = fps * 0.9 + (1 / dt) * 0.1;
    if (frames % 8 === 0) ui.setFps(fps);
    frames += 1;

    if (frames === 2) {
      window.__oceanReady = true;
      boot.classList.add('is-gone');
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      running = false;
      renderer.setAnimationLoop(null);
    } else {
      running = true;
      last = performance.now();
      renderer.setAnimationLoop(frame);
    }
  });

  say('boot.compile');
  renderer.setAnimationLoop(frame);
}

// The visibility handler needs the loop function. Define it by name instead.
main().catch(fail);
