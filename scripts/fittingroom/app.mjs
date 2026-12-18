import { measurements, characters, minimums } from "engine/body.mjs";
import { sizeTable, suggestedSize } from "engine/fit.mjs";
import { drape } from "engine/drape.mjs";
import { createViewer } from "./viewer.mjs";
const el = (id) => document.getElementById(id);
const sizes = sizeTable(FIT_SIZES);
// Static R13 end frames at 520, 392 and 345. Only the full and parka
// chart entries are physical measurements. Keep estimates out of the table.
for (const size of sizes) {
  size.raised = size.full - ((size.full - size.parka) * 25) / 49;
  size.waist = size.full;
  size.jacket = (size.parka * 80) / 103;
}
const press = (node, on) => node.setAttribute("aria-pressed", String(on));
// Realistic adult ranges per figure, in cm. They keep the rig inside the
// shapes it can show well and still cover the people the sizes are made for.
// The rig's own height-based minimums still apply on top of these.
const ranges = {
  woman: { height: [150, 190], chest: [76, 130], waist: [60, 118], hips: [84, 135] },
  man: { height: [160, 205], chest: [84, 135], waist: [68, 125], hips: [86, 130] },
};
const range = (key, s = state) => {
  const [min, max] = ranges[s.gender][key];
  return key === "height"
    ? [min, max]
    : [Math.min(max, Math.max(min, minimums(s.height)[key])), max];
};
const clampBody = (s) => {
  for (const key of ["height", "chest", "waist", "hips"]) {
    const [min, max] = range(key, s);
    s[key] = Math.min(max, Math.max(min, s[key]));
  }
};
const initial = (gender) => {
  const { height, chest, waist, hips, projection } = characters[gender];
  return {
    height,
    chest,
    waist,
    hips,
    projection,
    gender,
    tone: "#d7a381",
    neckFloor: null,
    example: true,
  };
};
let state = {
  ...initial("woman"),
  bodyOnly: false,
  mode: "parka",
  style: "parka",
  index: 1,
  auto: true,
  other: null,
  measure: false,
  zipTool: false,
};
let snapshot,
  viewer,
  request = 0,
  revision = 0;
const selected = () => [sizes[state.index], sizes[state.other]].filter(Boolean);
const delta = (n) => Math.round(n * 10) / 10;
const cm = (n) => delta(n).toLocaleString("nb-NO") + " cm";
const seam = () => state.neckFloor ?? delta(state.height - 26.6);
const dialog = el("details");
const native = window.webkit?.messageHandlers?.studio;
if (native) {
  document.documentElement.classList.add("native");
  dialog.addEventListener("close", () => native.postMessage("ready"));
  native.postMessage("ready");
}
const names = {
  analysis: "Passform",
  options: "Visning",
  gallery: "I bruk",
  quick: "Apple Quick Look",
};
function sheet(key) {
  for (const k of Object.keys(names)) el(k).hidden = k !== key;
  el("dialogTitle").textContent = names[key];
  native?.postMessage("cover");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
el("close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && e.clientY < dialog.getBoundingClientRect().top)
    dialog.close();
};
el("more").onclick = () => sheet("options");
el("fit").onclick = () => sheet("analysis");
if (native) el("ar").textContent = "Se eksempel i RealityKit";
el("ar").onclick = () => {
  if (native) {
    dialog.close();
    native.postMessage("example");
  } else sheet("quick");
};
const photos = [
  ["8", "Parkas forfra"],
  ["10", "Parkas bakfra"],
  ["5", "I full lengde"],
  ["6", "Langform fra siden"],
  ["9", "Langform bakfra"],
  ["", "Håndmuffe"],
];
let photo = 0;
function showPhoto(step) {
  photo = (photo + step + photos.length) % photos.length;
  const [id, label] = photos[photo];
  el("photo").src =
    assets["photo" + id] ?? "../techdown" + (id ? "-" + id : "") + ".webp";
  el("photo").alt = label;
  el("photoLabel").textContent = label;
}
el("photos").onclick = () => {
  showPhoto(0);
  sheet("gallery");
};
el("prev").onclick = () => showPhoto(-1);
el("next").onclick = () => showPhoto(1);
function button(parent, label, fn) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = fn;
  el(parent).append(b);
  return b;
}
// Long lists get a chevron that dips now and then while more lies below.
function moreHint(scroller) {
  const holder = document.createElement("div");
  holder.className = "more";
  holder.innerHTML =
    '<button type="button" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>';
  scroller.append(holder);
  const check = () => {
    const below =
      scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    holder.hidden = below < 12;
  };
  holder.firstChild.onclick = () =>
    scroller.scrollBy({ top: scroller.clientHeight * 0.6, behavior: "smooth" });
  scroller.addEventListener(
    "scroll",
    () => {
      if (scroller.scrollTop > 8) holder.classList.add("seen");
      check();
    },
    { passive: true },
  );
  new ResizeObserver(check).observe(scroller);
  new MutationObserver(() => requestAnimationFrame(check)).observe(scroller, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["hidden"],
  });
  return check;
}
for (const id of ["editor", "panel", "details"]) moreHint(el(id));
// One native picker per figure on the stage. The height guide is shown in
// the system list only, where it helps the choice without crowding the room.
for (const id of ["size", "other"])
  el(id).append(
    ...sizes.map(
      ({ name, guide }, i) => new Option(name + " · " + guide + " cm", i),
    ),
  );
