// LE NUANCIER : cinq échantillons de matière tenus par une même corde, comme un nuancier de designer.
// Fermé, c'est un paquet. Il s'ouvre en éventail, puis chaque échantillon se lève, se retourne,
// se montre, et reprend sa place dans le jeu.
//   ouvert : l'éventail s'ouvre ou non     actif : 0 à 4, l'échantillon présenté
import * as T from 'three'
import { couleurs, trois as R } from '../reglages.js'
import { clamp, lerp, doux, BRUIT, VOBJ, bois, pave, fusion } from './outils3d.js'

const L = 2.4, H = 3.3 // format commun à tous les échantillons

// Plaque aux coins ronds, percée en bas pour la corde
function plaque(e = 0.2, r = 0.13, biseau = 0.035) {
  const f = new T.Shape(), x = L / 2 - biseau, y = H / 2 - biseau
  f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.quadraticCurveTo(x, -y, x, -y + r); f.lineTo(x, y - r); f.quadraticCurveTo(x, y, x - r, y); f.lineTo(-x + r, y); f.quadraticCurveTo(-x, y, -x, y - r); f.lineTo(-x, -y + r); f.quadraticCurveTo(-x, -y, -x + r, -y)
  f.holes.push(new T.Path().absarc(0, -H / 2 + 0.24, 0.085, 0, Math.PI * 2, true))
  return new T.ExtrudeGeometry(f, { depth: e - 2 * biseau, bevelEnabled: true, bevelThickness: biseau, bevelSize: biseau, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -e / 2 + biseau)
}
const physique = (p, corps, cle) => {
  const m = new T.MeshPhysicalMaterial(p)
  m.onBeforeCompile = (s) => { VOBJ(s); s.fragmentShader = BRUIT + corps(s.fragmentShader) }
  m.customProgramCacheKey = () => cle
  return m
}

// 1. Hinoki : bois massif, rainuré d'un côté comme une pièce d'assemblage
function hinoki() {
  const g = new T.Group(), m = bois({ clair: '#d3a76d', fonce: '#935f2d', graine: 2.2, axe: 'y', echelle: 2.7, rugosite: 0.52 })
  g.add(new T.Mesh(plaque(0.26, 0.05, 0.025), m))
  return g
}

// 2. Bambou : vraies lames tressées, dessus, dessous
function bambou() {
  const g = new T.Group(), A = 0.042, pas = 0.262
  const lame = (long, larg, sens, dec) => {
    const b = new T.BoxGeometry(sens ? long : larg, sens ? larg : long, 0.022, sens ? 90 : 3, sens ? 3 : 90, 1), p = b.attributes.position
    for (let i = 0; i < p.count; i++) { const u = sens ? p.getX(i) : p.getY(i), v = sens ? p.getY(i) : p.getX(i), c = Math.cos((u / pas) * Math.PI + dec * Math.PI); p.setZ(i, p.getZ(i) + (sens ? -1 : 1) * A * Math.sign(c) * Math.abs(c) ** 0.6 - 0.1 * v * v) }
    b.computeVertexNormals(); return b
  }
  const h = H - 0.62, ny = Math.floor(h / pas), nx = Math.floor((L - 0.16) / pas), V = [], Z = []
  for (let i = 0; i < nx; i++) V.push(lame(h, pas * 0.9, 0, i + 1).translate((i - (nx - 1) / 2) * pas, 0.24, 0))
  for (let j = 0; j < ny; j++) Z.push(lame(L - 0.1, pas * 0.9, 1, j + 1).translate(0, 0.24 + (j - (ny - 1) / 2) * pas, 0))
  const mat = (axe) => {
    const m = new T.MeshStandardMaterial({ roughness: 0.46 }), q = axe === 'x' ? 'vObj.xyz' : 'vObj.yxz'
    m.onBeforeCompile = (s) => { VOBJ(s); s.fragmentShader = BRUIT + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 q=${q}; float brin=floor((q.y+8.)/${pas.toFixed(3)}+${axe === 'x' ? '.5' : '0.'});
      float fi=bruit(vec3(q.x*1.2,q.y*95.,brin)); float ton=bruit(vec3(brin*7.3,2.,4.));
      float noeud=1.-smoothstep(.0,.02,abs(fract(q.x*.42+ton*3.)-.5));
      diffuseColor.rgb=mix(vec3(.74,.50,.21),vec3(.50,.30,.10),fi*.55+ton*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.16,.05),noeud*.6);`) }
    m.customProgramCacheKey = () => 'bambou' + axe
    return m
  }
  g.add(new T.Mesh(fusion(V), mat('y')), new T.Mesh(fusion(Z), mat('x')))
  // Cadre en hinoki : il tient le tressage et porte le trou de la corde
  const c = bois({ clair: '#d9b27c', fonce: '#a06c38', graine: 7, axe: 'y', echelle: 2.4 }), t = bois({ clair: '#d9b27c', fonce: '#a06c38', graine: 9, axe: 'x', echelle: 2.4 })
  g.add(new T.Mesh(fusion([pave(0.11, H, 0.2, -L / 2 + 0.055, 0, 0, 0.02), pave(0.11, H, 0.2, L / 2 - 0.055, 0, 0, 0.02)]), c), new T.Mesh(fusion([pave(L - 0.2, 0.11, 0.18, 0, H / 2 - 0.055, 0, 0.02), pave(L - 0.2, 0.44, 0.18, 0, -H / 2 + 0.22, 0, 0.02)]), t))
  const trou = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.21, 24).rotateX(Math.PI / 2).translate(0, -H / 2 + 0.24, 0), new T.MeshStandardMaterial({ color: '#2a1a10', roughness: 1 })); g.add(trou)
  return g
}

// 3. Washi : trois feuilles à bords frangés, éclairées par derrière
function washi(feu) {
  const g = new T.Group(), carte = new T.TextureLoader().load('./assets/matieres/washi.webp'); carte.colorSpace = T.SRGBColorSpace; carte.anisotropy = 8
  for (let k = 0; k < 3; k++) {
    const p = new T.PlaneGeometry(L * (1 - k * 0.02), H * (1 - k * 0.015), 48, 64), a = p.attributes.position
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), coin = Math.max(0, (x + y * 0.75) / 2.2 - 0.62)
      a.setZ(i, 0.05 * Math.sin(x * 1.9 + k * 2) * Math.cos(y * 1.2 + k) + coin * coin * 1.9 * (1 - k * 0.45) - k * 0.07)
    }
    p.computeVertexNormals()
    const m = new T.MeshStandardMaterial({ map: carte, color: '#f5ecdb', roughness: 0.95, side: T.DoubleSide, emissive: couleurs.lueur })
    m.onBeforeCompile = (s) => {
      s.uniforms.uFeu = feu; VOBJ(s)
      s.fragmentShader = 'uniform float uFeu;' + BRUIT + s.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec2 b=vec2(${(L / 2).toFixed(2)},${(H / 2).toFixed(2)})-abs(vObj.xy);
          float frange=.03+.03*bruit(vec3(vObj.xy*5.,${k}.))+.022*bruit(vec3(vObj.xy*46.,${k}.));
          if(min(b.x,b.y)<frange)discard;
          float nu=bruit(vec3(vObj.xy*2.2,${k + 3}.)); diffuseColor.rgb=pow(diffuseColor.rgb,vec3(1.25))*(1.+.12*nu)*(1.-.42*uFeu);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float dl=length(vObj.xy*vec2(.8,.62)-vec2(.1,.12));
          totalEmissiveRadiance=mix(vec3(1.,.5,.15),vec3(.55,.12,.015),smoothstep(0.,1.35,dl))*(1.-.66*smoothstep(0.,1.4,dl))*(.3+1.9*pow(dot(diffuseColor.rgb,vec3(.5)),1.4))*uFeu;`)
    }
    m.customProgramCacheKey = () => 'feuille' + k
    g.add(new T.Mesh(p, m))
  }
  return g
}

