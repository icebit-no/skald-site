import type { Lang } from './languages';

// Every text a visitor reads, in nynorsk and in bokmål with the same keys. The hero's words are Skald's
// docs/design.md, section Site, as the hero sketch has them in both languages.
const nn = {
  title: 'Skald – Du snakkar. Skalden skriv.',
  description:
    'Hald inne ein tast, snakk norsk, slepp. Teksten står der markøren er. Talemodellar frå Nasjonalbiblioteket, rett på maskina di. Gratis og open kjeldekode.',
  languageNav: 'Språk',

  tag1: 'Du snakkar.',
  tag2: 'Skalden skriv.',
  sub: 'Hald inne ein tast, snakk norsk, slepp. Teksten står der markøren er. Talemodellar frå Nasjonalbiblioteket, rett på maskina di. Gratis og open kjeldekode.',
  scene:
    'Linosnitt: eit langskip med råsegl og skjold langs ripa på ein mørk fjord. Skalden står i stamnen, og røysta hans stig opp, blir til nordlys og endar som ei rad med runer.',
  skaldFor: (system: string) => `Skald for ${system}`,
  firstReleaseComing: 'Første versjon kjem snart',
  downloadVersion: (version: string) => `Last ned versjon ${version}`,
  versionOnGitHub: (version: string) => `Versjon ${version} på GitHub`,
  sourceOnGitHub: 'Kjeldekode på GitHub',

  pointsHeading: 'Kva Skald gjer',
  points: [
    {
      heading: 'Kan norsk',
      text: 'Skald skriv med talemodellane til Nasjonalbiblioteket, som er trena på norsk tale frå NRK, Stortinget og lydbøker. Teksten kan stå på bokmål eller nynorsk; du vel sjølv.',
    },
    {
      heading: 'Held tett',
      text: 'Lyden blir verande på maskina di. Skald sender ingenting nokon stad: ingen skyteneste, inga sporing. Nettet blir brukt berre til å laste ned talemodellen og sjå etter ein ny versjon.',
    },
    {
      heading: 'Lærer orda dine',
      text: 'Namn og faguttrykk legg du i «Kenningar», så kjenner modellen dei att. Skriv han eit ord feil på same måten kvar gong, lagar du ei retting: «Rosen borg» blir «Rosenborg» før teksten blir sett inn.',
    },
  ],

  showcaseHeading: 'Slik verkar det',
  showcaseIntro:
    'Hald inne tasten, snakk og slepp. Eit lite overlegg nedst på skjermen viser kva Skald gjer, og teksten blir sett inn der markøren er.',
  takeCaption:
    'Medan du snakkar, viser overlegget tida og lyden. Når du slepp, går ein meissel over opptaket medan talemodellen skriv, og stolpane blir til runer. Teksten står alt der markøren er når overlegget går.',
  takeAlt:
    'Klipp: Over eit dokument som byrjar med «Hei Kari,» står overlegget, ein pinne av mørk eik, nedst på skjermen. Medan du snakkar, viser det ein raud prikk, tida, lydstolpar og «slepp ⌘». Når tasten er sleppt, går ein gul meissel over stolpane, dei blir til runer, og setninga «Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.» står i dokumentet der markøren var.',
  themesHeading: 'Utsjånaden på overlegget',
  themesIntro:
    'Utsjånaden vel du i innstillingane. Usynleg viser ingenting; då fortel lydane og prikkane i menylinja kva Skald gjer.',
  themes: [
    {
      name: 'Runepinne (standard)',
      text: 'Ein runepinne av mørk eik: lydstolpane er hakk etter kniven, og runene blir skorne inn bak meisselen.',
      alt: 'Klipp: overlegget Runepinne, ein pinne av mørk eik. Lydstolpar og «slepp ⌘» medan du snakkar, så ein meissel over stolpane, som blir til runer, og «rister …».',
    },
    {
      name: 'Smidd jern',
      text: 'Ei hamra jernplate med runde naglar. Gullkanten er to ormar i urnesstil som bit kvarandre i halen.',
      alt: 'Klipp: overlegget Smidd jern, ei mørk jernplate med gullkant. Lydstolpar og «slepp ⌘» medan du snakkar, så ein meissel over stolpane, som blir til runer, og «rister …».',
    },
    {
      name: 'Rund',
      text: 'Ein kapsel i materialet og skrifta til systemet, lys eller mørk som systemet. Ingen pynt og ingen runer.',
      alt: 'Klipp: overlegget Rund, ein mørk kapsel. Lydstolpar og «slepp ⌘» medan du snakkar, så ein gul meissel over stolpane og «rister …».',
    },
  ],
  systemHeading: 'Temaet System',
  systemIntro:
    'System ser ut som systemet Skald køyrer på. Der Skald ikkje har ein eigen utsjånad for systemet, ser System ut som Rund.',
  systemLooks: {
    macos: {
      name: 'macOS',
      text: 'Ein kapsel i Liquid Glass som i macOS 26, med aksentfargen din. På eldre macOS ser System ut som Rund.',
      alt: 'Klipp: overlegget i temaet System på macOS 26, ein kapsel i Liquid Glass. Ein kveldshimmel over åsar skin uskarpt gjennom glaset. Lydstolpar og «slepp ⌘» medan du snakkar, så går ein meissel i aksentfargen, her blå, over stolpane, og «rister …».',
    },
    windows: {
      name: 'Windows 11',
      text: 'Eit flyout-vindauge som i Windows 11, i akryl og med aksentfargen din.',
      alt: 'Klipp: overlegget i temaet System på Windows 11.',
    },
    omarchy: {
      name: 'Linux med Omarchy',
      text: 'Ein boks i det Omarchy-temaet du har no, med kantane og skrifta til terminalane.',
      alt: 'Klipp: overlegget i temaet System på Omarchy.',
    },
  },
  settingsHeading: 'Innstillingane',
  settingsCaption:
    'Fana Generelt: tasten du held inne, skriftspråket, lydane, mikrofonane og utsjånaden på overlegget.',
  settingsAlt:
    'Skjermbilete av vindauget Innstillingar i Skald, mørkt, med fana Generelt open: Høgre ⌘ som tast, nynorsk vald, tre brytarar, lydsetta, fire mikrofonar i rekkjefølgje og fem ruter for utsjånaden på overlegget, der Runepinne er vald.',

  modelsHeading: 'Talemodellane',
  modelsIntro:
    'NB-Whisper er Whisper frå OpenAI, trena vidare av Nasjonalbiblioteket på norsk tale. Skald brukar NB-Whisper Large, som skriv færrast feil. NB-ASR Bokfink, den nyaste modellen til Nasjonalbiblioteket, kjem som eit val, merkt beta.',
  modelsCaption: 'Feil per 100 ord på FLEURS, lågare er betre',
  modelColumn: 'Modell',
  errorsColumn: 'Feil per 100 ord',
  madeBy: 'Laga av',
  defaultInSkald: 'Standard i Skald',
  betaInSkald: 'Val i Skald, beta',
  notMeasuredYet: 'Ikkje målt på same måten enno',
  modelsNoteBefore: 'Tala er frå',
  modelsNotePaper: 'artikkelen til Nasjonalbiblioteket om NB-Whisper',
  modelsNoteAfter:
    ', målte på same måten for kvar modell på FLEURS, ei open samling med opplesne setningar. Bokfink er berre målt på dei eigne testsetta til Nasjonalbiblioteket, så han står utan stolpe til han er målt på same måten.',
  creditBefore: 'Talemodellane er laga av',
  creditAfter:
    'og delte under Apache 2.0-lisensen. Skald lastar ned modellen frå Hugging Face første gongen appen startar.',

  agentsHeading: 'For KI-agentar',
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
    ['skald config get|set', 'Tasten, bokmål eller nynorsk, utsjånaden på overlegget, lydar og meir'],
    ['skald mic list|use|order', 'Mikrofonane og rekkjefølgja deira'],
    ['skald model list|use', 'Talemodellane, og kva for nokre som er lasta ned'],
    ['skald transcribe <fil.wav>', 'Gjer ei lydfil om til tekst, så agenten kan prøve ei retting'],
    ['skald bench <mappe>', 'Køyr eit testsett gjennom oppsetta og tel feila'],
    ['skald skill install|uninstall', 'Legg inn eller tek ut skillen for Claude'],
    ['skald mcp', 'Dei same kommandoane som MCP-verktøy'],
  ],

  noteHeading: 'Frå Thomas',
  // Thomas's own note: why he made Skald, that all of it (code, site, texts) was made with AI, that it is open
  // source. Plain paragraphs, one string each; the signature is his name, a place and the date (YYYY-MM-DD). The
  // section is not shown while `paragraphs` is empty. Write nb's the same way, with as many paragraphs.
  note: {
    paragraphs: [] as string[],
    name: '',
    place: '',
    date: '',
  },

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
  orBuild: 'Eller bygg Skald frå kjeldekoden.',

  sagaHeading: 'Sagaen',
  sagaIntro: 'Det som er nytt i kvar versjon.',
  sagaNone: 'Ingen versjonar enno. Den første kjem snart.',
  sagaAllOnGitHub: 'Versjonane på GitHub',
  sagaPrerelease: 'Førehandsversjon',
  sagaReadOnGitHub: 'Les på GitHub',

  footerFree: 'Skald er gratis og open kjeldekode under MIT-lisensen.',
  footerSkaldSource: 'Kjeldekoden til Skald',
  footerSiteSource: 'Kjeldekoden til denne sida',
  footerModels: 'Talemodellar frå Nasjonalbiblioteket (Apache 2.0).',
  footerFonts: 'Skrifter: Eczar, Alegreya Sans, Noto Sans Runic og IBM Plex Mono (SIL Open Font License).',
  footerNoTracking: 'Ingen sporing, ingen informasjonskapslar.',

  notFoundTitle: 'Fann ikkje sida',
  notFoundText: 'Adressa finst ikkje på skald.icebit.app.',
  notFoundHome: 'Til framsida',
};

