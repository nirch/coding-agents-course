// Builds slides/session-3.pptx from intro.md + transitions.md + recap.md.
// Subset of Marp markdown handled: headings, paragraphs, bullet/numbered lists,
// tables, fenced code, **bold**, *italic*, `code`. HTML comments become speaker notes.
// Usage: cd slides && npm install && node build-pptx.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import PptxGenJS from "pptxgenjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const FILES = ["intro.md", "transitions.md", "recap.md"];
const OUT = path.join(dir, "session-3.pptx");

const W = 13.333;
const H = 7.5;
const MARGIN = 0.8;
const BODY_W = W - 2 * MARGIN;
const FONT = "Calibri";
const MONO = "Menlo";
const C = { text: "24292F", accent: "0B5FFF", codeBg: "F3F4F6", border: "D0D7DE", head: "F6F8FA" };

// ---------- parsing ----------

function splitSlides(src) {
  src = src.replace(/^---\n[\s\S]*?\n---\n/, ""); // front matter
  return src
    .split(/\n---\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractNotes(slide) {
  const notes = [];
  const body = slide.replace(/<!--([\s\S]*?)-->/g, (_, n) => {
    notes.push(n.trim());
    return "";
  });
  return { body: body.trim(), notes: notes.join("\n\n") };
}

function parseBlocks(body) {
  const lines = body.split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^#\s+/.test(line)) { blocks.push({ type: "title", text: line.replace(/^#\s+/, "") }); i++; continue; }
    if (line.startsWith("```")) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push({ type: "code", text: code.join("\n") });
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      const cells = rows
        .filter((r) => !/^\|\s*-+/.test(r))
        .map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      blocks.push({ type: "table", rows: cells });
      continue;
    }
    if (/^(-|\d+\.)\s+/.test(line)) {
      const ordered = /^\d+\./.test(line);
      const items = [];
      while (i < lines.length && /^(-|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^(-|\d+\.)\s+/, ""));
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#\s|```|\||-\s|\d+\.\s)/.test(lines[i])) para.push(lines[i++]);
    blocks.push({ type: "para", lines: para });
  }
  return blocks;
}

// Inline markdown -> pptxgenjs text runs.
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), options: { ...base } });
    const tok = m[0];
    if (tok.startsWith("**")) out.push({ text: tok.slice(2, -2), options: { ...base, bold: true } });
    else if (tok.startsWith("`")) out.push({ text: tok.slice(1, -1), options: { ...base, fontFace: MONO, color: C.accent } });
    else out.push({ text: tok.slice(1, -1), options: { ...base, italic: true } });
    last = m.index + tok.length;
  }
  if (last < text.length) out.push({ text: text.slice(last), options: { ...base } });
  return out;
}

const plain = (t) => t.replace(/\*\*|`|\*/g, "");

// Estimated height in inches for wrapped text.
function textHeight(text, size, width, lineGap = 1.35) {
  const charsPerLine = Math.max(10, Math.floor((width * 72) / (size * 0.52)));
  const lines = text.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(plain(l).length / charsPerLine)), 0);
  return (lines * size * lineGap) / 72;
}

// ---------- rendering ----------

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pptx.title = "Adding an Agentic SDLC to an Existing Project - Session 3";

function renderSlide(blocks, notes, isRecapTitle) {
  const slide = pptx.addSlide();
  slide.background = { color: "FFFFFF" };
  let y = 0.6;

  const only = blocks.length === 1 && blocks[0].type === "title";
  for (const b of blocks) {
    if (b.type === "title") {
      const size = only ? 44 : 34;
      const h = Math.max(0.9, textHeight(b.text, size, BODY_W));
      slide.addText(runs(b.text, { color: C.text, bold: true, fontFace: FONT, fontSize: size }), {
        x: MARGIN, y: only ? 3 : y, w: BODY_W, h, valign: "top", margin: 0,
      });
      y += h + 0.3;
    } else if (b.type === "para") {
      const text = b.lines.join("\n");
      const size = 24;
      const h = textHeight(text, size, BODY_W);
      const rs = [];
      b.lines.forEach((l, idx) => {
        const r = runs(l, { color: C.text, fontFace: FONT, fontSize: size });
        if (idx < b.lines.length - 1) r[r.length - 1].options = { ...r[r.length - 1].options, breakLine: true };
        rs.push(...r);
      });
      slide.addText(rs, { x: MARGIN, y, w: BODY_W, h, valign: "top", margin: 0 });
      y += h + 0.25;
    } else if (b.type === "list") {
      const size = 24;
      const rs = [];
      let h = 0;
      b.items.forEach((item, idx) => {
        const r = runs(item, { color: C.text, fontFace: FONT, fontSize: size });
        r[0].options = {
          ...r[0].options,
          bullet: b.ordered ? { type: "number" } : true,
          paraSpaceAfter: 8,
        };
        r[r.length - 1].options = { ...r[r.length - 1].options, breakLine: idx < b.items.length - 1 };
        rs.push(...r);
        h += textHeight(item, size, BODY_W - 0.4) + 0.12;
      });
      slide.addText(rs, { x: MARGIN, y, w: BODY_W, h, valign: "top", margin: 0 });
      y += h + 0.25;
    } else if (b.type === "code") {
      const size = b.text.length > 220 ? 16 : b.text.length > 90 ? 20 : 24;
      const h = textHeight(b.text, size, BODY_W - 0.5, 1.4) + 0.4;
      slide.addText(b.text, {
        x: MARGIN, y, w: BODY_W, h, valign: "middle", margin: [6, 14, 6, 14],
        fontFace: MONO, fontSize: size, color: C.text,
        fill: { color: C.codeBg }, line: { color: C.border, width: 1 },
      });
      y += h + 0.25;
    } else if (b.type === "table") {
      const size = 22;
      const colW = b.rows[0].map(() => BODY_W / b.rows[0].length);
      if (b.rows[0].length === 3) { colW[0] = 0.8; colW[1] = BODY_W - 0.8 - 1.5; colW[2] = 1.5; }
      if (b.rows[0].length === 2) { colW[0] = BODY_W * 0.45; colW[1] = BODY_W * 0.55; }
      const rows = b.rows.map((row, ri) =>
        row.map((cell) => ({
          text: runs(cell, { fontFace: FONT, fontSize: size, color: C.text, bold: ri === 0 }),
          options: { fill: { color: ri === 0 ? C.head : "FFFFFF" }, valign: "middle" },
        }))
      );
      slide.addTable(rows, {
        x: MARGIN, y, w: BODY_W, colW, rowH: 0.55,
        border: { type: "solid", color: C.border, pt: 1 }, margin: [0.04, 0.1, 0.04, 0.1],
      });
      y += b.rows.length * 0.55 + 0.3;
    }
  }

  if (notes) slide.addNotes(notes);
  return slide;
}

let slideCount = 0;
for (const file of FILES) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  const slides = splitSlides(src);
  slides.forEach((s, idx) => {
    // recap.md opens with a bare "# Recap" title slide. transitions.md already ends with "# 5. Recap".
    if (file === "recap.md" && idx === 0) return;
    const { body, notes } = extractNotes(s);
    renderSlide(parseBlocks(body), notes);
    slideCount++;
  });
}

await pptx.writeFile({ fileName: OUT });
console.log(`Wrote ${OUT} (${slideCount} slides)`);
