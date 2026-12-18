# RUMO · Odisseia das Ilhas — 15 Ilhas × 6 Dias (90 Sessões · 10 Idiomas)

Aplicativo web **offline-first** (100% no navegador via `localStorage`, com servidor Node.js pronto para Google Cloud Run) atualizado integralmente para as diretrizes oficiais da **Matriz Multilíngue das Ilhas Linguísticas** (`metodologia_idiomas.md` + `Language_Odyssey_Interactive_UI_Spec_LLM.md`).

## Idiomas e Projetos Oficiais

| Idioma | Projeto Oficial | Método | Nível |
|---|---|---|---|
| 🇫🇷 Francês | **L’Archipel Francophone** | *Les Îles linguistiques* | A1 → A2 |
| 🇩🇪 Alemão | **Die deutsche Sprachodyssee** | *Die Sprachinseln* | A1 → A2 |
| 🇬🇧 Inglês | **The English Odyssey** | *Language Islands* | B1 → B2 |
| 🇪🇸 Espanhol | **La Odisea hispanohablante** | *Las Islas Lingüísticas* | A1 → A2 |
| 🇮🇹 Italiano | **L’Odissea italiana** | *L’Arcipelago italofono* | A1 → A2 |
| 🇨🇳 Mandarim | **汉语之旅 — A Odisseia do Mandarim** | *语言岛* | A1 → A2 |
| 🇷🇺 Russo | **Русская одиссея — A Odisseia Russa** | *Языковые острова* | A1 → A2 |
| 🇯🇵 Japonês | **日本語の旅 — A Odisseia Japonesa** | *言語の島* | A1 → A2 |
| 🇮🇷 Farsi | **سفر فارسی — A Odisseia Persa** | *جزایر زبانی* | A1 → A2 |
| 🇸🇦 Árabe | **الرحلة العربية — A Odisseia Árabe** | *الجزر اللغوية* | A1 → A2 |

---

## Principais Diretrizes Implementadas

1. **Estrutura Curricular Oficial (`15 Ilhas × 6 Dias = 90 Sessões`):**
   - Organizado nas **3 Fases** (*I — Fundações*, *II — Vida Cotidiana*, *III — Descoberta do Mundo*), com **600 pares bilíngues oficiais** (`40/ilha`, `8/dia` nos dias 1–5) e **IDs globais contínuos** (`FR-001..600`, `DE-001..600`, `EN-001..600`, `ES-001..600`, `IT-001..600`, `ZH-001..600`, `RU-001..600`, etc.).
   - Ritmo diário de 6 etapas por ilha: **Exploration → Construction → Interaction → Expansion → Connexion → Immersion** (avaliação e carimbo no passaporte no Dia 6).
   - Inclui os pares oficiais reais publicados nos CSVs de referência (Francês Dias 1–5, Inglês Dias 1–3, Alemão/Espanhol/Italiano/Mandarim/Russo Dias 1–2).

2. **Elenco Canônico Estritamente `31+` (> 30 anos):**
   - Todos os 60 personagens distribuídos nos 10 idiomas têm entre **32 e 42 anos**, com profissões adultas realistas, citações bilíngues e coordenadas **WGS84** de origem.

3. **Atlas Cartográfico Real OpenStreetMap em 4 Escalas (`EPSG:3857`):**
   - Projeção Web Mercator com *tiles* reais do OpenStreetMap (`© OpenStreetMap contributors • ODbL`), barra de escala métrica, seta Norte, marcadores clicáveis e hierarquia administrativa completa (`Rua → Bairro → Cidade → Estado/Região → País`) nas 4 escalas obrigatórias (`z=17`, `z=13`, `z=8`, `z=4–5` com o elenco `31+`).
   - Disponível na aba **Atlas 4×** e embutido diretamente nas sessões diárias (**Map Day**), com fallback vetorial automático em modo offline.

4. **Caderno Interativo (`Language_Odyssey_Interactive_UI_Spec_LLM.md`):**
   - **4 KPIs em tempo real** (Pontuação Oficial, Unidades Fechadas, Pendências Abertas e Fila de Revisão → Próxima Aula).
   - **Trava absoluta em `Conferir preenchidos`:** permanece `disabled` até 100% dos campos preenchidos (ou `minWords` na redação) e torna a unidade **imutável** após a conferência.
   - **Motor de correção contrastiva (`PT-BR → Idioma`):** aceita variantes naturais válidas (`✓ Aceitável / Variante (+1)`) e alerta interferências clássicas de falantes de português brasileiro.
   - **Propriedade do erro + Bloco R automático:** erros recebem `0 pt` na aula original e entram em `fila_erros_para_proxima_aula`, gerando automaticamente a unidade **Bloco R** na aula seguinte.
   - **Sincronização entre abas (`localStorage` + evento `storage`)** e exportação do **Boletim YAML (`sync_caderno_interativo`)**.

5. **Flashcards Bidirecionais & Exportação Anki CSV Oficial (`;`):**
   - Alternância `Idioma → PT-BR` / `PT-BR → Idioma` e controle de leitura na frente (`OFF` por padrão em scripts não-latinos).
   - Exportação no padrão oficial `#separator:Semicolon` (`#columns:<Idioma>;Português;Tags`, e 4 colunas com `Pinyin` para Mandarim).

---

## Como Rodar Localmente

```bash
npm install
npm run dev       # desenvolvimento (Vite)
npm run typecheck # verificação TypeScript
npm run build     # gera dist/
npm start         # servidor Node.js compatível com Cloud Run (http://localhost:8080)
```

> No **Google Cloud Run**, `npm start` executa `node server.js` ouvindo automaticamente em `process.env.PORT` (`0.0.0.0` quando `K_SERVICE` estiver definido), sem necessidade de `Dockerfile`.
