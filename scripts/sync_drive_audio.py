#!/usr/bin/env python3
"""Gera áudios MP3 neurais (edge-tts) para as frases oficiais das aulas e
sobe para o Google Drive (pasta Audios_Odyssey/<lang>), gravando o mapa
estático de File IDs em src/data/audioManifest.ts.

Benefício arquitetural: os arquivos MP3 ficam no Google Drive (sem carregar
o serviço Cloud Run / imagem) e tocam diretamente no navegador via
https://drive.usercontent.google.com/download?id=<FILE_ID>&export=download.

Uso: python3 scripts/sync_drive_audio.py
Idempotente: chaves já presentes em src/data/audioManifest.ts são preservadas.
"""
import asyncio
import concurrent.futures
import json
import re
import subprocess
import tempfile
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "src/data/audioManifest.ts"
DRIVE_AUDIO_ROOT_ID = "1Di-Dja9KRXghBFde7qj7y_fqHvWyLQTj"

VOICE_BY_LANG = {
    "de": "de-DE-KatjaNeural",
    "en": "en-GB-SoniaNeural",
    "es": "es-ES-ElviraNeural",
    "fr": "fr-FR-DeniseNeural",
    "it": "it-IT-ElsaNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
    "ru": "ru-RU-SvetlanaNeural",
    "ja": "ja-JP-NanamiNeural",
    "fa": "fa-IR-DilaraNeural",
    "ar": "ar-SA-ZariyahNeural",
    "el": "el-GR-AthinaNeural",
}


def norm_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip())


def fnv1a32(text: str) -> str:
    """Hash FNV-1a 32-bit em UTF-8 — idêntico ao helper em src/lib/speech.ts."""
    h = 0x811C9DC5
    for b in text.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def audio_key(lang: str, text: str) -> str:
    return f"{lang}:{fnv1a32(norm_text(text))}"


def collect_phrases() -> list[tuple[str, str]]:
    """Usa Bun para ler os módulos TS reais sem parsing frágil por regex."""
    js = r"""
import { OFFICIAL_PAIRS } from "./src/data/officialPairs";
import { listDriveLessonsForLang } from "./src/data/driveLessons";
import { setLang } from "./src/data/content";
import { getLesson } from "./src/lib/lessonGenerator";
import {
  ALL_LISTENING_LANGS,
  getCopybookLinesForDay,
  getLessonListeningSentences,
} from "./src/lib/listening";

const out = [];
for (const [lang, list] of Object.entries(OFFICIAL_PAIRS)) {
  if (!list) continue;
  for (const p of list) out.push([lang, p.target]);
}
for (const lang of ALL_LISTENING_LANGS) {
  setLang(lang);
  for (const l of listDriveLessonsForLang(lang)) {
    if (l.expressionOfDay?.target) out.push([lang, l.expressionOfDay.target]);
    for (const d of l.dialogue) out.push([lang, d.target]);
    for (const c of l.conversation) out.push([lang, c.question]);
  }
  // Ilha 1 completa (Dias 1..6) em todos os 10 idiomas: Listening, Conversação e Copybook
  for (let day = 1; day <= 6; day++) {
    for (const s of getLessonListeningSentences(lang, day)) out.push([lang, s.target]);
    for (const cp of getCopybookLinesForDay(lang, day)) out.push([lang, cp.target]);
    const lesson = getLesson(lang, day);
    for (const c of lesson.conversation) out.push([lang, c.question]);
  }
}
import fs from "node:fs";
fs.writeFileSync(process.env.OUT_JSON, JSON.stringify(out), "utf8");
"""
    with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as tf:
        out_path = Path(tf.name)
    try:
        env = dict(**__import__("os").environ, OUT_JSON=str(out_path))
        subprocess.run(
            ["/usr/local/bun/bin/bun", "-e", js],
            cwd=ROOT,
            env=env,
            check=True,
        )
        raw = json.loads(out_path.read_text(encoding="utf-8"))
    finally:
        out_path.unlink(missing_ok=True)
    seen: set[str] = set()
    unique: list[tuple[str, str]] = []
    for lang, text in raw:
        if lang not in VOICE_BY_LANG:
            continue
        t = norm_text(text)
        if not t:
            continue
        k = audio_key(lang, t)
        if k not in seen:
            seen.add(k)
            unique.append((lang, t))
    return unique


def load_existing_manifest() -> dict[str, str]:
    if not MANIFEST_PATH.exists():
        return {}
    s = MANIFEST_PATH.read_text(encoding="utf-8")
    m = re.search(r"=\s*(\{[\s\S]*\});", s)
    return json.loads(m.group(1)) if m else {}