el("size").onchange = (e) => {
  const i = Number(e.target.value);
  // Picking the size already shown on the right swaps the two figures.
  if (state.other === i) state.other = state.index;
  state.auto = false;
  state.index = i;
  update();
};
function compareWith() {
  const i = state.index;
  return i === 3
    ? 2
    : i === 0
      ? 1
      : drape(sizes[i], state).some((r) => r.ease < 10) ||
          state.height > sizes[i].min + 5
        ? i + 1
        : i - 1;
}
el("compare").onclick = () => {
  state.other = state.other == null ? compareWith() : null;
  if (state.other != null) viewer?.reset();
  update();
};
el("other").onchange = (e) => {
  const i = Number(e.target.value);
  if (state.index === i) {
    state.index = state.other;
    state.auto = false;
  }
  state.other = i;
  update();
};
// The panel folds down to its main action so the figure gets the room.
el("grip").onclick = () => {
  const open = el("panel").classList.toggle("folded");
  el("grip").setAttribute("aria-expanded", String(!open));
  el("grip").setAttribute("aria-label", open ? "Vis valg" : "Skjul valg");
};
el("autoSize").onclick = () => {
  state.auto = true;
  state.other = null;
  dialog.close();
  update();
};
el("measure").onclick = () => {
  state.measure = !state.measure;
  if (state.measure) viewer?.reset();
  update();
};
for (const item of el("zones").children)
  item.onclick = () => {
    if (el("editor").hidden) sheet("analysis");
    else el("chest").scrollIntoView({ block: "center" });
  };
el("manualNeck").onchange = (e) => {
  state.neckFloor = e.target.checked ? Math.round(seam()) : null;
  state.example = false;
  update();
  if (e.target.checked) el("nape").scrollIntoView({ block: "nearest" });
};
function edit(show) {
  native?.postMessage(show ? "cover" : "ready");
  el("summary").hidden = show;
  el("editor").hidden = !show;
  if (show) {
    snapshot = { ...state };
    state.other = null;
    el("editor").scrollTop = 0;
  } else state.bodyOnly = false;
  update();
  el(show ? "cancel" : "customize").focus({ preventScroll: true });
}
el("customize").onclick = () => edit(true);
el("cancel").onclick = () => {
  state = snapshot;
  edit(false);
};
el("save").onclick = () => {
  state.other = snapshot.other;
  edit(false);
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !el("editor").hidden && !dialog.open)
    el("cancel").click();
});
el("restore").onclick = () => {
  Object.assign(state, initial(state.gender));
  update();
};
const genders = [...document.querySelectorAll("[data-gender]")];
for (const b of genders)
  b.onclick = () => {
    const gender = b.dataset.gender;
    if (state.example) Object.assign(state, initial(gender));
    else
      Object.assign(state, {
        gender,
        projection: characters[gender].projection,
      });
    update();
  };
