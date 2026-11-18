// Character card shading for MINCEMEAT. Cards are lit by the REAL scene lights (directional, point, spot, hemisphere,
// ambient), so a teal morgue lamp, a sodium streetlamp or a red enemy lamp colours them like the world, with no
// emissive "pasted-on" look. A flat billboard would go black whenever the key sits behind or beside it, so every direct
// light uses a WRAPPED term against the card normal (front 1.0, side ~.62, back floor .25). The drawing already carries
// its painted crescent; on top the shader adds a broad screen-space side ramp darker away from the light-weighted
// direction (lighting.md 9.2 idea, here driven by all lights, not only the sun).
// Exposure: same as a plain MeshLambertMaterial of the same albedo facing the light (three's units), times uCardGain.
// The lighting agent tunes the shared CARD_K uniforms (gain / lift / ramp) per preset if needed.
import * as THREE from "three";

/** shared uniforms: uCardGain overall exposure, uCardLift self-light floor (fraction of albedo), uCardRamp side ramp depth */
export const CARD_K = {
  uCardGain: { value: 1.0 },
  uCardLift: { value: 0.05 },
  uCardRamp: { value: 0.16 },
  uCardBack: { value: 0.25 },
};
export const setCardLook = (o: { gain?: number; lift?: number; ramp?: number; back?: number }) => {
  if (o.gain !== undefined) CARD_K.uCardGain.value = o.gain;
  if (o.lift !== undefined) CARD_K.uCardLift.value = o.lift;
  if (o.ramp !== undefined) CARD_K.uCardRamp.value = o.ramp;
  if (o.back !== undefined) CARD_K.uCardBack.value = o.back;
};

const DECL = /* glsl */ `#include <common>
uniform float uCardGain; uniform float uCardLift; uniform float uCardRamp; uniform float uCardBack;
float gCardSide = 0.0; float gCardTot = 0.0;
float cardWrap( vec3 N, vec3 L ) { return clamp( 0.62 + 0.38 * dot( N, L ), uCardBack, 1.0 ); }
`;
const DIRECT_OLD = "float dotNL = saturate( dot( geometryNormal, directLight.direction ) );";
const DIRECT_NEW = /* glsl */ `float dotNL = cardWrap( geometryNormal, directLight.direction );
	{ float lw = dot( directLight.color, vec3( 0.2126, 0.7152, 0.0722 ) ) * dotNL; gCardSide += directLight.direction.x * lw; gCardTot += lw; }`;
const OUT_OLD = "vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;";
const OUT_NEW = /* glsl */ `
vec3 cardLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
float sideDir = clamp( 2.5 * gCardSide / max( gCardTot, 1e-4 ), -1.0, 1.0 );           // + = light from screen right
float uuC = ( vMapUv.x - 0.5 ) * 2.0 * sign( dFdx( vMapUv.x ) + 1e-7 );                // -1 .. 1 screen left .. right
float rampC = 1.0 - uCardRamp * abs( sideDir ) * smoothstep( -0.2, 1.0, -uuC * sign( sideDir ) );
vec3 outgoingLight = ( cardLight * rampC * uCardGain + uCardLift * diffuseColor.rgb ) + totalEmissiveRadiance;
`;

/** MeshLambertMaterial -> lit character card (wrapped real lights + side ramp, no emissive). */
export function cardShade(m: THREE.MeshLambertMaterial) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CARD_K);
    let fs = sh.fragmentShader.replace("#include <common>", DECL);
    fs = fs.replace("#include <lights_lambert_pars_fragment>", THREE.ShaderChunk.lights_lambert_pars_fragment.replace(DIRECT_OLD, DIRECT_NEW));
    fs = fs.replace(OUT_OLD, OUT_NEW);
    sh.fragmentShader = fs;
  };
  m.customProgramCacheKey = () => "mmCard2";
  return m;
}
if (!THREE.ShaderChunk.lights_lambert_pars_fragment.includes(DIRECT_OLD)) console.warn("cardshade: three lambert chunk changed");

/** ground contact blob: multiplies what is already drawn (the ground); drawn after the ground and before the cards */
export const blobMaterial = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
});
