// SF-kit — design tokens, card base class, entity names and visual-editor base of SF-Controls. Only the COLOUR TOKENS below are canonical for the SF family
// (identical hex values in every SF-* repository); the rest of this file is specific to this repository and not kept in sync with the others.
// Visual language: the palette and HUD frame of SF-Cards (https://github.com/khrom06/SF-Cards), so cards from different repos sit side by side.
const SF_VARS_DARK = `--sf-cyan:#00e5ff; --sf-amber:#ffb300; --sf-red:#ff4d6a; --sf-green:#2bff88; --sf-grey:#5b6b7d; --sf-text:#cfefff; --sf-dim:#7fa3bd;
    --sf-cyan-rgb:0 229 255; --sf-amber-rgb:255 179 0; --sf-red-rgb:255 77 106; --sf-green-rgb:43 255 136; --sf-fg-rgb:255 255 255; --sf-strong:#fff;
    --sf-bg0:#0d2440; --sf-bg1:#06101d; --sf-bg2:#03080f; --sf-on-accent:#03080f; --sf-violet:#b388ff; --sf-violet-rgb:179 136 255; --sf-pink:#ff4fd8; --sf-pink-rgb:255 79 216;`;
const SF_VARS_LIGHT = `--sf-cyan:#006f84; --sf-amber:#9a5700; --sf-red:#c8173d; --sf-green:#08783f; --sf-grey:#52687a; --sf-text:#1c3a4e; --sf-dim:#37536a;
    --sf-cyan-rgb:0 111 132; --sf-amber-rgb:154 87 0; --sf-red-rgb:200 23 61; --sf-green-rgb:8 120 63; --sf-fg-rgb:4 40 62; --sf-strong:#04141f;
    --sf-bg0:#fbfdff; --sf-bg1:#eef5fb; --sf-bg2:#e2edf6; --sf-on-accent:#fff; --sf-violet:#6a3bc4; --sf-violet-rgb:106 59 196; --sf-pink:#a80f78; --sf-pink-rgb:168 15 120;`;

const SF_BASE_CSS = `
  :host { display:block; ${SF_VARS_DARK} }
  :host([theme="light"]) { ${SF_VARS_LIGHT} }
  ${["amber", "green", "pink", "red"].map((a) => `:host([accent="${a}"]) { --sf-cyan:var(--sf-${a}); --sf-cyan-rgb:var(--sf-${a}-rgb); }`).join(" ")}
  * { box-sizing:border-box; }
  :host([dir="rtl"]) .hud { direction:rtl; } :host([dir="rtl"]) svg, :host([dir="rtl"]) .track, :host([dir="rtl"]) input[type=range] { direction:ltr; }
  .hud { position:relative; overflow:hidden; border-radius:14px; padding:16px 18px 18px; color:var(--sf-text);
    background: radial-gradient(ellipse at 50% -20%, var(--sf-bg0) 0%, var(--sf-bg1) 60%, var(--sf-bg2) 100%);
    border:1px solid rgb(var(--sf-cyan-rgb) / .22); font-family:'B612 Mono', ui-monospace, monospace; font-size:13px;
    box-shadow: inset 0 0 40px rgb(var(--sf-cyan-rgb) / .06), 0 0 22px rgb(var(--sf-cyan-rgb) / .07); }
  .hud::after { content:""; position:absolute; inset:0; pointer-events:none;
    background: repeating-linear-gradient(0deg, rgb(var(--sf-fg-rgb) / .022) 0 1px, transparent 1px 3px); }
  .c { position:absolute; width:14px; height:14px; border-color:var(--sf-cyan); border-style:solid; opacity:.8; }
  .c.tl { top:6px; left:6px; border-width:2px 0 0 2px; } .c.tr { top:6px; right:6px; border-width:2px 2px 0 0; }
  .c.bl { bottom:6px; left:6px; border-width:0 0 2px 2px; } .c.br { bottom:6px; right:6px; border-width:0 2px 2px 0; }
  .head { display:flex; align-items:center; gap:10px; margin-bottom:14px; font-family:Orbitron, ui-sans-serif, sans-serif; font-weight:700;
    font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:var(--sf-cyan); }
  .head .grow { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .head .tag { font-size:12px; letter-spacing:.12em; padding:2px 8px; border-radius:20px; border:1px solid currentColor; }
  .tag.ok { color:var(--sf-green); } .tag.warn { color:var(--sf-amber); } .tag.bad { color:var(--sf-red); }
  .empty { padding:18px 6px; text-align:center; color:var(--sf-dim); letter-spacing:.08em; }
  .msg { margin-top:10px; font-size:12px; } .err { color:var(--sf-red); padding:10px; border:1px dashed var(--sf-red); border-radius:8px; }
  [data-act] { cursor:pointer; }
  [data-act]:focus-visible, button:focus-visible, input:focus-visible { outline:2px solid var(--sf-cyan); outline-offset:2px; border-radius:6px; }
  button { font:inherit; color:inherit; background:rgb(var(--sf-cyan-rgb) / .1); border:1px solid rgb(var(--sf-cyan-rgb) / .35);
    border-radius:8px; padding:6px 12px; cursor:pointer; min-height:44px; min-width:44px; }
  button:hover { background:rgb(var(--sf-cyan-rgb) / .2); }
  .row { min-height:44px; }   /* every tap target is at least 44 x 44 px (WCAG 2.5.5 / Apple HIG) */
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration:.001ms !important; animation-iteration-count:1 !important; transition-duration:.001ms !important; } }
  :host([motion="off"]) *, :host([motion="off"]) *::before, :host([motion="off"]) *::after { animation:none !important; transition:none !important; }
  :host([look="calm"]) .hud { border-radius:16px; background:var(--sf-bg1); border-color:rgb(var(--sf-fg-rgb) / .14); box-shadow:none; } :host([look="calm"][theme="light"]) .hud { background:var(--sf-bg0); }
  :host([look="calm"]) .hud::after, :host([look="calm"]) .c { display:none; } :host([look="calm"]) .head { letter-spacing:.12em; color:var(--sf-text); }
`;

