# Changelog

## [Unreleased]

## [1.3.0] - 2026-12-29
**Choose the colours and the style of the fan, bar and to-do cards, or of all your SF cards at once.**

### What you need to do
Nothing. If you had chosen nothing, your cards look the same as before.

### Added
- **Colours and style**, a new section at the top of the visual editor: dark, light, the colours of Home Assistant, or your own two colours. It replaces the "Theme" field.
- **Glass style**: the background of the dashboard shows through the card, with three levels of transparency.
- **One button for all your SF cards**, those of SF Cards and of the other SF projects included (once updated). It can be undone.

### Changed
- If you already chose a look for all your cards in SF Cards, this project now follows it. To keep a card as it was, choose its own colours and style.
- The file is bigger (about 57 KB more): it now contains the colours and the Glass style.

## [1.2.0] - 2026-12-22
**The fan, bar and to-do cards now tell you when a command did not work, and never lose what you typed.**

### What you need to do
Nothing. Update, then reload the browser. Your cards keep their settings.

### Fixed
- **Fan: the speed slider follows the real speeds.** On a three-speed fan, dragging to the middle could send a percentage that Home Assistant rounded to another speed.
- **Fan and to-do: a refused command is now visible.** The card kept showing what you had asked for. It now says that Home Assistant refused, and shows the real state.
- **To-do: the text you typed is no longer lost** when the item could not be added.
- **To-do: the list could stay old** after a failed reading. The card now subscribes to the list and reads it again after an error.
- To-do: a list that cannot be edited no longer offers an add box or tick boxes that did nothing.
- Fan: controls of an unavailable fan are disabled; a drag interrupted by a scroll no longer leaves the slider stuck.
- Bars: a state such as `12:30` was drawn as 12. It is now shown as text.
- Numbers, durations and hours follow your Home Assistant profile (decimal comma, translated units, 12 / 24 h).
- The keyboard focus stays where it was when the card updates, and a warning already on screen is not read out again by screen readers.
- In Arabic, durations such as "5 h 11" were written in the wrong order.

### Added
- `look: calm`, `accent` and `motion: off`, on the card or for a whole dashboard with the theme variables of SF Cards (`--sf-theme`, `--sf-look`, `--sf-accent`, `--sf-motion`).
- The description in the card picker is translated, with a link to the documentation; the card gives its size to the *Sections* layout.
- README: installation for the Marketplace of 2026.11, uninstall. `SECURITY.md`.

### Maintenance
- GitHub Actions pinned to a commit, kept up to date by Dependabot; the duplicate HACS workflow is removed.

## [1.1.0] - 2026-12-20
### Added
- **Visual editor for the three cards** (`getConfigElement`), built on Home Assistant's own `ha-form`: entity pickers (only fans for `sf-fan-card`, only to-do lists for `sf-todo-card`, a multi-picker for `sf-bar-card`), name / title, min / max, theme. Labels in the 11 languages. Only the fields shown are written back: severity bands, targets, colours and any other YAML key are kept as they were, and bar rows written as objects stay untouched while their entity remains in the list (two rows on the same entity with different attributes stay two distinct rows).
- **Welcome message instead of an error:** a card with no entity chosen yet shows "Choose the fan to control" / "Choose the entities to show" / "Choose the to-do list to show" (11 languages), not a configuration error. A wrong domain (a `light.*` in the fan card) still raises the usual error.
- **The card picker stub points at real entities:** the first available fan, the first percentage sensor, the first to-do list of the installation (never an invented id; empty, hence the welcome message, when there is none).

### Changed
- **Entity names follow Home Assistant 2026.11.** The default name became "device + entity" and `friendly_name` is planned for deprecation, so a single helper (`sfName`) now asks `hass.formatEntityName(stateObj)` first (Home Assistant 2026.4+, the function the built-in cards use), then falls back to `friendly_name`, then to the entity id. Used for the fan title, the bar rows and the to-do title; a configured `name` / `title` still wins; a renamed entity is redrawn.
- **`sf-bar-card`:** a missing entity is now a visible line, "Entity not found: sensor.x" (11 languages), like the other two cards. The "no entities" text is now the welcome message.
- **Touch and reading:** every button, row and slider is at least 44 px tall (the to-do tick box keeps its 20 px look but has a 48 px tap area); the smallest texts (tags, due dates, section titles, unit) go from 10-11 px to 12 px; text contrast is at least 4.5:1 in both themes: the dark red, the light cyan and the light amber are slightly adjusted, and the dim "unavailable" text no longer uses the faint grey token.
- The editors load Home Assistant's form components (`ha-form`, `ha-entity-picker`) on demand, so they are not empty on a freshly loaded page. An absent `theme` is shown as "Automatic" and "auto" is not written to the YAML unless `theme` was already there.
- Fan power button name uses the configured `name` first. Fan power button and the bar's progress track have an accessible name; numeric values taken from entities are escaped like every other value.

### Tests
- `test/lint.js` checks the colour tokens against the three background stops in both themes (4.5:1) and refuses `--sf-grey` as a text colour. The render tests cover names with and without `formatEntityName`, welcome messages, stubs, the three editors (value in, config out, YAML keys kept), 44 px targets, 12 px text and hostile entity values.

## [1.0.2]
### Security
- **`sf-bar-card`: a colour in the configuration could break out of its HTML attribute.** The check only looked at the start of the value, so `#fff" onmouseover="…` was accepted and written unescaped into the card's markup. The whole value must now be a hex colour or an `rgb()` / `rgba()` / `hsl()` / `hsla()` function, and the result is escaped before it is written (defence in depth). Reported during the review of the HACS default-list submission. The tests now try ten hostile values, check that legitimate colours still work, and fail if the fix is removed.

## [1.0.1]
### Changed
- The file HACS loads (`dist/`) is now minified at build time (esbuild): ~16% smaller raw. No behaviour change — `src/` stays the readable source of truth; all 535 render checks pass unchanged.
- The loaded file now prints its version to the console (`SF-CONTROLS v1.0.1`) and warns, instead of silently redefining the cards, if the resource is declared twice (HACS + a manual file) — same pattern as SF-Cards. Verified in a real browser: `sf-fan-card`, `sf-bar-card` and `sf-todo-card` all still register, second load is ignored with a clear warning, version banner confirmed.
- `test/lint.js` (new, run by `./test/run.sh`): reliability rules from SF-Cards, adapted — every `setInterval` kept in `this.X` has a matching `clearInterval`, and no hard-coded colour outside the theme tokens (`00-kit.js`). No existing violation; verified with a mutation test (a hard-coded colour injected in a scratch copy is caught).

## [1.0.0] — 2026-11-04
### Added
- `sf-fan-card`, `sf-bar-card`, `sf-todo-card`: light and dark themes, en/fr/de/es, render tests in headless Chrome.
