"""Zen Kaku Gothic New, la police de la charte, réduite aux caractères du site.
Usage : python outils/polices.py   (demande fonttools et brotli)
Ajouter ici tout nouveau caractère japonais utilisé dans src/contenu.js."""
import glob, os, subprocess, sys
KANJI = "家具の夜十年檜竹和紙漆陶器付喪神間金継ぎ閉店灯座敷枕寝室机皿火水木土日月ひのきたけわしうるとうじつくもがみ"
SOURCE, DEST = "node_modules/@fontsource/zen-kaku-gothic-new/files/zen-kaku-gothic-new-", "src/polices/"
LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212"
for f in glob.glob(DEST + "*.woff2"): os.remove(f)
css, points = [], ",".join(sorted({f"U+{ord(c):04X}" for c in KANJI}))
for poids in (400, 500, 700, 900):
    for nom, source, plage in (("latin", f"latin-{poids}", LATIN), ("kanji", f"japanese-{poids}", points)):
        if nom == "kanji" and poids in (400, 500): continue
        fichier = f"zen-{nom}-{poids}.woff2"
        subprocess.check_call([sys.executable, "-m", "fontTools.subset", f"{SOURCE}{source}-normal.woff2", f"--unicodes={plage}", "--flavor=woff2", f"--output-file={DEST}{fichier}", "--layout-features=*"])
        css.append(f'@font-face{{font-family:"Zen Kaku Gothic New";font-weight:{poids};font-display:swap;src:url("./{fichier}") format("woff2");unicode-range:{plage}}}')
open(DEST + "polices.css", "w").write("\n".join(css) + "\n")
