import {
  Fn,
  uv,
  vec2,
  vec3,
  float,
  fract,
  mix,
  smoothstep,
  saturate,
  normalize,
  cross,
  dot,
  reflect,
  pow,
  max,
  min,
  length,
  exp,
  mx_fractal_noise_float,
  mx_noise_float,
  mx_worley_noise_float,
  varying
} from 'three/tsl';
import { evaluateGerstner } from './gerstner.js';
import { skyRadiance } from './sky.js';

// Project the screen grid onto y = 0. Rays that miss (looking above the
// horizon) are parked on a distant point so the mesh seals the horizon
// instead of covering the sky.
function restPosition(u) {
  const st = uv();
  const ndcX = st.x.mul(2).sub(1);
  const ndcY = st.y.mul(2).sub(1);
  const dir = u.right.mul(ndcX.mul(u.tan.x))
    .add(u.up.mul(ndcY.mul(u.tan.y)))
    .add(u.look);
  const dirN = normalize(dir);
  const origin = u.camPos;
  // Keep the vertical component away from zero so a skyward ray stays finite.
  const safeY = dirN.y.lessThan(0).select(min(dirN.y, float(-0.0003)), max(dirN.y, float(0.0003)));
  const tRaw = origin.y.negate().div(safeY);
  const t = tRaw.clamp(0, u.far);
  const hit = origin.add(dirN.mul(t));
  const horiz = normalize(vec3(dirN.x, float(0), dirN.z).add(vec3(0.0001, 0, 0.0001)));
  const horizon = vec3(origin.x, float(0), origin.z).add(horiz.mul(u.far));
  const pointingDown = dirN.y.lessThan(float(-0.0003));
  const inFront = tRaw.greaterThan(0.05);
  const finite = length(hit.xz.sub(origin.xz)).lessThan(u.far.mul(0.985));
  const good = pointingDown.and(inFront).and(finite);
  return good.select(vec3(hit.x, float(0), hit.z), horizon);
}

function capillary(p, time) {
  const drift = time.mul(0.4);
  const swell = mx_fractal_noise_float(
    vec3(p.x.mul(2.6), p.y.mul(2.6), drift),
    4,
    2.2,
    0.5
  );
  const spark = mx_noise_float(vec3(p.x.mul(12), p.y.mul(12), drift.mul(2.1)));
  return swell.add(spark.mul(0.38));
}

function microNormal(normal, rest, u) {
  const epsilon = float(0.2);
  const h0 = capillary(rest, u.time);
  const hx = capillary(rest.add(vec2(epsilon, 0)), u.time);
  const hz = capillary(rest.add(vec2(0, epsilon)), u.time);
  const slopeX = h0.sub(hx).mul(u.capillary);
  const slopeZ = h0.sub(hz).mul(u.capillary);
  const reference = normal.y.abs().greaterThan(0.94).select(vec3(1, 0, 0), vec3(0, 1, 0));
  const tangent = normalize(cross(reference, normal));
  const bitangent = cross(normal, tangent);
  return normalize(tangent.mul(slopeX).add(bitangent.mul(slopeZ)).add(normal));
}

function foamShade(rest, crestHeight, normal, lightDir, foamTexture, u) {
  const coord = fract(rest.div(u.foamWorld));
  const data = foamTexture.sample(coord);
  const density = data.r;
  const age = data.g;

  const along = u.wind;
  const across = vec2(u.wind.y.negate(), u.wind.x);
  const stretched = vec2(dot(rest, along).mul(0.55), dot(rest, across).mul(1.7)).mul(u.foamScale.mul(0.32));
  const ageShift = age.mul(0.15);
  const detail = u.foamDetail;
  const cells = mx_worley_noise_float(vec3(stretched.mul(detail.mul(1.1)), ageShift), 0.85);
  const cellsFine = mx_worley_noise_float(vec3(stretched.mul(detail.mul(2.6)).add(6.5), ageShift.mul(0.5)), 1);
  const streaks = mx_fractal_noise_float(
    vec3(stretched.x.mul(0.4), stretched.y.mul(1.5), u.time.mul(0.05)),
    3,
    2.1,
    0.55
  );
  // Keep holes in the foam even where the sim density is high, so it stays a
  // broken field of bubbles and streaks instead of a white sheet.
  const lace = smoothstep(float(0.38), float(0.72), cells);
  const fine = smoothstep(float(0.48), float(0.82), cellsFine);
  const streakMask = smoothstep(float(0.15), float(0.7), streaks);
  const pattern = lace.mul(0.5).add(fine.mul(0.28)).add(streakMask.mul(0.22));
  const thick = smoothstep(float(0.25), float(0.8), density);
  const broken = smoothstep(float(0.28), float(0.72), pattern);
  const onCrest = smoothstep(float(0.05), float(0.45), crestHeight);
  const mask = smoothstep(float(0.18), float(0.55), density).mul(broken).mul(onCrest);

  const epsilon = float(0.35);
  const wx = mx_worley_noise_float(vec3(stretched.add(vec2(epsilon, 0)).mul(u.foamDetail), ageShift));
  const wz = mx_worley_noise_float(vec3(stretched.add(vec2(0, epsilon)).mul(u.foamDetail), ageShift));
  const foamSlopeX = cells.sub(wx);
  const foamSlopeZ = cells.sub(wz);
  const reference = normal.y.abs().greaterThan(0.94).select(vec3(1, 0, 0), vec3(0, 1, 0));
  const tangent = normalize(cross(reference, normal));
  const bitangent = cross(normal, tangent);
  const foamNormal = normalize(tangent.mul(foamSlopeX.mul(1.4)).add(bitangent.mul(foamSlopeZ.mul(1.4))).add(normal));
  const lit = saturate(dot(foamNormal, lightDir));
  const foamLight = mix(float(1), lit, u.foamShadow);

  const young = exp(age.negate().mul(0.28));
  const deepFoam = vec3(0.78, 0.84, 0.86);
  const brightFoam = vec3(1.0, 0.99, 0.96);
  let color = mix(deepFoam, brightFoam, thick.mul(young.mul(0.4).add(0.6)));
  color = color.mul(mix(float(0.7), float(1), pattern));
  color = color.mul(foamLight);

  return { mask, color };
}