const sfEsc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sfNum = (v, d = NaN) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const sfLang = (hass) => String((hass && (hass.locale?.language || hass.language)) || "en").slice(0, 2).toLowerCase();
// Translation lookup with English fallback: sfT(dict, lang, key, {n: 3}) replaces {n}.
const sfT = (dict, lang, key, vars) => {
  let s = (dict[lang] && dict[lang][key]) ?? (dict.en && dict.en[key]) ?? key;
  // In right-to-left text, numbers with Latin units are isolated so "5 min" is not scrambled by the bidi algorithm.
  if (vars) for (const k of Object.keys(vars)) s = s.split("{" + k + "}").join(lang === "ar" ? "\u2066" + vars[k] + "\u2069" : String(vars[k]));
  return s;
};
// Human duration from seconds: "45 s", "12 min", "3 h 05", "2 d 4 h", with the units of the language ("2 j 4 h" in French).
const SF_UNITS = { fr: "s min h j", de: "s min h T", es: "s min h d", nl: "s min u d", it: "s min h g", pt: "s min h d", pl: "s min h d", ru: "с мин ч д", zh: "秒 分 时 天", ar: "ث د س ي" };
const sfAge = (sec, L) => {
  if (!Number.isFinite(sec) || sec < 0) return "–";
  const u = (SF_UNITS[L] || "s min h d").split(" ");
  if (sec < 90) return Math.round(sec) + " " + u[0];
  const m = Math.floor(sec / 60); if (m < 90) return m + " " + u[1];
  const h = Math.floor(m / 60); if (h < 48) return h + " " + u[2] + " " + String(m % 60).padStart(2, "0");
  return Math.floor(h / 24) + " " + u[3] + " " + (h % 24) + " " + u[2];
};
// A number with `d` decimals, written as the user's profile asks ("3,5" or "3.5"); always Latin digits, no thousands separator.
const SF_NUM_LOC = { comma_decimal: "en", decimal_comma: "de", space_comma: "de", quote_decimal: "en", none: "en" };
const sfFix = (n, d, hass, lang) => {
  const f = hass && hass.locale && hass.locale.number_format, loc = Object.prototype.hasOwnProperty.call(SF_NUM_LOC, f) ? SF_NUM_LOC[f] : lang || sfLang(hass);
  try { return new Intl.NumberFormat(loc + "-u-nu-latn", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }).format(n).replace(/[\u200e\u200f\u061c]/g, ""); } catch (e) { return n.toFixed(d); }
};
// A time of day from hours and minutes: "18:05", or "6:05 PM" when the user's profile asks for a 12-hour clock.
const sfHm = (h, m, hass) => { const mm = String(m).padStart(2, "0"); return hass && hass.locale && String(hass.locale.time_format) === "12" ? `${h % 12 || 12}:${mm} ${h < 12 ? "AM" : "PM"}` : `${String(h).padStart(2, "0")}:${mm}`; };
// A state or an attribute as text for a signature: an object is written out, never "[object Object]", and never throws.
const sfKey = (v) => { if (v === null || typeof v !== "object") return String(v); try { return JSON.stringify(v); } catch (e) { return "?"; } };
// Display name of an entity. Home Assistant 2026.11 changed the default name to "device + entity" and plans to deprecate the `friendly_name`
// attribute, so the name is asked to the frontend first: hass.formatEntityName(stateObj) (added in 2026.4, same function as the built-in cards;
// without a `name` argument it returns the default name the built-in cards show). Older frontends do not have it: friendly_name, then the entity id.
const sfName = (hass, id) => {
  const st = hass && hass.states && hass.states[id];
  if (st && typeof hass.formatEntityName === "function") {
    try { const n = hass.formatEntityName(st); if (typeof n === "string" && n.trim()) return n.trim(); } catch (e) { /* unexpected frontend: use the fallbacks below */ }
  }
  const f = st && st.attributes && st.attributes.friendly_name;
  return typeof f === "string" && f.trim() ? f.trim() : String(id);
};
// Card picker: the stub configuration points at a REAL entity of this installation. `entities` is what Home Assistant passes to getStubConfig
// (entity ids); with no hass or no list, hass.states is searched. `want(id, state)` filters; the first available match wins, else the first match.
const sfPick = (hass, entities, domain, want) => {
  const states = (hass && hass.states) || {}, ids = Array.isArray(entities) && entities.length ? entities : Object.keys(states);
  const ok = ids.filter((id) => typeof id === "string" && id.startsWith(domain + ".") && states[id] && (!want || want(id, states[id])));
  return ok.find((id) => states[id].state !== "unavailable" && states[id].state !== "unknown") || ok[0] || "";
};
const sfMoreInfo = (el, entityId) => el.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));

