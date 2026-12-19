"""Prepare the committed static page for Netlify. No downloads or build dependencies."""
from pathlib import Path
import re
from shutil import copyfile, rmtree
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
HEADERS = """/*
  Content-Security-Policy: default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/assets/*
  Cache-Control: public, max-age=86400, must-revalidate
"""
REDIRECTS = """/baixar    /#baixar    302
/download  /#baixar    302
/galeria   /#mundo     302
"""
NOT_FOUND = """<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Página não encontrada | Costa Livre 2</title><link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/styles.css"></head><body><main class="section">
<div class="container"><h1>Essa rota não existe.</h1><p><a class="btn btn-primary" href="/">Voltar ao Costa Livre 2</a></p></div>
</main></body></html>
"""


def build():
    if OUT.is_symlink():
        raise ValueError("dist não pode ser um link simbólico")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    rules = []

    def background(hit):
        names, asset = hit.groups()
        tag = "fundo-" + asset.split(".")[0]
        rule = f".{tag}{{--bg:url('assets/{asset}');}}"
        if rule not in rules:
            rules.append(rule)
        return f'class="{names} {tag}"'

    html = re.sub(r"""class="([^"]+)" style="--bg:url\('assets/([a-z0-9-]+\.(?:png|webp))'\);" """.strip(),
                  background, html)
    if re.search(r"\sstyle\s*=", html, re.IGNORECASE):
        raise ValueError("Converta estilos inline em classes para manter o CSP")
    if 'rel="canonical"' not in html:
        html = html.replace("</title>", '</title>\n  <link rel="canonical" href="https://costalivre2.netlify.app/">', 1)
    with TemporaryDirectory(prefix=".deploy-", dir=ROOT) as tmp:
        stage = Path(tmp) / "dist"
        (stage / "assets").mkdir(parents=True)
        all_assets = set(re.findall(r"assets/([a-z0-9-]+\.(?:png|webp))", html + "\n" + css + "\n" + "\n".join(rules)))
        for asset in sorted(all_assets):
            copyfile(ROOT / "assets" / asset, stage / "assets" / asset)
        for name in ("app.js", "favicon.svg", "robots.txt", "sitemap.xml"):
            copyfile(ROOT / name, stage / name)
        (stage / "index.html").write_text(html, encoding="utf-8")
        (stage / "styles.css").write_text(css + "\n\n" + "\n".join(rules) + "\n", encoding="utf-8")
        for name, value in (("_headers", HEADERS), ("_redirects", REDIRECTS), ("404.html", NOT_FOUND)):
            (stage / name).write_text(value, encoding="utf-8")
        if OUT.exists():
            rmtree(OUT)
        stage.rename(OUT)


if __name__ == "__main__":
    build()
