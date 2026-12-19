"""Check internal paths and anchors in the static Netlify output."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import re

ROOT = Path(__file__).resolve().parent / "dist"

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.platforms = {}
        self.social_image = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            assert a["id"] not in self.ids, a["id"]
            self.ids.add(a["id"])
        assert "style" not in a, f"Estilo inline em {tag}"
        if a.get("target") == "_blank":
            assert "noopener" in a.get("rel", "").split(), a.get("href")
        if tag == "a" and (platform := a.get("data-platform")):
            assert platform not in self.platforms, platform
            self.platforms[platform] = a["href"]
        if tag == "meta" and a.get("property") == "og:image":
            self.social_image = a.get("content")
        for key in ("href", "src"):
            if key in a:
                self.links.append(a[key])

def check():
    for name in ("index.html", "404.html"):
        page = Page()
        page.feed((ROOT / name).read_text(encoding="utf-8"))
        for url in page.links:
            ref = urlsplit(url)
            if ref.scheme or ref.netloc:
                assert ref.scheme == "https", url
            elif ref.path and ref.path != "/":
                assert (ROOT / ref.path.lstrip("/")).is_file(), url
            elif ref.fragment and name == "index.html":
                assert ref.fragment in page.ids, url
        if name == "index.html":
            assert set(page.platforms) == {"windows", "linux", "android", "xbox"}
            for platform, url in page.platforms.items():
                match = urlsplit(url)
                assert match.scheme == "https" and match.netloc == "github.com", url
                assert match.path.startswith("/mibel10/CostaLivre2-"), url
                assert "/releases/" in match.path and "appimage" not in match.path.lower(), url
                if platform == "windows":
                    assert match.path.startswith("/mibel10/CostaLivre2-Launcher/releases/tag/"), url
                if platform == "linux":
                    assert match.path.endswith("/CostaLivre2-Launcher-Linux-x64.tar.gz"), url
                if platform in {"android", "xbox"}:
                    assert match.path.startswith("/mibel10/CostaLivre2-Downloads/releases/tag/"), url
            assert page.social_image
            assert (ROOT / urlsplit(page.social_image).path.lstrip("/")).is_file()
            for line in (ROOT / "_redirects").read_text().splitlines():
                anchor = urlsplit(line.split()[1]).fragment
                assert not anchor or anchor in page.ids, line
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    for asset in set(re.findall(r"assets/[a-z0-9-]+\.(?:png|webp)", css)):
        assert (ROOT / asset).is_file(), asset
    assert (ROOT / "app.js").is_file()
    images = list((ROOT / "assets").glob("*.webp"))
    assert images and sum(image.stat().st_size for image in images) < 550_000
    print("Site Netlify: páginas, âncoras, assets e redirecionamentos conferidos.")

if __name__ == "__main__":
    check()
