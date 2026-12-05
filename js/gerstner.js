import { float, vec2, vec3, sin, cos, fract, cross, normalize, max } from 'three/tsl';
import { SPECTRUM } from './presets.js';

const TAU = Math.PI * 2;
const GRAVITY = 9.81;

export function createWaveUniforms(uniform) {
  return SPECTRUM.map(() => ({
    amp: uniform(0.2),
    k: uniform(0.1),
    omega: uniform(1),
    q: uniform(0.4),
    dx: uniform(0),
    dz: uniform(1)
  }));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Push slider values into the wave uniforms. Choppiness is scaled down if the
// sum of Q·k·A would fold the surface through itself.
export function syncSpectrum(waves, params) {
  const sea = params.seaState;
  const heightMul = params.waveHeight * lerp(0.42, 1.38, sea);
  const peakMul = params.peakedness * lerp(0.72, 1.18, sea);
  const spacing = params.waveSpacing;
  const wind = params.wind;

  const built = SPECTRUM.map((spec) => {
    const L = spec.L * spacing;
    const k = TAU / L;
    const omega = Math.sqrt(GRAVITY * k);
    const amp = (spec.ka / k) * heightMul;
    const q = Math.min(1, spec.q * peakMul);
    const angle = spec.angle + wind;
    return { amp, k, omega, q, dx: Math.cos(angle), dz: Math.sin(angle), qka: q * k * amp };
  });

  const sum = built.reduce((acc, wave) => acc + wave.qka, 0);
  const limit = sum > 0.9 ? 0.9 / sum : 1;

  built.forEach((wave, index) => {
    const slot = waves[index];
    slot.amp.value = wave.amp;
    slot.k.value = wave.k;
    slot.omega.value = wave.omega;
    slot.q.value = wave.q * limit;
    slot.dx.value = wave.dx;
    slot.dz.value = wave.dz;
  });
}

// Analytic Gerstner sum. `rest` is the undisplaced world xz (vec2).
// Returns displacement, an upward normal, the surface Jacobian (foam when it
// drops), and horizontal orbital velocity for foam advection.
export function evaluateGerstner(rest, waves, time, curlAmount) {
  const x = rest.x;
  const z = rest.y;

  const dx = float(0).toVar();
  const dy = float(0).toVar();
  const dz = float(0).toVar();
  const tx = float(1).toVar();
  const ty = float(0).toVar();
  const tz = float(0).toVar();
  const bx = float(0).toVar();
  const by = float(0).toVar();
  const bz = float(1).toVar();
  const jxx = float(1).toVar();
  const jzz = float(1).toVar();
  const jxz = float(0).toVar();
  const vx = float(0).toVar();
  const vz = float(0).toVar();

  for (let i = 0; i < waves.length; i++) {
    const wave = waves[i];
    const spatial = wave.k.mul(wave.dx.mul(x).add(wave.dz.mul(z))).div(TAU);
    const temporal = wave.omega.mul(time).div(TAU);
    const phase = fract(spatial.sub(temporal)).mul(TAU);
    const s = sin(phase);
    const c = cos(phase);

    const kA = wave.k.mul(wave.amp);
    const QkA = wave.q.mul(kA);

    dx.addAssign(wave.q.mul(wave.amp).mul(wave.dx).mul(c));
    dy.addAssign(wave.amp.mul(s));
    dz.addAssign(wave.q.mul(wave.amp).mul(wave.dz).mul(c));

    const dHxx = QkA.mul(wave.dx).mul(wave.dx).mul(s).negate();
    const dHxz = QkA.mul(wave.dx).mul(wave.dz).mul(s).negate();
    const dHzx = QkA.mul(wave.dz).mul(wave.dx).mul(s).negate();
    const dHzz = QkA.mul(wave.dz).mul(wave.dz).mul(s).negate();
    const dHyx = kA.mul(wave.dx).mul(c);
    const dHyz = kA.mul(wave.dz).mul(c);

    tx.addAssign(dHxx);
    ty.addAssign(dHyx);
    tz.addAssign(dHzx);
    bx.addAssign(dHxz);
    by.addAssign(dHyz);
    bz.addAssign(dHzz);

    jxx.addAssign(dHxx);
    jzz.addAssign(dHzz);
    jxz.addAssign(dHxz);

    // d(cos θ)/dt = ω sin θ, with θ = k·x − ωt.
    vx.addAssign(wave.q.mul(wave.amp).mul(wave.dx).mul(wave.omega).mul(s));
    vz.addAssign(wave.q.mul(wave.amp).mul(wave.dz).mul(wave.omega).mul(s));

    // Lip curl on the two longest swells. The cube of the positive sine parks
    // the extra shove on the crest, and the derivative keeps the normal honest.
    if (i < 2) {
      const crest = max(s, float(0)).pow(3);
      const curl = curlAmount.mul(wave.amp).mul(crest);
      dx.addAssign(wave.dx.mul(curl));
      dz.addAssign(wave.dz.mul(curl));

      const dCrestDx = max(s, float(0)).pow(2).mul(3).mul(c).mul(wave.k).mul(wave.dx);
      const dCrestDz = max(s, float(0)).pow(2).mul(3).mul(c).mul(wave.k).mul(wave.dz);
      const curlK = curlAmount.mul(wave.amp);
      tx.addAssign(wave.dx.mul(curlK).mul(dCrestDx));
      tz.addAssign(wave.dz.mul(curlK).mul(dCrestDx));
      bx.addAssign(wave.dx.mul(curlK).mul(dCrestDz));
      bz.addAssign(wave.dz.mul(curlK).mul(dCrestDz));
    }
  }

  const tangent = vec3(tx, ty, tz);
  const binormal = vec3(bx, by, bz);
  // cross(dP/dz, dP/dx) points up on a flat surface. cross(tangent, binormal) points down.
  let normal = normalize(cross(binormal, tangent));
  normal = normal.y.lessThan(0).select(normal.negate(), normal);

  const jacobian = jxx.mul(jzz).sub(jxz.mul(jxz));

  return { dx, dy, dz, normal, jacobian, velocity: vec2(vx, vz) };
}
