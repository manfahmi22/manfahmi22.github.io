"""Build a standalone portfolio using only the Python 3 standard library."""

import argparse
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "v6"
PREVIEW = ROOT / "Iman-Fahmi-V6.2.html"

# Read dependencies in the order used by index.html.
STYLESHEET = re.compile(r'<link\s+rel="stylesheet"\s+href="([\w.-]+\.css)"\s*/?>')
SCRIPT = re.compile(r'<script\s+src="([\w.-]+\.js)"\s+defer\s*></script>')
ASSET = re.compile(r"assets/[\w.-]+\.(?:webp|jpg|pdf)")
MIME = {".jpg": "image/jpeg", ".webp": "image/webp", ".pdf": "application/pdf"}


def read(filename):
    return (SITE / filename).read_text(encoding="utf-8")


def embed_asset(match):
    """Turn a local asset reference into a data URL for the offline copy."""
    path = SITE / match.group()
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{encoded}"


def bundle_page():
    page = read("index.html")
    styles = STYLESHEET.findall(page)
    scripts = SCRIPT.findall(page)
    if not styles or not scripts:
        raise ValueError("Missing CSS or JavaScript links in index.html")

    # Strip the external references. Put deferred scripts after the entire DOM.
    page = SCRIPT.sub("", STYLESHEET.sub("", page))
    css = "\n".join(read(filename) for filename in styles)
    js = "\n".join(f"<script>\n{read(filename)}\n</script>" for filename in scripts)
    page = page.replace("</head>", f"<style>\n{css}\n</style>\n</head>")
    return page.replace("</body>", f"{js}\n</body>")


def build():
    # The preview requires JS. Do not include a second copy of the skyline.
    page = re.sub(r"<noscript>.*?</noscript>", "", bundle_page(), flags=re.DOTALL)
    page = ASSET.sub(embed_asset, page)
    if "assets/" in page:
        raise ValueError("Unsupported asset. Check the file type and path.")
    return page.encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replace", action="store_true", help="Overwrite an existing preview")
    args = parser.parse_args()
    if PREVIEW.exists() and not args.replace:
        parser.error("Preview already exists. Use --replace to regenerate it.")
    PREVIEW.write_bytes(build())
    print("Saved", PREVIEW.name)


if __name__ == "__main__":
    main()
