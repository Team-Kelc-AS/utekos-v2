// Hands on the zip in Parkas.
//
// The motion file opens and closes the front zip twice: bilde 13–49 in
// langform and 265–217 in parkas. The sliders travel the same path both times,
// and between 241 and 265 so do the hands. Below that the second pass lets go:
// the hands float palms up in front of the coat while the zip moves on its own.
// Reuse the first pass there. Bilde 217 + n is bilde 49 - 0.75 n.
const fps = 24;
const start = 205,
  open = 217,
  joined = 241,
  still = 49;
const pace = 0.75;
const arm =
  /^(clavicle|upperarm|lowerarm|hand|index|middle|ring|pinky|thumb)_.*\.quaternion$/;
const sleeve = /^(02_|03_|07_|Sleeve_stitch|Badge)/;

export function holdZip(animations) {
  for (const { tracks } of animations)
    for (const track of tracks) {
      const { times, values } = track;
      const size = track.getValueSize();
      if (times.length < 520 || !(arm.test(track.name) || sleeve.test(track.name)))
        continue;
      const turn = track.name.endsWith(".quaternion");
      // The interpolant reads the values it is given, so hand it the originals.
      const read = track.clone().createInterpolant();
      for (let i = 0; i < times.length; i++) {
        const frame = times[i] * fps;
        if (frame <= start || frame >= joined) continue;
        const from = read.evaluate((still - Math.max(0, frame - open) * pace) / fps);
        const at = i * size;
        // Reach for the zip while the folded hem is let go.
        const t = Math.min(1, (frame - start) / (open - start));
        const share = t * t * (3 - 2 * t);
        let sign = 1,
          length = 0;
        if (turn) {
          let dot = 0;
          for (let k = 0; k < 4; k++) dot += from[k] * values[at + k];
          sign = Math.sign(dot) || 1;
        }
        for (let k = 0; k < size; k++) {
          values[at + k] += (sign * from[k] - values[at + k]) * share;
          length += values[at + k] ** 2;
        }
        if (turn)
          for (let k = 0; k < 4; k++) values[at + k] /= Math.sqrt(length);
      }
    }
  return animations;
}
