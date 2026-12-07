// Felles for stillbildene, serverskallet og 3D-visningen: stillbildene er tatt med nøyaktig dette kameraet,
// så byttet fra bilde til 3D skjer uten hopp. Endres kameraet eller gulvet, må stillbildene lages på nytt.
// Modellene bakes i utekos-techdown (scripts/first_view.mjs) fra den publiserte besøksmodellen.
export const TECHDOWN_MODEL = {
  aspect: { width: 3, height: 4 },
  camera: {
    fov: 30,
    // Midt i modellens omriss (y 0,167–2,075 m), og samme vinkel som startvisningen i hele 3D-visningen
    // (kamera [1,9, 1,6, 4,5] mot [0, 1,03, 0]: 23° til siden, 6° ovenfra).
    target: [0, 1.12, 0] as const,
    distance: 4.2,
    elevation: 6,
    azimuth: 23,
  },
  exposure: 0.65,
  // Gulvet i scenen (meter). Hver modus flyttes så det laveste punktet som står på gulvet, havner her.
  floorY: 0.225,
  fullViewerUrl: "https://blender.utekos.no/",
} as const;

// De tre modusene slik butikken beskriver dem (handlehjelp/funksjonalitet). `floor` er høyden på det som
// står på gulvet i den bakte modellen: nederkanten i full lengde, fotsålene ellers.
export const TECHDOWN_MODES = [
  {
    id: "full",
    label: "Full lengde",
    purpose: "For maksimal varme og ro",
    detail:
      "Plagget henger i full lengde rundt deg. For lange kvelder på terrassen eller i solveggen.",
    url: "/3d/techdown-liten-forstevisning-872c9fe04f81.glb",
    floor: 0.225,
  },
  {
    id: "oppjustert",
    label: "Oppjustert",
    purpose: "For raske ærend",
    detail:
      "Stram snoren i livet og heis opp lengden. Hent mer kaffe uten at plagget subber i bakken, og uten å ta av deg varmen.",
    url: "/3d/techdown-liten-oppjustert-8205bd779ae0.glb",
    floor: 0.38,
  },
  {
    id: "parkas",
    label: "Parkas",
    purpose: "For turer og bevegelse",
    detail:
      "Brett nedre del opp og stram i livet. Gå tur med hunden eller slå av en prat med naboen, med full bevegelsesfrihet.",
    url: "/3d/techdown-liten-parkas-f95a1692f277.glb",
    floor: 0.38,
  },
] as const;

export type TechDownModeId = (typeof TECHDOWN_MODES)[number]["id"];

export const TECHDOWN_VIEWS = [
  { label: "Forfra", azimuth: 0 },
  { label: "Skrått", azimuth: 23 },
  { label: "Fra siden", azimuth: 90 },
  { label: "Bakfra", azimuth: 180 },
] as const;
