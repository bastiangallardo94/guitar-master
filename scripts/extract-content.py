#!/usr/bin/env python3
"""Extract the original standalone guide into React-ready HTML fragments.

Source: ~/Downloads/Libro_Guitarra_Mastil-v4.html
Output: src/content/*.html + src/content/manifest.json + src/content/outline.json

The interactive labs from the original document are replaced by markers so the
React app can render them as real components (`<!--LAB:...-->`).
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = ROOT / "source" / "Libro_Guitarra_Mastil-v4.html"
FALLBACK_SOURCE = Path.home() / "Downloads" / "Libro_Guitarra_Mastil-v4.html"

LAB_MARKERS = {
    "mod1TrainerPanel": "note-trainer",
    "mod4InversionLab": "inversions",
    "mod5ScaleTriadsLab": "harmonic-field",
}

SLUG_OVERRIDES = {
    "metodo": "metodologia",
}


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def strip_tags(html: str) -> str:
    text = re.sub(r"<[^>]+>", " ", html)
    text = text.replace("&nbsp;", " ").replace("&amp;", "&")
    return re.sub(r"\s+", " ", text).strip()


def find_div_end(html: str, start: int) -> int:
    """Return index just after the div that starts at `start`."""
    depth = 0
    i = start
    tag_re = re.compile(r"<div\b|</div>", re.I)
    while True:
        m = tag_re.search(html, i)
        if not m:
            return len(html)
        if m.group(0).lower() == "<div":
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                return m.end()
        i = m.end()


def replace_lab_panels(html: str) -> str:
    # Explicit ids first
    for panel_id, marker in LAB_MARKERS.items():
        pattern = re.compile(
            r'<div class="lab-panel"[^>]*id="' + re.escape(panel_id) + r'"[^>]*>',
            re.I,
        )
        m = pattern.search(html)
        if not m:
            continue
        end = find_div_end(html, m.start())
        html = html[: m.start()] + f"<!--LAB:{marker}-->" + html[end:]

    # Module 7 lab has no id: it is the only lab-panel left.
    while True:
        m = re.search(r'<div class="lab-panel"[^>]*>', html, re.I)
        if not m:
            break
        end = find_div_end(html, m.start())
        html = html[: m.start()] + "<!--LAB:fretboard-lab-->" + html[end:]
    return html


def add_heading_ids(html: str, seen: set[str]) -> tuple[str, list[dict]]:
    outline: list[dict] = []

    def repl(m: re.Match[str]) -> str:
        level = int(m.group(1))
        attrs = m.group(2) or ""
        inner = m.group(3)
        title = strip_tags(inner)
        base = slugify(title) or f"seccion-{len(outline) + 1}"
        slug = base
        n = 2
        while slug in seen:
            slug = f"{base}-{n}"
            n += 1
        seen.add(slug)
        outline.append({"id": slug, "title": title, "level": level})
        attrs = re.sub(r'\s*id="[^"]*"', "", attrs)
        return f'<h{level}{attrs} id="{slug}">{inner}</h{level}>'

    html = re.sub(r"<h([2-4])([^>]*)>(.*?)</h\1>", repl, html, flags=re.S | re.I)
    return html, outline


def clean_indent(html: str) -> str:
    lines = [line.rstrip() for line in html.splitlines()]
    lines = [line for line in lines if line.strip()]
    return "\n".join(lines).strip()


def main() -> None:
    if len(sys.argv) > 1:
        source = Path(sys.argv[1])
    elif DEFAULT_SOURCE.exists():
        source = DEFAULT_SOURCE
    else:
        source = FALLBACK_SOURCE
    if not source.exists():
        raise SystemExit(f"No existe el archivo fuente: {source}")

    raw = source.read_text(encoding="utf-8")
    body = raw.split("</style>", 1)[1].split("<script", 1)[0]

    app_meta = {
        "title": "Dominando el Mástil",
        "subtitle": (
            "Sistema progresivo para memorizar cada nota, visualizar intervalos "
            "desde cualquier punto de partida, dominar escalas y construir armonía "
            "real en notación inglesa (C, D, E, F, G, A, B)."
        ),
    }

    sections = []
    for m in re.finditer(r'<section id="([^"]+)"[^>]*>', body):
        section_id = m.group(1)
        start = m.end()
        # find matching </section>
        depth = 1
        tag_re = re.compile(r"<section\b|</section>", re.I)
        pos = start
        end = len(body)
        while True:
            mm = tag_re.search(body, pos)
            if not mm:
                break
            if mm.group(0).lower() == "<section":
                depth += 1
            else:
                depth -= 1
                if depth == 0:
                    end = mm.start()
                    break
            pos = mm.end()
        inner = body[start:end]

        inner = clean_indent(inner)

        mod_num = None
        title = None
        header = re.search(
            r'<div class="module-header">\s*<span class="module-num">(.*?)</span>\s*<h2[^>]*>(.*?)</h2>\s*</div>',
            inner,
            re.S,
        )
        if header:
            mod_num = strip_tags(header.group(1))
            title = strip_tags(header.group(2))
            inner = inner[: header.start()] + inner[header.end() :]
        else:
            h = re.search(r"<h[23][^>]*>(.*?)</h[23]>", inner, re.S)
            title = strip_tags(h.group(1)) if h else section_id

        inner = replace_lab_panels(inner)
        # Replace the one hard-coded light-only highlight strip with a themed class.
        inner = inner.replace(
            'style="font-size: 1.1rem; text-align: center; background: #f8fafc; '
            'padding: 14px; border-radius: 8px; border: 1px solid var(--border);"',
            'class="formula-strip"',
        )
        seen: set[str] = set()
        inner, outline = add_heading_ids(inner, seen)
        inner = clean_indent(inner)

        slug = SLUG_OVERRIDES.get(section_id, section_id)
        word_count = len(strip_tags(inner).split())
        sections.append(
            {
                "id": slug,
                "sourceId": section_id,
                "number": mod_num,
                "title": title,
                "words": word_count,
                "readingMinutes": max(1, round(word_count / 200)),
                "outline": outline,
                "html": inner,
            }
        )

    out_dir = ROOT / "src" / "content"
    out_dir.mkdir(parents=True, exist_ok=True)

    manifest = {"app": app_meta, "sections": []}
    for sec in sections:
        html = sec.pop("html")
        (out_dir / f"{sec['id']}.html").write_text(html + "\n", encoding="utf-8")
        manifest["sections"].append(sec)

    (out_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Extraídas {len(sections)} secciones en {out_dir}")
    for sec in manifest["sections"]:
        print(f"  - {sec['id']}: {sec['title']} ({sec['words']} palabras, {len(sec['outline'])} apartados)")


if __name__ == "__main__":
    main()