def save_manifest(mapping: dict[str, str]) -> None:
    body = json.dumps(mapping, ensure_ascii=False, indent=2, sort_keys=True)
    MANIFEST_PATH.write_text(
        "// Gerado por scripts/sync_drive_audio.py — não editar à mão.\n"
        "// Chave: '<lang>:<fnv1a32(texto_normalizado)>'; valor: Google Drive File ID (MP3).\n"
        "export const AUDIO_DRIVE_IDS: Record<string, string> = " + body + ";\n",
        encoding="utf-8",
    )


def ensure_lang_folders(langs: set[str]) -> dict[str, str]:
    ls_out = subprocess.run(
        ["gdrive", "readonly", "ls", DRIVE_AUDIO_ROOT_ID],
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    folders: dict[str, str] = {}
    for line in ls_out.splitlines():
        parts = line.split()
        if len(parts) >= 3 and parts[2] == "folder":
            folders[parts[1]] = parts[0]
    for lang in sorted(langs):
        if lang not in folders:
            res = subprocess.run(
                ["gdrive", "mutate", "mkdir", lang, "--parent", DRIVE_AUDIO_ROOT_ID],
                capture_output=True,
                text=True,
                check=True,
            ).stdout
            m = re.search(r"ID:\s*([A-Za-z0-9_-]{20,})", res)
            assert m, f"Could not parse folder ID from: {res}"
            folders[lang] = m.group(1)
    return folders


async def synth_batch(items: list[tuple[str, str, Path]]) -> list[tuple[str, str, Path]]:
    sem = asyncio.Semaphore(6)
    ok: list[tuple[str, str, Path]] = []

    async def one(lang: str, text: str, path: Path) -> None:
        voice = VOICE_BY_LANG[lang]
        async with sem:
            for attempt in range(3):
                try:
                    c = edge_tts.Communicate(text, voice)
                    await c.save(str(path))
                    if path.exists() and path.stat().st_size > 200:
                        ok.append((lang, text, path))
                        return
                except Exception as exc:  # noqa: BLE001
                    if attempt == 2:
                        print(f"[tts-warn] {lang} {text[:40]}: {exc}")
                    await asyncio.sleep(0.5 * (attempt + 1))

    await asyncio.gather(*(one(l, t, p) for l, t, p in items))
    return ok


def upload_one(lang: str, text: str, path: Path, folder_id: str) -> tuple[str, str] | None:
    for attempt in range(3):
        proc = subprocess.run(
            ["gdrive", "mutate", "upload", str(path), "--parent", folder_id, "--mime-type", "audio/mpeg"],
            capture_output=True,
            text=True,
        )
        if proc.returncode == 0:
            m = re.search(r"ID:\s*([A-Za-z0-9_-]{20,})", proc.stdout)
            if m:
                return audio_key(lang, text), m.group(1)
        if attempt == 2:
            print(f"[upload-warn] {path.name}: {proc.stderr.strip() or proc.stdout.strip()}")
    return None


def main() -> None:
    phrases = collect_phrases()
    manifest = load_existing_manifest()
    pending = [(l, t) for l, t in phrases if audio_key(l, t) not in manifest]
    print(f"Total unique phrases: {len(phrases)} | Already in manifest: {len(phrases) - len(pending)} | Pending: {len(pending)}")
    if not pending:
        save_manifest(manifest)
        return

    folders = ensure_lang_folders({l for l, _ in pending})
    with tempfile.TemporaryDirectory(prefix="odyssey_audio_") as tmp:
        tmp_dir = Path(tmp)
        to_synth = [(l, t, tmp_dir / f"{audio_key(l, t).replace(':', '_')}.mp3") for l, t in pending]
        synthed = asyncio.run(synth_batch(to_synth))
        print(f"Synthesized {len(synthed)}/{len(to_synth)} MP3 files")

        done = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            futs = [pool.submit(upload_one, l, t, p, folders[l]) for l, t, p in synthed]
            for fut in concurrent.futures.as_completed(futs):
                res = fut.result()
                if res:
                    manifest[res[0]] = res[1]
                    done += 1
                    if done % 25 == 0:
                        save_manifest(manifest)
                        print(f"Uploaded {done}/{len(synthed)}...")
        save_manifest(manifest)
        print(f"SYNC_AUDIO_OK: {len(manifest)} total entries in {MANIFEST_PATH.name}")


if __name__ == "__main__":
    main()
