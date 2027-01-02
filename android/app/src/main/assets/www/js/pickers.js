// Booboink Universal Edition · micv389 · v2.9.0 — Fork von SlimeCodex/Booboink (MIT)
// Custom glassmorphic inline pill-chip pickers replacing native fullscreen OS <select> modals:
// - Stays compact inside the Settings sheet (full-width glass tray expanding smoothly under each row)
// - Live 1-tap switching so you can cycle through cuts, patterns, themes & filters while watching the 3D view
// - Subtle visual mini-swatches for themes, patterns, finishes & shader looks.

import { t } from "./i18n.js";

const THEME_DOTS = {
  standard:       "linear-gradient(135deg, #c21533, #8c0019)",
  spring:         "linear-gradient(135deg, #fb7185, #4ade80)",
  summer:         "linear-gradient(135deg, #06b6d4, #fbbf24)",
  autumn:         "linear-gradient(135deg, #d97706, #9a3412)",
  winter:         "linear-gradient(135deg, #60a5fa, #e0f2fe)",
  christmas:      "linear-gradient(135deg, #dc2626, #fef2f2)",
  newyear:        "linear-gradient(135deg, #f59e0b, #fde68a)",
  carnival:       "linear-gradient(135deg, #ec4899, #eab308, #3b82f6)",
  valentine:      "linear-gradient(135deg, #f43f5e, #fbcfe8)",
  stpatrick:      "linear-gradient(135deg, #16a34a, #86efac)",
  easter:         "linear-gradient(135deg, #c084fc, #fde047)",
  flowerpower:    "linear-gradient(135deg, #f472b6, #fb923c, #facc15)",
  pride:          "linear-gradient(135deg, #ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7)",
  oktoberfest:    "repeating-linear-gradient(45deg, #2563eb 0 4px, #f8fafc 4px 8px)",
  halloween:      "linear-gradient(135deg, #f97316, #1f1b24)",
  lunarnewyear:   "linear-gradient(135deg, #dc2626, #fbbf24)",
  sakura:         "linear-gradient(135deg, #f9a8d4, #fff1f2)",
  cincodemayo:    "linear-gradient(135deg, #16a34a, #f8fafc, #dc2626)",
  midsommar:      "linear-gradient(135deg, #fde047, #60a5fa)",
  july4:          "linear-gradient(135deg, #1d4ed8, #f8fafc, #dc2626)",
  bastille:       "linear-gradient(90deg, #1d4ed8 0 33%, #f8fafc 33% 66%, #dc2626 66% 100%)",
  diwali:         "linear-gradient(135deg, #f59e0b, #9333ea)",
  diadelosmuertos:"linear-gradient(135deg, #a855f7, #f97316)",
  thanksgiving:   "linear-gradient(135deg, #b45309, #f59e0b)",
  sailor:         "repeating-linear-gradient(0deg, #1e3a8a 0 3px, #f8fafc 3px 6px)",
  cowgirl:        "radial-gradient(circle at 35% 35%, #262530 0 30%, #f5f5f4 32%)",
  safari:         "radial-gradient(circle at 35% 40%, #451a03 0 26%, #d97706 28%)",
  cyber:          "linear-gradient(135deg, #06b6d4, #ec4899)",
  latex:          "linear-gradient(135deg, #18181b, #52525b, #09090b)",
  disco:          "linear-gradient(135deg, #0ea5b7, #fde047)",
  sunset:         "linear-gradient(135deg, #ff7b54, #ec4899, #7c3aed)",
  pool:           "repeating-linear-gradient(135deg, #164da8 0 4px, #e8f4ff 4px 8px)",
  midnight:       "linear-gradient(135deg, #1e1b4b, #d49c32)",
  seifuku:        "linear-gradient(135deg, #1d3c7a, #dc2626)",
  maid:           "linear-gradient(135deg, #181620, #ffffff)",
  onsen:          "linear-gradient(135deg, #fff5eb, #38bdf8)",
  miko:           "linear-gradient(135deg, #ffffff 0 50%, #dc2626 50% 100%)",
  bunny:          "linear-gradient(135deg, #18181b, #f472b6)",
};