type Texts = typeof nn;

const nb: Texts = {
  title: 'Skald – Du snakker. Skalden skriver.',
  description:
    'Hold inne en tast, snakk norsk, slipp. Teksten står der markøren er. Talemodeller fra Nasjonalbiblioteket, rett på maskinen din. Gratis og åpen kildekode.',
  languageNav: 'Språk',

  tag1: 'Du snakker.',
  tag2: 'Skalden skriver.',
  sub: 'Hold inne en tast, snakk norsk, slipp. Teksten står der markøren er. Talemodeller fra Nasjonalbiblioteket, rett på maskinen din. Gratis og åpen kildekode.',
  scene:
    'Linosnitt: et langskip med råseil og skjold langs ripa på en mørk fjord. Skalden står i stavnen, og stemmen hans stiger opp, blir til nordlys og ender som en rad med runer.',
  skaldFor: (system: string) => `Skald for ${system}`,
  firstReleaseComing: 'Første versjon kommer snart',
  downloadVersion: (version: string) => `Last ned versjon ${version}`,
  versionOnGitHub: (version: string) => `Versjon ${version} på GitHub`,
  sourceOnGitHub: 'Kildekode på GitHub',

  pointsHeading: 'Hva Skald gjør',
  points: [
    {
      heading: 'Kan norsk',
      text: 'Skald skriver med talemodellene til Nasjonalbiblioteket, som er trent på norsk tale fra NRK, Stortinget og lydbøker. Teksten kan stå på bokmål eller nynorsk; du velger selv.',
    },
    {
      heading: 'Holder tett',
      text: 'Lyden blir på maskinen din. Skald sender ingenting noe sted: ingen skytjeneste, ingen sporing. Nettet brukes bare til å laste ned talemodellen og se etter en ny versjon.',
    },
    {
      heading: 'Lærer ordene dine',
      text: 'Navn og faguttrykk legger du i «Kenningar», så kjenner modellen dem igjen. Skriver den et ord feil på samme måte hver gang, lager du en retting: «Rosen borg» blir «Rosenborg» før teksten settes inn.',
    },
  ],

  showcaseHeading: 'Slik virker det',
  showcaseIntro:
    'Hold inne tasten, snakk og slipp. Et lite overlegg nederst på skjermen viser hva Skald gjør, og teksten settes inn der markøren er.',
  takeCaption:
    'Mens du snakker, viser overlegget tiden og lyden. Når du slipper, går en meisel over opptaket mens talemodellen skriver, og stolpene blir til runer. Teksten står allerede der markøren er når overlegget går.',
  takeAlt:
    'Klipp: Over et dokument som begynner med «Hei Kari,» står overlegget, en pinne av mørk eik, nederst på skjermen. Mens du snakker, viser det en rød prikk, tiden, lydstolper og «slipp ⌘». Når tasten er sluppet, går en gul meisel over stolpene, de blir til runer, og setningen «Kan du sende meg notatene fra møtet i går? Jeg ser på dem før lunsj.» står i dokumentet der markøren var.',
  themesHeading: 'Overleggets utseende',
  themesIntro:
    'Utseendet velger du i innstillingene. Usynlig viser ingenting; da forteller lydene og prikkene i menylinjen hva Skald gjør.',
  themes: [
    {
      name: 'Runepinne (standard)',
      text: 'En runepinne av mørk eik: lydstolpene er hakk etter kniven, og runene skjæres inn bak meiselen.',
      alt: 'Klipp: overlegget Runepinne, en pinne av mørk eik. Lydstolper og «slipp ⌘» mens du snakker, så en meisel over stolpene, som blir til runer, og «rister …».',
    },
    {
      name: 'Smidd jern',
      text: 'En hamret jernplate med runde nagler. Gullkanten er to ormer i urnesstil som biter hverandre i halen.',
      alt: 'Klipp: overlegget Smidd jern, en mørk jernplate med gullkant. Lydstolper og «slipp ⌘» mens du snakker, så en meisel over stolpene, som blir til runer, og «rister …».',
    },
    {
      name: 'Rund',
      text: 'En kapsel i systemets materiale og skrift, lys eller mørk som systemet. Ingen pynt og ingen runer.',
      alt: 'Klipp: overlegget Rund, en mørk kapsel. Lydstolper og «slipp ⌘» mens du snakker, så en gul meisel over stolpene og «rister …».',
    },
  ],
  systemHeading: 'Temaet System',
  systemIntro:
    'System ser ut som systemet Skald kjører på. Der Skald ikke har et eget utseende for systemet, ser System ut som Rund.',
  systemLooks: {
    macos: {
      name: 'macOS',
      text: 'En kapsel i Liquid Glass som i macOS 26, med aksentfargen din. På eldre macOS ser System ut som Rund.',
      alt: 'Klipp: overlegget i temaet System på macOS 26, en kapsel i Liquid Glass. En kveldshimmel over åser skinner uskarpt gjennom glasset. Lydstolper og «slipp ⌘» mens du snakker, så går en meisel i aksentfargen, her blå, over stolpene, og «rister …».',
    },
    windows: {
      name: 'Windows 11',
      text: 'Et flyout-vindu som i Windows 11, i akryl og med aksentfargen din.',
      alt: 'Klipp: overlegget i temaet System på Windows 11.',
    },
    omarchy: {
      name: 'Linux med Omarchy',
      text: 'En boks i det Omarchy-temaet du har nå, med kantene og skriften til terminalene.',
      alt: 'Klipp: overlegget i temaet System på Omarchy.',
    },
  },
  settingsHeading: 'Innstillingene',
  settingsCaption:
    'Fanen Generelt: tasten du holder inne, skriftspråket, lydene, mikrofonene og overleggets utseende.',
  settingsAlt:
    'Skjermbilde av vinduet Innstillinger i Skald, mørkt, med fanen Generelt åpen: Høyre ⌘ som tast, bokmål valgt, tre brytere, lydsettene, fire mikrofoner i rekkefølge og fem ruter for overleggets utseende, der Runepinne er valgt.',

  modelsHeading: 'Talemodellene',
  modelsIntro:
    'NB-Whisper er Whisper fra OpenAI, trent videre av Nasjonalbiblioteket på norsk tale. Skald bruker NB-Whisper Large, som skriver færrest feil. NB-ASR Bokfink, Nasjonalbibliotekets nyeste modell, kommer som et valg, merket beta.',
  modelsCaption: 'Feil per 100 ord på FLEURS, lavere er bedre',
  modelColumn: 'Modell',
  errorsColumn: 'Feil per 100 ord',
  madeBy: 'Laget av',
  defaultInSkald: 'Standard i Skald',
  betaInSkald: 'Valg i Skald, beta',
  notMeasuredYet: 'Ikke målt på samme måte ennå',
  modelsNoteBefore: 'Tallene er fra',
  modelsNotePaper: 'Nasjonalbibliotekets artikkel om NB-Whisper',
  modelsNoteAfter:
    ', målt på samme måte for hver modell på FLEURS, en åpen samling med opplest tale. Bokfink er bare målt på Nasjonalbibliotekets egne testsett, så den står uten stolpe til den er målt på samme måte.',
  creditBefore: 'Talemodellene er laget av',
  creditAfter:
    'og delt under Apache 2.0-lisensen. Skald laster ned modellen fra Hugging Face første gang appen starter.',

  agentsHeading: 'For KI-agenter',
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
    ['skald config get|set', 'Tasten, bokmål eller nynorsk, utseendet på overlegget, lyder og mer'],
    ['skald mic list|use|order', 'Mikrofonene og rekkefølgen deres'],
    ['skald model list|use', 'Talemodellene, og hvilke som er lastet ned'],
    ['skald transcribe <fil.wav>', 'Gjør en lydfil om til tekst, så agenten kan prøve en retting'],
    ['skald bench <mappe>', 'Kjør et testsett gjennom oppsettene og tell feilene'],
    ['skald skill install|uninstall', 'Legger inn eller tar ut skillen for Claude'],
    ['skald mcp', 'De samme kommandoene som MCP-verktøy'],
  ],

  noteHeading: 'Fra Thomas',
  // Thomas's note in bokmål, the same paragraphs as nn's; see nn.note.
  note: {
    paragraphs: [],
    name: '',
    place: '',
    date: '',
  },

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
  orBuild: 'Eller bygg Skald fra kildekoden.',

  sagaHeading: 'Sagaen',
  sagaIntro: 'Det som er nytt i hver versjon.',
  sagaNone: 'Ingen versjoner ennå. Den første kommer snart.',
  sagaAllOnGitHub: 'Versjonene på GitHub',
  sagaPrerelease: 'Forhåndsversjon',
  sagaReadOnGitHub: 'Les på GitHub',

  footerFree: 'Skald er gratis og åpen kildekode under MIT-lisensen.',
  footerSkaldSource: 'Kildekoden til Skald',
  footerSiteSource: 'Kildekoden til denne siden',
  footerModels: 'Talemodeller fra Nasjonalbiblioteket (Apache 2.0).',
  footerFonts: 'Skrifter: Eczar, Alegreya Sans, Noto Sans Runic og IBM Plex Mono (SIL Open Font License).',
  footerNoTracking: 'Ingen sporing, ingen informasjonskapsler.',

  notFoundTitle: 'Fant ikke siden',
  notFoundText: 'Adressen finnes ikke på skald.icebit.app.',
  notFoundHome: 'Til forsiden',
};

const texts: Record<Lang, Texts> = { nn, nb };

export const t = (lang: Lang): Texts => texts[lang];
