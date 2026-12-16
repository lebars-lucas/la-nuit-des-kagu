// Ce que l'appareil peut encaisser. Partagé par l'accueil et la page contact.
const html = document.documentElement
export const leger = html.classList.contains('leger') // posé dans l'en-tête des pages : téléphone, petit écran, 4 cœurs ou 4 Go de mémoire au plus

// Une vraie carte graphique ? Sinon la 3D serait calculée par le processeur et bloquerait tout le PC : on montre des images fixes
export function carte() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!gl) return false
    const d = gl.getExtension('WEBGL_debug_renderer_info'), nom = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(nom)
  } catch { return false }
}

// Ordinateur : dès que le navigateur souffle. Appareil modeste : au premier geste, pour que la page s'affiche tout de suite
export function charger(f, tout = !leger) {
  if (tout) return void (window.requestIdleCallback || setTimeout)(f, { timeout: 800 })
  const gestes = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'], go = () => { gestes.forEach((g) => removeEventListener(g, go)); f() }
  gestes.forEach((g) => addEventListener(g, go, { passive: true }))
}
