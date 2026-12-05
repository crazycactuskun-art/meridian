import {
  Fn,
  vec3,
  float,
  mix,
  smoothstep,
  saturate,
  dot,
  pow,
  max,
  floor,
  fract,
  normalize,
  positionLocal,
  mx_fractal_noise_float
} from 'three/tsl';

// Analytic sky shared by the dome and by water reflections.
// `dir` is a world-space view direction. Octaves let the reflection and the
// haze band spend less on clouds than the dome does.
export function skyRadiance(dir, u, octaves = 4) {
  const lift = smoothstep(float(-0.04), float(0.7), dir.y);
  const base = mix(u.horizon, u.zenith, pow(lift, float(0.62)));

  const sunMu = saturate(dot(dir, u.sunDir));
  const sunHalo = pow(sunMu, float(36)).mul(0.28).add(pow(sunMu, float(280)).mul(1.15));
  const sunDisk = smoothstep(float(0.99935), float(0.99978), sunMu);
  const sun = u.sunColor.mul(sunHalo.add(sunDisk.mul(24))).mul(smoothstep(float(-0.02), float(0.02), dir.y));

  const moonMu = saturate(dot(dir, u.moonDir));
  const moonDisk = smoothstep(float(0.99955), float(0.99986), moonMu);
  const moonHalo = pow(moonMu, float(48)).mul(0.45);
  const moon = u.moonColor.mul(moonDisk.mul(7).add(moonHalo)).mul(u.night);

  const skyUv = dir.xz.div(max(dir.y, float(0.035)).mul(0.5).add(0.14));
  // Fractal perlin is zero-centered, roughly ±1. Threshold the positive lobe
  // so cover 0 is a clear sky and cover 1 is a closed deck.
  const noise = mx_fractal_noise_float(
    vec3(skyUv.x.add(u.time.mul(0.0035)), skyUv.y.mul(0.82), u.time.mul(0.0011)),
    octaves,
    2.04,
    0.55
  );
  const edge = mix(float(0.58), float(-0.25), u.cloudCover);
  const cloud = smoothstep(edge, edge.add(0.42), noise).mul(smoothstep(float(0), float(0.14), dir.y));
  const cloudLight = saturate(dot(normalize(dir), u.sunDir).mul(0.6).add(0.48));
  const cloudColor = mix(u.cloudTint.mul(0.32), u.cloudTint, cloudLight);
  const cloudNight = mix(cloudColor, cloudColor.mul(vec3(0.22, 0.3, 0.46)), u.night);
  const covered = mix(base, cloudNight, cloud.mul(mix(float(0.25), float(1), u.cloudCover)));

  const haze = smoothstep(float(0.2), float(-0.03), dir.y);
  const graded = mix(covered, u.horizon, haze.mul(0.5));

  const cell = floor(dir.mul(280));
  const starSeed = hash21(cell.xy.add(cell.z.mul(0.13)));
  const stars = smoothstep(float(0.993), float(0.9992), starSeed)
    .mul(u.night)
    .mul(float(1).sub(cloud))
    .mul(smoothstep(float(0.02), float(0.25), dir.y));

  return graded.add(sun).add(moon).add(vec3(stars).mul(1.6));
}

function hash21(p) {
  const p3 = fract(vec3(p.x, p.y, p.x).mul(0.1031));
  const mixed = p3.add(dot(p3, p3.yzx.add(33.33)));
  return fract(mixed.x.add(mixed.y).mul(mixed.z));
}

export function createSky(THREE, u) {
  const { Mesh, SphereGeometry, MeshBasicNodeMaterial, BackSide } = THREE;
  const material = new MeshBasicNodeMaterial();
  material.side = BackSide;
  material.depthWrite = false;
  material.fog = false;
  material.colorNode = Fn(() => skyRadiance(normalize(positionLocal), u, 5))();

  const mesh = new Mesh(new SphereGeometry(180, 48, 32), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  mesh.name = 'Sky';
  return mesh;
}