// Shown for a few seconds when Home Assistant refuses a command (its own message follows).
const SF_REFUSED = { en: "Home Assistant refused the command", fr: "Home Assistant a refusé la commande", de: "Home Assistant hat den Befehl abgelehnt", es: "Home Assistant ha rechazado la orden", nl: "Home Assistant heeft de opdracht geweigerd", it: "Home Assistant ha rifiutato il comando", pt: "O Home Assistant recusou o comando", pl: "Home Assistant odrzucił polecenie", ru: "Home Assistant отклонил команду", zh: "Home Assistant 拒绝了该命令", ar: "رفض Home Assistant الأمر" };
// Base class. Subclasses provide: normalize(config) -> config, signature() -> string (cheap; the card re-renders only when it changes),
// body() -> html string, title(), tag() (optional {cls,text}), css (optional), onAct(el, ev) for [data-act] clicks, tick (ms, optional timer).
// Re-rendering never loops: it happens on (a) a new signature, (b) setConfig, (c) the optional timer, nothing else.
class SFCard extends HTMLElement {
  constructor() {
    super(); this.attachShadow({ mode: "open" }); this._cfg = null; this._hass = null; this._sig = null; this._timer = null;
    this.shadowRoot.addEventListener("click", (ev) => { const el = ev.target.closest && ev.target.closest("[data-act]"); if (el && this.onAct) this.onAct(el, ev); });
    this.shadowRoot.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches && ev.target.matches("[data-act][role=button]")) { ev.preventDefault(); ev.target.click(); } });
  }
  setConfig(c) { if (!c || typeof c !== "object") throw new Error("Invalid configuration"); this._cfg = this.normalize(c); this._sig = null; this._draw(); }
  set hass(h) {
    this._hass = h; if (!this._cfg || (this._hold && this._hold())) return;   // _hold: a subclass keeps its display while a finger is on a slider
    const l = (h && h.locale) || {}, s = [this.signature(), this._lang(), l.number_format, l.time_format, this._theme(), this._opt("look"), this._opt("accent"), this._opt("motion")].join("~");
    if (s !== this._sig) { this._sig = s; this._draw(); }
  }
  get hass() { return this._hass; }
  connectedCallback() { this._css = null; if (this._cfg && this._hass) { this._sig = null; this.hass = this._hass; } if (this.tick && !this._timer) this._timer = setInterval(() => this._draw(), this.tick); }
  disconnectedCallback() { clearTimeout(this._msgT); this._msg = ""; if (this._timer) { clearInterval(this._timer); this._timer = null; } }
  // Language: the card's own `language` option wins, otherwise the Home Assistant UI language (first two letters, e.g. zh-Hans -> zh).
  _lang() { const o = this._cfg && this._cfg.language; return typeof o === "string" && o ? o.slice(0, 2).toLowerCase() : sfLang(this._hass); }
  // Sends a command. When Home Assistant refuses it, the card says so and shows the real state again. Resolves to true when it was accepted.
  _send(domain, service, data) {
    if (!this._hass) return Promise.resolve(false);
    let p; try { p = Promise.resolve(this._hass.callService(domain, service, data)); } catch (e) { p = Promise.reject(e); }
    return p.then(() => true, (e) => {
      this._msg = (SF_REFUSED[this._lang()] || SF_REFUSED.en) + (e && e.message ? ": " + String(e.message).slice(0, 200) : ""); this._html = null; SFCard.prototype._draw.call(this);
      clearTimeout(this._msgT); this._msgT = setTimeout(() => { this._msg = ""; SFCard.prototype._draw.call(this); }, 8000); return false;
    });
  }
  getCardSize() { return 3; }
