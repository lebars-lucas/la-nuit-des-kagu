// LES PASSAGES ENTRE SECTIONS. La section du dessous reste fixe, la suivante la recouvre.
// Longueur d'un passage : --passe dans styles/base.css (55svh : un geste suffit).
//   portes : deux cloisons se referment sur la lampe       (idées → matières)
//   lattes : cinq lattes montent l'une après l'autre       (matières → collection)
//   nuit   : le noir descend du haut, comme un rideau      (collection → dix ans)
//   iris   : la lumière des pièces se resserre sur la lampe (pièces → voix)
// Les autres passages sont dans main.js. Pendant qu'elle recouvre, une section porte .couvre (au-dessus de la 3D) ;
// une fois en place elle repasse dessous, et l'ancienne porte .couverte. el._p : avancement, 0 à 1, lu par la 3D.
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const borne = (x) => Math.max(0, Math.min(1, x)), doux = (x) => { x = borne(x); return x * x * (3 - 2 * x) }
const px = (v) => v.toFixed(1)

let sonde
// Longueur d'un passage en pixels ; 0 quand les passages sont coupés (animations réduites, écran très bas)
export function passe() {
  if (!document.documentElement.classList.contains('passages')) return 0
  if (!sonde) { sonde = document.createElement('div'); sonde.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:var(--passe)'; document.body.append(sonde) }
  return sonde.offsetHeight
}

const FORMES = {
  portes(el, p) {
    const a = doux(p) * 50, b = 100 - a
    el.style.setProperty('--porte', `${a.toFixed(3)}%`)
    return `polygon(0 0, ${a}% 0, ${a}% 100%, 0 100%, 0 0, 100% 0, 100% 100%, ${b}% 100%, ${b}% 0, 0 0)`
  },
  lattes(el, p, H, l, total, o) {
    const n = 5, pts = [`0px ${px(total)}px`]
    for (let i = 0; i < n; i++) { const y = px(o + H * (1 - doux((p - i * 0.1) / 0.6))); pts.push(`${px((l * i) / n)}px ${y}px`, `${px((l * (i + 1)) / n)}px ${y}px`) }
    return `polygon(${pts.join(',')}, ${px(l)}px ${px(total)}px)`
  },
  nuit(el, p, H, l, total, o) {
    const creux = Math.sin(p * Math.PI) * H * 0.2, y = o + p * H - creux * 0.5
    return `path("M0 0H${px(l)}V${px(y)}Q${px(l / 2)} ${px(y + creux * 2)} 0 ${px(y)}Z")`
  },
  iris(el, p, H, l, total) {
    const s = el.getBoundingClientRect(), a = el.querySelector('[data-iris]').getBoundingClientRect(), x = (a.left + a.right) / 2 - s.left, y = (a.top + a.bottom) / 2 - s.top + a.height * 0.05
    const r = Math.max(0.1, Math.hypot(Math.max(x, l - x), H) * (1 - p) ** 1.5), c = px(r)
    return `path(evenodd, "M0 0H${px(l)}V${px(total)}H0ZM${px(x - r)} ${px(y)}a${c} ${c} 0 1 0 ${px(2 * r)} 0a${c} ${c} 0 1 0 ${px(-2 * r)} 0Z")`
  },
}

// seuil : avancement à partir duquel l'en-tête prend la couleur de la nouvelle section
export function passage(avant, apres, forme, seuil, change) {
  const A = document.querySelector(avant), B = document.querySelector(apres), hauteur = () => Math.max(...[...B.children].map((e) => e.offsetHeight)) || innerHeight
  B._seuil = seuil
  function mesurer() {
    const r = B.getBoundingClientRect(); if (!r.height) return // partie cachée
    const H = hauteur(), C = passe(); let p = borne(-r.top / C); if (p > 0.998) p = 1
    if (p === B._p && p % 1 === 0 && B._largeur === r.width) return
    const arrive = p === 1 && B._p !== 1
    B._p = p; B._largeur = r.width
    B.classList.toggle('couvre', p < 1); A.classList.toggle('couverte', p === 1)
    B.style.clipPath = p === 1 ? 'none' : p === 0 ? 'inset(100%)' : FORMES[forme](B, p, H, r.width, r.height, p * C)
    if (arrive) B.dispatchEvent(new Event('pose')) // la section est en place : ses objets 3D peuvent entrer
    change?.()
  }
  B._p = 0; B.classList.add('couvre')
  ScrollTrigger.create({ trigger: B, start: 'top bottom', end: () => `top ${-passe() * 1.05}`, invalidateOnRefresh: true, onUpdate: mesurer, onRefresh: mesurer })
}
