import qrcode from "./vendor/qrcode-generator.js";

export interface QrSvg {
  /** SVG path data for all dark modules, one unit per module. */
  path: string;
  /** viewBox including the 4-module quiet zone QR scanners require. */
  viewBox: string;
  /** Module count of the symbol itself, without the quiet zone. */
  modules: number;
}

const QUIET_ZONE = 4;

/**
 * Builds an SVG path for a QR code entirely on the device. Gavebevis Wallet
 * links are private tokens, so they must never be sent to a third-party QR
 * image service. Only printable ASCII (URLs) is accepted; anything else
 * returns null instead of a misleading code.
 */
export function qrSvgPath(text: string): QrSvg | null {
  if (!text || text.length > 512 || /[^\x21-\x7e]/.test(text)) return null;
  try {
    const code = qrcode(0, "M");
    code.addData(text, "Byte");
    code.make();
    const modules = code.getModuleCount();
    if (!modules) return null;
    let path = "";
    for (let row = 0; row < modules; row += 1) {
      let runStart = -1;
      for (let col = 0; col <= modules; col += 1) {
        const dark = col < modules && code.isDark(row, col);
        if (dark && runStart < 0) runStart = col;
        if (!dark && runStart >= 0) {
          const width = col - runStart;
          path += `M${runStart} ${row}h${width}v1h-${width}z`;
          runStart = -1;
        }
      }
    }
    if (!path) return null;
    const size = modules + QUIET_ZONE * 2;
    return {
      path,
      viewBox: `${-QUIET_ZONE} ${-QUIET_ZONE} ${size} ${size}`,
      modules,
    };
  } catch {
    return null;
  }
}
