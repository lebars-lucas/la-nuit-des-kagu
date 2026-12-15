// Le bol cassé. Chaque éclat est une copie du bol dont le shader ne garde
// qu'une cellule de Voronoï ; les lignes d'or suivent les frontières.
import * as T from 'three'

const PROFIL_BOL = [[0, -0.36], [0.2, -0.36], [0.215, -0.4], [0.25, -0.4], [0.255, -0.33], [0.4, -0.24], [0.56, -0.06], [0.645, 0.14], [0.68, 0.34], [0.672, 0.36], [0.65, 0.34], [0.612, 0.14], [0.525, -0.04], [0.37, -0.2], [0.2, -0.28], [0, -0.295]]
const bolGeo = (seg = 96) => {
  const c = new T.SplineCurve(PROFIL_BOL.map(([x, y]) => new T.Vector2(x, y)))
  const pts = c.getPoints(90); pts.forEach((p) => (p.x = Math.max(0, p.x)))
  return new T.LatheGeometry(pts, seg)
}
function ombre(l, p) {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(10,3,2,.75)'); g.addColorStop(0.5, 'rgba(10,3,2,.35)'); g.addColorStop(1, 'rgba(10,3,2,0)')
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  return new T.Mesh(new T.PlaneGeometry(l, p), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })).rotateX(-Math.PI / 2)
}

const GRAINES = [[0.42, 0.22, 0.5], [-0.5, 0.2, 0.42], [-0.02, -0.12, 0.6], [0.62, 0.05, -0.2], [-0.58, 0.0, -0.3], [0.1, 0.2, -0.64], [0.06, -0.4, 0.02]].map((v) => new T.Vector3(...v))
const DEPARTS = [[0.95, 0.5, 0.5, 0.9], [-1.05, 0.42, 0.45, -1.1], [-0.12, -0.42, 0.95, 0.7], [1.2, -0.2, -0.2, -0.8], [-1.25, -0.28, -0.25, 1.2], [0.28, 0.75, -0.8, 1], [0.02, -0.62, 0.1, -0.5]]

export class Kintsugi extends T.Group {
  constructor() {
    super()
    const geo = bolGeo(160)
    this.or = { value: 0 }
    this.eclats = GRAINES.map((g, id) => {
      const m = new T.MeshPhysicalMaterial({ color: '#8fa096', roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18, side: T.DoubleSide })
      m.onBeforeCompile = (s) => {
        s.uniforms.uGr = { value: GRAINES }; s.uniforms.uId = { value: id }; s.uniforms.uOr = this.or
        s.vertexShader = 'varying vec3 vObj;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj=position;')
        s.fragmentShader = 'varying vec3 vObj;uniform vec3 uGr[7];uniform int uId;uniform float uOr;\n' + s.fragmentShader
          .replace('#include <color_fragment>', `#include <color_fragment>
            vec3 pj=vObj+.028*vec3(sin(vObj.y*17.+vObj.z*9.),sin(vObj.x*15.+vObj.z*11.),sin(vObj.x*13.+vObj.y*19.))+.011*sin(vObj.yzx*47.);
            int pr=0;float dm=1e9;for(int i=0;i<7;i++){float d=distance(pj,uGr[i]);if(d<dm){dm=d;pr=i;}}
            if(pr!=uId)discard;
            float br=1e9;for(int j=0;j<7;j++){if(j==pr)continue;br=min(br,dot(.5*(uGr[pr]+uGr[j])-pj,normalize(uGr[j]-uGr[pr])));}
            float av=smoothstep(0.,.14,uOr*1.35-(.5+.5*sin(atan(vObj.z,vObj.x)*1.+1.2))*.75-(vObj.y+.4)*.45);
            float filet=(1.-smoothstep(.0105,.0145,br+.003*sin(vObj.x*31.+vObj.y*23.)))*av;
            float tour=smoothstep(.35,.9,sin(vObj.y*95.))*.05;
            diffuseColor.rgb*=1.-tour;
            vec2 mu=vec2(atan(vObj.z,vObj.x)*13.,vObj.y*26.),mi=floor(mu);vec2 mh=fract(sin(vec2(dot(mi,vec2(127.1,311.7)),dot(mi,vec2(269.5,183.3))))*43758.5);
            diffuseColor.rgb*=1.-.5*step(.72,fract(mh.x*7.3))*(1.-smoothstep(.02,.1*mh.y+.04,distance(fract(mu),.25+.5*mh)));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.12,.07),smoothstep(.325,.352,vObj.y)*.75);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.30,.19),smoothstep(-.235,-.25,vObj.y));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.66,.2),filet);`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.3,filet);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.75,filet);')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.95,.5,.1)*filet*.55;')
      }
      const e = new T.Mesh(geo, m)
      this.add(e)
      return e
    })
    this.ombre = ombre(2.1, 1.4); this.ombre.position.y = -0.42
    this.add(this.ombre)
    this.rotation.x = 0.42
    this.progres(0)
  }
  // p : 0 = en morceaux, 0,65 = recollé, 1 = lignes d'or complètes
  progres(p) {
    this.p = p
    this.eclats.forEach((e, i) => {
      const a = T.MathUtils.clamp((p - i * 0.035) / 0.42, 0, 1), k = 1 - a * a * (3 - 2 * a)
      const [x, y, z, r] = DEPARTS[i]
      e.position.set(x * k * 0.52, y * k * 0.5, z * k * 0.52)
      e.rotation.set(r * k * 0.8, r * k * 0.5, -r * k * 0.7)
    })
    this.or.value = T.MathUtils.clamp((p - 0.62) / 0.33, 0, 1)
    this.ombre.material.opacity = 0.15 + 0.4 * T.MathUtils.clamp(p / 0.6, 0, 1)
  }
}
