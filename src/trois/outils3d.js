// Outils partagés par toutes les scènes 3D : bois calculé dans la masse, formes arrondies, halo.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const { clamp, lerp } = T.MathUtils
export const doux = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

export const BRUIT = `
varying vec3 vObj;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bruit(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
export const VOBJ = (s) => { s.vertexShader = 'varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;') }

// Bois plein : les cernes sont calculés dans la masse. Le fil court sur les faces et les
// anneaux apparaissent en bout. axe : sens du fil (x, y ou z).
export function bois({ clair, fonce, graine, axe = 'y', rugosite = 0.6, echelle = 3.4, joints = 0 }) {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: rugosite })
  const q = { x: 'vObj.xyz', y: 'vObj.yzx', z: 'vObj.zxy' }[axe]
  m.onBeforeCompile = (s) => {
    s.uniforms.uA = { value: new T.Color(clair) }; s.uniforms.uB = { value: new T.Color(fonce) }; s.uniforms.uS = { value: graine }
    VOBJ(s)
    s.fragmentShader = `uniform vec3 uA,uB;uniform float uS;${BRUIT}\n` + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 q=${q}*${echelle.toFixed(2)}+vec3(uS*7.,0.,0.);
      ${joints ? `float lame=floor(${q}.z/${joints.toFixed(2)}); q.y+=lame*1.7; q.x+=lame*3.1;` : ''}
      vec2 c=vec2(q.y+2.6+sin(uS*5.)*.8,q.z-3.4+cos(uS*3.)*.9);
      float r=length(c)+.22*bruit(vec3(q.x*.28,q.y*.5,q.z*.5)+uS)+.03*bruit(vec3(q.x*.9,q.y*3.,q.z*3.));
      float an=fract(r*3.1); float cerne=smoothstep(.15,.92,an)*(1.-smoothstep(.92,1.,an));
      float fibre=bruit(vec3(q.x*1.6,q.y*34.,q.z*34.));
      diffuseColor.rgb=mix(uA,uB,cerne*.6+(fibre-.5)*.2);
      ${joints ? `diffuseColor.rgb*=1.-.5*(1.-smoothstep(.0,.03,abs(fract(${q}.z/${joints.toFixed(2)}+.5)-.5)));` : ''}`)
  }
  m.customProgramCacheKey = () => `bois${axe}${echelle}${joints}`
  return m
}

export const pave = (l, h, p, x = 0, y = 0, z = 0, r = 0.025) => new RoundedBoxGeometry(l, h, p, 2, r).translate(x, y, z)
export const fusion = (g) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x)))

export function halo() { // lueur ambre autour de la lampe allumée
  const c = document.createElement('canvas'); c.width = c.height = 256
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(242,165,65,.6)'); g.addColorStop(0.35, 'rgba(225,120,45,.26)'); g.addColorStop(0.7, 'rgba(190,80,30,.07)'); g.addColorStop(1, 'rgba(160,60,20,0)')
  x.fillStyle = g; x.fillRect(0, 0, 256, 256)
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); s.renderOrder = -2
  return s
}
