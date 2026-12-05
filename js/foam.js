import {
  Fn,
  texture,
  uv,
  vec2,
  vec3,
  vec4,
  float,
  fract,
  mix,
  smoothstep,
  saturate,
  exp,
  max,
  mx_noise_float
} from 'three/tsl';
import { evaluateGerstner } from './gerstner.js';

const RESOLUTION = 512;

function makeTarget(THREE, size) {
  const target = new THREE.RenderTarget(size, size, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false,
    magFilter: THREE.LinearFilter,
    minFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    generateMipmaps: false
  });
  target.texture.wrapS = THREE.RepeatWrapping;
  target.texture.wrapT = THREE.RepeatWrapping;
  target.texture.magFilter = THREE.LinearFilter;
  target.texture.minFilter = THREE.LinearFilter;
  target.texture.generateMipmaps = false;
  target.texture.colorSpace = THREE.NoColorSpace;
  return target;
}

// Ping-pong advection. Foam is injected where the Gerstner Jacobian collapses
// (the crest is folding), carried by the orbital velocity, expanded slightly,
// then dissolved by an exponential lifetime. The texture lives in world metres.
export function createFoam(THREE, renderer, waves, u) {
  const targets = [makeTarget(THREE, RESOLUTION), makeTarget(THREE, RESOLUTION)];
  let writeTo = 1;

  const previous = texture(targets[0].texture);
  const current = texture(targets[0].texture);

  const texel = float(1 / RESOLUTION);
  const sim = new THREE.NodeMaterial();
  sim.depthTest = false;
  sim.depthWrite = false;
  sim.toneMapped = false;
  sim.fragmentNode = Fn(() => foamStep(previous, waves, u, texel))();

  const quad = new THREE.QuadMesh(sim);

  function step() {
    const source = targets[1 - writeTo];
    const destination = targets[writeTo];
    previous.value = source.texture;

    const priorTarget = renderer.getRenderTarget();
    const priorTone = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(destination);
    quad.render(renderer);
    renderer.setRenderTarget(priorTarget);
    renderer.toneMapping = priorTone;

    current.value = destination.texture;
    writeTo = 1 - writeTo;
  }

  return { step, texture: current, resolution: RESOLUTION };
}

function foamStep(previous, waves, u, texel) {
  const coord = fract(uv());
  const world = coord.mul(u.foamWorld);
  const wave = evaluateGerstner(world, waves, u.time, u.curl);

  const velocity = wave.velocity.mul(0.8).add(u.wind.mul(0.45));
  const source = fract(coord.sub(velocity.mul(u.dt).div(u.foamWorld)));

  const sampleAt = (offset) => previous.sample(fract(source.add(offset)));
  const center = sampleAt(vec2(0, 0));
  const left = sampleAt(vec2(texel.negate(), 0));
  const right = sampleAt(vec2(texel, 0));
  const down = sampleAt(vec2(0, texel.negate()));
  const up = sampleAt(vec2(0, texel));

  const spread = max(center.r, max(max(left.r, right.r), max(down.r, up.r)));
  const advected = mix(center.r, spread, saturate(u.foamExpansion.mul(0.22)));
  const decayed = advected.mul(exp(u.dt.negate().div(max(u.foamLifetime, float(0.4)))));

  // Jacobian falls at folding crests. Gate it with height so troughs stay clean,
  // and with a broad noise so the break is patchy rather than a painted line.
  const breaking = smoothstep(float(0.55), float(0.12), wave.jacobian);
  const onCrest = smoothstep(float(0.05), float(0.55), wave.dy);
  const patch = saturate(mx_noise_float(vec3(world.x.mul(0.031), world.y.mul(0.027), float(2.2))).mul(0.5).add(0.5));
  const patchGate = smoothstep(float(0.28), float(0.78), patch);
  const injected = breaking.mul(onCrest).mul(mix(float(0.15), float(1), patchGate)).mul(u.whitecaps).mul(0.75);

  const rippleNoise = saturate(mx_noise_float(vec3(world.x.mul(0.22), world.y.mul(0.22), u.time.mul(0.15))).mul(0.5).add(0.5));
  const ripple = smoothstep(float(0.92), float(0.55), wave.jacobian).mul(rippleNoise).mul(u.rippleFoam).mul(0.22);

  const density = saturate(decayed.add(injected).add(ripple));
  const fresh = smoothstep(decayed, decayed.add(0.15), injected.add(ripple));
  const age = mix(center.g.add(u.dt), float(0), fresh);

  return vec4(density, age, injected, 1);
}
