// Builds the SVG art for the profile README: terminal panes in one dark palette.
// No dependencies, Node 18+.
//
//   node scripts/readme-art.mjs               static art -> assets/ (re-run after editing the content below)
//   node scripts/readme-art.mjs stats <dir>   contribution stats -> <dir>/stats.svg (needs GITHUB_TOKEN)
//   node scripts/readme-art.mjs test          checks the stats maths

import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const USER = "saifulislamrumi";

// ---------- content: edit here ----------

const WHOAMI = {
  name: "Saiful Islam Rumi",
  role: [["software engineer @ OffLift", "blue"], [" · ", "dim"], ["type-safe full-stack", "text"], [" · ", "dim"], ["AI & RAG", "green"]],
  lines: ["Postgres schemas, typed APIs, React interfaces and LLM pipelines.", "CSE graduate from IIUC, based in Chattogram, Bangladesh."],
  chips: ["TypeScript", "React", "Hono", "PostgreSQL", "LLMs + RAG"],
};

// `➜ ~ status --now`, the same command as the terminal on the portfolio.
const STATUS = [
  ["building", "full-stack TypeScript + GenAI products @ OffLift", "live"],
  ["shipping", "WordPress & WooCommerce sites for clients"],
  ["stack", "TypeScript, React, TanStack, Hono, Drizzle, Postgres"],
  ["ai", "AI SDK, OpenAI, Claude, LangChain, LiveKit, LightRAG"],
  ["open_to", "remote SWE roles · or in Chattogram, BD"],
  ["reach_me", "saifulislamsiam066@gmail.com", "link"],
];

// Two request paths through things I've built: one type from schema to screen, one RAG answer.
const TRACES = [
  {
    cmd: "./trace --type Order",
    note: "# KineDao: one type, schema to screen",
    stages: [["schema", "Postgres"], ["orm", "Drizzle"], ["api", "Hono RPC", true], ["client", "TanStack Query"], ["ui", "React"]],
  },
  {
    cmd: './trace --rag "admission deadline?"',
    note: "# University InfoBot",
    stages: [["question", "React UI"], ["embed", "Nomic Embed"], ["retrieve", "LightRAG graph", true], ["generate", "Qwen 2.5 · Ollama"], ["answer", "FastAPI"]],
  },
];

const PROJECTS = [
  {
    file: "kinedao", path: "kinedao", kind: "full-stack", title: "KineDao", link: "live",
    problem: "Small sellers of baby products need one marketplace with verified vendors and a single checkout.",
    built: "A multivendor platform with vendor verification and product management. Types run from the Postgres schema to the UI through Hono RPC.",
    stack: ["TanStack Start", "Hono RPC", "Drizzle", "PostgreSQL", "Bun"],
  },
  {
    file: "ai-sdk-chatbot", path: "ai-sdk-chatbot", kind: "ai · full-stack", title: "AI SDK Chatbot", link: "source",
    problem: "An assistant that acts for you has to stay safe: each user's data kept apart, and no email sent without a yes.",
    built: "A chat assistant with streaming replies, saved history, per-user todo tools, and human approval before any email goes out.",
    stack: ["Vercel AI SDK", "React", "Express", "Supabase"],
  },
  {
    file: "ai-ticket-pipeline", path: "ai-ticket-pipeline", kind: "backend · ai", title: "AI Ticket Pipeline", link: "source",
    problem: "Support teams need every ticket triaged and a reply drafted fast, without losing one when an AI call fails.",
    built: "A service that accepts tickets instantly and runs two queued AI phases, with retries, a dead-letter queue and live updates.",
    stack: ["Node.js", "TypeScript", "AWS SQS", "PostgreSQL"],
  },
  {
    file: "university-infobot", path: "university-infobot", kind: "ai · rag", title: "University InfoBot", link: "source",
    problem: "University information is spread across many documents, so simple questions take too long to answer.",
    built: "A chatbot that answers from a LightRAG knowledge graph with a local Qwen 2.5 model, served by FastAPI with a React UI.",
    stack: ["FastAPI", "LightRAG", "Ollama", "React"],
  },
  {
    file: "auto-reply", path: "auto_reply", kind: "ai · local llm", title: "Gmail Auto-Reply", link: "source",
    problem: "Most email replies are routine, but an assistant must never answer the ones that need a real decision.",
    built: "A Gmail assistant on a local LLM. It labels each email, replies only when safe, and answers meeting requests from Google Calendar.",
    stack: ["Python", "Ollama", "Gmail API", "Calendar API"],
  },
  {
    file: "disaster-response", path: "disaster-response", kind: "ai · thesis", title: "Disaster Response", link: "source",
    problem: "In a disaster, rumors spread as fast as facts, and responders need to tell them apart quickly.",
    built: "A Streamlit assistant that turns crisis tweets into structured data and checks each claim against evidence from the web.",
    stack: ["Python", "Llama 3.1", "RAG", "FAISS", "Streamlit"],
  },
];

