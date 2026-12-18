export interface Character {
  id: string;
  name: string;
  age: number; // Obrigatoriamente >= 31 (> 30 anos)
  profFr: string;
  profPt: string;
  city: string;
  lat: number;
  lon: number;
  traits: { fr: string; pt: string }[];
  interests: { fr: string; pt: string }[];
  complices: string[];
  weeks: number[];
  color: string;
  quote: { fr: string; pt: string };
  avatar: {
    skin: string;
    hair: string;
    hairStyle: "short" | "long" | "bun" | "bob";
    shirt: string;
    accessory?: "glasses" | "beret" | "mustache" | "beanie";
  };
}

export const GROUP_QUOTE = {
  fr: "Une langue est un voyage — et l’amitié en est la boussole.",
  pt: "Um idioma é uma viagem — e a amizade é sua bússola.",
};

export const GROUP_PRINCIPLES = [
  { fr: "Elenco 31+", pt: "Todos os personagens são adultos acima de 30 anos, com trajetórias realistas." },
  { fr: "Liberté & Respect", pt: "Relações maduras, amizade profunda e apoio mútuo sem ciúmes." },
  { fr: "Curiosité", pt: "Ciência, história, engenharia, cultura e futebol atravessam todas as 15 ilhas." },
];

/**
 * Elenco canônico 31+ de L’Archipel Francophone (metodologia_idiomas.md / FR_Instrucoes.md).
 * Mantém os IDs canônicos de slot para compatibilidade total com os diálogos do currículo.
 */
