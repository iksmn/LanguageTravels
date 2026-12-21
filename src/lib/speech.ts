/**
 * Reprodução de áudio em 2 camadas:
 * 1) Áudio MP3 neural gravado e hospedado no Google Drive (pasta Audios_Odyssey),
 *    mapeado em src/data/audioManifest.ts — zero peso no Cloud Run e funciona
 *    em qualquer navegador/SO (inclusive Linux sem vozes locais do Web Speech).
 * 2) Fallback automático para Web Speech API (speechSynthesis) quando a frase
 *    ainda não tiver gravação no Drive ou estiver offline.
 */
import { AUDIO_DRIVE_IDS } from "../data/audioManifest";

export function canSpeak(): boolean {
  return typeof window !== "undefined" && ("Audio" in window || "speechSynthesis" in window);
}

const VOICE_KEY = (lang: string) => `rumo:voice:${lang.slice(0, 2)}`;

let activeAudio: HTMLAudioElement | null = null;
const audioCache = new Map<string, HTMLAudioElement>();
const utf8 = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

function normAudioText(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/** Hash FNV-1a 32-bit em UTF-8 — idêntico ao usado por scripts/sync_drive_audio.py. */
export function fnv1a32(text: string): string {
  const bytes = utf8 ? utf8.encode(text) : Array.from(text, (c) => c.charCodeAt(0) & 0xff);
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function audioLookupKey(lang: string, text: string): string {
  const code = lang.slice(0, 2).toLowerCase();
  return `${code}:${fnv1a32(normAudioText(text))}`;
}

export function getRecordedAudioUrl(text: string, lang: string = "fr-FR"): string | null {
  const fileId = AUDIO_DRIVE_IDS[audioLookupKey(lang, text)];
  if (!fileId) return null;
  return `/api/audio/${encodeURIComponent(fileId)}`;
}

export function hasRecordedAudio(text: string, lang: string = "fr-FR"): boolean {
  return Boolean(AUDIO_DRIVE_IDS[audioLookupKey(lang, text)]);
}

export function getPinnedVoice(lang: string): string | null {
  try {
    return localStorage.getItem(VOICE_KEY(lang));
  } catch {
    return null;
  }
}

export function pinVoice(lang: string, voiceName: string | null): void {
  try {
    if (voiceName) localStorage.setItem(VOICE_KEY(lang), voiceName);
    else localStorage.removeItem(VOICE_KEY(lang));
  } catch {
    /* noop */
  }
}

/** Lista de vozes instaladas no navegador (usada apenas como fallback TTS). */
export function listVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve([]);
    const synth = window.speechSynthesis;
    const current = synth.getVoices();
    if (current.length > 0) return resolve(current);
    const timer = window.setTimeout(() => resolve(synth.getVoices()), 900);
    synth.addEventListener(
      "voiceschanged",
      () => {
        window.clearTimeout(timer);
        resolve(synth.getVoices());
      },
      { once: true },
    );
  });
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | null {
  const prefix = lang.slice(0, 2).toLowerCase();
  const pinned = getPinnedVoice(lang);
  if (pinned) {
    const p = voices.find((v) => v.name === pinned);
    if (p) return p;
  }
  const exact = voices.filter((v) => v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase());
  const byPrefix = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  return (
    exact.find((v) => v.localService) ??
    byPrefix.find((v) => v.localService) ??
    exact[0] ??
    byPrefix[0] ??
    null
  );
}

function speakWithTts(text: string, lang: string, rate: number): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    utter.pitch = 1;
    const match = pickVoice(synth.getVoices(), lang);
    if (match) utter.voice = match;
    synth.speak(utter);
  } catch {
    /* silencioso — a lição funciona sem áudio */
  }
}

export function stopSpeaking(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      /* noop */
    }
    activeAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* noop */
    }
  }
}

export function speak(text: string, lang: string = "fr-FR", rate: number = 0.95): void {
  if (typeof window === "undefined") return;
  stopSpeaking();

  const url = getRecordedAudioUrl(text, lang);
  if (url && typeof Audio !== "undefined") {
    try {
      let audio = audioCache.get(url);
      if (!audio) {
        audio = new Audio(url);
        audio.preload = "auto";
        if (audioCache.size > 80) {
          const oldest = audioCache.keys().next().value;
          if (oldest) audioCache.delete(oldest);
        }
        audioCache.set(url, audio);
      }
      audio.currentTime = 0;
      audio.playbackRate = Math.min(1.5, Math.max(0.5, rate));
      activeAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Fallback para TTS local caso o navegador bloqueie ou esteja offline
          speakWithTts(text, lang, rate);
        });
      }
      return;
    } catch {
      /* cai para fallback TTS */
    }
  }

  speakWithTts(text, lang, rate);
}
