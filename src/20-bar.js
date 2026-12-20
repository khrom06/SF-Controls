// ---- sf-bar-card ----------------------------------------------------------------------------------------------------------------------------
const BAR_I18N = {
  en: { missing: "Entity not found: {id}", none: "Choose the entities to show" },
  fr: { missing: "Entité introuvable : {id}", none: "Choisissez les entités à afficher" },
  de: { missing: "Entität nicht gefunden: {id}", none: "Wählen Sie die anzuzeigenden Entitäten" },
  es: { missing: "Entidad no encontrada: {id}", none: "Elige las entidades que quieres mostrar" },
  nl: { missing: "Entiteit niet gevonden: {id}", none: "Kies de entiteiten die je wilt tonen" },
  it: { missing: "Entità non trovata: {id}", none: "Scegli le entità da mostrare" },
  pt: { missing: "Entidade não encontrada: {id}", none: "Escolha as entidades a mostrar" },
  pl: { missing: "Nie znaleziono encji: {id}", none: "Wybierz encje do wyświetlenia" },
  ru: { missing: "Сущность не найдена: {id}", none: "Выберите сущности для отображения" },
  zh: { missing: "未找到实体：{id}", none: "请选择要显示的实体" },
  ar: { missing: "الكيان غير موجود: {id}", none: "اختر الكيانات التي تريد عرضها" },
};
const BAR_COLORS = { cyan: "var(--sf-cyan)", green: "var(--sf-green)", amber: "var(--sf-amber)", red: "var(--sf-red)", violet: "var(--sf-violet)", grey: "var(--sf-grey)" };

