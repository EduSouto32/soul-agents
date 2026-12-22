// The report as a page: the calls of each part over the time worked, then the numbers and what needs attention. Pure function.
import { readFileSync } from "node:fs";
import { escapeHtml as text } from "../page/escapeHtml.mjs";
import { pageShell } from "../page/pageShell.mjs";
import { attentionItems } from "./attentionItems.mjs";
import { buildTimeline } from "./buildTimeline.mjs";
import { formatBudget, formatCost, formatDuration, formatTokens, plural } from "./formatSpend.mjs";
import { summarizeCalls } from "./summarizeCalls.mjs";

const CSS = readFileSync(new URL("./reportPage.css", import.meta.url), "utf8");
const SCRIPT = readFileSync(new URL("./reportPage.client.js", import.meta.url), "utf8");
const STEPS = Object.freeze([["work", "Work"], ["review", "Review"], ["fix", "Fix"]]);

/** @param {ReturnType<typeof import("./buildReport.mjs").buildReport>} report */
export const reportPage = (report) => pageShell({
  title: `${report.objective} · ${report.id}`, css: CSS, script: SCRIPT,
  body: `<main>\n${[header(report), timeline(report), partsTable(report), spendTable(report), attention(report), decisions(report)].join("\n")}\n</main>\n<div id="tip" role="tooltip" hidden></div>`,
});

function header(report) {
  const done = report.parts.filter((part) => part.state === "done").length;
  const facts = [
    ["Parts done", `${done} of ${report.parts.length}`], ["Calls", report.total.calls], ["AI time", formatDuration(report.total.milliseconds)],
    ["Tokens", formatTokens(report.total)], ["Reported cost", formatCost(report.total)], ["Budget", formatBudget(report.budget, report.total)],
    ["Final check", report.finalCheckGreen === null ? "did not run" : report.finalCheckGreen ? "green" : "failed"],
    ["Promoted", report.promotion ? `to ${report.promotion.branch}` : "no"], ["Playbook", report.playbook ?? "none"],
  ];
  return `<header><p class="soft">${text(report.status)}${report.reason ? `: ${text(report.reason)}` : ""} · ${text(report.id)}</p>
<h1>${text(report.objective)}</h1>
<dl class="facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${text(value)}</dd></div>`).join("")}</dl></header>`;
}

function timeline(report) {
  if (!report.measured) return "<section><h2>What ran, and when</h2><p class=\"soft\">No call to an AI was recorded in this execution.</p></section>";
  const { segments, pauses, milliseconds } = buildTimeline(report.parts.flatMap((part) => part.calls));
  if (segments.length === 0) return "";
  const place = ({ left, width }) => `left:${left.toFixed(3)}%;width:${width.toFixed(3)}%`;
  const pauseMarks = pauses.map((pause) => `<span class="pause" style="${place(pause)}"></span>`).join("");
  const rows = report.parts.map((part) => {
    const marks = segments.filter(({ call }) => call.part === part.id)
      .map((segment) => `<button type="button" class="call step-${text(segment.call.step)}" style="${place(segment)}" aria-label="${text(describeCall(segment.call))}"></button>`).join("");
    return `<div class="score-name">${text(part.id)}<small>${text(part.state)}</small></div><div class="track">${pauseMarks}${marks}</div>`;
  }).join("\n");
  return `<section><h2>What ran, and when</h2>
<ul class="legend small">${STEPS.map(([step, label]) => `<li class="step-${step}">${label}</li>`).join("")}</ul>
<div class="score">${rows}<div class="axis small soft"><span>start</span><span>${formatDuration(milliseconds)} worked${pauses.length > 0 ? `, ${plural(pauses.length, "pause")} cut` : ""}</span></div></div></section>`;
}

function describeCall(call) {
  const spend = summarizeCalls([call]);
  return `${call.part}: ${call.step} by ${call.executor}, attempt ${call.attempt}\n${formatDuration(spend.milliseconds)}, ${formatTokens(spend)} tokens, cost ${formatCost(spend)}`;
}

const cells = (values, numbersFrom) => values.map((value, index) => `<td${index >= numbersFrom ? ' class="number"' : ""}>${text(value)}</td>`).join("");
const headings = (labels, numbersFrom) => `<thead><tr>${labels.map((label, index) => `<th scope="col"${index >= numbersFrom ? ' class="number"' : ""}>${label}</th>`).join("")}</tr></thead>`;
const spendCells = (spend) => [spend.calls, formatDuration(spend.milliseconds), formatTokens(spend), formatCost(spend)];

const partsTable = ({ parts }) => `<section><h2>Parts</h2><div class="scroll" tabindex="0" role="region" aria-label="Parts"><table>
${headings(["Part", "Role", "Ran on", "State", "Result", "Attempts", "Calls", "AI time", "Tokens", "Cost"], 5)}
<tbody>${parts.map((part) => `<tr>${cells([part.id, part.role, part.executor ?? "-", part.state, part.mark ?? "-", part.attempts, ...spendCells(part.spend)], 5)}</tr>`).join("\n")}</tbody></table></div></section>`;

function spendTable({ measured, byExecutor, byMark, redone, total }) {
  if (!measured) return "";
  const rows = [...byExecutor.map(({ executor, spend }) => [executor, spend]), ["total", total], ["of it, redone", redone], ...byMark.map(({ mark, spend }) => [`of it, ${mark ?? "not marked"}`, spend])];
  return `<section><h2>Spend</h2><div class="scroll" tabindex="0" role="region" aria-label="Spend"><table>
${headings(["Where", "Calls", "AI time", "Tokens", "Cost"], 1)}
<tbody>${rows.map(([label, spend]) => `<tr${label === "total" ? ' class="total"' : ""}>${cells([label, ...spendCells(spend)], 1)}</tr>`).join("\n")}</tbody></table></div>
<p class="soft small">Cost is what each CLI reported; "-" is not reported and "+" is an incomplete sum. On a subscription it is a yardstick, not a bill.</p></section>`;
}

const list = (title, items) => (items.length === 0 ? "" : `<section><h2>${title}</h2><ul class="log">${items.map((item) => `<li>${item}</li>`).join("")}</ul></section>`);
const attention = (report) => list("Attention", attentionItems(report).map(text));
const decisions = ({ journal }) => list("Decisions", journal.map((entry) => `<span class="soft small">${text(entry.instant.slice(0, 16).replace("T", " "))} · ${text(entry.kind)}</span>\n${text(entry.text)}`));