// Layers of a typical app of mine, top to bottom. `typed` layers share one TypeScript type system.
// Icons: "si:<slug>" from simple-icons, a string is a file name in the skill-icons repo, null draws a dot.
const LAYERS = [
  { dir: "languages/", role: "what I write", tools: [["TypeScript", "TypeScript"], ["JavaScript", "JavaScript"], ["Python", "Python-Dark"], ["PHP", "PHP-Dark"], ["C++", "CPP"], ["C", "C"], ["Kotlin", "Kotlin-Dark"]] },
  { dir: "interface/", role: "what people touch", typed: true, tools: [["React", "React-Dark"], ["TanStack", "si:tanstack"], ["Vite", "Vite-Dark"], ["Tailwind", "TailwindCSS-Dark"], ["Zustand", null], ["Jotai", null], ["React Hook Form", "si:reacthookform"], ["Radix UI", "si:radixui"], ["Three.js", "ThreeJS-Dark"], ["HTML", "HTML"], ["CSS", "CSS"]] },
  { dir: "api/", role: "typed RPC and REST", typed: true, tools: [["Hono", "si:hono"], ["Bun", "Bun-Dark"], ["Node.js", "NodeJS-Dark"], ["Express", "ExpressJS-Dark"], ["FastAPI", "FastAPI"], ["Better Auth", "si:betterauth"], ["JWT", "si:jsonwebtokens"], ["Zod", "si:zod"], ["Resend", "si:resend"]] },
  { dir: "data/", role: "the schema is the source", typed: true, tools: [["PostgreSQL", "PostgreSQL-Dark"], ["Drizzle", "si:drizzle"], ["Supabase", "Supabase-Dark"], ["MySQL", "MySQL-Dark"], ["MongoDB", "MongoDB"]] },
  { dir: "ai/", role: "LLMs, agents, voice", tools: [["OpenAI", null], ["Claude", "si:anthropic"], ["Gemini", "si:googlegemini"], ["AI SDK", "Vercel-Dark"], ["LangChain", "si:langchain"], ["LiveKit", "si:livekit"], ["Ollama", "si:ollama"], ["FAISS", null], ["Chroma", null], ["TensorFlow", "TensorFlow-Dark"]] },
  { dir: "ship/", role: "build, test, deploy", tools: [["Turborepo", "si:turborepo"], ["pnpm", "Pnpm-Dark"], ["Vitest", "Vitest-Dark"], ["Biome", "si:biome"], ["Docker", "Docker"], ["Actions", "GithubActions-Dark"], ["Vercel", "Vercel-Dark"], ["Railway", "si:railway"], ["Git", "Git"], ["GitHub", "Github-Dark"], ["Linux", "Linux-Dark"]] },
  { dir: "client-sites/", role: "Figma to WordPress", tools: [["WordPress", "Wordpress"], ["WooCommerce", "si:woocommerce"], ["Elementor", "si:elementor"], ["ACF", null], ["Figma", "Figma-Dark"]] },
];

const MOTTO = "If it can be built, I'll build it.";
const TMUX = { windows: ["whoami", "projects", "stack", "stats"], right: "OffLift · Chattogram, BD · open to work" };

// simple-icons are single-colour paths: colour per icon (null = text colour).
const SI_COLOR = {
  tanstack: "#ff4154", hono: "#ff7a1a", betterauth: null, zod: "#6e9be0", drizzle: "#c5f74f",
  langchain: "#7fd1b9", ollama: null, woocommerce: "#b77bb0", elementor: "#e0336f",
  reacthookform: "#ec5990", radixui: null, jsonwebtokens: "#fb015b", resend: null, anthropic: "#d97757",
  googlegemini: "#8e75b2", livekit: null, turborepo: "#ef4444", biome: "#60a5fa", railway: null,
};
const SIMPLE_ICONS = "https://cdn.jsdelivr.net/npm/simple-icons@16.0.0/icons";
const SKILL_ICONS = "https://cdn.jsdelivr.net/gh/tandpfun/skill-icons@7f7e691e71aec64e8354bf697835e009d1ad80f8/icons";

// ---------- design ----------

const C = {
  pane: "#0b0f14", bar: "#10161d", line: "#222b36", chip: "#121922", chipLine: "#263140",
  text: "#e6edf3", muted: "#9aa6b2", dim: "#5f6b7a",
  green: "#3ddc97", blue: "#6cb6e0", amber: "#f0b86e",
  glow: "#12283a", pill: "#0f2a20", pillLine: "#1f5a43",
};
const W = 860;
const PAD = 28;
const MONO = `font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace"`;
const SANS = `font-family="-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif"`;
const MW = 0.6; // monospace advance, as a share of font size
const SW = 0.53; // rough average advance of the sans stack, used only for wrapping

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tspans = (parts) => parts.map(([s, c]) => `<tspan fill="${C[c] ?? c}">${esc(s)}</tspan>`).join("");

function wrap(text, max) {
  const out = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) (out.push(line), (line = word));
    else line = line ? line + " " + word : word;
  }
  return line ? [...out, line] : out;
}

