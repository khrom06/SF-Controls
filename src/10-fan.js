// ---- sf-fan-card ----------------------------------------------------------------------------------------------------------------------------
// Fan features (Home Assistant bit flags): SET_SPEED 1, OSCILLATE 2, DIRECTION 4, PRESET_MODE 8.
const FAN_I18N = {
  en: { off: "OFF", on: "ON", speed: "Speed", presets: "Mode", osc: "Oscillate", dir: "Reverse", unavailable: "Unavailable", missing: "Entity not found: {id}", welcome: "Choose the fan to control" },
  fr: { off: "ARRÊT", on: "MARCHE", speed: "Vitesse", presets: "Mode", osc: "Oscillation", dir: "Inverser", unavailable: "Indisponible", missing: "Entité introuvable : {id}", welcome: "Choisissez le ventilateur à piloter" },
  de: { off: "AUS", on: "AN", speed: "Stufe", presets: "Modus", osc: "Schwenken", dir: "Umkehren", unavailable: "Nicht verfügbar", missing: "Entität nicht gefunden: {id}", welcome: "Wählen Sie den Ventilator aus" },
  es: { off: "APAGADO", on: "ENCENDIDO", speed: "Velocidad", presets: "Modo", osc: "Oscilar", dir: "Invertir", unavailable: "No disponible", missing: "Entidad no encontrada: {id}", welcome: "Elige el ventilador que quieres controlar" },
  nl: {"off": "UIT", "on": "AAN", "speed": "Snelheid", "presets": "Modus", "osc": "Zwenken", "dir": "Omkeren", "unavailable": "Niet beschikbaar", "missing": "Entiteit niet gevonden: {id}", "welcome": "Kies de ventilator die je wilt bedienen"},
  it: {"off": "SPENTO", "on": "ACCESO", "speed": "Velocità", "presets": "Modalità", "osc": "Oscillazione", "dir": "Inverti", "unavailable": "Non disponibile", "missing": "Entità non trovata: {id}", "welcome": "Scegli il ventilatore da controllare"},
  pt: {"off": "DESLIGADO", "on": "LIGADO", "speed": "Velocidade", "presets": "Modo", "osc": "Oscilar", "dir": "Inverter", "unavailable": "Indisponível", "missing": "Entidade não encontrada: {id}", "welcome": "Escolha o ventilador a controlar"},
  pl: {"off": "WYŁ.", "on": "WŁ.", "speed": "Prędkość", "presets": "Tryb", "osc": "Oscylacja", "dir": "Odwróć", "unavailable": "Niedostępny", "missing": "Nie znaleziono encji: {id}", "welcome": "Wybierz wentylator do sterowania"},
  ru: {"off": "ВЫКЛ", "on": "ВКЛ", "speed": "Скорость", "presets": "Режим", "osc": "Качание", "dir": "Реверс", "unavailable": "Недоступно", "missing": "Сущность не найдена: {id}", "welcome": "Выберите вентилятор для управления"},
  zh: {"off": "关", "on": "开", "speed": "风速", "presets": "模式", "osc": "摆头", "dir": "反转", "unavailable": "不可用", "missing": "未找到实体：{id}", "welcome": "请选择要控制的风扇"},
  ar: {"off": "إيقاف", "on": "تشغيل", "speed": "السرعة", "presets": "الوضع", "osc": "التأرجح", "dir": "عكس", "unavailable": "غير متوفر", "missing": "الكيان غير موجود: {id}", "welcome": "اختر المروحة التي تريد التحكم بها"},
};

// Rotor period in seconds for a speed percentage: 100 % -> 0.45 s per turn, 1 % -> 4 s; off -> 0 (no animation).
// Slider notches: a fan with N speeds (percentage_step = 100 / N) gets the notches 0..N, whatever N is; a fan without steps gets 0..100.
// Home Assistant numbers the speeds the same way: speed i is floor(i * 100 / N) %, and a percentage belongs to the speed ceil(pct * N / 100).
function fanSteps(step) { const s = sfNum(step, 1); return s > 1 ? Math.max(1, Math.min(100, Math.round(100 / s))) : 100; }
const fanPct = (i, n) => Math.floor((i * 100) / n + 1e-9), fanNotch = (pct, n) => Math.max(0, Math.min(n, Math.ceil((pct * n) / 100 - 1e-9)));
function fanPeriod(on, pct) { if (!on) return 0; const p = Math.min(100, Math.max(1, Number.isFinite(pct) ? pct : 50)); return +(4 - (p - 1) * (3.55 / 99)).toFixed(2); }

