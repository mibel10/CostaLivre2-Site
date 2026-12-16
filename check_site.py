"""Verificação local, sem rede, de integridade do pacote estático."""
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree
import re, sys

base = Path(__file__).resolve().parent / "dist"
files = [path for path in base.rglob("*") if path.is_file()]
assert all(path.suffix.lower() not in (".exe", ".appimage", ".msi", ".tar", ".gz", ".apk", ".appx", ".zip") for path in files)
assert not list(base.rglob("qa-*")), "Remova artefatos locais de verificação."
assert all(not path.is_symlink() for path in files)

class Document(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.tags = []
        self.feed((base / name).read_text(encoding="utf8"))
        self.close()
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag,dict(attrs)))

for name in ["index.html", "404.html"]:
    doc = Document(name)
    ids = [a["id"] for t,a in doc.tags if "id" in a]
    assert len(set(ids)) == len(ids)
    assert len([t for t,a in doc.tags if t == 'title']) == 1
    for tag, attrs in doc.tags:
        for key in ("aria-labelledby","aria-controls"):
            if key in attrs: assert attrs[key] in ids, attrs
        if tag=="img":
            assert all(k in attrs for k in ("alt","width","height")),attrs
        for key in ("href","src","srcset"):
            if key not in attrs: continue
            link = attrs[key]
            if link.startswith("#"): assert link[1:] in ids,link
            elif link.startswith("https://"):
                if tag=="a":
                    assert link.startswith("https://github.com/mibel10/CostaLivre2-Launcher/releases") or link=="https://github.com/mibel10/CostaLivre2-Downloads/releases/download/build-2026-12-13/CostaLivre2-Launcher-Linux-x64.tar.gz", link
                    if 'all' in attrs.get('class','').split():
                        assert link == "https://github.com/mibel10/CostaLivre2-Launcher/releases"
                    if 'cta' in attrs.get('class','').split() and "CostaLivre2-Downloads" in link:
                        assert link.endswith("/CostaLivre2-Launcher-Linux-x64.tar.gz")
                    assert 'appimage' not in link.lower()
            elif link != "/": assert (base / link.lstrip("/")).is_file(),link
    if name=="index.html":
        assert sum(t=='h1' for t,a in doc.tags)==1
        gallery = [a['data-image'] for t,a in doc.tags if 'data-image' in a]
        assert len(gallery)==len(set(gallery))==10
        assert all(a['data-open'] in gallery for t,a in doc.tags if 'data-open' in a)
        assert sum('data-slide' in a for t,a in doc.tags)==7
        assert sum('aria-pressed' in a and 'aria-controls' in a for t,a in doc.tags)==7
        assert 'https://costalivre2.netlify.app/' in [a['href'] for t,a in doc.tags if a.get('rel')=='canonical']
for path in re.findall(r'url\((.*?)\)',(base / 'costa.css').read_text()):
    assert (base / path).is_file(),path
assert (base/'galeria.js').is_file()
for p in (base/'assets').glob('*.svg'): ElementTree.parse(p)
for p in (base/'assets').glob('*.webp'): assert p.read_bytes()[8:12]==b'WEBP'
for p in (base/'assets').glob('*.woff2'): assert p.read_bytes()[:4]==b'wOF2'
ElementTree.parse(base/'sitemap.xml')
assert (base/'assets/abertura.webp').stat().st_size <= 260*1024
assert (base/'assets/abertura-m.webp').stat().st_size <= 150*1024
print("OK: %s arquivos, %s bytes. Conteúdo local, links, 7 seletores, galeria, orçamentos, SVG, fontes, sitemap e publicação."%(len(files),sum(p.stat().st_size for p in files)))
