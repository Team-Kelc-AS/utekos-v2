// A long TechDown rests against the floor. Gather only the last part of
// the shell, without stretching the upper torso or shortening the sleeves.
// An approximate visual constraint; not a simulation of cloth mechanics.
export function floorContact() {
  const installed = new WeakSet();
  const hem = { value: 0 };
  return {
    hem,
    install(model) {
      model.traverse((mesh) => {
        const mat = mesh.material;
        if (!mesh.isMesh || installed.has(mat)) return;
        installed.add(mat);
        const compile = mat.onBeforeCompile;
        mat.onBeforeCompile = function (shader, renderer) {
          compile.call(this, shader, renderer);
          const anchor =
            "vec4 mvPosition=viewMatrix*vec4(roomRotation*dressed+roomOrigin,1.);";
          if (!shader.vertexShader.includes(anchor)) return;
          shader.uniforms.fitHem = hem;
          shader.vertexShader =
            "uniform float fitHem;\n" +
            shader.vertexShader.replace(
              anchor,
              `
       if(fitHem<0.0 && dressed.y<0.42) {
         float excess = -fitHem;
         float t = clamp((0.42-dressed.y)/(0.42+excess),0.,1.);
         float a = atan(dressed.x,dressed.z+0.00001);
         float folds = sin(18.*t+0.6*cos(5.*a));
         float gather = min(0.03,0.22*excess)*t*t;
         dressed.xz *= 1.+gather*(3.6+3.1*folds);
         dressed.y = max(0.003,dressed.y + excess*t*t*(2.-t));
       }
       ${anchor}`,
            );
        };
      });
    },
  };
}
