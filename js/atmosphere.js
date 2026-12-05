import { Color, Vector3 } from 'three/webgpu';

const dayZenith = new Color();
const dayHorizon = new Color();
const nightZenith = new Color('#070c16');
const nightHorizon = new Color('#1a2940');
const sunsetHorizon = new Color('#f0b48a');
const sunsetZenith = new Color('#243864');
const zenith = new Color();
const horizon = new Color();
const sun = new Vector3();
const moon = new Vector3();
const cloudTint = new Vector3();
const sunsetSun = new Vector3(1, 0.55, 0.28);
const whiteSun = new Vector3(1, 0.97, 0.9);
const nightCloud = new Vector3(0.55, 0.62, 0.72);
const overcastCloud = new Vector3(0.78, 0.8, 0.79);

export function sunElevation(timeOfDay) {
  return Math.sin(timeOfDay * Math.PI) * 1.15 - 0.22;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let delta = (b - a) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return a + delta * t;
}

// Sun azimuth follows the camera when backlight is high, so the glitter path
// stays in frame while orbiting. Elevation comes only from time of day.
export function updateAtmosphere(params, camera, target, u) {
  const elevation = sunElevation(params.timeOfDay);
  const forward = {
    x: target.x - camera.position.x,
    y: 0,
    z: target.z - camera.position.z
  };
  const viewAzimuth = Math.atan2(forward.x, forward.z);
  const baseAzimuth = Math.PI + 0.22;
  const azimuth = lerpAngle(baseAzimuth, viewAzimuth, params.backlight);
  const cosElev = Math.cos(elevation);
  sun.set(Math.sin(azimuth) * cosElev, Math.sin(elevation), Math.cos(azimuth) * cosElev);
  u.sunDir.value.copy(sun);

  const night = smoothstep(0.16, -0.04, elevation);
  u.night.value = night;

  const moonElevation = Math.max(0.38, -elevation * 0.35 + 0.25);
  const moonAzimuth = azimuth + Math.PI * 0.97;
  const moonCos = Math.cos(moonElevation);
  u.moonDir.value.set(
    Math.sin(moonAzimuth) * moonCos,
    Math.sin(moonElevation),
    Math.cos(moonAzimuth) * moonCos
  );

  const sunset = smoothstep(0.0, 0.07, elevation) * (1 - smoothstep(0.1, 0.3, elevation));
  dayZenith.set(params.zenith);
  dayHorizon.set(params.horizon);
  zenith.copy(dayZenith).lerp(nightZenith, night);
  horizon.copy(dayHorizon).lerp(nightHorizon, night);
  horizon.lerp(sunsetHorizon, sunset);
  zenith.lerp(sunsetZenith, sunset * 0.7);
  u.zenith.value.copy(zenith);
  u.horizon.value.copy(horizon);

  const day = smoothstep(-0.02, 0.2, elevation);
  sun.copy(whiteSun);
  if (sunset > 0) sun.lerp(sunsetSun, sunset);
  sun.multiplyScalar(lerp(0.08, 1.45, day) + sunset * 0.35);
  u.sunColor.value.copy(sun);

  moon.set(0.72, 0.82, 1).multiplyScalar(0.25 + night * 2.4);
  u.moonColor.value.copy(moon);

  cloudTint.set(0.93, 0.95, 0.97).lerp(nightCloud, night * 0.35);
  if (params.cloud > 0.75) cloudTint.lerp(overcastCloud, 0.45);
  u.cloudTint.value.copy(cloudTint);
  u.cloudCover.value = params.cloud;

  u.wind.value.set(Math.cos(params.wind), Math.sin(params.wind));
  u.curl.value = params.crestCurl;
  u.glitterStrength.value = params.glitterStrength;
  u.glitterSharpness.value = params.glitterSharpness;
  u.waveShadow.value = params.waveShadow;
  u.shallowBrightness.value = params.shallowBrightness;
  u.whitecaps.value = params.whitecaps;
  u.foamScale.value = params.foamScale;
  u.foamLifetime.value = Math.max(0.6, params.foamLifetime);
  u.foamExpansion.value = params.foamExpansion;
  u.foamDetail.value = params.foamDetail;
  u.foamShadow.value = params.foamShadow;
  u.rippleFoam.value = params.rippleFoam;
  u.sea.value.set(params.seaColor);
  u.shallow.value.set(params.shallowColor);
  u.capillary.value = lerp(0.6, 1.45, params.seaState) * (0.55 + params.glitterStrength * 0.4);
}
