import { CASES, Gas } from "./physics.js";
import { TEXT } from "./cases.js";
import { DRAW, drawChart } from "./draw.js";

const $ = (id) => document.getElementById(id);
const PAGE = "https://kursat6155.github.io/simulations-that-lie/";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let round = 0;
let liar = 0;
let answered = false;
let measured = false;
let paused = reduced;
let sims = [];
let history = [[], []];
let clock = 0;
let lastSample = 0;
let lastFrame = 0;
let results = [];

// Test hook: ?case=3&liar=a&seed=5 fixes the round for screenshots and checks.
const query = new URLSearchParams(location.search);

function prepare(canvas, height) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = height ?? w;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return [ctx, w, h];
}

function render() {
  const { id, Sim } = CASES[round];
  const text = TEXT[id];
  sims.forEach((sim, i) => {
    const side = "ab"[i];
    const [ctx, w] = prepare($(`view-${side}`));
    DRAW[id](ctx, w, sim, measured);
    if (!measured) return;
    const value = sim.reading();
    $(`value-${side}`).textContent = Number.isFinite(value) ? text.format(value) : "waiting\u2026";
    const [c, cw, ch] = prepare($(`chart-${side}`), 90);
    drawChart(c, cw, ch, history[i], text.range, Sim.reference, text.format);
  });
}

function advance(seconds) {
  sims.forEach((sim) => sim.step(seconds));
  clock += seconds;
  if (clock - lastSample >= 0.1) {
    lastSample = clock;
    sims.forEach((sim, i) => {
      history[i].push(sim.reading());
      if (history[i].length > 600) history[i].shift();
    });
  }
}

const teaser = [new Gas(false, 11), new Gas(true, 11)];
function renderTeaser() {
  teaser.forEach((sim, i) => {
    const [ctx, w] = prepare($(`teaser-${"ab"[i]}`));
    DRAW.gas(ctx, w, sim);
  });
}

function frame(now) {
  const seconds = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!paused && !$("game").hidden) {
    advance(seconds);
    render();
  }
  if (!reduced && !$("intro").hidden) {
    teaser.forEach((sim) => sim.step(seconds));
    renderTeaser();
  }
  requestAnimationFrame(frame);
}

function setPaused(value) {
  paused = value;
  $("pause").textContent = paused ? "Play" : "Pause";
}

function start(index) {
  round = index;
  answered = false;
  measured = false;
  clock = 0;
  lastSample = 0;
  history = [[], []];
  const { id, Sim } = CASES[round];
  const text = TEXT[id];
  liar = query.has("liar") ? "ab".indexOf(query.get("liar")) : Math.floor(Math.random() * 2);
  const seed = query.has("seed") ? Number(query.get("seed")) : Math.floor(Math.random() * 2 ** 31);
  sims = [0, 1].map((i) => new Sim(i === liar, seed + i));
  $("progress").textContent = `Round ${round + 1} of ${CASES.length}`;
  $("title").textContent = text.title;
  $("before").textContent = text.before;
  $("meter-name").textContent = text.instrument;
  $("meter-expected").textContent = `Theory: ${text.expected}.`;
  $("meter").hidden = true;
  $("verdict").hidden = true;
  $("measure").hidden = false;
  for (const side of "ab") {
    $(`meter-${side}`).hidden = true;
    $(`pick-${side}`).disabled = false;
    $(`panel-${side}`).className = "panel";
    $(`tag-${side}`).textContent = "";
  }
  render();
}

function measure() {
  measured = true;
  $("measure").hidden = true;
  $("meter").hidden = false;
  $("meter-a").hidden = false;
  $("meter-b").hidden = false;
  render();
}

function pick(index) {
  if (answered) return;
  answered = true;
  const text = TEXT[CASES[round].id];
  const caught = index === liar;
  results[round] = { caught, byEye: caught && !measured };
  if (!measured) measure();
  for (const side of "ab") {
    const lying = "ab"[liar] === side;
    $(`pick-${side}`).disabled = true;
    $(`panel-${side}`).classList.add(lying ? "lying" : "honest");
    $(`tag-${side}`).textContent = lying ? "\u2717 lying" : "\u2713 honest";
  }
  $("verdict-title").textContent = caught
    ? `Caught. ${"AB"[liar]} was lying.`
    : `Fooled. ${"AB"[liar]} was lying.`;
  $("lie").textContent = text.lie;
  $("why").textContent = text.why;
  $("wrong").textContent = text.wrong;
  $("right").textContent = text.right;
  $("fix").href = text.file;
  [$("live").textContent, $("live").href] = [`Open ${text.live[0]} on Eigenarium`, text.live[1]];
  $("next").textContent = round + 1 < CASES.length ? "Next round" : "See my score";
  $("verdict").hidden = false;
  $("verdict-title").focus({ preventScroll: true });
  $("verdict").scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
}

function shareText() {
  const marks = results.map((r) => (r.caught ? (r.byEye ? "\u{1F441}\uFE0F" : "\u{1F4CF}") : "\u274C")).join("");
  const caught = results.filter((r) => r.caught).length;
  return `I caught ${caught} of ${CASES.length} lying simulations.\n${marks}\n${PAGE}`;
}

function finish() {
  const caught = results.filter((r) => r.caught).length;
  const byEye = results.filter((r) => r.byEye).length;
  $("game").hidden = true;
  $("end").hidden = false;
  $("score").textContent = `You caught ${caught} of ${CASES.length}`;
  $("score-detail").textContent =
    `${byEye} by eye alone, ${caught - byEye} with the instrument. Guessing would catch about ${CASES.length / 2}.`;
  $("score").focus();
}

function show(id) {
  for (const s of ["intro", "game", "end"]) $(s).hidden = s !== id;
}

$("start").onclick = () => {
  results = [];
  show("game");
  start(0);
  $("title").focus();
};
$("measure").onclick = measure;
$("pause").onclick = () => setPaused(!paused);
$("pick-a").onclick = () => pick(0);
$("pick-b").onclick = () => pick(1);
$("next").onclick = () => {
  if (round + 1 < CASES.length) {
    start(round + 1);
    $("title").focus({ preventScroll: true });
    $("game").scrollIntoView({ block: "start" });
  } else finish();
};
$("again").onclick = () => $("start").click();
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(shareText());
    $("copy").textContent = "Copied";
  } catch {
    $("share-text").hidden = false;
    $("share-text").value = shareText();
    $("share-text").select();
  }
};
addEventListener("resize", () => {
  if (!$("intro").hidden) renderTeaser();
  else if (!$("game").hidden) render();
});
setPaused(paused);
if (query.has("case")) {
  show("game");
  start(Number(query.get("case")) - 1);
} else renderTeaser();
requestAnimationFrame(frame);
