# SF Controls

**Three Home Assistant dashboard cards, in the HUD style of [SF Cards](https://github.com/khrom06/SF-Cards): a fan card, a bar-gauge card and a to-do card.** For anyone who wants a nicer fan, level bars or a shopping list on a dashboard, with no YAML needed: pick the entities in the **visual editor** (YAML works too).

[![HACS Default](https://img.shields.io/badge/HACS-default-41BDF5.svg)](https://hacs.xyz)
[![Live demo](https://img.shields.io/badge/live-demo-00e5ff)](https://khrom06.github.io/SF-Controls/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Add to HACS](https://img.shields.io/badge/HACS-open%20in%20HACS-00e5ff)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Controls&category=dashboard)

<p align="center"><img src="assets/controls.png" alt="SF Controls: fan, bar and to-do cards, dark and light" width="780"></p>

<p align="center"><img src="assets/controls.gif" alt="SF Controls: a fan card, level bars changing colour with thresholds and a to-do list being ticked" width="780"></p>
<p align="center"><sub>Animated with the real card and invented data ("Alex", fake sensors): not a real home. <a href="https://khrom06.github.io/SF-Controls/">Try it live</a>.</sub></p>

## Install

### Marketplace (Home Assistant 2026.11 and later) or HACS

> On a Home Assistant older than 2026.11 there is no Marketplace: install **HACS** first (see [hacs.xyz](https://hacs.xyz)), then follow the same steps.

SF Controls is in the default catalogue, so there is nothing to add by hand:

1. Open **Marketplace** (or **HACS** on older versions).
2. Search for **SF Controls** and click **Download**.
3. **Reload your browser** (hard refresh, or close and reopen the Home Assistant app). Home Assistant loads the cards for you.

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Controls&category=dashboard)

If your dashboards are in YAML mode, add the resource yourself (the exact URL is shown in **Settings → Dashboards → ⋮ → Resources** once installed):

```yaml
resources:
  - url: /hacsfiles/SF-Controls/sf-controls.js
    type: module
```

<details><summary>Cannot find it in the Marketplace or HACS (older version, or not in your catalogue yet)? Add it as a custom repository</summary>

Marketplace / HACS → ⋮ → *Custom repositories* → `https://github.com/khrom06/SF-Controls`, category **Dashboard**, then search for it and download as above.

</details>

<details><summary>Manual install</summary>

Download `sf-controls.js` from the [latest release](https://github.com/khrom06/SF-Controls/releases/latest) (or from [`dist/`](dist)), copy it to `/config/www/`, then **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/sf-controls.js`, type **JavaScript module**. Reload your browser.

</details>

Then edit a dashboard → **Add card** → search for **SF**. The new card arrives already pointing at one of your own entities (the first fan, the first percentage sensor, the first to-do list); click it to change it in the visual editor. A card with nothing chosen yet shows a short message ("Choose the entities to show"), never an error.

All cards: a **visual editor** (entity pickers, name or title, theme), light/dark theme (`theme: auto | dark | light`), keyboard accessible with 44 px touch targets, no dependencies.

**Languages:** English, French, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese and Arabic (right-to-left), picked from your Home Assistant profile (`language: xx` forces one; English for any other language). All translations were written by Claude (an AI), not by professional translators, and may contain mistakes: corrections are welcome as issues or pull requests.

**Names:** a card shows the name Home Assistant itself shows (`hass.formatEntityName`, Home Assistant 2026.4 and later, so it follows the "device + entity" naming of 2026.11), then the entity's `friendly_name` on older versions, then the entity id. A `name` / `title` you set always wins.

## `sf-fan-card`

An animated rotor whose speed follows the fan's speed, a speed slider that respects the fan's `percentage_step`, preset-mode buttons, and oscillation / direction toggles. Controls the fan does not support are hidden.

```yaml
type: custom:sf-fan-card
entity: fan.living_room
name: Living room fan     # optional
```

* Dragging the slider is local until you release it; a state update arriving mid-drag does not rebuild the control under your finger.
* Slider to 0 turns the fan off.

## `sf-bar-card`

Horizontal bar gauges for one or several entities, with severity colours and an optional target marker.

```yaml
type: custom:sf-bar-card
title: Levels
min: 0
max: 100
entities:
  - entity: sensor.water_tank
    severity:                       # the band with the highest `from` <= value wins
      - { from: 0,  color: red }
      - { from: 25, color: amber }
      - { from: 50, color: green }
  - entity: sensor.car_battery
    target: 80                      # draws a marker
  - entity: sensor.living_room_temperature
    min: 10
    max: 30
    color: violet                   # cyan | green | amber | red | violet | grey | #rrggbb
  - { entity: sensor.tank, attribute: level, unit: L, decimals: 2, name: Tank }
```

Missing or unavailable entities are shown as text, never as a broken bar. Colours are validated, so a config value cannot inject CSS.

## `sf-todo-card`

Add, check off and clear items of any `todo.*` entity (shopping list, local to-do, …).

```yaml
type: custom:sf-todo-card
entity: todo.shopping_list
title: Shopping        # optional
```

* Completed items are collapsed under a counter; *Clear completed* appears when expanded.
* The list is read with `todo.get_items` on load and after a change, at most once every 3 s, so many state updates cannot cause a query storm.
* Item text is HTML-escaped.

## Troubleshooting

* **"Custom element doesn't exist: sf-fan-card"** (or `sf-bar-card` / `sf-todo-card`): the file is not loaded. Check **Settings → Dashboards → ⋮ → Resources** for a `sf-controls.js` entry of type *JavaScript module* (the Marketplace / HACS adds it for you, except on YAML-mode dashboards: see above), then hard-refresh the browser. Open the file's URL in a browser tab: it must show JavaScript, not a "404".
* **Still the old version after an update:** hard-refresh (Ctrl+Shift+R). In the mobile app: **Settings → Companion app → Debugging → Reset frontend cache** (the label can vary with the app version). The browser console prints `SF-CONTROLS v…` when the file loads.
* **"Entity not found: …"** in a card: the entity id in the configuration does not exist (typo, renamed or deleted entity). Pick it again in the visual editor.
* **The card says "Choose the fan to control" (or the entities / the to-do list):** nothing is chosen yet. Edit the card and pick an entity.
* **The to-do card says "Could not read the list":** the `todo.get_items` call failed; check that the integration providing the list is loaded.
* **Two copies loaded:** the console says "already loaded … this copy is ignored". Remove the duplicate resource.
* Cards come from the community: Home Assistant does not test or support them. Report problems [here](https://github.com/khrom06/SF-Controls/issues).

## Tests

```bash
./test/run.sh   # build check, lint (incl. colour contrast), 925 render checks in headless Chrome
```

---

> **Made by Claude.** Designed and written by Claude (Anthropic's AI) working with its human partner. MIT licensed.
