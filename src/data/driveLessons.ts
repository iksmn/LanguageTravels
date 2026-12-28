import type { LangCode } from "./curriculum";
import { DRIVE_LESSONS_EXTRA } from "./driveLessonsExtra";
import { localizeWiki } from "../lib/wiki";
import { getContrastiveForLesson, type ContrastiveRow } from "./contrastiveGrammar";

export interface DriveLexicalRow {
  lemma: string;
  pos: string;
  pt: string;
  rank: string; // Ex.: "#8 (Top 10)" ou "não verificado"
  note?: string;
}

export interface DriveGrammarRule {
  title: string;
  summary: string;
  examples: string[];
}

export interface DriveDialogueLine {
  speaker: string; // Nome + idade 31+ ou "Você"
  target: string;
  pt: string;
  reading?: string;
}

export interface DriveExerciseItem {
  id: string;
  prompt: string;
  hint?: string;
  options?: string[];
  correctIndex?: number;
  expectedText?: string;
  extraAccepted?: string[];
  reading?: string;
  rule: string;
  minWords?: number;
}

export interface DriveExerciseUnit {
  id: string;
  kind: "mcq" | "text" | "reading" | "essay";
  title: string;
  subtitle: string;
  items: DriveExerciseItem[];
}

export interface DriveConversationPrompt {
  speaker: string;
  question: string;
  ptHint: string;
  focus: string;
}

export interface DriveOfficialLesson {
  lang: LangCode;
  day: number;
  island: number;
  title: string;
  titlePt: string;
  stageLabel: string;
  cefr: string;
  locationLabel: string;
  wikiUrl: string;
  /** Artigo original em inglês (preenchido na mesclagem). */
  wikiUrlEn?: string;
  /** Caminho público do PDF oficial original da pasta do Drive (ex.: /pdfs/fr/Archipel_Francophone_Jour_005.pdf). */
  pdfPath?: string;
  /** Nome da pasta específica do idioma no Google Drive. */
  driveFolder?: string;
  expressionOfDay?: { target: string; pt: string };
  objectives: string[];
  lexicalSource: string;
  lexicalAudit: DriveLexicalRow[];
  grammarRules: DriveGrammarRule[];
  /** Quadro estruturado de gramática contrastiva (<Idioma> ↔ PT-BR). */
  contrastiveTable?: ContrastiveRow[];
  /** Alerta principal de interferência do português brasileiro na aula. */
  interferenceTip?: string;
  dialogueTitle: string;
  dialogueContext: string;
  dialogue: DriveDialogueLine[];
  units: DriveExerciseUnit[];
  conversation: DriveConversationPrompt[];
  missionChecklist: string[];
}

