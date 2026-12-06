// Felles for stillbildet, serverskallet og 3D-visningen: stillbildet er tatt med nøyaktig dette kameraet,
// så byttet fra bilde til 3D skjer uten hopp. Endres kameraet, må stillbildet lages på nytt.
// Modellen bakes i utekos-techdown (scripts/first_view.mjs) fra den publiserte besøksmodellen, bilde 1.
export const TECHDOWN_MODEL = {
  url: "/3d/techdown-liten-forstevisning-872c9fe04f81.glb",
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
  fullViewerUrl: "https://blender.utekos.no/",
} as const;

export const TECHDOWN_VIEWS = [
  { label: "Forfra", azimuth: 0 },
  { label: "Skrått", azimuth: 23 },
  { label: "Fra siden", azimuth: 90 },
  { label: "Bakfra", azimuth: 180 },
] as const;
