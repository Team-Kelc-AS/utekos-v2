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
  shown,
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
      scroller.classList.toggle("scrolled", scroller.scrollTop > 2);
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
for (const id of ["editorBody", "panel", "details"]) moreHint(el(id));
// One size picker per figure, in the top bar. The list opens under it with
// the height each size is made for, the suggestion for this figure and, when
// comparing, which size the other figure wears. Choosing that one swaps them.
const picks = [el("sizePick"), el("otherPick")],
  menu = el("sizeMenu");
let menuSlot = null;
function chooseSize(slot, i) {
  if (slot === 0) {
    if (state.other === i) state.other = state.index;
    state.index = i;
  } else {
    if (state.index === i) state.index = state.other;
    state.other = i;
  }
  state.auto = false;
  update();
}
const svg = (d) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function closeMenu(refocus) {
  if (menuSlot == null) return;
  const pick = picks[menuSlot];
  menuSlot = null;
  menu.hidden = true;
  pick.setAttribute("aria-expanded", "false");
  if (refocus) pick.focus({ preventScroll: true });
}
function openMenu(slot) {
  if (menuSlot === slot) return closeMenu(true);
  closeMenu(false);
  menuSlot = slot;
  const pair = state.other != null;
  const current = slot ? state.other : state.index;
  const partner = pair ? (slot ? state.index : state.other) : null;
  const suggestion = suggestedSize(sizes, state)?.index;
  menu.replaceChildren();
  menu.setAttribute(
    "aria-label",
    pair ? (slot ? "Størrelse til høyre" : "Størrelse til venstre") : "Størrelse",
  );
  for (const [i, size] of sizes.entries()) {
    const option = document.createElement("button");
    option.type = "button";
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", String(i === current));
    option.tabIndex = -1;
    option.innerHTML = svg("m5 12.5 4.5 4.5L19 7.5") + "<span><b></b><small></small></span><i></i>";
    option.querySelector("b").textContent = size.name;
    option.querySelector("small").textContent = "Høyde " + size.guide + " cm";
    const tag =
      i === partner
        ? slot
          ? "Til venstre"
          : "Til høyre"
        : i === suggestion
          ? "Anbefalt"
          : "";
    option.querySelector("i").textContent = tag;
    option.querySelector("i").className = i === partner ? "" : "hint";
    option.querySelector("i").hidden = !tag;
    option.onclick = () => {
      closeMenu(true);
      if (i !== current) chooseSize(slot, i);
    };
    menu.append(option);
  }
  picks[slot].setAttribute("aria-expanded", "true");
  menu.hidden = false;
  const anchor = picks[slot].getBoundingClientRect();
  const width = menu.offsetWidth,
    height = menu.offsetHeight;
  const left = Math.min(
    Math.max(8, anchor.left + anchor.width / 2 - width / 2),
    innerWidth - width - 8,
  );
  let top = anchor.bottom + 8;
  if (top + height > innerHeight - 8)
    top = Math.max(8, anchor.top - height - 8);
  menu.style.left = left + "px";
  menu.style.top = top + "px";
  menu.style.transformOrigin =
    anchor.left + anchor.width / 2 - left + "px " + (top > anchor.top ? "0" : "100%");
  menu.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
}
picks.forEach((pick, slot) => (pick.onclick = () => openMenu(slot)));
menu.addEventListener("keydown", (e) => {
  const options = [...menu.children];
  const at = options.indexOf(document.activeElement);
  const go = (i) => options[(i + options.length) % options.length].focus();
  if (e.key === "ArrowDown") go(at + 1);
  else if (e.key === "ArrowUp") go(at - 1);
  else if (e.key === "Home") go(0);
  else if (e.key === "End") go(-1);
  else if (e.key === "Escape") closeMenu(true);
  else if (e.key === "Tab") return closeMenu(false);
  else return;
  e.preventDefault();
  e.stopPropagation();
});
document.addEventListener(
  "pointerdown",
  (e) => {
    if (menuSlot != null && !menu.contains(e.target) && !picks[menuSlot].contains(e.target))
      closeMenu(false);
  },
  true,
);
addEventListener("resize", () => closeMenu(false));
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
// The panel folds down to its main action so the figure gets the room.
// Tap or drag the handle, drag the panel's own surface, or tap a folded panel
// anywhere outside its buttons to bring it back.
const panel = el("panel"),
  grip = el("grip");
const side = matchMedia("(min-width: 700px) and (min-aspect-ratio: 1/1)"),
  calm = matchMedia("(prefers-reduced-motion: reduce)");
