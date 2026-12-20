// ==UserScript==
// @name         umsu.de/trees <-> ramus (Typst)
// @namespace    https://github.com/maxchang3/ramus
// @version      0.0.3
// @description  Copy semantic tableaux from umsu.de/trees as ramus Typst code and paste Typst formulas into umsu.de/trees.
// @match        https://www.umsu.de/trees/*
// @match        https://umsu.de/trees/*
// @grant        none
// @license      MIT
// ==/UserScript==

(function () {
  "use strict";

  const SUBSCRIPT_MAP = {
    "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
    "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  };

  function normalizeSubscripts(str) {
    return str.replace(/([A-Za-z])([₀-₉]+)/g, (_, base, subs) => {
      const digits = subs.replace(/[₀-₉]/g, (c) => SUBSCRIPT_MAP[c]);
      return digits.length > 1 ? `${base}_(${digits})` : `${base}_${digits}`;
    });
  }

  function formatWorld(world) {
    const raw = String(world).trim();
    if (/^[A-Za-z]$/.test(raw) || /^[A-Za-z][A-Za-z0-9]*$/.test(raw)) {
      return `(${raw})`;
    }
    return `($${normalizeSubscripts(raw)}$)`;
  }

  function formulaToTypst(raw) {
    let s = String(raw).trim();
    // Separate adjacent single-letter symbols (e.g. Fx -> F x, wRv -> w R v)
    // before replacing Unicode operators with multi-letter Typst keywords.
    s = s.replace(/([A-Za-z][₀-₉0-9]*)(?=[A-Za-z])/g, "$1 ");
    s = normalizeSubscripts(s);
    s = s
      .replace(/¬/g, "not ")
      .replace(/□/g, "square ")
      .replace(/◇/g, "diamond ")
      .replace(/∀\s*([A-Za-z](?:_[0-9]+|_\([0-9]+\))?)/g, "forall $1 ")
      .replace(/∃\s*([A-Za-z](?:_[0-9]+|_\([0-9]+\))?)/g, "exists $1 ")
      .replace(/\s*∧\s*/g, " and ")
      .replace(/\s*∨\s*/g, " or ")
      .replace(/\s*↔\s*/g, " <-> ")
      .replace(/\s*→\s*/g, " -> ")
      .replace(/\s*(≠|!=|=)\s*/g, (_, op) => op === "=" ? " = " : " != ")
      .replace(/⊥/g, "bot")
      .replace(/⊤/g, "top");
    return s
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/\s+,/g, ",")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function treeToRamus(painter) {
    const tree = painter.tree;
    const isModal = Boolean(painter.isModal);
    const lines = [];
    let usesOpen = false;
    let usesClosed = false;

    function visit(node, depth, firstInBranch) {
      const indent = "  ".repeat(depth);
      const prefix = firstInBranch ? `${indent}- ` : `${indent}  `;
      const parts = [`${node.nodeNumber}. $${formulaToTypst(node.formula.toString())}$`];

      if (isModal && node.formula && node.formula.world) {
        parts.push(formatWorld(node.formula.world));
      }
      if (node.fromNodes && node.fromNodes.length > 0) {
        const refs = node.fromNodes
          .map((n) => n.nodeNumber)
          .filter((n) => n != null);
        if (refs.length > 0) parts.push(`(${refs.join(",")})`);
      }
      if (node.closedEnd) {
        usesClosed = true;
        const closedBy = (node.closedBy || [])
          .map((n) => n.nodeNumber)
          .filter((n) => n != null);
        parts.push(closedBy.length > 0 ? `#closed (${closedBy.join(",")})` : "#closed");
      } else if ((!node.children || node.children.length === 0) && !tree.isClosed) {
        usesOpen = true;
        parts.push("#open");
      }

      lines.push(`${prefix}${parts.join(" ")}`);

      if (!node.children || node.children.length === 0) return;
      if (node.children.length === 1) {
        visit(node.children[0], depth, false);
      } else {
        for (const child of node.children) {
          visit(child, depth + 1, true);
        }
      }
    }

    visit(tree.nodes[0], 1, true);

    const imports = ["tableau"];
    if (usesOpen) imports.push("open");
    if (usesClosed) imports.push("closed");

    return [
      `#import "@preview/ramus:0.0.1": ${imports.join(", ")}`,
      "",
      "#tableau[",
      ...lines,
      "]",
    ].join("\n");
  }

  // Match the generator's precedence and right association. Premise boundaries
  // bind more loosely than any connective, so a box never spans two premises.
  function expandStrictImplication(input) {
    const precedence = new Map([
      ["|=", 0], [",", 1], ["↔", 2], ["→", 3], ["⥽", 3], ["∨", 4], ["∧", 5],
    ]);
    const tokens = input.split(/(\|=|[(),↔→⥽∨∧])/).filter(token => token.trim());
    let i = 0;

    function expression(min = 0) {
      // Keep predicates, quantifiers, and unary operators in their original notation.
      let text = "";
      while (i < tokens.length && tokens[i] !== ")" && !precedence.has(tokens[i])) {
        const token = tokens[i++];
        if (token !== "(") {
          text += token;
          continue;
        }
        const inner = expression();
        if (tokens[i++] !== ")") throw new Error("Missing closing parenthesis.");
        // A freshly expanded □(…) already groups the whole subformula.
        text += inner.boxed ? inner.text : `(${inner.text})`;
      }
      text = text.trim();
      if (!text || /[¬□◇∀∃]$/.test(text)) throw new Error("Missing operand in formula.");

      let boxed = false;
      while (precedence.get(tokens[i]) >= min) {
        const op = tokens[i++];
        const right = expression(precedence.get(op));
        boxed = op === "⥽";
        if (boxed) text = `□(${text} → ${right.text})`;
        else text += (op === "," ? ", " : ` ${op} `) + right.text;
      }
      return { text, boxed };
    }

    const result = expression();
    if (i !== tokens.length) throw new Error("Unexpected closing parenthesis.");
    return result.text;
  }

  function typstToUmsu(src) {
    let s = String(src).trim();
    // Strip surrounding Typst math delimiters.
    s = s.replace(/^\$+|\$+$/g, "").trim();
    // Treat Typst math line breaks `\` and newlines as premise separators `,`.
    s = s.replace(/\s*(?:\\|\r?\n)+\s*/g, ", ");
    // Normalize turnstiles to umsu.de/trees's `|=` premise separator.
    s = s.replace(/\bturnstile\([^)]*\)/g, " |= ");
    s = s.replace(/\b(tack\.r\.double|tack\.r|models)\b/g, " |= ");
    s = s.replace(/\|-|\|=|⊢|⊨/g, " |= ");
    // Normalize punctuation and spacing helpers.
    s = s.replace(/\bcomma\b/g, ",");
    s = s.replace(/\b(quad|wide|thin|med|thick)\b/g, " ");
    // Operators and symbols.
    s = s.replace(/<->|<=>|\b(arrow\.l\.r|iff)\b/g, " ↔ ");
    s = s.replace(/->|=>|\b(arrow\.r|implies)\b/g, " → ");
    s = s.replace(/\bstrictif\b/g, "⥽");
    s = s.replace(/!=|\beq\.not\b/g, " ≠ ");
    s = s.replace(/\b(not|lnot|neg|oldneg)\b|~/g, "¬");
    s = s.replace(/\b(and|land)\b/g, " ∧ ");
    s = s.replace(/\b(or|lor)\b/g, " ∨ ");
    s = s.replace(/\b(forall)\b/g, "∀");
    s = s.replace(/\b(exists)\b/g, "∃");
    s = s.replace(/\b(square|Box)\b|\[\]/g, "□");
    s = s.replace(/\b(diamond|Diamond)\b|<>/g, "◇");
    s = s.replace(/\b(bot|falsum)\b/g, "⊥");
    s = s.replace(/\b(top|verum)\b/g, "⊤");
    // Clean up whitespace around unary operators, quantifiers, parens, and `|=`.
    s = s
      .replace(/([¬□◇∀∃])\s+/g, "$1")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/\s*,\s*/g, ", ")
      .replace(/,?\s*\|=\s*,?\s*/g, " |= ")
      .replace(/^,\s*|\s*,$/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    return s.includes("⥽") ? expandStrictImplication(s) : s;
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  function injectCopyButton() {
    const exportDiv = document.getElementById("exportDiv");
    if (!exportDiv || exportDiv.querySelector("[data-ramus-copy]")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.ramusCopy = "1";
    btn.textContent = "copy ramus";
    btn.style.cssText = [
      "margin-left: 10px",
      "padding: 3px 10px",
      "border-radius: 4px",
      "background: #239DAE",
      "color: #fff",
      "border: 1px solid #1d8695",
      "cursor: pointer",
      "font-weight: 500",
    ].join(";");
    btn.addEventListener("click", async () => {
      if (!window.painter || !window.painter.tree) return;
      const code = treeToRamus(window.painter);
      await copyText(code);
      const prev = btn.textContent;
      btn.textContent = "copied!";
      btn.style.background = "#1c7c54";
      btn.style.borderColor = "#166544";
      setTimeout(() => {
        btn.textContent = prev;
        btn.style.background = "#239DAE";
        btn.style.borderColor = "#1d8695";
      }, 1200);
    });
    exportDiv.appendChild(btn);
  }

  function injectPasteTypstButton() {
    const form = document.forms[0];
    const field = form && form.flaField;
    const symbolButtons = document.getElementById("symbolButtons");
    if (!field || !symbolButtons || symbolButtons.querySelector("[data-ramus-paste]")) return;

    const btn = document.createElement("div");
    btn.className = "button";
    btn.dataset.ramusPaste = "1";
    btn.textContent = "paste typst";
    btn.title = "Paste a Typst formula and convert it for umsu.de/trees";
    btn.style.cssText = [
      "display: inline-block",
      "height: 18px",
      "padding: 0 7px 5px 7px",
      "margin-left: 4px",
      "color: #333",
      "cursor: pointer",
      "vertical-align: top",
    ].join(";");
    btn.addEventListener("click", async () => {
      let raw = "";
      if (navigator.clipboard && navigator.clipboard.readText) {
        try {
          raw = await navigator.clipboard.readText();
        } catch (_) {
          raw = window.prompt("Paste Typst formula:") || "";
        }
      } else {
        raw = window.prompt("Paste Typst formula:") || "";
      }
      if (!raw.trim()) return;
      try {
        field.value = typstToUmsu(raw);
      } catch (error) {
        window.alert(error.message);
        return;
      }
      if (typeof window.updateInput === "function") {
        window.updateInput();
      } else {
        field.dispatchEvent(new Event("keyup", { bubbles: true }));
      }
      field.focus();
    });

    symbolButtons.appendChild(btn);
  }

  function init() {
    injectPasteTypstButton();
    injectCopyButton();
    const rootAnchor = document.getElementById("rootAnchor");
    if (rootAnchor) {
      new MutationObserver(() => injectCopyButton()).observe(rootAnchor, {
        childList: true,
        subtree: true,
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
