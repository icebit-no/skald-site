// The sketch pages' texts, in nynorsk only: the versions of the hero's text, of the three selling points, of «Slik
// verkar det» and of the models' badges that the pages under /skisse set side by side. The front page's own texts
// are in src/i18n/ui.ts, in both languages.

export interface HeroCopy {
  /** A plain line between the wordmark and the heading. */
  kicker?: string;
  /** The heading, one string for each line. */
  heading: string[];
  /** A line in the display type under the heading. */
  motto?: string;
  sub: string;
  /** Short facts under the download button. */
  facts?: string[];
}

export const heroCopies = {
  /** The tagline stays the heading; a plain line above it says what Skald is. */
  kicker: {
    kicker: 'Norsk diktering som køyrer på di eiga maskin',
    heading: ['Du snakkar.', 'Skalden skriv.'],
    sub: 'Hald inne ein tast, snakk, slepp. Teksten står der markøren er. Gratis og open kjeldekode.',
  },
  /** The heading says what Skald is; the tagline follows it. */
  plain: {
    heading: ['Norsk diktering', 'på di eiga maskin.'],
    motto: 'Du snakkar. Skalden skriv.',
    sub: 'Hald inne ein tast, snakk og slepp, så står teksten der markøren er. Talemodellane er frå Nasjonalbiblioteket, og lyden forlèt aldri maskina.',
  },
  /** The heading says what you do and where it happens; the tagline is left to the runes in the print. */
  action: {
    heading: ['Snakk norsk, få tekst.', 'Alt blir på maskina.'],
    sub: 'Skald er diktering for macOS, Windows og Linux. Hald inne ein tast, snakk, slepp, og teksten står der markøren er.',
    facts: ['Ingen skyteneste', 'Talemodellar frå Nasjonalbiblioteket', 'Gratis og open kjeldekode'],
  },
} satisfies Record<string, HeroCopy>;

export const nationalLibraryAiLabUrl = 'https://ai.nb.no/';

export interface SellingPoint {
  heading: string;
  /** The sentence that links to the National Library's AI lab, for the point about Norwegian. */
  linked?: string;
  text: string;
  /** A link to the measurements further down the page. */
  seeModels?: string;
}

const local: SellingPoint = {
  heading: 'Alt blir på maskina',
  text: 'Talemodellen køyrer på di eiga maskin, og lyden og teksten blir verande der. Ingenting går til skya: ingen skyteneste, inga sporing. Nettet blir brukt berre til å laste ned talemodellen og sjå etter ein ny versjon.',
};

const platforms: SellingPoint = {
  heading: 'Mac, Windows og Linux',
  text: 'Skald er laga for macOS, Windows og Linux. Med utsjånaden System ser overlegget ut som resten av maskina: Liquid Glass på macOS 26, akryl på Windows 11 og temaet ditt på Omarchy.',
};

const linked = 'Skald skriv med talemodellane til Nasjonalbiblioteket';

/** The point about Norwegian in three wordings; each claims only what the National Library's paper measured. */
export const sellingPoints = {
  /** Both numbers, as the paper has them. */
  numbers: [
    local,
    {
      heading: 'God på norsk',
      linked,
      text: ', trena på norsk tale frå NRK, Stortinget og lydbøker. I Nasjonalbiblioteket si måling gjer NB-Whisper Large 6,6 feil per 100 ord på norsk. Whisper large-v3 frå OpenAI gjer 10,4 i same måling.',
      seeModels: 'Sjå målingane',
    },
    platforms,
  ],
  /** The difference between the two numbers, said as a share. */
  share: [
    local,
    {
      heading: 'God på norsk',
      linked,
      text: ', trena på norsk tale frå NRK, Stortinget og lydbøker. Standardmodellen, NB-Whisper Large, gjer over ein tredel færre feil på norsk enn Whisper large-v3 frå OpenAI: 6,6 mot 10,4 feil per 100 ord i same måling.',
      seeModels: 'Sjå målingane',
    },
    platforms,
  ],
  /** No number in the point; the table further down carries them. */
  pointer: [
    local,
    {
      heading: 'Laga for norsk',
      linked,
      text: ', trena på norsk tale frå NRK, Stortinget og lydbøker. Teksten kan stå på bokmål eller nynorsk; du vel sjølv. Kor mange feil modellane gjer på norsk, er målt.',
      seeModels: 'Sjå tala',
    },
    platforms,
  ],
} satisfies Record<string, SellingPoint[]>;

export const how = {
  heading: 'Slik verkar det',
  lead: 'Hald inne ein tast, snakk og slepp. Teksten blir sett inn der markøren er.',
  steps: [
    { heading: 'Hald inne tasten', text: 'Overlegget kjem fram nedst på skjermen.' },
    { heading: 'Snakk', text: 'Overlegget viser tida og lyden medan du snakkar.' },
    { heading: 'Slepp', text: 'Talemodellen skriv, på di eiga maskin.' },
    { heading: 'Teksten står der', text: 'Han blir sett inn der markøren er.' },
  ],
  greeting: 'Hei Kari,',
  sentence: 'Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.',
  youSay: 'Du seier',
  sceneAlt:
    'Teikning: Du held inne ein tast, og overlegget, ein pinne av mørk eik, kjem fram under eit tekstfelt som byrjar med «Hei Kari,». Medan du snakkar, viser overlegget ein raud prikk, tida og lydstolpar. Når du slepp, går ein meissel over stolpane, som blir til runer, og setninga «Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.» står i tekstfeltet der markøren var.',
  clipAlt:
    'Klipp: Over eit dokument som byrjar med «Hei Kari,» står overlegget, ein pinne av mørk eik. Medan du snakkar, viser det ein raud prikk, tida, lydstolpar og «slepp ⌘». Når tasten er sleppt, går ein gul meissel over stolpane, dei blir til runer, og setninga «Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.» står i dokumentet der markøren var.',
};

