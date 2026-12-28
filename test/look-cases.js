// The cards of this repository, tried by test/look.html.
const st = (id, state, a = {}) => ({ entity_id: id, state, attributes: { friendly_name: id.split(".")[1], ...a }, last_changed: new Date().toISOString(), last_updated: new Date().toISOString(), context: {} });
const of = (l) => Object.fromEntries(l.map((s) => [s.entity_id, s]));
const LOOK = { file: "sf-controls.js", states: of([st("fan.a", "on", { percentage: 60, percentage_step: 33.3, preset_modes: ["eco", "boost"], preset_mode: "eco", oscillating: true, supported_features: 63 }), st("sensor.a", "42", { unit_of_measurement: "%" }), st("todo.a", "2", { supported_features: 15 })]),
  cards: [["sf-fan-card", { entity: "fan.a" }], ["sf-bar-card", { entities: ["sensor.a"] }], ["sf-todo-card", { entity: "todo.a" }]] };
