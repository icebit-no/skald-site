import type { Lang } from './languages';

// Every text a visitor reads, in nynorsk and in bokmål with the same keys. The hero's words are Skald's
// docs/design.md, section Site, as the hero sketch has them in both languages.

// Thomas's own note, as he wrote it in nynorsk: both pages show it in his words, the bokmål page too, marked as
// nynorsk. Plain paragraphs, one string each, and his signature under them. The section is not shown while
// `paragraphs` is empty.
const thomasNote = {
  lang: 'nn' as Lang,
  paragraphs: [
    'Skald vart til for å løyse mitt eige behov, å tolke nynorsk tale med diverse innslag av utviklar-engelsk til tekst så riktig som mogleg. På tvers av alle plattformane eg er på i dag (macOS, Windows, Linux), med minst mogleg oppsett og knot, og 100% lokalt.',
    'I starten testa eg ut forskjellige applikasjonar, plugins og diverse. Der er fleire gode alternativ, men mange er knotete å sette opp, fungerer berre på ein plattform, eller klarer ikkje å forstå mi personlege blanding av nynorsk og utviklar-engelsk.',
    'Undervegs så oppdaga eg talemodellane til Nasjonalbiblioteket, og dei gav gode resultat til mitt bruk. Nasjonalbiblioteket AI Lab jobbar aktivt med desse modellane, og det vert spennande å følge med på arbeidet deira framover.',
    'Skald er laga 100% med AI (Claude Code), og talemodellane kjem frå Nasjonalbiblioteket AI Lab og Klang.',
    'Skald er gratis og blir verande gratis.',
  ],
  signature: 'Helsing Thomas',
};
const nn = {
  title: 'Skald – norsk diktering og tale til tekst med lokal AI',
  description:
    'Gratis tale til tekst på norsk for Mac, Windows og Linux. Hald inne ein tast, snakk, slepp: teksten blir sett inn der markøren er. Lokal AI, nynorsk eller bokmål.',
  languageNav: 'Språk',

  kicker: 'Norsk diktering som køyrer på di eiga maskin',
  tag1: 'Du snakkar.',
  tag2: 'Skalden skriv.',
  sub: 'Hald inne ein tast, snakk, slepp. Teksten står der markøren er. Gratis og open kjeldekode.',
  scene:
    'Linosnitt: eit langskip med råsegl og skjold langs ripa på ein mørk fjord. Skalden står i stamnen, og røysta hans stig opp, blir til nordlys og endar som ei rad med runer.',
  skaldFor: (system: string) => `Skald for ${system}`,
  firstReleaseComing: 'Første versjon kjem snart',
  downloadVersion: (version: string) => `Last ned versjon ${version}`,
  versionOnGitHub: (version: string) => `Versjon ${version} på GitHub`,
  versionWithLine: (version: string) => `Versjon ${version}, med éi linje i terminalen`,
  sourceOnGitHub: 'Kjeldekode på GitHub',

  pointsHeading: 'Kva Skald gjer',
  // The point about Norwegian quotes the two numbers src/models.ts has from the National Library's paper; a test
  // checks that they are the same. `linked` is the sentence that links to the National Library's AI lab.
  points: {
    local: {
      heading: 'Alt blir på maskina',
      text: 'Talemodellen transkriberer talen på di eiga maskin, og lyden og teksten blir verande der. Ingenting går til skya: ingen skyteneste, inga sporing. Nettet blir brukt berre til å laste ned talemodellen og til å sjå etter og hente nye versjonar av Skald. Ingenting du seier, går ut av maskina. Når talemodellen er lasta ned, verkar Skald heilt utan nett.',
    },
    norwegian: {
      heading: 'God på norsk',
      linked: 'Skald skriv nynorsk eller bokmål med AI-talemodellane til Nasjonalbiblioteket',
      text: ', trena på norsk tale frå NRK, Stortinget og lydbøker. I Nasjonalbiblioteket si måling gjer NB-Whisper Large 6,6 feil per 100 ord på norsk. Whisper large-v3 frå OpenAI gjer 10,4 i same måling.',
      seeModels: 'Sjå målingane',
    },
    systems: {
      heading: 'Mac, Windows og Linux',
      text: 'Skald er laga for macOS, Windows og Linux, og kan sjå ut som resten av maskina: Liquid Glass på macOS 26, akryl på Windows 11 og temaet ditt på Omarchy.',
    },
  },
  systemsAlt:
    'Bilete delt i tre med skrå liner: Skald nedst på skjermen i macOS, i Windows 11 og i Omarchy, kvar stad i utsjånaden til systemet.',
  systemsCaption:
    'Temaet System på kvart system: ein kapsel i Liquid Glass på macOS 26, eit flyout-vindauge i akryl på Windows 11 og ein boks i temaet ditt på Omarchy.',
  // The themes are the five Skald comes with (docs/design.md in icebit-no/skald, Overlay).
  themesText:
    'Skald kan sjå ut som systemet ditt, anten det er macOS, Windows eller Omarchy, eller som eitt av temaa som følgjer med.',

  howHeading: 'Slik verkar det',
  howIntro: 'Tale til tekst med éin tast: hald han inne, snakk og slepp. Teksten blir sett inn der markøren er.',
  howSteps: [
    { heading: 'Hald inne tasten', text: 'Skald kjem fram nedst på skjermen.' },
    { heading: 'Snakk', text: 'Du ser tida og lyden medan du snakkar.' },
    { heading: 'Slepp', text: 'Talemodellen skriv, på di eiga maskin.' },
    { heading: 'Teksten står der', text: 'Han blir sett inn der markøren er.' },
  ],
  // The words in the drawn scene: the text field's, what is said, and Skald's own hint and «rister …», which the
  // app writes the same way in this language (docs/design.md in icebit-no/skald, Overlay).
  howScene: {
    greeting: 'Hei Kari,',
    sentence: 'Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.',
    youSay: 'Du seier',
    letGo: 'slepp',
    carving: 'rister …',
    alt: 'Teikning: Du held inne ein tast, og Skald, ein pinne av mørk eik, kjem fram under eit tekstfelt som byrjar med «Hei Kari,». Medan du snakkar, viser pinnen ein raud prikk, tida og lydstolpar. Når du slepp, går ein meissel over stolpane, som blir til runer, og setninga «Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.» står i tekstfeltet der markøren var.',
  },

  modelsHeading: 'Talemodellane',
  modelsIntro:
    'NB-Whisper er AI-modellen Whisper frå OpenAI, trena vidare av Nasjonalbiblioteket på norsk tale. Skald brukar NB-Whisper Large som standard. NB-ASR Bokfink og Nordlyd 1.7B, dei nyaste modellane til Nasjonalbiblioteket, og Pianissimo frå Klang kan du velje i staden.',
  // Skald's own measurement of the models it offers, drawn above the paper's table and never on its scale.
  ownCaption: 'Tid og feil på nynorsk for modellane i Skald. Lågare og lenger til venstre er betre.',
  ownErrorsAxis: 'feil per 100 ord',
  ownTimeAxis: 'sekund for 10 s tale',
  ownPoint: (name: string, errors: string, time: string, size: string) =>
    `${name}: ${errors} feil per 100 ord, ${time} for 10 s tale, ${size} å laste ned`,
  ownNote:
    'Skald si eiga måling, ikkje Nasjonalbiblioteket si: Thomas las 60 nynorske setningar med tre mikrofonar (USB, innebygd og om lag 1 m unna), 180 opptak og 1 893 ord, og Skald skreiv dei med kvar modell på ein Mac med M4 Pro og 48 GB minne, 15. desember 2026. Tida er kor lenge modellen arbeider med ti sekund tale, storleiken er fila Skald lastar ned. Tala kan ikkje samanliknast med FLEURS-tala under.',
  ownNoteLink: 'Målinga i Skald',
  modelsCaption: 'Feil per 100 ord på FLEURS, lågare er betre',
  modelColumn: 'Modell',
  errorsColumn: 'Feil per 100 ord',
  madeBy: 'Laga av',
  modelBadges: { default: 'Standard', beta: 'Beta' },
  notMeasuredYet: 'Ikkje målt på same måten enno',
  modelsNoteBefore: 'Tala er frå',
  modelsNotePaper: 'artikkelen til Nasjonalbiblioteket om NB-Whisper',
  modelsNoteAfter:
    ', målte på same måten for kvar modell på FLEURS, ei open samling med opplesne setningar. Bokfink, Nordlyd og Pianissimo er ikkje målte på FLEURS, så dei står utan stolpe til dei er målte på same måten.',
  creditNationalLibrary: 'NB-Whisper, Bokfink og Nordlyd er laga av',
  creditKlang: 'og delte under Apache 2.0-lisensen. Pianissimo er laga av',
  creditKlangLicence: 'og delt under',
  creditAfter:
    '. Skald lastar ned modellen frå Hugging Face første gongen appen startar.',

  agentsHeading: 'For AI-agentar',
  agentsIntroBefore: 'Alt du kan stille inn i Skald, kan ein agent stille inn med kommandoen',
  agentsIntroAfter:
    ': rettingar, «Kenningar», mikrofonar, talemodell og innstillingar. Kvar kommando svarar med JSON når han får',
  agentsYouSay: 'Du skriv:',
  agentsExchange: 'Skald skreiv «Rosen borg», det skal vere «Rosenborg».',
  agentsAgentRuns: 'Agenten køyrer:',
  agentsSkillAfter: 'legg inn ein skill for Claude Code som lærer agenten kommandoane, og',
  agentsMcpAfter: 'gir dei same kommandoane som MCP-verktøy.',
  commandsCaption: 'Kommandoane',
  commands: [
    ['skald last, skald history', 'Den siste teksten, eller dei fem siste'],
    ['skald fix list|add|remove', 'Rettingar'],
    ['skald vocab list|add|remove|sentence', '«Kenningar», og setninga dei opnar med'],
    ['skald config get|set', 'Tasten, bokmål eller nynorsk, temaet, lydar og meir'],
    ['skald mic list|use|order', 'Mikrofonane og rekkjefølgja deira'],
    ['skald model list|use', 'Talemodellane, og kva for nokre som er lasta ned'],
    ['skald transcribe <fil.wav>', 'Gjer ei lydfil om til tekst, så agenten kan prøve ei retting'],
    ['skald bench <mappe>', 'Køyr eit testsett gjennom oppsetta og tel feila'],
    ['skald skill install|uninstall', 'Legg inn eller tek ut skillen for Claude'],
    ['skald mcp', 'Dei same kommandoane som MCP-verktøy'],
  ],

  noteHeading: 'Om Skald',
  note: thomasNote,
  noteCarvingAlt: 'Helleristning: ein mann med hammar og meissel høgg ei rune i ein stein.',
  noteCoffee: 'Spander ein kaffi',

  // «Spørsmål og svar»: each answer says only what Skald's docs/design.md and this page already say. Search engines get
  // the same questions as FAQPage data (src/seo.ts).
  faqHeading: 'Spørsmål og svar',
  faq: [
    {
      question: 'Kostar Skald noko?',
      answer:
        'Nei. Skald er gratis og open kjeldekode under MIT-lisensen, og talemodellane er òg gratis: dei frå Nasjonalbiblioteket er delte under Apache 2.0-lisensen, og Pianissimo frå Klang under CC BY 4.0.',
    },
    {
      question: 'Verkar Skald utan nett?',
      answer:
        'Ja, når talemodellen er lasta ned. Skald lastar han ned frå Hugging Face første gongen appen startar. Etter det blir nettet brukt berre til å sjå etter og hente nye versjonar av Skald. Ingenting du seier, går ut av maskina.',
    },
    {
      question: 'Kan Skald skrive nynorsk?',
      answer:
        'Ja. Under «Skriftspråk» vel du bokmål eller nynorsk, og Skald skriv teksten på det skriftspråket. Menyen og vindauga følgjer same valet.',
    },
    {
      question: 'Kva for maskiner verkar Skald på?',
      answer:
        'Mac med Apple Silicon, Windows, og Linux med Wayland, først og fremst Hyprland. Talemodellen reknar på skjermkortet, med Metal på Mac og Vulkan på Windows og Linux. Utan Vulkan-drivar reknar han på prosessoren og brukar lengre tid.',
    },
    {
      question: 'Kva for talemodell brukar Skald?',
      answer:
        'NB-Whisper Large frå Nasjonalbiblioteket, som standard. NB-ASR Bokfink og Nordlyd 1.7B, dei nyaste modellane til Nasjonalbiblioteket, og Pianissimo frå Klang kan du velje i staden under Talemodell i innstillingane.',
    },
    {
      question: 'Kan eg rette ord som Skald skriv feil?',
      answer:
        'Ja. Ei retting byter ut ord modellen høyrer rett, men skriv feil, til dømes «Post gres SQL» med «PostgreSQL». I «Kenningar» skriv du namn og ord som modellen skal kjenne att. Begge står under Talemodell i innstillingane, og ein AI-agent kan stille dei inn for deg.',
    },
  ],

  installHeading: 'Installer',
  installNotYet: 'Første versjon er ikkje ute enno. Han kjem snart, og då verkar kommandoane under.',
  installLater: 'Pakkane som er merkte «kjem seinare», er ikkje klare enno.',
  installFollow: 'Følg med på GitHub',
  later: 'kjem seinare',
  withTool: (tool: string) => `Med ${tool}:`,
  orWithTool: (tool: string) => `Eller med ${tool}:`,
  fromAur: 'Frå AUR:',
  orFromAur: 'Eller frå AUR:',
  download: 'Last ned:',
  orDownload: 'Eller last ned:',
  forAppleSilicon: 'for Mac med Apple Silicon',
  dragToApplications: 'Opne fila og dra Skald til Applications.',
  runSetup:
    'Køyr fila. Ho installerer Skald for deg utan å spørje etter administrator. Fila er ikkje signert enno, så Windows åtvarar: vel «Meir informasjon» og så «Køyr likevel».',
  withLine: 'Med éi linje i terminalen:',
  scriptNote: 'Skriptet legg Skald i ~/.local hos deg og sjekkar signaturen på nedlastinga. Derifrå oppdaterer Skald seg sjølv.',
  readScript: 'Les skriptet',
  unpackToLocal: 'Pakk ut fila og kopier det som ligg i usr/, til ~/.local, så oppdaterer Skald seg sjølv.',
  copy: 'Kopier',
  copied: 'Kopiert',
  orBuild: 'Eller bygg Skald frå kjeldekoden.',
  // The address and the link to a new issue stand between these words.
  feedbackAsk: 'Fann du ein feil, eller saknar du noko? Skriv til',
  feedbackOr: 'eller',
  feedbackIssue: 'opne ei sak på GitHub',

  sagaHeading: 'Sagaen',
  sagaNone: 'Ingen versjonar enno. Den første kjem snart.',
  sagaAllOnGitHub: 'Versjonane på GitHub',
  sagaReadOnGitHub: 'Les på GitHub',
  // The fold under the newest releases, which opens to show the older ones.
  sagaOlder: (count: number) => (count === 1 ? '1 eldre versjon' : `${count} eldre versjonar`),

  footerFree: 'Skald er gratis og open kjeldekode under MIT-lisensen.',
  footerSkaldSource: 'Kjeldekoden til Skald',
  footerSiteSource: 'Kjeldekoden til denne sida',
  footerFeedback: 'Tilbakemelding til skald@icebit.no',
  footerModels: 'Talemodellar frå Nasjonalbiblioteket (Apache 2.0) og Klang (CC BY 4.0).',
  footerFonts: 'Skrifter: Eczar, Alegreya Sans, Noto Sans Runic og IBM Plex Mono (SIL Open Font License).',
  footerNoTracking: 'Ingen sporing, ingen informasjonskapslar.',

  // «Nedlastingar»: the open page at /stats, not linked from the site. The download counts come from GitHub, and the
  // history from downloads.json on the site-data branch; both are public. «starta» and «oppdatert» take the dates the
  // page is drawn with.
  statsTitle: 'Nedlastingar – Skald',
  statsDescription:
    'Kor mange gonger Skald er lasta ned frå GitHub, over tid og per system. Opne tal, oppdaterte kvar dag.',
  statsHeading: 'Nedlastingar',
  statsIntro:
    'Kor mange gonger filene til Skald er lasta ned frå GitHub. Tala er opne og kjem rett frå GitHub, og blir oppdaterte ein gong i døgnet.',
  statsTotalLabel: 'nedlastingar totalt',
  statsNone: 'Ingen nedlastingar enno.',
  statsChartCaption: 'Nedlastingar totalt over tid',
  statsChartAria: (total: string, from: string, to: string) =>
    `Graf over nedlastingar totalt: ${total} den ${to}, frå ${from}.`,
  statsGathering: 'Grafen samlar data frå i dag og fyllest etter kvart.',
  statsAxisDownloads: 'nedlastingar',
  statsPerVersionHeading: 'Per versjon',
  statsVersionColumn: 'Versjon',
  statsPublishedColumn: 'Gitt ut',
  statsDownloadsColumn: 'Nedlastingar',
  statsStarted: (date: string) => `Historikken starta ${date}.`,
  statsUpdated: (date: string) => `Oppdatert ${date}.`,
  statsCountNote:
    'Tala tel filer, ikkje personar: lastar du ned på nytt eller på fleire system, tel kvar gong, og nedlastingar frå maskiner og mellomlager tel òg med. Berre nedlastingar frå GitHub er med – byggjer du Skald sjølv, syner det ikkje her.',
  statsSourceBefore: 'Tala kjem rett frå',
  statsSourceReleases: 'versjonane på GitHub',
  statsSourceMiddle: ', og',
  statsSourceHistory: 'historikken',
  statsSourceAfter: 'ligg ope.',

  notFoundTitle: 'Fann ikkje sida',
  notFoundText: 'Adressa finst ikkje på skald.icebit.app.',
  notFoundHome: 'Til framsida',
};

