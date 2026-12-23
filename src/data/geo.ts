import type { LangCode } from "./curriculum";
import { localizeWiki } from "../lib/wiki";

export interface IslandGeoSpot {
  island: number; // 1..15
  street: string;
  postalCode: string;
  neighborhood: string;
  city: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  landmark: string;
  /** Artigo da Wikipedia no idioma estudado (fallback: artigo EN quando não existir). */
  wikiUrl: string;
  /** Artigo original em inglês (referência canônica usada na resolução de langlinks). */
  wikiUrlEn: string;
  /** Eixo viário aproximado (pares [lat, lon]) para destacar a rua no Painel 1 (z=17). */
  streetLine?: [number, number][];
}

export interface LinguisticSpaceView {
  centerLat: number;
  centerLon: number;
  zoom: number; // Escala 4 (z=4..6)
  label: string;
}

export const LINGUISTIC_SPACE_VIEW: Record<LangCode, LinguisticSpaceView> = {
  fr: { centerLat: 46.8, centerLon: 3.0, zoom: 5, label: "França & Espaço Francófono Europeu" },
  de: { centerLat: 49.8, centerLon: 11.2, zoom: 5, label: "Alemanha & Espaço DACH+" },
  en: { centerLat: 53.6, centerLon: -3.2, zoom: 5, label: "Reino Unido & Irlanda" },
  es: { centerLat: 40.2, centerLon: -3.7, zoom: 5, label: "Espanha & Espaço Hispânico" },
  it: { centerLat: 42.6, centerLon: 12.6, zoom: 5, label: "Itália & Espaço Italófono (Ticino/SM)" },
  zh: { centerLat: 33.0, centerLon: 112.5, zoom: 4, label: "China & Espaço Sinófono" },
  ru: { centerLat: 55.8, centerLon: 44.0, zoom: 4, label: "Rússia & Espaço Russófono (ONU)" },
  ja: { centerLat: 36.2, centerLon: 137.5, zoom: 5, label: "Arquipélago Japonês" },
  fa: { centerLat: 34.0, centerLon: 56.5, zoom: 5, label: "Irã & Espaço Persófono" },
  ar: { centerLat: 31.8, centerLon: 15.0, zoom: 4, label: "Mundo Árabe (Mediterrâneo–Oriente)" },
  el: { centerLat: 38.2, centerLon: 24.8, zoom: 5, label: "Grécia, Egeu & Chipre" },
};

type RawSpot = [
  street: string,
  postalCode: string,
  neighborhood: string,
  city: string,
  region: string,
  country: string,
  lat: number,
  lon: number,
  landmark: string,
  wikiSlug: string,
];

function hydrate(lang: LangCode, raws: RawSpot[]): IslandGeoSpot[] {
  return raws.map((r, i) => ({
    island: i + 1,
    street: r[0],
    postalCode: r[1],
    neighborhood: r[2],
    city: r[3],
    region: r[4],
    country: r[5],
    lat: r[6],
    lon: r[7],
    landmark: r[8],
    wikiUrl: localizeWiki(`https://en.wikipedia.org/wiki/${r[9]}`, lang).url,
    wikiUrlEn: `https://en.wikipedia.org/wiki/${r[9]}`,
    streetLine: [
      [r[6] - 0.00055, r[7] - 0.0009],
      [r[6], r[7]],
      [r[6] + 0.00055, r[7] + 0.00095],
    ],
  }));
}

