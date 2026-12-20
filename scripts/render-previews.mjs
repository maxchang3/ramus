#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = join(root, "examples/previews.typ");
const assets = join(root, "assets");
const typst = (args) => execFileSync("typst", args, { cwd: root, encoding: "utf8" });
const names = JSON.parse(typst([
  "eval", "query(<previews>).first().value", "--in", source, "--root", root,
]));

// Only set the document color for standalone SVGs. Inline previews inherit
// the surrounding text color, including manual theme changes.
const style = `<style>
  svg:root { color: #000000; }
  @media (prefers-color-scheme: dark) {
    svg:root { color: #f0f6fc; }
  }
</style>`;

// Keep the page visible through the diagram. The second ink is
// text.fill.transparentize(45%) for line numbers and citations in src/tableau.typ.
const inks = [
  ["#000000", 1],
  ["#0000008c", 0.55],
];

function themed(svg) {
  for (const [hex, opacity] of inks) {
    for (const prop of ["fill", "stroke"]) {
      const alpha = opacity === 1 ? "" : ` ${prop}-opacity="${opacity}"`;
      svg = svg.replaceAll(`${prop}="${hex}"`, `${prop}="currentColor"${alpha}`);
    }
  }
  return svg.replace(/(<svg\b[^>]*>)/, `$1${style}`);
}

mkdirSync(assets, { recursive: true });
for (const name of names) {
  const output = join(assets, `${name}.svg`);
  typst(["compile", "--root", root, "--input", `preview=${name}`, source, output]);
  const svg = themed(readFileSync(output, "utf8"));
  writeFileSync(output, svg);
  console.log(`Rendered assets/${name}.svg`);
}
