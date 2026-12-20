import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const script = readFileSync(new URL("../scripts/umsu-to-ramus.user.js", import.meta.url), "utf8");

// Exercise the installed button handlers with a local field and clipboard.
function page(formula = "p") {
  const field = { value: "original", focus() {} };
  const buttons = {};
  const alerts = [];
  let clipboard = "";
  const tree = { nodes: [{ nodeNumber: 1, formula }], isClosed: false };
  runInNewContext(script, {
    document: {
      forms: [{ flaField: field }],
      getElementById: (id) => id === "rootAnchor" ? null : {
        querySelector: () => null,
        appendChild(button) { buttons[id] = button; },
      },
      createElement: () => ({
        dataset: {},
        style: {},
        addEventListener(type, handler) { this[type] = handler; },
      }),
    },
    navigator: { clipboard: {
      async writeText(text) { clipboard = text; },
      async readText() { return clipboard; },
    } },
    window: { painter: { tree }, alert: (message) => alerts.push(message), updateInput() {} },
    setTimeout() {},
  });
  return {
    field,
    alerts,
    async copy() {
      await buttons.exportDiv.click();
      return clipboard;
    },
    async paste(input) {
      clipboard = input;
      await buttons.symbolButtons.click();
    },
  };
}

test("copy preserves equality and inequality within a quantified formula", async () => {
  const ui = page("∀x(Fx→(x≠y∧x=z))");
  assert.ok((await ui.copy()).includes("$forall x (F x -> (x != y and x = z))$"));
});

test("paste keeps ordinary implication and inequality", async () => {
  const ui = page();
  await ui.paste("$x != y -> y != x$");
  assert.equal(ui.field.value, "x ≠ y → y ≠ x");
  assert.deepEqual(ui.alerts, []);
});

test("paste refuses strict implication without changing the input", async () => {
  for (const input of ["$p strictif q$", "p ⥽ (q or r)"]) {
    const ui = page();
    await ui.paste(input);
    assert.equal(ui.field.value, "original");
    assert.match(ui.alerts[0], /Strict implication/);
  }
});
