"""Réduit Noto Sans JP et Figtree aux seuls caractères du site.
Usage : python outils/polices.py   (demande fonttools et brotli)
Ajouter ici tout nouveau caractère japonais utilisé dans src/contenu.js."""
import glob, re, os, subprocess, sys
KANJI = "家具の夜十年檜竹和紙漆陶器付喪神間金継ぎ閉店灯座敷枕寝室机皿火水木土日月ひのきたけわしうるとうじつくもがみ"
R = "node_modules/@fontsource-variable/"
css = open(R + "noto-sans-jp/wght.css").read()
out = []
for bloc in re.findall(r"@font-face\s*{[^}]*}", css):
    f = re.search(r"files/([^)]+\.woff2)", bloc).group(1)
    rng = re.search(r"unicode-range:\s*([^;}]+)", bloc).group(1)
    pts = set()
    for p in rng.split(","):
        p = p.strip()[2:]
        a, b = (p.split("-") + [p])[:2] if "-" in p else (p, p)
        pts.update(range(int(a, 16), int(b, 16) + 1))
    if "latin-wght" in f and "ext" not in f:
        want, nom = None, "noto-latin"
    else:
        want = sorted({ord(c) for c in KANJI} & pts)
        if not want: continue
        nom = "noto-" + re.search(r"jp-(\w+)-", f).group(1)
    dst = f"src/polices/{nom}.woff2"
    if want is None:
        open(dst, "wb").write(open(R + "noto-sans-jp/files/" + f, "rb").read()); r = rng.strip()
    else:
        u = ",".join(f"U+{c:04X}" for c in want)
        subprocess.check_call([sys.executable, "-m", "fontTools.subset", R + "noto-sans-jp/files/" + f, f"--unicodes={u}", "--flavor=woff2", f"--output-file={dst}", "--layout-features=*"]); r = u
    out.append(f'@font-face{{font-family:"Noto Sans JP";font-weight:100 900;font-display:swap;src:url("./{nom}.woff2") format("woff2");unicode-range:{r}}}')
f = [x for x in glob.glob(R + "figtree/files/*latin-wght-normal.woff2") if "ext" not in x][0]
open("src/polices/figtree.woff2", "wb").write(open(f, "rb").read())
out.append('@font-face{font-family:"Figtree";font-weight:300 900;font-display:swap;src:url("./figtree.woff2") format("woff2")}')
open("src/polices/polices.css", "w").write("\n".join(out) + "\n")
# Police des titres : Shippori Antique (latin). Les caractères japonais restent en Noto Sans JP.
open("src/polices/shippori.woff2", "wb").write(open("node_modules/@fontsource/shippori-antique/files/shippori-antique-latin-400-normal.woff2", "rb").read())
open("src/polices/polices.css", "a").write('@font-face{font-family:"Shippori Antique";font-weight:400;font-display:swap;src:url("./shippori.woff2") format("woff2");unicode-range:U+0000-00FF,U+0152-0153,U+2000-206F,U+20AC,U+2212}\n')
