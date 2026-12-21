import type { LangCode } from "../data/curriculum";
import { WIKI_LOCALIZED } from "../data/wikiLocalized";

/**
 * Regra de links (diretriz vigente): o artigo da Wikipedia deve estar no idioma
 * estudado; só quando não existir artigo nesse idioma usa-se o artigo em inglês.
 * Resolução estática (scripts/localize_wiki.py) → zero chamadas de rede em runtime.
 */
export interface LocalizedWiki {
  url: string;
  /** Código da edição efetivamente usada (ex.: "fr", "en"). */
  code: string;
  /** true quando o idioma estudado não tem artigo e caímos para o EN. */
  isFallback: boolean;
}

const EN_PREFIX = "https://en.wikipedia.org/wiki/";

export function localizeWiki(enUrl: string, lang: LangCode): LocalizedWiki {
  if (lang === "en" || !enUrl.startsWith(EN_PREFIX)) {
    return { url: enUrl, code: wikiCodeOf(enUrl), isFallback: false };
  }
  const slug = enUrl.slice(EN_PREFIX.length);
  const local = WIKI_LOCALIZED[slug]?.[lang];
  return local ? { url: local, code: lang, isFallback: false } : { url: enUrl, code: "en", isFallback: true };
}

export function wikiCodeOf(url: string): string {
  const m = /^https?:\/\/([a-z-]+)\.wikipedia\.org\//i.exec(url);
  return m ? m[1].toLowerCase() : "en";
}

/** Rótulo curto: "Wikipedia (FR)" ou "Wikipedia (EN · sem artigo em RU)". */
export function wikiLabel(url: string, lang: LangCode): string {
  const code = wikiCodeOf(url);
  if (code === "en" && lang !== "en") return `Wikipedia (EN · sem artigo em ${lang.toUpperCase()})`;
  return `Wikipedia (${code.toUpperCase()})`;
}
