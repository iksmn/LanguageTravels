import type { LangCode } from "../data/curriculum";
import { getOdysseyProject } from "../data/odyssey";

export interface EvalOutcome {
  status: "exact" | "variant" | "wrong" | "open_ok";
  points: number;
  expected: string;
  explanation: string;
  interferenceWarning?: string;
}

/** Normaliza espaços, aspas tipográficas, sinais didáticos (harakat/acento tônico) e pontuação final. */
export function normalizeAnswer(raw: string, lang: LangCode): string {
  let s = raw
    .trim()
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”«»„「」]/g, '"')
    .replace(/[\u0301\u064B-\u065F\u0670\u0640]/g, "") // acento tônico didático (RU) e harakat vocálicos opcionais (AR/FA)
    .replace(/\u200c/g, " ") // ZWNJ persa tratado como espaço opcional
    .replace(/[，、،]/g, ",")
    .replace(/[；؛]/g, ";")
    .replace(/：/g, ":")
    .replace(/\s+/g, " ")
    .replace(/\s+([?!.,;:])/g, "$1");

  // Remove pontuação final simples (latina, CJK e árabe) para comparação justa
  s = s.replace(/[.!?;。！？؟]+$/g, "").replace(/^[¿¡]+/g, "").trim();

  if (lang === "zh" || lang === "ja") {
    return s.replace(/\s+/g, "").toLowerCase();
  }
  if (lang === "fa") {
    return s.replace(/\s+/g, "").toLowerCase();
  }
  return s.toLowerCase();
}