// 4. Urushi : laque rouge profonde, semis de poudre d'or (nashiji)
function urushi() {
  return new T.Group().add(new T.Mesh(plaque(0.2, 0.2, 0.075), physique({ color: '#7d0e08', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.025, envMapIntensity: 0.36 }, (f) => f
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 c=vObj.xy*62.; vec2 ci=floor(c); vec2 al=fract(sin(vec2(dot(ci,vec2(127.1,311.7)),dot(ci,vec2(269.5,183.3))))*43758.5);
      float bande=smoothstep(.35,-1.5,vObj.y+.55*sin(vObj.x*1.35+.7)+.25*bruit(vec3(vObj.xy*2.,1.)));
      float or1=step(1.-.5*bande*bande,al.x)*(1.-smoothstep(.12,.42,distance(fract(c),.3+.4*al)));
      diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.3*bruit(vec3(vObj.xy*.8,3.))),vec3(.95,.60,.17),or1);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,or1);')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.9,or1);'), 'urushi')))
}

// 5. Céramique : émail céladon qui coule et s'arrête sur la terre nue
function ceramique() {
  return new T.Group().add(new T.Mesh(plaque(0.24, 0.16, 0.07), physique({ color: '#9fb0a3', roughness: 0.2, envMapIntensity: 0.26 }, (f) => f
    .replace('#include <color_fragment>', `#include <color_fragment>
      float bordE=-.98+.06*sin(vObj.x*2.1+.6)-.2*pow(.5+.5*sin(vObj.x*5.3+1.2),5.)+.05*bruit(vec3(vObj.x*8.,2.,1.)); float em=smoothstep(bordE-.012,bordE+.012,vObj.y);
      float epais=smoothstep(bordE+.5,bordE,vObj.y);
      float tour=.5+.5*sin(vObj.y*21.+.8*bruit(vec3(vObj.xy*1.4,3.)));
      vec3 emc=mix(vec3(.20,.29,.25),vec3(.37,.46,.39),bruit(vec3(vObj.xy*1.1,5.))*.7+tour*.12); emc=mix(emc,vec3(.07,.15,.14),epais*.8);
      vec2 mu=vObj.xy*15.,mi=floor(mu);vec2 mh=fract(sin(vec2(dot(mi,vec2(127.1,311.7)),dot(mi,vec2(269.5,183.3))))*43758.5);
      emc*=1.-.6*step(.7,fract(mh.x*7.3))*(1.-smoothstep(.02,.07*mh.y+.03,distance(fract(mu),.25+.5*mh)));
      vec3 terre=mix(vec3(.17,.075,.04),vec3(.30,.15,.085),bruit(vec3(vObj.xy*vec2(5.,26.),2.)));
      diffuseColor.rgb=mix(terre,emc,em); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.54,.43),(1.-smoothstep(.0,.026,abs(vObj.y-bordE-.015)))*.6);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.92,roughnessFactor,em);')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal=normalize(normal+vec3(0.,cos(vObj.y*21.)*.035*em+(bruit(vec3(vObj.xy*vec2(9.,40.),4.))-.5)*.22*(1.-em),0.));`), 'ceramique')))
}