// A colour given in the configuration: the WHOLE value must be a hex colour or an rgb() / hsl() function (no quote, semicolon or anything else can follow).
const BAR_COLOR_OK = /^(#[0-9a-f]{3,8}|rgba?\([\d\s,.%\/]+\)|hsla?\([\d\s,.%\/a-z]+\))$/i;
// Picks the severity band for a value: the band with the highest `from` that is <= value (bands may be given in any order).
function barColor(value, severity, fallback) {
  let best = null;
  for (const b of Array.isArray(severity) ? severity : []) if (b && Number.isFinite(+b.from) && value >= +b.from && (!best || +b.from > +best.from)) best = b;
  const c = best ? best.color : fallback;
  return BAR_COLORS[c] || (typeof c === "string" && BAR_COLOR_OK.test(c.trim()) ? c.trim() : BAR_COLORS.cyan);
}
// Fraction 0..1 of the bar that is filled; min == max or garbage yields 0 (never NaN).
function barFraction(v, min, max) { if (!Number.isFinite(v) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) return 0; return Math.min(1, Math.max(0, (v - min) / (max - min))); }

class SFBarCard extends SFCard {
  // Added from the card picker, the card arrives pointing at a real percentage sensor of this installation (the first available one), or shows the welcome message when there is none.
  static getStubConfig(hass, entities) { const id = sfPick(hass, entities, "sensor", (i, s) => s.attributes && s.attributes.unit_of_measurement === "%" && Number.isFinite(parseFloat(s.state))); return { entities: id ? [id] : [] }; }
  normalize(c) {
    const raw = [].concat(c.entities || [], c.entity || []);
    const rows = raw.map((r) => (typeof r === "string" ? { entity: r } : r)).filter((r) => r && typeof r.entity === "string");
    return { ...c, rows: rows.map((r) => ({ ...c.defaults, ...r })), min: sfNum(c.min, 0), max: sfNum(c.max, 100) };
  }
  signature() { const st = this._hass ? this._hass.states : {}; return this._cfg.rows.map((r) => { const s = st[r.entity]; return r.entity + ":" + (s ? (r.attribute ? s.attributes[r.attribute] : s.state) + ":" + (r.name ? "" : sfName(this._hass, r.entity)) : "-"); }).join("|") + this._theme(); }
  title() { return this._cfg.title || ""; }
  get css() { return `
    .row { padding:7px 4px; } .top { display:flex; justify-content:space-between; gap:10px; margin-bottom:5px; } .nm { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--sf-strong); }
    .v { color:var(--sf-text); white-space:nowrap; } .v small { color:var(--sf-dim); font-size:12px; } .track { position:relative; height:10px; border-radius:6px; background:rgb(var(--sf-cyan-rgb) / .1); border:1px solid rgb(var(--sf-cyan-rgb) / .2); overflow:hidden; }
    .fill { position:absolute; inset:0 auto 0 0; border-radius:6px; background:var(--col); box-shadow:0 0 10px var(--col); transition:width .5s ease; opacity:.92; }
    .tick { position:absolute; top:-2px; bottom:-2px; width:2px; background:var(--sf-strong); opacity:.8; } .na { color:var(--sf-dim); } .miss { margin:4px 0; }   /* --sf-grey is too faint for text in the dark theme */`; }
  body() {
    const L = this._lang(), st = this._hass ? this._hass.states : {}, c = this._cfg;
    if (!c.rows.length) return `<div class="empty">${sfEsc(sfT(BAR_I18N, L, "none"))}</div>`;
    return c.rows.map((r) => {
      const s = st[r.entity];
      if (!s) return `<div class="err miss" role="status">${sfEsc(sfT(BAR_I18N, L, "missing", { id: r.entity }))}</div>`;   // never a broken bar
      const raw = s ? (r.attribute ? s.attributes[r.attribute] : s.state) : undefined, v = sfNum(raw);
      const min = sfNum(r.min, c.min), max = sfNum(r.max, c.max), dec = Math.max(0, Math.min(6, Math.round(sfNum(r.decimals, Math.abs(v) < 10 ? 1 : 0))));
      const name = r.name || sfName(this._hass, r.entity), unit = r.unit != null ? r.unit : (s && s.attributes.unit_of_measurement) || "";
      const frac = barFraction(v, min, max), col = barColor(v, r.severity || c.severity, r.color || c.color || "cyan");
      const tgt = sfNum(r.target, NaN), tf = Number.isFinite(tgt) ? barFraction(tgt, min, max) : null;
      const val = Number.isFinite(v) ? `${sfEsc(v.toFixed(dec))}<small> ${sfEsc(unit)}</small>` : `<span class="na">${sfEsc(raw == null ? "–" : raw)}</span>`;
      return `<div class="row" data-act="info" data-id="${sfEsc(r.entity)}" role="button" tabindex="0"><div class="top"><span class="nm">${sfEsc(name)}</span><span class="v">${val}</span></div>`
        + `<div class="track" role="progressbar" aria-label="${sfEsc(name)}" aria-valuemin="${sfEsc(min)}" aria-valuemax="${sfEsc(max)}" aria-valuenow="${sfEsc(Number.isFinite(v) ? v : 0)}"><div class="fill" style="width:${sfEsc((frac * 100).toFixed(1))}%;--col:${sfEsc(col)}"></div>${tf != null ? `<i class="tick" style="left:${sfEsc((tf * 100).toFixed(1))}%"></i>` : ""}</div></div>`;
    }).join("");
  }
  onAct(el) { if (el.dataset.act === "info") sfMoreInfo(this, el.dataset.id); }
}
// Visual editor: the entities (a plain list of pickers), title, default min / max, theme. A row that was written as an object in YAML (severity,
// target, colour, unit…) stays untouched while its entity remains in the list; a newly picked entity is added as a plain id.
class SFBarEditor extends SFEditor {
  schema() { return [{ name: "title", selector: { text: {} } }, { name: "entities", selector: { entity: { multiple: true } } },
    { type: "grid", name: "", schema: [{ name: "min", selector: { number: { mode: "box" } } }, { name: "max", selector: { number: { mode: "box" } } }] }, sfThemeField(sfLang(this._hass))]; }
  _rows() { return [].concat(this._cfg.entities || [], this._cfg.entity || []).filter((r) => typeof r === "string" || (r && typeof r.entity === "string")); }
  data() { return { ...super.data(), entities: this._rows().map((r) => (typeof r === "string" ? r : r.entity)) }; }
  merge(v) {
    const out = { ...this._cfg }, rows = this._rows();
    for (const k of ["title", "min", "max", "theme"]) this._put(out, k, v[k]);
    // Each row written as an object is used at most once, in order: two rows on the same entity (different attributes) stay two distinct rows.
    const objs = rows.filter((r) => typeof r === "object");
    out.entities = (Array.isArray(v.entities) ? v.entities : []).filter((id) => typeof id === "string").map((id) => { const i = objs.findIndex((r) => r.entity === id); return i >= 0 ? objs.splice(i, 1)[0] : id; });
    delete out.entity; return out;
  }
}
sfRegisterEditor(SFBarCard, "sf-bar-card-editor", SFBarEditor);
sfRegister("sf-bar-card", SFBarCard, "SF Bar", "Horizontal bar gauges for one or more entities, with severity colours and an optional target marker.");
