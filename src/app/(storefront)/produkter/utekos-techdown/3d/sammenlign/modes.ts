import { techDownHero } from "@/lib/products/techDownModel";

// End frames in the R13 Blender export public/fittingroom/liten-2195f1bf7dbf.bin.
// Same first_view.mjs bake as the studio, omitting the mannequin and loose side cord.
// Fjord posters use scene.ts. Christmas stills use Cycles at the same R13 frames,
// 23 degrees off axis, with the same camera height and two-metre field of view.
// Aurora stills are scene.ts frames of these GLB files: scripts/build-hero-posters.mjs.
export const modes = [
  { label: "Jakke", frame: 345, url: "/3d/techdown-liten-jakke-682df86a01d2.glb",
    poster: "/images/techdown-3d/jakke.webp", christmasPoster: "/images/techdown-3d/jul/jakke.webp",
    auroraPoster: "/images/techdown-3d/nordlys/jakke.webp" },
  { label: "Parkas", frame: 273, url: "/3d/techdown-liten-parkas-8e7fd3a83b28.glb",
    poster: "/images/techdown-3d/parkas.webp", christmasPoster: "/images/techdown-3d/jul/parkas.webp",
    auroraPoster: "/images/techdown-3d/nordlys/parkas.webp" },
  { label: "Oppjustert", frame: 520, url: "/3d/techdown-liten-oppjustert-b20a6c668d13.glb",
    poster: "/images/techdown-3d/oppjustert.webp", christmasPoster: "/images/techdown-3d/jul/oppjustert.webp",
    auroraPoster: "/images/techdown-3d/nordlys/oppjustert.webp" },
  { label: "Full lengde", frame: 1, url: "/3d/techdown-liten-forstevisning-58d9221ba088.glb",
    poster: "/images/techdown-3d/forstevisning.webp", christmasPoster: techDownHero.src,
    auroraPoster: "/images/techdown-3d/nordlys/forstevisning.webp" },
] as const;

export const fullLength = modes.findIndex(({ frame }) => frame === 1);