export const CHARACTERS: Character[] = [
  {
    id: "thomas",
    name: "Lucien Beaumont",
    age: 42,
    profFr: "Astrophysicien et professeur d’université",
    profPt: "Astrofísico e professor universitário",
    city: "Strasbourg, France",
    lat: 48.5734,
    lon: 7.7521,
    traits: [
      { fr: "Rigoureux", pt: "Rigoroso" },
      { fr: "Curieux", pt: "Curioso" },
      { fr: "Pédagogue", pt: "Didático" },
    ],
    interests: [
      { fr: "Astrophysique", pt: "Astrofísica" },
      { fr: "Observatoires", pt: "Observatórios" },
      { fr: "Histoire des sciences", pt: "História das ciências" },
    ],
    complices: ["Aïcha", "Étienne"],
    weeks: [3, 4, 10, 12, 13],
    color: "#2b6cb0",
    quote: {
      fr: "Regarder le ciel, c’est apprendre à poser de meilleures questions.",
      pt: "Olhar o céu é aprender a fazer perguntas melhores.",
    },
    avatar: { skin: "#f0c8a0", hair: "#5a4636", hairStyle: "short", shirt: "#2b6cb0", accessory: "glasses" },
  },
  {
    id: "julien",
    name: "Étienne Moreau",
    age: 36,
    profFr: "Ingénieur systèmes et informatique",
    profPt: "Engenheiro de sistemas e computação",
    city: "Paris, France",
    lat: 48.8566,
    lon: 2.3522,
    traits: [
      { fr: "Pragmatique", pt: "Pragmático" },
      { fr: "Analytique", pt: "Analítico" },
      { fr: "Sociable", pt: "Sociável" },
    ],
    interests: [
      { fr: "Architecture logicielle", pt: "Arquitetura de software" },
      { fr: "Randonnée alpine", pt: "Trilha alpina" },
      { fr: "Victor Hugo", pt: "Victor Hugo" },
    ],
    complices: ["Camille", "Lucien"],
    weeks: [1, 2, 5, 11, 12],
    color: "#e4572e",
    quote: {
      fr: "Une bonne architecture — en code comme en voyage — reste lisible.",
      pt: "Uma boa arquitetura — em código como em viagem — permanece legível.",
    },
    avatar: { skin: "#e8b48a", hair: "#2f2a26", hairStyle: "short", shirt: "#e4572e", accessory: "beanie" },
  },
  {
    id: "marc",
    name: "Antoine Mercier",
    age: 38,
    profFr: "Journaliste culturel et sportif",
    profPt: "Jornalista cultural e esportivo",
    city: "Marseille, France",
    lat: 43.2965,
    lon: 5.3698,
    traits: [
      { fr: "Passionné", pt: "Apaixonado" },
      { fr: "Généreux", pt: "Generoso" },
      { fr: "Conteur", pt: "Contador de histórias" },
    ],
    interests: [
      { fr: "Football européen", pt: "Futebol europeu" },
      { fr: "Gastronomie régionale", pt: "Gastronomia regional" },
      { fr: "Reportages", pt: "Reportagens" },
    ],
    complices: ["Sophie", "Camille"],
    weeks: [3, 6, 7, 9, 11, 15],
    color: "#e8930c",
    quote: {
      fr: "Un stade et un café racontent mieux une ville que n’importe quel guide.",
      pt: "Um estádio e um café contam uma cidade melhor do que qualquer guia.",
    },
    avatar: { skin: "#d9a06b", hair: "#3d2e23", hairStyle: "short", shirt: "#e8930c", accessory: "mustache" },
  },
  {
    id: "lea",
    name: "Aïcha Diop",
    age: 33,
    profFr: "Chercheuse en linguistique et sciences cognitives",
    profPt: "Pesquisadora em linguística e ciências cognitivas",
    city: "Paris / Dakar",
    lat: 48.8462,
    lon: 2.3459,
    traits: [
      { fr: "Brillante", pt: "Brilhante" },
      { fr: "Déterminée", pt: "Determinada" },
      { fr: "Attentive", pt: "Atenta" },
    ],
    interests: [
      { fr: "Phonétique et mémoire", pt: "Fonética e memória" },
      { fr: "Francophonie mondiale", pt: "Francofonia mundial" },
      { fr: "Littérature comparée", pt: "Literatura comparada" },
    ],
    complices: ["Lucien", "Sophie"],
    weeks: [1, 3, 4, 10, 14],
    color: "#8d4fa0",
    quote: {
      fr: "Apprendre une langue, c’est ouvrir une nouvelle carte du monde.",
      pt: "Aprender um idioma é abrir um novo mapa do mundo.",
    },
    avatar: { skin: "#9c6b49", hair: "#1c1714", hairStyle: "bun", shirt: "#8d4fa0" },
  },
  {
    id: "camille",
    name: "Camille Delacroix",
    age: 34,
    profFr: "Historienne de l’art et conservatrice",
    profPt: "Historiadora da arte e curadora",
    city: "Paris · 6e arr.",
    lat: 48.8534,
    lon: 2.3338,
    traits: [
      { fr: "Erudite", pt: "Erudita" },
      { fr: "Indépendante", pt: "Independente" },
      { fr: "Observatrice", pt: "Observadora" },
    ],
    interests: [
      { fr: "Musées et patrimoine", pt: "Museus e patrimônio" },
      { fr: "Histoire européenne", pt: "História europeia" },
      { fr: "Cinéma classique", pt: "Cinema clássico" },
    ],
    complices: ["Étienne", "Sophie"],
    weeks: [1, 2, 5, 8, 14],
    color: "#0e8f8b",
    quote: {
      fr: "Chaque quartier de Paris garde la mémoire de siècles entiers.",
      pt: "Cada bairro de Paris guarda a memória de séculos inteiros.",
    },
    avatar: { skin: "#eec39a", hair: "#8b4528", hairStyle: "long", shirt: "#0e8f8b", accessory: "beret" },
  },
  {
    id: "sophie",
    name: "Sophie Laurent",
    age: 35,
    profFr: "Architecte et urbaniste",
    profPt: "Arquiteta e urbanista",
    city: "Lyon, France",
    lat: 45.764,
    lon: 4.8357,
    traits: [
      { fr: "Créative", pt: "Criativa" },
      { fr: "Aventureuse", pt: "Aventureira" },
      { fr: "Curieuse", pt: "Curiosa" },
    ],
    interests: [
      { fr: "Urbanisme durable", pt: "Urbanismo sustentável" },
      { fr: "Gastronomie lyonnaise", pt: "Gastronomia lionesa" },
      { fr: "Albert Camus", pt: "Albert Camus" },
    ],
    complices: ["Antoine", "Aïcha"],
    weeks: [2, 5, 6, 8, 12, 15],
    color: "#4a9c2f",
    quote: {
      fr: "Marcher dans une ville, c’est lire son histoire à ciel ouvert.",
      pt: "Caminhar por uma cidade é ler sua história a céu aberto.",
    },
    avatar: { skin: "#f7dcc3", hair: "#c7a14a", hairStyle: "bob", shirt: "#4a9c2f" },
  },
];

export const CAST_MAP: Record<string, Character> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c]),
);

export function findChar(speaker?: string): Character | null {
  if (!speaker) return null;
  return CHARACTERS.find((c) => c.name.startsWith(speaker)) ?? null;
}

export function castForWeek(week: number): Character[] {
  return CHARACTERS.filter((c) => c.weeks.includes(week));
}

export function castFirstNames(week: number): string {
  return castForWeek(week)
    .map((c) => c.name.split(" ")[0])
    .join(" & ");
}
