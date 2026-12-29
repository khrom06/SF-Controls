// Reliability rules on the readable src/*.js files (same philosophy as SF-Cards' test/lint.js). Non-zero exit code if a rule fails.
const fs = require("fs");
const path = require("path");
const srcDir = path.join(__dirname, "..", "src");
const srcFiles = fs.readdirSync(srcDir).filter((f) => f.endsWith(".js")).sort();

// lines[] / fileOfLine[] / lineOfLine[]: built file by file so the file:line of each concatenation line is exact, with one blank separator
// line kept between files (never matched by the rules below, which all look for real code).
const lines = [], fileOfLine = [], lineOfLine = [];
srcFiles.forEach((f, fi) => {
  const fileLines = fs.readFileSync(path.join(srcDir, f), "utf8").split("\n");
  fileLines.forEach((l, j) => { lines.push(l); fileOfLine.push(f); lineOfLine.push(j + 1); });
  if (fi < srcFiles.length - 1) { lines.push(""); fileOfLine.push(f); lineOfLine.push(fileLines.length + 1); }
});
const src = lines.join("\n"), bad = [];
const at = (i) => `src/${fileOfLine[i] || "?"}:${lineOfLine[i] ?? i + 1}`;

// 1. Every setInterval stored in this.X must have its clearInterval(this.X) (a card that forgets this leaks a timer every time it is removed
// from a dashboard and re-added, e.g. switching tabs).
for (const m of src.matchAll(/this\.(_\w+)\s*=\s*setInterval\(/g)) if (!new RegExp(`clearInterval\\(this\\.${m[1]}\\b`).test(src)) bad.push(`setInterval stored in this.${m[1]} without a matching clearInterval`);
for (const m of src.matchAll(/(^|[^.\w=])setInterval\(/gm)) { const i = src.slice(0, m.index).split("\n").length - 1; if (!/=\s*setInterval\(/.test(lines[i])) bad.push(`${at(i)} : setInterval whose id is not kept (cannot be stopped)`); }

// 2. Colours go through the theme tokens (00-kit.js's SF_VARS_DARK / SF_VARS_LIGHT, consumed as var(--sf-*)): a hard-coded colour in a card
// module would stay dark-themed (or wrong) in the light theme. 00-kit.js itself (the token definitions) is the only allowed exception.
for (const f of srcFiles.filter((x) => x !== "00-kit.js" && x !== "01-look.js")) {   // 01-look.js: generated from SF-Cards, tested there
  fs.readFileSync(path.join(srcDir, f), "utf8").split("\n").forEach((l, i) => {
    const t = l.trim(); if (t.startsWith("*") || t.startsWith("//") || t.startsWith("/*")) return;
    for (const m of l.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(\s*\d[^)]*\)/g)) bad.push(`src/${f}:${i + 1}: hard-coded colour ${m[0]} (use a var(--sf-*) token from 00-kit.js)`);
  });
}

// 3. Contrast (WCAG 2.x, 4.5:1) of every colour token used for text against the three stops of the card background, in both themes.
// --sf-grey is for fills and borders only (too faint for text in the dark theme): it must never be a text colour.
{
  const kit = fs.readFileSync(path.join(srcDir, "00-kit.js"), "utf8");
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const [theme, name] of [["DARK", "dark"], ["LIGHT", "light"]]) {
    const block = (kit.match(new RegExp("const SF_VARS_" + theme + " = `([^`]*)`")) || [])[1] || "";
    const tok = Object.fromEntries([...block.matchAll(/--sf-([a-z0-9-]+):(#[0-9a-fA-F]{3,6})\b/g)].map((m) => [m[1], m[2].length === 4 ? "#" + [...m[2].slice(1)].map((d) => d + d).join("") : m[2]]));
    // every --sf-X-rgb triplet must be the decimal form of the hex --sf-X (a colour changed in one place only would drift)
    const hex3 = (h) => (h.length === 4 ? "#" + [...h.slice(1)].map((d) => d + d).join("") : h);
    for (const m of block.matchAll(/--sf-([a-z]+)-rgb:(\d+) (\d+) (\d+)/g)) { const h = tok[m[1]]; if (!h) continue; const dec = [1, 3, 5].map((i) => parseInt(hex3(h).slice(i, i + 2), 16)).join(" "); if (dec !== `${m[2]} ${m[3]} ${m[4]}`) bad.push(`${name} theme: --sf-${m[1]}-rgb is ${m[2]} ${m[3]} ${m[4]} but --sf-${m[1]} ${h} is ${dec}`); }
    for (const t of ["cyan", "amber", "red", "green", "violet", "text", "dim", "strong"]) for (const bg of ["bg0", "bg1", "bg2"]) {
      if (!tok[t] || !tok[bg]) { bad.push(`${name} theme: token --sf-${t} or --sf-${bg} not found in 00-kit.js`); continue; }
      const r = ratio(tok[t], tok[bg]); if (r < 4.5) bad.push(`${name} theme: --sf-${t} ${tok[t]} on --sf-${bg} ${tok[bg]} has a contrast of ${r.toFixed(2)}:1 (< 4.5:1)`);
    }
  }
  for (const f of srcFiles.filter((x) => x !== "00-kit.js")) fs.readFileSync(path.join(srcDir, f), "utf8").split("\n").forEach((l, i) => { if (/(^|[;{\s])color\s*:\s*var\(--sf-grey\)/.test(l)) bad.push(`src/${f}:${i + 1}: --sf-grey used as a text colour (contrast < 4.5:1 in the dark theme)`); });
}

if (bad.length) { console.log("FAIL lint: " + bad.length + " problem(s)"); bad.forEach((b) => console.log(" - " + b)); process.exit(1); }
console.log("OK: reliability rules respected");