export const GEO_BY_LANG: Record<LangCode, IslandGeoSpot[]> = {
  fr: hydrate("fr", [
    ["Boulevard Saint-Germain, 172", "75006", "Saint-Germain-des-Prés · 6e arr.", "Paris", "Île-de-France", "France", 48.854, 2.3327, "Café de Flore / Quartier Latin", "Saint-Germain-des-Pr%C3%A9s"],
    ["Avenue de l’Observatoire, 61", "75014", "Montparnasse · 14e arr.", "Paris", "Île-de-France", "France", 48.8364, 2.3365, "Observatoire de Paris", "Paris_Observatory"],
    ["Place du Panthéon", "75005", "Sorbonne · 5e arr.", "Paris", "Île-de-France", "France", 48.8462, 2.3464, "Panthéon & Bibliothèque Sainte-Geneviève", "Panth%C3%A9on,_Paris"],
    ["Avenue de Paris", "78000", "Notre-Dame", "Versailles", "Yvelines · Île-de-France", "France", 48.8049, 2.1204, "Château de Versailles", "Palace_of_Versailles"],
    ["Rue du Gros-Horloge", "76000", "Centre historique", "Rouen", "Normandie", "France", 49.4415, 1.0913, "Cathédrale & Gros-Horloge", "Rouen"],
    ["Rue Mercière", "69002", "Presqu’île", "Lyon", "Auvergne-Rhône-Alpes", "France", 45.7627, 4.8328, "Bouchons lyonnais & Saône", "Lyon"],
    ["Quai du Port", "13002", "Vieux-Port", "Marseille", "Provence-Alpes-Côte d’Azur", "France", 43.2951, 5.3744, "Vieux-Port & Fort Saint-Jean", "Old_Port_of_Marseille"],
    ["Place du Capitole", "31000", "Capitole", "Toulouse", "Occitanie", "France", 43.6045, 1.4442, "Capitole & Cité de l’Espace", "Capitole_de_Toulouse"],
    ["Place Kléber", "67000", "Grande Île", "Strasbourg", "Grand Est", "France", 48.5831, 7.7458, "Cathédrale & Parlement européen", "Strasbourg"],
    ["Rue du Marché aux Herbes", "1000", "Grand-Place", "Bruxelles", "Région de Bruxelles-Capitale", "Belgique", 50.8467, 4.3525, "Grand-Place de Bruxelles", "Grand-Place"],
    ["Rue du Rhône", "1204", "Vieille-Ville", "Genève", "Canton de Genève", "Suisse", 46.2044, 6.1432, "Lac Léman & CERN", "Geneva"],
    ["Place d’Armes", "1136", "Ville-Haute", "Luxembourg", "Canton de Luxembourg", "Luxembourg", 49.6116, 6.1319, "Casemates du Bock", "Luxembourg_City"],
    ["Rue Sainte-Catherine", "H3B 1A7", "Ville-Marie", "Montréal", "Québec", "Canada", 45.5017, -73.5673, "Vieux-Montréal & Mont-Royal", "Old_Montreal"],
    ["Avenue Mohammed V", "10000", "Hassan", "Rabat", "Rabat-Salé-Kénitra", "Maroc", 34.0209, -6.8416, "Tour Hassan & Médina", "Rabat"],
    ["Place du Casino", "98000", "Monte-Carlo", "Monaco", "Principauté de Monaco", "Monaco", 43.7396, 7.4272, "Musée Océanographique", "Monte_Carlo"],
  ]),
  de: hydrate("de", [
    ["Unter den Linden, 17", "10117", "Mitte", "Berlin", "Berlin", "Deutschland", 52.517, 13.3889, "Brandenburger Tor & Humboldt-Universität", "Unter_den_Linden"],
    ["Am Sandtorkai, 32", "20457", "HafenCity / Speicherstadt", "Hamburg", "Freie und Hansestadt Hamburg", "Deutschland", 53.5438, 9.9921, "Speicherstadt & Elbphilharmonie", "Speicherstadt"],
    ["Neumarkt, 2", "01067", "Innere Altstadt", "Dresden", "Sachsen", "Deutschland", 51.0519, 13.7415, "Frauenkirche & Elbufer", "Dresden_Frauenkirche"],
    ["Grimmaische Straße", "04109", "Zentrum", "Leipzig", "Sachsen", "Deutschland", 51.3397, 12.3731, "Thomaskirche & Universität Leipzig", "Leipzig"],
    ["Marienplatz, 8", "80331", "Altstadt-Lehel", "München", "Bayern", "Deutschland", 48.1374, 11.5755, "Neues Rathaus & Deutsches Museum", "Marienplatz"],
    ["Hauptmarkt", "90403", "Altstadt", "Nürnberg", "Bayern", "Deutschland", 49.4539, 11.0775, "Kaiserburg & Hauptmarkt", "Nuremberg"],
    ["Hauptstraße, 120", "69117", "Altstadt", "Heidelberg", "Baden-Württemberg", "Deutschland", 49.4122, 8.7068, "Alte Brücke & Universität", "Heidelberg"],
    ["Graben, 14", "1010", "Innere Stadt", "Wien", "Wien", "Österreich", 48.2087, 16.3704, "Stephansdom & Kaffeehäuser", "Vienna"],
    ["Getreidegasse, 9", "5020", "Altstadt", "Salzburg", "Salzburg", "Österreich", 47.8001, 13.0435, "Festung Hohensalzburg", "Salzburg"],
    ["Herrengasse", "8010", "Innere Stadt", "Graz", "Steiermark", "Österreich", 47.0707, 15.4395, "Schloßberg & Uhrturm", "Graz"],
    ["Maria-Theresien-Straße", "6020", "Innenstadt", "Innsbruck", "Tirol", "Österreich", 47.2669, 11.3941, "Goldenes Dachl & Nordkette", "Innsbruck"],
    ["Bahnhofstraße, 42", "8001", "Altstadt · Kreis 1", "Zürich", "Kanton Zürich", "Schweiz", 47.3717, 8.5386, "ETH Zürich & Limmat", "Zurich"],
    ["Kramgasse, 49", "3011", "Innere Stadt", "Bern", "Kanton Bern", "Schweiz", 46.9479, 7.4501, "Zytglogge & Einsteinhaus", "Bern"],
    ["Freie Straße", "4001", "Grossbasel", "Basel", "Kanton Basel-Stadt", "Schweiz", 47.5581, 7.5891, "Basler Münster & Rhein", "Basel"],
    ["Städtle, 35", "9490", "Zentrum", "Vaduz", "Oberland", "Liechtenstein", 47.141, 9.5209, "Schloss Vaduz", "Vaduz"],
  ]),
  en: hydrate("en", [
    ["Blackheath Avenue", "SE10 8XJ", "Greenwich Park", "London", "Greater London · England", "United Kingdom", 51.4769, -0.0005, "Royal Observatory Greenwich (0° Meridian)", "Royal_Observatory,_Greenwich"],
    ["Great Russell Street", "WC1B 3DG", "Bloomsbury · Camden", "London", "Greater London · England", "United Kingdom", 51.5194, -0.127, "British Museum & Russell Square", "Bloomsbury"],
    ["High Street", "OX1 4BG", "City Centre", "Oxford", "Oxfordshire · England", "United Kingdom", 51.752, -1.255, "Bodleian Library & Radcliffe Camera", "Oxford"],
    ["King’s Parade", "CB2 1SJ", "Historic Core", "Cambridge", "Cambridgeshire · England", "United Kingdom", 52.2043, 0.1174, "King’s College & Cavendish Lab", "Cambridge"],
    ["Park Street", "BS1 5JA", "Harbourside", "Bristol", "South West England", "United Kingdom", 51.4545, -2.602, "Clifton Suspension Bridge", "Bristol"],
    ["Castle Street", "CF10 1BU", "City Centre", "Cardiff", "Wales", "United Kingdom", 51.4816, -3.1812, "Cardiff Castle & Principality Stadium", "Cardiff"],
    ["Deansgate", "M3 2BW", "City Centre", "Manchester", "Greater Manchester · England", "United Kingdom", 53.4794, -2.2485, "John Rylands Library & Old Trafford", "Manchester"],
    ["Albert Dock", "L3 4AD", "Waterfront", "Liverpool", "Merseyside · England", "United Kingdom", 53.4005, -2.9922, "Royal Albert Dock", "Royal_Albert_Dock"],
    ["The Shambles", "YO1 7LZ", "City Centre", "York", "North Yorkshire · England", "United Kingdom", 53.9593, -1.0801, "York Minster", "York"],
    ["Royal Mile (High St)", "EH1 1SG", "Old Town", "Edinburgh", "Scotland", "United Kingdom", 55.9497, -3.1905, "Edinburgh Castle & Calton Hill", "Royal_Mile"],
    ["Buchanan Street", "G1 3HL", "City Centre", "Glasgow", "Scotland", "United Kingdom", 55.8617, -4.2535, "George Square & University of Glasgow", "Glasgow"],
    ["Donegall Square", "BT1 5GS", "Cathedral Quarter", "Belfast", "Northern Ireland", "United Kingdom", 54.5973, -5.9301, "Belfast City Hall & Titanic Quarter", "Belfast"],
    ["College Green", "D02 PN40", "Temple Bar · Dublin 2", "Dublin", "Leinster", "Ireland", 53.3441, -6.2592, "Trinity College & Liffey", "Trinity_College_Dublin"],
    ["Quay Street", "H91 K5Y9", "Latin Quarter", "Galway", "Connacht", "Ireland", 53.2712, -9.0542, "Spanish Arch & Galway Bay", "Galway"],
    ["King Street West", "M5H 1J9", "Old Toronto", "Toronto", "Ontario", "Canada", 43.6487, -79.3854, "St. Lawrence Market & CN Tower", "Toronto"],
  ]),
  es: hydrate("es", [
    ["Calle Mayor, 4", "28013", "Sol / Centro", "Madrid", "Comunidad de Madrid", "España", 40.4155, -3.7074, "Plaza Mayor & Puerta del Sol", "Plaza_Mayor,_Madrid"],
    ["Plaza de la Virgen", "46001", "Ciutat Vella", "Valencia", "Comunidad Valenciana", "España", 39.4765, -0.3752, "Catedral & Ciudad de las Artes", "Valencia"],
    ["Passeig de Gràcia", "08007", "Eixample", "Barcelona", "Cataluña", "España", 41.3917, 2.1649, "Casa Batlló & Sagrada Família", "Passeig_de_Gr%C3%A0cia"],
    ["Avenida de la Constitución", "41004", "Santa Cruz", "Sevilla", "Andalucía", "España", 37.3861, -5.9926, "La Giralda & Real Alcázar", "Seville"],
    ["Carrera del Darro", "18010", "Albaicín", "Granada", "Andalucía", "España", 37.1786, -3.5924, "Mirador de San Nicolás & Alhambra", "Albaic%C3%ADn"],
    ["Calle Defensa, 850", "C1065", "San Telmo", "Buenos Aires", "CABA", "Argentina", -34.6213, -58.3717, "Plaza Dorrego & Café Tortoni", "San_Telmo,_Buenos_Aires"],
    ["Avenida Hipólito Yrigoyen", "X5000", "Nueva Córdoba", "Córdoba", "Provincia de Córdoba", "Argentina", -31.4229, -64.1873, "Manzana Jesuítica & Observatorio", "C%C3%B3rdoba,_Argentina"],
    ["Avenida Arístides Villanueva", "M5500", "Quinta Sección", "Mendoza", "Provincia de Mendoza", "Argentina", -32.8908, -68.855, "Parque San Martín & Andes", "Mendoza,_Argentina"],
    ["Calle Mitre", "R8400", "Centro Cívico", "Bariloche", "Río Negro", "Argentina", -41.1335, -71.3103, "Lago Nahuel Huapi", "San_Carlos_de_Bariloche"],
    ["Peatonal Sarandí", "11000", "Ciudad Vieja", "Montevideo", "Departamento de Montevideo", "Uruguay", -34.9064, -56.2028, "Plaza Independencia & Rambla", "Ciudad_Vieja,_Montevideo"],
    ["Calle de los Suspiros", "70000", "Barrio Histórico", "Colonia del Sacramento", "Colonia", "Uruguay", -34.4712, -57.8511, "Faro & Río de la Plata", "Colonia_del_Sacramento"],
    ["Paseo Bandera", "8320000", "Centro", "Santiago", "Región Metropolitana", "Chile", -33.4429, -70.6539, "Plaza de Armas & Cerro Santa Lucía", "Santiago"],
    ["Jirón de la Unión", "15001", "Centro Histórico", "Lima", "Lima Metropolitana", "Perú", -12.0464, -77.0305, "Plaza Mayor de Lima", "Historic_Centre_of_Lima"],
    ["Carrera 7", "111711", "La Candelaria", "Bogotá", "Distrito Capital", "Colombia", 4.5981, -74.076, "Plaza de Bolívar & Monserrate", "La_Candelaria,_Bogot%C3%A1"],
    ["Avenida Francisco I. Madero", "06000", "Centro Histórico", "Ciudad de México", "CDMX", "México", 19.4335, -99.1367, "Zócalo & Palacio de Bellas Artes", "Historic_center_of_Mexico_City"],
  ]),
  it: hydrate("it", [
    ["Piazza di Sant’Eustachio, 82", "00186", "Sant’Eustachio · Municipio I", "Roma", "Lazio", "Italia", 41.8986, 12.4754, "Pantheon & Sant’Eustachio il Caffè", "Sant%27Eustachio"],
    ["Piazza di Santa Maria in Trastevere", "00153", "Trastevere · Municipio I", "Roma", "Lazio", "Italia", 41.8895, 12.4699, "Basilica & Vicoli di Trastevere", "Trastevere"],
    ["Via dei Calzaiuoli", "50122", "Centro Storico", "Firenze", "Toscana", "Italia", 43.7712, 11.2554, "Duomo & Ponte Vecchio", "Florence"],
    ["Via Rizzoli", "40125", "Santo Stefano", "Bologna", "Emilia-Romagna", "Italia", 44.4943, 11.3458, "Le Due Torri & Università di Bologna", "Bologna"],
    ["Riva degli Schiavoni", "30122", "San Marco", "Venezia", "Veneto", "Italia", 45.4337, 12.3422, "Piazza San Marco & Canal Grande", "Piazza_San_Marco"],
    ["Via Brera, 28", "20121", "Brera · Municipio 1", "Milano", "Lombardia", "Italia", 45.4722, 9.1878, "Pinacoteca di Brera & Duomo", "Brera,_Milan"],
    ["Via San Biagio dei Librai", "80138", "Spaccanapoli", "Napoli", "Campania", "Italia", 40.8495, 14.2575, "Centro Storico & Vesuvio", "Spaccanapoli_(street)"],
    ["Corso Vittorio Emanuele", "90133", "Kalsa / Quattro Canti", "Palermo", "Sicilia", "Italia", 38.1157, 13.3615, "Quattro Canti & Teatro Massimo", "Palermo"],
    ["Via Po, 18", "10123", "Centro", "Torino", "Piemonte", "Italia", 45.069, 7.6908, "Mole Antonelliana & Politecnico", "Turin"],
    ["Via Garibaldi", "16124", "Maddalena", "Genova", "Liguria", "Italia", 44.4112, 8.9328, "Palazzi dei Rolli & Porto Antico", "Genoa"],
    ["Via Mazzini", "37121", "Città Antica", "Verona", "Veneto", "Italia", 45.4404, 10.9964, "Arena di Verona", "Verona"],
    ["Strada Arco Basso", "70122", "Bari Vecchia", "Bari", "Puglia", "Italia", 41.1282, 16.8719, "Basilica di San Nicola", "Bari"],
    ["Piazza Unità d’Italia", "34121", "Città Vecchia", "Trieste", "Friuli-Venezia Giulia", "Italia", 45.6495, 13.7675, "Golfo di Trieste & Osservatorio", "Trieste"],
    ["Via Nassa", "6900", "Centro", "Lugano", "Canton Ticino", "Svizzera", 46.0024, 8.9499, "Lago di Lugano & Piazza della Riforma", "Lugano"],
    ["Contrada del Pianello", "47890", "Città di San Marino", "San Marino", "Castello di Città", "San Marino", 43.9367, 12.4463, "Palazzo Pubblico & Monte Titano", "City_of_San_Marino"],
  ]),
  zh: hydrate("zh", [
    ["南锣鼓巷 Nanluoguxiang", "100009", "东城区 Dongcheng", "北京 · Pequim", "北京市", "China", 39.9372, 116.4034, "Hutongs históricos & Torre do Tambor", "Nanluoguxiang"],
    ["南大街 Nándàjiē", "710001", "碑林区 Beilin", "西安 · Xian", "陕西省 Shaanxi", "China", 34.2594, 108.947, "Torre do Sino & Muralha Ming", "Xi%27an"],
    ["中山路 Zhōngshān Lù", "210008", "玄武区 Xuanwu", "南京 · Nanjing", "江苏省 Jiangsu", "China", 32.0584, 118.7965, "Montanha Púrpura & Observatório", "Nanjing"],
    ["中山东一路 The Bund", "200002", "黄浦区 Huangpu", "上海 · Xangai", "上海市", "China", 31.2397, 121.4905, "Bund (外滩) & Lujiazui", "The_Bund"],
    ["南山路 Nánshān Lù", "310002", "西湖区 Xihu", "杭州 · Hangzhou", "浙江省 Zhejiang", "China", 30.2442, 120.1552, "Lago Oeste (西湖)", "West_Lake"],
    ["宽窄巷子 Kuanzhai Xiangzi", "610015", "青羊区 Qingyang", "成都 · Chengdu", "四川省 Sichuan", "China", 30.6639, 104.0532, "Casas de chá & Culinária Sichuan", "Chengdu"],
    ["解放碑步行街 Jiefangbei", "400010", "渝中区 Yuzhong", "重庆 · Chongqing", "重庆市", "China", 29.5572, 106.5772, "Hongyadong & Rio Yangtzé", "Chongqing"],
    ["北京路 Běijīng Lù", "510030", "越秀区 Yuexiu", "广州 · Guangzhou", "广东省 Guangdong", "China", 23.1255, 113.2689, "Rio das Pérolas & Dim Sum", "Guangzhou"],
    ["深南大道 Shennan Blvd", "518057", "南山区 Nanshan", "深圳 · Shenzhen", "广东省 Guangdong", "China", 22.5405, 113.943, "Polo Tecnológico de Nanshan", "Shenzhen"],
    ["皇后大道中 Queen’s Rd Central", "999077", "中环 Central", "香港 · Hong Kong", "Hong Kong SAR", "China", 22.2819, 114.1558, "Victoria Harbour & Peak Tram", "Central,_Hong_Kong"],
    ["议事亭前地 Senado Square", "999078", "圣老楞佐堂区", "澳门 · Macau", "Macau SAR", "China", 22.1936, 113.5398, "Largo do Senado & Ruínas de São Paulo", "Senado_Square"],
    ["宝塔街 Pagoda Street", "059207", "牛车水 Chinatown", "新加坡 · Singapura", "Central Region", "Singapura", 1.2836, 103.8442, "Chinatown & Marina Bay", "Chinatown,_Singapore"],
    ["茨厂街 Petaling Street", "50000", "City Centre", "吉隆坡 · Kuala Lumpur", "Wilayah Persekutuan", "Malásia", 3.144, 101.6976, "Petaling Street & Torres Petronas", "Kuala_Lumpur"],
    ["平江路 Píngjiāng Lù", "215005", "姑苏区 Gusu", "苏州 · Suzhou", "江苏省 Jiangsu", "China", 31.3145, 120.634, "Jardins Clássicos & Canais", "Suzhou"],
    ["翠湖环路 Cuihu Rd", "650031", "五华区 Wuhua", "昆明 · Kunming", "云南省 Yunnan", "China", 25.0493, 102.7037, "Lago Verde & Universidade de Yunnan", "Kunming"],
  ]),
  ru: hydrate("ru", [
    ["Улица Арбат, 24", "119002", "Район Арбат · ЦАО", "Москва · Moscou", "Москва", "Россия", 55.7497, 37.5906, "Rua Arbat & Teatro Vakhtangov", "Arbat_Street"],
    ["Невский проспект, 28", "191186", "Центральный район", "Санкт-Петербург", "Санкт-Петербург", "Россия", 59.9356, 30.3259, "Casa do Livro (Дом книги) & Hermitage", "Nevsky_Prospect"],
    ["Улица Баумана, 44", "420111", "Вахитовский район", "Казань · Kazan", "Республика Татарстан", "Россия", 55.7905, 49.1144, "Kremlin de Kazan & Universidade", "Kazan"],
    ["Большая Покровская улица", "603005", "Нижегородский район", "Нижний Новгород", "Нижегородская область", "Россия", 56.3204, 43.9999, "Confluência Volga–Oka", "Nizhny_Novgorod"],
    ["Проспект Ленина, 33", "620014", "Центр", "Екатеринбург", "Свердловская область", "Россия", 56.838, 60.6033, "Fronteira Europa–Ásia nos Urais", "Yekaterinburg"],
    ["Красный проспект, 36", "630099", "Центральный район", "Новосибирск", "Новосибирская область", "Россия", 55.0302, 82.9204, "Teatro de Ópera & Akademgorodok", "Novosibirsk"],
    ["Улица Карла Маркса", "664003", "Правобережный округ", "Иркутск · Irkutsk", "Иркутская область", "Россия", 52.2836, 104.283, "Portal do Lago Baikal", "Irkutsk"],
    ["Навагинская улица", "354000", "Центральный район", "Сочи · Sochi", "Краснодарский край", "Россия", 43.5882, 39.7231, "Orla do Mar Negro & Cáucaso", "Sochi"],
    ["Ленинский проспект", "236006", "Остров Канта", "Калининград", "Калининградская область", "Россия", 54.7065, 20.5119, "Ilha de Kant & Catedral", "Kaliningrad"],
    ["Светланская улица", "690091", "Фрунзенский район", "Владивосток", "Приморский край", "Россия", 43.1155, 131.8855, "Estação Terminal da Transiberiana", "Vladivostok"],
    ["Проспект Независимости, 17", "220030", "Центральный район", "Минск · Minsk", "Минск", "Беларусь", 53.9006, 27.559, "Praça da Independência", "Minsk"],
    ["Советская улица", "224005", "Центр", "Брест · Brest", "Брестская область", "Беларусь", 52.0937, 23.6939, "Fortaleza de Brest", "Brest,_Belarus"],
    ["Проспект Мангилик Ел", "010000", "Есильский район", "Астана · Astana", "Астана", "Казахстан", 51.1283, 71.4305, "Torre Bayterek", "Astana"],
    ["Улица Жибек Жолы", "050000", "Алмалинский район", "Алматы · Almaty", "Алматы", "Казахстан", 43.2614, 76.9442, "Arbat de Almaty & Tian Shan", "Almaty"],
    ["Проспект Чуй", "720040", "Первомайский район", "Бишкек · Bishkek", "Бишкек", "Кыргызстан", 42.8765, 74.6037, "Praça Ala-Too", "Bishkek"],
  ]),
  ja: hydrate("ja", [
    ["丸の内一丁目 Marunouchi", "100-0005", "千代田区 Chiyoda", "東京 · Tóquio", "東京都", "Japan", 35.6812, 139.7671, "Estação de Tóquio & Palácio Imperial", "Marunouchi"],
    ["道玄坂 Dogenzaka", "150-0043", "渋谷区 Shibuya", "東京 · Tóquio", "東京都", "Japan", 35.6595, 139.7004, "Cruzamento de Shibuya", "Shibuya"],
    ["四条通 Shijo-dori", "600-8008", "中京区 Nakagyo", "京都 · Quioto", "京都府", "Japan", 35.0037, 135.7681, "Gion & Rio Kamo", "Gion"],
    ["道頓堀 Dotonbori", "542-0071", "中央区 Chuo", "大阪 · Osaka", "大阪府", "Japan", 34.6687, 135.5013, "Dotonbori & Castelo de Osaka", "D%C5%8Dtonbori"],
    ["大通西 Odori Nishi", "060-0042", "中央区 Chuo", "札幌 · Sapporo", "北海道 Hokkaido", "Japan", 43.0598, 141.3544, "Parque Odori & Torre do Relógio", "Sapporo"],
    ["本通 Hondori", "730-0035", "中区 Naka", "広島 · Hiroshima", "広島県", "Japan", 34.3932, 132.4581, "Parque Memorial da Paz", "Hiroshima"],
    ["みなとみらい Minato Mirai", "220-0012", "西区 Nishi", "横浜 · Yokohama", "神奈川県", "Japan", 35.455, 139.6313, "Porto de Yokohama", "Minato_Mirai_21"],
    ["兼六町 Kenrokumachi", "920-0936", "金沢市", "金沢 · Kanazawa", "石川県 Ishikawa", "Japan", 36.5621, 136.6627, "Jardim Kenroku-en", "Kanazawa"],
    ["天神 Tenjin", "810-0001", "中央区 Chuo", "福岡 · Fukuoka", "福岡県", "Japan", 33.5902, 130.3989, "Tenjin & Hakata", "Fukuoka"],
    ["定禅寺通 Jozenji-dori", "980-0803", "青葉区 Aoba", "仙台 · Sendai", "宮城県 Miyagi", "Japan", 38.266, 140.8694, "Sendai Mediatheque", "Sendai"],
    ["三条通 Sanjo-dori", "630-8222", "奈良市", "奈良 · Nara", "奈良県", "Japan", 34.682, 135.8297, "Parque de Nara & Todai-ji", "Nara,_Nara"],
    ["栄 Sakae", "460-0008", "中区 Naka", "名古屋 · Nagoya", "愛知県 Aichi", "Japan", 35.1709, 136.9066, "Castelo de Nagoya", "Nagoya"],
    ["元町通 Motomachi", "650-0022", "中央区 Chuo", "神戸 · Kobe", "兵庫県 Hyogo", "Japan", 34.6889, 135.1885, "Porto de Kobe", "Kobe"],
    ["大浦町 Ouramachi", "850-0918", "長崎市", "長崎 · Nagasaki", "長崎県", "Japan", 32.7341, 129.8705, "Dejima & Baía de Nagasaki", "Nagasaki"],
    ["国際通り Kokusai-dori", "900-0013", "那覇市", "那覇 · Naha", "沖縄県 Okinawa", "Japan", 26.2156, 127.6844, "Castelo Shuri", "Naha"],
  ]),
  fa: hydrate("fa", [
    ["خیابان ولیعصر Valiasr St", "14155", "منطقه ۶", "تهران · Teerã", "استان تهران", "Irã", 35.7022, 51.4062, "Universidade de Teerã & Parque Laleh", "Valiasr_Street"],
    ["میدان نقش جهان Naqsh-e Jahan", "81465", "منطقه ۳", "اصفهان · Isfahan", "استان اصفهان", "Irã", 32.6577, 51.6776, "Praça Naqsh-e Jahan & Ponte Si-o-se-pol", "Naqsh-e_Jahan_Square"],
    ["بلوار حافظ Hafez Blvd", "71446", "منطقه ۳", "شیراز · Shiraz", "استان فارس", "Irã", 29.6257, 52.5585, "Hafezieh & Jardim Eram", "Shiraz"],
    ["خیابان امام خمینی", "89136", "بافت تاریخی", "یزد · Yazd", "استان یزد", "Irã", 31.8974, 54.3679, "Torres de Vento (Badgir)", "Yazd"],
    ["خیابان امام رضا", "91337", "ثامن", "مشهد · Mashhad", "خراسان رضوی", "Irã", 36.288, 59.6157, "Centro Histórico de Mashhad", "Mashhad"],
    ["خیابان امام", "51368", "بازار", "تبریز · Tabriz", "آذربایجان شرقی", "Irã", 38.0807, 46.2919, "Grande Bazar de Tabriz", "Tabriz"],
    ["خیابان فاضل نراقی", "87137", "مرکز", "کاشان · Kashan", "استان اصفهان", "Irã", 33.985, 51.4435, "Jardim Fin", "Kashan"],
    ["بلوار سعدی", "76135", "مرکز", "کرمان · Kerman", "استان کرمان", "Irã", 30.2839, 57.0834, "Complexo Ganjali Khan", "Kerman"],
    ["خیابان معلم", "41546", "مرکز", "رشت · Rasht", "استان گیلان", "Irã", 37.2808, 49.5832, "Praça da Prefeitura (Mar Cáspio)", "Rasht"],
    ["میدان بوعلی", "65156", "مرکز", "همدان · Hamedan", "استان همدان", "Irã", 34.7982, 48.5146, "Mausoléu de Avicena", "Hamadan"],
    ["خیابان رودکی Rudaki Ave", "734025", "مرکز", "دوشنبه · Dushanbe", "Dushanbe", "Tajiquistão", 38.5731, 68.7864, "Parque Rudaki", "Dushanbe"],
    ["خیابان رجستان Registan St", "140101", "مرکز تاریخی", "سمرقند · Samarcanda", "Samarqand", "Uzbequistão", 39.6548, 66.9757, "Praça Registan & Observatório Ulugh Beg", "Registan"],
    ["خیابان لب حوض Lyabi-Hauz", "200100", "شهر کهنه", "بخارا · Bukhara", "Buxoro", "Uzbequistão", 39.7734, 64.4207, "Centro Histórico de Bukhara", "Bukhara"],
    ["جاده تخت جمشید", "73715", "مرودشت", "تخت جمشید · Persépolis", "استان فارس", "Irã", 29.9352, 52.8914, "Sítio Histórico de Persépolis", "Persepolis"],
    ["میدان آزادی", "13919", "منطقه ۹", "تهران · Teerã", "استان تهران", "Irã", 35.6997, 51.338, "Torre Azadi", "Azadi_Tower"],
  ]),
  ar: hydrate("ar", [
    ["شارع المعز لدين الله Al-Muizz St", "11511", "القاهرة التاريخية", "القاهرة · Cairo", "محافظة القاهرة", "Egito", 30.0504, 31.2615, "Khan el-Khalili & Cairo Histórico", "Al-Mu%27izz_Street"],
    ["طريق الكورنيش Corniche", "21526", "الشاطبي", "الإسكندرية · Alexandria", "الإسكندرية", "Egito", 31.2089, 29.9092, "Bibliotheca Alexandrina", "Alexandria"],
    ["شارع الرينبو Rainbow St", "11183", "جبل عمّان", "عمّان · Amã", "محافظة العاصمة", "Jordânia", 31.951, 35.9255, "Jabal Amman & Cidadela", "Amman"],
    ["شارع الحمراء Hamra St", "1103", "الحمراء", "بيروت · Beirute", "محافظة بيروت", "Líbano", 33.8965, 35.4823, "Hamra & Corniche", "Beirut"],
    ["طالعة الكبيرة Talaa Kebira", "30110", "المدينة القديمة", "فاس · Fez", "فاس-مكناس", "Marrocos", 34.0631, -4.9776, "Medina de Fez & Al-Qarawiyyin", "Fes_el-Bali"],
    ["ساحة جامع الفنا Jemaa el-Fnaa", "40000", "المدينة", "مراكش · Marrakech", "مراكش-آسفي", "Marrocos", 31.6258, -7.9891, "Medina & Koutoubia", "Jemaa_el-Fnaa"],
    ["شارع محمد الخامس", "20250", "سيدي بليوط", "الدار البيضاء · Casablanca", "الدار البيضاء-سطات", "Marrocos", 33.5928, -7.6192, "Praça Mohammed V", "Casablanca"],
    ["شارع الحبيب بورقيبة", "1001", "باب البحر", "تونس · Túnis", "ولاية تونس", "Tunísia", 36.8, 10.1815, "Medina de Túnis", "Tunis"],
    ["كورنيش مطرح Mutrah Corniche", "114", "مطرح", "مسقط · Mascate", "محافظة مسقط", "Omã", 23.6213, 58.5675, "Souq de Mutrah", "Muscat"],
    ["بوليفارد الشيخ محمد بن راشد", "00000", "وسط مدينة دبي", "دبي · Dubai", "إمارة دبي", "EAU", 25.1972, 55.2744, "Centro de Dubai & Museu do Futuro", "Downtown_Dubai"],
    ["سوق واقف Souq Waqif", "00000", "الجسرة", "الدوحة · Doha", "البلدية الدوحة", "Catar", 25.2882, 51.5332, "Souq Waqif & Museu de Arte Islâmica", "Souq_Waqif"],
    ["شارع الأمير محمد بن عبدالعزيز", "12241", "العليا", "الرياض · Riad", "منطقة الرياض", "Arábia Saudita", 24.696, 46.6873, "Centro Histórico & Olaya", "Riyadh"],
    ["البتراء الطريق السياحي", "71810", "وادي موسى", "البتراء · Petra", "محافظة معان", "Jordânia", 30.3285, 35.4444, "Siq & Al-Khazneh", "Petra"],
    ["كورنيش النيل", "85951", "الأقصر", "الأقصر · Luxor", "محافظة الأقصر", "Egito", 25.6995, 32.639, "Templo de Luxor & Karnak", "Luxor"],
    ["شارع الكورنيش", "10000", "الرباط", "الرباط · Rabat", "الرباط-سلا-القنيطرة", "Marrocos", 34.0209, -6.8416, "Kasbah dos Oudaias", "Rabat"],
  ]),
  el: hydrate("el", [
    ["Οδός Αδριανού, 42", "105 56", "Πλάκα · Plaka", "Αθήνα · Atenas", "Αττική", "Grécia", 37.9749, 23.7279, "Acrópole & Plaka", "Acropolis_of_Athens"],
    ["Λόφος Νυμφών", "118 10", "Θησείο · Thissio", "Αθήνα · Atenas", "Αττική", "Grécia", 37.9733, 23.7183, "Observatório Nacional de Atenas", "National_Observatory_of_Athens"],
    ["Οδός Βασιλέων Παύλου & Φρειδερίκης", "330 54", "Δελφοί", "Δελφοί · Delfos", "Στερεά Ελλάδα", "Grécia", 38.4824, 22.501, "Santuário de Apolo em Delfos", "Delphi"],
    ["Λεωφόρος Νίκης", "546 21", "Παραλία · Orla", "Θεσσαλονίκη · Tessalônica", "Κεντρική Μακεδονία", "Grécia", 40.6264, 22.9484, "Torre Branca & Golfo Termaico", "White_Tower_of_Thessaloniki"],
    ["Οδός Τρικάλων", "422 00", "Καλαμπάκα", "Μετέωρα · Meteora", "Θεσσαλία", "Grécia", 39.7217, 21.6306, "Mosteiros de Meteora", "Meteora"],
    ["Πλατεία Γεωργίου Α'", "262 21", "Κέντρο", "Πάτρα · Patras", "Δυτική Ελλάδα", "Grécia", 38.2466, 21.7346, "Praça Georgiou & Ponte Rio–Antirrio", "Patras"],
    ["Πλατεία Συντάγματος", "211 00", "Παλιά Πόλη", "Ναύπλιο · Nafplio", "Πελοπόννησος", "Grécia", 37.566, 22.7964, "Fortaleza de Palamidi & Centro Histórico", "Nafplio"],
    ["Οδός Πραξιτέλη Κονδύλη", "270 65", "Αρχαία Ολυμπία", "Ολυμπία · Olímpia", "Δυτική Ελλάδα", "Grécia", 37.6384, 21.63, "Sítio Arqueológico de Olímpia", "Olympia,_Greece"],
    ["Οδός 25ης Αυγούστου", "712 02", "Παλιό Λιμάνι", "Ηράκλειο · Heraclião", "Κρήτη · Creta", "Grécia", 35.3404, 25.1342, "Porto Veneziano & Cnossos", "Heraklion"],
    ["Ακτή Τομπάζη", "731 32", "Παλιό Λιμάνι", "Χανιά · Chania", "Κρήτη · Creta", "Grécia", 35.5178, 24.0182, "Farol Veneziano de Chania", "Chania"],
    ["Οδός Νικολάου Νομικού", "847 00", "Φηρά · Fira", "Σαντορίνη · Santorini", "Νότιο Αιγαίο", "Grécia", 36.4166, 25.4324, "Caldeira de Santorini & Oia", "Santorini"],
    ["Οδός Ιπποτών", "851 00", "Μεσαιωνική Πόλη", "Ρόδος · Rodes", "Νότιο Αιγαίο", "Grécia", 36.445, 28.2255, "Rua dos Cavaleiros & Cidade Medieval", "Rhodes_(city)"],
    ["Λιστόν · Σπιανάδα", "491 00", "Παλιά Πόλη", "Κέρκυρα · Corfu", "Ιόνια Νησιά", "Grécia", 39.6238, 19.9232, "Liston & Praça Spianada", "Corfu_(city)"],
    ["Οδός Αβέρωφ", "452 21", "Κάστρο", "Ιωάννινα · Ioannina", "Ήπειρος · Épiro", "Grécia", 39.6716, 20.8615, "Castelo de Ioannina & Lago Pamvotida", "Ioannina"],
    ["Οδός Λήδρας · Ledra St", "1011", "Παλιά Λευκωσία", "Λευκωσία · Nicósia", "Επαρχία Λευκωσίας", "Chipre", 35.1725, 33.3612, "Rua Ledra & Muralhas Venezianas", "Nicosia"],
  ]),
};

export function getIslandGeo(lang: LangCode, islandNum: number): IslandGeoSpot {
  const list = GEO_BY_LANG[lang] ?? GEO_BY_LANG.fr;
  return list[Math.min(Math.max(islandNum, 1), list.length) - 1];
}

export function getAllGeoSpots(lang: LangCode): IslandGeoSpot[] {
  return GEO_BY_LANG[lang] ?? GEO_BY_LANG.fr;
}