function ombre() {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 64)
  g.addColorStop(0, 'rgba(28,18,12,.5)'); g.addColorStop(0.55, 'rgba(28,18,12,.17)'); g.addColorStop(1, 'rgba(28,18,12,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  const s = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); s.renderOrder = -1
  return s
}

export class Echantillons extends T.Group {
  constructor(env) {
    super()
    this.feu = { value: 0 }
    this.cartes = [hinoki(), bambou(), washi(this.feu), urushi(), ceramique()]
    this.cartes.forEach((c) => { c.traverse((o) => { o.castShadow = o.receiveShadow = true; if (o.material?.isMeshPhysicalMaterial) o.material.envMap = env }); this.add(c) })
    // La corde rouge qui réunit le jeu
    const corde = new T.CatmullRomCurve3([[0, 0, 0.75], [0.16, 0.1, 0.4], [0.02, 0.02, 0], [-0.16, 0.1, -0.4], [0, 0, -0.75], [0.1, -0.34, -0.2], [0, -0.42, 0.3]].map((p) => new T.Vector3(...p)), true)
    this.corde = new T.Mesh(new T.TubeGeometry(corde, 80, 0.034, 8, true), new T.MeshStandardMaterial({ color: '#b3271a', roughness: 0.85 })); this.add(this.corde)
    this.ombre = ombre(); this.add(this.ombre)
    this.contre = new T.PointLight('#ffd9a0', 0, 0, 1.3); this.add(this.contre)
    this._p = new T.Vector3(); this._q = new T.Quaternion(); this._e = new T.Euler(); this.sx = this.sy = 0
  }