// Look shared with SF-Cards: the card's own option wins, then the variable of the Home Assistant theme (--sf-theme, --sf-look, --sf-accent, --sf-motion).
  _opt(k) {
    const own = this._cfg && this._cfg[k]; if (own !== undefined && own !== null && own !== "") return String(own).trim().toLowerCase();
    const th = this._hass && this._hass.themes;
    if (!this._css || this._css.th !== th) {   // read once per Home Assistant theme: getComputedStyle on every state change would be slow
      const o = { th }; if (this.isConnected) { const cs = getComputedStyle(this.parentElement || this); for (const n of ["theme", "look", "accent", "motion"]) o[n] = cs.getPropertyValue("--sf-" + n).trim().replace(/['"]/g, "").toLowerCase(); this._css = o; } else return "";
    }
    return this._css[k] || "";
  }
  _theme() { const t = this._opt("theme"); if (t === "light" || t === "dark") return t; return this._hass && this._hass.themes && this._hass.themes.darkMode === false ? "light" : "dark"; }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: "auto" }; }   // sections view: as high as its content, never cut
  _draw() {
    if (!this._cfg) return;
    const root = this.shadowRoot, ae = root.activeElement;
    const keep = ae && ae.id ? { id: ae.id, value: ae.value, s: ae.selectionStart, e: ae.selectionEnd } : null;
    // The focused button is found again after the rewrite by what it does (its data-* attributes), so the keyboard does not start again from the top.
    const same = ae && !ae.id && ae.dataset && ae.dataset.act ? JSON.stringify(ae.dataset) : "", alike = (r) => [...r.querySelectorAll("[data-act]")].filter((n) => JSON.stringify(n.dataset) === same), nth = same ? alike(root).indexOf(ae) : -1;
    const acc = this._opt("accent"), pre = ["amber", "green", "pink", "red"].includes(acc) ? acc : "", hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(acc), rgb = hex && (hex[1].length === 3 ? [...hex[1]].map((x) => x + x) : hex[1].match(/../g)).map((x) => parseInt(x, 16)).join(" ");
    for (const [k, v] of [["accent", pre], ["look", this._opt("look") === "calm" ? "calm" : ""], ["motion", ["off", "false", "none"].includes(this._opt("motion")) ? "off" : ""]]) if (v) this.setAttribute(k, v); else this.removeAttribute(k);
    if (rgb) { this.style.setProperty("--sf-cyan", acc); this.style.setProperty("--sf-cyan-rgb", rgb); } else { this.style.removeProperty("--sf-cyan"); this.style.removeProperty("--sf-cyan-rgb"); }
    this.setAttribute("theme", this._theme()); this.setAttribute("dir", this._lang() === "ar" ? "rtl" : "ltr");
    let inner;
    try {
      const tag = this.tag ? this.tag() : null, ttl = this.title() || "";
      inner = `<div class="hud"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
        ${ttl || tag ? `<div class="head"><span class="grow">${sfEsc(ttl)}</span>${tag ? `<span class="tag ${tag.cls}">${sfEsc(tag.text)}</span>` : ""}</div>` : ""}${this.body()}${this._msg ? `<div class="err msg" role="alert">${sfEsc(this._msg)}</div>` : ""}</div>`;
    } catch (e) { inner = `<div class="hud"><div class="err">${sfEsc(this.constructor.name)}: ${sfEsc(e && e.message)}</div></div>`; }
    const html = `<style>${SF_BASE_CSS}${this.css || ""}</style>${inner}`;
    if (html === this._html) return;   // nothing new to show: the page is left alone (focus, animations, screen reader)
    this._html = html; root.innerHTML = html;
    // An alert already on screen is not announced again every time the card is rewritten.
    const said = new Set(); for (const n of root.querySelectorAll("[role=alert],[role=status]")) { const x = n.textContent; said.add(x); if (this._said && this._said.has(x)) n.removeAttribute("role"); } this._said = said;
    if (nth >= 0) { const l = alike(root); if (l.length) l[Math.min(nth, l.length - 1)].focus(); }
    if (keep) { const n = root.getElementById(keep.id); if (n) { if (n.value !== undefined && n.tagName === "INPUT" && n.type !== "range") n.value = keep.value; n.focus(); try { n.setSelectionRange(keep.s, keep.e); } catch (e) { /* not a text input */ } } }
  }
}
// Language of the page before any card has received `hass` (the card picker reads its texts when the file loads): Home Assistant's <html lang>, else its saved choice.
const sfPageLang = () => { let l = document.documentElement.lang; try { l = JSON.parse(localStorage.getItem("selectedLanguage") || "null") || l; } catch (e) { /* no saved language */ } return String(l || "en").slice(0, 2).toLowerCase(); };
// `description`: one text per language.
const sfRegister = (tag, cls, name, description) => {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((c) => c.type === tag)) window.customCards.push({ type: tag, name, description: description[sfPageLang()] || description.en, preview: false, documentationURL: "https://github.com/khrom06/SF-Controls" });
};