const PATTERN_DOTS = {
  solid:        "linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,255,255,0.12))",
  floral:       "radial-gradient(circle, #fde047 0 22%, #f472b6 24% 62%, #4ade80 64%)",
  snowflakes:   "radial-gradient(circle, #ffffff 0 35%, #38bdf8 38%)",
  stars:        "radial-gradient(circle, #fde047 0 34%, #92400e 38%)",
  tartan:       "repeating-linear-gradient(45deg, #991b1b 0 3px, #166534 3px 6px)",
  confetti:     "conic-gradient(#f43f5e, #fbbf24, #34d399, #60a5fa, #c084fc, #f43f5e)",
  clovers:      "radial-gradient(circle, #4ade80 0 42%, #14532d 45%)",
  leopard:      "radial-gradient(circle at 35% 35%, #3b1f0b 0 26%, #d97706 30%)",
  zebra:        "repeating-linear-gradient(135deg, #18181b 0 3px, #f4f4f5 3px 6px)",
  cow:          "radial-gradient(circle at 32% 35%, #18181b 0 34%, #fafaf9 38%)",
  gingham:      "repeating-linear-gradient(45deg, #2563eb 0 3px, #eff6ff 3px 6px)",
  stripes:      "repeating-linear-gradient(0deg, #e11d48 0 3px, #ffffff 3px 6px)",
  dots:         "radial-gradient(circle, #ffffff 0 28%, #ec4899 32%)",
  hearts:       "radial-gradient(circle, #f43f5e 0 38%, #ffe4e6 42%)",
  cobweb:       "radial-gradient(circle, #e4e4e7 0 20%, #18181b 24%)",
  camo:         "linear-gradient(135deg, #3f6212, #713f12 52%, #1a2e05)",
  rainbow:      "linear-gradient(135deg, #ef4444, #f59e0b, #22c55e, #3b82f6, #a855f7)",
  snake:        "repeating-linear-gradient(60deg, #4d7c0f 0 3px, #1c1917 3px 6px)",
  seigaiha:     "radial-gradient(circle at 50% 80%, #f59e0b 0 38%, #1e293b 42%)",
  starsstripes: "linear-gradient(90deg, #1d4ed8 0 46%, #dc2626 46% 72%, #f8fafc 72% 100%)",
  fiesta:       "linear-gradient(135deg, #16a34a, #ef4444 50%, #facc15)",
  tricolore:    "linear-gradient(90deg, #1d4ed8 0 33%, #f8fafc 33% 66%, #dc2626 66% 100%)",
  sequins:      "radial-gradient(circle at 30% 30%, #ffffff 0 22%, #22d3ee 28%, #0e7490 80%)",
  ombre:        "linear-gradient(135deg, #ff7b54, #ec4899 52%, #7c3aed)",
  checker:      "repeating-conic-gradient(#18181b 0 25%, #f8fafc 0 50%)",
  cherry:       "radial-gradient(circle at 42% 60%, #dc2626 0 34%, #dcfce7 38%)",
};

const FINISH_DOTS = {
  auto:    "linear-gradient(135deg, #f43f5e, #fbbf24)",
  fabric:  "linear-gradient(135deg, #d6c5dc, #7e6b88)",
  velvet:  "radial-gradient(circle at 30% 30%, #be123c, #4c0519)",
  satin:   "linear-gradient(135deg, #fdf2f8, #db2777 52%, #831843)",
  lace:    "repeating-radial-gradient(circle, rgba(255,255,255,0.75) 0 2px, rgba(40,16,32,0.85) 2px 4px)",
  fishnet: "repeating-linear-gradient(45deg, #18181b 0 2px, #a1a1aa 2px 4px)",
  latex:   "linear-gradient(135deg, #09090b, #71717a 42%, #09090b)",
  glitter: "radial-gradient(circle at 32% 30%, #ffffff 0 18%, #fbbf24 35%, #92400e 85%)",
  holo:    "linear-gradient(135deg, #38bdf8, #c084fc 48%, #f472b6 76%, #fde047)",
};

const LOOK_DOTS = {
  "0": "linear-gradient(135deg, #fb7185, #be123c)",
  "1": "linear-gradient(135deg, #3b0764, #f97316, #fde047)",
  "2": "linear-gradient(135deg, #94a3b8, #334155)",
  "3": "linear-gradient(135deg, #22d3ee, #082f49)",
  "4": "linear-gradient(135deg, #f8fafc, #64748b, #1e293b)",
  "5": "linear-gradient(135deg, #38bdf8, #f472b6, #a855f7)",
  "6": "linear-gradient(135deg, #fb7185, #881337)",
  "7": "linear-gradient(135deg, #2dd4bf, #f59e0b)",
  "8": "linear-gradient(135deg, #38bdf8, #f43f5e)",
};