type Texts = typeof nn;

const nb: Texts = {
  title: 'Skald – norsk diktering og tale til tekst med lokal AI',
  description:
    'Gratis tale til tekst på norsk for Mac, Windows og Linux. Hold inne en tast, snakk, slipp: teksten settes inn der markøren er. Lokal AI, nynorsk eller bokmål.',
  languageNav: 'Språk',

  kicker: 'Norsk diktering som kjører på din egen maskin',
  tag1: 'Du snakker.',
  tag2: 'Skalden skriver.',
  sub: 'Hold inne en tast, snakk, slipp. Teksten står der markøren er. Gratis og åpen kildekode.',
  scene:
    'Linosnitt: et langskip med råseil og skjold langs ripa på en mørk fjord. Skalden står i stavnen, og stemmen hans stiger opp, blir til nordlys og ender som en rad med runer.',
  skaldFor: (system: string) => `Skald for ${system}`,
  firstReleaseComing: 'Første versjon kommer snart',
  downloadVersion: (version: string) => `Last ned versjon ${version}`,
  versionOnGitHub: (version: string) => `Versjon ${version} på GitHub`,
  versionWithLine: (version: string) => `Versjon ${version}, med én linje i terminalen`,
  sourceOnGitHub: 'Kildekode på GitHub',

  pointsHeading: 'Hva Skald gjør',
  // See nn.points.
  points: {
    local: {
      heading: 'Alt blir på maskinen',
      text: 'Talemodellen transkriberer talen på din egen maskin, og lyden og teksten blir der. Ingenting går til skyen: ingen skytjeneste, ingen sporing. Nettet brukes bare til å laste ned talemodellen og til å se etter og hente nye versjoner av Skald. Ingenting du sier, går ut av maskinen. Når talemodellen er lastet ned, virker Skald helt uten nett.',
    },
    norwegian: {
      heading: 'God på norsk',
      linked: 'Skald skriver nynorsk eller bokmål med AI-talemodellene til Nasjonalbiblioteket',
      text: ', trent på norsk tale fra NRK, Stortinget og lydbøker. I Nasjonalbibliotekets måling gjør NB-Whisper Large 6,6 feil per 100 ord på norsk. Whisper large-v3 fra OpenAI gjør 10,4 i samme måling.',
      seeModels: 'Se målingene',
    },
    systems: {
      heading: 'Mac, Windows og Linux',
      text: 'Skald er laget for macOS, Windows og Linux, og kan se ut som resten av maskinen: Liquid Glass på macOS 26, akryl på Windows 11 og temaet ditt på Omarchy.',
    },
  },
  systemsAlt:
    'Bilde delt i tre med skrå linjer: Skald nederst på skjermen i macOS, i Windows 11 og i Omarchy, hvert sted i systemets utseende.',
  systemsCaption:
    'Temaet System på hvert system: en kapsel i Liquid Glass på macOS 26, et flyout-vindu i akryl på Windows 11 og en boks i temaet ditt på Omarchy.',
  themesText:
    'Skald kan se ut som systemet ditt, enten det er macOS, Windows eller Omarchy, eller som et av temaene som følger med.',

  howHeading: 'Slik virker det',
  howIntro: 'Tale til tekst med én tast: hold den inne, snakk og slipp. Teksten settes inn der markøren er.',
  howSteps: [
    { heading: 'Hold inne tasten', text: 'Skald kommer fram nederst på skjermen.' },
    { heading: 'Snakk', text: 'Du ser tiden og lyden mens du snakker.' },
    { heading: 'Slipp', text: 'Talemodellen skriver, på din egen maskin.' },
    { heading: 'Teksten står der', text: 'Den settes inn der markøren er.' },
  ],
  howScene: {
    greeting: 'Hei Kari,',
    sentence: 'Kan du sende meg notatene fra møtet i går? Jeg ser på dem før lunsj.',
    youSay: 'Du sier',
    letGo: 'slipp',
    carving: 'rister …',
    alt: 'Tegning: Du holder inne en tast, og Skald, en pinne av mørk eik, kommer fram under et tekstfelt som begynner med «Hei Kari,». Mens du snakker, viser pinnen en rød prikk, tiden og lydstolper. Når du slipper, går en meisel over stolpene, som blir til runer, og setningen «Kan du sende meg notatene fra møtet i går? Jeg ser på dem før lunsj.» står i tekstfeltet der markøren var.',
  },

  modelsHeading: 'Talemodellene',
  modelsIntro:
    'NB-Whisper er AI-modellen Whisper fra OpenAI, trent videre av Nasjonalbiblioteket på norsk tale. Skald bruker NB-Whisper Large som standard. NB-ASR Bokfink og Nordlyd 1.7B, Nasjonalbibliotekets nyeste modeller, og Pianissimo fra Klang kan du velge i stedet.',
  ownCaption: 'Tid og feil på nynorsk for modellene i Skald. Lavere og lenger til venstre er bedre.',
  ownErrorsAxis: 'feil per 100 ord',
  ownTimeAxis: 'sekunder for 10 s tale',
  ownPoint: (name: string, errors: string, time: string, size: string) =>
    `${name}: ${errors} feil per 100 ord, ${time} for 10 s tale, ${size} å laste ned`,
  ownNote:
    'Skalds egen måling, ikke Nasjonalbibliotekets: Thomas leste 60 nynorske setninger med tre mikrofoner (USB, innebygd og omtrent 1 m unna), 180 opptak og 1 893 ord, og Skald skrev dem med hver modell på en Mac med M4 Pro og 48 GB minne, 15. desember 2026. Tiden er hvor lenge modellen arbeider med ti sekunder tale, størrelsen er filen Skald laster ned. Tallene kan ikke sammenlignes med FLEURS-tallene under.',
  ownNoteLink: 'Målingen i Skald',
  modelsCaption: 'Feil per 100 ord på FLEURS, lavere er bedre',
  modelColumn: 'Modell',
  errorsColumn: 'Feil per 100 ord',
  madeBy: 'Laget av',
  modelBadges: { default: 'Standard', beta: 'Beta' },
  notMeasuredYet: 'Ikke målt på samme måte ennå',
  modelsNoteBefore: 'Tallene er fra',
  modelsNotePaper: 'Nasjonalbibliotekets artikkel om NB-Whisper',
  modelsNoteAfter:
    ', målt på samme måte for hver modell på FLEURS, en åpen samling med opplest tale. Bokfink, Nordlyd og Pianissimo er ikke målt på FLEURS, så de står uten stolpe til de er målt på samme måte.',
  creditNationalLibrary: 'NB-Whisper, Bokfink og Nordlyd er laget av',
  creditKlang: 'og delt under Apache 2.0-lisensen. Pianissimo er laget av',
  creditKlangLicence: 'og delt under',
  creditAfter:
    '. Skald laster ned modellen fra Hugging Face første gang appen starter.',

  agentsHeading: 'For AI-agenter',
  agentsIntroBefore: 'Alt du kan stille inn i Skald, kan en agent stille inn med kommandoen',
  agentsIntroAfter:
    ': rettinger, «Kenningar», mikrofoner, talemodell og innstillinger. Hver kommando svarer med JSON når den får',
  agentsYouSay: 'Du skriver:',
  agentsExchange: 'Skald skrev «Rosen borg», det skal være «Rosenborg».',
  agentsAgentRuns: 'Agenten kjører:',
  agentsSkillAfter: 'legger inn en skill for Claude Code som lærer agenten kommandoene, og',
  agentsMcpAfter: 'gir de samme kommandoene som MCP-verktøy.',
  commandsCaption: 'Kommandoene',
  commands: [
    ['skald last, skald history', 'Den siste teksten, eller de fem siste'],
    ['skald fix list|add|remove', 'Rettinger'],
    ['skald vocab list|add|remove|sentence', '«Kenningar», og setningen de åpner med'],
    ['skald config get|set', 'Tasten, bokmål eller nynorsk, temaet, lyder og mer'],
    ['skald mic list|use|order', 'Mikrofonene og rekkefølgen deres'],
    ['skald model list|use', 'Talemodellene, og hvilke som er lastet ned'],
    ['skald transcribe <fil.wav>', 'Gjør en lydfil om til tekst, så agenten kan prøve en retting'],
    ['skald bench <mappe>', 'Kjør et testsett gjennom oppsettene og tell feilene'],
    ['skald skill install|uninstall', 'Legger inn eller tar ut skillen for Claude'],
    ['skald mcp', 'De samme kommandoene som MCP-verktøy'],
  ],

  noteHeading: 'Om Skald',
  note: thomasNote,
  noteCarvingAlt: 'Helleristning: en mann med hammer og meisel hugger en rune i en stein.',
  noteCoffee: 'Spander en kaffi',

  faqHeading: 'Spørsmål og svar',
  faq: [
    {
      question: 'Koster Skald noe?',
      answer:
        'Nei. Skald er gratis og åpen kildekode under MIT-lisensen, og talemodellene er også gratis: de fra Nasjonalbiblioteket er delt under Apache 2.0-lisensen, og Pianissimo fra Klang under CC BY 4.0.',
    },
    {
      question: 'Virker Skald uten nett?',
      answer:
        'Ja, når talemodellen er lastet ned. Skald laster den ned fra Hugging Face første gang appen starter. Etter det brukes nettet bare til å se etter og hente nye versjoner av Skald. Ingenting du sier, går ut av maskinen.',
    },
    {
      question: 'Kan Skald skrive nynorsk?',
      answer:
        'Ja. Under «Skriftspråk» velger du bokmål eller nynorsk, og Skald skriver teksten på det skriftspråket. Menyen og vinduene følger samme valg.',
    },
    {
      question: 'Hvilke maskiner virker Skald på?',
      answer:
        'Mac med Apple Silicon, Windows, og Linux med Wayland, først og fremst Hyprland. Talemodellen regner på skjermkortet, med Metal på Mac og Vulkan på Windows og Linux. Uten Vulkan-driver regner den på prosessoren og bruker lengre tid.',
    },
    {
      question: 'Hvilken talemodell bruker Skald?',
      answer:
        'NB-Whisper Large fra Nasjonalbiblioteket, som standard. NB-ASR Bokfink og Nordlyd 1.7B, Nasjonalbibliotekets nyeste modeller, og Pianissimo fra Klang kan du velge i stedet under Talemodell i innstillingene.',
    },
    {
      question: 'Kan jeg rette ord som Skald skriver feil?',
      answer:
        'Ja. En retting bytter ut ord modellen hører riktig, men skriver feil, for eksempel «Post gres SQL» med «PostgreSQL». I «Kenningar» skriver du navn og ord som modellen skal kjenne igjen. Begge står under Talemodell i innstillingene, og en AI-agent kan stille dem inn for deg.',
    },
  ],

  installHeading: 'Installer',
  installNotYet: 'Første versjon er ikke ute ennå. Den kommer snart, og da virker kommandoene under.',
  installLater: 'Pakkene som er merket «kommer senere», er ikke klare ennå.',
  installFollow: 'Følg med på GitHub',
  later: 'kommer senere',
  withTool: (tool: string) => `Med ${tool}:`,
  orWithTool: (tool: string) => `Eller med ${tool}:`,
  fromAur: 'Fra AUR:',
  orFromAur: 'Eller fra AUR:',
  download: 'Last ned:',
  orDownload: 'Eller last ned:',
  forAppleSilicon: 'for Mac med Apple Silicon',
  dragToApplications: 'Åpne filen og dra Skald til Applications.',
  runSetup:
    'Kjør filen. Den installerer Skald for deg uten å spørre etter administrator. Filen er ikke signert ennå, så Windows advarer: velg «Mer informasjon» og så «Kjør likevel».',
  withLine: 'Med én linje i terminalen:',
  scriptNote: 'Skriptet legger Skald i ~/.local hos deg og sjekker signaturen på nedlastingen. Derfra oppdaterer Skald seg selv.',
  readScript: 'Les skriptet',
  unpackToLocal: 'Pakk ut filen og kopier det som ligger i usr/, til ~/.local, så oppdaterer Skald seg selv.',
  copy: 'Kopier',
  copied: 'Kopiert',
  orBuild: 'Eller bygg Skald fra kildekoden.',
  feedbackAsk: 'Fant du en feil, eller savner du noe? Skriv til',
  feedbackOr: 'eller',
  feedbackIssue: 'åpne en sak på GitHub',

  sagaHeading: 'Sagaen',
  sagaNone: 'Ingen versjoner ennå. Den første kommer snart.',
  sagaAllOnGitHub: 'Versjonene på GitHub',
  sagaReadOnGitHub: 'Les på GitHub',
  sagaOlder: (count: number) => (count === 1 ? '1 eldre versjon' : `${count} eldre versjoner`),

  footerFree: 'Skald er gratis og åpen kildekode under MIT-lisensen.',
  footerSkaldSource: 'Kildekoden til Skald',
  footerSiteSource: 'Kildekoden til denne siden',
  footerFeedback: 'Tilbakemelding til skald@icebit.no',
  footerModels: 'Talemodeller fra Nasjonalbiblioteket (Apache 2.0) og Klang (CC BY 4.0).',
  footerFonts: 'Skrifter: Eczar, Alegreya Sans, Noto Sans Runic og IBM Plex Mono (SIL Open Font License).',
  footerNoTracking: 'Ingen sporing, ingen informasjonskapsler.',

  // See nn; the stats page.
  statsTitle: 'Nedlastinger – Skald',
  statsDescription:
    'Hvor mange ganger Skald er lastet ned fra GitHub, over tid og per system. Åpne tall, oppdatert hver dag.',
  statsHeading: 'Nedlastinger',
  statsIntro:
    'Hvor mange ganger filene til Skald er lastet ned fra GitHub. Tallene er åpne og kommer rett fra GitHub, og oppdateres én gang i døgnet.',
  statsTotalLabel: 'nedlastinger totalt',
  statsNone: 'Ingen nedlastinger ennå.',
  statsChartCaption: 'Nedlastinger totalt over tid',
  statsChartAria: (total: string, from: string, to: string) =>
    `Graf over nedlastinger totalt: ${total} den ${to}, fra ${from}.`,
  statsGathering: 'Grafen samler data fra i dag og fylles etter hvert.',
  statsAxisDownloads: 'nedlastinger',
  statsPerVersionHeading: 'Per versjon',
  statsVersionColumn: 'Versjon',
  statsPublishedColumn: 'Utgitt',
  statsDownloadsColumn: 'Nedlastinger',
  statsStarted: (date: string) => `Historikken startet ${date}.`,
  statsUpdated: (date: string) => `Oppdatert ${date}.`,
  statsCountNote:
    'Tallene teller filer, ikke personer: laster du ned på nytt eller på flere system, telles hver gang, og nedlastinger fra maskiner og mellomlager telles også med. Bare nedlastinger fra GitHub er med – bygger du Skald selv, vises det ikke her.',
  statsSourceBefore: 'Tallene kommer rett fra',
  statsSourceReleases: 'versjonene på GitHub',
  statsSourceMiddle: ', og',
  statsSourceHistory: 'historikken',
  statsSourceAfter: 'ligger åpent.',

  notFoundTitle: 'Fant ikke siden',
  notFoundText: 'Adressen finnes ikke på skald.icebit.app.',
  notFoundHome: 'Til forsiden',
};

const texts: Record<Lang, Texts> = { nn, nb };

/**
 * Thomas's page on Buy Me a Coffee, `https://buymeacoffee.com/<name>`, the same in both languages. While it is
 * empty, «Om Skald» has no link to it.
 */
export const buyMeACoffeeUrl = 'https://buymeacoffee.com/thomastvedt';

export const t = (lang: Lang): Texts => texts[lang];
