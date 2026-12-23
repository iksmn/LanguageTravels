#!/usr/bin/env python3
"""Gera src/data/wikiLocalized.ts resolvendo, via MediaWiki langlinks, o artigo
da Wikipedia no idioma estudado para cada página EN usada no app.

Uso (na raiz do repo):  python3 scripts/localize_wiki.py
Regra: link no idioma estudado; se não existir artigo nesse idioma, o app cai
para o artigo em inglês (fallback) — por isso o mapa só guarda o que existe.
"""
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = ["fr", "de", "es", "it", "zh", "ru", "ja", "ar", "fa", "el"]
SOURCES = ["src/data/geo.ts", "src/data/driveLessons.ts", "src/data/driveLessonsExtra.ts"]
OUT = ROOT / "src/data/wikiLocalized.ts"
UA = "LanguageOdyssey/1.0 (https://github.com/iksmn/LanguageTravels)"


def collect_slugs() -> list[str]:
    slugs: set[str] = set()
    for rel in SOURCES:
        text = (ROOT / rel).read_text(encoding="utf-8")
        slugs.update(re.findall(r"https://en\.wikipedia\.org/wiki/([^\"`\s]+)", text))
        if rel.endswith("geo.ts"):
            # último campo de cada RawSpot: ..., "Landmark", "Wiki_Slug"],
            slugs.update(re.findall(r",\s*\"([^\"]+)\"\],\s*$", text, flags=re.M))
    slugs.discard("${r[9]}")
    return sorted(slugs)


def fetch_langlinks(slug: str) -> dict[str, str]:
    title = urllib.parse.unquote(slug).replace("_", " ")
    params = {
        "action": "query", "prop": "langlinks", "titles": title,
        "lllimit": "max", "redirects": "1", "format": "json", "formatversion": "2",
    }
    url = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.load(resp)
    out: dict[str, str] = {}
    for page in data.get("query", {}).get("pages", []):
        for ll in page.get("langlinks", []):
            if ll["lang"] in LANGS:
                t = ll["title"].replace(" ", "_")
                out[ll["lang"]] = f"https://{ll['lang']}.wikipedia.org/wiki/" + urllib.parse.quote(t, safe="_(),'-.:")
    return out


def main() -> None:
    slugs = collect_slugs()
    result: dict[str, dict[str, str]] = {}
    for i, slug in enumerate(slugs, 1):
        try:
            result[slug] = fetch_langlinks(slug)
        except Exception as exc:  # noqa: BLE001 — falha isolada vira fallback EN
            print(f"[warn] {slug}: {exc}")
            result[slug] = {}
        if i % 20 == 0:
            print(f"{i}/{len(slugs)}")
        time.sleep(0.05)
    body = json.dumps(result, ensure_ascii=False, indent=2, sort_keys=True)
    OUT.write_text(
        "// Gerado por scripts/localize_wiki.py — não editar à mão.\n"
        "// Chave: slug do artigo EN; valor: URL do artigo equivalente por idioma (langlinks).\n"
        "import type { LangCode } from \"./curriculum\";\n\n"
        "export const WIKI_LOCALIZED: Record<string, Partial<Record<LangCode, string>>> = "
        + body + ";\n",
        encoding="utf-8",
    )
    missing = sum(1 for v in result.values() for l in LANGS if l not in v)
    print(f"OK: {len(slugs)} artigos; {missing} combinações sem artigo local (fallback EN)")


if __name__ == "__main__":
    main()