export const platformPicture = {
  heading: 'Ser ut som maskina di',
  caption:
    'Utsjånaden System på kvart system: ein kapsel i Liquid Glass på macOS 26, eit flyout-vindauge i akryl på Windows 11 og ein boks i temaet ditt på Omarchy.',
  alt: 'Bilete delt i tre med skrå liner: overlegget til Skald nedst på skjermen i macOS, i Windows 11 og i Omarchy, kvar stad i utsjånaden til systemet.',
  real: 'ekte opptak',
  standIn: 'stand-in',
  panes: { macos: 'macOS', windows: 'Windows 11', omarchy: 'Omarchy' },
};

export const themeHint = {
  text: 'Utsjånaden på overlegget vel du sjølv: ein runepinne i vikingstil, System, som ser ut som resten av maskina, eller ein heilt enkel kapsel.',
  looks: { runepinne: 'Runepinne', system: 'System', rund: 'Rund' },
};

/** The models' introduction without the words «merkte beta», which the badges carry. */
export const modelsIntro =
  'NB-Whisper er Whisper frå OpenAI, trena vidare av Nasjonalbiblioteket på norsk tale. Skald brukar NB-Whisper Large som standard. NB-ASR Bokfink og Nordlyd 1.7B, dei nyaste modellane til Nasjonalbiblioteket, kan du velje i staden.';

/** The badge on each model Skald offers, by the model's name in src/models.ts, in three wordings. */
export const modelBadges = {
  short: { 'NB-Whisper Large': 'Standard', 'NB-ASR Bokfink': 'Beta', 'Nordlyd 1.7B': 'Preview' },
  norwegian: { 'NB-Whisper Large': 'Standard', 'NB-ASR Bokfink': 'Beta', 'Nordlyd 1.7B': 'Førehandsversjon' },
  spelledOut: { 'NB-Whisper Large': 'Standard i Skald', 'NB-ASR Bokfink': 'Beta', 'Nordlyd 1.7B': 'Tidleg utgåve' },
} satisfies Record<string, Record<string, string>>;

/**
 * Sketch A's own texts. None of them says «overlegget»: Skald itself is named. The themes are the ones Skald comes
 * with (docs/design.md in icebit-no/skald, Overlay): Runepinne, Smidd jern, Rund, System and Usynleg.
 */
export const sketchA = {
  steps: [
    { heading: 'Hald inne tasten', text: 'Skald kjem fram nedst på skjermen.' },
    { heading: 'Snakk', text: 'Du ser tida og lyden medan du snakkar.' },
    { heading: 'Slepp', text: 'Talemodellen skriv, på di eiga maskin.' },
    { heading: 'Teksten står der', text: 'Han blir sett inn der markøren er.' },
  ],
  sceneAlt:
    'Teikning: Du held inne ein tast, og Skald, ein pinne av mørk eik, kjem fram under eit tekstfelt som byrjar med «Hei Kari,». Medan du snakkar, viser pinnen ein raud prikk, tida og lydstolpar. Når du slepp, går ein meissel over stolpane, som blir til runer, og setninga «Kan du sende meg notata frå møtet i går? Eg ser på dei før lunsj.» står i tekstfeltet der markøren var.',
  points: [
    local,
    sellingPoints.numbers[1],
    {
      heading: 'Mac, Windows og Linux',
      text: 'Skald er laga for macOS, Windows og Linux, og kan sjå ut som resten av maskina: Liquid Glass på macOS 26, akryl på Windows 11 og temaet ditt på Omarchy.',
    },
  ] satisfies SellingPoint[],
  pictureAlt:
    'Bilete delt i tre med skrå liner: Skald nedst på skjermen i macOS, i Windows 11 og i Omarchy, kvar stad i utsjånaden til systemet.',
  pictureCaption:
    'Temaet System på kvart system: ein kapsel i Liquid Glass på macOS 26, eit flyout-vindauge i akryl på Windows 11 og ein boks i temaet ditt på Omarchy.',
  themes:
    'Skald kan sjå ut som systemet ditt, anten det er macOS, Windows eller Omarchy, eller som eitt av temaa som følgjer med. Runepinne og Smidd jern er vikinginspirerte. Det finst andre òg: Rund er heilt enkel, og Usynleg viser ingenting.',
  /** What `skald config get|set` reaches, in the commands of «For KI-agentar». */
  configCommand: 'Tasten, bokmål eller nynorsk, temaet, lydar og meir',
  carvingAlt: 'Helleristning: ein mann med hammar og meissel høgg ei rune i ein stein.',
};

export const note = {
  heading: 'Frå Thomas',
  placeholder: 'Thomas skriv dette',
  signature: 'Namn, stad og dato',
  coffee: 'Spander ein kaffi',
  // No address yet: the link leads to Buy Me a Coffee's front page until Thomas gives his own.
  coffeeUrl: 'https://buymeacoffee.com/',
  coffeeNote: 'adressa er ein plasshaldar',
};