const FX_DOTS = {
  none:     "linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.08))",
  sparkles: "radial-gradient(circle, #ffffff 0 28%, #fbbf24 35%, #92400e 85%)",
  confetti: "conic-gradient(#f43f5e, #fbbf24, #34d399, #38bdf8, #c084fc, #f43f5e)",
  hearts:   "radial-gradient(circle, #ff85b3 0 38%, #e11d48 45%)",
  petals:   "radial-gradient(circle, #fff0f6 0 38%, #f472b6 55%)",
  leaves:   "linear-gradient(135deg, #fbbf24, #ea580c, #b91c1c)",
  clovers:  "radial-gradient(circle, #4ade80 0 42%, #15803d 50%)",
  bats:     "linear-gradient(135deg, #1e1b4b, #7e22ce 55%, #f97316)",
};

const DOT_MAPS = {
  "sel-theme": THEME_DOTS,
  "sel-pattern": PATTERN_DOTS,
  "sel-finish": FINISH_DOTS,
  "sel-look": LOOK_DOTS,
  "sel-season-fx": FX_DOTS,
};

const instances = new Map();
let openPicker = null;

function getSwatchStyle(selectId, value) {
  return DOT_MAPS[selectId]?.[String(value)] ?? null;
}

function findRowAnchor(fieldEl) {
  const parent = fieldEl.parentElement;
  if (!parent || !parent.classList.contains("select-grid")) return fieldEl;
  if (fieldEl.classList.contains("full")) return fieldEl;

  // Walk visible .select-field siblings in .select-grid to see if fieldEl is in left column (col 0)
  // and paired with an immediate right-column sibling!
  let col = 0;
  const fields = [...parent.children].filter((el) => el.classList.contains("select-field") && !el.hidden);
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    const isFull = f.classList.contains("full");
    if (f === fieldEl) {
      if (col === 0 && i + 1 < fields.length && !fields[i + 1].classList.contains("full")) {
        return fields[i + 1];
      }
      return fieldEl;
    }
    if (isFull) col = 0;
    else col = (col + 1) % 2;
  }
  return fieldEl;
}

export function closeAllPickers() {
  if (!openPicker) return;
  openPicker.setOpen(false);
  openPicker = null;
}

