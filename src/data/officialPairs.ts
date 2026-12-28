import type { LangCode } from "./curriculum";

/**
 * Pares bilíngues oficiais publicados nas pastas do projeto
 * "Idiomas - Ilhas de conteúdo" (Google Drive).
 *
 * Regra de integridade: preserva os IDs globais contínuos (001–600) e o conteúdo
 * pedagógico oficial. O nome próprio do cartão 003 utiliza nome neutro ("Lucas")
 * por ser um repositório público, mantendo idêntica a estrutura sintática.
 */
export interface OfficialPair {
  idNum: number; // 1..600
  island: number; // 1..15
  day: number; // 1..90
  target: string;
  pt: string;
  reading?: string; // Pinyin / transliteração / IPA
  cefr: "A1" | "A2" | "B1" | "B2";
  note?: string;
}

export const OFFICIAL_PAIRS: Partial<Record<LangCode, OfficialPair[]>> = {
  fr: [
    // Jour 001 (FR-001..FR-008)
    { idNum: 1, island: 1, day: 1, target: "Bonjour, comment allez-vous ?", pt: "Olá, como vai?", reading: "/bɔ̃.ʒuʁ kɔ.mɑ̃.t‿a.le vu/", cefr: "A1", note: "Registro formal (vous) com liaison em comment‿allez." },
    { idNum: 2, island: 1, day: 1, target: "Je vais bien, merci.", pt: "Estou bem, obrigado.", reading: "/ʒə vɛ bjɛ̃ mɛʁ.si/", cefr: "A1", note: "Em francês usa-se aller bien (nunca je suis bien)." },
    { idNum: 3, island: 1, day: 1, target: "Je m'appelle Lucas.", pt: "Meu nome é Lucas.", reading: "/ʒə ma.pɛl ly.ka/", cefr: "A1", note: "Verbo pronominal s'appeler com elisão m'." },
    { idNum: 4, island: 1, day: 1, target: "Je suis brésilien.", pt: "Sou brasileiro.", reading: "/ʒə sɥi bʁe.zi.ljɛ̃/", cefr: "A1", note: "Adjetivos de nacionalidade em francês vão em minúscula." },
    { idNum: 5, island: 1, day: 1, target: "J'habite au Brésil.", pt: "Moro no Brasil.", reading: "/ʒa.bit o bʁe.zil/", cefr: "A1", note: "País masculino singular exige au (à + le)." },
    { idNum: 6, island: 1, day: 1, target: "Je parle portugais.", pt: "Falo português.", reading: "/ʒə paʁl pɔʁ.ty.ɡɛ/", cefr: "A1", note: "Após parler, o artigo diante do idioma é normalmente omitido." },
    { idNum: 7, island: 1, day: 1, target: "J'apprends le français.", pt: "Estou aprendendo francês.", reading: "/ʒa.pʁɑ̃ lə fʁɑ̃.sɛ/", cefr: "A1", note: "O presente simples em francês traduz tanto 'aprendo' quanto 'estou aprendendo'." },
    { idNum: 8, island: 1, day: 1, target: "Je suis débutant en français.", pt: "Sou iniciante em francês.", reading: "/ʒə sɥi de.by.tɑ̃ ɑ̃ fʁɑ̃.sɛ/", cefr: "A1", note: "Sem artigo indefinido antes de profissão/condição com être." },
    // Jour 002 (FR-009..FR-016)
    { idNum: 9, island: 1, day: 2, target: "D'où venez-vous ?", pt: "De onde você vem?", reading: "/du və.ne vu/", cefr: "A1", note: "Inversão formal com acento grave em où." },
    { idNum: 10, island: 1, day: 2, target: "Je viens du Brésil.", pt: "Venho do Brasil.", reading: "/ʒə vjɛ̃ dy bʁe.zil/", cefr: "A1", note: "Contração obrigatória de + le = du." },
    { idNum: 11, island: 1, day: 2, target: "Tu viens de quelle ville ?", pt: "De qual cidade você vem?", reading: "/ty vjɛ̃ də kɛl vil/", cefr: "A1", note: "Registro informal (tu); ville é feminino (quelle)." },
    { idNum: 12, island: 1, day: 2, target: "Je viens d'une petite ville.", pt: "Venho de uma cidade pequena.", reading: "/ʒə vjɛ̃ dyn pə.tit vil/", cefr: "A1", note: "Elisão obrigatória de + une = d'une." },
    { idNum: 13, island: 1, day: 2, target: "Où êtes-vous né ?", pt: "Onde você nasceu?", reading: "/u ɛt vu ne/", cefr: "A1", note: "Passé composé com auxiliar être (né / née)." },
    { idNum: 14, island: 1, day: 2, target: "Je suis né au Brésil.", pt: "Nasci no Brasil.", reading: "/ʒə sɥi ne o bʁe.zil/", cefr: "A1", note: "Naître conjuga-se com être (nunca j'ai né)." },
    { idNum: 15, island: 1, day: 2, target: "C'est ma première visite en France.", pt: "É minha primeira visita à França.", reading: "/sɛ ma pʁə.mjɛʁ vi.zit ɑ̃ fʁɑ̃s/", cefr: "A1", note: "Países femininos usam preposição en." },
    { idNum: 16, island: 1, day: 2, target: "Je suis ici pour apprendre le français.", pt: "Estou aqui para aprender francês.", reading: "/ʒə sɥi i.si puʁ a.pʁɑ̃dʁ lə fʁɑ̃.sɛ/", cefr: "A1", note: "Finalidade expressa por pour + infinitivo." },
    // Jour 003 (FR-017..FR-024)
    { idNum: 17, island: 1, day: 3, target: "Tu parles quelles langues ?", pt: "Quais idiomas você fala?", reading: "/ty paʁl kɛl lɑ̃ɡ/", cefr: "A1", note: "Langue é feminino plural → quelles langues." },
    { idNum: 18, island: 1, day: 3, target: "Je parle un peu français.", pt: "Falo um pouco de francês.", reading: "/ʒə paʁl œ̃ pø fʁɑ̃.sɛ/", cefr: "A1" },
    { idNum: 19, island: 1, day: 3, target: "Parlez-vous anglais ?", pt: "Você fala inglês?", reading: "/paʁ.le vu ɑ̃.ɡlɛ/", cefr: "A1" },
    { idNum: 20, island: 1, day: 3, target: "Je comprends bien l'anglais.", pt: "Entendo bem o inglês.", reading: "/ʒə kɔ̃.pʁɑ̃ bjɛ̃ lɑ̃.ɡlɛ/", cefr: "A1", note: "Comprendre exige o artigo definido (l'anglais)." },
    { idNum: 21, island: 1, day: 3, target: "Je ne parle pas espagnol.", pt: "Não falo espanhol.", reading: "/ʒə nə paʁl pa ɛs.pa.ɲɔl/", cefr: "A1", note: "Negação bipartida ne ... pas envolvendo o verbo." },
    { idNum: 22, island: 1, day: 3, target: "Je ne comprends pas tout.", pt: "Não entendo tudo.", reading: "/ʒə nə kɔ̃.pʁɑ̃ pa tu/", cefr: "A1" },
    { idNum: 23, island: 1, day: 3, target: "Je sais lire en français.", pt: "Sei ler em francês.", reading: "/ʒə sɛ liʁ ɑ̃ fʁɑ̃.sɛ/", cefr: "A1", note: "Savoir + infinitivo expressa habilidade adquirida." },
    { idNum: 24, island: 1, day: 3, target: "Pouvez-vous parler plus lentement ?", pt: "Você pode falar mais devagar?", reading: "/pu.ve vu paʁ.le ply lɑ̃t.mɑ̃/", cefr: "A1" },
    // Jour 004 (FR-025..FR-032)
    { idNum: 25, island: 1, day: 4, target: "Qu'est-ce que tu aimes faire ?", pt: "O que você gosta de fazer?", reading: "/kɛs kə ty ɛm fɛʁ/", cefr: "A1", note: "Aimer + infinitivo direto (nunca aimer de faire)." },
    { idNum: 26, island: 1, day: 4, target: "J'aime beaucoup la science et l'astronomie.", pt: "Gosto muito de ciência e astronomia.", reading: "/ʒɛm bo.ku la sjɑ̃s e las.tʁɔ.nɔ.mi/", cefr: "A1", note: "Verbos de gosto exigem artigo definido (la, l')." },
    { idNum: 27, island: 1, day: 4, target: "J'aime lire des livres d'histoire.", pt: "Gosto de ler livros de história.", reading: "/ʒɛm liʁ de livʁ dis.twaʁ/", cefr: "A1" },
    { idNum: 28, island: 1, day: 4, target: "Je m'intéresse à l'informatique.", pt: "Eu me interesso por informática.", reading: "/ʒə mɛ̃.te.ʁɛs a lɛ̃.fɔʁ.ma.tik/", cefr: "A1", note: "Regência obrigatória: s'intéresser à (nunca par/pour)." },
    { idNum: 29, island: 1, day: 4, target: "Est-ce que vous aimez le football ?", pt: "Você gosta de futebol?", reading: "/ɛs kə vu zɛ.me lə fut.bɔl/", cefr: "A1" },
    { idNum: 30, island: 1, day: 4, target: "Oui, j'adore le sport et la musique.", pt: "Sim, eu adoro esporte e música.", reading: "/wi ʒa.dɔʁ lə spɔʁ e la my.zik/", cefr: "A1" },
    { idNum: 31, island: 1, day: 4, target: "Je n'aime pas beaucoup la télévision.", pt: "Não gosto muito de televisão.", reading: "/ʒə nɛm pa bo.ku la te.le.vi.zjɔ̃/", cefr: "A1", note: "Elisão em n'aime (nunca j'n'aime)." },
    { idNum: 32, island: 1, day: 4, target: "Nous aimons voyager pour découvrir le monde.", pt: "Nós gostamos de viajar para descobrir o mundo.", reading: "/nu zɛ.mɔ̃ vwa.ja.ʒe puʁ de.ku.vʁiʁ lə mɔ̃d/", cefr: "A1" },
    // Jour 005 (FR-033..FR-040)
    { idNum: 33, island: 1, day: 5, target: "Pourquoi est-ce que tu apprends le français ?", pt: "Por que você está aprendendo francês?", reading: "/puʁ.kwa ɛs kə ty a.pʁɑ̃ lə fʁɑ̃.sɛ/", cefr: "A1" },
    { idNum: 34, island: 1, day: 5, target: "Je veux parler français avec confiance.", pt: "Quero falar francês com confiança.", reading: "/ʒə vø paʁ.le fʁɑ̃.sɛ a.vɛk kɔ̃.fjɑ̃s/", cefr: "A1" },
    { idNum: 35, island: 1, day: 5, target: "Je voudrais voyager dans des pays francophones.", pt: "Eu gostaria de viajar para países francófonos.", reading: "/ʒə vu.dʁɛ vwa.ja.ʒe dɑ̃ de pe.i fʁɑ̃.kɔ.fɔn/", cefr: "A1" },
    { idNum: 36, island: 1, day: 5, target: "J'ai envie de découvrir la culture française.", pt: "Tenho vontade de descobrir a cultura francesa.", reading: "/ʒe ɑ̃.vi də de.ku.vʁiʁ la kyl.tyʁ fʁɑ̃.sɛz/", cefr: "A1" },
    { idNum: 37, island: 1, day: 5, target: "Je dois pratiquer un peu chaque jour.", pt: "Eu preciso praticar um pouco todos os dias.", reading: "/ʒə dwa pʁa.ti.ke œ̃ pø ʃak ʒuʁ/", cefr: "A1" },
    { idNum: 38, island: 1, day: 5, target: "Qu'est-ce que vous voulez faire à Paris ?", pt: "O que você quer fazer em Paris?", reading: "/kɛs kə vu vu.le fɛʁ a pa.ʁi/", cefr: "A1" },
    { idNum: 39, island: 1, day: 5, target: "Nous voulons lire des livres et comprendre des films.", pt: "Nós queremos ler livros e entender filmes.", reading: "/nu vu.lɔ̃ liʁ de livʁ e kɔ̃.pʁɑ̃dʁ de film/", cefr: "A1" },
    { idNum: 40, island: 1, day: 5, target: "Je n'ai pas peur de faire des erreurs.", pt: "Não tenho medo de cometer erros.", reading: "/ʒə ne pa pœʁ də fɛʁ de zɛ.ʁœʁ/", cefr: "A1" },
  ],
  de: [
    // Tag 001 (DE-001..DE-008)
    { idNum: 1, island: 1, day: 1, target: "Guten Tag, wie geht es Ihnen?", pt: "Olá, como vai?", reading: "/ˈɡuːtn̩ taːk viː ɡeːt ɛs ˈiːnən/", cefr: "A1", note: "Formal Sie sempre em maiúscula; dativo Ihnen." },
    { idNum: 2, island: 1, day: 1, target: "Mir geht es gut, danke.", pt: "Estou bem, obrigado.", reading: "/miːɐ̯ ɡeːt ɛs ɡuːt ˈdaŋkə/", cefr: "A1", note: "Construção idiomática com dativo (nunca Ich bin gut)." },
    { idNum: 3, island: 1, day: 1, target: "Ich heiße Lucas.", pt: "Meu nome é Lucas.", reading: "/ɪç ˈhaɪ̯sə ˈluːkas/", cefr: "A1", note: "ß após ditongo ei (padrão suíço aceita heisse)." },
    { idNum: 4, island: 1, day: 1, target: "Ich bin Brasilianer.", pt: "Sou brasileiro.", reading: "/ɪç bɪn bʁaziˈli̯aːnɐ/", cefr: "A1", note: "Sem artigo ein antes de nacionalidade/profissão." },
    { idNum: 5, island: 1, day: 1, target: "Ich wohne in Brasilien.", pt: "Moro no Brasil.", reading: "/ɪç ˈvoːnə ɪn bʁaˈziːli̯ən/", cefr: "A1" },
    { idNum: 6, island: 1, day: 1, target: "Ich spreche Portugiesisch.", pt: "Falo português.", reading: "/ɪç ˈʃpʁɛçə pɔʁtuˈɡiːzɪʃ/", cefr: "A1", note: "Nomes de idiomas vão com inicial maiúscula em alemão." },
    { idNum: 7, island: 1, day: 1, target: "Ich lerne Deutsch.", pt: "Estou aprendendo alemão.", reading: "/ɪç ˈlɛʁnə dɔɪ̯tʃ/", cefr: "A1" },
    { idNum: 8, island: 1, day: 1, target: "Ich bin Anfänger in Deutsch.", pt: "Sou iniciante em alemão.", reading: "/ɪç bɪn ˈanfɛŋɐ ɪn dɔɪ̯tʃ/", cefr: "A1" },
    // Tag 002 (DE-009..DE-016)
    { idNum: 9, island: 1, day: 2, target: "Woher kommen Sie?", pt: "De onde você é? (formal)", reading: "/voˈheːɐ̯ ˈkɔmən ziː/", cefr: "A1", note: "Origem usa woher + kommen + aus (nunca von)." },
    { idNum: 10, island: 1, day: 2, target: "Ich komme aus Brasilien.", pt: "Sou do Brasil.", reading: "/ɪç ˈkɔmə aʊ̯s bʁaˈziːli̯ən/", cefr: "A1" },
    { idNum: 11, island: 1, day: 2, target: "Und woher kommst du?", pt: "E de onde você é? (informal)", reading: "/ʊnt voˈheːɐ̯ kɔmst duː/", cefr: "A1" },
    { idNum: 12, island: 1, day: 2, target: "Wo leben Sie jetzt?", pt: "Onde você vive agora? (formal)", reading: "/voː ˈleːbn̩ ziː jɛtst/", cefr: "A1" },
    { idNum: 13, island: 1, day: 2, target: "Ich komme aus Deutschland, aber ich lebe jetzt in Brasilien.", pt: "Sou da Alemanha, mas vivo agora no Brasil.", reading: "/ɪç ˈkɔmə aʊ̯s ˈdɔɪ̯tʃlant ˈaːbɐ ɪç ˈleːbə jɛtst ɪn bʁaˈziːli̯ən/", cefr: "A1", note: "Posição V2 obrigatória: se começar com Jetzt, vira Jetzt lebe ich..." },
    { idNum: 14, island: 1, day: 2, target: "Sie ist Deutsche und wohnt in Berlin.", pt: "Ela é alemã e mora em Berlim.", reading: "/ziː ɪst ˈdɔɪ̯tʃə ʊnt voːnt ɪn bɛʁˈliːn/", cefr: "A1" },
    { idNum: 15, island: 1, day: 2, target: "Er kommt aus Österreich und lebt in Wien.", pt: "Ele é da Áustria e vive em Viena.", reading: "/eːɐ̯ kɔmt aʊ̯s ˈøːstəʁaɪ̯ç ʊnt leːpt ɪn viːn/", cefr: "A1", note: "Österreich não leva artigo (nunca in der Österreich)." },
    { idNum: 16, island: 1, day: 2, target: "Sie kommt aus der Schweiz und spricht Deutsch.", pt: "Ela é da Suíça e fala alemão.", reading: "/ziː kɔmt aʊ̯s deːɐ̯ ʃvaɪ̯ts ʊnt ʃpʁɪçt dɔɪ̯tʃ/", cefr: "A1", note: "die Schweiz exige artigo no dativo: aus der Schweiz; sprechen → spricht." },
    // Tag 003 (DE-017..DE-024)
    { idNum: 17, island: 1, day: 3, target: "Welche Sprachen sprechen Sie?", pt: "Quais idiomas você fala? (formal)", reading: "/ˈvɛlçə ˈʃpʁaːxn̩ ˈʃpʁɛçn̩ ziː/", cefr: "A1", note: "W-Frage V2: bloco interrogativo Welche Sprachen (1) + sprechen (2)." },
    { idNum: 18, island: 1, day: 3, target: "Ich spreche Portugiesisch und ein bisschen Deutsch.", pt: "Falo português e um pouco de alemão.", reading: "/ɪç ˈʃpʁɛçə pɔʁtuˈɡiːzɪʃ ʊnt aɪ̯n ˈbɪsçən dɔɪ̯tʃ/", cefr: "A1", note: "Nomes de idiomas sempre com inicial maiúscula; ch em bisschen = ich-Laut [ç]." },
    { idNum: 19, island: 1, day: 3, target: "Sprichst du auch Englisch?", pt: "Você também fala inglês? (informal)", reading: "/ʃpʁɪçst duː aʊ̯x ˈɛŋlɪʃ/", cefr: "A1", note: "Pergunta Sim/Não (V1) + verbo forte sprechen (e→i em du/er)." },
    { idNum: 20, island: 1, day: 3, target: "Ja, ich spreche Englisch gut, aber Französisch nur ein bisschen.", pt: "Sim, falo inglês bem, mas francês só um pouco.", reading: "/jaː ɪç ˈʃpʁɛçə ˈɛŋlɪʃ ɡuːt ˈaːbɐ fʁanˈtsøːzɪʃ nuːɐ̯ aɪ̯n ˈbɪsçən/", cefr: "A1", note: "Vírgula obrigatória antes de aber (posição 0)." },
    { idNum: 21, island: 1, day: 3, target: "Verstehen Sie Deutsch?", pt: "Você entende alemão? (formal)", reading: "/fɛɐ̯ˈʃteːən ziː dɔɪ̯tʃ/", cefr: "A1", note: "ver- soa [fɛɐ̯] e st- na raiz soa [ʃt]; pergunta V1." },
    { idNum: 22, island: 1, day: 3, target: "Ich verstehe viel, aber ich spreche noch nicht so gut.", pt: "Eu entendo muito, mas ainda não falo tão bem.", reading: "/ɪç fɛɐ̯ˈʃteːə fiːl ˈaːbɐ ɪç ˈʃpʁɛçə nɔx nɪçt zoː ɡuːt/", cefr: "A1", note: "noch nicht = ainda não (posição de nicht antes de advérbio)." },
    { idNum: 23, island: 1, day: 3, target: "Bitte sprechen Sie langsam.", pt: "Por favor, fale devagar. (formal)", reading: "/ˈbɪtə ˈʃpʁɛçn̩ ziː ˈlaŋzaːm/", cefr: "A1", note: "Imperativo formal com Sie: verbo na 1ª posição + Sie." },
    { idNum: 24, island: 1, day: 3, target: "Ich verstehe das nicht. Was bedeutet das Wort?", pt: "Eu não entendo isso. O que significa essa palavra?", reading: "/ɪç fɛɐ̯ˈʃteːə das nɪçt vas bəˈdɔɪ̯tət das vɔʁt/", cefr: "A1", note: "nicht vai após o objeto definido das; bedeuten ganha -e- (bedeutet)." },
  ],
  en: [
    // Day 001 (EN-001..EN-008)
    { idNum: 1, island: 1, day: 1, target: "I'm from Brazil, and Portuguese is my first language.", pt: "Sou do Brasil e português é minha língua materna.", cefr: "A1" },
    { idNum: 2, island: 1, day: 1, target: "I'm particularly interested in science and technology.", pt: "Tenho interesse especial por ciência e tecnologia.", cefr: "A2" },
    { idNum: 3, island: 1, day: 1, target: "I spend some of my free time learning foreign languages.", pt: "Dedico parte do meu tempo livre ao aprendizado de idiomas estrangeiros.", cefr: "A2" },
    { idNum: 4, island: 1, day: 1, target: "I've been studying English for quite some time.", pt: "Estudo inglês há bastante tempo.", cefr: "B1", note: "Present Perfect Continuous para ação iniciada no passado que continua no presente." },
    { idNum: 5, island: 1, day: 1, target: "I'd like to improve my ability to express myself clearly.", pt: "Gostaria de melhorar minha capacidade de me expressar com clareza.", cefr: "B1" },
    { idNum: 6, island: 1, day: 1, target: "I'm keen to learn more about British history and culture.", pt: "Tenho muita vontade de aprender mais sobre a história e a cultura britânicas.", cefr: "B1" },
    { idNum: 7, island: 1, day: 1, target: "Although I can understand English, I still need to practise speaking.", pt: "Embora eu consiga entender inglês, ainda preciso praticar a conversação.", cefr: "B1", note: "Nunca usar 'but' após 'Although'; grafia britânica 'practise' (verbo)." },
    { idNum: 8, island: 1, day: 1, target: "My main goal is to become more confident when speaking English.", pt: "Meu principal objetivo é ganhar mais confiança ao falar inglês.", cefr: "B1" },
    // Day 002 (EN-009..EN-016)
    { idNum: 9, island: 1, day: 2, target: "I was born in Brazil, and I grew up in a medium-sized city.", pt: "Nasci no Brasil e cresci em uma cidade de porte médio.", cefr: "A1", note: "Usa-se sempre 'was born' (nunca 'I borned')." },
    { idNum: 10, island: 1, day: 2, target: "Although I live in Brazil, I enjoy learning about different cultures.", pt: "Embora eu more no Brasil, gosto de aprender sobre diferentes culturas.", cefr: "A2" },
    { idNum: 11, island: 1, day: 2, target: "Many people confuse England with the whole of the United Kingdom.", pt: "Muitas pessoas confundem a Inglaterra com todo o Reino Unido.", cefr: "A2" },
    { idNum: 12, island: 1, day: 2, target: "My family has roots in different regions of the country.", pt: "Minha família tem raízes em diferentes regiões do país.", cefr: "B1" },
    { idNum: 13, island: 1, day: 2, target: "Living abroad can change the way you look at your own culture.", pt: "Morar no exterior pode mudar a forma como você enxerga a sua própria cultura.", cefr: "B1", note: "'abroad' não usa preposição 'in' (nunca 'in abroad')." },
    { idNum: 14, island: 1, day: 2, target: "In the United Kingdom, Scottish, Welsh, English and Northern Irish identities are all distinct.", pt: "No Reino Unido, as identidades escocesa, galesa, inglesa e norte-irlandesa são todas distintas.", cefr: "B1" },
    { idNum: 15, island: 1, day: 2, target: "I've always been curious about how history shapes national identity.", pt: "Sempre tive curiosidade sobre como a história molda a identidade nacional.", cefr: "B1" },
    { idNum: 16, island: 1, day: 2, target: "Even when people share a language, their cultural backgrounds and traditions can vary considerably.", pt: "Mesmo quando as pessoas compartilham um idioma, suas origens culturais e tradições podem variar consideravelmente.", cefr: "B2" },
    // Day 003 (EN-017..EN-024)
    { idNum: 17, island: 1, day: 3, target: "What do you do for a living, and where do you work?", pt: "O que você faz da vida e onde você trabalha?", cefr: "A1" },
    { idNum: 18, island: 1, day: 3, target: "I work as a software engineer, and I enjoy solving practical problems.", pt: "Eu trabalho como engenheiro de software e gosto de resolver problemas práticos.", cefr: "A2" },
    { idNum: 19, island: 1, day: 3, target: "What made you decide to study history at university?", pt: "O que fez você decidir estudar história na universidade?", cefr: "A2" },
    { idNum: 20, island: 1, day: 3, target: "How long have you been working in your current field?", pt: "Há quanto tempo você trabalha na sua área atual?", cefr: "B1" },
    { idNum: 21, island: 1, day: 3, target: "I'm currently focusing on backend systems, though I also enjoy web development.", pt: "Atualmente estou me concentrando em sistemas backend, embora eu também goste de desenvolvimento web.", cefr: "B1" },
    { idNum: 22, island: 1, day: 3, target: "Could you tell me what sparked your interest in astronomy?", pt: "Você poderia me dizer o que despertou seu interesse por astronomia?", cefr: "B1", note: "Pergunta indireta não inverte sujeito e verbo." },
    { idNum: 23, island: 1, day: 3, target: "In my spare time, I like keeping up with science, history and new technologies.", pt: "No meu tempo livre, gosto de me manter atualizado sobre ciência, história e novas tecnologias.", cefr: "B1" },
    { idNum: 24, island: 1, day: 3, target: "What I find most rewarding about my job is turning complex ideas into reliable solutions.", pt: "O que acho mais gratificante no meu trabalho é transformar ideias complexas em soluções confiáveis.", cefr: "B2" },
    // Day 004 (EN-025..EN-032)
    { idNum: 25, island: 1, day: 4, target: "I don't always have much free time, so I plan my week carefully.", pt: "Nem sempre tenho muito tempo livre, então planejo minha semana com cuidado.", cefr: "A1" },
    { idNum: 26, island: 1, day: 4, target: "I'm going to set aside thirty minutes every day to practise English.", pt: "Vou reservar trinta minutos todos os dias para praticar inglês.", cefr: "A2" },
    { idNum: 27, island: 1, day: 4, target: "What is the biggest challenge you face when learning a new skill?", pt: "Qual é o maior desafio que você enfrenta ao aprender uma nova habilidade?", cefr: "A2" },
    { idNum: 28, island: 1, day: 4, target: "I'm not aiming for perfection — I just want to communicate naturally.", pt: "Não estou buscando a perfeição — só quero me comunicar naturalmente.", cefr: "B1" },
    { idNum: 29, island: 1, day: 4, target: "It isn't easy to stick to a study routine during busy weeks.", pt: "Não é fácil manter uma rotina de estudos durante semanas corridas.", cefr: "B1" },
    { idNum: 30, island: 1, day: 4, target: "Over the next few months, I hope to become more fluent and independent.", pt: "Nos próximos meses, espero me tornar mais fluente e independente.", cefr: "B1" },
    { idNum: 31, island: 1, day: 4, target: "Despite the occasional setback, consistent practice always pays off in the long run.", pt: "Apesar de um ou outro contratempo, a prática constante sempre compensa no longo prazo.", cefr: "B1" },
    { idNum: 32, island: 1, day: 4, target: "Rather than waiting until I feel completely ready, I'd rather take small steps every day.", pt: "Em vez de esperar até me sentir completamente pronto, prefiro dar pequenos passos todos os dias.", cefr: "B2" },
  ],
  es: [
    // Día 001 (ES-001..ES-008)
    { idNum: 1, island: 1, day: 1, target: "Hola, ¿cómo está usted?", pt: "Olá, como vai?", cefr: "A1", note: "Pontuação de abertura ¿ obrigatória em espanhol." },
    { idNum: 2, island: 1, day: 1, target: "Estoy bien, gracias.", pt: "Estou bem, obrigado.", cefr: "A1" },
    { idNum: 3, island: 1, day: 1, target: "Me llamo Lucas.", pt: "Meu nome é Lucas.", cefr: "A1" },
    { idNum: 4, island: 1, day: 1, target: "Soy brasileño.", pt: "Sou brasileiro.", cefr: "A1", note: "Atenção à grafia: brasileño (com ñ, não brasileiro)." },
    { idNum: 5, island: 1, day: 1, target: "Vivo en Brasil.", pt: "Moro no Brasil.", cefr: "A1", note: "Em espanhol, Brasil dispensa artigo: en Brasil (nunca en el Brasil)." },
    { idNum: 6, island: 1, day: 1, target: "Hablo portugués.", pt: "Falo português.", cefr: "A1", note: "Acento agudo em portugués (não circunflexo)." },
    { idNum: 7, island: 1, day: 1, target: "Estoy aprendiendo español.", pt: "Estou aprendendo espanhol.", cefr: "A1", note: "Gerúndio -iendo em verbos de 2ª conjugação (aprendiendo)." },
    { idNum: 8, island: 1, day: 1, target: "Soy principiante en español.", pt: "Sou iniciante em espanhol.", cefr: "A1" },
    // Día 002 (ES-009..ES-016)
    { idNum: 9, island: 1, day: 2, target: "¿De dónde es usted?", pt: "De onde você é? (formal)", cefr: "A1", note: "Interrogativo dónde sempre leva tilde." },
    { idNum: 10, island: 1, day: 2, target: "Soy de Brasil.", pt: "Sou do Brasil.", cefr: "A1", note: "Sem contração del antes de Brasil." },
    { idNum: 11, island: 1, day: 2, target: "¿Y tú, de dónde eres?", pt: "E você, de onde é? (informal)", cefr: "A1", note: "No voseo rio-platense: ¿Y vos, de dónde sos?" },
    { idNum: 12, island: 1, day: 2, target: "Vengo de Buenos Aires.", pt: "Venho de Buenos Aires.", cefr: "A1", note: "Verbo venir irregular na 1ª pessoa: vengo (não venho)." },
    { idNum: 13, island: 1, day: 2, target: "¿Dónde vives ahora?", pt: "Onde você mora agora? (informal)", cefr: "A1", note: "No voseo rio-platense: ¿Dónde vivís ahora?" },
    { idNum: 14, island: 1, day: 2, target: "Ella es española y vive en Madrid.", pt: "Ela é espanhola e mora em Madrid.", cefr: "A1" },
    { idNum: 15, island: 1, day: 2, target: "Él viene de Argentina, pero vive en España.", pt: "Ele vem da Argentina, mas mora na Espanha.", cefr: "A1", note: "Conjunção adversativa pero (nunca mas); en España sem artigo." },
    { idNum: 16, island: 1, day: 2, target: "Nosotros somos brasileños y vivimos aquí.", pt: "Nós somos brasileiros e moramos aqui.", cefr: "A1" },
  ],
  it: [
    // Giorno 001 (IT-001..IT-008)
    { idNum: 1, island: 1, day: 1, target: "Buongiorno, come sta?", pt: "Olá, como vai?", reading: "/bwɔnˈdʒorno ˈkome sta/", cefr: "A1", note: "Registro formal com Lei (3ª pessoa singular)." },
    { idNum: 2, island: 1, day: 1, target: "Sto bene, grazie.", pt: "Estou bem, obrigado.", reading: "/stɔ ˈbɛne ˈɡrattsje/", cefr: "A1", note: "Stare bene (nunca sono bene)." },
    { idNum: 3, island: 1, day: 1, target: "Mi chiamo Lucas.", pt: "Meu nome é Lucas.", reading: "/mi ˈkjamo ˈlukas/", cefr: "A1", note: "ch antes de i/e tem som de /k/." },
    { idNum: 4, island: 1, day: 1, target: "Sono brasiliano.", pt: "Sou brasileiro.", reading: "/ˈsono braziliˈano/", cefr: "A1" },
    { idNum: 5, island: 1, day: 1, target: "Abito in Brasile.", pt: "Moro no Brasil.", reading: "/ˈabito in braˈzile/", cefr: "A1", note: "Países no singular pedem preposição simples in (in Brasile)." },
    { idNum: 6, island: 1, day: 1, target: "Parlo portoghese.", pt: "Falo português.", reading: "/ˈparlo portoˈɡeze/", cefr: "A1" },
    { idNum: 7, island: 1, day: 1, target: "Sto imparando l'italiano.", pt: "Estou aprendendo italiano.", reading: "/stɔ impaˈrando litaliˈano/", cefr: "A1", note: "Forma progressiva usa stare + gerúndio (nunca sono imparando)." },
    { idNum: 8, island: 1, day: 1, target: "Sono un principiante in italiano.", pt: "Sou iniciante em italiano.", reading: "/ˈsono um printʃiˈpjante in italiˈano/", cefr: "A1" },
    // Giorno 002 (IT-009..IT-016)
    { idNum: 9, island: 1, day: 2, target: "Di dov'è Lei?", pt: "De onde você é? (formal)", reading: "/di doˈvɛ lɛi/", cefr: "A1", note: "Acento grave obrigatório em è (verbo essere) para diferenciar de e (conjunção)." },
    { idNum: 10, island: 1, day: 2, target: "Vengo dal Brasile.", pt: "Venho do Brasil.", reading: "/ˈveŋɡo dal braˈzile/", cefr: "A1", note: "Origem com venire usa preposição articulada dal (da + il)." },
    { idNum: 11, island: 1, day: 2, target: "Sono nato in Brasile.", pt: "Nasci no Brasil.", reading: "/ˈsono ˈnato in braˈzile/", cefr: "A1" },
    { idNum: 12, island: 1, day: 2, target: "Dove abita adesso?", pt: "Onde você mora agora? (formal)", reading: "/ˈdove ˈabita aˈdɛsso/", cefr: "A1" },
    { idNum: 13, island: 1, day: 2, target: "Abito a Roma, nel Lazio.", pt: "Moro em Roma, no Lácio.", reading: "/ˈabito a ˈroma nel ˈlattsjo/", cefr: "A1", note: "Cidades usam a (a Roma); regiões masculinas usam nel." },
    { idNum: 14, island: 1, day: 2, target: "La mia famiglia ha origini italiane.", pt: "Minha família tem origens italianas.", reading: "/la ˈmia faˈmiʎʎa a oˈridʒini italiˈane/", cefr: "A1" },
    { idNum: 15, island: 1, day: 2, target: "Sono in Italia per studiare la lingua.", pt: "Estou na Itália para estudar o idioma.", reading: "/ˈsono in iˈtalja per studiˈare la ˈliŋɡwa/", cefr: "A1" },
    { idNum: 16, island: 1, day: 2, target: "Questa città è molto bella.", pt: "Esta cidade é muito bonita.", reading: "/ˈkwesta tʃitˈta ɛ ˈmolto ˈbɛlla/", cefr: "A1" },
    // Giorno 003 (IT-017..IT-024)
    { idNum: 17, island: 1, day: 3, target: "Quali lingue parla?", pt: "Quais idiomas você fala? (formal)", reading: "/ˈkwali ˈliŋɡwe ˈparla/", cefr: "A1", note: "qu = /kw/ (sempre pronunciando o u); trattamento formal Lei." },
    { idNum: 18, island: 1, day: 3, target: "Parlo portoghese e un po' di italiano.", pt: "Falo português e um pouco de italiano.", reading: "/ˈparlo portoˈɡeze e um pɔ di italiˈano/", cefr: "A1", note: "gh = /g/ duro antes de e/i; apóstrofo obrigatório em un po' (de poco)." },
    { idNum: 19, island: 1, day: 3, target: "Capisco l'italiano, ma parlo lentamente.", pt: "Entendo italiano, mas falo devagar.", reading: "/kaˈpisko litaliˈano ma ˈparlo lentaˈmente/", cefr: "A1", note: "Verbo capire (-isc-): sc+o = /sk/ (capisco), sc+i/e = /ʃ/ (capisci, capisce)." },
    { idNum: 20, island: 1, day: 3, target: "Può ripetere, per favore?", pt: "Pode repetir, por favor? (formal)", reading: "/pwɔ riˈpɛtere per faˈvore/", cefr: "A1", note: "Può (3ª p. formal Lei) + infinitivo; acento grave obrigatório." },
    { idNum: 21, island: 1, day: 3, target: "Può parlare più lentamente?", pt: "Pode falar mais devagar? (formal)", reading: "/pwɔ parˈlare pju lentaˈmente/", cefr: "A1" },
    { idNum: 22, island: 1, day: 3, target: "Come si dice questo in italiano?", pt: "Como se diz isto em italiano?", reading: "/ˈkome si ˈditʃe ˈkwesto in italiˈano/", cefr: "A1", note: "Estrutura impessoal para perguntar vocabulário novo em tempo real." },
    { idNum: 23, island: 1, day: 3, target: "Studio l'italiano ogni giorno.", pt: "Estudo italiano todos os dias.", reading: "/ˈstudjo litaliˈano ˈoɲɲi ˈdʒorno/", cefr: "A1", note: "ogni + singular sempre (ogni giorno = todos os dias); gn = /ɲɲ/." },
    { idNum: 24, island: 1, day: 3, target: "La lingua italiana è molto musicale.", pt: "A língua italiana é muito musical.", reading: "/la ˈliŋɡwa italiˈana ɛ ˈmolto muziˈkale/", cefr: "A1" },
  ],
  zh: [
    // Day 001 (ZH-001..ZH-008)
    { idNum: 1, island: 1, day: 1, target: "你好！你好吗？", pt: "Olá! Como vai?", reading: "Nǐ hǎo! Nǐ hǎo ma?", cefr: "A1", note: "Sandhi tonal: dois 3º tons (nǐ hǎo) pronunciam-se ní hǎo." },
    { idNum: 2, island: 1, day: 1, target: "我很好，谢谢。", pt: "Estou bem, obrigado.", reading: "Wǒ hěn hǎo, xièxie.", cefr: "A1", note: "Adjetivo predicativo usa 很 (hěn), nunca 是 (shì)." },
    { idNum: 3, island: 1, day: 1, target: "我叫卢卡斯。", pt: "Meu nome é Lucas.", reading: "Wǒ jiào Lúkǎsī.", cefr: "A1" },
    { idNum: 4, island: 1, day: 1, target: "我是巴西人。", pt: "Sou brasileiro.", reading: "Wǒ shì Bāxī rén.", cefr: "A1" },
    { idNum: 5, island: 1, day: 1, target: "我住在巴西。", pt: "Moro no Brasil.", reading: "Wǒ zhù zài Bāxī.", cefr: "A1" },
    { idNum: 6, island: 1, day: 1, target: "我会说葡萄牙语。", pt: "Falo português.", reading: "Wǒ huì shuō Pútáoyáyǔ.", cefr: "A1" },
    { idNum: 7, island: 1, day: 1, target: "我在学中文。", pt: "Estou aprendendo mandarim.", reading: "Wǒ zài xué Zhōngwén.", cefr: "A1" },
    { idNum: 8, island: 1, day: 1, target: "我刚开始学中文。", pt: "Estou apenas começando a aprender mandarim.", reading: "Wǒ gāng kāishǐ xué Zhōngwén.", cefr: "A1" },
    // Day 002 (ZH-009..ZH-016)
    { idNum: 9, island: 1, day: 2, target: "你是哪国人？", pt: "De que país você é?", reading: "Nǐ shì nǎ guó rén?", cefr: "A1", note: "Perguntas com pronome interrogativo (哪) NUNCA levam 吗." },
    { idNum: 10, island: 1, day: 2, target: "我是中国人，我是北京人。", pt: "Sou chinês, sou de Pequim.", reading: "Wǒ shì Zhōngguó rén, wǒ shì Běijīng rén.", cefr: "A1" },
    { idNum: 11, island: 1, day: 2, target: "你住在哪里？", pt: "Onde você mora?", reading: "Nǐ zhù zài nǎlǐ?", cefr: "A1", note: "Variante pequinesa natural aceita: 你住在哪儿？ (nǎr)." },
    { idNum: 12, island: 1, day: 2, target: "我现在住在北京。", pt: "Agora moro em Pequim.", reading: "Wǒ xiànzài zhù zài Běijīng.", cefr: "A1", note: "Advérbio de tempo (现在) vem antes do verbo, nunca no fim da frase." },
    { idNum: 13, island: 1, day: 2, target: "他不是北京人，他是上海人。", pt: "Ele não é de Pequim, ele é de Xangai.", reading: "Tā bù shì Běijīng rén, tā shì Shànghǎi rén.", cefr: "A1", note: "Sandhi de 不: antes do 4º tom (shì), pronuncia-se bú shì." },
    { idNum: 14, island: 1, day: 2, target: "她是新加坡人，会说中文。", pt: "Ela é de Singapura e fala mandarim.", reading: "Tā shì Xīnjiāpō rén, huì shuō Zhōngwén.", cefr: "A1" },
    { idNum: 15, island: 1, day: 2, target: "你们都是中国人吗？", pt: "Vocês são todos chineses?", reading: "Nǐmen dōu shì Zhōngguó rén ma?", cefr: "A1", note: "都 (dōu) sempre vem depois do sujeito (你们都...)." },
    { idNum: 16, island: 1, day: 2, target: "不，我不是中国人，我是巴西人。", pt: "Não, não sou chinês, sou brasileiro.", reading: "Bù, wǒ bù shì Zhōngguó rén, wǒ shì Bāxī rén.", cefr: "A1" },
  ],
  ru: [
    // День 001 (RU-001..RU-008)
    { idNum: 1, island: 1, day: 1, target: "Здравствуйте! Как дела?", pt: "Olá! Como vai?", reading: "Zdrávstvuyte! Kak delá?", cefr: "A1", note: "Registro formal/cortês entre adultos." },
    { idNum: 2, island: 1, day: 1, target: "Хорошо, спасибо.", pt: "Estou bem, obrigado.", reading: "Khoroshó, spasíbo.", cefr: "A1", note: "Sem verbo ser (есть) no presente em russo." },
    { idNum: 3, island: 1, day: 1, target: "Меня зовут Лукас.", pt: "Meu nome é Lucas.", reading: "Menyá zovút Lúkas.", cefr: "A1" },
    { idNum: 4, island: 1, day: 1, target: "Я бразилец.", pt: "Sou brasileiro.", reading: "Ya brazílets.", cefr: "A1", note: "Frase nominal sem verbo 'ser' no presente." },
    { idNum: 5, island: 1, day: 1, target: "Я живу в Бразилии.", pt: "Moro no Brasil.", reading: "Ya zhivú v Brazílii.", cefr: "A1", note: "Caso prepositivo: Бразилия → в Бразилии." },
    { idNum: 6, island: 1, day: 1, target: "Я говорю по-португальски.", pt: "Falo português.", reading: "Ya govoryú po-portugál’ski.", cefr: "A1" },
    { idNum: 7, island: 1, day: 1, target: "Я учу русский язык.", pt: "Estou aprendendo russo.", reading: "Ya uchú rússkiy yazýk.", cefr: "A1", note: "Com учить usa-se acusativo (русский язык), não по-русски." },
    { idNum: 8, island: 1, day: 1, target: "Я только начинаю учить русский язык.", pt: "Estou apenas começando a aprender russo.", reading: "Ya tól’ko nachináyu uchít’ rússkiy yazýk.", cefr: "A1" },
    // День 002 (RU-009..RU-016)
    { idNum: 9, island: 1, day: 2, target: "Откуда вы?", pt: "De onde você é?", reading: "Otkúda vy?", cefr: "A1" },
    { idNum: 10, island: 1, day: 2, target: "Я из Бразилии.", pt: "Eu sou do Brasil.", reading: "Ya iz Brazílii.", cefr: "A1", note: "из + caso genitivo." },
    { idNum: 11, island: 1, day: 2, target: "Я из России, из Москвы.", pt: "Eu sou da Rússia, de Moscou.", reading: "Ya iz Rossíi, iz Moskvý.", cefr: "A1" },
    { idNum: 12, island: 1, day: 2, target: "Где вы живёте?", pt: "Onde você mora?", reading: "Gde vy zhivyóte?", cefr: "A1" },
    { idNum: 13, island: 1, day: 2, target: "Я живу в Москве.", pt: "Eu moro em Moscou.", reading: "Ya zhivú v Moskvé.", cefr: "A1", note: "в + caso prepositivo (Москва → в Москве)." },
    { idNum: 14, island: 1, day: 2, target: "Она из Санкт-Петербурга.", pt: "Ela é de Санкт-Петербург (São Petersburgo).", reading: "Oná iz Sankt-Peterbúrga.", cefr: "A1" },
    { idNum: 15, island: 1, day: 2, target: "Он белорус, а она русская.", pt: "Ele é bielorrusso, e ela é russa.", reading: "On belorús, a oná rússkaya.", cefr: "A1", note: "Conjunção contrastiva 'а' (em vez de 'и')." },
    { idNum: 16, island: 1, day: 2, target: "Нет, я не из Москвы.", pt: "Não, eu não sou de Moscou.", reading: "Net, ya ne iz Moskvý.", cefr: "A1" },
  ],
};