function shade(rest, waves, foamTexture, u) {
  const wave = evaluateGerstner(rest, waves, u.time, u.curl);
  const world = vec3(rest.x.add(wave.dx), wave.dy, rest.y.add(wave.dz));
  const normal = wave.normal;
  const view = normalize(u.camPos.sub(world));

  const daylight = smoothstep(float(-0.03), float(0.14), u.sunDir.y);
  const lightDir = normalize(mix(u.moonDir, u.sunDir, daylight));
  const lightColor = mix(u.moonColor, u.sunColor, daylight);

  const facing = saturate(dot(normal, view));
  // Keep the mirror from going gray. A pale sky reflection was hiding the water.
  const fresnel = mix(float(0.04), float(0.48), pow(float(1).sub(facing), float(5)));
  const reflectionDir = reflect(view.negate(), normal);
  const skyDir = normalize(vec3(reflectionDir.x, max(reflectionDir.y, float(0.02)), reflectionDir.z));
  const sky = skyRadiance(skyDir, u, 3);
  const reflected = mix(vec3(0.03, 0.14, 0.2), sky, float(0.62));

  const lit = saturate(dot(normal, lightDir));
  const wrap = saturate(lit.mul(0.4).add(0.15));
  const shadow = mix(float(0.18), float(1), mix(float(1), wrap, u.waveShadow));
  const trough = saturate(float(0.02).sub(wave.dy.mul(0.6)));
  const cavity = mix(float(1), float(0.4), trough.mul(u.waveShadow));

  const crest = saturate(wave.dy.mul(0.85).add(0.15));
  const shallow = u.shallow.mul(u.shallowBrightness);
  const tealGate = saturate(crest.mul(0.55).add(lit.mul(0.65))).mul(float(1).sub(fresnel.mul(0.5)));
  const body = mix(u.sea, shallow, tealGate);
  const scatter = shallow.mul(pow(saturate(dot(view, lightDir)), float(1.6))).mul(crest).mul(float(0.55));
  const water = body.mul(shadow).mul(cavity).add(scatter);

  const micro = microNormal(normal, rest, u);
  const sharp = saturate(u.glitterSharpness);
  const glintNormal = normalize(mix(normal, micro, float(0.22).add(sharp.mul(0.78))));
  const halfVector = normalize(lightDir.add(view));
  const power = pow(float(2), mix(float(5.2), float(12.2), sharp));
  const tight = pow(saturate(dot(glintNormal, halfVector)), power);
  const soft = pow(saturate(dot(normal, halfVector)), mix(float(6), float(22), sharp));
  // A wider lane, so the glitter is still obvious if the view is not exactly down-sun.
  const lane = saturate(soft.mul(1.6).add(float(0.08)));
  const glint = tight.mul(14).add(soft.mul(0.9));
  let glitter = lightColor.mul(glint).mul(u.glitterStrength).mul(lane);
  glitter = glitter.mul(mix(float(0.3), float(1), fresnel));
  glitter = glitter.mul(mix(float(0.35), float(1), shadow));

  // Extra teal sitting in the sun path, under the sparkle, not instead of it.
  const inPath = saturate(soft.mul(3.5));
  const pathTeal = shallow.mul(inPath).mul(float(0.55));

  let color = mix(water.add(pathTeal), reflected, fresnel).add(glitter);

  const foam = foamShade(rest, wave.dy, normal, lightDir, foamTexture, u);
  color = mix(color, foam.color, saturate(foam.mask));

  const distance = length(world.xz.sub(u.camPos.xz));
  const hazeAmount = smoothstep(float(90), u.far.mul(0.72), distance);
  const toward = normalize(vec3(world.x.sub(u.camPos.x), float(0.035), world.z.sub(u.camPos.z)));
  const hazeColor = skyRadiance(toward, u, 2);
  return mix(color, hazeColor, hazeAmount);
}

export function createOcean(THREE, waves, foamTexture, u) {
  const rest = restPosition(u);
  const vRest = varying(rest.xz);

  const material = new THREE.MeshBasicNodeMaterial();
  material.side = THREE.DoubleSide;
  material.fog = false;
  // Assignments inside the Gerstner sum need a TSL stack, so both stages are Fn bodies.
  material.positionNode = Fn(() => {
    const displaced = evaluateGerstner(rest.xz, waves, u.time, u.curl);
    return vec3(rest.x.add(displaced.dx), displaced.dy, rest.z.add(displaced.dz));
  })();
  material.colorNode = Fn(() => shade(vRest, waves, foamTexture, u))();

  const geometry = new THREE.PlaneGeometry(2, 2, 320, 200);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.name = 'Ocean';
  return mesh;
}