el("bare").onclick = () => {
  state.bodyOnly = !state.bodyOnly;
  update();
};
const tones = ["#efd0b4", "#d7a381", "#bc8260", "#885137", "#553126"].map(
  (tone, i) => {
    const b = button("tones", "", () => {
      state.tone = tone;
      update();
    });
    b.style.setProperty("--tone", tone);
    b.setAttribute("aria-label", "Hudtone " + (i + 1));
    return () => press(b, state.tone === tone);
  },
);
const fields = [
  ["height", "Høyde", 155, 210],
  ...measurements,
  ["projection", "Profil", 0, 10],
  ["neckFloor", "Nakke", 115, 190],
].map(([key, title, min, max]) => {
  const label = document.createElement("label"),
    input = document.createElement("input"),
    out = document.createElement("output");
  label.className = "measurement";
  label.textContent = title;
  input.type = "range";
  input.id = key;
  input.min = min;
  input.max = max;
  input.setAttribute(
    "aria-label",
    key === "projection"
      ? "Brystprofil"
      : key === "neckFloor"
        ? "Nakke til gulv"
        : title,
  );
  label.append(input, out);
  el(key === "neckFloor" ? "nape" : "sliders").append(label);
  input.oninput = () => {
    state[key] = input.valueAsNumber;
    state.example = false;
    if (key === "height") state.neckFloor = null;
    update();
  };
  return () => {
    if (key === "neckFloor") {
      input.min = state.height - 32;
      input.max = state.height - 21;
    } else if (key in ranges.woman) [input.min, input.max] = range(key);
    input.value = state[key] ?? seam();
    out.textContent =
      key === "projection" ? input.value + "/10" : cm(Number(input.value));
    input.setAttribute("aria-valuetext", out.textContent);
  };
});
const modes = [...document.querySelectorAll("[data-mode]")];
function change(style, play = false) {
  dialog.close();
  const animate = play;
  state.style = style;
  state.mode = ["jacket", "parka"].includes(style) ? "parka" : "full";
  state.bodyOnly = false;
  state.zipTool = false;
  update(animate, true);
}
for (const b of modes) b.onclick = () => change(b.dataset.mode);
el("playMotion").onclick = () =>
  change(state.style === "full" ? "parka" : "full", true);
el("home").addEventListener("click", () => {
  dialog.close();
  state.zipTool = false;
  update(false, true);
});
el("zip").addEventListener("change", () => {
  state.zipTool = true;
  dialog.close();
  update();
});

