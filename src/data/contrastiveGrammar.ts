/**
 * Banco canônico de Gramática Contrastiva (<Idioma> ↔ PT-BR) para todos os
 * 11 idiomas da Odisséia de idiomas (FR, IT, DE, ES, EN, ZH, JA, RU, FA, AR, EL)
 * e para todas as aulas oficiais do Drive e geradas pelo currículo.
 *
 * Única fonte de verdade consumida tanto pela interface web (SessionModal,
 * GeneratorView) quanto pelos PDFs (pdfExport.ts e scripts/inject_contrastive_grammar_pdfs.py).
 */
import type { LangCode } from "./curriculum";

export interface ContrastiveRow {
  aspect: string;
  ptBr: string;
  target: string;
  trap: string;
}

export interface ContrastiveRule {
  title: string;
  summary: string;
  examples: string[];
}

export interface ContrastiveData {
  rows: ContrastiveRow[];
  extraRules?: ContrastiveRule[];
  interferenceTip: string;
}

/**
 * Quadros contrastivos específicos para cada uma das 20 aulas oficiais do Drive.
 * Complementam `grammarRules` com comparações diretas PT-BR ↔ idioma-alvo e
 * alertas explícitos de interferência do português brasileiro.
 */
const OFFICIAL_LESSON_CONTRASTIVE: Record<string, ContrastiveData> = {
  /* ------------------------------ ALEMÃO ------------------------------ */
  "de:1": {
    rows: [
      {
        aspect: "Pronome sujeito",
        ptBr: "Sou brasileiro. (sujeito oculto)",
        target: "Ich bin Brasilianer.",
        trap: "Em alemão o sujeito (ich, du, Sie) é obrigatório em orações declarativas.",
      },
      {
        aspect: "Verbo na 2ª posição (V2)",
        ptBr: "Hoje eu estudo alemão. (verbo em 3º)",
        target: "Heute lerne ich Deutsch.",
        trap: "Quando um advérbio abre a frase, o verbo conjugado continua em 2º e inverte o sujeito.",
      },
      {
        aspect: "Maiúsculas obrigatórias",
        ptBr: "alemão, brasileiro, nome",
        target: "Deutsch, Brasilianer, der Name",
        trap: "Todos os substantivos e o pronome formal Sie/Ihnen exigem inicial maiúscula.",
      },
      {
        aspect: "Artigo com nacionalidade/profissão",
        ptBr: "Ela é historiadora. (sem artigo)",
        target: "Katharina ist Historikerin.",
        trap: "Tal como em PT-BR, não se usa artigo indefinido (eine) após sein sem adjetivo.",
      },
    ],
    interferenceTip:
      "Nunca traduza literalmente 'Hoje eu moro...' como '*Heute ich wohne...': na oração principal alemã, o verbo conjugado é sempre o 2º constituinte (Heute wohne ich...).",
  },
  "de:2": {
    rows: [
      {
        aspect: "Origem vs. Residência",
        ptBr: "Venho do Brasil / Moro em Berlim",
        target: "Ich komme aus Brasilien / Ich wohne in Berlin",
        trap: "Origem pede Woher? + aus; localização atual pede Wo? + in (nunca *von Brasilien).",
      },
      {
        aspect: "Países com artigo (Dativo)",
        ptBr: "da Suíça / na Suíça (como 'do Brasil')",
        target: "aus der Schweiz / in der Schweiz (mas: aus Brasilien)",
        trap: "Brasilien, Deutschland e Österreich não levam artigo; die Schweiz exige artigo feminino no dativo (der).",
      },
      {
        aspect: "Conjunções posição 0",
        ptBr: "Sou da Alemanha, mas agora moro...",
        target: "Ich komme aus Deutschland, aber ich lebe jetzt...",
        trap: "und e aber ocupam posição 0 (não invertem o verbo); já Jetzt no início força Jetzt lebe ich...",
      },
      {
        aspect: "wohnen × leben",
        ptBr: "morar / viver (quase intercambiáveis)",
        target: "wohnen (domicílio) × leben (viver/residir)",
        trap: "Use wohnen para endereço/cidade; leben cobre tanto cidade quanto país ou modo de vida.",
      },
    ],
    interferenceTip:
      "Evite colocar artigo em Brasilien (*aus dem Brasilien) e lembre-se de obrigar o dativo em die Schweiz (aus der Schweiz / in der Schweiz).",
  },
  "de:3": {
    rows: [
      {
        aspect: "Pergunta Sim/Não (V1)",
        ptBr: "Você fala inglês? (só entonação)",
        target: "Sprechen Sie Englisch? / Sprichst du Englisch?",
        trap: "Sem palavra interrogativa (W-Wort), o verbo conjugado abre a pergunta na 1ª posição (V1).",
      },
      {
        aspect: "Pergunta aberta (W-Frage)",
        ptBr: "Quais idiomas você fala?",
        target: "Welche Sprachen sprechen Sie?",
        trap: "O bloco W- ocupa a 1ª posição e o verbo conjugado permanece obrigatoriamente na 2ª (V2).",
      },
      {
        aspect: "Negação com nicht",
        ptBr: "Eu não entendo isso. (não antes do verbo)",
        target: "Ich verstehe das nicht.",
        trap: "Em alemão, nicht nunca precede o verbo conjugado: vai após o objeto definido ou antes de advérbios (noch nicht so gut).",
      },
      {
        aspect: "Troca vocálica e → i",
        ptBr: "falo / falas / fala / falais (radical fixo)",
        target: "ich spreche · du sprichst · er spricht · ihr sprecht",
        trap: "A troca e→i ocorre apenas em du e er/sie/es; em ihr volta a -e- (ihr sprecht, nunca *ihr spricht).",
      },
    ],
    interferenceTip:
      "A interferência #1 do PT-BR nesta aula é '*Ich nicht verstehe das' — em alemão, nicht vai ao final após o objeto definido: Ich verstehe das nicht.",
  },

  /* ------------------------------ INGLÊS ------------------------------ */
  "en:1": {
    rows: [
      {
        aspect: "Ação que começou no passado e continua",
        ptBr: "Estudo inglês há bastante tempo. (Presente)",
        target: "I've been studying English for quite some time.",
        trap: "Usar Present Simple ('*I study English for 5 years') é erro clássico de PT-BR; use Present Perfect (Continuous).",
      },
      {
        aspect: "Concessão (Although × mas)",
        ptBr: "Embora eu entenda, mas preciso praticar.",
        target: "Although I can understand English, I still need to practise.",
        trap: "Em inglês, Although já marca o contraste — NUNCA combine Although + but na mesma frase.",
      },
      {
        aspect: "Regência após spend time",
        ptBr: "Passo tempo aprendendo / a aprender",
        target: "I spend time learning foreign languages.",
        trap: "Após spend + tempo/dinheiro usa-se gerúndio (-ing), nunca infinitivo com to (*spend time to learn).",
      },
      {
        aspect: "Preposição após interested",
        ptBr: "interessado em astronomia",
        target: "interested in astronomy",
        trap: "Mantenha in (e gerúndio -ing se houver verbo: interested in learning); nunca *interested on.",
      },
    ],
    interferenceTip:
      "Evite duas marcas clássicas de PT-BR no nível B1: usar Present Simple com 'for/since' e duplicar contraste com 'Although..., *but...'.",
  },
  "en:2": {
    rows: [
      {
        aspect: "Verbo nascer (voz passiva)",
        ptBr: "Nasci no Brasil. (voz ativa)",
        target: "I was born in Brazil.",
        trap: "Em inglês, 'nascer' é sempre passiva (be born); nunca diga '*I born in Brazil'.",
      },
      {
        aspect: "Advérbio abroad (sem in)",
        ptBr: "Morar no exterior (com preposição)",
        target: "Living abroad (sem 'in' nem 'the')",
        trap: "abroad já significa 'no exterior'; dizer '*in abroad' ou '*to abroad' é interferência direta do português.",
      },
      {
        aspect: "Passado concluído × vínculo com o presente",
        ptBr: "Cresci em... / Sempre tive curiosidade...",
        target: "I grew up in... (Past Simple) × I've always been curious (Present Perfect)",
        trap: "Fatos biográficos encerrados usam Past Simple; estados que se estendem até hoje pedem Present Perfect.",
      },
      {
        aspect: "Adjetivos pátrios e idiomas",
        ptBr: "brasileiro, inglês (minúscula)",
        target: "Brazilian, British, Irish, English (MAIÚSCULA)",
        trap: "Em inglês, gentílicos, nacionalidades e idiomas são sempre escritos com inicial maiúscula.",
      },
    ],
    extraRules: [
      {
        title: "Past Simple biográfico × Present Perfect e contraste (whereas / while)",
        summary:
          "Use Past Simple para marcos concluídos (was born, grew up) e Present Perfect para experiências contínuas até hoje (I've always been interested). Para contrastar duas realidades sem sobrepor 'but', use whereas ou while.",
        examples: [
          "I grew up in Brazil, whereas my colleague grew up in Dublin.",
          "I've always been curious about how history shapes cultural identity.",
        ],
      },
    ],
    interferenceTip:
      "Sempre conjugue o auxiliar em 'I was born' (nunca '*I born') e remova qualquer preposição antes de 'abroad' (living abroad, travelling abroad).",
  },
  "en:3": {
    rows: [
      {
        aspect: "Artigo antes de profissão",
        ptBr: "Sou engenheiro de software. (sem artigo)",
        target: "I work as a software engineer. / She is an astrophysicist.",
        trap: "Em inglês, o artigo indefinido a/an antes de profissão no singular é obrigatório.",
      },
      {
        aspect: "work as × work like",
        ptBr: "Trabalho como engenheiro.",
        target: "I work as an engineer (for a company, in London).",
        trap: "Nunca traduza 'como' por 'like' para função profissional: use work as + cargo, work for + empresa, work in + setor/cidade.",
      },
      {
        aspect: "Perguntas indiretas (ordem direta)",
        ptBr: "Pode me dizer onde você trabalha?",
        target: "Could you tell me where you work?",
        trap: "Após Could you tell me / Do you know, NÃO inverta o auxiliar (nunca '*where do you work?').",
      },
      {
        aspect: "Subject Questions (sem do/did)",
        ptBr: "O que despertou seu interesse?",
        target: "What sparked your interest in astronomy?",
        trap: "Quando What/Who é o próprio sujeito da ação, não se insere do/does/did (*What did spark).",
      },
    ],
    interferenceTip:
      "Lembre-se do trio britânico sem interferência do PT-BR: 'a/an' obrigatório antes de profissão, 'work as' (nunca 'like') e ordem afirmativa em perguntas indiretas.",
  },
  "en:4": {
    rows: [
      {
        aspect: "Advérbio de frequência na negativa",
        ptBr: "Eu nem sempre tenho tempo livre.",
        target: "I don't always have much free time.",
        trap: "O advérbio always/often vem DEPOIS de don't/doesn't (nunca '*I always don't have').",
      },
      {
        aspect: "Although × Despite",
        ptBr: "Apesar de / Embora (uso flexível)",
        target: "Although + sujeito + verbo × Despite + substantivo/-ing",
        trap: "Nunca escreva '*despite of' (use despite sozinho ou in spite of) e nunca use 'but' após Although.",
      },
      {
        aspect: "look forward to + -ing",
        ptBr: "Ansioso para visitar (to + infinitivo)",
        target: "I'm looking forward to visiting Oxford.",
        trap: "Aqui 'to' é preposição e exige gerúndio (-ing), ao contrário de hope/plan/aim + to + infinitivo.",
      },
      {
        aspect: "Grafia britânica (en-GB)",
        ptBr: "praticar (v.) / prática (s.)",
        target: "practise (verbo) × practice (substantivo)",
        trap: "No inglês britânico, -se marca o verbo (to practise speaking) e -ce marca o substantivo (daily practice).",
      },
    ],
    interferenceTip:
      "Atenção ao trio B1/B2 mais afetado pelo português: 'despite' sem 'of', 'look forward to + -ing' e 'Rather than + -ing' em vez de infinitivo puro.",
  },

  /* ------------------------------ ESPANHOL ------------------------------ */
  "es:1": {
    rows: [
      {
        aspect: "Localização geográfica (ser × estar)",
        ptBr: "Madri fica na Espanha / é na Espanha.",
        target: "Madrid está en España.",
        trap: "Para localização de lugares, cidades ou países, o espanhol exige SEMPRE estar (nunca *Madrid es en España).",
      },
      {
        aspect: "Pronomes de tratamento",
        ptBr: "você (conjugado na 3ª pessoa)",
        target: "tú (eres) / vos (sos) / usted (es)",
        trap: "Em espanhol, tú e vos têm conjugação própria de 2ª pessoa; usted (formal) usa 3ª pessoa.",
      },
      {
        aspect: "Contrações de preposição + artigo",
        ptBr: "no Brasil / do Brasil (em+o, de+o)",
        target: "en Brasil / de Brasil (sem artigo!)",
        trap: "Diferente do português, Brasil não leva artigo definido em espanhol: en Brasil, de Brasil (só al = a+el e del = de+el).",
      },
      {
        aspect: "Falsos cognatos (heterossemânticos)",
        ptBr: "apelido, oficina, copo, grávida",
        target: "apellido (sobrenome), oficina (escritório), vaso (copo), embarazada (grávida)",
        trap: "A semelhança lexical entre PT-BR e ES cria armadilhas graves; verifique sempre falsos amigos.",
      },
    ],
    interferenceTip:
      "Evite dois 'portunhóis' imediatos no Dia 1: nunca diga '*en el Brasil' (diga en Brasil) nem '*Madrid es en España' (localização é sempre estar).",
  },
  "es:2": {
    rows: [
      {
        aspect: "Tuteo × Voseo × Usted",
        ptBr: "De onde você é? / Onde você mora?",
        target: "¿De dónde eres (tú) / sos (vos) / es (usted)?",
        trap: "No Rio da Prata (Argentina/Uruguai), o voseo (vos sos, vos vivís, vos hablás) é norma culta, não gíria.",
      },
      {
        aspect: "Sinais de interrogação/exclamação",
        ptBr: "De onde você é? (só no final)",
        target: "¿De dónde eres? / ¡Qué bien!",
        trap: "A pontuação dupla de abertura (¿ ¡) é obrigatória em espanhol escrito.",
      },
      {
        aspect: "Betacismo (b = v)",
        ptBr: "b /b/ ≠ v /v/ (sons distintos)",
        target: "vivir /biˈβir/, venir /beˈnir/ (b e v têm o mesmo som bilabial)",
        trap: "Em espanhol padrão, v NÃO tem som labiodental como em português; soa como b bilabial.",
      },
      {
        aspect: "Países sem artigo vs. com artigo",
        ptBr: "da Argentina, da Espanha, do Brasil",
        target: "de Argentina / de España / de Brasil",
        trap: "Em espanhol contemporâneo, nomes de países geralmente dispensam artigo (de España, en Argentina).",
      },
    ],
    extraRules: [
      {
        title: "Preposições de origem (de) e residência (en) sem contração com Brasil/Espanha",
        summary:
          "Enquanto o português obriga artigo definido em 'do Brasil', 'na Espanha' e 'na Argentina', o espanhol usa a preposição pura (de Brasil, en España, en Argentina). As únicas contrações obrigatórias em espanhol são al (a + el) e del (de + el).",
        examples: [
          "Soy de Brasil, pero ahora vivo en Madrid.",
          "Él viene de Buenos Aires y vive en España.",
        ],
      },
    ],
    interferenceTip:
      "Não transfira as contrações do português ('no', 'na', 'do', 'da'): use 'en Brasil', 'de España', 'de Argentina' e preserve os sinais duplos ¿...? e ¡...!",
  },

  /* ------------------------------ FRANCÊS ------------------------------ */
  "fr:1": {
    rows: [
      {
        aspect: "Pronome sujeito obrigatório",
        ptBr: "Sou estudante. / Falo português.",
        target: "Je suis étudiant. / Je parle portugais.",
        trap: "Em francês, o pronome sujeito (je, tu, il, elle, nous, vous, ils, elles) NUNCA pode ser omitido.",
      },
      {
        aspect: "Elisão diante de vogal/h mudo",
        ptBr: "eu moro / eu aprendo (sem apóstrofo)",
        target: "J'habite au Brésil. / J'apprends le français.",
        trap: "Diante de vogal ou h mudo, je contrai-se obrigatoriamente em j' (nunca *Je habite).",
      },
      {
        aspect: "Profissão/nacionalidade sem artigo",
        ptBr: "Sou brasileiro. / Ela é professora.",
        target: "Je suis brésilien. / Elle est professeure.",
        trap: "Com être + sujeito pessoal (Je/Il/Elle), não use un/une antes de nacionalidade ou profissão.",
      },
      {
        aspect: "Consoantes finais mudas",
        ptBr: "pronúncia frequente de -s, -t, -d finais",
        target: "suis /sɥi/, français /fʁɑ̃.sɛ/, étudiant /e.ty.djɑ̃/",
        trap: "Na regra geral do francês, -s, -t, -d, -x e -e final não se pronunciam isoladamente.",
      },
    ],
    interferenceTip:
      "Nunca omita o sujeito em francês ('*Suis brésilien' é agramatical) e faça sempre a elisão j' antes de vogal ou h mudo (J'habite, J'apprends).",
  },
  "fr:2": {
    rows: [
      {
        aspect: "Preposição + país masculino",
        ptBr: "no Brasil / do Brasil (em+o / de+o)",
        target: "au Brésil (destino/estada) / du Brésil (origem)",
        trap: "Países masculinos iniciados por consoante usam au (à+le) e du (de+le): au Canada, du Maroc.",
      },
      {
        aspect: "Preposição + país feminino / vogal",
        ptBr: "na França / da França",
        target: "en France (estada/destino) / de France (origem)",
        trap: "Países femininos (terminados em -e, exceto le Mexique) ou iniciados por vogal usam en e de/d' (en Allemagne, d'Italie).",
      },
      {
        aspect: "Preposição + cidade",
        ptBr: "em Paris / de Paris",
        target: "à Paris / de Paris (nunca *en Paris)",
        trap: "Cidades em francês levam sempre à para estada/destino e de para origem.",
      },
      {
        aspect: "aller (ir) × venir (vir)",
        ptBr: "nós vamos / nós vimos (presente)",
        target: "nous allons / nous venons (1 'n'!) × ils viennent (2 'n')",
        trap: "Atenção à grafia de nous venons (um n) contra ils viennent (dois n) e ao acento grave em D'où.",
      },
    ],
    interferenceTip:
      "Não traduza 'em Paris' como '*en Paris' (cidades usam à Paris) nem confunda origem feminina sem artigo (de France) com masculina contraída (du Brésil).",
  },
  "fr:3": {
    rows: [
      {
        aspect: "Negação em duas peças",
        ptBr: "Não falo espanhol. (1 peça antes do verbo)",
        target: "Je ne parle pas espagnol.",
        trap: "Na língua escrita/padrão, ne (ou n' antes de vogal/h mudo) + pas abraçam o verbo conjugado.",
      },
      {
        aspect: "Elisão na negação com je",
        ptBr: "Eu não aprendo italiano.",
        target: "Je n'apprends pas l'italien.",
        trap: "Como n' fica entre je e apprends, o pronome volta a ser Je inteiro (nunca *J'n'apprends pas).",
      },
      {
        aspect: "Artigo com idiomas",
        ptBr: "Falo francês / Aprendo francês (opcional)",
        target: "Je parle français (sem artigo) × J'apprends le français (com le/l')",
        trap: "Após parler e en o idioma dispensa artigo; após apprendre, comprendre e aimer o artigo definido é obrigatório.",
      },
      {
        aspect: "savoir × pouvoir + infinitivo",
        ptBr: "Sei ler / Você pode falar devagar?",
        target: "Je sais lire en français. / Pouvez-vous parler plus lentement ?",
        trap: "Use savoir para habilidade aprendida e pouvoir para possibilidade/pedido polido, sempre sem preposição antes do infinitivo.",
      },
    ],
    interferenceTip:
      "Cuidado com duas colisões frequentes do PT-BR: esquecer o 'ne' ou escrever '*J'n'apprends pas', e omitir o artigo definido depois de apprendre/comprendre.",
  },
  "fr:4": {
    rows: [
      {
        aspect: "aimer / adorer + substantivo",
        ptBr: "Gosto de ciência / de música (com 'de')",
        target: "J'aime la science / la musique (artigo definido!)",
        trap: "Em francês, aimer/adorer/préférer/détester exigem le/la/l'/les — NUNCA use 'de' (*J'aime de la science).",
      },
      {
        aspect: "aimer + infinitivo",
        ptBr: "Gosto de ler e de viajar. (com 'de')",
        target: "J'aime lire et voyager. (ligação direta)",
        trap: "Diante de verbo no infinitivo, aimer liga-se diretamente sem preposição (*J'aime de lire é erro).",
      },
      {
        aspect: "s'intéresser à (contrações)",
        ptBr: "Interesso-me por informática / esporte.",
        target: "Je m'intéresse à l'informatique et au sport.",
        trap: "Em francês a regência é à (e não 'pour'/'par'): à + le = au, à + les = aux, à + la = à la, à + l' = à l'.",
      },
      {
        aspect: "faire no presente",
        ptBr: "vocês fazem / eles fazem",
        target: "vous faites / ils font (irregulares!)",
        trap: "Evite regularizar para '*vous faisez' — o francês usa a forma histórica vous faites.",
      },
    ],
    interferenceTip:
      "O maior erro de falantes de PT-BR no francês A1 é colocar 'de' depois de aimer ('*J'aime de...'): use sempre artigo definido (substantivo) ou infinitivo direto.",
  },
  "fr:5": {
    rows: [
      {
        aspect: "Modais + infinitivo direto",
        ptBr: "Quero falar / Devo praticar (direto)",
        target: "Je veux parler. / Je dois pratiquer. / Je voudrais voyager.",
        trap: "vouloir, devoir, pouvoir e aimer conectam-se diretamente ao infinitivo, sem 'de' nem 'à'.",
      },
      {
        aspect: "Locuções com avoir + de",
        ptBr: "Tenho vontade de / medo de (+ de)",
        target: "J'ai envie de découvrir. / Je n'ai pas peur de faire des erreurs.",
        trap: "Quando há substantivo após avoir (envie, peur, besoin), a preposição de (ou d') antes do infinitivo é obrigatória.",
      },
      {
        aspect: "Partitivo após negação (de)",
        ptBr: "Não tenho medo / Não faço erros",
        target: "Je n'ai pas peur de faire des erreurs. / Je n'ai pas de temps.",
        trap: "Na negativa direta de avoir + objeto indefinido, un/une/des viram de (Je n'ai pas de doute).",
      },
      {
        aspect: "Pronúncia de pays & liaison",
        ptBr: "país (2 sílabas claras)",
        target: "pays /pe.i/ · des erreurs /de.z‿e.ʁœʁ/",
        trap: "pays termina em -s mesmo no singular (un pays) e exige liaison sonora /z/ em des erreurs e mes objectifs.",
      },
    ],
    interferenceTip:
      "Separe os dois padrões de infinitivo: direto após modais (Je veux parler) e obrigatório com 'de' após avoir + substantivo (J'ai envie de parler).",
  },

  /* ------------------------------ ITALIANO ------------------------------ */
  "it:1": {
    rows: [
      {
        aspect: "essere × stare (estou bem / gerúndio)",
        ptBr: "Estou bem. / Estou aprendendo. / Estou em Roma.",
        target: "Sto bene. / Sto imparando. / Sono a Roma.",
        trap: "Em italiano, stare serve para saúde/bem-estar e gerúndio (stare + -ndo); para localização usa-se essere (Sono a Roma, nunca *Sto a Roma).",
      },
      {
        aspect: "Preposição + cidade vs. país",
        ptBr: "Moro em Roma / no Brasil (tudo 'em')",
        target: "Abito a Roma (cidade) / Abito in Brasile (país)",
        trap: "Cidades pedem a (a Roma); países e regiões pedem in (in Brasile, in Italia) — nunca *in Roma.",
      },
      {
        aspect: "Dígrafo ch antes de e/i",
        ptBr: "ch = som de 'x' (/ʃ/) como em 'chamar'",
        target: "chiamo /ˈkjamo/, perché /perˈke/ (som duro /k/)",
        trap: "Em italiano, ch antes de e/i soa SEMPRE como 'k' (nunca como 'x' do português).",
      },
      {
        aspect: "e (conjunção) × è (verbo ser)",
        ptBr: "e ≠ é (acento agudo)",
        target: "e (conjunção) × è (3ª p. de essere — acento grave!)",
        trap: "O italiano usa acento grave (è, città) e o som é aberto /ɛ/; omitir o acento muda a palavra.",
      },
    ],
    extraRules: [
      {
        title: "Pronúncia contrastiva IT ↔ PT-BR: ch (/k/), c/g + e/i e tratamento Lei",
        summary:
          "Diferente do português, ch representa sempre /k/ (Mi chiamo), enquanto c + e/i soa /tʃ/ (piacere, ciao). No tratamento formal singular usa-se Lei com verbo na 3ª pessoa (Come sta? Come si chiama?), análogo a 'o senhor / a senhora'.",
        examples: [
          "Buongiorno, come sta? — Sto bene, grazie.",
          "Mi chiamo Lucas e sono a Roma. (ch = /k/; localização = essere)",
        ],
      },
    ],
    interferenceTip:
      "Nunca diga '*Sono bene' nem '*Sto a Roma': use stare para saúde e gerúndio (Sto bene, Sto imparando) e essere para localização (Sono a Roma, Sono in Italia).",
  },
  "it:2": {
    rows: [
      {
        aspect: "Origem de cidade vs. país masculino",
        ptBr: "Sou de Roma / Venho do Brasil",
        target: "Sono di Roma / Vengo dal Brasile (da + il)",
        trap: "essere pede di (Sono di San Paolo); venire pede da + cidade ou dal + país masculino (Vengo dal Brasile, nunca *di Brasile).",
      },
      {
        aspect: "Residência em cidade vs. país/região",
        ptBr: "Moro em Roma, no Lácio / no Brasil",
        target: "Abito a Roma, nel Lazio / Abito in Brasile",
        trap: "Cidade exige a (a Roma, nunca *in Roma); país/região exige in (in Brasile, in Toscana), mas Lazio usa artigo contraído (nel Lazio).",
      },
      {
        aspect: "Artigo + possessivo com famiglia",
        ptBr: "Minha família (artigo opcional no PT-BR)",
        target: "La mia famiglia (artigo obrigatório!)",
        trap: "Em italiano, possessivos exigem artigo definido (la mia famiglia, il mio paese), omitido apenas no singular de parentes diretos (mia madre).",
      },
      {
        aspect: "Dígrafo gli e consoantes duplas (geminate)",
        ptBr: "lh (breve) e rr/ss (sem alongamento consonantal)",
        target: "famiglia /faˈmiʎʎa/ · città /tʃitˈta/ · bella /ˈbɛlla/",
        trap: "gli soa como 'lh' longo e consoantes duplas devem ser seguradas levemente — podem mudar o sentido da palavra (caro × carro).",
      },
    ],
    interferenceTip:
      "Cuidado com as três interferências do PT-BR em origens italianas: 'a Roma' (nunca *in Roma), 'Vengo dal Brasile' (com dal = da+il) e 'La mia famiglia' (com artigo obrigatório).",
  },
  "it:3": {
    rows: [
      {
        aspect: "Dígrafo gh vs. gu antes de e/i",
        ptBr: "português (gu = /g/ duro antes de e/i)",
        target: "portoghese /portoˈɡeze/ (gh = /g/; gu sempre pronuncia /gw/!)",
        trap: "Escrever '*portoguese' é interferência direta do PT-BR: em italiano, gu sempre pronuncia o u (lingua /ˈliŋɡwa/); use gh para /g/ duro.",
      },
      {
        aspect: "Verbos em -ire com -isc- (capire)",
        ptBr: "entendo / entendes / entende (radical estável)",
        target: "capisco · capisci · capisce · capiamo · capite · capiscono",
        trap: "O infixo -isc- aparece no singular e em loro, mas desaparece em noi/voi; sc+o soa /sk/ e sc+i/e soa /ʃ/.",
      },
      {
        aspect: "ogni + substantivo no singular",
        ptBr: "todos os dias (plural)",
        target: "ogni giorno (sempre singular!)",
        trap: "ogni equivale a 'cada/todo' e nunca leva plural (*ogni giorni é agramatical; no plural usa-se tutti i giorni).",
      },
      {
        aspect: "imparare × apprendere e grazie",
        ptBr: "estou aprendendo · graças/obrigado",
        target: "Sto imparando l'italiano. · Grazie mille! (um só z)",
        trap: "Evite o falso amigo '*aprendendo' (use imparando) e não dobre o z de grazie apesar da pronúncia forte /ˈɡrattsje/.",
      },
    ],
    interferenceTip:
      "Atenção às 4 interferências críticas do PT-BR nesta aula: 'portoghese' (com gh, nunca gu), 'imparando' (não *aprendendo), 'ogni giorno' sempre no singular e 'Grazie' com apenas um z.",
  },

  /* ------------------------------ MANDARIM ------------------------------ */
  "zh:1": {
    rows: [
      {
        aspect: "Verbo 'ser' antes de adjetivo",
        ptBr: "Eu estou bem / Sou alto. (com verbo ser/estar)",
        target: "我很好 (Wǒ hěn hǎo) — SEM 是 (shì)!",
        trap: "是 (shì) liga apenas substantivos (我是巴西人). Antes de adjetivos use 很 (hěn), nunca *我是很好.",
      },
      {
        aspect: "Formação de perguntas Sim/Não",
        ptBr: "Você é brasileiro? (só entonação)",
        target: "你是巴西人吗？ (Nǐ shì Bāxī rén ma?)",
        trap: "Basta acrescentar a partícula neutra 吗 (ma) ao fim da frase afirmativa, sem inverter sujeito e verbo.",
      },
      {
        aspect: "Sem conjugação nem plural obrigatório",
        ptBr: "sou / és / é / somos (muda por pessoa)",
        target: "我是 / 你是 / 他是 / 我们是 (forma invariável)",
        trap: "O verbo mandarim nunca flexiona por pessoa ou tempo; o contexto e partículas (在, 了) marcam o aspecto.",
      },
      {
        aspect: "Tons lexicais e sandhi de 3º tom",
        ptBr: "Entonação muda emoção, não o significado da palavra",
        target: "mā (mãe) · má (cânhamo) · mǎ (cavalo) · mà (repreender)",
        trap: "Errar o tom troca a palavra; em dois 3ºs tons seguidos (你好 nǐ hǎo), o primeiro soa como 2º tom (ní hǎo).",
      },
    ],
    interferenceTip:
      "Nunca traduza 'Eu estou bem' como '*我是好' (shì não liga adjetivo): use 我很好 (Wǒ hěn hǎo), onde 很 funciona como elo natural.",
  },
  "zh:2": {
    rows: [
      {
        aspect: "Perguntas com pronome interrogativo",
        ptBr: "De que país você é? (interrogativo vai pro início)",
        target: "你是哪国人？ (Nǐ shì nǎ guó rén? — SEM 吗!)",
        trap: "Em mandarim, 哪/哪里 ficam no mesmo lugar da resposta e NUNCA levam 吗 no final (*你是哪国人吗？ é erro).",
      },
      {
        aspect: "Posição do tempo (现在)",
        ptBr: "Moro em Pequim agora. (tempo no final)",
        target: "我现在住在北京。 (Wǒ xiànzài zhù zài Běijīng.)",
        trap: "Expressões de tempo (现在) vêm ANTES do verbo (ou no início da frase), nunca depois do verbo.",
      },
      {
        aspect: "Advérbio 都 (todos / ambos)",
        ptBr: "Todos nós somos brasileiros. (antes do sujeito)",
        target: "我们都是巴西人。 (Wǒmen dōu shì Bāxī rén.)",
        trap: "都 vem SEMPRE depois do sujeito plural e imediatamente antes do verbo (nunca *都我们是).",
      },
      {
        aspect: "Aspiração d/t e g/k + sandhi de 不",
        ptBr: "d/t e g/k se opõem por sonoridade (vibração vocal)",
        target: "d [t] × t [tʰ] · g [k] × k [kʰ] · 不是 bù shì → bú shì",
        trap: "Em pinyin, d e g são surdos sem sopro; t e k têm sopro forte (aspiração). Antes de 4º tom, 不 (bù) vira 2º tom (bú).",
      },
    ],
    extraRules: [
      {
        title: "Ordem sintática fixa (Sujeito + Tempo + 都/不 + Verbo + Local) e negação 不是",
        summary:
          "Ao contrário do português, onde advérbios de tempo e lugar flutuam livremente, o mandarim segue a ordem Sujeito → Tempo (现在) → Advérbio/Negação (都 / 不) → Verbo → Objeto/Local. A negação de 是 é sempre 不是 (bú shì).",
        examples: [
          "我不是中国人，我是巴西人。 (Wǒ bú shì Zhōngguó rén, wǒ shì Bāxī rén.)",
          "你住在哪里？ — 我现在住在北京。 (Nǐ zhù zài nǎlǐ? — Wǒ xiànzài zhù zài Běijīng.)",
        ],
      },
    ],
    interferenceTip:
      "Nunca adicione 吗 quando a frase já tiver 哪 ou 哪里, e coloque sempre 现在 e 都 ANTES do verbo principal.",
  },

  /* ------------------------------ RUSSO ------------------------------ */
  "ru:1": {
    rows: [
      {
        aspect: "Verbo 'ser' no presente (cópula zero)",
        ptBr: "Eu sou brasileiro. / Moscou é a capital.",
        target: "Я бразилец. / Москва — столица России.",
        trap: "No presente russo, o verbo 'ser' (быть) é omitido — nunca insira есть em frases de identidade (*Я есть бразилец).",
      },
      {
        aspect: "Falsos amigos visuais do cirílico",
        ptBr: "P=/p/, C=/k,s/, H=mudo, B=/b/",
        target: "Р=/r/, С=/s/, Н=/n/, В=/v/, У=/u/, Х=/x/",
        trap: "Não leia letras cirílicas como latinas: НОС lê-se 'nos' (nariz), СОК lê-se 'sok' (suco), РОТ lê-se 'rot' (boca).",
      },
      {
        aspect: "Idiomas com говорить vs. учить",
        ptBr: "Falo português / Estou aprendendo russo",
        target: "Я говорю по-португальски / Я учу русский язык",
        trap: "Após говорить usa-se o advérbio по-...-ски (sem espaço após o hífen); após учить usa-se o acusativo (русский язык).",
      },
      {
        aspect: "Ausência de artigos",
        ptBr: "o amigo / um amigo (artigos obrigatórios)",
        target: "друг (sem artigo definido ou indefinido)",
        trap: "O russo não possui artigos; a definição é indicada por contexto, ordem de palavras ou demonstrativos.",
      },
    ],
    interferenceTip:
      "Treine o reflexo visual contra 'falsos amigos gráficos' (Р=R, С=S, Н=N) e elimine o verbo 'ser' no presente (Я бразилец, sem есть).",
  },
  "ru:2": {
    rows: [
      {
        aspect: "Origem: из + Genitivo",
        ptBr: "Sou do Brasil / de Moscou (substantivo invariável)",
        target: "Я из Бразилии / Я из Москвы (terminação muda!)",
        trap: "Após из (de/origem), o substantivo entra no caso Genitivo: -а → -ы/-и (Москва → Москвы), -ия → -ии (Бразилия → Бразилии).",
      },
      {
        aspect: "Residência: в + Prepositivo",
        ptBr: "Moro em Moscou / no Brasil",
        target: "Я живу в Москве / в Бразилии",
        trap: "Após в (em/localização fixa), o substantivo vai para o Prepositivo: -а → -е (в Москве), consoante → +е (в Минске), -ия → -ии (в Бразилии).",
      },
      {
        aspect: "Conjunção contrastiva а vs. и",
        ptBr: "Ele é bielorrusso e ela é russa. (tudo 'e')",
        target: "Он белорус, а она русская.",
        trap: "Para contrastar duas pessoas ou fatos paralelos, o russo exige а (não и). Use и apenas para adição homogênea.",
      },
      {
        aspect: "Redução vocálica (akanie)",
        ptBr: "vogal 'o' mantém timbre próximo em átonas",
        target: "Москва [mɐskˈva] · хорошо [xərɐˈʂo]",
        trap: "Em russo, o 'о' fora da sílaba tônica reduz-se para som próximo de 'a' curto; respeite sempre a tônica.",
      },
    ],
    extraRules: [
      {
        title: "Conjunção contrastiva «а» vs. «и» e negação «нет» vs. «не»",
        summary:
          "Enquanto o português usa 'e' tanto para soma quanto para contraste leve, o russo distingue «и» (adição) de «а» (contraste: Он белорус, а она русская). Na negação, «нет» responde 'não' isoladamente e «не» nega o termo seguinte (Я не из Москвы).",
        examples: [
          "Он белорус, а она русская. (contraste com а)",
          "Нет, я не из Москвы — я из Бразилии. (нет isolado + не antes do termo negado)",
        ],
      },
    ],
    interferenceTip:
      "Não deixe nomes de cidades/países no Nominativo depois de из ou в: aplique sempre Genitivo após из (из Москвы) e Prepositivo após в (в Москве).",
  },
};

