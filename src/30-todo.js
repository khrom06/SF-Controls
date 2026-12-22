// ---- sf-todo-card ---------------------------------------------------------------------------------------------------------------------------
const TODO_I18N = {
  en: { title: "To-do", add: "Add an item…", addBtn: "Add", done: "Completed", clear: "Clear completed", empty: "Nothing to do", err: "Could not read the list", missing: "Entity not found: {id}", welcome: "Choose the to-do list to show" },
  fr: { title: "À faire", add: "Ajouter un élément…", addBtn: "Ajouter", done: "Terminés", clear: "Effacer les terminés", empty: "Rien à faire", err: "Liste illisible", missing: "Entité introuvable : {id}", welcome: "Choisissez la liste de tâches à afficher" },
  de: { title: "Aufgaben", add: "Eintrag hinzufügen…", addBtn: "Hinzufügen", done: "Erledigt", clear: "Erledigte löschen", empty: "Nichts zu tun", err: "Liste nicht lesbar", missing: "Entität nicht gefunden: {id}", welcome: "Wählen Sie die anzuzeigende Aufgabenliste" },
  es: { title: "Tareas", add: "Añadir elemento…", addBtn: "Añadir", done: "Completadas", clear: "Borrar completadas", empty: "Nada que hacer", err: "No se puede leer la lista", missing: "Entidad no encontrada: {id}", welcome: "Elige la lista de tareas que quieres mostrar" },
 nl: {"title": "Taken", "add": "Item toevoegen…", "addBtn": "Toevoegen", "done": "Voltooid", "clear": "Voltooide wissen", "empty": "Niets te doen", "err": "Lijst niet leesbaar", "missing": "Entiteit niet gevonden: {id}", welcome: "Kies de takenlijst die je wilt tonen" },
 it: {"title": "Da fare", "add": "Aggiungi elemento…", "addBtn": "Aggiungi", "done": "Completati", "clear": "Cancella completati", "empty": "Niente da fare", "err": "Elenco illeggibile", "missing": "Entità non trovata: {id}", welcome: "Scegli l'elenco di cose da fare da mostrare" },
 pt: {"title": "Tarefas", "add": "Adicionar item…", "addBtn": "Adicionar", "done": "Concluídas", "clear": "Limpar concluídas", "empty": "Nada a fazer", "err": "Lista ilegível", "missing": "Entidade não encontrada: {id}", welcome: "Escolha a lista de tarefas a mostrar" },
 pl: {"title": "Do zrobienia", "add": "Dodaj pozycję…", "addBtn": "Dodaj", "done": "Ukończone", "clear": "Wyczyść ukończone", "empty": "Nic do zrobienia", "err": "Nie można odczytać listy", "missing": "Nie znaleziono encji: {id}", welcome: "Wybierz listę zadań do wyświetlenia" },
 ru: {"title": "Задачи", "add": "Добавить пункт…", "addBtn": "Добавить", "done": "Выполнено", "clear": "Очистить выполненные", "empty": "Нечего делать", "err": "Не удалось прочитать список", "missing": "Сущность не найдена: {id}", welcome: "Выберите список задач для отображения" },
 zh: {"title": "待办", "add": "添加项目…", "addBtn": "添加", "done": "已完成", "clear": "清除已完成", "empty": "无待办事项", "err": "无法读取列表", "missing": "未找到实体：{id}", welcome: "请选择要显示的待办清单" },
 ar: {"title": "المهام", "add": "إضافة عنصر…", "addBtn": "إضافة", "done": "مكتملة", "clear": "مسح المكتملة", "empty": "لا شيء للقيام به", "err": "تعذّرت قراءة القائمة", "missing": "الكيان غير موجود: {id}", welcome: "اختر قائمة المهام التي تريد عرضها" },
};
const TODO_MIN_INTERVAL = 3000;

