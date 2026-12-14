// Felles for stillbildene, serverskallet og 3D-visningen: stillbildene er tatt med nøyaktig dette kameraet,
// så byttet fra bilde til 3D skjer uten hopp. Endres kameraet eller gulvet, må stillbildene lages på nytt.
// Modellene bakes i utekos-techdown (scripts/first_view.mjs) fra liten-eee51129e492.bin (R12).
// Den løse sidesnoren med stopper ved leggen er utelatt i bakingen (eiers ønske 14. desember 2026).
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
  exposure: 0.48,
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
    url: "/3d/techdown-liten-forstevisning-1b7c2aee2a3a.glb",
    floor: 0.225,
  },
  {
    id: "oppjustert",
    label: "Oppjustert",
    url: "/3d/techdown-liten-oppjustert-3cd60850a9c5.glb",
    floor: 0.38,
  },
  {
    id: "parkas",
    label: "Parkas",
    hemY: 0.68,
    url: "/3d/techdown-liten-parkas-4ac3881cb1f4.glb",
    floor: 0.38,
  },
] as const;

export type TechDownModeId = (typeof TECHDOWN_MODES)[number]["id"];

export const TECHDOWN_DETAILS = [
  { label: "Hele plagget", zoom: 1, y: TECHDOWN_MODEL.camera.target[1] },
  { label: "Hette", zoom: 2.6, y: 1.83 },
  { label: "Midje", zoom: 2.4, y: 1.16 },
  { label: "Nederkant", zoom: 2, y: 0.48 },
] as const;

export type TechDownDetail = (typeof TECHDOWN_DETAILS)[number];

export const TECHDOWN_VIEWS = [
  { label: "Forfra", azimuth: 0 },
  { label: "Skrått", azimuth: 23 },
  { label: "Fra siden", azimuth: 90 },
  { label: "Bakfra", azimuth: 180 },
] as const;