/**
 * Perfis contrastivos estruturados para TODOS os 11 idiomas (para aulas geradas
 * de qualquer um dos 90 dias / 15 ilhas — especialmente JA, FA, AR, EL e dias 3–90).
 */
interface LangContrastProfile {
  label: string;
  baseRows: ContrastiveRow[];
  islandThemes: Record<number, ContrastiveRule>;
  interferenceTip: string;
}

const LANG_CONTRAST_PROFILES: Record<LangCode, LangContrastProfile> = {
  fr: {
    label: "Francês (FR)",
    baseRows: [
      {
        aspect: "Pronome sujeito",
        ptBr: "Falo português. (sujeito oculto)",
        target: "Je parle portugais. (obrigatório)",
        trap: "O francês nunca omite o pronome sujeito porque muitas desinências verbais soam idênticas.",
      },
      {
        aspect: "Negação verbal",
        ptBr: "Não entendo. (antes do verbo)",
        target: "Je ne comprends pas. (duas peças)",
        trap: "Na norma escrita, envolva sempre o verbo conjugado com ne/n' ... pas.",
      },
      {
        aspect: "Preposições geográficas",
        ptBr: "no Brasil / na França / em Paris",
        target: "au Brésil / en France / à Paris",
        trap: "Cidades usam à; países masc. usam au/du; países fem. ou vogal usam en/de.",
      },
      {
        aspect: "Artigo após verbos de gosto",
        ptBr: "Gosto de música / de ler.",
        target: "J'aime la musique / J'aime lire.",
        trap: "Nunca use 'de' após aimer/adorer: use artigo definido antes de substantivo ou infinitivo direto.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste FR ↔ PT-BR · Identidade, sujeito obrigatório e elisão",
        summary: "Ao contrário do português, o sujeito (je, tu, il, elle, nous, vous) é sempre explícito; antes de vogal/h mudo, je contrai em j' (J'habite).",
        examples: ["Je suis brésilien et j'habite au Brésil.", "Je ne parle pas encore très vite."],
      },
      2: {
        title: "Contraste FR ↔ PT-BR · Verbos pronominais de rotina e horas",
        summary: "As horas usam sempre 'Il est + número + heure(s)' (nunca 'Sont deux heures'); verbos reflexivos posicionam me/te/se antes do verbo.",
        examples: ["Il est huit heures et je me réveille tôt.", "Je vais au travail à neuf heures."],
      },
      3: {
        title: "Contraste FR ↔ PT-BR · Partitivo (du/de la/des) e il y a",
        summary: "Para quantidades indeterminadas, o francês exige artigo partitivo (du pain, de l'eau) onde o português omite o artigo; na negativa vira de.",
        examples: ["Je voudrais du café, mais je ne prends pas de sucre.", "Il y a une boulangerie près d'ici."],
      },
    },
    interferenceTip:
      "Evite traduzir 'em + cidade' por '*en' (use à), nunca omita o pronome sujeito e jamais insira 'de' após aimer/adorer.",
  },

  it: {
    label: "Italiano (IT)",
    baseRows: [
      {
        aspect: "essere × stare",
        ptBr: "Estou em Roma / Estou bem (tudo 'estar')",
        target: "Sono a Roma (local) / Sto bene (saúde/gerúndio)",
        trap: "Em italiano, localização usa essere (Sono a Roma); stare restringe-se a estado físico/emocional e gerúndio.",
      },
      {
        aspect: "Cidade (a) × País/Região (in)",
        ptBr: "Moro em Roma / no Brasil",
        target: "Abito a Roma / Abito in Brasile (nel Lazio)",
        trap: "Nunca diga '*in Roma': cidades exigem a; países e regiões exigem in.",
      },
      {
        aspect: "Dígrafos ch / gh / gl / gn",
        ptBr: "ch = 'x', nh = /ɲ/, lh = /ʎ/",
        target: "ch = /k/ (chiave) · gli = /ʎʎ/ (famiglia) · gn = /ɲɲ/ (ogni)",
        trap: "Pronunciar 'chiamo' com som de 'x' é a interferência fonética #1 de brasileiros no italiano.",
      },
      {
        aspect: "Artigo com possessivos",
        ptBr: "minha casa / minha família (artigo opcional)",
        target: "la mia casa / la mia famiglia (obrigatório)",
        trap: "O artigo definido precede o possessivo, exceto em parentes no singular não modificados (mia madre).",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste IT ↔ PT-BR · essere × stare e preposições a / in / da",
        summary: "Distinção obrigatória entre localização (essere a + cidade / in + país) e bem-estar ou ação contínua (stare bene / stare + gerúndio).",
        examples: ["Sono a Roma, nel Lazio, e sto imparando l'italiano.", "Vengo dal Brasile, ma mia madre è di San Paolo."],
      },
      2: {
        title: "Contraste IT ↔ PT-BR · Verbos reflexivos e horas com essere",
        summary: "Para dizer 'é uma hora' usa-se È l'una; para as demais horas usa-se Sono le due / le otto. Atenção às preposições articuladas (alle otto).",
        examples: ["Mi sveglio alle sette e faccio colazione.", "Che ore sono? — Sono le nove e mezza."],
      },
      3: {
        title: "Contraste IT ↔ PT-BR · c'è / ci sono e piace / piacciono",
        summary: "Onde o PT-BR usa 'tem' impessoal, o italiano exige c'è (singular) ou ci sono (plural). O verbo piacere concorda com a coisa que agrada.",
        examples: ["Qui vicino c'è un bel mercato e ci sono molti caffè.", "Mi piace il caffè, ma mi piacciono molto anche i libri."],
      },
    },
    interferenceTip:
      "Separe sempre essere (localização) de stare (bem-estar/gerúndio), leia 'ch' como /k/ e segure levemente as consoantes duplas (città, caffè).",
  },

  de: {
    label: "Alemão (DE)",
    baseRows: [
      {
        aspect: "Ordem do verbo (V2 / V1)",
        ptBr: "Amanhã eu vou ao museu. (verbo em 3º)",
        target: "Morgen gehe ich ins Museum. (verbo em 2º!)",
        trap: "Na oração principal alemã, o verbo conjugado é sempre o 2º elemento; em perguntas Sim/Não vai em 1º (V1).",
      },
      {
        aspect: "Casos (Nominativo / Acusativo / Dativo)",
        ptBr: "Artigo não muda por função (o café / do café)",
        target: "der Kaffee (Nom.) → den Kaffee (Acus.) → mit dem Kaffee (Dat.)",
        trap: "O gênero masculino altera o artigo no Acusativo (der → den, ein → einen) e todos os gêneros mudam no Dativo.",
      },
      {
        aspect: "Negação (nicht × kein)",
        ptBr: "Não tenho tempo / Não entendo (sempre 'não')",
        target: "Ich habe keine Zeit. / Ich verstehe das nicht.",
        trap: "Use kein para negar substantivos sem artigo ou com ein; use nicht (após objeto definido) para verbos e adjetivos.",
      },
      {
        aspect: "Substantivos com maiúscula e 3 gêneros",
        ptBr: "2 gêneros (o/a), minúsculas",
        target: "der (masc.) · die (fem.) · das (neutro) — TODOS com Maiúscula",
        trap: "Aprenda cada substantivo sempre junto do artigo (das Buch, die Stadt) — o gênero raramente coincide com o português.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste DE ↔ PT-BR · Regra V2, maiúsculas e aus/in",
        summary: "O verbo conjugado ocupa sempre a 2ª posição sintática; substantivos levam inicial maiúscula; origem usa aus e localização usa in.",
        examples: ["Heute lerne ich Deutsch in Berlin.", "Ich komme aus Brasilien und wohne jetzt hier."],
      },
      2: {
        title: "Contraste DE ↔ PT-BR · Verbos separáveis (Satzklammer)",
        summary: "Prefixos separáveis (aufstehen, einkaufen) vão para o FINAL absoluto da frase principal — estrutura inexistente em português.",
        examples: ["Ich stehe jeden Tag um sieben Uhr auf.", "Wir kaufen heute im Supermarkt ein."],
      },
      3: {
        title: "Contraste DE ↔ PT-BR · Modais + infinitivo no final",
        summary: "Com können, müssen, wollen e möchten, o verbo modal fica na posição 2 e o verbo principal no infinitivo vai para o fim da frase.",
        examples: ["Ich möchte heute Abend ein Buch lesen.", "Wir müssen morgen früh arbeiten."],
      },
    },
    interferenceTip:
      "Verifique sempre a posição do verbo conjugado (V2 em declarativas, V1 em perguntas Sim/Não) e nunca coloque nicht antes do verbo conjugado.",
  },

  es: {
    label: "Espanhol (ES)",
    baseRows: [
      {
        aspect: "Localização de lugares (estar)",
        ptBr: "Madri é / fica na Espanha.",
        target: "Madrid está en España. (sempre estar)",
        trap: "Nunca use ser para localização geográfica de cidades, edifícios ou países.",
      },
      {
        aspect: "Países sem artigo definido",
        ptBr: "no Brasil / da Espanha / na Argentina",
        target: "en Brasil / de España / en Argentina",
        trap: "Evite o portunhol '*en el Brasil': a maioria dos países não leva artigo em espanhol.",
      },
      {
        aspect: "Objeto direto pessoa (+ a)",
        ptBr: "Vejo minha amiga / Conheço Sofia.",
        target: "Veo a mi amiga / Conozco a Sofía.",
        trap: "O espanhol exige a preposição 'a' pessoal diante de objeto direto humano específico.",
      },
      {
        aspect: "Falsos cognatos & pontuação dupla",
        ptBr: "sobrenome / escritório / copo / grávida",
        target: "apellido / oficina / vaso / embarazada · ¿...? ¡...!",
        trap: "A proximidade com o português gera falsos amigos constantes; sempre abra perguntas e exclamações com ¿ e ¡.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste ES ↔ PT-BR · Ser × Estar, voseo e países sem artigo",
        summary: "Use estar para localização, dispense artigo diante de Brasil/España e reconheça tú (Espanha), vos (Rio da Prata) e usted (formal).",
        examples: ["Soy de Brasil y ahora estoy en Madrid.", "¿De dónde sos vos? — Soy de Buenos Aires."],
      },
      2: {
        title: "Contraste ES ↔ PT-BR · Gustar (concordância invertida) e ir + a",
        summary: "Assim como no italiano, gustar concorda com o objeto (Me gusta el café / Me gustan los libros) e pede pronome indireto (me/te/le).",
        examples: ["Me gusta caminar por el centro histórico.", "Me gustan mucho las librerías de Madrid."],
      },
      3: {
        title: "Contraste ES ↔ PT-BR · Muito (muy × mucho) e hay (impessoal)",
        summary: "O português usa 'muito' para tudo; o espanhol separa muy (antes de adjetivos/advérbios) de mucho/a/os/as (com verbos e substantivos).",
        examples: ["Esta ciudad es muy bonita y tiene mucho encanto.", "Hay una estación de metro cerca de aquí."],
      },
    },
    interferenceTip:
      "Combata o portunhol checando 4 pontos: estar para localização, países sem artigo (en Brasil), muy × mucho e a pessoal antes de pessoas.",
  },

  en: {
    label: "Inglês (EN)",
    baseRows: [
      {
        aspect: "Auxiliares em perguntas e negativas",
        ptBr: "Você trabalha aqui? / Não trabalho aqui.",
        target: "Do you work here? / I don't work here.",
        trap: "Exceto be e modais, perguntas e negativas exigem auxiliar do/does/did (nunca '*You work here?' em registro padrão).",
      },
      {
        aspect: "Present Perfect × Presente/Passado PT-BR",
        ptBr: "Estudo há 3 anos. / Já visitei Londres.",
        target: "I've been studying for 3 years. / I've visited London.",
        trap: "Ações iniciadas no passado com efeito no presente exigem Present Perfect, não Present Simple.",
      },
      {
        aspect: "Artigo obrigatório em profissões",
        ptBr: "Sou desenvolvedor / engenheira.",
        target: "I'm a developer / She's an engineer.",
        trap: "Nunca omita a/an antes de profissão no singular; para função profissional use work as (nunca work like).",
      },
      {
        aspect: "Ordem adjetivo + substantivo e sujeito expletivo",
        ptBr: "É importante estudar. / Uma cidade grande.",
        target: "It is important to study. / A large city.",
        trap: "O sujeito 'It' é obrigatório ('*Is important' é erro) e adjetivos são invariáveis e precedem o substantivo.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste EN ↔ PT-BR · Present Perfect, was born e Although sem but",
        summary: "Use Present Perfect para duração até o presente (for/since), passiva em was born e nunca combine Although com but na mesma frase.",
        examples: ["I was born in Brazil and I've been studying English for years.", "Although it is challenging, I enjoy practising every day."],
      },
      2: {
        title: "Contraste EN ↔ PT-BR · Preposições de tempo (at / on / in) e rotina",
        summary: "Enquanto o português usa 'em/às', o inglês segmenta estritamente: at (horas), on (dias/datas) e in (meses/anos/partes do dia).",
        examples: ["I usually wake up at seven on weekdays.", "In the evening, I read articles in English."],
      },
      3: {
        title: "Contraste EN ↔ PT-BR · Countable × Uncountable e there is/are",
        summary: "Substantivos como information, advice, research e furniture são incontáveis em inglês (sem -s e sem a/an). Nunca use 'have' para 'há/tem'.",
        examples: ["There is useful information on that sign.", "I need some advice about studying abroad."],
      },
    },
    interferenceTip:
      "Evite os 4 calques mais comuns do PT-BR em inglês: '*Is important' (falta It), '*Have a park here' (use There is), '*I born' (use was born) e 'Although..., *but...'.",
  },

  zh: {
    label: "Mandarim (ZH)",
    baseRows: [
      {
        aspect: "Adjetivo sem verbo 'ser' (是)",
        ptBr: "O chá está quente. / Estou bem.",
        target: "茶很热。(Chá hěn rè.) / 我很好。(Wǒ hěn hǎo.)",
        trap: "是 (shì) liga substantivos; antes de adjetivo use 很 (hěn), nunca *我是很好.",
      },
      {
        aspect: "Ordem Tempo + Local + Verbo",
        ptBr: "Estudo mandarim em casa hoje.",
        target: "我今天在家学中文。(Wǒ jīntiān zài jiā xué Zhōngwén.)",
        trap: "Tempo e lugar (在 + local) vêm ANTES do verbo em mandarim, exatamente o inverso da preferência do português.",
      },
      {
        aspect: "Classificadores obrigatórios (量词)",
        ptBr: "dois livros / uma pessoa",
        target: "两本书 (liǎng běn shū) / 一个人 (yí gè rén)",
        trap: "Entre numeral/demonstrativo e substantivo é obrigatório inserir o classificador (个, 本, 杯, 张).",
      },
      {
        aspect: "Perguntas com 吗 vs. pronomes (哪/什么)",
        ptBr: "O que você estuda? / Você é brasileiro?",
        target: "你学什么？(sem 吗!) × 你是巴西人吗？",
        trap: "Nunca coloque 吗 se a frase já contém palavra interrogativa (什么, 哪, 哪里, 谁, 几).",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste ZH ↔ PT-BR · Tons, 是 × 很 e perguntas sem inversão",
        summary: "Os 4 tons definem o significado lexical; 是 não se usa antes de adjetivos e perguntas com 哪/什么 dispensam 吗 e mantêm a ordem afirmativa.",
        examples: ["我是巴西人，我很好。(Wǒ shì Bāxī rén, wǒ hěn hǎo.)", "你是哪国人？(Nǐ shì nǎ guó rén? — sem 吗)"],
      },
      2: {
        title: "Contraste ZH ↔ PT-BR · Ordem do tempo/lugar e modificadores com 的",
        summary: "Em mandarim, tudo que qualifica (tempo, lugar, posse, adjetivo) vem ANTES do núcleo (Sujeito + Tempo + 在 Local + Verbo).",
        examples: ["我每天早上七点起床。(Wǒ měitiān zǎoshang qī diǎn qǐchuáng.)", "这是我的书。(Zhè shì wǒ de shū.)"],
      },
      3: {
        title: "Contraste ZH ↔ PT-BR · Classificadores e negação 不 × 没(有)",
        summary: "Negue ações habituais/futuras e 是 com 不 (bù); negue posse (有) e ações concluídas no passado com 没 (méi), nunca *不有.",
        examples: ["我没有车，但我有两本书。(Wǒ méiyǒu chē, dàn wǒ yǒu liǎng běn shū.)", "我要一杯茶。(Wǒ yào yì bēi chá.)"],
      },
    },
    interferenceTip:
      "Respeite a arquitetura 'do maior para o menor' e 'modificador antes do núcleo': Sujeito → Tempo → 在 Local → Verbo → Objeto, sem usar 是 antes de adjetivos.",
  },

  ja: {
    label: "Japonês (JA)",
    baseRows: [
      {
        aspect: "Ordem sintática SOV (verbo no final)",
        ptBr: "Eu estudo japonês. (Sujeito-Verbo-Objeto)",
        target: "私は日本語を勉強します。(Watashi wa Nihongo o benkyō shimasu.)",
        trap: "Em japonês, o verbo ou cópula (です / ます) fecha SEMPRE o final da oração.",
      },
      {
        aspect: "Partículas pós-positivas (は・が・を・に・で)",
        ptBr: "Preposições vêm ANTES do nome (em Tóquio)",
        target: "東京に住んでいます。(Tōkyō ni sunde imasu — partícula DEPOIS!)",
        trap: "As partículas (は tópico, が sujeito, を objeto, に destino/estada, で local de ação) vêm sempre APÓS a palavra que marcam.",
      },
      {
        aspect: "Três escritas integradas + leitura",
        ptBr: "Alfabeto latino único",
        target: "ひらがな (gramática) · カタカナ (estrangeirismos) · 漢字 (raiz)",
        trap: "Nomes estrangeiros como Brasil (ブラジル) e café (コーヒー) usam obrigatoriamente Katakana, não Hiragana.",
      },
      {
        aspect: "Adjetivos conjugam tempo (い × な)",
        ptBr: "Adjetivo é invariável em tempo (era bonito)",
        target: "高い → 高かったです (i-adj.) · 静か → 静かでした (na-adj.)",
        trap: "Adjetivos terminados em -い flexionam diretamente no negativo (-くない) e passado (-かった) sem precisar de です para negar.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste JA ↔ PT-BR · Ordem SOV, tópico は e cópula です",
        summary: "Diferente do SVO do português, o japonês coloca tópico (は) no início e cópula (です) ou verbo (-ます) no final absoluto. Perguntas apenas adicionam か (ka) ao fim.",
        examples: ["私はブラジル人です。(Watashi wa Burajirujin desu. — Sou brasileiro.)", "お名前は何ですか。(O-namae wa nan desu ka? — Qual é o seu nome?)"],
      },
      2: {
        title: "Contraste JA ↔ PT-BR · Partículas に (tempo/destino) vs. で (local de ação)",
        summary: "O português usa 'em' para tudo; o japonês separa に (hora exata, morar/existir, destino) de で (onde uma ação ativa acontece, ou meio de transporte).",
        examples: ["七時に起きます。(Shichiji ni okimasu. — Acordo às 7h.)", "カフェで日本語を勉強します。(Kafe de Nihongo o benkyō shimasu. — Estudo no café.)"],
      },
      3: {
        title: "Contraste JA ↔ PT-BR · Existência います (animado) × あります (inanimado)",
        summary: "Onde o português usa 'há/tem', o japonês distingue seres vivos (います) de objetos, lugares e eventos (あります).",
        examples: ["駅の近くにカフェがあります。(Eki no chikaku ni kafe ga arimasu.)", "公園に友達がいます。(Kōen ni tomodachi ga imasu.)"],
      },
    },
    interferenceTip:
      "Inverta o hábito SVO do português: em japonês, cada sintagma carrega sua partícula DEPOIS do substantivo e o verbo/cópula fecha a frase no final.",
  },

  ru: {
    label: "Russo (RU)",
    baseRows: [
      {
        aspect: "Cópula zero no presente",
        ptBr: "Sou brasileiro. / Ele é engenheiro.",
        target: "Я бразилец. / Он инженер. (sem verbo 'ser')",
        trap: "No presente, o verbo быть não aparece; só volta no passado (был) e futuro (буду).",
      },
      {
        aspect: "Sistema de 6 casos gramaticais",
        ptBr: "Preposição sozinha marca a função (em Moscou)",
        target: "Москва (Nom.) → из Москвы (Gen.) → в Москве (Prep.)",
        trap: "Em russo, a terminação do substantivo e do adjetivo muda conforme a preposição e a função sintática.",
      },
      {
        aspect: "Aspecto verbal (Imperfectivo × Perfectivo)",
        ptBr: "Um verbo com vários tempos (fazer / fiz)",
        target: "делать (processo/hábito) × сделать (resultado concluído)",
        trap: "Quase todo verbo russo existe em par aspectual; escolher o aspecto errado altera o sentido da ação.",
      },
      {
        aspect: "Conjunção а (contraste) × и (adição)",
        ptBr: "Eu falo português e ela fala russo.",
        target: "Я говорю по-португальски, а она говорит по-русски.",
        trap: "Para contrastar dois sujeitos ou fatos paralelos, o russo exige а em vez de и.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste RU ↔ PT-BR · Cópula zero, cirílico e casos Genitivo/Prepositivo",
        summary: "Sem verbo 'ser' no presente e sem artigos; preposições governam casos específicos (из + Genitivo para origem, в + Prepositivo para residência).",
        examples: ["Я из Бразилии, а живу в Москве.", "Я говорю по-португальски и учу русский язык."],
      },
      2: {
        title: "Contraste RU ↔ PT-BR · Posse com У меня есть (sem verbo 'ter' direto)",
        summary: "Em vez de 'Eu tenho...', o russo expressa posse com 'Junto de mim existe...' (У + Genitivo + есть + Nominativo).",
        examples: ["У меня есть время сегодня вечером.", "У тебя есть книга на русском языке?"],
      },
      3: {
        title: "Contraste RU ↔ PT-BR · Direção (в + Acusativo) × Local fixo (в + Prepositivo)",
        summary: "A mesma preposição в/на muda o caso do substantivo conforme haja movimento (Куда? → Acusativo) ou estado parado (Где? → Prepositivo).",
        examples: ["Я иду в библиотеку. (movimento → Acusativo)", "Я читаю в библиотеке. (local fixo → Prepositivo)"],
      },
    },
    interferenceTip:
      "Não use есть para 'ser' no presente, observe os falsos amigos do cirílico (Р=R, С=S, Н=N, В=V) e verifique sempre qual caso a preposição exige.",
  },

  fa: {
    label: "Farsi / Persa (FA)",
    baseRows: [
      {
        aspect: "Escrita direita → esquerda (RTL) e ordem SOV",
        ptBr: "Esquerda → direita · Sujeito-Verbo-Objeto",
        target: "من فارسی یاد می‌گیرم. (Man fārsi yād mi-giram — verbo no final!)",
        trap: "O persa lê-se da direita para a esquerda e posiciona o verbo conjugado no final absoluto da oração.",
      },
      {
        aspect: "Ausência de gênero gramatical",
        ptBr: "ele / ela · brasileiro / brasileira",
        target: "او (u = ele/ela) · برزیلی (berezili = masc./fem.)",
        trap: "O farsi não possui gênero gramatical nem nos pronomes nem nos adjetivos — grande vantagem para falantes de PT-BR!",
      },
      {
        aspect: "Ligação Ezāfe (-e / -ye)",
        ptBr: "o livro do amigo / casa grande",
        target: "کتابِ دوست (ketāb-e dust) · خانه‌ی بزرگ (khāne-ye bozorg)",
        trap: "Na escrita cotidiana a vogal curta -e (ezāfe) raramente é grafada, mas é obrigatória na pronúncia entre nome e adjetivo/possuidor.",
      },
      {
        aspect: "Marcador de objeto definido را (rā)",
        ptBr: "Eu leio o livro. (sem marcador especial)",
        target: "من این کتاب را می‌خوانم. (Man in ketāb rā mi-khānam.)",
        trap: "Todo objeto direto específico/definido em persa é seguido imediatamente pela posposição را (rā; coloquial -ro/-o).",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste FA ↔ PT-BR · Ordem SOV, sem gênero e verbo بودن (ser/estar)",
        summary: "O verbo vai ao final (من برزیلی هستم — Man berezili hastam), não há distinção de gênero (او = ele/ela) e o prefixo می‌- (mi-) marca o presente contínuo/habitual.",
        examples: ["من برزیلی هستم و در برزیل زندگی می‌کنم. (Man berezili hastam va dar Berezil zendegi mi-konam.)", "اسم من لوکاس است. (Esm-e man Lukās ast.)"],
      },
      2: {
        title: "Contraste FA ↔ PT-BR · Verbos compostos (کردن / شدن) e Ezāfe",
        summary: "A maioria dos verbos persas combina um substantivo/adjetivo com um verbo leve como کردن (fazer): زندگی کردن (morar), کار کردن (trabalhar), یاد گرفتن (aprender).",
        examples: ["من هر روز فارسی تمرین می‌کنم. (Man har ruz fārsi tamrin mi-konam.)", "قهوه‌ی داغ دوست دارم. (Ghahve-ye dāgh dust dāram.)"],
      },
      3: {
        title: "Contraste FA ↔ PT-BR · Posposição را (rā) e negação com prefixo نـ- (na-)",
        summary: "A negação funde-se diretamente ao início do verbo com نـ- (می‌خوانم → نمی‌خوانم), e objetos diretos definidos exigem را imediatamente depois do nome.",
        examples: ["این کتاب را می‌خوانم. (In ketāb rā mi-khānam.)", "امروز کار نمی‌کنم. (Emruz kār ne-mi-konam.)"],
      },
    },
    interferenceTip:
      "Coloque sempre o verbo conjugado no final (SOV), pronuncie o Ezāfe (-e/-ye) mesmo quando não escrito e lembre-se de que o persa não tem gênero gramatical.",
  },

  ar: {
    label: "Árabe (AR)",
    baseRows: [
      {
        aspect: "Escrita RTL conectada e vogais curtas (harakāt)",
        ptBr: "Esquerda → direita · todas as vogais escritas",
        target: "أَنَا بَرَازِيلِيّ (Anā barāzīliyy — letras mudam de forma na palavra)",
        trap: "Cada letra árabe varia conforme posição (inicial, medial, final, isolada) e textos cotidianos omitem as vogais curtas.",
      },
      {
        aspect: "Frase nominal sem verbo 'ser' no presente",
        ptBr: "Eu sou brasileiro. / A cidade é bonita.",
        target: "أنا برازيلي. / المدينة جميلة. (sem verbo 'ser'!)",
        trap: "Na frase nominal (جملة اسمية) no presente, o árabe liga sujeito e predicado diretamente, sem cópula.",
      },
      {
        aspect: "Artigo definido الـ (al-) e concordância de definição",
        ptBr: "uma cidade bonita / a cidade bonita",
        target: "مدينة جميلة (indef.) × المدينة الجميلة (def. — الـ nos dois!)",
        trap: "Se o substantivo leva الـ (al-), o adjetivo qualificativo também exige الـ; sem الـ no adjetivo, vira frase completa ('A cidade é bonita').",
      },
      {
        aspect: "Singular, Dual (مثنى) e Plural",
        ptBr: "Apenas singular e plural (1 vs. 2+)",
        target: "كتاب (1 livro) · كتابان (2 livros — dual!) · كتب (3+ livros)",
        trap: "O árabe possui forma gramatical exclusiva para exatamente dois elementos (-ān / -ayn), inexistente no português.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste AR ↔ PT-BR · Frase nominal sem cópula e gênero (-ة tā marbūṭa)",
        summary: "No presente nominal não existe verbo 'ser' (أنا برازيلي); o feminino regular forma-se com ة (-a: برازيلية) e o artigo definido الـ funde-se à palavra seguinte.",
        examples: ["أنا برازيلي وأسكن في البرازيل. (Anā barāzīliyy wa askunu fī al-Barāzīl.)", "أتعلّم اللغة العربية كل يوم. (Ata‘allamu al-lugha al-‘arabiyya kulla yawm.)"],
      },
      2: {
        title: "Contraste AR ↔ PT-BR · Idāfa (posse sem 'de') e pronomes sufixados",
        summary: "A posse liga dois substantivos diretamente (إضافة): o primeiro perde الـ e o segundo leva الـ (مدينة الرياض). Possessivos são sufixos no final do nome (اسمي = meu nome).",
        examples: ["اسمي لوكاس وأنا من البرازيل. (Ismī Lūkās wa anā min al-Barāzīl.)", "عاصمة المملكة جميلة. (‘Āṣimat al-mamlaka jamīla.)"],
      },
      3: {
        title: "Contraste AR ↔ PT-BR · Raízes trilíteras e negação (لا / ليس)",
        summary: "Palavras derivam de raízes de 3 consoantes (ك-ت-ب = escrever: كتاب livro, مكتب escritório, كاتب escritor). Negue presente verbal com لا e frase nominal com ليس.",
        examples: ["لا أتكلم بسرعة. (Lā atakallamu bi-sur‘a.)", "الكتاب في المكتبة. (Al-kitāb fī al-maktaba.)"],
      },
    },
    interferenceTip:
      "Atenção à definição com الـ (al-): 'المدينة الجميلة' é 'a cidade bonita', enquanto 'المدينة جميلة' (sem الـ no adjetivo) já é uma frase completa: 'A cidade é bonita'.",
  },

  el: {
    label: "Grego Moderno (EL)",
    baseRows: [
      {
        aspect: "Alfabeto grego, dígrafos e sigma final (ς)",
        ptBr: "Alfabeto latino · um só 's'",
        target: "μπ=/b/ · ντ=/d/ · γκ=/g/ · ου=/u/ · σ (medial) vs. ς (final)",
        trap: "Β lê-se /v/ (não /b/), Δ lê-se /ð/ (como 'th' em 'this'), Η/Ι/Υ/ΕΙ/ΟΙ soam todos /i/ (iotacismo) e o 's' no fim de palavra escreve-se ς.",
      },
      {
        aspect: "Ponto de interrogação é ponto-e-vírgula (;)",
        ptBr: "Como vai você? (?)",
        target: "Τι κάνετε; (Ti kánete; — usa ';' como interrogação!)",
        trap: "Em grego moderno, o sinal de interrogação é ';' (ερωτηματικό) — nunca use '?'.",
      },
      {
        aspect: "3 gêneros e 4 casos + ausência de infinitivo",
        ptBr: "2 gêneros (o/a) · infinitivo ('quero falar')",
        target: "ο / η / το (masc./fem./neutro) · Θέλω να μιλήσω ('quero que eu fale')",
        trap: "O grego moderno NÃO possui infinitivo: após θέλω/μπορώ, usa-se να + verbo conjugado na pessoa do sujeito.",
      },
      {
        aspect: "Acento tônico obrigatório (τόνος) e negação δεν",
        ptBr: "Só palavras específicas levam acento gráfico",
        target: "Ελλάδα · Αθήνα · Δεν καταλαβαίνω (Den katalavaíno)",
        trap: "Toda palavra grega com 2 ou mais sílabas leva obrigatoriamente um acento tônico (τόνος) na vogal acentuada.",
      },
    ],
    islandThemes: {
      1: {
        title: "Contraste EL ↔ PT-BR · Iotacismo, interrogação (;) e verbo είμαι",
        summary: "No grego moderno não existe infinitivo (dicionários citam a 1ª pessoa: είμαι, μιλάω); o sujeito pode ser omitido como em PT-BR, e perguntas terminam obrigatoriamente com ';'.",
        examples: ["Είμαι από τη Βραζιλία και μένω στην Αθήνα. (Eímai apó ti Vrazilía kai méno stin Athína.)", "Τι κάνετε; — Είμαι πολύ καλά, ευχαριστώ! (Ti kánete; — Eímai polý kalá, efcharistó!)"],
      },
      2: {
        title: "Contraste EL ↔ PT-BR · Preposição σε + artigo (στον / στην / στο) e casos",
        summary: "A preposição σε (em/para) funde-se obrigatoriamente com o artigo definido no Acusativo: στον (masc.), στην (fem.) e στο (neutro). Nomes próprios também levam artigo!",
        examples: ["Πηγαίνω στην Πλάκα και στο μουσείο. (Pigaíno stin Pláka kai sto mouseío.)", "Ο Νίκος μένει στη Θεσσαλονίκη. (O Níkos ménei sti Thessaloníki.)"],
      },
      3: {
        title: "Contraste EL ↔ PT-BR · Sem infinitivo (θέλω / μπορώ + να) e futuro com θα",
        summary: "Onde o português usa infinitivo ('quero aprender', 'posso falar'), o grego conjuga ambos os verbos ligados por να. O futuro forma-se apenas colocando θα antes do verbo.",
        examples: ["Θέλω να μάθω ελληνικά. (Thélo na mátho elliniká. — Quero aprender grego.)", "Θα μιλήσουμε αύριο στην Αθήνα. (Tha milísoume ávrio stin Athína.)"],
      },
    },
    interferenceTip:
      "Lembre-se de 4 marcas únicas do grego moderno frente ao PT-BR: interrogação com ';', acento obrigatório (τόνος) em palavras polissilábicas, β=/v/ e ausência de infinitivo (θέλω να + verbo conjugado).",
  },
};

/**
 * Retorna os dados contrastivos (<Idioma> ↔ PT-BR) para qualquer aula
 * (oficial do Drive ou gerada pelo currículo) em todos os 11 idiomas.
 */
export function getContrastiveForLesson(
  lang: LangCode,
  day: number,
  island: number,
): ContrastiveData {
  const key = `${lang}:${day}`;
  const exact = OFFICIAL_LESSON_CONTRASTIVE[key];
  if (exact) return exact;

  const profile = LANG_CONTRAST_PROFILES[lang] ?? LANG_CONTRAST_PROFILES.fr;
  // Mapeia as 15 ilhas ciclicamente nos 3 blocos temáticos aprofundados por idioma
  const bucket = ((island - 1) % 3) + 1;
  const themedRule = profile.islandThemes[bucket] ?? profile.islandThemes[1];

  return {
    rows: profile.baseRows,
    extraRules: themedRule ? [themedRule] : [],
    interferenceTip: profile.interferenceTip,
  };
}

export function getLangContrastLabel(lang: LangCode): string {
  return LANG_CONTRAST_PROFILES[lang]?.label ?? lang.toUpperCase();
}