/** Detecta interferências clássicas PT-BR -> Idioma-alvo com explicação didática. */
export function detectPtBrInterference(raw: string, lang: LangCode): string | undefined {
  const s = raw.trim();
  const low = s.toLowerCase();

  switch (lang) {
    case "fr":
      if (/\baimer\s+de\b/i.test(s)) return "Interferência PT-BR: em francês, «aimer» liga-se direto ao infinitivo (sem «de»).";
      if (/\bs['’]int[eé]resser\s+(par|pour)\b/i.test(s)) return "Interferência PT-BR: a regência correta é «s'intéresser à» (nunca par/pour).";
      if (/\bje\s+suis\s+bien\b/i.test(s)) return "Interferência PT-BR: para 'estou bem', use «Je vais bien» (verbo aller).";
      if (/\bj['’]ai\s+n[eé]\b/i.test(s)) return "Interferência PT-BR: «naître» usa auxiliar être («Je suis né(e)»).";
      if (/\bj['’]n['’]/i.test(s)) return "Interferência PT-BR: nunca contraia «je ne» em «j'n'» — escreva «je n'» diante de vogal.";
      break;

    case "de":
      if (/\bich\s+bin\s+gut\b/i.test(s)) return "Interferência PT-BR: para 'estou bem', use «Mir geht es gut» (dativo).";
      if (/\baus\s+schweiz\b/i.test(s)) return "Interferência PT-BR: a Suíça exige artigo no dativo — «aus der Schweiz».";
      if (/\bin\s+der\s+[öo]sterreich\b/i.test(s)) return "Interferência PT-BR: Österreich não leva artigo — use «in Österreich» ou «aus Österreich».";
      if (/\bvon\s+brasilien\b/i.test(s)) return "Interferência PT-BR: origem de país usa «aus» («Ich komme aus Brasilien»), não «von».";
      if (/\bich\s+bin\s+ein\s+brasilianer\b/i.test(s)) return "Interferência PT-BR: nacionalidade com «sein» dispensa artigo indefinido («Ich bin Brasilianer»).";
      if (/\bjetzt\s+ich\s+(lebe|wohne)\b/i.test(s)) return "Interferência PT-BR (ordem V2): ao iniciar com «Jetzt», o verbo vai para a 2ª posição («Jetzt lebe ich...»).";
      if (/\bsprecht\b/i.test(s) && /\b(er|sie|es)\b/i.test(low)) return "Interferência na conjugação: 3ª pessoa singular de «sprechen» sofre troca vocálica — «spricht».";
      break;

    case "en":
      if (/\balthough\b.*\bbut\b/i.test(s)) return "Interferência PT-BR: nunca use «but» após uma oração iniciada por «Although».";
      if (/\bin\s+abroad\b/i.test(s)) return "Interferência PT-BR: «abroad» já inclui ideia de lugar — use «living abroad» (sem «in»).";
      if (/\bi\s+borned\b/i.test(s)) return "Interferência PT-BR: 'nasci' em inglês é sempre voz passiva — «I was born».";
      break;

    case "es":
      if (/\b(del|en\s+el)\s+brasil\b/i.test(s)) return "Interferência PT-BR: em espanhol, Brasil dispensa artigo («de Brasil» / «en Brasil»).";
      if (/\ben\s+la\s+espa[ñn]a\b/i.test(s)) return "Interferência PT-BR: use «en España» sem artigo definido.";
      if (/\bbrasileiro\b|\bespanhol\b|\bportugu[êe]s\b/i.test(s)) return "Interferência ortográfica PT-BR: confira grafia espanhola («brasileño», «español», «portugués»).";
      if (/\baprendendo\b|\bvenho\b|\bmora\b/i.test(s)) return "Interferência PT-BR: use formas espanholas («aprendiendo», «vengo», «vive»).";
      if (/\bmas\b/i.test(low) && !/\bmás\b/i.test(low)) return "Interferência PT-BR: a conjunção adversativa 'mas' em espanhol é «pero».";
      break;

    case "it":
      if (/\bsono\s+bene\b/i.test(s)) return "Interferência PT-BR: para 'estou bem', use «Sto bene» (verbo stare).";
      if (/\bsono\s+imparando\b/i.test(s)) return "Interferência PT-BR: o gerúndio progressivo usa «stare» («Sto imparando»).";
      if (/\b(em|no)\s+brasile\b/i.test(s)) return "Interferência PT-BR: países no singular usam preposição «in» («in Brasile»).";
      break;

    case "zh":
      if (/(哪|哪里|哪儿).*吗/.test(s)) return "Interferência PT-BR: perguntas com pronome interrogativo (哪/哪里) NUNCA usam partícula 吗.";
      if (/是\s*好|是\s*很好/.test(s)) return "Interferência PT-BR: não use 是 antes de adjetivo predicativo — use 很 («我很好»).";
      if (/^都/.test(s) || /都\s*你们/.test(s)) return "Interferência PT-BR: 都 (dōu) vem sempre DEPOIS do sujeito («你们都是...»).";
      if (/现在[。？！?]?$/.test(s)) return "Interferência PT-BR: em mandarim, tempo (现在) vem antes do verbo, nunca no fim da frase.";
      break;

    case "ru":
      if (/\bя\s+есть\b/i.test(s)) return "Interferência PT-BR: o russo omite o verbo «быть/есть» em frases nominais no presente («Я бразилец»).";
      if (/[a-zA-Z]/.test(s) && /[а-яА-ЯёЁ]/.test(s)) return "Atenção ao teclado: há letras latinas misturadas ao alfabeto cirílico.";
      if (/уч[уи].*по-русски/i.test(s)) return "Interferência PT-BR: com «учить» usa-se acusativo («учить русский язык»), não «по-русски».";
      break;
  }
  return undefined;
}

/** Gera variantes naturais equivalentes aceitas com pontuação integral (+1). */
function buildAcceptableVariants(expected: string, lang: LangCode, reading?: string): string[] {
  const variants: string[] = [];
  const base = normalizeAnswer(expected, lang);
  variants.push(base);

  if (reading) {
    // Em mandarim/japonês/russo, aceitar também Pinyin/transliteração exata como variante válida
    const cleanReading = normalizeAnswer(reading.replace(/^\/|\/$/g, ""), lang);
    if (cleanReading && ["zh", "ja", "ru", "fa", "ar", "el"].includes(lang)) {
      variants.push(cleanReading);
    }
  }

  if (lang === "de") {
    variants.push(base.replace(/ß/g, "ss"));
    variants.push(base.replace(/\bwohne\b/g, "lebe").replace(/\bwohnt\b/g, "lebt"));
  }
  if (lang === "en") {
    variants.push(
      base
        .replace(/\bi'm\b/g, "i am")
        .replace(/\bi've\b/g, "i have")
        .replace(/\bi'd\b/g, "i would")
        .replace(/\bpractise\b/g, "practice"),
    );
    variants.push(
      base
        .replace(/\bi am\b/g, "i'm")
        .replace(/\bi have\b/g, "i've")
        .replace(/\bi would\b/g, "i'd")
        .replace(/\bpractice\b/g, "practise"),
    );
  }
  if (lang === "es") {
    // Aceita tuteo <-> voseo e omissão de pronome sujeito
    variants.push(base.replace(/^(yo|nosotros|ella|él)\s+/i, ""));
    variants.push(
      base
        .replace(/\btú\b/g, "vos")
        .replace(/\beres\b/g, "sos")
        .replace(/\bvives\b/g, "vivís")
        .replace(/\bde argentina\b/g, "de la argentina"),
    );
  }
  if (lang === "it") {
    variants.push(base.replace(/^io\s+/i, ""));
    variants.push(`io ${base}`);
    variants.push(base.replace(/\babito\b/g, "vivo"));
  }
  if (lang === "zh") {
    variants.push(base.replace(/哪里/g, "哪儿").replace(/中文/g, "汉语"));
    variants.push(base.replace(/哪儿/g, "哪里").replace(/汉语/g, "中文"));
  }
  if (lang === "ru") {
    variants.push(base.replace(/ё/g, "е"));
  }
  if (lang === "el") {
    variants.push(base.replace(/ς/g, "σ"));
  }

  return [...new Set(variants)];
}

/** Avalia uma resposta aberta (tradução/transformação). */
export function evaluateTextAnswer(
  studentRaw: string,
  expected: string,
  lang: LangCode,
  ruleExplanation: string,
  reading?: string,
  extraAccepted: string[] = [],
): EvalOutcome {
  const project = getOdysseyProject(lang);
  const normStudent = normalizeAnswer(studentRaw, lang);
  const normExpected = normalizeAnswer(expected, lang);

  if (normStudent === normExpected) {
    return {
      status: "exact",
      points: 1,
      expected,
      explanation: `${project.praiseExact} ${ruleExplanation}`,
    };
  }

  const variants = [
    ...buildAcceptableVariants(expected, lang, reading),
    ...extraAccepted.map((x) => normalizeAnswer(x, lang)),
  ];

  if (variants.includes(normStudent)) {
    const extraHint =
      lang === "ru" && expected.includes("ё") && !studentRaw.includes("ё")
        ? " Lembrete didático: marque «ё» para fixar a tonicidade."
        : "";
    return {
      status: "variant",
      points: 1,
      expected,
      explanation: `${project.praiseVariant}${extraHint} ${ruleExplanation}`,
    };
  }

  const interference = detectPtBrInterference(studentRaw, lang);
  return {
    status: "wrong",
    points: 0,
    expected,
    explanation: ruleExplanation,
    interferenceWarning: interference,
  };
}

/** Conta palavras (ou caracteres CJK relevantes em mandarim/japonês) para redações. */
export function countWordsForLang(text: string, lang: LangCode): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (lang === "zh" || lang === "ja") {
    const cjk = (trimmed.match(/[\u4e00-\u9fff\u3040-\u30ff]/g) ?? []).length;
    const latinWords = trimmed
      .replace(/[\u4e00-\u9fff\u3040-\u30ff]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    return cjk + latinWords;
  }
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function evaluateEssayAnswer(
  text: string,
  minWords: number,
  lang: LangCode,
): EvalOutcome {
  const count = countWordsForLang(text, lang);
  const interference = detectPtBrInterference(text, lang);
  if (count >= minWords) {
    return {
      status: "open_ok",
      points: 1,
      expected: `Produção estrutural válida (>= ${minWords} ${lang === "zh" || lang === "ja" ? "caracteres/palavras" : "palavras"}).`,
      explanation:
        "Critério estrutural e extensão cumpridos no navegador (+1). A avaliação estilística, pragmática e de registro aprofundada ocorre quando você exportar o Boletim YAML e colá-lo no chat com seu tutor.",
      interferenceWarning: interference,
    };
  }
  return {
    status: "wrong",
    points: 0,
    expected: `Mínimo de ${minWords} palavras.`,
    explanation: `Extensão insuficiente (${count}/${minWords}). Amplie sua produção escrita.`,
    interferenceWarning: interference,
  };
}

/** Avalia um turno aberto da Conversação Diária (5 turnos · até 10 min) no Caderno Interativo. */
export function evaluateConversationTurn(
  text: string,
  lang: LangCode,
  ruleExplanation: string,
): EvalOutcome {
  const trimmed = text.trim();
  const interference = detectPtBrInterference(trimmed, lang);
  const minLen = lang === "zh" || lang === "ja" ? 1 : 2;
  if (trimmed.length >= minLen) {
    return {
      status: "open_ok",
      points: 1,
      expected: "Resposta pessoal coerente no idioma-alvo (+1).",
      explanation: `Turno registrado no Caderno (+1). ${ruleExplanation}`,
      interferenceWarning: interference,
    };
  }
  return {
    status: "wrong",
    points: 0,
    expected: "Resposta escrita no idioma estudado.",
    explanation: "Turno em branco ou curto demais. Escreva sua resposta completa.",
    interferenceWarning: interference,
  };
}