function slide(offset) {
  panel.style.transition = "none";
  panel.style.transform = offset ? `translateY(${offset}px)` : "";
  if (!offset || calm.matches) return (panel.style.transform = "");
  panel.getBoundingClientRect();
  panel.style.transition = "transform .36s cubic-bezier(.2, .85, .25, 1)";
  panel.style.transform = "";
}
function fold(folded) {
  const before = panel.getBoundingClientRect().top;
  panel.style.transition = "none";
  panel.style.transform = "";
  panel.classList.toggle("folded", folded);
  grip.setAttribute("aria-expanded", String(!folded));
  grip.setAttribute("aria-label", folded ? "Vis valg" : "Skjul valg");
  slide(before - panel.getBoundingClientRect().top);
}
const isFolded = () => panel.classList.contains("folded");
// Keyboard and assistive technology click the handle without a pointer.
grip.onclick = (e) => {
  if (e.detail === 0) fold(!isFolded());
};
let drag = null;
panel.addEventListener("pointerdown", (e) => {
  if (side.matches || e.button !== 0 || !panel.contains(e.target)) return;
  const own = e.target === grip;
  if (
    !own &&
    e.target.closest("button, a, input, label, #editorBody, .tip")
  )
    return;
  drag = { id: e.pointerId, y: e.clientY, offset: 0, own, moved: false, trail: [] };
});
addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dy = e.clientY - drag.y;
  if (!drag.moved) {
    if (Math.abs(dy) < 6) return;
    drag.moved = true;
    panel.style.transition = "none";
  }
  // Follow the finger the way it can go; resist the way it cannot.
  drag.offset = isFolded()
    ? dy < 0
      ? dy * 0.35
      : dy * 0.12
    : dy > 0
      ? dy
      : dy * 0.18;
  panel.style.transform = `translateY(${drag.offset}px)`;
  drag.trail.push([e.timeStamp, e.clientY]);
  if (drag.trail.length > 6) drag.trail.shift();
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { moved, offset, own, trail } = drag;
  const dy = e.clientY - drag.y;
  drag = null;
  if (e.type === "pointercancel") return slide(offset);
  if (!moved) {
    if (own) fold(!isFolded());
    else if (isFolded()) fold(false);
    return;
  }
  const [t0, y0] = trail[0] ?? [e.timeStamp, e.clientY];
  const speed = (e.clientY - y0) / Math.max(16, e.timeStamp - t0);
  if (!isFolded() && (dy > 56 || speed > 0.5)) fold(true);
  else if (isFolded() && (dy < -24 || speed < -0.4)) fold(false);
  else slide(offset);
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);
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
    el("editorBody").scrollTop = 0;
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
// Escape cancels the editor, unless it is closing an info bubble: that
// Escape belongs to the bubble, and must not throw away the measurements.
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    !el("editor").hidden &&
    !dialog.open &&
    !document.querySelector(".tip:popover-open")
  )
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
  el("otherPick").hidden = !pair;
  for (const [slot, i] of [state.index, state.other].entries())
    if (i != null)
      picks[slot].setAttribute(
        "aria-label",
        (pair ? (slot ? "Størrelse til høyre: " : "Størrelse til venstre: ") : "Størrelse: ") +
          sizes[i].name,
      );
  el("labels").hidden = state.bodyOnly;
  for (const [i, s] of selected().entries()) {
    const [name, length] = picks[i].children;
    name.textContent = s.name;
    length.textContent =
      state.mode !== state.style ? "" : " · " + s[state.mode] + " cm";
  }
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
        shown = { ...state };
        el("stage").setAttribute("aria-busy", "false");
        el("load").hidden = true;
      }
    } catch (error) {
      if (run !== revision) return;
      if (!shown || !viewer) return fallback(error);
      // Keep what already works on screen when the next model cannot be
      // fetched, and go back to the choices it was drawn with.
      console.error(error);
      state = { ...shown };
      sync();
      el("stage").setAttribute("aria-busy", "false");
      viewer.notify("Fikk ikke hentet modellen. Sjekk nettet og prøv igjen.");
    }
  });
}
el("retry").onclick = () => location.reload();
const loadText = el("load").textContent;
// The phone took the graphics away for a moment. Show it, and carry on.
function interrupted(active) {
  if (!viewer) return;
  el("load").textContent = active ? "Starter 3D på nytt …" : loadText;
  el("load").hidden = !active && !!shown;
}
try {
  viewer = createViewer(assets, sizes[0], assets.motion, { interrupted, failed: fallback });
  update();
  if (CAPTURE)
    window.sample = async () => {
      const { bake } = await import("./sample.mjs");
      await bake(viewer.sample());
    };
} catch (error) {
  fallback(error);
}