// A terminal pane: dark body, a title bar, and a soft border.
function pane(w, h, title, label, body, defs = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xml:space="preserve" role="img" aria-label="${esc(label)}">
<style>text{white-space:pre}.pulse{animation:p 2.4s ease-in-out infinite}.blink{animation:b 1.1s step-end infinite}@keyframes p{50%{opacity:.3}}@keyframes b{50%{opacity:0}}@media (prefers-reduced-motion:reduce){.pulse,.blink{animation:none}}</style>
<defs><clipPath id="r"><rect width="${w}" height="${h}" rx="10"/></clipPath>${defs}</defs>
<g clip-path="url(#r)"><rect width="${w}" height="${h}" fill="${C.pane}"/><rect width="${w}" height="34" fill="${C.bar}"/></g>
<line x1="0" y1="34.5" x2="${w}" y2="34.5" stroke="${C.line}"/>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="9.5" fill="none" stroke="${C.line}"/>
<circle cx="18" cy="17" r="4.5" fill="#ff5f57" opacity=".85"/><circle cx="33" cy="17" r="4.5" fill="#febc2e" opacity=".85"/><circle cx="48" cy="17" r="4.5" fill="#28c840" opacity=".85"/>
<text x="${w / 2}" y="21.5" ${MONO} font-size="11.5" fill="${C.dim}" text-anchor="middle">${esc(title)}</text>
${body}
</svg>
`;
}

// "➜ ~ cmd   # note"
function prompt(x, y, cmd, note = "") {
  const noteX = x + (4 + cmd.length) * 13 * MW + 24;
  return `<text x="${x}" y="${y}" ${MONO} font-size="13">${tspans([["➜", "green"], [" ~ ", "blue"], [cmd, "text"]])}</text>` +
    (note ? `<text x="${noteX}" y="${y}" ${MONO} font-size="11.5" fill="${C.dim}">${esc(note)}</text>` : "");
}

function chip(x, y, label, size = 11, color = C.muted) {
  const w = label.length * size * MW + 18;
  return {
    w,
    svg: `<rect x="${x}" y="${y}" width="${w}" height="${size + 11}" rx="${(size + 11) / 2}" fill="${C.chip}" stroke="${C.chipLine}"/>
<text x="${x + w / 2}" y="${y + size + 4}" ${MONO} font-size="${size}" fill="${color}" text-anchor="middle">${esc(label)}</text>`,
  };
}

// Points on a tilted sphere (Fibonacci lattice): the dotted globe around the portrait, as on the portfolio.
function globe(cx, cy, R, n = 420) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const [ax, ay] = [0.35, -0.5];
  const dots = [];
  for (let i = 0; i < n; i++) {
    const y0 = 1 - (2 * (i + 0.5)) / n;
    const r0 = Math.sqrt(1 - y0 * y0);
    let x = Math.cos(i * golden) * r0, y = y0, z = Math.sin(i * golden) * r0;
    [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
    [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
    const depth = (z + 1) / 2;
    dots.push({ z, s: `<circle cx="${(cx + x * R).toFixed(1)}" cy="${(cy + y * R).toFixed(1)}" r="${(0.6 + depth).toFixed(2)}" fill="${x + y < 0 ? C.blue : C.green}" opacity="${(0.1 + depth * 0.55).toFixed(2)}"/>` });
  }
  return dots.sort((a, b) => a.z - b.z).map((d) => d.s).join("");
}

function trace(y, t) {
  const n = t.stages.length, gap = 22, bw = (W - PAD * 2 - gap * (n - 1)) / n, bh = 50, by = y + 18;
  const run = (bw + gap) * (n - 1);
  const boxes = t.stages.map(([stage, tool, hot], i) => {
    const x = PAD + i * (bw + gap);
    return `<rect x="${x}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="${hot ? "#0f1d18" : C.bar}" stroke="${hot ? C.pillLine : C.line}"/>
<text x="${x + bw / 2}" y="${by + 21}" ${MONO} font-size="12.5" fill="${hot ? C.green : C.text}" text-anchor="middle">${esc(stage)}</text>
<text x="${x + bw / 2}" y="${by + 38}" ${MONO} font-size="10" fill="${C.dim}" text-anchor="middle">${esc(tool)}</text>`;
  });
  const cy = by + bh / 2;
  return `${prompt(PAD, y, t.cmd, t.note)}
<line x1="${PAD + bw / 2}" y1="${cy}" x2="${PAD + bw / 2 + run}" y2="${cy}" stroke="${C.line}" stroke-dasharray="3 4"/>
<style>.packet{animation:m 3.2s linear infinite}@keyframes m{to{transform:translateX(${run.toFixed(1)}px)}}@media (prefers-reduced-motion:reduce){.packet{animation:none}}</style>
<circle cx="${PAD + bw / 2}" cy="${cy}" r="3" fill="${C.green}" class="packet"/>
${boxes.join("\n")}`;
}

function whoami(portrait) {
  const gx = 712, gy = 150;
  let x = PAD;
  const chips = WHOAMI.chips.map((c) => {
    const k = chip(x, 228, c);
    x += k.w + 8;
    return k.svg;
  });
  let y = 300;
  const vx = PAD + 24 + 13 * 12.5 * MW; // values start after "key        = "
  const status = STATUS.map(([k, v, kind]) => {
    y += 22;
    const extra = kind === "live" ? `<circle cx="${vx + v.length * 12.5 * MW + 12}" cy="${y - 4}" r="3.5" fill="${C.green}" class="pulse"/>` : "";
    return `<text x="${PAD + 24}" y="${y}" ${MONO} font-size="12.5">${tspans([[k.padEnd(10), "blue"], [" = ", "dim"]])}</text><text x="${vx}" y="${y}" ${MONO} font-size="12.5" fill="${kind === "link" ? C.blue : C.text}">${esc(v)}</text>${extra}`;
  });
  const t1 = y + 46, t2 = t1 + 104;
  const h = t2 + 104;
  const defs = `<radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${gx} ${gy}) scale(115)"><stop offset="0" stop-color="${C.glow}"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
<linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.blue}"/><stop offset="1" stop-color="${C.green}"/></linearGradient>
<clipPath id="face"><circle cx="${gx}" cy="${gy}" r="64"/></clipPath>`;
  const label = `whoami: ${WHOAMI.name}, ${WHOAMI.role.map(([s]) => s).join("")}. ${WHOAMI.lines.join(" ")} status: ${STATUS.map(([k, v]) => `${k} ${v}`).join("; ")}. ${TRACES.map((t) => `${t.note.slice(2)}: ${t.stages.map(([s, tool]) => `${s} (${tool})`).join(" to ")}`).join(". ")}.`;
  return pane(W, h, "rumi@github: ~", label, `
<rect x="${gx - 115}" y="${gy - 115}" width="230" height="230" fill="url(#glow)"/>
${prompt(PAD, 66, "whoami")}
<text x="${PAD - 2}" y="122" ${SANS} font-size="40" font-weight="800" letter-spacing="-1.2" fill="${C.text}">${esc(WHOAMI.name)}</text>
<text x="${PAD}" y="152" ${MONO} font-size="13">${tspans(WHOAMI.role)}</text>
<text x="${PAD}" y="186" ${SANS} font-size="14" fill="${C.muted}">${esc(WHOAMI.lines[0])}</text>
<text x="${PAD}" y="207" ${SANS} font-size="14" fill="${C.muted}">${esc(WHOAMI.lines[1])}</text>
${chips.join("\n")}
${globe(gx, gy, 104)}
<circle cx="${gx}" cy="${gy}" r="69" fill="${C.pane}"/>
<image x="${gx - 64}" y="${gy - 64}" width="128" height="128" clip-path="url(#face)" preserveAspectRatio="xMidYMid slice" href="data:image/jpeg;base64,${portrait}"/>
<circle cx="${gx}" cy="${gy}" r="69" fill="none" stroke="url(#ring)" stroke-width="2"/>
<rect x="${gx - 72}" y="${gy + 84}" width="144" height="24" rx="12" fill="${C.pill}" stroke="${C.pillLine}"/>
<circle cx="${gx - 56}" cy="${gy + 96}" r="3.5" fill="${C.green}" class="pulse"/>
<text x="${gx - 46}" y="${gy + 100}" ${SANS} font-size="12" fill="${C.green}">available for work</text>
${prompt(PAD, 300, "status --now")}
${status.join("\n")}
${trace(t1, TRACES[0])}
${trace(t2, TRACES[1])}`, defs);
}

function workHeader() {
  return pane(W, 96, "rumi@github: ~/projects", "Featured projects", `
${prompt(PAD, 66, "ls ~/projects --featured", "# problem, then what I built · click a card")}`);
}

function projectCard(p) {
  const w = 420, pad = 20, chars = Math.floor((w - pad * 2) / (12.5 * SW));
  let y = 76;
  const parts = [
    `<text x="${pad}" y="66" ${SANS} font-size="19" font-weight="700" letter-spacing="-.3" fill="${C.text}">${esc(p.title)}</text>`,
    `<text x="${w - pad}" y="66" ${MONO} font-size="11" fill="${C.green}" text-anchor="end">${p.link} ↗</text>`,
  ];
  const para = (key, text, fill) => {
    parts.push(`<text x="${pad}" y="${(y += 20)}" ${MONO} font-size="10.5" fill="${key === "problem" ? C.amber : C.blue}">${key}:</text>`);
    wrap(text, chars).forEach((l) => parts.push(`<text x="${pad}" y="${(y += 18)}" ${SANS} font-size="12.5" fill="${fill}">${esc(l)}</text>`));
  };
  para("problem", p.problem, C.muted);
  y += 4;
  para("built", p.built, C.text);
  y += 16;
  let x = pad;
  for (const s of p.stack) {
    const k = chip(x, y, s, 10);
    if (x + k.w > w - pad) break;
    parts.push(k.svg);
    x += k.w + 6;
  }
  const h = y + 21 + pad;
  const tagW = p.kind.length * 10 * MW + 16;
  return pane(w, h, `~/projects/${p.path}`, `${p.title}. Problem: ${p.problem} What I built: ${p.built} Stack: ${p.stack.join(", ")}.`, `