export const DRIVE_LESSONS: Record<string, DriveOfficialLesson> = {
  /* =========================================================================
     FRANCÊS — Jour 005 (Archipel_Francophone_Jour_005.md)
     ========================================================================= */
  "fr:5": {
    lang: "fr",
    day: 5,
    island: 1,
    title: "Mes objectifs",
    titlePt: "Meus objetivos",
    stageLabel: "5. Connexion",
    cefr: "A1",
    locationLabel: "Bibliothèque Sainte-Geneviève, 10 Place du Panthéon, Paris 5e",
    wikiUrl: "https://en.wikipedia.org/wiki/Biblioth%C3%A8que_Sainte-Genevi%C3%A8ve",
    expressionOfDay: {
      target: "Petit à petit, l’oiseau fait son nid.",
      pt: "Pouco a pouco, o pássaro faz seu ninho (de grão em grão).",
    },
    objectives: [
      "Conectar apresentação, origens, idiomas, interesses e objetivos (fechamento dos 40 pares da Ilha 01: FR-033–040).",
      "Dominar 3 verbos do Top 60 (Lonsdale & Le Bras): avoir (#8), devoir (#39) e vouloir (#57), além da forma cortês je voudrais.",
      "Perguntar motivos com Pourquoi est-ce que ... ? e ligar verbos ao infinitivo direto vs. com preposição de (avoir envie de / avoir peur de).",
    ],
    lexicalSource: "Lonsdale & Le Bras (Routledge, 2009)",
    lexicalAudit: [
      { lemma: "avoir", pos: "verbo", pt: "ter", rank: "#8 (Top 10)", note: "j'ai, je n'ai pas, avez" },
      { lemma: "faire", pos: "verbo", pt: "fazer, cometer", rank: "#25 (Top 50)", note: "faire des erreurs" },
      { lemma: "devoir", pos: "verbo", pt: "dever, precisar", rank: "#39 (Top 50)", note: "je dois, elle doit" },
      { lemma: "vouloir", pos: "verbo", pt: "querer (cortês: gostaria)", rank: "#57 (Top 60)", note: "veux, voudrais, voulons, voulez, veulent" },
      { lemma: "comprendre", pos: "verbo", pt: "entender", rank: "#95 (Top 100)", note: "comprendre des films" },
      { lemma: "apprendre", pos: "verbo", pt: "aprender", rank: "#327 (Top 1.000)", note: "tu apprends (-s mudo)" },
      { lemma: "francophone", pos: "adj.", pt: "francófono(a)", rank: "temático", note: "pays francophones" },
    ],
    grammarRules: [
      {
        title: "Presente de vouloir (#57), devoir (#39) e avoir (#8)",
        summary: "Observe as terminações mudas: je/tu veux (-x), je/tu dois (-s), il/elle veut/doit (-t), nous -ons, vous -ez, ils veulent / doivent / ont.",
        examples: [
          "Je veux parler français avec confiance.",
          "Nous voulons lire des livres et comprendre des films.",
          "Je dois pratiquer un peu chaque jour.",
        ],
      },
      {
        title: "Ligação com o infinitivo: direta vs. obrigatória com de",
        summary: "vouloir, devoir, pouvoir, aimer ligam-se diretamente ao infinitivo (sem 'de'). Já expressões com avoir + substantivo exigem 'de'.",
        examples: [
          "Je voudrais voyager dans des pays francophones. (direto)",
          "J'ai envie de découvrir la culture française. (com de)",
          "Je n'ai pas peur de faire des erreurs. (nunca j'n'ai pas)",
        ],
      },
    ],
    dialogueTitle: "Devant la Bibliothèque Sainte-Geneviève",
    dialogueContext: "Quartier Latin (Paris 5e). Camille Delacroix (34) apresenta Antoine Mercier (38, jornalista de Marseille) ao viajante e a Étienne Moreau (36).",
    dialogue: [
      { speaker: "Camille (34)", target: "Bonjour ! Bienvenue au Quartier Latin ! Voici mon collègue Antoine, il vient de Marseille.", pt: "Olá! Bem-vindo ao Quartier Latin! Este é meu colega Antoine, ele vem de Marseille." },
      { speaker: "Antoine (38)", target: "Enchanté ! Étienne m'a dit que tu viens du Brésil. Pourquoi est-ce que tu apprends le français ?", pt: "Muito prazer! O Étienne me disse que você vem do Brasil. Por que você está aprendendo francês?" },
      { speaker: "Você", target: "Enchanté, Antoine ! Je veux parler français avec confiance et j'ai envie de découvrir la culture française.", pt: "Muito prazer, Antoine! Quero falar francês com confiança e tenho vontade de descobrir a cultura francesa." },
      { speaker: "Étienne (36)", target: "C'est un très bon objectif ! Et qu'est-ce que vous voulez faire à Paris cette semaine ?", pt: "É um ótimo objetivo! E o que vocês querem fazer em Paris esta semana?" },
      { speaker: "Você", target: "Je voudrais visiter des musées avec Camille et aussi voyager dans des pays francophones un jour.", pt: "Eu gostaria de visitar museus com a Camille e também viajar para países francófonos um dia." },
      { speaker: "Antoine (38)", target: "Super ! La Belgique, la Suisse et le Canada sont fascinants. Et comment est-ce que tu pratiques ?", pt: "Ótimo! A Bélgica, a Suíça e o Canadá são fascinantes. E como você pratica?" },
      { speaker: "Você", target: "Je dois pratiquer un peu chaque jour. Mais je n'ai pas peur de faire des erreurs !", pt: "Eu preciso praticar um pouco todos os dias. Mas não tenho medo de cometer erros!" },
      { speaker: "Camille (34)", target: "Bravo, c'est la clé ! Ici, à la bibliothèque, nous voulons lire des livres et comprendre des films en version originale.", pt: "Parabéns, essa é a chave! Aqui, na biblioteca, nós queremos ler livros e entender filmes em versão original." },
    ],
    units: [
      {
        id: "fr_d5_ex2_grammar",
        kind: "mcq",
        title: "Ex. 2 · Conjugação (vouloir, devoir, avoir) e Regência (8)",
        subtitle: "Atividade oficial do Jour 005 — selecione a forma correta para cada frase.",
        items: [
          { id: "J5-E2-1", prompt: "Je _____ parler français avec confiance.", options: ["veux", "veut", "voulons", "voulez"], correctIndex: 0, rule: "1ª pessoa singular de vouloir: je veux (terminação -x)." },
          { id: "J5-E2-2", prompt: "Qu'est-ce que vous _____ faire à Paris ?", options: ["veux", "voulons", "voulez", "veulent"], correctIndex: 2, rule: "Com vous, a terminação regular é -ez: vous voulez." },
          { id: "J5-E2-3", prompt: "Nous _____ lire des livres en français.", options: ["veux", "voulon", "voulons", "veulent"], correctIndex: 2, rule: "Com nous, use sempre -ons (com -s final mudo): nous voulons." },
          { id: "J5-E2-4", prompt: "Je _____ pratiquer un peu chaque jour.", options: ["dois", "doit", "devons", "devez"], correctIndex: 0, rule: "1ª pessoa singular de devoir: je dois (-s final mudo)." },
          { id: "J5-E2-5", prompt: "J'_____ envie de découvrir la culture française.", options: ["ai", "as", "a", "avons"], correctIndex: 0, rule: "Verbo avoir na 1ª pessoa: j'ai envie de + infinitivo." },
          { id: "J5-E2-6", prompt: "Je n'ai pas peur _____ faire des erreurs.", options: ["à", "de", "pour", "le"], correctIndex: 1, rule: "A expressão idiomática exige preposição de: avoir peur de + infinitivo." },
          { id: "J5-E2-7", prompt: "Vous _____ des livres d'histoire ?", options: ["ai", "as", "avons", "avez"], correctIndex: 3, rule: "2ª pessoa plural/formal de avoir: vous avez." },
          { id: "J5-E2-8", prompt: "Ils _____ voyager au Canada et en Belgique.", options: ["veux", "voulons", "voulez", "veulent"], correctIndex: 3, rule: "3ª pessoa plural de vouloir sofre mudança de radical: ils veulent." },
        ],
      },
      {
        id: "fr_d5_ex3_transform",
        kind: "text",
        title: "Ex. 3 · Transformação Estrutural (6)",
        subtitle: "Reescreva cada frase exatamente conforme o comando estrutural.",
        items: [
          { id: "J5-E3-1", prompt: "J'ai peur de faire des erreurs. → Passe para a negativa com «Je n'ai pas...»", expectedText: "Je n'ai pas peur de faire des erreurs.", rule: "Na negativa, J'ai volta a Je n'ai pas (nunca J'n'ai pas)." },
          { id: "J5-E3-2", prompt: "Tu veux parler français. → Transforme em pergunta com «Est-ce que»", expectedText: "Est-ce que tu veux parler français ?", rule: "Est-ce que + sujeito + verbo sem inversão." },
          { id: "J5-E3-3", prompt: "Je veux voyager en France. → Passe para a forma cortês com «Je voudrais»", expectedText: "Je voudrais voyager en France.", rule: "Condicional cortês de vouloir: Je voudrais + infinitivo direto." },
          { id: "J5-E3-4", prompt: "Je veux lire des livres. → Reescreva com o sujeito «Nous»", expectedText: "Nous voulons lire des livres.", rule: "Nous voulons (-ons obrigatório)." },
          { id: "J5-E3-5", prompt: "Tu apprends le français. → Pergunte «Por que você está aprendendo francês?» com «Pourquoi est-ce que»", expectedText: "Pourquoi est-ce que tu apprends le français ?", rule: "Pourquoi est-ce que + tu apprends le français ?" },
          { id: "J5-E3-6", prompt: "Je dois pratiquer chaque jour. → Reescreva com o sujeito «Elle»", expectedText: "Elle doit pratiquer chaque jour.", rule: "3ª pessoa singular de devoir: elle doit (-t final mudo)." },
        ],
      },
      {
        id: "fr_d5_ex4_translation",
        kind: "text",
        title: "Ex. 4 · Tradução Ativa PT-BR → FR (6 essenciais)",
        subtitle: "Tradução direta dos pares oficiais FR-033..040 + conexões da Ilha 01.",
        items: [
          { id: "J5-E4-1", prompt: "Quero falar francês com confiança.", expectedText: "Je veux parler français avec confiance.", rule: "vouloir liga-se diretamente ao infinitivo (Je veux parler)." },
          { id: "J5-E4-2", prompt: "Eu gostaria de viajar para países francófonos.", expectedText: "Je voudrais voyager dans des pays francophones.", rule: "Je voudrais + voyager dans des pays francophones." },
          { id: "J5-E4-3", prompt: "Tenho vontade de descobrir a cultura francesa.", expectedText: "J'ai envie de découvrir la culture française.", rule: "avoir envie de + infinitivo." },
          { id: "J5-E4-4", prompt: "Eu preciso/devo praticar um pouco todos os dias.", expectedText: "Je dois pratiquer un peu chaque jour.", rule: "devoir + infinitivo; chaque jour sempre no singular." },
          { id: "J5-E4-5", prompt: "O que você quer fazer em Paris? (formal: vous)", expectedText: "Qu'est-ce que vous voulez faire à Paris ?", rule: "Qu'est-ce que + vous voulez faire à Paris ?" },
          { id: "J5-E4-6", prompt: "Não tenho medo de cometer erros.", expectedText: "Je n'ai pas peur de faire des erreurs.", rule: "Em francês usa-se faire des erreurs." },
        ],
      },
      {
        id: "fr_d5_ex5_essay",
        kind: "essay",
        title: "Ex. 5 · Production écrite (6 a 8 frases)",
        subtitle: "Conecte apresentação, origem, desejo (Je voudrais), vontade (J'ai envie de), rotina (Je dois) e atitude (Je n'ai pas peur de).",
        items: [
          {
            id: "J5-W1",
            prompt: "Escreva sem consulta 6 a 8 frases em francês (mínimo 25 palavras para liberar conferência; meta A1: 45–85 palavras) conectando quem você é, seus interesses e seus objetivos com o francês.",
            minWords: 25,
            rule: "Critérios: apresentação + Je veux / Je voudrais + J'ai envie de + Je dois + Je n'ai pas peur de.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "Antoine (38)", question: "Pourquoi est-ce que tu apprends le français ?", ptHint: "Por que você está aprendendo francês?", focus: "parce que / pour + infinitivo" },
      { speaker: "Étienne (36)", question: "Qu'est-ce que vous voulez faire à Paris cette semaine ?", ptHint: "O que vocês querem fazer em Paris esta semana?", focus: "vouloir + infinitivo" },
      { speaker: "Camille (34)", question: "Dans quels pays francophones est-ce que tu voudrais voyager ?", ptHint: "Para quais países francófonos você gostaria de viajar?", focus: "Je voudrais voyager..." },
      { speaker: "Antoine (38)", question: "Qu'est-ce que tu dois faire chaque jour pour progresser ?", ptHint: "O que você precisa fazer cada dia para progredir?", focus: "Je dois pratiquer..." },
      { speaker: "Camille (34)", question: "Est-ce que tu as peur de faire des erreurs quand tu parles français ?", ptHint: "Você tem medo de cometer erros quando fala francês?", focus: "Je n'ai pas peur de..." },
    ],
    missionChecklist: [
      "Importar fr_ile01_jour005.csv (IDs FR-033–040) no Anki, fechando os 40 pares oficiais da Ilha 01.",
      "Praticar os flashcards FR-033–040 nos dois sentidos e revisar FR-025–032.",
      "Copiar manualmente os cartões e ler em voz alta o diálogo diante da Bibliothèque Sainte-Geneviève (10 min).",
      "Concluir os exercícios do Jour 005 no Caderno Interativo (trava 100%).",
      "Realizar os 5 turnos de Conversação Diária e copiar o Boletim YAML ao encerrar.",
    ],
  },

  /* =========================================================================
     ALEMÃO — Tag 002 (DE_002_Meine_Herkunft.md)
     ========================================================================= */
  "de:2": {
    lang: "de",
    day: 2,
    island: 1,
    title: "Meine Herkunft",
    titlePt: "Minhas origens",
    stageLabel: "2. Construction (Aufbau)",
    cefr: "A1",
    locationLabel: "Am Kupfergraben, Ortsteil Mitte (diante da Museumsinsel), Berlin",
    wikiUrl: "https://en.wikipedia.org/wiki/Museum_Island",
    expressionOfDay: {
      target: "Aller Anfang ist schwer — aber gemeinsam geht es leichter.",
      pt: "Todo começo é difícil — mas juntos fica mais leve.",
    },
    objectives: [
      "Perguntar e informar origem (Woher? → kommen aus) e residência atual (Wo? → leben/wohnen in).",
      "Distinguir países sem artigo (Brasilien, Deutschland, Österreich) de países com artigo obrigatório no dativo (aus der Schweiz / in der Schweiz).",
      "Aplicar a regra V2 com conjunções de posição 0 (und, aber) e advérbio topicalizado (Jetzt lebe ich...).",
    ],
    lexicalSource: "Tschirner & Möhring (Routledge, 2ª ed., 2020)",
    lexicalAudit: [
      { lemma: "der / die / das", pos: "artigo", pt: "o, a, os, as", rank: "#1 (Top 1.000)", note: "aus der Schweiz (dat. fem.)" },
      { lemma: "aber", pos: "conj.", pt: "mas, porém", rank: "#31 (Top 1.000)", note: "posição 0 na regra V2" },
      { lemma: "aus", pos: "prep.", pt: "de (origem)", rank: "#37 (Top 1.000)", note: "sempre rege dativo" },
      { lemma: "kommen", pos: "verbo", pt: "vir; ser de", rank: "#62 (Top 1.000)", note: "komme, kommst, kommt, kommen" },
      { lemma: "jetzt", pos: "adv.", pt: "agora", rank: "#72 (Top 1.000)", note: "Jetzt lebe ich..." },
      { lemma: "leben", pos: "verbo", pt: "viver", rank: "#98 (Top 1.000)", note: "lebe, lebst, lebt, leben" },
      { lemma: "Schweiz", pos: "subst.", pt: "Suíça", rank: "#763 (Top 1.000)", note: "die Schweiz → aus/in der Schweiz" },
    ],
    grammarRules: [
      {
        title: "Origem (Woher? → aus) × Residência (Wo? → in) + die Schweiz",
        summary: "Brasilien, Deutschland e Österreich não levam artigo. Já die Schweiz exige artigo feminino no dativo: aus der Schweiz / in der Schweiz.",
        examples: [
          "Ich komme aus Brasilien und wohne in Berlin.",
          "Er kommt aus Österreich und lebt in Wien.",
          "Sie kommt aus der Schweiz und spricht Deutsch.",
        ],
      },
      {
        title: "Regra V2 com und / aber (posição 0) e Jetzt topicalizado",
        summary: "und e aber não contam como 1ª posição. Se a oração começar com Jetzt, o verbo conjugado permanece obrigatoriamente na 2ª posição.",
        examples: [
          "Ich komme aus Deutschland, aber ich lebe jetzt in Brasilien.",
          "Jetzt lebe ich in Berlin. (nunca: Jetzt ich lebe...)",
        ],
      },
    ],
    dialogueTitle: "Begegnung an der Spree",
    dialogueContext: "Café às margens do rio Spree diante da Museumsinsel (Berlin-Mitte). Katharina (34) apresenta Matthias (39, Viena) e Elisabeth (35, Zurique) a Lukas (36, Berlim).",
    dialogue: [
      { speaker: "Katharina (34)", target: "Guten Tag, Lukas! Schön, Sie wiederzusehen! Das sind Matthias Gruber und Elisabeth Keller.", pt: "Olá, Lukas! Que bom revê-lo! Estes são Matthias Gruber e Elisabeth Keller." },
      { speaker: "Lukas (36)", target: "Guten Tag! Ich heiße Lukas Hoffmann. Woher kommen Sie?", pt: "Olá! Meu nome é Lukas Hoffmann. De onde vocês são?" },
      { speaker: "Matthias (39)", target: "Ich komme aus Österreich, aus Wien. Ich bin Österreicher.", pt: "Sou da Áustria, de Viena. Sou austríaco." },
      { speaker: "Elisabeth (35)", target: "Und ich komme aus der Schweiz, aus Zürich. Ich bin Schweizerin.", pt: "E eu sou da Suíça, de Zurique. Sou suíça." },
      { speaker: "Lukas (36)", target: "Wohnen Sie jetzt auch in Berlin?", pt: "Vocês moram agora também em Berlim?" },
      { speaker: "Elisabeth (35)", target: "Nein, ich lebe in Zürich, aber ich bin diese Woche in Berlin.", pt: "Não, vivo em Zurique, mas estou em Berlim nesta semana." },
      { speaker: "Katharina (34)", target: "Ja! Ich komme aus Hamburg, aber ich lebe jetzt in Berlin.", pt: "Sim! Sou de Hamburgo, mas vivo agora em Berlim." },
      { speaker: "Matthias (39)", target: "Sagen Sie mal: Wollen wir uns duzen? Ich bin Matthias.", pt: "Digam-me uma coisa: vamos nos tratar por «du»? Eu sou o Matthias." },
    ],
    units: [
      {
        id: "de_d2_ub02_konjugation",
        kind: "mcq",
        title: "Übung 02 & 03 · Präsens + Herkunft/Wohnort (8)",
        subtitle: "Atividades oficiais do Tag 002 (kommen, leben, sprechen, aus/aus der/in/in der).",
        items: [
          { id: "DE2-U2-1", prompt: "Woher _____ du? (kommen)", options: ["komme", "kommst", "kommt", "kommen"], correctIndex: 1, rule: "2ª pessoa informal (du): terminação -st → kommst." },
          { id: "DE2-U2-2", prompt: "Matthias _____ in Wien. (leben)", options: ["lebe", "lebst", "lebt", "leben"], correctIndex: 2, rule: "3ª pessoa singular (er/Matthias): terminação -t → lebt." },
          { id: "DE2-U2-3", prompt: "Elisabeth kommt aus der Schweiz und _____ Deutsch. (sprechen)", options: ["spreche", "sprecht", "spricht", "sprechen"], correctIndex: 2, rule: "Verbo forte sprechen sofre troca e → i na 3ª pessoa: spricht." },
          { id: "DE2-U2-4", prompt: "_____ ihr jetzt in Berlin? (wohnen)", options: ["Wohnst", "Wohnt", "Wohnen", "Wohne"], correctIndex: 1, rule: "2ª pessoa plural informal (ihr): terminação -t → Wohnt." },
          { id: "DE2-U3-1", prompt: "Elisabeth kommt _____ Schweiz.", options: ["aus", "aus der", "in", "von"], correctIndex: 1, rule: "die Schweiz exige artigo feminino no dativo: aus der Schweiz." },
          { id: "DE2-U3-2", prompt: "Zürich liegt _____ Schweiz.", options: ["in", "in der", "aus", "aus der"], correctIndex: 1, rule: "Localização estática na Suíça: in der Schweiz." },
          { id: "DE2-U3-3", prompt: "Matthias kommt _____ Österreich und lebt in Wien.", options: ["aus", "aus der", "von", "in der"], correctIndex: 0, rule: "Österreich não leva artigo: aus Österreich." },
          { id: "DE2-U6-1", prompt: "Dialogverständnis: «Matthias Gruber kommt aus der Schweiz.»", options: ["Richtig (R)", "Falsch (F) — ele é da Áustria (Wien)"], correctIndex: 1, rule: "No diálogo, Matthias diz: «Ich komme aus Österreich, aus Wien.»" },
        ],
      },
      {
        id: "de_d2_ub05_satzbau",
        kind: "text",
        title: "Übung 04 & 05 · Nacionalidades e Ordem V2 (5)",
        subtitle: "Ordene os elementos respeitando estritamente a regra V2 (verbo na 2ª posição).",
        items: [
          { id: "DE2-U5-1", prompt: "Ordene (comece por «Katharina»): aus Hamburg / kommt / Katharina / .", expectedText: "Katharina kommt aus Hamburg.", extraAccepted: ["Aus Hamburg kommt Katharina."], rule: "Sujeito (1ª) + verbo kommt (2ª) + aus Hamburg." },
          { id: "DE2-U5-2", prompt: "Ordene a pergunta formal: leben / jetzt / Sie / wo / ?", expectedText: "Wo leben Sie jetzt?", rule: "Interrogativo Wo (1ª) + verbo leben (2ª) + Sie + jetzt." },
          { id: "DE2-U5-3", prompt: "Ordene começando por «Jetzt»: jetzt / lebe / in Berlin / ich / .", expectedText: "Jetzt lebe ich in Berlin.", rule: "Regra V2: com Jetzt na 1ª posição, o verbo lebe vem em 2º e ich em 3º!" },
          { id: "DE2-U5-4", prompt: "Ordene: aus der Schweiz / kommt / Elisabeth / spricht / Deutsch / und / .", expectedText: "Elisabeth kommt aus der Schweiz und spricht Deutsch.", rule: "und ocupa posição 0 conectando duas ações de Elisabeth." },
          { id: "DE2-U4-1", prompt: "Complete o masculino sem artigo: Deutschland → Sie ist Deutsche. / Er ist ___.", expectedText: "Deutscher", extraAccepted: ["Er ist Deutscher."], rule: "Sem artigo após sein, o substantivo adjetivado masculino é Deutscher." },
        ],
      },
      {
        id: "de_d2_ub01_translation",
        kind: "text",
        title: "Übung 01 · Übersetzen Sie ins Deutsche (6)",
        subtitle: "Tradução ativa PT-BR → DE dos pares oficiais DE-009 a DE-016.",
        items: [
          { id: "DE2-U1-1", prompt: "De onde você é? (formal)", expectedText: "Woher kommen Sie?", rule: "Woher + kommen + Sie (maiúsculo)." },
          { id: "DE2-U1-2", prompt: "Sou do Brasil.", expectedText: "Ich komme aus Brasilien.", rule: "Origem usa kommen aus (nunca von)." },
          { id: "DE2-U1-3", prompt: "E de onde você é? (informal)", expectedText: "Und woher kommst du?", rule: "Informal du → kommst." },
          { id: "DE2-U1-4", prompt: "Sou da Alemanha, mas vivo agora no Brasil.", expectedText: "Ich komme aus Deutschland, aber ich lebe jetzt in Brasilien.", extraAccepted: ["Ich komme aus Deutschland, aber jetzt lebe ich in Brasilien."], rule: "aber ocupa posição 0; ambas as ordens V2 são válidas." },
          { id: "DE2-U1-5", prompt: "Ele é da Áustria e vive em Viena.", expectedText: "Er kommt aus Österreich und lebt in Wien.", rule: "Österreich sem artigo; 3ª pessoa kommt / lebt." },
          { id: "DE2-U1-6", prompt: "Ela é da Suíça e fala alemão.", expectedText: "Sie kommt aus der Schweiz und spricht Deutsch.", rule: "aus der Schweiz + spricht (e → i)." },
        ],
      },
      {
        id: "de_d2_ub07_essay",
        kind: "essay",
        title: "Übung 07 · Schriftlicher Ausdruck (Meine Herkunft)",
        subtitle: "Produção escrita sem consulta (6 a 8 frases combinando Tag 001 e Tag 002).",
        items: [
          {
            id: "DE2-W1",
            prompt: "Escreva 6 a 8 frases em alemão (mín. 20 palavras): cumprimente, diga nome, nacionalidade, origem (kommen aus), onde mora (wohnen/leben in), idiomas (sprechen/lernen) e use «und» e «aber».",
            minWords: 20,
            rule: "Avaliação estrutural no navegador + revisão estilística via Boletim YAML.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "Lukas (36)", question: "Guten Tag! Wie geht es Ihnen? Wie heißen Sie?", ptHint: "Olá! Como vai? Como você se chama?", focus: "Retomada automática Tag 001" },
      { speaker: "Katharina (34)", question: "Woher kommen Sie? Was sind Sie von Nationalität?", ptHint: "De onde você é? Qual é sua nacionalidade?", focus: "kommen aus + nacionalidade sem artigo" },
      { speaker: "Matthias (39)", question: "Wo leben Sie jetzt? Wohnen Sie in Brasilien oder in Deutschland?", ptHint: "Onde você vive agora?", focus: "Contraste aus × in" },
      { speaker: "Elisabeth (35)", question: "Woher kommt Elisabeth Keller? Und wo lebt Katharina jetzt?", ptHint: "De onde vem Elisabeth e onde mora Katharina agora?", focus: "3ª pessoa + aus der Schweiz" },
      { speaker: "Matthias (39)", question: "Wollen wir uns duzen? Und woher kommst du genau?", ptHint: "Vamos nos tratar por «du»? De onde você vem exatamente?", focus: "Transição Sie → du" },
    ],
    missionChecklist: [
      "Importar de_insel01_tag002.csv (DE-009 a DE-016) no Anki e estudar nos dois sentidos.",
      "Treinar em voz alta ö (Österreich), ü (Zürich), sch+w (Schweiz) e -er final (aber).",
      "Copiar manualmente o diálogo Begegnung an der Spree e ler 2 vezes em voz alta.",
      "Resolver as Übungen 01–07 do Tag 002 no Caderno Interativo (trava 100%).",
      "Realizar os 10 minutos do Tägliches Gespräch e exportar o Boletim YAML.",
    ],
  },

  /* =========================================================================
     INGLÊS — Day 001, 002 & 003 (English_Odyssey_Instrucoes_LLM.md + CSVs)
     ========================================================================= */
  "en:1": {
    lang: "en",
    day: 1,
    island: 1,
    title: "Introducing Yourself",
    titlePt: "Apresentação pessoal, interesses e metas (B1)",
    stageLabel: "1. Exploration",
    cefr: "B1",
    locationLabel: "Greenwich & Central London, England",
    wikiUrl: "https://en.wikipedia.org/wiki/Greenwich",
    expressionOfDay: {
      target: "Beyond words, beyond borders.",
      pt: "Além das palavras, além das fronteiras.",
    },
    objectives: [
      "Apresentar origem, interesses intelectuais, rotina de estudo e metas em inglês britânico (en-GB) nível B1.",
      "Contrastar Present Simple, Present Continuous, Present Perfect e Present Perfect Continuous (since/for).",
      "Evitar interferências clássicas PT-BR → EN (Although... but, practise vs. practice, spend time + -ing).",
    ],
    lexicalSource: "Brezina & Gablasova (2023) · Davies & Gardner",
    lexicalAudit: [
      { lemma: "particularly", pos: "adv.", pt: "particularmente, especialmente", rank: "Top 1.000", note: "particularly interested in" },
      { lemma: "improve", pos: "verb", pt: "melhorar, aprimorar", rank: "Top 1.000", note: "improve my ability" },
      { lemma: "although", pos: "conj.", pt: "embora", rank: "Top 500", note: "NUNCA seguido de 'but'" },
      { lemma: "practise", pos: "verb (UK)", pt: "praticar", rank: "Top 1.000", note: "verbo UK: practise; subst.: practice" },
      { lemma: "confident", pos: "adj.", pt: "confiante", rank: "Top 1.500", note: "become more confident" },
    ],
    grammarRules: [
      {
        title: "Present Perfect Continuous & spend time + -ing",
        summary: "Para ações iniciadas no passado que continuam hoje, use have/has been + -ing. Após spend time, use gerúndio (-ing).",
        examples: [
          "I've been studying English for quite some time.",
          "I spend some of my free time learning foreign languages.",
        ],
      },
      {
        title: "Concessão com Although (sem 'but'!)",
        summary: "Em inglês, 'Although' já introduz o contraste — adicionar 'but' na oração principal é erro clássico de interferência do português.",
        examples: [
          "Although I can understand English, I still need to practise speaking.",
        ],
      },
    ],
    dialogueTitle: "A New Chapter",
    dialogueContext: "Um café em Londres. William Ashford (36, engenheiro de software) e Eleanor Bennett (34, historiadora) conversam sobre idiomas, ciência e decidem visitar Greenwich.",
    dialogue: [
      { speaker: "William (36)", target: "So you've been studying English for quite some time now — what keeps you motivated?", pt: "Então você estuda inglês há bastante tempo — o que o mantém motivado?" },
      { speaker: "Você", target: "I'm particularly interested in science and technology, and I'd like to express myself more clearly.", pt: "Tenho interesse especial por ciência e tecnologia e gostaria de me expressar com mais clareza." },
      { speaker: "Eleanor (34)", target: "That makes complete sense. Although you already understand a lot, speaking regularly changes everything.", pt: "Faz todo sentido. Embora você já entenda bastante, falar regularmente muda tudo." },
      { speaker: "Você", target: "Exactly. I'm also keen to learn more about British history and culture while we're in London.", pt: "Exatamente. Também tenho muita vontade de aprender mais sobre a história e a cultura britânicas." },
      { speaker: "Eleanor (34)", target: "Then let's start in Greenwich tomorrow — our journey has already begun.", pt: "Então vamos começar em Greenwich amanhã — nossa jornada já começou." },
    ],
    units: [
      {
        id: "en_d1_grammar",
        kind: "mcq",
        title: "Part A · Grammar & Usage B1 (5)",
        subtitle: "Atividade oficial do Day 001 — tempos verbais, colocações e contraste PT-BR → EN.",
        items: [
          { id: "EN1-G1", prompt: "I _____ English for quite some time.", options: ["study", "am studying", "have been studying", "was study"], correctIndex: 2, rule: "Ação iniciada no passado que continua no presente com 'for' exige Present Perfect Continuous." },
          { id: "EN1-G2", prompt: "I spend some of my free time _____ foreign languages.", options: ["learn", "to learn", "learning", "learned"], correctIndex: 2, rule: "Colocação fixa: spend time + verbo em -ing." },
          { id: "EN1-G3", prompt: "Escolha a frase gramaticalmente correta:", options: ["Although I understand English, but I need to practise.", "Although I understand English, I still need to practise speaking.", "Although I understanding English, I need practise."], correctIndex: 1, rule: "Nunca use 'but' após oração iniciada por 'Although'." },
          { id: "EN1-G4", prompt: "I'm keen _____ more about British history.", options: ["learn", "to learn", "for learning", "of learn"], correctIndex: 1, rule: "Estrutura britânica natural: be keen to + infinitivo (ou be keen on + -ing)." },
          { id: "EN1-G5", prompt: "My main goal is to become more _____ when speaking English.", options: ["confidence", "confident", "confidently", "confide"], correctIndex: 1, rule: "Após 'become more', usa-se o adjetivo 'confident'." },
        ],
      },
      {
        id: "en_d1_translation",
        kind: "text",
        title: "Part B · Active Translation PT-BR → EN (5)",
        subtitle: "Tradução dos pares oficiais EN-001..008 (aceita variantes UK/US e contrações).",
        items: [
          { id: "EN1-T1", prompt: "Sou do Brasil e português é minha língua materna.", expectedText: "I'm from Brazil, and Portuguese is my first language.", rule: "EN-001: contração I'm ou I am plenamente aceitas." },
          { id: "EN1-T2", prompt: "Tenho interesse especial por ciência e tecnologia.", expectedText: "I'm particularly interested in science and technology.", rule: "EN-002: interested in (nunca 'interested for')." },
          { id: "EN1-T3", prompt: "Estudo inglês há bastante tempo.", expectedText: "I've been studying English for quite some time.", rule: "EN-004: Present Perfect Continuous." },
          { id: "EN1-T4", prompt: "Embora eu consiga entender inglês, ainda preciso praticar a conversação.", expectedText: "Although I can understand English, I still need to practise speaking.", rule: "EN-007: sem 'but'; practise/practice aceitos." },
          { id: "EN1-T5", prompt: "Meu principal objetivo é ganhar mais confiança ao falar inglês.", expectedText: "My main goal is to become more confident when speaking English.", rule: "EN-008: become more confident when speaking." },
        ],
      },
      {
        id: "en_d1_essay",
        kind: "essay",
        title: "Part C · Written Production (B1)",
        subtitle: "Escreva um parágrafo de apresentação (mín. 35 palavras; meta B1: 80–120 palavras).",
        items: [
          {
            id: "EN1-W1",
            prompt: "Write a short paragraph introducing yourself, your interests in science/technology or culture, how long you have been studying English, and your main goal (use 'Although' once without 'but').",
            minWords: 35,
            rule: "Avaliação estrutural no navegador + revisão estilística B1/B2 via Boletim YAML.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "William (36)", question: "How long have you been studying English, and what sparked your interest?", ptHint: "Há quanto tempo você estuda inglês e o que despertou seu interesse?", focus: "Present Perfect Continuous" },
      { speaker: "Eleanor (34)", question: "Which aspects of British history or culture are you keen to explore?", ptHint: "Quais aspectos da história ou cultura britânica você quer explorar?", focus: "be keen to + infinitivo" },
      { speaker: "William (36)", question: "What do you find most challenging: listening, reading, or speaking?", ptHint: "O que você acha mais desafiador?", focus: "Although... (sem but)" },
      { speaker: "Eleanor (34)", question: "How do you usually spend your free time?", ptHint: "Como você costuma passar seu tempo livre?", focus: "spend time + -ing" },
      { speaker: "William (36)", question: "What is your main goal for these 90 days of The English Odyssey?", ptHint: "Qual é sua principal meta nestes 90 dias?", focus: "My main goal is to..." },
    ],
    missionChecklist: [
      "Importar en_island01_day001.csv (EN-001–008) no Anki.",
      "Praticar flashcards EN-001–008 nos dois sentidos (EN ↔ PT-BR).",
      "Ler o diálogo A New Chapter em voz alta com foco em ritmo e entonação.",
      "Concluir Parts A, B e C no Caderno Interativo (trava 100%).",
      "Realizar os 5 turnos de conversação e copiar o Boletim YAML.",
    ],
  },

  "en:2": {
    lang: "en",
    day: 2,
    island: 1,
    title: "Origins, Nationalities and Cultural Identity",
    titlePt: "Origens, nacionalidades e identidade cultural (UK × Irlanda)",
    stageLabel: "2. Construction",
    cefr: "B1–B2",
    locationLabel: "Royal Observatory Greenwich, Blackheath Avenue, London SE10",
    wikiUrl: "https://en.wikipedia.org/wiki/Royal_Observatory,_Greenwich",
    objectives: [
      "Distinguir com precisão United Kingdom, Great Britain, England, Scotland, Wales, Northern Ireland e Republic of Ireland.",
      "Corrigir interferências PT-BR: 'was born' (nunca 'I borned') e 'living abroad' (nunca 'in abroad').",
      "Dominar os 8 pares oficiais EN-009 a EN-016 (A1–B2).",
    ],
    lexicalSource: "Brezina & Gablasova (2023)",
    lexicalAudit: [
      { lemma: "abroad", pos: "adv.", pt: "no exterior", rank: "Top 1.500", note: "sem preposição 'in'!" },
      { lemma: "distinct", pos: "adj.", pt: "distinto, bem diferenciado", rank: "Top 2.000", note: "all distinct identities" },
      { lemma: "shape", pos: "verb", pt: "moldar, dar forma", rank: "Top 1.000", note: "how history shapes identity" },
      { lemma: "considerably", pos: "adv.", pt: "consideravelmente", rank: "Top 2.500", note: "vary considerably (B2)" },
    ],
    grammarRules: [
      {
        title: "was born × abroad (sem preposição in)",
        summary: "Em inglês, 'nascer' é passiva (I was born in...) e 'abroad' é advérbio (dispensa 'in').",
        examples: [
          "I was born in Brazil, and I grew up in a medium-sized city.",
          "Living abroad can change the way you look at your own culture.",
        ],
      },
    ],
    dialogueTitle: "Standing on the Prime Meridian",
    dialogueContext: "Royal Observatory Greenwich (London SE10). William (36), Eleanor (34), Charlotte Morgan (33, Cardiff) e Alistair Campbell (42, Edimburgo) discutem identidade no Reino Unido.",
    dialogue: [
      { speaker: "Alistair (42)", target: "Many visitors confuse England with the whole of the United Kingdom, which always makes a Scot smile.", pt: "Muitos visitantes confundem a Inglaterra com todo o Reino Unido, o que sempre faz um escocês sorrir." },
      { speaker: "Charlotte (33)", target: "Exactly! In the United Kingdom, Scottish, Welsh, English and Northern Irish identities are all distinct.", pt: "Exatamente! No Reino Unido, as identidades escocesa, galesa, inglesa e norte-irlandesa são todas distintas." },
      { speaker: "Você", target: "I've always been curious about how history shapes national identity — even when people share a language.", pt: "Sempre tive curiosidade sobre como a história molda a identidade nacional — mesmo quando as pessoas compartilham um idioma." },
      { speaker: "Eleanor (34)", target: "And living abroad can completely change the way you look at your own culture too.", pt: "E morar no exterior também pode mudar completamente a forma como você enxerga sua própria cultura." },
    ],
    units: [
      {
        id: "en_d2_part_a",
        kind: "mcq",
        title: "Part A · Grammar & Cultural Precision (5)",
        subtitle: "Atividade oficial do Day 002 — origens, passiva 'was born' e concessão.",
        items: [
          { id: "EN2-A1", prompt: "Escolha a frase correta:", options: ["I borned in Brazil.", "I was born in Brazil.", "I am borned in Brazil."], correctIndex: 1, rule: "Usa-se sempre a voz passiva 'was born'." },
          { id: "EN2-A2", prompt: "_____ can change the way you look at your own culture.", options: ["Living in abroad", "Living abroad", "Live in abroad"], correctIndex: 1, rule: "'abroad' não aceita preposição 'in'." },
          { id: "EN2-A3", prompt: "Although people share British citizenship, _____.", options: ["but their cultural identities are distinct", "their cultural identities are distinct", "however but they are distinct"], correctIndex: 1, rule: "Nunca usar 'but' após 'Although'." },
          { id: "EN2-A4", prompt: "I've always been curious _____ how history shapes national identity.", options: ["about", "for", "of", "in"], correctIndex: 0, rule: "Regência padrão: curious about." },
          { id: "EN2-A5", prompt: "Even when people share a language, their traditions can vary _____.", options: ["considerable", "considerably", "consideration"], correctIndex: 1, rule: "Modificador de verbo (vary) exige advérbio: considerably." },
        ],
      },
      {
        id: "en_d2_part_b",
        kind: "text",
        title: "Part B · Active Translation EN-009..016 (4)",
        subtitle: "Traduza para o inglês evitando interferências PT-BR.",
        items: [
          { id: "EN2-B1", prompt: "Nasci no Brasil e cresci em uma cidade de porte médio.", expectedText: "I was born in Brazil, and I grew up in a medium-sized city.", rule: "EN-009: was born + grew up." },
          { id: "EN2-B2", prompt: "Embora eu more no Brasil, gosto de aprender sobre diferentes culturas.", expectedText: "Although I live in Brazil, I enjoy learning about different cultures.", rule: "EN-010: Although sem 'but'; enjoy + -ing." },
          { id: "EN2-B3", prompt: "Morar no exterior pode mudar a forma como você enxerga a sua própria cultura.", expectedText: "Living abroad can change the way you look at your own culture.", rule: "EN-013: Living abroad (sem 'in')." },
          { id: "EN2-B4", prompt: "Muitas pessoas confundem a Inglaterra com todo o Reino Unido.", expectedText: "Many people confuse England with the whole of the United Kingdom.", rule: "EN-011: confuse A with B." },
        ],
      },
    ],
    conversation: [
      { speaker: "Alistair (42)", question: "Where were you born, and what is your hometown like?", ptHint: "Onde você nasceu e como é sua cidade natal?", focus: "was born / grew up" },
      { speaker: "Charlotte (33)", question: "How do regional identities vary across Brazil?", ptHint: "Como as identidades regionais variam pelo Brasil?", focus: "distinct / vary considerably" },
      { speaker: "Eleanor (34)", question: "Do you think living abroad changes how we see our home country?", ptHint: "Você acha que morar fora muda como vemos nosso país?", focus: "living abroad" },
      { speaker: "James (39)", question: "Why is it important not to confuse England with the UK or Ireland?", ptHint: "Por que é importante não confundir Inglaterra com Reino Unido ou Irlanda?", focus: "confuse A with B" },
      { speaker: "Amelia (35)", question: "Which aspects of history have shaped your own city?", ptHint: "Que aspectos da história moldaram sua própria cidade?", focus: "how history shapes..." },
    ],
    missionChecklist: [
      "Importar en_island01_day002.csv (EN-009–016) no Anki.",
      "Revisar EN-001–008 e praticar EN-009–016 nos dois sentidos.",
      "Concluir Parts A e B do Day 002 no Caderno Interativo.",
      "Praticar os 5 turnos de conversação em Greenwich e exportar o Boletim YAML.",
    ],
  },

  /* =========================================================================
     ESPANHOL — Día 002 (build_pdf_aula002.py)
     ========================================================================= */
  "es:2": {
    lang: "es",
    day: 2,
    island: 1,
    title: "Mis orígenes",
    titlePt: "Minhas origens (tú, vos e usted)",
    stageLabel: "2. Construcción",
    cefr: "A1",
    locationLabel: "Calle de las Huertas, Barrio de las Letras, Madrid Centro",
    wikiUrl: "https://en.wikipedia.org/wiki/Barrio_de_las_Letras",
    expressionOfDay: {
      target: "Una lengua es un viaje. Cada palabra abre una puerta.",
      pt: "Um idioma é uma viagem. Cada palavra abre uma porta.",
    },
    objectives: [
      "Dominar ser, venir (vengo, vienes, viene) e vivir no presente do indicativo.",
      "Contrastar os três tratamentos do mundo hispânico: tú (tuteo), vos (voseo rio-platense: sos, venís, vivís) e usted (formal).",
      "Evitar interferências PT-BR: 'de Brasil' (sem del), 'en España' (sem la), 'pero' (não mas) e tilde em dónde/portugués.",
    ],
    lexicalSource: "Davies & Hayward Davies (Routledge, 2017)",
    lexicalAudit: [
      { lemma: "ser", pos: "verbo", pt: "ser", rank: "#8 (Top 10)", note: "tú eres / vos sos / usted es" },
      { lemma: "venir", pos: "verbo", pt: "vir", rank: "#92 (Top 100)", note: "vengo, vienes/venís, viene" },
      { lemma: "vivir", pos: "verbo", pt: "viver, morar", rank: "#128 (Top 200)", note: "vivo, vives/vivís, vive, vivimos" },
      { lemma: "pero", pos: "conj.", pt: "mas", rank: "#26 (Top 50)", note: "nunca escrever 'mas' (sem tilde) por 'pero'" },
    ],
    grammarRules: [
      {
        title: "Tratamentos: tú (Espanha) × vos (Argentina/Uruguai) × usted (formal)",
        summary: "No espanhol rio-platense (Buenos Aires e Montevideo), vos é padrão culto e legítimo.",
        examples: [
          "¿De dónde es usted? (formal) / ¿De dónde eres tú? (tuteo) / ¿De dónde sos vos? (voseo)",
          "¿Dónde vives ahora? (tú) / ¿Dónde vivís ahora? (vos)",
        ],
      },
    ],
    dialogueTitle: "Encuentro en el Barrio de las Letras",
    dialogueContext: "Calle de las Huertas (Madrid). Alejandro Martín (36, Madrid), Lucía Navarro (34, Valencia) e Sofía Fernández (33, Buenos Aires) conversam sobre origens e variantes do espanhol.",
    dialogue: [
      { speaker: "Alejandro (36)", target: "¡Hola! Bienvenidos al Barrio de las Letras. ¿De dónde es usted?", pt: "Olá! Bem-vindos ao Barrio de las Letras. De onde o senhor/você é?" },
      { speaker: "Você", target: "Soy de Brasil, pero ahora estoy en Madrid para aprender español.", pt: "Sou do Brasil, mas agora estou em Madrid para aprender espanhol." },
      { speaker: "Lucía (34)", target: "¡Qué bien! Yo soy de Valencia, pero vivo en Madrid. Y ella es Sofía.", pt: "Que bom! Eu sou de Valência, mas moro em Madrid. E ela é a Sofía." },
      { speaker: "Sofía (33)", target: "¡Hola! Vengo de Buenos Aires por un congreso de astronomía. ¿Y vos, de dónde sos?", pt: "Olá! Venho de Buenos Aires para um congresso de astronomia. E você, de onde é?" },
      { speaker: "Você", target: "Soy brasileño y vivo en Brasil. Me encanta escuchar el español de España y de Argentina.", pt: "Sou brasileiro e moro no Brasil. Adoro ouvir o espanhol da Espanha e da Argentina." },
    ],
    units: [
      {
        id: "es_d2_ex2_verbs",
        kind: "mcq",
        title: "Ejercicio 02 · Completa con ser, venir o vivir (6)",
        subtitle: "Atividade oficial do Día 002 — tuteo, voseo e ditongação e → ie.",
        items: [
          { id: "ES2-E2-1", prompt: "Yo _____ de Brasil, pero ahora vivo en Madrid.", options: ["soy", "es", "sos", "somos"], correctIndex: 0, rule: "1ª pessoa de ser: Yo soy." },
          { id: "ES2-E2-2", prompt: "¿De dónde _____ usted? — Yo soy de Montevideo.", options: ["eres", "es", "sos", "son"], correctIndex: 1, rule: "usted conjuga na 3ª pessoa singular: es." },
          { id: "ES2-E2-3", prompt: "Sofía _____ de Buenos Aires por un congreso de astronomía.", options: ["vene", "viene", "vengo", "venís"], correctIndex: 1, rule: "Ditongação e → ie na 3ª pessoa de venir: viene." },
          { id: "ES2-E2-4", prompt: "¿Dónde _____ tú normalmente?", options: ["vivo", "vives", "vive", "vivís"], correctIndex: 1, rule: "2ª pessoa tuteo (tú) de vivir: vives." },
          { id: "ES2-E2-5", prompt: "¿Vos _____ argentino o uruguayo?", options: ["eres", "es", "sos", "sois"], correctIndex: 2, rule: "Forma própria do voseo rio-platense de ser: vos sos." },
          { id: "ES2-E2-6", prompt: "Nosotros somos brasileños y _____ en América del Sur.", options: ["vivemos", "vivimos", "viven", "vivís"], correctIndex: 1, rule: "Verbo de 3ª conjugação (-ir) com nosotros: vivimos (nunca vivemos)." },
        ],
      },
      {
        id: "es_d2_ex3_treatment",
        kind: "text",
        title: "Ejercicio 03 · Transformación de tratamiento (5)",
        subtitle: "Adapte entre tú, vos e usted (aceita omissão legítima do pronome sujeito).",
        items: [
          { id: "ES2-E3-1", prompt: "¿De dónde es usted? → Passe para «tú»", expectedText: "¿De dónde eres?", extraAccepted: ["¿De dónde eres tú?"], rule: "tú + eres; tilde obrigatória em dónde." },
          { id: "ES2-E3-2", prompt: "¿De dónde es usted? → Passe para «vos» (rio-platense)", expectedText: "¿De dónde sos?", extraAccepted: ["¿De dónde sos vos?"], rule: "Voseo: vos sos." },
          { id: "ES2-E3-3", prompt: "¿Dónde vives ahora? → Passe para «usted» (formal)", expectedText: "¿Dónde vive usted ahora?", extraAccepted: ["¿Dónde vive ahora?"], rule: "usted usa 3ª pessoa: vive." },
          { id: "ES2-E3-4", prompt: "¿Dónde vives? → Passe para «vos» (rio-platense)", expectedText: "¿Dónde vivís?", extraAccepted: ["¿Dónde vivís vos?"], rule: "Voseo de vivir leva acento agudo no final: vivís." },
          { id: "ES2-E3-5", prompt: "¿De dónde vienes? → Passe para «usted» (formal)", expectedText: "¿De dónde viene usted?", extraAccepted: ["¿De dónde viene?"], rule: "usted + viene." },
        ],
      },
      {
        id: "es_d2_ex1_translation",
        kind: "text",
        title: "Ejercicio 01 · Traduce al español (6)",
        subtitle: "Pares oficiais ES-009 a ES-016 (aceita tuteo e voseo).",
        items: [
          { id: "ES2-E1-1", prompt: "De onde você é? (formal)", expectedText: "¿De dónde es usted?", rule: "ES-009: ponto ¿ inicial e acento em dónde." },
          { id: "ES2-E1-2", prompt: "Sou do Brasil.", expectedText: "Soy de Brasil.", extraAccepted: ["Yo soy de Brasil."], rule: "ES-010: sem artigo (de Brasil, nunca del Brasil)." },
          { id: "ES2-E1-3", prompt: "Venho de Buenos Aires.", expectedText: "Vengo de Buenos Aires.", extraAccepted: ["Yo vengo de Buenos Aires."], rule: "ES-012: 1ª pessoa irregular vengo." },
          { id: "ES2-E1-4", prompt: "Onde você mora agora? (informal)", expectedText: "¿Dónde vives ahora?", extraAccepted: ["¿Dónde vivís ahora?"], rule: "ES-013: tuteo vives ou voseo vivís." },
          { id: "ES2-E1-5", prompt: "Ela é espanhola e mora em Madrid.", expectedText: "Ella es española y vive en Madrid.", rule: "ES-014: española com ñ e minúscula." },
          { id: "ES2-E1-6", prompt: "Ele vem da Argentina, pero mora na Espanha.", expectedText: "Él viene de Argentina, pero vive en España.", extraAccepted: ["Él viene de la Argentina, pero vive en España."], rule: "ES-015: conjunção pero + en España." },
        ],
      },
      {
        id: "es_d2_ex4_essay",
        kind: "essay",
        title: "Ejercicio 04 · Producción escrita (6 a 8 frases)",
        subtitle: "Escreva sem consulta sobre sua origem, residência, idiomas e um personagem do elenco 31+.",
        items: [
          {
            id: "ES2-W1",
            prompt: "Escreva 6 a 8 frases em espanhol (mín. 20 palavras) usando Me llamo, Soy de, vivo en, Hablo, estoy aprendiendo e contrastando com Lucía (Valencia/Madrid) ou Sofía (Buenos Aires).",
            minWords: 20,
            rule: "Avaliação estrutural no navegador + revisão via Boletim YAML.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "Alejandro (36)", question: "Hola, ¿de dónde es usted?", ptHint: "Olá, de onde você é? (formal)", focus: "Soy de Brasil" },
      { speaker: "Lucía (34)", question: "¿Dónde vives ahora?", ptHint: "Onde você mora agora?", focus: "Vivo en..." },
      { speaker: "Sofía (33)", question: "¿Vos hablás español o estás aprendiendo ahora?", ptHint: "Você fala espanhol ou está aprendendo agora? (voseo)", focus: "Compreensão de voseo" },
      { speaker: "Alejandro (36)", question: "¿De dónde viene Sofía y por qué está en Madrid?", ptHint: "De onde vem Sofía e por que está em Madrid?", focus: "3ª pessoa viene" },
      { speaker: "Lucía (34)", question: "¿En qué comunidad autónoma está la ciudad de Madrid?", ptHint: "Em qual comunidade autônoma fica Madrid?", focus: "Comunidad de Madrid" },
    ],
    missionChecklist: [
      "Importar ES_Anki_Aula_002.csv (ES-009 a ES-016) no Anki.",
      "Ler em voz alta o diálogo Encuentro en el Barrio de las Letras.",
      "Concluir Ejercicios 01–04 no Caderno Interativo (trava 100%).",
      "Praticar os 5 turnos de conversação (tú, vos, usted) e copiar o Boletim YAML.",
    ],
  },

  /* =========================================================================
     ITALIANO — Giorno 001 (build_lesson_pdf_it.py)
     ========================================================================= */
  "it:1": {
    lang: "it",
    day: 1,
    island: 1,
    title: "Presentarsi",
    titlePt: "Apresentar-se em Roma",
    stageLabel: "1. Esplorazione",
    cefr: "A1",
    locationLabel: "Piazza di Sant’Eustachio, 82, Rione VIII, Roma",
    wikiUrl: "https://en.wikipedia.org/wiki/Sant%27Eustachio",
    expressionOfDay: {
      target: "Una lingua è un viaggio.",
      pt: "Um idioma é uma viagem.",
    },
    objectives: [
      "Cumprimentar formalmente (Lei), dizer nome, nacionalidade, residência e idiomas (IT-001 a IT-008).",
      "Dominar o presente do verbo essere e evitar interferências PT-BR (sto bene, sto imparando, in Brasile).",
      "Praticar fonética inicial: ch (/k/ em chiamo) e consoantes duplas (mille).",
    ],
    lexicalSource: "Nuovo Vocabolario di Base (De Mauro)",
    lexicalAudit: [
      { lemma: "essere", pos: "verbo", pt: "ser, estar (lugar)", rank: "Fondamentale", note: "sono, sei, è, siamo, siete, sono" },
      { lemma: "stare", pos: "verbo", pt: "estar (estado/gerúndio)", rank: "Fondamentale", note: "Sto bene / Sto imparando" },
      { lemma: "abitare", pos: "verbo", pt: "morar", rank: "Fondamentale", note: "Abito in Brasile / a Roma" },
      { lemma: "imparare", pos: "verbo", pt: "aprender", rank: "Fondamentale", note: "Sto imparando l'italiano" },
    ],
    grammarRules: [
      {
        title: "essere × stare (interferência crítica PT-BR → IT)",
        summary: "Para 'estou bem' e gerúndio contínuo, use SEMPRE stare (Sto bene, Sto imparando), nunca sono!",
        examples: ["Sto bene, grazie.", "Sto imparando l'italiano.", "Abito in Brasile."],
      },
    ],
    dialogueTitle: "Dialogo 001 — Un primo incontro a Roma",
    dialogueContext: "Manhã em Piazza di Sant'Eustachio, 82 (entre o Pantheon e a Piazza Navona). Encontro com Lorenzo Moretti (36 anos, historiador romano).",
    dialogue: [
      { speaker: "Lorenzo (36)", target: "Buongiorno! Come sta?", pt: "Olá / Bom dia! Como vai?" },
      { speaker: "Você", target: "Sto bene, grazie. E Lei?", pt: "Estou bem, obrigado. E o senhor / você?" },
      { speaker: "Lorenzo (36)", target: "Molto bene, grazie. Mi chiamo Lorenzo.", pt: "Muito bem, obrigado. Meu nome é Lorenzo." },
      { speaker: "Você", target: "Mi chiamo Lucas. Sono brasiliano.", pt: "Meu nome é Lucas. Sou brasileiro." },
      { speaker: "Lorenzo (36)", target: "Parla italiano?", pt: "Você fala italiano?" },
      { speaker: "Você", target: "Sto imparando l'italiano. Sono un principiante.", pt: "Estou aprendendo italiano. Sou iniciante." },
      { speaker: "Lorenzo (36)", target: "Benvenuto a Roma!", pt: "Bem-vindo a Roma!" },
      { speaker: "Você", target: "Grazie mille!", pt: "Muito obrigado!" },
    ],
    units: [
      {
        id: "it_d1_ex2_essere",
        kind: "mcq",
        title: "Esercizio 02 · Presente del verbo essere (6)",
        subtitle: "Atividade oficial do Giorno 001 — complete cada frase com essere.",
        items: [
          { id: "IT1-E2-1", prompt: "Io _____ brasiliano.", options: ["sono", "sei", "è", "siamo"], correctIndex: 0, rule: "1ª pessoa singular de essere: io sono." },
          { id: "IT1-E2-2", prompt: "Tu _____ italiano.", options: ["sono", "sei", "è", "siete"], correctIndex: 1, rule: "2ª pessoa singular: tu sei." },
          { id: "IT1-E2-3", prompt: "Lei _____ a Roma.", options: ["sei", "e", "è", "sono"], correctIndex: 2, rule: "3ª pessoa / formal Lei: è (com acento grave obrigatório!)." },
          { id: "IT1-E2-4", prompt: "Noi _____ amici.", options: ["siamo", "siete", "sono", "sei"], correctIndex: 0, rule: "1ª pessoa plural: noi siamo." },
          { id: "IT1-E2-5", prompt: "Voi _____ qui.", options: ["siamo", "siete", "sono", "è"], correctIndex: 1, rule: "2ª pessoa plural: voi siete." },
          { id: "IT1-E2-6", prompt: "Loro _____ insieme.", options: ["siamo", "siete", "sono", "è"], correctIndex: 2, rule: "3ª pessoa plural: loro sono." },
        ],
      },
      {
        id: "it_d1_ex1_translation",
        kind: "text",
        title: "Esercizio 01 · Traduci in italiano (5)",
        subtitle: "Tradução direta dos pares oficiais IT-001..008 (pronome io opcional).",
        items: [
          { id: "IT1-E1-1", prompt: "Sou brasileiro.", expectedText: "Sono brasiliano.", extraAccepted: ["Io sono brasiliano."], rule: "IT-004: pronome io é facultativo." },
          { id: "IT1-E1-2", prompt: "Moro no Brasil.", expectedText: "Abito in Brasile.", extraAccepted: ["Io abito in Brasile.", "Vivo in Brasile."], rule: "IT-005: países no singular pedem preposição in." },
          { id: "IT1-E1-3", prompt: "Estou bem, obrigado.", expectedText: "Sto bene, grazie.", rule: "IT-002: usa-se stare bene (nunca sono bene)." },
          { id: "IT1-E1-4", prompt: "Falo português.", expectedText: "Parlo portoghese.", extraAccepted: ["Parlo il portoghese."], rule: "IT-006: parlo portoghese." },
          { id: "IT1-E1-5", prompt: "Estou aprendendo italiano.", expectedText: "Sto imparando l'italiano.", rule: "IT-007: forma progressiva com stare + gerúndio." },
        ],
      },
      {
        id: "it_d1_ex3_essay",
        kind: "essay",
        title: "Esercizio 03 · Produzione scritta (5–8 frasi)",
        subtitle: "Apresentação pessoal sem consulta em italiano.",
        items: [
          {
            id: "IT1-W1",
            prompt: "Escreva 5 a 8 frases em italiano (mín. 18 palavras): saudação, nome, nacionalidade, país onde mora, idioma materno e o idioma que está estudando.",
            minWords: 18,
            rule: "Avaliação estrutural no navegador + revisão estilística via Boletim YAML.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "Lorenzo (36)", question: "Buongiorno! Come sta?", ptHint: "Bom dia! Como vai?", focus: "Sto bene, grazie." },
      { speaker: "Lorenzo (36)", question: "Come si chiama?", ptHint: "Como você se chama?", focus: "Mi chiamo..." },
      { speaker: "Lorenzo (36)", question: "Di dov'è?", ptHint: "De onde você é?", focus: "Sono brasiliano / Vengo dal Brasile." },
      { speaker: "Lorenzo (36)", question: "Dove abita?", ptHint: "Onde você mora?", focus: "Abito in Brasile." },
      { speaker: "Lorenzo (36)", question: "Quali lingue parla?", ptHint: "Quais idiomas você fala?", focus: "Parlo portoghese e sto imparando l'italiano." },
    ],
    missionChecklist: [
      "Importar it_isola01_giorno001.csv (IT-001–008) no Anki.",
      "Copiar manualmente o Dialogo 001 e ler 2 vezes em voz alta (chiamo / mille).",
      "Concluir Esercizi 01–03 no Caderno Interativo (trava 100%).",
      "Responder às 5 perguntas de Lorenzo Moretti (36) e exportar o Boletim YAML.",
    ],
  },

  /* =========================================================================
     MANDARIM — Dia 002 (build_lesson_pdf_zh.py)
     ========================================================================= */
  "zh:2": {
    lang: "zh",
    day: 2,
    island: 1,
    title: "你是哪国人？",
    titlePt: "De que país você é? (Origens e residência)",
    stageLabel: "2. Construção",
    cefr: "A1",
    locationLabel: "南锣鼓巷 Nanluoguxiang, Dongcheng, Pequim",
    wikiUrl: "https://en.wikipedia.org/wiki/Nanluoguxiang",
    expressionOfDay: {
      target: "千里之行，始于足下。",
      pt: "Uma viagem de mil li começa sob os próprios pés.",
    },
    objectives: [
      "Perguntar nacionalidade e cidade com 哪 (nǎ) e 哪里 (nǎlǐ) sem usar 吗.",
      "Negar com 不是 (bú shì — sandhi tonal de 不 antes do 4º tom) e posicionar 现在 (agora) e 都 (todos) corretamente.",
      "Dominar os 8 pares oficiais ZH-009 a ZH-016 (Hanzi + Pinyin tonal).",
    ],
    lexicalSource: "Xiao, Rayson & McEnery (Routledge, 2009)",
    lexicalAudit: [
      { lemma: "是 (shì)", pos: "verbo", pt: "ser", rank: "#4 (Top 10)", note: "negação: 不是 (bú shì)" },
      { lemma: "不 (bù)", pos: "adv.", pt: "não", rank: "#7 (Top 10)", note: "sandhi bú antes de 4º tom" },
      { lemma: "都 (dōu)", pos: "adv.", pt: "todos, ambos", rank: "#30 (Top 50)", note: "sempre DEPOIS do sujeito" },
      { lemma: "现在 (xiànzài)", pos: "subst./adv.", pt: "agora", rank: "#139 (Top 200)", note: "antes do verbo, nunca no fim" },
      { lemma: "哪里 (nǎlǐ)", pos: "pron.", pt: "onde", rank: "#692 (Top 1.000)", note: "variante Pequim: 哪儿 (nǎr)" },
    ],
    grammarRules: [
      {
        title: "哪 / 哪里 sem 吗 + posição fixa de 现在 e 都",
        summary: "Perguntas com pronome interrogativo (哪, 哪里) NUNCA levam 吗. Advérbios de tempo (现在) e totalidade (都) vêm antes do verbo.",
        examples: [
          "你是哪国人？ (Nǐ shì nǎ guó rén? — sem 吗!)",
          "我现在住在北京。 (Wǒ xiànzài zhù zài Běijīng.)",
          "你们都是中国人吗？ (Nǐmen dōu shì Zhōngguó rén ma?)",
        ],
      },
    ],
    dialogueTitle: "在南锣鼓巷的咖啡馆 — No café em Nanluoguxiang",
    dialogueContext: "Um café em um hutong tradicional de Pequim (Nanluoguxiang). 李明 (36, Pequim), 王静 (34, Xian) e 林雅婷 (35, Singapura) conversam sobre origens.",
    dialogue: [
      { speaker: "李明 (36)", target: "你好！你是哪国人？", reading: "Nǐ hǎo! Nǐ shì nǎ guó rén?", pt: "Olá! De que país você é?" },
      { speaker: "Você", target: "我是巴西人。我现在住在北京。", reading: "Wǒ shì Bāxī rén. Wǒ xiànzài zhù zài Běijīng.", pt: "Sou brasileiro. Agora moro em Pequim." },
      { speaker: "李明 (36)", target: "我是中国人，我是北京人。她是林雅婷，她是新加坡人，会说中文。", reading: "Wǒ shì Zhōngguó rén, wǒ shì Běijīng rén. Tā shì Lín Yǎtíng, tā shì Xīnjiāpō rén, huì shuō Zhōngwén.", pt: "Sou chinês, de Pequim. Ela é Lin Yating, de Singapura, e fala mandarim." },
      { speaker: "林雅婷 (35)", target: "很高兴认识你！张伟不是北京人，他是上海人。", reading: "Hěn gāoxìng rènshi nǐ! Zhāng Wěi bù shì Běijīng rén, tā shì Shànghǎi rén.", pt: "Muito prazer! Zhang Wei não é de Pequim, ele é de Xangai." },
    ],
    units: [
      {
        id: "zh_d2_grammar",
        kind: "mcq",
        title: "Exercícios · Gramática e Tons (哪, 哪里, 不是, 现在, 都)",
        subtitle: "Atividade oficial da Aula 002 de Mandarim.",
        items: [
          { id: "ZH2-G1", prompt: "Qual pergunta «Onde você mora?» está gramaticalmente correta?", options: ["你住在哪里吗？", "你住在哪里？", "你在哪里住吗？"], correctIndex: 1, rule: "Pronomes interrogativos (哪里) NUNCA coocorrem com a partícula 吗." },
          { id: "ZH2-G2", prompt: "Qual é a posição correta de 现在 (agora) em «Agora moro em Pequim»?", options: ["我住在北京现在。", "我现在住在北京。", "现在住在北京我。"], correctIndex: 1, rule: "Tempo (现在) vem antes do verbo (住), nunca no fim da frase." },
          { id: "ZH2-G3", prompt: "Como se pronuncia 不是 com a regra de sandhi tonal de 不?", options: ["bù shì (4º + 4º)", "bú shì (2º + 4º)", "bǔ shì (3º + 4º)"], correctIndex: 1, rule: "Antes de sílaba de 4º tom (shì), 不 muda do 4º para o 2º tom: bú shì." },
          { id: "ZH2-G4", prompt: "Qual ordem de 都 (todos) está correta?", options: ["都你们是中国人吗？", "你们都是中国人吗？", "你们是中国人都吗？"], correctIndex: 1, rule: "都 (dōu) sempre vem imediatamente depois do sujeito e antes do verbo." },
        ],
      },
      {
        id: "zh_d2_translation",
        kind: "text",
        title: "Tradução Ativa PT-BR → ZH (Hanzi ou Pinyin tonal)",
        subtitle: "Aceita caracteres simplificados OU Pinyin com marcas tonais (use a barra tonal acima).",
        items: [
          { id: "ZH2-T1", prompt: "De que país você é?", expectedText: "你是哪国人？", reading: "Nǐ shì nǎ guó rén?", rule: "ZH-009: 哪国人 sem 吗." },
          { id: "ZH2-T2", prompt: "Onde você mora?", expectedText: "你住在哪里？", reading: "Nǐ zhù zài nǎlǐ?", extraAccepted: ["你住在哪儿？", "Nǐ zhù zài nǎr?"], rule: "ZH-011: 哪里 ou 哪儿 (Pequim)." },
          { id: "ZH2-T3", prompt: "Agora moro em Pequim.", expectedText: "我现在住在北京。", reading: "Wǒ xiànzài zhù zài Běijīng.", rule: "ZH-012: 现在 antes do verbo." },
          { id: "ZH2-T4", prompt: "Não, não sou chinês, sou brasileiro.", expectedText: "不，我不是中国人，我是巴西人。", reading: "Bù, wǒ bù shì Zhōngguó rén, wǒ shì Bāxī rén.", rule: "ZH-016: negação com 不是." },
        ],
      },
      {
        id: "zh_d2_essay",
        kind: "essay",
        title: "08. Produção Pessoal (5 a 7 frases)",
        subtitle: "Escreva em Hanzi ou Pinyin tonal sem consultar os cartões.",
        items: [
          {
            id: "ZH2-W1",
            prompt: "Escreva 5 a 7 frases (mín. 18 caracteres/palavras) apresentando sua nacionalidade, onde mora agora (现在), que idiomas fala e contrastando com um personagem (不是...是...).",
            minWords: 18,
            rule: "Avaliação estrutural no navegador + revisão tonal/estilística via Boletim YAML.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "李明 (36)", question: "你好！你是哪国人？", ptHint: "Olá! De que país você é?", focus: "我是巴西人" },
      { speaker: "王静 (34)", question: "你住在哪里？", ptHint: "Onde você mora?", focus: "我住在..." },
      { speaker: "林雅婷 (35)", question: "你是北京人吗？", ptHint: "Você é de Pequim?", focus: "不，我不是..." },
      { speaker: "李明 (36)", question: "你会说中文吗？", ptHint: "Você fala mandarim?", focus: "我在学中文" },
      { speaker: "林雅婷 (35)", question: "你们都是巴西人吗？", ptHint: "Vocês são todos brasileiros?", focus: "都 antes do verbo" },
    ],
    missionChecklist: [
      "Importar zh_island01_day002.csv (ZH-009–016) e zh_pinyin_day002.csv no Anki.",
      "Praticar flashcards com Pinyin na frente desligado (OFF) para treinar reconhecimento de hanzi.",
      "Treinar sandhi de 不 (bú shì) e ler em voz alta o diálogo em Nanluoguxiang.",
      "Concluir os exercícios no Caderno Interativo e exportar o Boletim YAML.",
    ],
  },

  /* =========================================================================
     RUSSO — День 002 (build_lesson_pdf_ru.py)
     ========================================================================= */
  "ru:2": {
    lang: "ru",
    day: 2,
    island: 1,
    title: "Откуда вы?",
    titlePt: "De onde você é? (Genitivo com из e Prepositivo com в)",
    stageLabel: "2. Construção",
    cefr: "A1",
    locationLabel: "Улица Арбат, 24, район Арбат, ЦАО, Москва",
    wikiUrl: "https://en.wikipedia.org/wiki/Arbat_Street",
    expressionOfDay: {
      target: "Язык — это путешествие.",
      pt: "Um idioma é uma viagem.",
    },
    objectives: [
      "Diferenciar origem (из + Genitivo: из Бразилии, из Москвы) de residência (в + Prepositivo: в Бразилии, в Москве).",
      "Dominar a conjunção contrastiva «а» vs. «и» e o registro formal (Здравствуйте / вы) vs. informal (Привет / ты).",
      "Reorganizar e traduzir frases em cirílico com as 6 novas letras (В, Е, У, Х, Б, Д) e pares RU-009 a RU-016.",
    ],
    lexicalSource: "Sharoff, Umanskaya & Wilson (Routledge, 2013)",
    lexicalAudit: [
      { lemma: "в", pos: "prep.", pt: "em (com Prepositivo)", rank: "#2 (Top 10)", note: "в Москве, в Минске" },
      { lemma: "из", pos: "prep.", pt: "de (origem, Genitivo)", rank: "#19 (Top 50)", note: "из России, из Бразилии" },
      { lemma: "а", pos: "conj.", pt: "e / já / mas (contraste)", rank: "#11 (Top 50)", note: "Он белорус, а она русская." },
      { lemma: "жить", pos: "verbo", pt: "morar, viver", rank: "#122 (Top 200)", note: "живу, живёте" },
      { lemma: "откуда", pos: "adv.", pt: "de onde", rank: "#584 (Top 1.000)", note: "Откуда вы?" },
    ],
    grammarRules: [
      {
        title: "Origem (из + Genitivo) × Residência (в + Prepositivo)",
        summary: "Nomes terminados em -а mudam para -ы/-и no Genitivo (Москва → из Москвы) e para -е no Prepositivo (в Москве). Em frases nominais no presente, nunca use есть.",
        examples: [
          "Я из России, из Москвы. / Я из Бразилии.",
          "Я живу в Москве. / Он живёт в Минске.",
        ],
      },
    ],
    dialogueTitle: "В кафе на Арбате — No café na rua Arbat",
    dialogueContext: "Um café histórico na Улица Арбат (Moscou). Александр Волков (36, Moscou) e Екатерина Соколова (34, São Petersburgo) encontram Михаил Ковалёв (39, Minsk).",
    dialogue: [
      { speaker: "Екатерина (34)", target: "Александр, откуда вы?", reading: "Aleksándr, otkúda vy?", pt: "Aleksandr, de onde você é?" },
      { speaker: "Александр (36)", target: "Я из России, из Москвы. А вы?", reading: "Ya iz Rossíi, iz Moskvý. A vy?", pt: "Eu sou da Rússia, de Moscou. E você?" },
      { speaker: "Екатерина (34)", target: "Я из Санкт-Петербурга, но сейчас живу в Москве.", reading: "Ya iz Sankt-Peterbúrga, no seychás zhivú v Moskvé.", pt: "Sou de São Petersburgo, mas agora moro em Moscou." },
      { speaker: "Михаил (39)", target: "Привет, Александр! Здравствуйте!", reading: "Privét, Aleksándr! Zdrávstvuyte!", pt: "Oi, Aleksandr! Olá! (formal para Ekaterina)" },
      { speaker: "Екатерина (34)", target: "Очень приятно, Михаил! Вы живёте в Минске?", reading: "Óchen’ priyátno, Mikhaíl! Vy zhivyóte v Mínske?", pt: "Muito prazer, Mikhail! Você mora em Minsk?" },
    ],
    units: [
      {
        id: "ru_d2_ex04_order",
        kind: "text",
        title: "04. Reorganização de Frases em Cirílico (4)",
        subtitle: "Atividade oficial da Aula 002 — use o teclado rápido cirílico acima se precisar.",
        items: [
          { id: "RU2-O1", prompt: "Ordene: вы / откуда / ?", expectedText: "Откуда вы?", rule: "Interrogativo Откуда vem no início." },
          { id: "RU2-O2", prompt: "Ordene: Москвы / из / не / я / нет, / .", expectedText: "Нет, я не из Москвы.", rule: "Negação: Нет, + sujeito + не + из + Genitivo." },
          { id: "RU2-O3", prompt: "Ordene: живёте / где / вы / ?", expectedText: "Где вы живёте?", extraAccepted: ["Где вы живете?"], rule: "Где + sujeito + verbo (живёте)." },
          { id: "RU2-O4", prompt: "Ordene: русская / она / а / белорус, / он / .", expectedText: "Он белорус, а она русская.", rule: "Conjunção contrastiva «а» ligando duas frases nominais sem verbo ser." },
        ],
      },
      {
        id: "ru_d2_ex05_translation",
        kind: "text",
        title: "05. Tradução para o Russo em Cirílico (5)",
        subtitle: "Pares oficiais RU-009..016 (aceita е com lembrete de ё).",
        items: [
          { id: "RU2-T1", prompt: "De onde você é? (formal)", expectedText: "Откуда вы?", reading: "Otkúda vy?", rule: "RU-009: Откуда вы?" },
          { id: "RU2-T2", prompt: "Eu sou do Brasil.", expectedText: "Я из Бразилии.", reading: "Ya iz Brazílii.", rule: "RU-010: из + Genitivo (Бразилии)." },
          { id: "RU2-T3", prompt: "Eu sou da Rússia, de Moscou.", expectedText: "Я из России, из Москвы.", reading: "Ya iz Rossíi, iz Moskvý.", rule: "RU-011: Genitivo России / Москвы." },
          { id: "RU2-T4", prompt: "Onde você mora? (formal)", expectedText: "Где вы живёте?", reading: "Gde vy zhivyóte?", rule: "RU-012: Где вы живёте?" },
          { id: "RU2-T5", prompt: "Eu moro em Moscou.", expectedText: "Я живу в Москве.", reading: "Ya zhivú v Moskvé.", rule: "RU-013: в + Prepositivo (в Москве)." },
        ],
      },
      {
        id: "ru_d2_ex06_comp",
        kind: "mcq",
        title: "06. Compreensão Textual — Diálogo na Rua Arbat (3)",
        subtitle: "Verifique sua leitura do diálogo В кафе на Арбате.",
        items: [
          { id: "RU2-C1", prompt: "Por que Mikhail (39) diz «Привет» para Aleksandr, mas «Здравствуйте» para Ekaterina?", options: ["Porque Aleksandr já é seu amigo (informal) e Ekaterina está sendo apresentada agora (formal)", "Porque Привет só se usa para homens", "Porque Здравствуйте significa 'tchau'"], correctIndex: 0, rule: "Contraste de registro social entre adultos em russo." },
          { id: "RU2-C2", prompt: "Em qual cidade Mikhail Ковалёв (39) mora?", options: ["Москва", "Минск", "Казань"], correctIndex: 1, rule: "Mikhail é de Belarus e mora em Минск." },
          { id: "RU2-C3", prompt: "Qual é o nome em cirílico da rua histórica de Moscou onde ocorre a cena?", options: ["Невский проспект", "Улица Арбат", "Тверская"], correctIndex: 1, rule: "Улица Арбат (Rua Arbat, ЦАО, Moscou)." },
        ],
      },
      {
        id: "ru_d2_ex07_essay",
        kind: "essay",
        title: "07. Produção Escrita em Cirílico (6 a 8 frases)",
        subtitle: "Escreva sem consulta usando cirílico (teclado rápido disponível acima).",
        items: [
          {
            id: "RU2-W1",
            prompt: "Escreva 6 a 8 frases em russo (mín. 15 palavras): cumprimente, diga seu nome (Меня зовут...), nacionalidade, origem (Я из...), residência (Я живу в...) e idiomas (Я говорю по-португальски и учу русский язык).",
            minWords: 15,
            rule: "Avaliação estrutural no navegador + revisão completa via Boletim YAML.",
          },
        ],
      },
    ],
    conversation: [
      { speaker: "Александр (36)", question: "Здравствуйте! Как дела?", ptHint: "Olá! Como vai?", focus: "Хорошо, спасибо." },
      { speaker: "Екатерина (34)", question: "Откуда вы?", ptHint: "De onde você é?", focus: "Я из Бразилии." },
      { speaker: "Александр (36)", question: "Где вы живёте?", ptHint: "Onde você mora?", focus: "Я живу в..." },
      { speaker: "Михаил (39)", question: "Вы говорите по-русски?", ptHint: "Você fala russo?", focus: "Я учу русский язык." },
      { speaker: "Екатерина (34)", question: "А откуда Михаил и где он живёт?", ptHint: "E de onde é Mikhail e onde ele mora?", focus: "Он из Беларуси, он живёт в Минске." },
    ],
    missionChecklist: [
      "Importar ru_island01_day002.csv (RU-009–016) e ru_alphabet_day002.csv no Anki.",
      "Praticar as 6 novas letras (В, Е, У, Х, Б, Д) e ler o diálogo В кафе на Арбате em voz alta.",
      "Concluir exercícios 04–07 no Caderno Interativo (trava 100%).",
      "Realizar os 10 min de Conversação Diária e exportar o Boletim YAML.",
    ],
  },
};

const OFFICIAL_PDF_BY_KEY: Record<string, { pdfPath: string; driveFolder: string }> = {
  "de:1": { pdfPath: "/pdfs/de/DE_001_Sich_vorstellen.pdf", driveFolder: "Deutsch" },
  "de:2": { pdfPath: "/pdfs/de/DE_002_Meine_Herkunft.pdf", driveFolder: "Deutsch" },
  "de:3": { pdfPath: "/pdfs/de/DE_003_Meine_Sprachen.pdf", driveFolder: "Deutsch" },
  "en:1": { pdfPath: "/pdfs/en/English_Odyssey_001_Introducing_Yourself.pdf", driveFolder: "English" },
  "en:2": { pdfPath: "/pdfs/en/English_Odyssey_002_Origins_Nationalities.pdf", driveFolder: "English" },
  "en:3": { pdfPath: "/pdfs/en/English_Odyssey_003_Professions_Academia.pdf", driveFolder: "English" },
  "en:4": { pdfPath: "/pdfs/en/English_Odyssey_004_Personal_Goals_Challenges.pdf", driveFolder: "English" },
  "es:1": { pdfPath: "/pdfs/es/ES_Aula_001_Presentarse.pdf", driveFolder: "Español" },
  "es:2": { pdfPath: "/pdfs/es/ES_Aula_002_Mis_origenes.pdf", driveFolder: "Español" },
  "fr:1": { pdfPath: "/pdfs/fr/Archipel_Francophone_Jour_001.pdf", driveFolder: "Français" },
  "fr:2": { pdfPath: "/pdfs/fr/Archipel_Francophone_Jour_002.pdf", driveFolder: "Français" },
  "fr:3": { pdfPath: "/pdfs/fr/Archipel_Francophone_Jour_003.pdf", driveFolder: "Français" },
  "fr:4": { pdfPath: "/pdfs/fr/Archipel_Francophone_Jour_004.pdf", driveFolder: "Français" },
  "fr:5": { pdfPath: "/pdfs/fr/Archipel_Francophone_Jour_005.pdf", driveFolder: "Français" },
  "it:1": { pdfPath: "/pdfs/it/Odissea_italiana_Aula_001_Presentarsi.pdf", driveFolder: "Italiano" },
  "it:2": { pdfPath: "/pdfs/it/Odissea_italiana_Aula_002_Le_mie_origini.pdf", driveFolder: "Italiano" },
  "it:3": { pdfPath: "/pdfs/it/Odissea_italiana_Aula_003_Le_lingue_che_parlo.pdf", driveFolder: "Italiano" },
  "zh:1": { pdfPath: "/pdfs/zh/Odisseia_Mandarim_Aula_001_Apresentacao.pdf", driveFolder: "Mandarim" },
  "zh:2": { pdfPath: "/pdfs/zh/Odisseia_Mandarim_Aula_002_Origens.pdf", driveFolder: "Mandarim" },
  "ru:1": { pdfPath: "/pdfs/ru/Odisseia_Russa_Aula_001_Znakomstvo.pdf", driveFolder: "Russo" },
  "ru:2": { pdfPath: "/pdfs/ru/Odisseia_Russa_Aula_002_Otkuda_vy.pdf", driveFolder: "Russo" },
};

const ALL_DRIVE_LESSONS: Record<string, DriveOfficialLesson> = Object.fromEntries(
  Object.entries({ ...DRIVE_LESSONS, ...DRIVE_LESSONS_EXTRA }).map(([key, lesson]) => {
    const meta = OFFICIAL_PDF_BY_KEY[key];
    // Link no idioma estudado (fallback EN); o original fica em wikiUrlEn.
    const wiki = { wikiUrl: localizeWiki(lesson.wikiUrl, lesson.lang).url, wikiUrlEn: lesson.wikiUrl };
    const contrastive = getContrastiveForLesson(lesson.lang, lesson.day, lesson.island);
    const existingTitles = new Set(lesson.grammarRules.map((r) => r.title));
    const mergedRules = [
      ...lesson.grammarRules,
      ...(contrastive.extraRules ?? []).filter((r) => !existingTitles.has(r.title)),
    ];
    return [
      key,
      {
        ...lesson,
        ...wiki,
        ...(meta ?? {}),
        grammarRules: mergedRules,
        contrastiveTable: lesson.contrastiveTable ?? contrastive.rows,
        interferenceTip: lesson.interferenceTip ?? contrastive.interferenceTip,
      },
    ];
  }),
);

export function getDriveLesson(lang: LangCode, day: number): DriveOfficialLesson | null {
  return ALL_DRIVE_LESSONS[`${lang}:${day}`] ?? null;
}

export function listDriveLessonsForLang(lang: LangCode): DriveOfficialLesson[] {
  return Object.values(ALL_DRIVE_LESSONS)
    .filter((l) => l.lang === lang)
    .sort((a, b) => a.day - b.day);
}

export function countAllDriveLessons(): number {
  return Object.keys(ALL_DRIVE_LESSONS).length;
}