class SFFanCard extends SFCard {
  static getStubConfig(hass, entities) { return { entity: sfPick(hass, entities, "fan") }; }
  normalize(c) {
    this._drag = false;
    if (c.entity == null || c.entity === "") return { ...c, entity: "" };   // nothing chosen yet: the card shows a welcome message, not an error
    if (typeof c.entity !== "string" || !c.entity.startsWith("fan.")) throw new Error("entity: a fan.* entity is required");
    return { ...c };
  }
  _st() { return this._hass && this._hass.states[this._cfg.entity]; }
  signature() {
    const s = this._st(), a = (s && s.attributes) || {}; return s ? [s.state, a.percentage, a.percentage_step, a.preset_mode, a.preset_modes, a.oscillating, a.direction, sfName(this._hass, this._cfg.entity)].map(sfKey).join("|") : "-";
  }
  _hold() { return this._drag; }   // do not re-render under the user's finger
  _release() { if (!this._drag) return; this._drag = false; this._html = null; this._sig = null; this.hass = this._hass; }   // the finger is gone: back to the real state
  title() { return this._cfg.name || (this._st() ? sfName(this._hass, this._cfg.entity) : this._cfg.entity); }
  tag() { const s = this._st(), L = this._lang(); if (!s) return null; return s.state === "unavailable" ? { cls: "bad", text: sfT(FAN_I18N, L, "unavailable") } : { cls: s.state === "on" ? "ok" : "warn", text: sfT(FAN_I18N, L, s.state === "on" ? "on" : "off") }; }
  get css() { return `
    .stage { display:flex; justify-content:center; margin:2px 0 10px; } .stage svg { width:120px; height:120px; }
    .rotor { transform-origin:60px 60px; } .rotor.spin { animation:spin var(--p) linear infinite; } @keyframes spin { to { transform:rotate(360deg); } }
    .blade { fill:rgb(var(--sf-cyan-rgb) / .35); stroke:var(--sf-cyan); stroke-width:1.4; } .off .blade { fill:rgb(var(--sf-grey-rgb, 120 140 160) / .25); stroke:var(--sf-grey); }
    .hub { fill:var(--sf-bg1); stroke:var(--sf-cyan); stroke-width:2; } .ring { fill:none; stroke:rgb(var(--sf-cyan-rgb) / .3); stroke-width:2; }
    .ctl { display:flex; align-items:center; gap:12px; margin:8px 0; } .ctl label { width:84px; color:var(--sf-dim); font-size:12px; letter-spacing:.1em; text-transform:uppercase; }
    input[type=range] { flex:1; accent-color:var(--sf-cyan); height:44px; } .val { width:44px; text-align:right; color:var(--sf-strong); }
    .chips { display:flex; flex-wrap:wrap; gap:6px; flex:1; } .chips button.on, button.on { background:rgb(var(--sf-cyan-rgb) / .3); border-color:var(--sf-cyan); color:var(--sf-strong); }
    .dis { opacity:.7; pointer-events:none; }`; }
  body() {
    const s = this._st(), L = this._lang(), t = (k, v) => sfT(FAN_I18N, L, k, v);
    if (!this._cfg.entity) return `<div class="empty">${sfEsc(t("welcome"))}</div>`;
    if (!s) return `<div class="err">${sfEsc(t("missing", { id: this._cfg.entity }))}</div>`;
    const a = s.attributes || {}, on = s.state === "on", dead = s.state === "unavailable" || s.state === "unknown", feat = Number(a.supported_features) || 0;
    const pct = sfNum(a.percentage, on ? 100 : 0), per = fanPeriod(on, a.percentage == null ? NaN : pct), n = fanSteps(a.percentage_step), notch = fanNotch(pct, n), off = dead ? " disabled" : "";
    const blade = (r) => `<path class="blade" transform="rotate(${r} 60 60)" d="M60 60 C46 44 48 18 60 12 C72 18 74 44 60 60Z"/>`;
    let h = `<div class="stage ${on ? "" : "off"} ${dead ? "dis" : ""}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="ring" cx="60" cy="60" r="56"/><g class="rotor ${per ? "spin" : ""}" style="--p:${sfEsc(per || 1)}s">${blade(0)}${blade(120)}${blade(240)}</g><circle class="hub" cx="60" cy="60" r="9"/></svg></div>`;
    h += `<div class="ctl ${dead ? "dis" : ""}"><button data-act="power"${off} class="${on ? "on" : ""}" aria-pressed="${on}" aria-label="${sfEsc((this._cfg.name || sfName(this._hass, this._cfg.entity)) + ": " + t(on ? "on" : "off"))}">${sfEsc(t(on ? "on" : "off"))}</button>`;
    if ((feat & 1) || a.percentage != null) h += `<input id="sl" type="range" min="0" max="${n}" step="1" value="${notch}"${off} aria-label="${sfEsc(t("speed"))}" aria-valuetext="${sfEsc(Math.round(pct))} %"><span class="val" id="vv">${sfEsc(Math.round(pct))}%</span>`;
    h += `</div>`;
    if (Array.isArray(a.preset_modes) && a.preset_modes.length) h += `<div class="ctl ${dead ? "dis" : ""}"><label>${sfEsc(t("presets"))}</label><div class="chips">${a.preset_modes.map((m) => `<button data-act="preset"${off} data-m="${sfEsc(m)}" class="${a.preset_mode === m ? "on" : ""}" aria-pressed="${a.preset_mode === m}">${sfEsc(m)}</button>`).join("")}</div></div>`;
    if (feat & 2 || a.oscillating != null || (feat & 4) || a.direction) {
      h += `<div class="ctl ${dead ? "dis" : ""}"><label></label><div class="chips">`;
      if ((feat & 2) || a.oscillating != null) h += `<button data-act="osc"${off} class="${a.oscillating ? "on" : ""}" aria-pressed="${!!a.oscillating}">${sfEsc(t("osc"))}</button>`;
      if ((feat & 4) || a.direction) h += `<button data-act="dir"${off} class="${a.direction === "reverse" ? "on" : ""}" aria-pressed="${a.direction === "reverse"}">${sfEsc(t("dir"))}</button>`;
      h += `</div></div>`;
    }
    return h;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this._bound) return; this._bound = true;
    const r = this.shadowRoot;
    r.addEventListener("pointerdown", (e) => { if (e.target.id === "sl") this._drag = true; });
    r.addEventListener("input", (e) => { if (e.target.id === "sl") { const v = r.getElementById("vv"); const p = this._pct(e.target); if (v) v.textContent = p + "%"; e.target.setAttribute("aria-valuetext", p + " %"); } });
    r.addEventListener("change", (e) => {
      if (e.target.id !== "sl") return; this._drag = false;
      const pct = this._pct(e.target); if (!Number.isFinite(pct)) return;
      this._call(pct === 0 ? "turn_off" : "set_percentage", pct === 0 ? {} : { percentage: pct });
    });
    r.addEventListener("pointerup", () => { if (this._drag) setTimeout(() => this._release(), 400); });   // released without a change event
    r.addEventListener("pointercancel", () => this._release());                                             // the page was scrolled from the slider
  }
  disconnectedCallback() { super.disconnectedCallback(); this._drag = false; }
  _pct(sl) { return fanPct(Number(sl.value), Number(sl.max) || 100); }
  _call(service, data) { if (this._st()) this._send("fan", service, { entity_id: this._cfg.entity, ...data }); }
  onAct(el) {
    const s = this._st(); if (!s) return; const a = s.attributes || {};
    switch (el.dataset.act) {
      case "power": this._call(s.state === "on" ? "turn_off" : "turn_on", {}); break;
      case "preset": this._call("set_preset_mode", { preset_mode: el.dataset.m }); break;
      case "osc": this._call("oscillate", { oscillating: !a.oscillating }); break;
      case "dir": this._call("set_direction", { direction: a.direction === "reverse" ? "forward" : "reverse" }); break;
    }
  }
}
// Visual editor: entity picker (fans only), optional name, theme.
class SFFanEditor extends SFEditor {
  schema() { return [{ name: "entity", required: true, selector: { entity: { domain: "fan" } } }, { name: "name", selector: { text: {} } }, sfThemeField(sfLang(this._hass))]; }
}
sfRegisterEditor(SFFanCard, "sf-fan-card-editor", SFFanEditor);
sfRegister("sf-fan-card", SFFanCard, "SF Fan", { en: "Fan: animated rotor, speed, modes, oscillation and direction.", fr: "Ventilateur : rotor animé, vitesse, modes, oscillation et sens.", de: "Ventilator: animierter Rotor, Stufe, Modi, Schwenken und Drehrichtung.", es: "Ventilador: rotor animado, velocidad, modos, oscilación y sentido.", nl: "Ventilator: bewegende rotor, snelheid, modi, zwenken en draairichting.", it: "Ventilatore: rotore animato, velocità, modalità, oscillazione e direzione.", pt: "Ventilador: rotor animado, velocidade, modos, oscilação e sentido.", pl: "Wentylator: animowany wirnik, prędkość, tryby, oscylacja i kierunek.", ru: "Вентилятор: анимированный ротор, скорость, режимы, качание и направление.", zh: "风扇：动态转子、风速、模式、摆头和转向。", ar: "مروحة: دوّار متحرك، السرعة، الأوضاع، التأرجح والاتجاه." });