<rect x="${w - 12 - tagW}" y="9" width="${tagW}" height="17" rx="8.5" fill="none" stroke="${p.kind.startsWith("ai") ? C.pillLine : "#24445a"}"/>
<text x="${w - 12 - tagW / 2}" y="21" ${MONO} font-size="10" fill="${p.kind.startsWith("ai") ? C.green : C.blue}" text-anchor="middle">${esc(p.kind)}</text>
${parts.join("\n")}`);
}

async function icon(id, x, y, size) {
  if (!id) return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="3.5" fill="${C.green}"/>`;
  if (id.startsWith("si:")) {
    const slug = id.slice(3);
    const src = await (await fetch(`${SIMPLE_ICONS}/${slug}.svg`)).text();
    const d = src.match(/<path d="([^"]+)"/)?.[1];
    if (!d) throw new Error(`no path in simple-icons/${slug}`);
    return `<path transform="translate(${x} ${y}) scale(${size / 24})" d="${d}" fill="${SI_COLOR[slug] ?? C.text}"/>`;
  }
  const res = await fetch(`${SKILL_ICONS}/${id}.svg`);
  if (!res.ok) throw new Error(`skill-icons ${id}: ${res.status}`);
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/svg+xml;base64,${Buffer.from(await res.text()).toString("base64")}"/>`;
}

async function stack() {
  const chipsX = 210, right = 790, rowH = 50, top = 92;
  let y = top;
  const rows = [], spans = [];
  for (const layer of LAYERS) {
    const start = y;
    let x = chipsX, line = 0;
    const chips = [];
    for (const [label, id] of layer.tools) {
      const w = 16 + 8 + label.length * 11 * MW + 22;
      if (x + w > right) (x = chipsX, line++);
      const cy = y + line * 32;
      chips.push(`<rect x="${x}" y="${cy}" width="${w}" height="26" rx="13" fill="${C.chip}" stroke="${C.chipLine}"/>
${await icon(id, x + 9, cy + 5, 16)}
<text x="${x + 32}" y="${cy + 17}" ${MONO} font-size="11" fill="${C.text}">${esc(label)}</text>`);
      x += w + 8;
    }
    rows.push(`<text x="${PAD}" y="${y + 13}" ${MONO} font-size="13" fill="${C.blue}">${esc(layer.dir)}</text>
<text x="${PAD}" y="${y + 29}" ${MONO} font-size="10.5" fill="${C.dim}"># ${esc(layer.role)}</text>
${chips.join("\n")}`);
    y += rowH + line * 32;
    spans.push([start, y - (rowH - 26)]);
  }
  const typed = LAYERS.flatMap((l, i) => (l.typed ? [i] : []));
  const y1 = spans[typed[0]][0] + 2, y2 = spans[typed.at(-1)][1] - 2, bx = right + 22;
  const h = y + 14;
  const all = LAYERS.map((l) => `${l.dir} ${l.tools.map(([t]) => t).join(", ")}`).join("; ");
  return pane(W, h, "rumi@github: ~/stack", `Stack, layer by layer: ${all}.`, `
${prompt(PAD, 66, "cat stack.txt", "# grouped by the layer of the app they live in")}
${rows.join("\n")}
<path d="M${bx - 7} ${y1} H${bx} V${y2} H${bx - 7}" fill="none" stroke="${C.green}" stroke-width="1.5" stroke-linejoin="round" opacity=".8"/>
<text transform="translate(${bx + 14} ${(y1 + y2) / 2}) rotate(90)" ${MONO} font-size="10.5" letter-spacing="1.5" fill="${C.green}" text-anchor="middle">ONE TYPE SYSTEM</text>`);
}

function footer() {
  const sb = 92;
  let x = PAD + 62;
  const wins = TMUX.windows.map((w, i) => {
    const s = `${i}:${w}${i === 0 ? "*" : ""}`;
    const out = `<text x="${x}" y="${sb + 17}" ${MONO} font-size="11.5" fill="${i === 0 ? C.pane : "#0b2a1d"}"${i === 0 ? ` font-weight="700"` : ""}>${esc(s)}</text>`;
    x += s.length * 11.5 * MW + 16;
    return out;
  });
  return pane(W, sb + 26, "rumi@github: ~", `${MOTTO} ${TMUX.right}.`, `
${prompt(PAD, 62, `echo "${MOTTO}"`)}
<text x="${PAD}" y="82" ${MONO} font-size="13" fill="${C.amber}">${esc(MOTTO)}</text>
<rect x="0" y="${sb}" width="${W}" height="26" fill="${C.green}" clip-path="url(#r)"/>
<text x="${PAD}" y="${sb + 17}" ${MONO} font-size="11.5" font-weight="700" fill="${C.pane}">[rumi]</text>
${wins.join("")}
<text x="${W - PAD}" y="${sb + 17}" ${MONO} font-size="11.5" fill="#0b2a1d" text-anchor="end">${esc(TMUX.right)}</text>`);
}