function enhanceOne(selectEl) {
  if (!selectEl || instances.has(selectEl)) return instances.get(selectEl) ?? null;
  const fieldEl = selectEl.closest(".select-field");
  if (!fieldEl) return null;

  selectEl.classList.add("is-enhanced");
  selectEl.tabIndex = -1;
  selectEl.setAttribute("aria-hidden", "true");

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "cpick-btn";
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-expanded", "false");

  const dotEl = document.createElement("span");
  dotEl.className = "cpick-dot";
  dotEl.setAttribute("aria-hidden", "true");

  const valEl = document.createElement("span");
  valEl.className = "cpick-val";

  const chev = document.createElement("span");
  chev.className = "cpick-chev";
  chev.setAttribute("aria-hidden", "true");
  chev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

  btn.append(dotEl, valEl, chev);
  fieldEl.appendChild(btn);

  const tray = document.createElement("div");
  tray.className = "cpick-tray";
  tray.setAttribute("role", "listbox");
  tray.hidden = true;

  const trayHead = document.createElement("div");
  trayHead.className = "cpick-tray-head";
  const trayTitle = document.createElement("span");
  trayTitle.className = "cpick-tray-title";
  const trayClose = document.createElement("button");
  trayClose.type = "button";
  trayClose.className = "cpick-tray-close";
  trayClose.setAttribute("aria-label", t("close"));
  trayClose.innerHTML = "&times;";
  trayHead.append(trayTitle, trayClose);

  const chipGrid = document.createElement("div");
  chipGrid.className = "cpick-chips";
  tray.append(trayHead, chipGrid);

  let isOpen = false;

  function visibleOptions() {
    return [...selectEl.options].filter((o) => !o.hidden && !o.disabled);
  }

  function syncTrigger() {
    const vis = visibleOptions();
    const selOpt = selectEl.options[selectEl.selectedIndex];
    const opt = (selOpt && !selOpt.hidden && !selOpt.disabled) ? selOpt : (vis[0] ?? selectEl.options[0]);
    const lbl = opt ? opt.textContent : "";
    const val = opt ? opt.value : "";
    valEl.textContent = lbl;
    const sw = getSwatchStyle(selectEl.id, val);
    if (sw) {
      dotEl.style.background = sw;
      dotEl.hidden = false;
    } else {
      dotEl.hidden = true;
    }
    const fieldLbl = fieldEl.querySelector(".select-label")?.textContent?.trim() || selectEl.getAttribute("aria-label") || "";
    btn.setAttribute("aria-label", `${fieldLbl}: ${lbl}`);
    trayTitle.textContent = `${fieldLbl} (${vis.length})`;
  }

  function buildChips() {
    chipGrid.innerHTML = "";
    const opts = visibleOptions();
    const curVal = selectEl.value;
    const longLabels = selectEl.id === "sel-theme" || selectEl.id === "sel-pattern" || selectEl.id === "sel-look" || selectEl.id === "sel-male-cut" || selectEl.id === "sel-season-fx";
    chipGrid.classList.toggle("is-two-col", longLabels);
    chipGrid.classList.toggle("is-three-col", !longLabels);

    for (const opt of opts) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "cpick-chip" + (opt.value === curVal ? " active" : "");
      chip.dataset.val = opt.value;
      chip.setAttribute("role", "option");
      chip.setAttribute("aria-selected", String(opt.value === curVal));

      const sw = getSwatchStyle(selectEl.id, opt.value);
      if (sw) {
        const d = document.createElement("span");
        d.className = "cpick-dot";
        d.style.background = sw;
        d.setAttribute("aria-hidden", "true");
        chip.appendChild(d);
      }

      const txt = document.createElement("span");
      txt.className = "cpick-chip-txt";
      txt.textContent = opt.textContent;
      chip.appendChild(txt);
      if (opt.dataset.xxx === "1") {
        const xb = document.createElement("span");
        xb.className = "cpick-xxx-tag";
        xb.textContent = "XXX";
        chip.appendChild(xb);
      }

      chip.addEventListener("click", () => {
        if (selectEl.value !== opt.value) {
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
        }
        syncActiveChip();
        syncTrigger();
      });
      chipGrid.appendChild(chip);
    }
  }

  function syncActiveChip() {
    const curVal = selectEl.value;
    for (const chip of chipGrid.querySelectorAll(".cpick-chip")) {
      const on = chip.dataset.val === curVal;
      chip.classList.toggle("active", on);
      chip.setAttribute("aria-selected", String(on));
    }
  }

  function setOpen(next) {
    const want = Boolean(next);
    if (want === isOpen) return;
    if (want) {
      if (openPicker && openPicker !== api) openPicker.setOpen(false);
      const anchor = findRowAnchor(fieldEl);
      if (tray.parentElement !== anchor.parentElement || anchor.nextElementSibling !== tray) {
        anchor.insertAdjacentElement("afterend", tray);
      }
      buildChips();
      syncTrigger();
      tray.hidden = false;
      isOpen = true;
      btn.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
      openPicker = api;
      requestAnimationFrame(() => {
        tray.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
    } else {
      tray.hidden = true;
      isOpen = false;
      btn.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      if (openPicker === api) openPicker = null;
    }
  }

  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(!isOpen);
  });

  trayClose.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
  });

  selectEl.addEventListener("change", () => {
    syncTrigger();
    if (isOpen) syncActiveChip();
  });

  const api = {
    selectEl,
    btn,
    tray,
    setOpen,
    refresh() {
      syncTrigger();
      if (isOpen) buildChips();
    },
  };

  syncTrigger();
  instances.set(selectEl, api);
  return api;
}

export function initCustomPickers() {
  for (const sel of document.querySelectorAll("select.set-select")) {
    enhanceOne(sel);
  }
}

export function refreshCustomPickers(targetSelect = null) {
  if (targetSelect) {
    const inst = instances.get(targetSelect) ?? enhanceOne(targetSelect);
    inst?.refresh();
    return;
  }
  for (const sel of document.querySelectorAll("select.set-select")) {
    const inst = instances.get(sel) ?? enhanceOne(sel);
    inst?.refresh();
  }
}
