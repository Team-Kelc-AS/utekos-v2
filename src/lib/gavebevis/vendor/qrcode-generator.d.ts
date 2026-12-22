/**
 * Minimal typings for the vendored MIT-licensed qrcode-generator 1.4.4
 * (Kazuhiko Arase, https://www.d-project.com/). The full license header is
 * kept in the adjacent qrcode-generator.js, which is copied verbatim from
 * https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js
 */
interface QrCode {
  addData(data: string, mode?: "Numeric" | "AlphaNumeric" | "Byte" | "Kanji"): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, col: number): boolean;
}

declare function qrcode(typeNumber: number, errorCorrectionLevel: "L" | "M" | "Q" | "H"): QrCode;

export default qrcode;