// ---------- contribution stats ----------

async function graphql(query) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));
  return json.data;
}

const DAYS = `contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }`;
const flat = (cal) => cal.weeks.flatMap((w) => w.contributionDays);

async function contributions() {
  const { user } = await graphql(`{ user(login: "${USER}") { createdAt contributionsCollection { ${DAYS} } } }`);
  const today = new Date().toISOString().slice(0, 10);
  const since = user.createdAt.slice(0, 10);
  // All-time days, one calendar year per alias: the API caps each window at a year.
  const aliases = [];
  for (let y = Number(since.slice(0, 4)); y <= Number(today.slice(0, 4)); y++)
    aliases.push(`y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { ${DAYS} }`);
  const all = (await graphql(`{ user(login: "${USER}") { ${aliases.join(" ")} } }`)).user;
  const days = Object.values(all)
    .flatMap((c) => flat(c.contributionCalendar))
    .filter((d) => d.date >= since && d.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  // The calendar pads to whole weeks; keep exactly the last 365 days.
  const cutoff = new Date(Date.parse(today) - 365 * 864e5).toISOString().slice(0, 10);
  const cal = user.contributionsCollection.contributionCalendar;
  const year = flat(cal).filter((d) => d.date > cutoff && d.date <= today);
  const weeks = cal.weeks.map((w) => w.contributionDays.filter((d) => d.date <= today)).filter((w) => w.length);
  return { year, weeks, today, yearTotal: year.reduce((s, d) => s + d.contributionCount, 0), days, since };
}

// Longest run of days with contributions, and the run still going. The current run may end
// yesterday, so an empty "today" does not reset it before the day is over.
export function streaks(days) {
  let longest = { n: 0 }, run = { n: 0 };
  for (const d of days) {
    if (d.contributionCount > 0) {
      run = run.n ? { ...run, n: run.n + 1, end: d.date } : { n: 1, start: d.date, end: d.date };
      if (run.n > longest.n) longest = run;
    } else run = { n: 0 };
  }
  if (days.at(-1)?.contributionCount > 0) return { current: run, longest };
  return { current: days.at(-2)?.contributionCount > 0 ? streaks(days.slice(0, -1)).current : { n: 0 }, longest };
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function busiestWeekday(days) {
  const sums = Array(7).fill(0);
  for (const d of days) sums[new Date(d.date + "T00:00:00Z").getUTCDay()] += d.contributionCount;
  const i = sums.indexOf(Math.max(...sums));
  return { day: WEEKDAYS[i], n: sums[i] };
}

// Shade level 0-4 for a day's count, split at the quartiles of the busy days, like GitHub's calendar.
export function levels(counts) {
  const busy = counts.filter((n) => n > 0).sort((a, b) => a - b);
  const q = (p) => busy[Math.floor(p * (busy.length - 1))];
  return (n) => (n <= 0 ? 0 : n <= q(0.25) ? 1 : n <= q(0.5) ? 2 : n <= q(0.75) ? 3 : 4);
}

// Totals for the last `n` calendar months, oldest first, keyed "YYYY-MM".
export function monthly(days, n = 12) {
  const sums = new Map();
  for (const d of days) sums.set(d.date.slice(0, 7), (sums.get(d.date.slice(0, 7)) ?? 0) + d.contributionCount);
  return [...sums].sort(([a], [b]) => a.localeCompare(b)).slice(-n);
}

const fmt = (iso, year = true) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", ...(year && { year: "numeric" }), timeZone: "UTC" });
const monthName = (ym) => new Date(ym + "-01T00:00:00Z").toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });

function statsSvg({ year, weeks, today, yearTotal, days, since }) {
  const { current, longest } = streaks(days);
  const total = days.reduce((s, d) => s + d.contributionCount, 0);
  const active = year.filter((d) => d.contributionCount > 0).length;
  const busy = busiestWeekday(year);
  const best = year.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), year[0]);
  const unit = (k) => (k === 1 ? "day" : "days");

  // KPI cards
  const cw = (W - PAD * 2 - 36) / 4;
  const cards = [
    [yearTotal.toLocaleString("en-US"), "contributions", `${total.toLocaleString("en-US")} since ${since.slice(0, 4)}`],
    [`${current.n}`, `current streak · ${unit(current.n)}`, current.n ? `${fmt(current.start, false)} – ${fmt(current.end, false)}` : "next commit starts one"],
    [`${longest.n}`, `longest streak · ${unit(longest.n)}`, longest.n ? `${fmt(longest.start, false)} – ${fmt(longest.end)}` : "—"],
    [`${Math.round((active / year.length) * 100)}%`, "active days", `${active} of ${year.length} days`],
  ].map(([value, label, sub], i) => {
    const x = PAD + i * (cw + 12);
    return `<rect x="${x}" y="88" width="${cw}" height="78" rx="8" fill="${C.bar}" stroke="${i === 0 ? C.pillLine : C.line}"/>
<text x="${x + 16}" y="124" ${MONO} font-size="26" font-weight="700" fill="${C.text}">${esc(value)}</text>
<text x="${x + 16}" y="142" ${MONO} font-size="10.5" fill="${i === 0 ? C.green : C.blue}">${esc(label)}</text>
<text x="${x + 16}" y="157" ${MONO} font-size="10" fill="${C.dim}">${esc(sub)}</text>`;
  });

  // Calendar: GitHub's contribution grid, one square per day, in the ring's blue-to-green scale.
  const hx = PAD + 32, hy = 230, cstep = (W - PAD - hx) / weeks.length, cs = cstep - 3;
  const shades = [C.bar, "#163a57", "#1f6690", "#28a08f", C.green];
  const level = levels(weeks.flat().map((d) => d.contributionCount));
  // A label where each month starts; when two crowd together, the later one wins (as on GitHub).
  let nextX = Infinity;
  const monthLabels = weeks
    .map((w, i) => [w[0].date.slice(0, 7), hx + i * cstep, i])
    .filter(([m, , i]) => !i || m !== weeks[i - 1][0].date.slice(0, 7))
    .reverse()
    .flatMap(([m, x]) => {
      if (nextX - x < 30 || x > W - PAD - 24) return [];
      nextX = x;
      return [`<text x="${x}" y="${hy - 8}" ${MONO} font-size="10" fill="${C.dim}">${monthName(m)}</text>`];
    });
  const cells = weeks.flatMap((w, i) =>
    w.map((d) => {
      const x = hx + i * cstep, y = hy + new Date(d.date + "T00:00:00Z").getUTCDay() * cstep;
      const now = d.date === today ? ` stroke="${C.green}" stroke-width="1.2"` : "";
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cs.toFixed(1)}" height="${cs.toFixed(1)}" rx="2.5" fill="${shades[level(d.contributionCount)]}"${now}><title>${d.contributionCount} on ${d.date}</title></rect>`;
    }),
  );
  const ly = hy + 7 * cstep + 18;
  const legend = shades.map((c, k) => `<rect x="${W - PAD - 34 - (5 - k) * 15}" y="${ly - 10}" width="11" height="11" rx="2.5" fill="${c}"/>`).join("");
  const heatmap = `<text x="${PAD}" y="206" ${MONO} font-size="10.5" fill="${C.dim}"># one square per day · today outlined</text>
${monthLabels.join("")}
${[[1, "Mon"], [3, "Wed"], [5, "Fri"]].map(([r, n]) => `<text x="${hx - 8}" y="${hy + r * cstep + cs - 2}" ${MONO} font-size="10" fill="${C.dim}" text-anchor="end">${n}</text>`).join("")}
${cells.join("")}
<text x="${PAD}" y="${ly}" ${MONO} font-size="10" fill="${C.dim}">${active} active days in the last year</text>
<text x="${W - PAD - 34 - 5 * 15 - 6}" y="${ly}" ${MONO} font-size="10" fill="${C.dim}" text-anchor="end">less</text>${legend}<text x="${W - PAD}" y="${ly}" ${MONO} font-size="10" fill="${C.dim}" text-anchor="end">more</text>
<line x1="${PAD}" y1="${ly + 18}" x2="${W - PAD}" y2="${ly + 18}" stroke="${C.line}"/>`;
  const oy = ly + 18 - 186; // ring and bars sit below the calendar

  // Ring: one tick per day of the last year, longer for busier days.
  const cx = 150, cy = 330 + oy, r0 = 64, span = 46;
  const max = Math.max(1, ...year.map((d) => d.contributionCount));
  const ang = (i) => -Math.PI / 2 + (i / year.length) * Math.PI * 2;
  const at = (a, r) => [(cx + Math.cos(a) * r).toFixed(1), (cy + Math.sin(a) * r).toFixed(1)];
  const ticks = year.map((d, i) => {
    if (!d.contributionCount) {
      const [x, y] = at(ang(i), r0 + 2);
      return `<circle cx="${x}" cy="${y}" r=".8" fill="${C.line}"/>`;
    }
    const k = Math.sqrt(d.contributionCount / max);
    const [x1, y1] = at(ang(i), r0), [x2, y2] = at(ang(i), r0 + 4 + k * span);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${k > 0.45 ? C.green : C.blue}" stroke-width="1.6" stroke-linecap="round" opacity="${(0.45 + k * 0.55).toFixed(2)}"/>`;
  });

  // Monthly bars
  const months = monthly(year);
  const mMax = Math.max(1, ...months.map(([, v]) => v));
  const bx0 = 330, bx1 = W - PAD, base = 430 + oy, bh = 150, step = (bx1 - bx0) / months.length, barW = Math.min(22, step - 10);
  const bars = months.map(([ym, v], i) => {
    const x = bx0 + i * step + (step - barW) / 2;
    const hgt = v ? Math.max(3, (v / mMax) * bh) : 2;
    const last = i === months.length - 1;
    return `<rect x="${x}" y="${base - hgt}" width="${barW}" height="${hgt}" rx="3" fill="${last ? C.green : C.blue}" opacity="${v ? (last ? 1 : 0.35 + 0.65 * (v / mMax)).toFixed(2) : 0.25}"/>
<text x="${x + barW / 2}" y="${base + 16}" ${MONO} font-size="9.5" fill="${C.dim}" text-anchor="middle">${monthName(ym)}</text>${v === mMax || last ? `<text x="${x + barW / 2}" y="${base - hgt - 6}" ${MONO} font-size="10" fill="${C.text}" text-anchor="middle">${v}</text>` : ""}`;
  });

  const facts = [
    ["busiest_day", `${best.contributionCount} on ${best.date}`],
    ["top_weekday", busy.day],
    ["avg_per_active_day", active ? (yearTotal / active).toFixed(1) : "0"],
  ];
  const h = 506 + oy;
  return pane(W, h, "rumi@github: ~", `GitHub stats, last 12 months: ${yearTotal} contributions (${total} since ${since}), current streak ${current.n} ${unit(current.n)}, longest streak ${longest.n} ${unit(longest.n)}, active on ${active} of ${year.length} days, busiest weekday ${busy.day}.`, `
${prompt(PAD, 66, "git log --author=rumi --since=1.year | stats")}
${cards.join("\n")}
${heatmap}
<text x="${PAD}" y="${206 + oy}" ${MONO} font-size="10.5" fill="${C.dim}"># one tick per day</text>
<circle cx="${cx}" cy="${cy}" r="${r0 - 8}" fill="none" stroke="${C.line}"/>
${ticks.join("")}
<text x="${cx}" y="${cy + 6}" ${MONO} font-size="24" font-weight="700" fill="${C.text}" text-anchor="middle">${yearTotal}</text>
<text x="${cx}" y="${cy + 22}" ${MONO} font-size="9.5" fill="${C.dim}" text-anchor="middle">last 12m</text>
<text x="${bx0}" y="${206 + oy}" ${MONO} font-size="10.5" fill="${C.dim}"># contributions per month</text>
<line x1="${bx0}" y1="${base + 0.5}" x2="${bx1}" y2="${base + 0.5}" stroke="${C.line}"/>
${bars.join("\n")}
<text x="${PAD}" y="${h - 22}" ${MONO} font-size="11.5">${facts.map(([k, v]) => tspans([[k, "blue"], [" = ", "dim"], [v, "text"]])).join(tspans([["   ·   ", "dim"]]))}</text>`);
}