// Loads Home Assistant's form components (ha-form, ha-entity-picker), which the frontend only loads on demand: opening a card's editor
// with the Entities card's editor makes it load them. Same technique as SF-Cards. Without them the editor would stay empty on a fresh page.
let _sfFormReady;
const sfLoadHaForm = () => {
  if (!_sfFormReady) _sfFormReady = (async () => {
    try {
      if (customElements.get("ha-form") && customElements.get("ha-entity-picker")) return;
      const helpers = await window.loadCardHelpers();
      const c = await helpers.createCardElement({ type: "entities", entities: [] });
      await c.constructor.getConfigElement();
    } catch (e) { /* the form appears as soon as Home Assistant has loaded its components */ }
  })();
  return _sfFormReady;
};

// ---- visual editor ---------------------------------------------------------------------------------------------------------------------------
// Labels of the editor fields (the editor is built on Home Assistant's own <ha-form>, which supplies the entity pickers and inputs).
const SF_ED_I18N = {
  en: { entity: "Entity", entities: "Entities", name: "Name", title: "Title", theme: "Theme", min: "Minimum", max: "Maximum", auto: "Automatic", dark: "Dark", light: "Light" },
  fr: { entity: "Entité", entities: "Entités", name: "Nom", title: "Titre", theme: "Thème", min: "Minimum", max: "Maximum", auto: "Automatique", dark: "Sombre", light: "Clair" },
  de: { entity: "Entität", entities: "Entitäten", name: "Name", title: "Titel", theme: "Design", min: "Minimum", max: "Maximum", auto: "Automatisch", dark: "Dunkel", light: "Hell" },
  es: { entity: "Entidad", entities: "Entidades", name: "Nombre", title: "Título", theme: "Tema", min: "Mínimo", max: "Máximo", auto: "Automático", dark: "Oscuro", light: "Claro" },
  nl: { entity: "Entiteit", entities: "Entiteiten", name: "Naam", title: "Titel", theme: "Thema", min: "Minimum", max: "Maximum", auto: "Automatisch", dark: "Donker", light: "Licht" },
  it: { entity: "Entità", entities: "Entità", name: "Nome", title: "Titolo", theme: "Tema", min: "Minimo", max: "Massimo", auto: "Automatico", dark: "Scuro", light: "Chiaro" },
  pt: { entity: "Entidade", entities: "Entidades", name: "Nome", title: "Título", theme: "Tema", min: "Mínimo", max: "Máximo", auto: "Automático", dark: "Escuro", light: "Claro" },
  pl: { entity: "Encja", entities: "Encje", name: "Nazwa", title: "Tytuł", theme: "Motyw", min: "Minimum", max: "Maksimum", auto: "Automatyczny", dark: "Ciemny", light: "Jasny" },
  ru: { entity: "Сущность", entities: "Сущности", name: "Название", title: "Заголовок", theme: "Тема", min: "Минимум", max: "Максимум", auto: "Автоматически", dark: "Тёмная", light: "Светлая" },
  zh: { entity: "实体", entities: "实体", name: "名称", title: "标题", theme: "主题", min: "最小值", max: "最大值", auto: "自动", dark: "深色", light: "浅色" },
  ar: { entity: "الكيان", entities: "الكيانات", name: "الاسم", title: "العنوان", theme: "السمة", min: "الحد الأدنى", max: "الحد الأقصى", auto: "تلقائي", dark: "داكن", light: "فاتح" },
};
const sfThemeField = (L) => ({ name: "theme", selector: { select: { mode: "dropdown", options: ["auto", "dark", "light"].map((v) => ({ value: v, label: sfT(SF_ED_I18N, L, v) })) } } });