  oublier() { this.ouv = 0; this.cartes.forEach((c) => (c.w = 0)) } // remet le jeu fermé, après le préchauffage

  vivre({ t, dt, actif, ouvert, l, h, souris, reduit }) {
    const f = reduit ? 0 : 1, etroit = l < h * 0.9, va = (a, b, v) => (reduit ? b : a + (b - a) * (1 - Math.exp(-v * dt)))
    this.sx = va(this.sx, f * souris.x, 3); this.sy = va(this.sy, f * souris.y, 3)
    const ouv = (this.ouv = va(this.ouv || 0, ouvert ? 1 : 0, 2.6))
    const x0 = etroit ? 0 : l * 0.13, y0 = etroit ? h * 0.075 : h * 0.06
    const ka = etroit ? Math.min((h * 0.4) / H, (l * 0.56) / L) : (h * 0.6) / H, kf = ka * (etroit ? 0.62 : 0.66)
    const pivot = this._p.set(x0, -h / 2 - H * kf * (etroit ? 1.12 : 0.46) - (1 - ouv) * h * 0.4, -1.5).clone()
    let montre = 0
    this.cartes.forEach((c, i) => {
      const monte = i === actif && ouv > 0.45
      c.w = va(c.w || 0, monte ? 1 : 0, monte ? 4.6 : 6.5) // elle monte posément, elle redescend plus vite
      const w = doux(c.w), ang = (2 - i) * 0.21 * doux(ouv, 0.25, 1), r = H * 0.5 - 0.24, retour = (1 - w) * w * 4
      const px = pivot.x - Math.sin(ang) * r * kf, py = pivot.y + Math.cos(ang) * r * kf, pz = pivot.z + (2 - i) * 0.34 * kf
      c.position.set(lerp(px, x0 + this.sx * 0.08, w) + retour * l * 0.03 * (monte ? 1 : -1), lerp(py, y0 + f * Math.sin(t * 0.7 + i) * 0.035 - this.sy * 0.05, w), lerp(pz, monte ? 1.6 : 0.6, doux(w, 0, 0.6)))
      c.scale.setScalar(lerp(kf, ka, w))
      // elle se retourne à mi-course, puis se balance lentement et suit un peu la souris
      c.rotation.set(lerp(-0.1, 0.06 + this.sy * 0.1, w), w * (-0.2 + f * Math.sin(t * 0.45) * 0.16 + this.sx * 0.28) + retour * (monte ? 0.9 : -0.7), lerp(ang, -0.035, w))
      if (i === 3) c.children[0].material.envMapIntensity = 0.08 + 0.28 * w // dans le jeu, la laque ne renvoie presque rien
      if (i === 2) this.feu.value = w * (1 + f * Math.sin(t * 1.3) * R.battement)
      if (w > montre) { montre = w; this.ombre.position.set(c.position.x + ka * 0.16, c.position.y - ka * 0.34, -1.2); this.ombre.scale.set(L * ka * 1.75, H * ka * 1.4, 1) }
    })
    this.ombre.material.opacity = montre * 0.9
    this.corde.position.set(pivot.x, pivot.y, pivot.z); this.corde.scale.setScalar(kf * 1.05)
    this.contre.position.set(x0 - ka * 2.6, y0 + ka * 1.6, 3.4); this.contre.intensity = montre * 9
  }
}