// ---------- main ----------

const [mode, outDir = "dist"] = process.argv.slice(2);

if (mode === "test") {
  const day = (date, n) => ({ date, contributionCount: n });
  const s = streaks([day("2026-01-01", 1), day("2026-01-02", 2), day("2026-01-03", 0), day("2026-01-04", 3), day("2026-01-05", 0)]);
  assert.deepEqual([s.longest.n, s.longest.start], [2, "2026-01-01"], "longest streak");
  assert.deepEqual([s.current.n, s.current.end], [1, "2026-01-04"], "current streak survives an empty today");
  assert.equal(streaks([day("2026-01-01", 1), day("2026-01-02", 0), day("2026-01-03", 0)]).current.n, 0, "current resets after a missed day");
  assert.deepEqual(busiestWeekday([day("2026-01-04", 1), day("2026-01-05", 5), day("2026-01-12", 2)]), { day: "Monday", n: 7 });
  const lv = levels([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual([0, 1, 2, 4, 6, 8].map(lv), [0, 1, 1, 2, 3, 4], "quartile levels");
  assert.deepEqual(monthly([day("2025-12-31", 2), day("2026-01-01", 1), day("2026-01-20", 3)], 1), [["2026-01", 4]]);
  console.log("ok");
} else if (mode === "stats") {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is required");
  await mkdir(outDir, { recursive: true });
  await writeFile(`${outDir}/stats.svg`, statsSvg(await contributions()));
  console.log(`wrote ${outDir}/stats.svg`);
} else {
  const portrait = (await readFile("assets/portrait.jpg")).toString("base64");
  await mkdir("assets/work", { recursive: true });
  const files = {
    whoami: whoami(portrait),
    work: workHeader(),
    stack: await stack(),
    footer: footer(),
    ...Object.fromEntries(PROJECTS.map((p) => [`work/${p.file}`, projectCard(p)])),
  };
  for (const [file, content] of Object.entries(files)) await writeFile(`assets/${file}.svg`, content);
  console.log(`${Object.keys(files).length} files written`);
}
