<p align="center"><img src="assets/logo.png" alt="SF Controls logo" width="128"></p>

# SF Controls

**Three Home Assistant dashboard cards, in the HUD style of [SF Cards](https://github.com/khrom06/SF-Cards): a fan card, a bar-gauge card and a to-do card.** For anyone who wants a nicer fan, level bars or a shopping list on a dashboard, with no YAML needed for the basics: pick the entities in the **visual editor**. Colours that change with the level, and the target mark, need a few lines of YAML (example below).

[![HACS Default](https://img.shields.io/badge/HACS-default-41BDF5.svg)](https://hacs.xyz)
[![Live demo](https://img.shields.io/badge/live-demo-00e5ff)](https://khrom06.github.io/SF-Controls/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<p align="center"><img src="assets/controls.png" alt="SF Controls: fan, bar and to-do cards, dark and light" width="780"></p>

<p align="center"><img src="assets/controls.gif" alt="SF Controls: a fan card, level bars changing colour with thresholds and a to-do list being ticked" width="780"></p>
<p align="center"><sub>Animated with the real card and invented data ("Alex", fake sensors): not a real home. <a href="https://khrom06.github.io/SF-Controls/">Try it live</a>.</sub></p>

## Installation

### Home Assistant 2026.11 and later: Marketplace

1. Open **Settings → Marketplace** and search for **SF Controls**.
2. Open it and press **Install**.
3. **Reload your browser** (or close and reopen the app). Home Assistant loads the cards for you, and offers the updates in **Settings** like any other.

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=khrom06&repository=SF-Controls&category=dashboard)

<details><summary>It is not in the list?</summary>

In the Marketplace, choose **Add from link** and paste `https://github.com/khrom06/SF-Controls`, category **Dashboard**. The Marketplace may ask you to connect a (free) GitHub account first.

</details>

### Older versions: HACS

There is no Marketplace before 2026.11: install [HACS](https://hacs.xyz) first, then search for **SF Controls** there, press **Download** and reload the browser.

<details><summary>By hand, or dashboards in YAML mode</summary>

* **By hand:** download `sf-controls.js` from the [latest release](https://github.com/khrom06/SF-Controls/releases/latest), copy it to `/config/www/`, then **Settings → Dashboards → ⋮ → Resources → Add resource**: URL `/local/sf-controls.js`, type **JavaScript module**. Reload the browser.
* **YAML mode:** the resource is not added for you. Add it yourself:

```yaml
resources:
  - url: /hacsfiles/SF-Controls/sf-controls.js
    type: module
```

</details>

### Add the card

Then edit a dashboard → **Add card** → search for **SF**. The new card arrives already pointing at one of your own entities (the first fan, the first percentage sensor, the first to-do list); click it to change it in the visual editor. A card with nothing chosen yet shows a short message ("Choose the entities to show"), never an error.

All cards: a **visual editor** (entity pickers, name or title, colours and style), keyboard accessible with 44 px touch targets, no dependencies.

**Colours and style.** Edit the card, open **Colours and style** at the top: dark, light, the colours of Home Assistant or your own two colours, and three styles (Neon, Calm, Glass). Nothing to write.

<p align="center"><img src="assets/anim/styles.gif" alt="The same card in Neon, Calm, Glass and with chosen colours" width="720"></p>

- **All your SF cards at once:** press **Use this look for all my SF cards** (administrators only), then press it again to confirm. SF Cards and the other SF projects follow too, once updated.
- **One card only:** choose what you want and save. What is written on a card always wins.
- **Glass** lets the background of the dashboard show through. It looks best with a background picture. If a tablet gets slow, choose **Calm**.

In YAML, or in your own Home Assistant theme file (a line such as `sf-look: calm`):

| Option | Theme variable | Values |
|---|---|---|
| `theme` | `--sf-theme` | `auto` (follows Home Assistant, what you get if you choose nothing), `dark`, `light`, `ha` (the colours of Home Assistant), `custom` (your colours) |
| `background` | `--sf-background` | with `custom`: `"#rrggbb"` |
| `accent` | `--sf-accent` | `cyan` (default), `amber`, `green`, `pink`, `red` or `"#rrggbb"` |
| `look` | `--sf-look` | neon if you choose nothing, `calm` (no glow, no corner brackets), `glass` |
| `glass` | `--sf-glass` | with `look: glass`: `frosted`, `balanced` (default), `clear` |
| `motion` | `--sf-motion` | `"off"` stops every animation (your device's *reduce motion* setting is followed anyway). Not in the visual editor |

Numbers and times follow your Home Assistant profile (decimal comma, 12 or 24 hours).

**Languages:** English, French, Spanish, German, Dutch, Italian, Portuguese, Polish, Russian, Chinese and Arabic (right-to-left), picked from your Home Assistant profile (`language: xx` forces one; English for any other language). All translations were written by Claude (an AI), not by professional translators, and may contain mistakes: corrections are welcome as issues or pull requests.

**Names:** a card shows the name Home Assistant itself shows (`hass.formatEntityName`, Home Assistant 2026.4 and later, so it follows the "device + entity" naming of 2026.11), then the entity's `friendly_name` on older versions, then the entity id. A `name` / `title` you set always wins.

## `sf-fan-card`

An animated rotor whose speed follows the fan's speed, a speed slider with one notch per real speed of the fan (a three-speed fan has three notches; the text shows "2 / 3", the way you count speeds), preset-mode buttons, and oscillation / direction toggles. Controls the fan does not support are hidden.

```yaml
type: custom:sf-fan-card
entity: fan.living_room
name: Living room fan     # optional
```

* Dragging the slider is local until you release it; a state update arriving mid-drag does not rebuild the control under your finger.
* Slider to 0 turns the fan off.
* If Home Assistant refuses the command, the card says so and shows the real state again. An unavailable fan cannot be operated.

## `sf-bar-card`

Horizontal bar gauges for one or several entities, with colours that change with the level and an optional target mark.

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
* The list is live: the card subscribes to it, so an item added on another phone appears by itself. When a subscription is not possible, the list is read with `todo.get_items`, at most once every 3 s.
* What you typed stays in the box if the item could not be added.
* A list that cannot be edited (some calendars and shared lists) only shows its items: no add box, no tick box that would do nothing.
* Item text is HTML-escaped.

## Troubleshooting

* **"Custom element doesn't exist: sf-fan-card"** (or `sf-bar-card` / `sf-todo-card`): the file is not loaded. Check **Settings → Dashboards → ⋮ → Resources** for a `sf-controls.js` entry of type *JavaScript module* (added for you, except on YAML-mode dashboards: see above), then hard-refresh the browser. Open the file's URL in a browser tab: it must show JavaScript, not a "404".
* **Still the old version after an update:** hard-refresh (Ctrl+Shift+R). In the mobile app: **Settings → Companion app → Debugging → Reset frontend cache** (the label can vary with the app version). The browser console prints `SF-CONTROLS v…` when the file loads.
* **"Entity not found: …"** in a card: the entity id in the configuration does not exist (typo, renamed or deleted entity). Pick it again in the visual editor.
* **The card says "Choose the fan to control" (or the entities / the to-do list):** nothing is chosen yet. Edit the card and pick an entity.
* **The to-do card says "Could not read the list":** the `todo.get_items` call failed; check that the integration providing the list is loaded.
* **Two copies loaded:** the console says "already loaded … this copy is ignored". Remove the duplicate resource.
* Cards come from the community: Home Assistant does not test or support them. Report problems [here](https://github.com/khrom06/SF-Controls/issues).

## Uninstall

1. Remove the cards from your dashboards.
2. **Settings → Marketplace → SF Controls → ⋮ → Remove** (or the same in HACS). If you installed the file by hand, delete it from `/config/www/` and remove its line in **Settings → Dashboards → ⋮ → Resources**.
3. Reload the browser. Nothing else is left behind: the cards store nothing in Home Assistant.

## Tests

```bash
./test/run.sh   # build check, lint (incl. colour contrast), about 970 render checks in headless Chrome
```

---

> **Made by Claude.** Designed and written by Claude (Anthropic's AI) working with its human partner. MIT licensed.
