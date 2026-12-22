import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createRig, readSource } from "engine/garment.mjs";
import { controls } from "./controls.mjs";
import { floorContact } from "./ground.mjs";
import { layerOrder, stance } from "./layers.mjs";
import { createAvatar } from "engine/avatar.mjs";
import { createDressing, createMotion, readMotion, waitText } from "engine/motion.mjs";
import { holdZip } from "./grip.mjs";
import { playback, showZip } from "engine/modes.mjs";
import { pullHandle } from "engine/pull.mjs";
import { createLoader, remember, retry } from "./loading.mjs";
import { prepareGraphics } from "./graphics.mjs";

const el = (id) => document.getElementById(id);
function contact() {
  const plane = new THREE.PlaneGeometry(1.32, 0.135);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      "varying vec2 q; void main(){ q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 q; void main(){ float r=dot(q,q);
    vec2 boot=vec2(abs(q.x)-.17,q.y);
    gl_FragColor=vec4(.12,.105,.09,(.34*exp(-3.*r)+.27*exp(-14.*r)+.54*exp(-60.*boot.x*boot.x-10.*boot.y*boot.y))*(1.-smoothstep(.7,1.,r))); }`,
  });
  const mesh = new THREE.Mesh(plane, material);
  mesh.position.z = -0.34;
  return mesh;
}

// What one part's shapes take on the GPU: four half floats per vertex.
const morphBytes = ({ morphAttributes, attributes }) =>
  Object.values(morphAttributes).reduce((sum, list) => sum + list.length, 0) *
  attributes.position.count *
  8;

export function createViewer(files, base, motionUrl, { interrupted, failed }) {
  const canvas = el("model"),
    stage = el("stage"),
    ruler = el("scale"),
    labels = el("labels");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    throw Error(
      [
        gl.getProgramInfoLog(program),
        gl.getShaderInfoLog(vertex),
        gl.getShaderInfoLog(fragment),
      ].join(" "),
    );
  };
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.54;
  // Full sharpness at rest. While something moves, a slow device may draw
  // fewer pixels, and never fewer than one per CSS pixel.
  let sharpness = Math.min(2, devicePixelRatio),
    movingSharpness = sharpness,
    frameTime = 0,
    slowFrames = 0,
    settle;
  renderer.setPixelRatio(sharpness);
  const scene = new THREE.Scene();
  function reflectRoom() {
    const pmrem = new THREE.PMREMGenerator(renderer),
      room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.035).texture;
    pmrem.dispose();
    room.dispose();
  }
  reflectRoom();
  scene.environmentIntensity = 1.16;
  const lighting = (x, y, z, intensity, color) => {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  };
  const main = lighting(-3, 4, 3, 1.55, 0xfff5e9);
  const back = lighting(2, 2, -3, 3.1, 0xebf3ff);
  const front = lighting(2, 0, 4, 0.38, 0xfff5ed);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  const shadow = contact();
  scene.add(shadow);
  const loader = createLoader();
  const source = remember((mode) => loader.loadAsync(files[mode]).then(readSource));
  const person = remember((gender) => loader.loadAsync(files[gender]).then((g) => g.scene));
  const graphics = prepareGraphics(renderer, scene, camera);
  let generation = 0,
    rigs = [],
    bounds = [],
    state,
    avatar,
    pending = 0,
    last = 0,
    prepared = false,
    stopped = false;
  const dressing = createDressing(),
    ground = floorContact(),
    layers = layerOrder();
  // Sizes change vertex positions only. Keep one set of compiled cloth
  // shaders per source, including while the customer edits the bare figure.
  const surfaces = new Map();
  function prepareGarment(garment, model) {
    const materials = surfaces.get(model);
    if (!materials) {
      dressing.prepare(garment, false);
      ground.install(garment);
      layers.sleeves(garment);
      surfaces.set(
        model,
        garment.children.map((mesh) => mesh.material),
      );
      return;
    }
    garment.children.forEach((mesh, i) => {
      mesh.material = materials[i];
    });
  }
  // Compile a new mode in the background while the current one stays visible.
  async function readyGarment(model) {
    if (surfaces.has(model)) return;
    const garment = new THREE.Group();
    for (const { geometry, material, name } of model.parts) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      garment.add(mesh);
    }
    prepareGarment(garment, model);
    await graphics.ready(garment);
  }
  let master,
    loading,
    waiting = false,
    noteTimer;
  const motion = playback(),
    zip = el("zip");
  const pull = pullHandle(canvas, changeZip);
  const bar = el("motionBar"),
    play = el("playMotion"),
    note = el("motionNote"),
    slider = el("progress");
  function message(text) {
    clearTimeout(noteTimer);
    note.hidden = !text;
    note.textContent = text;
  }
  function showTime() {
    const moving = motion.moving;
    play.hidden = state.bodyOnly || moving || waiting;
    bar.hidden = !moving;
    el("zipRow").hidden = !motion.canZip;
    showZip(zip, el("zipValue"), motion);
    if (!moving) return;
    const { begin, end } = motion.interval;
    slider.min = Math.min(begin, end);
    slider.max = Math.max(begin, end);
    slider.value = Math.round(motion.frame);
    slider.style.setProperty(
      "--percent",
      ((motion.frame - slider.min) / (slider.max - slider.min)) * 100 + "%",
    );
    slider.setAttribute("aria-label", "Omstilling av TechDown");
    el("step").textContent = motion.label;
    slider.setAttribute("aria-valuetext", motion.label);
    el("pauseMotion").textContent = motion.playing ? "Pause" : "Fortsett";
  }
  function problem(error) {
    console.error("R13-avspilling feilet", error);
    motion.select(state.style, false);
    if (master) master.mount.visible = false;
    showTime();
    schedule();
    message("Viser grunnmodellen. Velg modus på nytt for å prøve igjen.");
    noteTimer = setTimeout(() => message(""), 5500);
  }
  function progress(received, total) {
    const text = waitText(received, total);
    if (waiting && note.textContent !== text) message(text);
  }
  // The motion holds many shapes per part. Send them to the GPU in portions,
  // one per frame, while the garment on screen stays responsive.
  let upload;
  async function uploadMotion(mount) {
    const parts = [];
    mount.traverse((part) => part.isMesh && part.visible && parts.push(part));
    const portions = [];
    let room = 0;
    for (const part of parts) {
      const size = morphBytes(part.geometry);
      if (size > room) {
        portions.push(new Set());
        room = 6e6;
      }
      portions.at(-1).add(part);
      room -= size;
    }
    for (const portion of portions) {
      // Nothing is drawn in a hidden tab or with the figure alone. Then the
      // rest is sent with the first frame of the motion.
      if (stopped || lost || document.hidden || !rigs.length) break;
      await new Promise((done) => {
        const limit = setTimeout(done, 1000);
        upload = () => {
          clearTimeout(limit);
          const rest = scene.children.filter((child) => child !== mount && !child.isLight && child.visible);
          for (const child of rest) child.visible = false;
          for (const other of parts) other.visible = portion.has(other);
          mount.visible = true;
          renderer.autoClear = false;
          renderer.setScissorTest(true);
          renderer.setScissor(0, 0, 0, 0);
          renderer.render(scene, camera);
          renderer.setScissorTest(false);
          renderer.autoClear = true;
          mount.visible = false;
          for (const other of parts) other.visible = true;
          for (const child of rest) child.visible = true;
          done();
        };
        schedule();
      });
    }
    upload = null;
  }
  // Only fetch the motion file on demand.
  function ensureMotion(announce = true) {
    if (master) return Promise.resolve();
    if (announce && !waiting) {
      waiting = true;
      play.hidden = true;
      pull.busy(true);
      message(waitText());
    }
    loading ??= retry(() => readMotion(motionUrl, loader, progress))
      .then(async ({ scene: model, animations }) => {
        const result = createMotion(model, holdZip(animations), dressing, true);
        layers.edge(result.mount);
        ground.install(result.mount);
        result.seek(motion.frame, 0, state?.tone ?? "#d7a381");
        layers.neck(result.mount);
        await graphics.ready(result.mount);
        result.mount.visible = false;
        scene.add(result.mount);
        await uploadMotion(result.mount);
        master = result;
      })
      .finally(() => {
        loading = null;
        pull.busy(false);
        if (waiting) {
          waiting = false;
          message("");
        }
      });
    return loading;
  }
  async function changeZip(value) {
    if (!state || state.bodyOnly || !motion.canZip) return;
    const run = generation;
    motion.zip(value);
    showTime();
    schedule();
    try {
      await ensureMotion();
    } catch (error) {
      if (run === generation) problem(error);
      return;
    }
    if (run === generation) {
      showTime();
      schedule();
    }
  }
  zip.oninput = () => changeZip(zip.valueAsNumber);
  el("pauseMotion").onclick = () => {
    motion.toggle();
    showTime();
    schedule();
  };
  el("skipMotion").onclick = () => {
    motion.finish();
    showTime();
    resize();
  };
  slider.oninput = () => {
    if (!motion.moving) return;
    motion.scrub(slider.valueAsNumber);
    showTime();
    schedule();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && motion.playing) {
      motion.toggle();
      showTime();
    }
  });
  const ui = controls(canvas, stage, schedule);
  const { view, light } = ui;
  function illuminate() {
    const { look, key, fill, rim, ambient, power } = light;
    const sun = look === "sunset",
      day = look === "daylight";
    main.position.set(
      ...(sun
        ? [-5, 1, 1.7]
        : look === "graze"
          ? [-5, 1, 0.35]
          : look === "soft"
            ? [-1, 2, 5]
            : [-3, 4, 3]),
    );
    main.color.setHex(sun ? 0xffbc87 : day ? 0xbfe7ff : 0xfff5e9);
    front.color.setHex(sun ? 0xb6cfff : day ? 0x93cfe6 : 0xfff5ed);
    main.intensity = (((1.55 * key) / 50) * power) / 100;
    front.intensity = (((0.38 * fill) / 10) * power) / 100;
    back.intensity = (((3.1 * rim) / 80) * power) / 100;
    scene.environmentIntensity = (((1.16 * ambient) / 80) * power) / 100;
  }
  function setSharpness(value) {
    if (renderer.getPixelRatio() === value) return;
    renderer.setPixelRatio(value);
    resize();
  }
  // Follow the pace of the last frames and trade pixels for smoothness only
  // when the device cannot keep up. Sharpness returns as soon as it rests.
  let lastFrame = 0;
  function pace(time, busy) {
    const gap = time - lastFrame;
    lastFrame = time;
    if (!busy) {
      slowFrames = frameTime = 0;
      if (renderer.getPixelRatio() !== sharpness)
        settle ??= setTimeout(() => {
          settle = null;
          if (!stopped && !(view.spin || motion.playing)) setSharpness(sharpness);
        }, 120);
      return;
    }
    clearTimeout(settle);
    settle = null;
    if (gap > 0 && gap < 500) {
      frameTime = frameTime ? frameTime * 0.8 + gap * 0.2 : gap;
      slowFrames = frameTime > 30 ? slowFrames + 1 : 0;
    }
    if (slowFrames > 10 && movingSharpness > 1) {
      movingSharpness = Math.max(1, movingSharpness * 0.8);
      slowFrames = frameTime = 0;
    }
    setSharpness(movingSharpness);
  }
  function draw(time) {
    pending = 0;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (stopped || lost || !prepared || !rigs.length || !w || !h) return;
    pace(time, view.spin || motion.playing);
    if (view.spin && last) ui.advance(Math.min(time - last, 100) / 1000);
    last = view.spin ? time : 0;
    const angle = THREE.MathUtils.degToRad(view.angle);
    let pose;
    if (motion.playing) {
      motion.tick(time);
      if (!motion.moving) resize();
      showTime();
    }
    const moving =
      master && !state.bodyOnly && (motion.moving || motion.opening > 0);
    if (master) master.mount.visible = !!moving;
    if (moving) {
      try {
        pose = master.seek(motion.frame, angle, state.tone);
        if (view.frame === "whole") {
          ui.resize(bounds, w / h / rigs.length, h, placeLabels());
        }
      } catch (error) {
        problem(error);
        return;
      }
    }
    const pair = rigs.length === 2,
      width = w / rigs.length;
    const total = canvas.clientHeight,
      margin = stage.offsetTop;
    const span = ui.span,
      focus = view.focus / 100,
      zoomed = view.zoom > 1;
    const tilt = THREE.MathUtils.degToRad(view.tilt);
    camera.left = (-span * width) / h / 2;
    camera.right = -camera.left;
    // Extend the crop underneath the toolbar without changing pixels per metre.
    camera.top = span * (0.5 + margin / h);
    camera.bottom = camera.top - (span * total) / h;
    camera.position.set(0, focus + 5 * Math.sin(tilt), 5 * Math.cos(tilt));
    camera.lookAt(0, focus, 0);
    camera.updateProjectionMatrix();
    illuminate();
    if (!zoomed && Math.abs(view.tilt) < 0.01) placeRoom(h * (0.5 + focus / span), h / span, rigs.length);
    stage.classList.toggle("detail", zoomed || view.frame === "manual");
    shadow.visible = !zoomed && Math.abs(view.tilt) < 8;
    shadow.quaternion.copy(camera.quaternion);
    // Clip each garment to its own half so close-ups cannot overlap.
    renderer.setScissorTest(pair);
    for (const [i, rig] of rigs.entries()) {
      for (const item of rigs) item.group.visible = !moving && item === rig;
      rig.group.rotation.y = angle;
      const length = state.bodyOnly
        ? 0
        : dressing.select(state, base, rig, bounds[i], angle, pose);
      if (moving) master.place(state, bounds[i], length);
      if (!state.bodyOnly) layers.neck(moving ? master.mount : rig.group);
      avatar.group.rotation.y = angle;
      if (state.bodyOnly) {
        layers.place(bounds[i].neck, false);
        avatar.dress();
      }
      else {
        const hem =
          bounds[i].neck - (moving ? length : rig.size[state.style]) / 100;
        ground.hem.value = hem;
        layers.place(bounds[i].neck, true, hem, bounds[i].rings[2].y, bounds[i].stance);
        avatar.dress(
          hem,
          bounds[i].neck,
          motion.opening,
          rig.size.bottom / base.bottom,
        );
        // Once the closed hem rests on the floor, the soles are covered.
        if (hem <= 0) avatar.group.getObjectByName("Boots").visible = false;
      }
      if (rig.size) {
        const length =
          moving || state.mode !== state.style
            ? ""
            : " · " + rig.size[state.mode] + " cm";
        if (setLabel(labels.children[i], rig.size.name, length)) {
          // A longer name can push the pair onto a row of its own.
          const before = labelBottom;
          if (placeLabels() !== before) requestAnimationFrame(resize);
        }
      }
      shadow.position.y = 0;
      const x = Math.round(i * width),
        slice = Math.round((i + 1) * width) - x;
      renderer.setViewport(x, 0, slice, total);
      if (pair) renderer.setScissor(x, 0, slice, total);
      if (moving) {
        try {
          renderer.render(scene, camera);
        } catch (error) {
          problem(error);
          return;
        }
      } else renderer.render(scene, camera);
    }
    if (upload) {
      upload();
      upload = null;
    }
    ruler.hidden = moving || pair || zoomed || Math.abs(view.tilt) > 0.01;
    if (!ruler.hidden) {
      ruler.style.top = h * (0.5 + (focus - state.height / 100) / span) + "px";
      ruler.style.height = (h * state.height) / 100 / span + "px";
      ruler.style.setProperty("--step", (h * 0.05) / span + "px");
      el("readout").textContent = state.height + " cm";
    }
    el("scale").classList.toggle("muted", !state.measure);
    const zones = el("zones");
    zones.hidden = !state.measure || ruler.hidden || state.bodyOnly;
    if (!zones.hidden) {
      const rings = bounds[0].rings;
      const gap = Math.min(50, h / 5);
      let previous = -gap;
      rings.forEach(({ y }, index) => {
        const target = h * (0.5 + (focus - y) / span);
        const label = Math.max(previous + gap, target - gap * 0.28);
        const b = zones.children[index];
        b.style.top = label + "px";
        b.style.setProperty("--anchor", target - label + "px");
        previous = label;
      });
    }
    const magnify = el("magnify");
    if (magnify.getAttribute("aria-pressed") !== String(zoomed)) {
      magnify.setAttribute("aria-pressed", String(zoomed));
      magnify.title = zoomed ? "Vis hele plagget" : "Forstørr";
      magnify.setAttribute("aria-label", magnify.title);
    }
    if (state.measure || !state.zipTool || pair || state.bodyOnly || view.spin)
      pull.hide();
    else
      pull.place(
        camera,
        rigs[0],
        dressing,
        bounds[0],
        base,
        angle,
        motion,
        moving,
        !!master,
      );
    if (view.spin || motion.playing) schedule();
  }
  function schedule() {
    if (!pending && !stopped) pending = requestAnimationFrame(draw);
  }
  // Stand the figure on the floor of the room photo rather than at the foot
  // of the back wall. fjord.jpg is 1024 × 1536: the back wall meets the floor
  // 72.4 % down, and the window wall meets it along a line from (19.2 %,
  // 72.4 %) to (0, 82.4 %). The back wall is drawn 0.42 m above the feet, as
  // seen from about two metres into the room. The photo then slides as far
  // right as it can while every figure stays clear of the window wall.
  const backdrop = document.querySelector("main");
  let roomKey = "";
  function placeRoom(floor, metre, count) {
    const box = backdrop.getBoundingClientRect(),
      area = stage.getBoundingClientRect();
    const W = box.width,
      H = box.height,
      line = 0.724,
      feet = area.top - box.top + floor,
      wall = feet - 0.42 * metre;
    const height = Math.max(H, W * 1.5, wall / line, (H - wall) / (1 - line));
    const width = height / 1.5,
      top = wall - line * height;
    const window = 0.192 - 1.92 * ((feet - top) / height - line);
    const figure =
      area.left - box.left + area.width / (2 * count) - 0.4 * metre;
    const left = Math.min(
      0,
      Math.max(W - width, figure - Math.max(0, window) * width),
    );
    const key = [height, left, top].map(Math.round).join();
    if (key === roomKey) return;
    roomKey = key;
    backdrop.style.backgroundSize = "auto " + Math.round(height) + "px";
    backdrop.style.backgroundPosition =
      Math.round(left) + "px " + Math.round(top) + "px";
  }
  // The size pickers sit in the top bar like a title menu: centred between
  // the back and options buttons, or one over each figure when comparing.
  // A row of their own below the bar is used only when the two do not fit.
  // Returns the space they take from the top of the stage, in pixels.
  let labelBottom = 0;
  function setLabel(label, name, length) {
    const [first, second] = label.children;
    if (first.textContent === name && second.textContent === length) return false;
    first.textContent = name;
    second.textContent = length;
    return true;
  }
  function placeLabels() {
    const picks = [...labels.children].filter((p) => !p.hidden);
    if (labels.hidden || !picks.length) return (labelBottom = 0);
    labels.classList.remove("compact");
    let bottom = layoutLabels(picks);
    // Very large text: keep the names and drop the lengths rather than
    // let the pickers run off the screen.
    if (bottom < 0) {
      labels.classList.add("compact");
      bottom = Math.abs(layoutLabels(picks));
    }
    return (labelBottom = bottom);
  }
  // Positions the pickers. Negative when they do not fit side by side.
  function layoutLabels(picks) {
    const box = stage.getBoundingClientRect();
    const back = el("back").getBoundingClientRect(),
      more = el("more").getBoundingClientRect();
    const gap = 8,
      w = box.width;
    const from = back.right - box.left + gap,
      to = more.left - box.left - gap;
    const widths = picks.map((p) => p.offsetWidth),
      height = picks[0].offsetHeight;
    const centres = picks.length === 1 ? [w / 2] : [w / 4, (3 * w) / 4];
    const fit = (lo, hi) =>
      centres.map((c, i) =>
        Math.min(Math.max(c, lo + widths[i] / 2), hi - widths[i] / 2),
      );
    let x = fit(from, to),
      top = back.top - box.top;
    const clash =
      x.some((c, i) => c - widths[i] / 2 < from - 0.5 || c + widths[i] / 2 > to + 0.5) ||
      (x.length === 2 && x[0] + widths[0] / 2 + gap > x[1] - widths[1] / 2);
    if (clash) {
      top += back.height + gap;
      x = fit(gap * 2, w - gap * 2);
    }
    // The pickers sit in the top bar, between the back and more buttons,
    // so they come in that order for the keyboard too. Lay them out in
    // stage coordinates, then place them in their own box.
    const own = labels.getBoundingClientRect(),
      dx = box.left - own.left,
      dy = box.top - own.top;
    picks.forEach((p, i) => {
      p.style.left = Math.round(x[i] + dx) + "px";
      p.style.top = Math.round(top + dy) + "px";
    });
    const bottom = Math.max(1, Math.round(top + height));
    const overlap =
      x.length === 2 && x[0] + widths[0] / 2 + gap > x[1] - widths[1] / 2;
    const outside = widths.some((wd) => wd > w - gap * 4);
    return overlap || outside ? -bottom : bottom;
  }
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    const total = stage.parentElement.clientHeight;
    canvas.style.top = -stage.offsetTop + "px";
    canvas.style.height = total + "px";
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(total * renderer.getPixelRatio())
    ) {
      renderer.setSize(w, total, false);
    }
    if (rigs.length) ui.resize(bounds, w / h / rigs.length, h, placeLabels());
    schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  // Phones take the graphics away from a page that is in the background or
  // short of memory. Three.js uploads everything again once it is returned.
  let lost = false,
    losses = [],
    giveUp;
  function waitForGraphics() {
    clearTimeout(giveUp);
    giveUp = setTimeout(() => {
      if (!lost || stopped) return;
      if (document.hidden)
        document.addEventListener("visibilitychange", waitForGraphics, { once: true });
      else failed(Error("3D-visningen ble avbrutt"));
    }, 8000);
  }
  function graphicsLost() {
    if (stopped) return;
    lost = true;
    losses = losses.filter((t) => performance.now() - t < 60000);
    losses.push(performance.now());
    if (losses.length > 3) return failed(Error("3D-visningen ble avbrutt flere ganger"));
    interrupted(true);
    if (motion.moving) motion.finish();
    // The motion is by far the largest. Give its memory back and fetch it
    // from the browser cache if it is asked for again.
    upload = null;
    if (master) {
      motion.select(state.style, false);
      scene.remove(master.mount);
      graphics.release(master.mount);
      master = null;
    }
    waitForGraphics();
  }
  async function graphicsReturned() {
    if (stopped) return;
    clearTimeout(giveUp);
    lost = false;
    // After a loss, draw with a little less memory.
    sharpness = Math.min(sharpness, 1.5);
    movingSharpness = Math.min(movingSharpness, sharpness);
    renderer.setPixelRatio(sharpness);
    reflectRoom();
    await graphics.ready(scene);
    if (stopped || lost) return;
    interrupted(false);
    if (state) showTime();
    resize();
  }
  canvas.addEventListener("webglcontextlost", graphicsLost);
  canvas.addEventListener("webglcontextrestored", graphicsReturned);
  return {
    ...(CAPTURE
      ? { sample: () => ({ rig: rigs[0], avatar, state, fit: bounds[0] }) }
      : {}),
    reset: ui.reset,
    zoom: ui.zoom,
    stop() {
      stopped = true;
      pull.hide();
      generation++;
      cancelAnimationFrame(pending);
      observer.disconnect();
      clearTimeout(noteTimer);
      clearTimeout(settle);
      clearTimeout(giveUp);
      for (const materials of surfaces.values())
        for (const material of new Set(materials)) material.dispose();
      surfaces.clear();
      avatar?.dispose();
    },
    notify(text) {
      message(text);
      noteTimer = setTimeout(() => message(""), 5500);
    },
    async set(settings, sizes, animate = false, change = false) {
      const run = ++generation;
      const nextMode = settings.style;
      const turn = change || settings.bodyOnly || motion.mode !== nextMode;
      let failure;
      if (!settings.bodyOnly && (animate || (!turn && motion.opening))) {
        try {
          await ensureMotion();
        } catch (error) {
          failure = error;
        }
        if (run !== generation) return;
      }
      const { gender } = settings;
      const [model, portrait] = await Promise.all([
        settings.bodyOnly ? null : source(settings.style),
        person(gender),
      ]);
      if (run !== generation) return;
      if (model) await readyGarment(model);
      if (run !== generation) return;
      if (avatar?.gender !== gender) {
        const next = createAvatar(portrait, gender);
        layers.body(next.group);
        await graphics.ready(next.group);
        if (run !== generation) return next.dispose();
        if (avatar) {
          scene.remove(avatar.group);
          avatar.dispose();
        }
        avatar = next;
        scene.add(avatar.group);
      }
      settings.portrait = portrait;
      const wearer = avatar.fit(settings);
      // Respect the actual nape-to-floor measurement without rescaling the
      // head or changing the reference figure's total height.
      const drop =
        settings.neckFloor == null ? 0 : settings.neckFloor / 100 - wearer.neck;
      const seam = wearer.neck + drop;
      state = settings;
      const next = (state.bodyOnly ? sizes.slice(0, 1) : sizes).map((size) => {
        if (state.bodyOnly) return avatar;
        const current = rigs.find(
          (r) => r.size === size && r.mode === state.style,
        );
        if (current) return current;
        const r = createRig(model, base, size, state.style, true);
        prepareGarment(r.garment, model);
        layers.hands(r.group.children[1]);
        return r;
      });
      const outgoing = rigs.filter((r) => r.garment && !next.includes(r));
      for (const r of outgoing) scene.remove(r.group);
      for (const r of next) if (!r.group.parent) scene.add(r.group);
      rigs = next;
      stage.classList.toggle("pair", rigs.length === 2);
      bounds = rigs.map((r, i) => {
        // Reserve the same headroom and floor in both views. A short person
        // must not become as tall as a tall person just because the coat hides.
        const top = Math.max(1.75, wearer.head + 0.059);
        const bottom = 0;
        if (state.bodyOnly) return { ...wearer, top, bottom };
        const fit = r.fit({
          ...settings,
          height: settings.height + drop * 100,
        });
        // Now, so its shaders are ready before the first frame needs them.
        layers.neck(r.group);
        const [, hands, portraitGroup] = r.group.children;
        portraitGroup.position.y = settings.height / 100;
        // Keep the hand centred in the stretched cuff. The original hand
        // tracks hip ease, whereas the cuff still blends waist and hip.
        const [chest, waist, hip] = fit.rings;
        const points = hands.geometry.attributes.position;
        for (let j = 0; j < points.count; j++) {
          const x = points.getX(j);
          if (Math.abs(x) < 0.15) continue;
          const distance = ((seam - points.getY(j)) * 83) / r.size.arm;
          const delta =
            THREE.MathUtils.lerp(
              THREE.MathUtils.lerp(
                chest.arm,
                waist.arm,
                THREE.MathUtils.smoothstep(distance, 0.24, 0.45),
              ),
              hip.arm,
              THREE.MathUtils.smoothstep(distance, 0.45, 0.64),
            ) - hip.arm;
          points.setX(j, x + Math.sign(x) * delta);
        }
        points.needsUpdate = true;
        const y = r.garment.position.y;
        setLabel(
          labels.children[i],
          r.size.name,
          settings.style !== settings.mode
            ? ""
            : " · " + r.size[state.mode] + " cm",
        );
        return {
          ...fit,
          stance: stance(r, avatar, { ...fit, neck: seam }, r.size[settings.style], settings, base),
          top,
          bottom,
          head: wearer.head,
          neck: seam,
          badge: y + r.anchors.get("badge").y,
        };
      });
      if (failure) problem(failure);
      else {
        if (turn) motion.select(nextMode, animate && !state.bodyOnly);
        showTime();
        message("");
      }
      resize();
      if (!prepared) {
        await graphics.ready(scene);
        prepared = true;
        if (run !== generation) return;
      }
      cancelAnimationFrame(pending);
      draw(performance.now());
      // Let go of the previous garment after the new one is drawn, so the
      // shaders they share are not thrown away and compiled again.
      for (const r of outgoing) r.dispose();
    },
  };
}
