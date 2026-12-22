// The sleeve and chamber deformation from engine/motion.mjs (GLSL), for the
// places that need the finished shape in JavaScript.
import * as T from "three";

const { lerp, smoothstep: s } = T.MathUtils;
export function deform(p, sleeve, fit, size) {
  const [c, w, h] = fit.rings;
  const { x, y, z } = p;
  const mix = (key) =>
    lerp(lerp(h[key], w[key], s(y, h.y, w.y)), c[key], s(y, w.y, c.y));
  const sign = Math.sign(x),
    drop = ((fit.neck - y) * 83) / size.arm;
  if (sleeve) {
    const arm = lerp(
      lerp(c.arm, w.arm, s(drop, 0.24, 0.45)),
      h.arm,
      s(drop, 0.45, 0.64),
    );
    p.x += sign * arm * s(drop, 0.05, 0.22);
  } else {
    const weight = 1 - s(y, c.y, fit.neck - 0.04);
    const blend = weight * s(y, h.y - 0.44, h.y - 0.04);
    const fold =
      (mix("fold") *
        Math.sin(8 * Math.atan2(x, z + 0.00001) + 0.8 * Math.sin(y * 9)) *
        s(Math.abs(x), 0.03, 0.14)) /
      Math.max(0.001, Math.hypot(x, z));
    p.y += weight * lerp(mix("back"), mix("front"), s(z, -0.14, 0.14));
    const cap =
      s(Math.abs(x), 0.155, 0.23) * (1 - s(fit.neck - p.y, 0.17, 0.26));
    p.x += blend * lerp(x * (mix("scaleX") - 1 + fold), sign * c.arm, cap);
    p.z += blend * (z * (mix("scaleZ") - 1 + fold) + mix("center"));
  }
  return p;
}
