// The whole-page sketches under /skisse: what each one tries, as its page builds it. The index lists them.

export const variants = [
  {
    id: 'a',
    name: 'Vis det først',
    note: 'Vald av Thomas, og oppdatert i runde 2. «Slik verkar det» står rett under heroen, teikna og i rørsle utan at du gjer noko. Så kjem dei tre punkta, med biletet av dei tre systema som ein del av same bolken. Ordet «overlegget» er borte frå teksten, og «Frå Thomas» har fått ei helleristning.',
    order: ['Hero', 'Slik verkar det', 'Tre punkt, systembiletet og utsjånadene', 'Talemodellane', 'For KI-agentar', 'Frå Thomas', 'Installer', 'Sagaen'],
    hero: 'Taglina er overskrift. Ei gul line over henne seier kva Skald er.',
    how: 'Teikna scene (HTML og CSS) som går av seg sjølv: tast, runepinne, tekstfelt. Dei fire stega lyser opp i takt.',
    points: 'Begge tala i punktet: 6,6 mot 10,4 feil per 100 ord.',
    platforms: 'I breidda til teksten, under dei tre punkta. Kvart felt fyller heilt ut til snittet.',
    themes: 'Tre små teikningar (Runepinne, System, Rund) og ei setning: som systemet ditt, eller eitt av temaa som følgjer med.',
    badges: 'Standard · Beta · Preview',
  },
  {
    id: 'b',
    name: 'Rull gjennom',
    note: 'Overskrifta seier rett ut kva Skald er. «Slik verkar det» står fast på skjermen medan du rullar deg gjennom eitt opptak. Systembiletet går frå kant til kant, og «For KI-agentar» er flytta ned under «Installer».',
    order: ['Hero', 'Slik verkar det', 'Tre punkt', 'Systembiletet', 'Talemodellane', 'Frå Thomas', 'Installer', 'For KI-agentar', 'Sagaen'],
    hero: '«Norsk diktering på di eiga maskin.» er overskrift. Taglina står under, i gull.',
    how: 'Same teikna scene, men driven av rullinga (CSS animation-timeline). Utan støtte i nettlesaren: fire stillbilete.',
    points: 'Skilnaden sagt som ein del: «over ein tredel færre feil», med tala attåt.',
    platforms: 'Frå kant til kant, som ein eigen bolk med overskrift.',
    themes: 'Berre ei setning, under systembiletet.',
    badges: 'Standard · Beta · Førehandsversjon',
  },
  {
    id: 'c',
    name: 'Punkta først',
    note: 'Rekkjefølgja frå i dag: dei tre punkta kjem før «Slik verkar det», så du kan samanlikne med A. «Slik verkar det» er det ekte overlegget, på sida sin eigen botnfarge.',
    order: ['Hero', 'Tre punkt', 'Slik verkar det og utsjånadene', 'Systembiletet', 'Talemodellane', 'For KI-agentar', 'Frå Thomas', 'Installer', 'Sagaen'],
    hero: '«Snakk norsk, få tekst. Alt blir på maskina.» Taglina står berre i runene i biletet. Tre korte fakta under knappen.',
    how: 'Det ekte overlegget som klipp, utan ramme og utan grå bakgrunn: kantane tonar ut i sida. Stega står som liste attmed.',
    points: 'Ingen tal i punktet; det viser til tabellen lenger nede.',
    platforms: 'I breidda til teksten, som ein eigen bolk med overskrift.',
    themes: 'Ei setning og tre små teikningar, under «Slik verkar det».',
    badges: 'Standard i Skald · Beta · Tidleg utgåve',
  },
] as const;

export type VariantId = (typeof variants)[number]['id'];