function widthNote() {
  const input = el("width"),
    n = input.valueAsNumber;
  el("widthNote").textContent =
    input.validity.badInput || !input.validity.valid
      ? "Bruk 25–120 cm i hele eller halve centimeter."
      : input.value === ""
        ? "Mål flatt fra armhule til armhule."
        : selected()
            .map((s) => {
              const d = s.width - n;
              return (
                s.name +
                " er " +
                (d === 0
                  ? "like bred som"
                  : cm(Math.abs(d)) +
                    (d > 0 ? " bredere enn" : " smalere enn")) +
                " jakken din."
              );
            })
            .join(" ");
}
el("width").oninput = widthNote;
function analysis() {
  const list = selected(),
    profiles = list.map((size) => drape(size, state));
  const tight = profiles.map((p) =>
    p.reduce((a, b) => (a.ease <= b.ease ? a : b)),
  );
  for (const [i, r] of profiles[0].entries()) {
    const chip = el("zones").children[i];
    const name = measurements[i][1];
    const small = document.createElement("small");
    small.textContent = r.status;
    chip.replaceChildren(name + " " + cm(state[r.key]), small);
    chip.classList.toggle("tight", r.ease < 10);
  }
  const worst = tight[0];
  const zone = measurements.find((m) => m[0] === worst.key)[1].toLowerCase();
  const label = worst.ease <= 0 ? "Kan bli trang" : worst.status;
  el("result").textContent = label + (worst.ease < 10 ? " · " + zone : "");
  el("result").classList.toggle("alert", worst.ease < 10);
  el("note").textContent =
    (state.example ? "Eksempelmål. " : "") +
    "Minst plass ved " +
    zone +
    " i " +
    list[0].name +
    "." +
    (tight.some((t) => t.ease <= 0)
      ? " Ett eller flere mål når anslått plaggvidde. Modellen viser ikke hvor mye det strammer."
      : "");
  const table = document.createElement("table");
  const row = (label, values, alert = []) => {
    const tr = table.insertRow();
    [label, ...values].forEach((v, i) => {
      const cell = document.createElement(!i || !label ? "th" : "td");
      cell.textContent = v;
      if (alert[i - 1]) cell.className = "tight";
      tr.append(cell);
    });
  };
  row(
    "",
    list.map((s) => s.name),
  );
  measurements.forEach(([k, name], i) =>
    row(
      name + " · " + cm(state[k]),
      profiles.map((p) => p[i].status),
      profiles.map((p) => p[i].ease < 10),
    ),
  );
  row(
    "Rygglengde",
    list.map((s) => cm(s[state.mode])),
  );
  row(
    "Erme",
    list.map((s) => cm(s.arm)),
  );
  row(
    "Brystbredde, flatt",
    list.map((s) => cm(s.width)),
  );
  el("tables").replaceChildren(table);
  el("prediction").textContent =
    state.mode !== state.style
      ? "Plaggmålene gjelder før justering."
      : list
          .map((s) => {
            const h = delta(seam() - s[state.mode]);
            return (
              s.name +
              ": " +
              (h <= 0
                ? "Nederkanten når gulvet. Stoffet kan legge seg i folder."
                : "Omtrent " + cm(h) + " fra nederkanten bak til gulvet.")
            );
          })
          .join(" ");
  const suggestion = suggestedSize(sizes, state);
  el("autoSize").hidden = !suggestion || suggestion.limited || state.auto;
  if (suggestion)
    el("autoSize").textContent =
      "Bruk foreslått størrelse · " + sizes[suggestion.index].name;
  widthNote();
}
function sync() {
  clampBody(state);
  if (state.auto)
    state.index = suggestedSize(sizes, state)?.index ?? state.index;
  if (state.other === state.index) state.other = compareWith();
  const pair = state.other != null;
  const size = sizes[state.index];
  el("intro").textContent = cm(state.height);
  el("customize").title = state.example
    ? "Eksempelmål. Trykk for å legge inn dine egne."
    : "Dine mål. Trykk for å endre.";
  el("shop").href = el("back").href =
    "https://utekos.no/produkter/utekos-techdown?farge=havdyp&storrelse=" +
    size.code;
  el("manualNeck").checked = state.neckFloor != null;
  el("nape").hidden = state.neckFloor == null;
  el("bare").textContent = state.bodyOnly ? "Med TechDown" : "Uten TechDown";
  press(el("bare"), state.bodyOnly);
  press(el("measure"), state.measure);
  el("modes").hidden = state.bodyOnly || !el("fallback").hidden;
  for (const b of modes) press(b, b.dataset.mode === state.style);
  for (const b of genders) press(b, b.dataset.gender === state.gender);
  for (const render of [...fields, ...tones]) render();
  el("size").value = state.index;
  el("size").setAttribute(
    "aria-label",
    pair ? "Størrelse til venstre" : "Størrelse",
  );
  el("other").parentElement.hidden = !pair;
  if (pair) el("other").value = state.other;
  el("labels").hidden = state.bodyOnly;
  for (const [i, s] of selected().entries())
    el("labels").children[i].firstElementChild.textContent =
      s.name + (state.mode !== state.style ? "" : " · " + s[state.mode] + " cm");
  press(el("compare"), pair);
  el("compare").lastElementChild.textContent = pair ? "Vis én" : "Sammenlign";
  analysis();
}
function fallback(error) {
  console.error(error);
  ++revision;
  viewer?.stop();
  viewer = null;
  for (const id of [
    "load",
    "tools",
    "model",
    "scale",
    "zones",
    "zipRow",
    "playMotion",
    "motionBar",
    "motionNote",
    "bare",
    "home",
    "modes",
  ])
    el(id).hidden = true;
  el("options").querySelector("[data-mode]").hidden = true;
  el("stage").setAttribute("aria-busy", "false");
  el("fallback").hidden = false;
  sync();
}
function update(animate = false, change = false) {
  sync();
  el("stage").setAttribute("aria-busy", String(!!viewer));
  const run = ++revision;
  cancelAnimationFrame(request);
  if (!viewer) return;
  request = requestAnimationFrame(async () => {
    try {
      await viewer.set(
        { ...state, shape: state.hips / 100 },
        selected(),
        animate,
        change,
      );
      if (run === revision) {
        el("stage").setAttribute("aria-busy", "false");
        el("load").hidden = true;
      }
    } catch (error) {
      if (run === revision) fallback(error);
    }
  });
}
el("retry").onclick = () => location.reload();
el("model").addEventListener("webglcontextlost", () =>
  fallback(Error("3D-visningen ble avbrutt")),
);
try {
  viewer = createViewer(assets, sizes[0], assets.motion);
  update();
  if (CAPTURE)
    window.sample = async () => {
      const { bake } = await import("./sample.mjs");
      await bake(viewer.sample());
    };
} catch (error) {
  fallback(error);
}