// Normalises what todo.get_items, or the todo/item/subscribe message ({ items }), gives for one entity into [{uid, summary, done, due}] (junk entries dropped).
function todoItems(resp, entityId) {
  const list = resp && (Array.isArray(resp.items) ? resp.items : resp.response && resp.response[entityId] && resp.response[entityId].items);
  return (Array.isArray(list) ? list : []).filter((i) => i && typeof i.summary === "string").map((i) => ({ uid: i.uid || i.summary, summary: i.summary, done: i.status === "completed", due: i.due || "" }));
}

class SFTodoCard extends SFCard {
  static getStubConfig(hass, entities) { return { entity: sfPick(hass, entities, "todo") }; }
  normalize(c) {
    this._items = []; this._error = false; this._inflight = false; this._dirty = true; this._last = 0; this._showDone = false; this._text = ""; this._unsubscribe();
    if (c.entity == null || c.entity === "") return { ...c, entity: "" };   // nothing chosen yet: the card shows a welcome message, not an error
    if (typeof c.entity !== "string" || !c.entity.startsWith("todo.")) throw new Error("entity: a todo.* entity is required");
    return { ...c };
  }
  signature() { const s = this._hass && this._hass.states[this._cfg.entity], v = s ? s.state + ":" + (s.last_updated || "") + ":" + sfName(this._hass, this._cfg.entity) + sfKey(s.attributes && s.attributes.supported_features) : "-"; if (v !== this._tdSig) { this._tdSig = v; this._dirty = true; this._expect(); } return v; }
  title() { return this._cfg.title || (this._st() && sfName(this._hass, this._cfg.entity)) || sfT(TODO_I18N, this._lang(), "title"); }
  _st() { return this._hass && this._hass.states[this._cfg.entity]; }
  tag() { const s = this._st(); return s && /^\d+$/.test(s.state) ? { cls: +s.state ? "warn" : "ok", text: s.state } : null; }
  get tick() { return 30000; }
  _draw() { this._subscribe(); this._fetch(); super._draw(); }
  // What this list accepts (Home Assistant bit flags: add 1, delete 2, update 4). A list that does not say is taken to accept everything.
  _can(bit) { const s = this._st(), f = s && s.attributes && s.attributes.supported_features; return typeof f !== "number" || !!(f & bit); }
  // Live list: Home Assistant sends the items at once, then at every change made anywhere (the entity itself does not change when an item is renamed).
  // When the subscription is refused, or on an old version, the list is read again at each change of the entity.
  _subscribe() {
    const c = this._hass && this._hass.connection, id = this._cfg && this._cfg.entity;
    if (!this.isConnected || !id || !this._st() || !c || typeof c.subscribeMessage !== "function" || (this._sub && this._sub.id === id && this._sub.c === c)) return;
    this._unsubscribe(); const sub = this._sub = { id, c, dead: false, off: null };
    Promise.resolve().then(() => c.subscribeMessage((m) => { if (this._sub !== sub) return; this._heard = Date.now(); this._items = todoItems(m, id); this._error = false; super._draw(); }, { type: "todo/item/subscribe", entity_id: id }))
      .then((off) => { if (this._sub === sub) sub.off = off; else if (typeof off === "function") off(); }).catch(() => { sub.dead = true; if (this._sub === sub) this._fetch(true); });
  }
  _unsubscribe() { const s = this._sub; this._sub = null; if (s && typeof s.off === "function") Promise.resolve().then(() => s.off()).catch(() => {}); }
  disconnectedCallback() { super.disconnectedCallback(); this._unsubscribe(); clearTimeout(this._wd); this._wd = null; }
  // The list must have changed: the live channel says so within a moment. When it stays silent (after a restart of Home Assistant or a reload of the integration it can
  // stay open and send nothing any more), it is opened again and the list is read.
  _expect() {
    if (!this._sub || this._sub.dead || this._wd) return;
    const since = Date.now() - 3000;   // the message may come a little before the new state
    this._wd = setTimeout(() => { this._wd = null; if (!this.isConnected || (this._heard || 0) >= since) return; this._unsubscribe(); this._subscribe(); this._fetch(true, true); }, TODO_MIN_INTERVAL);
  }
  _fetch(force, always) {
    if (!this._cfg || !this._hass || this._inflight || !this._st() || (!always && this._sub && !this._sub.dead)) return;
    if (!force && (!this._dirty || Date.now() - this._last < TODO_MIN_INTERVAL)) return;
    this._inflight = true; this._dirty = false; this._last = Date.now();
    Promise.resolve().then(() => this._hass.callWS({ type: "call_service", domain: "todo", service: "get_items", target: { entity_id: this._cfg.entity }, service_data: { status: ["needs_action", "completed"] }, return_response: true }))
      .then((r) => { this._items = todoItems(r, this._cfg.entity); this._error = false; })
      .catch(() => { this._error = true; this._dirty = true; })   // tried again at the next tick (30 s)
      .finally(() => { this._inflight = false; super._draw(); });
  }
  get css() { return `
    .add { display:flex; gap:8px; margin-bottom:10px; } .add input { flex:1; min-width:0; font:inherit; color:var(--sf-strong); background:rgb(var(--sf-cyan-rgb) / .07); border:1px solid rgb(var(--sf-cyan-rgb) / .3); border-radius:8px; padding:7px 10px; }
    .it { display:flex; align-items:center; gap:10px; padding:7px 4px; min-height:44px; border-top:1px solid rgb(var(--sf-cyan-rgb) / .12); } .it:first-of-type { border-top:0; }
    .bx { position:relative; width:20px; height:20px; flex:none; border-radius:6px; border:2px solid var(--sf-cyan); display:grid; place-items:center; background:none; padding:0; min-height:0; min-width:0; }
    .bx::after { content:""; position:absolute; inset:-14px; }   /* the box stays 20 px, the tap target is 48 x 48 px */
    .it.d .bx { background:var(--sf-green); border-color:var(--sf-green); color:var(--sf-on-accent); } .it.d .tx { text-decoration:line-through; color:var(--sf-dim); }
    .tx { flex:1; min-width:0; overflow-wrap:anywhere; color:var(--sf-strong); } .due { color:var(--sf-amber); font-size:12px; }
    .sec { margin:12px 0 4px; display:flex; justify-content:space-between; align-items:center; font-family:Orbitron, ui-sans-serif, sans-serif; font-size:12px; letter-spacing:.2em; text-transform:uppercase; color:var(--sf-dim); }
    .sec button { font-size:12px; padding:2px 8px; }   /* min-height 44 px comes from the base button rule */
    .sec [data-act="showdone"] { display:inline-flex; align-items:center; min-height:44px; }
    .add input { min-height:44px; }`; }
  body() {
    const L = this._lang(), t = (k, v) => sfT(TODO_I18N, L, k, v);
    if (!this._cfg.entity) return `<div class="empty">${sfEsc(t("welcome"))}</div>`;
    if (!this._st()) return `<div class="err">${sfEsc(t("missing", { id: this._cfg.entity }))}</div>`;
    const todo = this._items.filter((i) => !i.done), done = this._items.filter((i) => i.done);
    const upd = this._can(4), item = (i) => `<div class="it ${i.done ? "d" : ""}"><button class="bx" data-act="tgl" data-u="${sfEsc(i.uid)}" data-d="${i.done ? 1 : 0}" ${upd ? "" : "disabled "}role="checkbox" aria-checked="${i.done}" aria-label="${sfEsc(i.summary)}">${i.done ? "✓" : ""}</button><span class="tx">${sfEsc(i.summary)}</span>${i.due ? `<span class="due">${sfEsc(String(i.due).slice(0, 10))}</span>` : ""}</div>`;
    let h = !this._can(1) ? "" : `<form class="add" data-form="1"><input id="ni" type="text" maxlength="255" value="${sfEsc(this._text)}" placeholder="${sfEsc(t("add"))}" aria-label="${sfEsc(t("add"))}" autocomplete="off"><button type="submit">${sfEsc(t("addBtn"))}</button></form>`;
    if (this._error) h += `<div class="err">${sfEsc(t("err"))}</div>`;
    h += todo.length ? todo.map(item).join("") : (this._error ? "" : `<div class="empty">${sfEsc(t("empty"))}</div>`);
    if (done.length) {
      h += `<div class="sec"><span data-act="showdone" role="button" tabindex="0" aria-expanded="${this._showDone}">${this._showDone ? "▾" : "▸"} ${sfEsc(t("done"))} (${done.length})</span>${this._showDone && this._can(2) ? `<button data-act="clear">${sfEsc(t("clear"))}</button>` : ""}</div>`;
      if (this._showDone) h += done.map(item).join("");
    }
    return h;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this._bound) return; this._bound = true;
    this.shadowRoot.addEventListener("input", (e) => { if (e.target.id === "ni") this._text = e.target.value; });   // survives a redraw while the field has no focus
    this.shadowRoot.addEventListener("submit", (e) => {
      e.preventDefault(); const inp = this.shadowRoot.getElementById("ni"), v = inp && inp.value.trim(); if (!v) return;
      if (this._adding) return; this._adding = true; const typed = inp.value;
      this._svc("add_item", { item: v }).then((ok) => {   // the text stays until Home Assistant has accepted it
        this._adding = false; const now = this.shadowRoot.getElementById("ni"); if (ok && (!now || now.value === typed)) { this._text = ""; if (now) now.value = ""; }
      });
    });
  }
  _svc(service, data) {
    return this._send("todo", service, { entity_id: this._cfg.entity, ...data }).then((ok) => { this._dirty = true; this._last = 0; if (!ok && this._sub && !this._sub.dead) { this._unsubscribe(); this._subscribe(); } if (ok) this._expect(); this._fetch(true); return ok; });
  }
  onAct(el) {
    const a = el.dataset.act;
    if (a === "tgl") { const it = this._items.find((i) => String(i.uid) === el.dataset.u); if (it) { it.done = !it.done; super._draw(); this._svc("update_item", { item: it.uid, status: it.done ? "completed" : "needs_action" }); } }
    else if (a === "showdone") { this._showDone = !this._showDone; super._draw(); }
    else if (a === "clear") this._svc("remove_completed_items", {});
  }
}
// Visual editor: entity picker (to-do lists only), optional title, theme.
class SFTodoEditor extends SFEditor {
  schema() { return [{ name: "entity", required: true, selector: { entity: { domain: "todo" } } }, { name: "title", selector: { text: {} } }, sfThemeField(sfLang(this._hass))]; }
}
sfRegisterEditor(SFTodoCard, "sf-todo-card-editor", SFTodoEditor);
sfRegister("sf-todo-card", SFTodoCard, "SF To-do", { en: "To-do or shopping list: add, tick and clear items.", fr: "Liste de tâches ou de courses : ajouter, cocher et effacer.", de: "Aufgaben- oder Einkaufsliste: hinzufügen, abhaken, löschen.", es: "Lista de tareas o de la compra: añadir, marcar y borrar.", nl: "Taken- of boodschappenlijst: toevoegen, afvinken en wissen.", it: "Lista di cose da fare o della spesa: aggiungere, spuntare e cancellare.", pt: "Lista de tarefas ou de compras: adicionar, marcar e limpar.", pl: "Lista zadań lub zakupów: dodawanie, odhaczanie i czyszczenie.", ru: "Список дел или покупок: добавлять, отмечать и очищать.", zh: "待办或购物清单：添加、勾选和清除。", ar: "قائمة مهام أو مشتريات: إضافة وتأشير ومسح." });
window.__sfControls = { i18n: { fan: FAN_I18N, bar: BAR_I18N, todo: TODO_I18N, editor: SF_ED_I18N }, sfName, sfPick, sfAge, fanPeriod, fanSteps, fanPct, fanNotch, barNum, barColor, barFraction, todoItems };   // exposed for the test page only