// Base class of the editors: one <ha-form> described by schema(). Only the fields named in the schema are written back; every other key of the
// configuration (severity bands, targets, language…) is kept exactly as it was, so opening the editor never loses what was typed in YAML.
class SFEditor extends HTMLElement {
  constructor() { super(); this._cfg = {}; this._hass = null; this._form = null; this._lang = null; }
  connectedCallback() { sfLoadHaForm(); }
  setConfig(c) { this._cfg = { ...c }; this._sync(true); }
  set hass(h) { this._hass = h; this._sync(false); }
  get hass() { return this._hass; }
  schema() { return []; }                    // subclass: ha-form schema, labels are the field names (translated by computeLabel)
  data() { return { theme: "auto", ...this._cfg }; }   // an absent theme is shown as "Automatic" (what the card does); subclasses may present other fields differently
  _put(out, k, v) {                          // write one form value; empty = remove the key; "auto" is not written unless the theme was already there
    if (v === undefined || v === null || v === "" || (k === "theme" && v === "auto" && !(k in this._cfg))) delete out[k]; else out[k] = v;
  }
  merge(value) {                             // subclass may map form values back to configuration values
    const out = { ...this._cfg };
    for (const f of this.schema()) this._put(out, f.name, value[f.name]);
    return out;
  }
  _sync(dataChanged) {
    if (!this._form) { this._form = document.createElement("ha-form"); this._form.addEventListener("value-changed", (ev) => this._changed(ev)); this.appendChild(this._form); dataChanged = true; }
    const f = this._form, L = sfLang(this._hass);
    if (this._lang !== L) { this._lang = L; f.computeLabel = (s) => sfT(SF_ED_I18N, L, s.name); f.schema = this.schema(); }
    f.hass = this._hass;
    if (dataChanged) f.data = this.data();
  }
  _changed(ev) {
    ev.stopPropagation();
    this._cfg = this.merge((ev.detail && ev.detail.value) || {});
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._cfg }, bubbles: true, composed: true }));
  }
}
const sfRegisterEditor = (cardClass, tag, editorClass) => {
  if (!customElements.get(tag)) customElements.define(tag, editorClass);
  cardClass.getConfigElement = () => document.createElement(tag);
};
