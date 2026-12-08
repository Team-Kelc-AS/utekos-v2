// Prøverommet for TechDown™: tallene avgjør størrelsen, og 3D-modellen viser den.
//
// Plaggmål: prosjekteiers måleark (utekos-fit-studio-discovery, maaling/plaggmaal-import.json, registeret
// 2026-12-02-sheet-3; nyeste mål gjelder). Lengdene er rygglengden fra hettesømmen midt bak: full lengde
// (A5) og parkas (A6).
// Høydeguiden: src/lib/products/techDownSizes.ts.
// Modellene: utekos-techdown, scripts/grade_sizes.py (Liten gradert til de andre størrelsene etter
// målearket), komprimert med gltfpack -cc -vp 16 -vn 10 og WebP-teksturer som førstevisningen. Liten-filene
// har med figuren; de graderte filene har bare plagget.

export type FittingSizeId = "liten" | "middels" | "stor" | "storre";
export type FittingModeId = "parkas" | "full";

export const FITTING_SIZES = [
  { id: "liten", label: "Liten", guide: "155–165 cm", from: 155, to: 165, full: 152, parkas: 103 },
  { id: "middels", label: "Middels", guide: "165–175 cm", from: 165, to: 175, full: 160, parkas: 114 },
  { id: "stor", label: "Stor", guide: "175–185 cm", from: 175, to: 185, full: 162, parkas: 116 },
  { id: "storre", label: "Større", guide: "185 cm og høyere", from: 185, to: Infinity, full: 170, parkas: 118 },
] as const satisfies readonly {
  id: FittingSizeId;
  label: string;
  guide: string;
  from: number;
  to: number;
  full: number;
  parkas: number;
}[];

export const FITTING_MODES = [
  {
    id: "parkas",
    label: "Parkas",
    detail: "Nedre del brettet opp og strammet i livet. For tur og bevegelse.",
  },
  {
    id: "full",
    label: "Full lengde",
    detail:
      "Laget for å sitte i. Stående rekker den forbi føttene; heis den opp med livssnoren når du skal gå.",
  },
] as const satisfies readonly { id: FittingModeId; label: string; detail: string }[];

export const FITTING_MODELS: Record<FittingSizeId, Record<FittingModeId, string>> = {
  liten: {
    full: "/3d/techdown-proverom-liten-full-15802b2cd58f.glb",
    parkas: "/3d/techdown-proverom-liten-parkas-41b01f0d1b12.glb",
  },
  middels: {
    full: "/3d/techdown-proverom-middels-full-09cef3bb4e2a.glb",
    parkas: "/3d/techdown-proverom-middels-parkas-2070357a2c9b.glb",
  },
  stor: {
    full: "/3d/techdown-proverom-stor-full-6ab924b470b5.glb",
    parkas: "/3d/techdown-proverom-stor-parkas-6bbfb3afc812.glb",
  },
  storre: {
    full: "/3d/techdown-proverom-storre-full-0142861a94e6.glb",
    parkas: "/3d/techdown-proverom-storre-parkas-b881a865b7e2.glb",
  },
};

// Geometrien i Liten-modellen (glTF, meter): figuren står fra 0,3801 til 1,9589, og hettesømmen midt bak
// ligger på 1,745. Figuren skaleres bare i høyden; hettesømmen følger skalaen, plagget henger fra den.
export const FIGURE = { floor: 0.3801, top: 1.9589, hoodSeam: 1.745 } as const;
const FIGURE_CM = (FIGURE.top - FIGURE.floor) * 100;
const SEAM_CM = (FIGURE.hoodSeam - FIGURE.floor) * 100;

export const HEIGHT = { min: 145, max: 205, initial: 175 } as const;

export function clampHeight(value: number) {
  if (!Number.isFinite(value)) return HEIGHT.initial;
  return Math.min(HEIGHT.max, Math.max(HEIGHT.min, Math.round(value)));
}

/** Hettesømmen midt bak, i cm over fotsålene, for en figur med denne høyden. */
export function hoodSeamCm(height: number) {
  return (SEAM_CM * height) / FIGURE_CM;
}

/** Nederkanten i cm over fotsålene; negativ når plagget rekker forbi fotsålene. */
export function hemCm(height: number, size: (typeof FITTING_SIZES)[number], mode: FittingModeId) {
  return hoodSeamCm(height) - size[mode];
}

export function guideSize(height: number) {
  return FITTING_SIZES.find((size) => height >= size.from && height < size.to) ?? null;
}
