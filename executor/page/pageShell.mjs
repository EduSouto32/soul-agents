// The document around a page: one file that needs nothing from the network, and can ask nothing of it, unless it is a page alma itself serves.
import { readFileSync } from "node:fs";
import { escapeHtml } from "./escapeHtml.mjs";

const BASE_CSS = readFileSync(new URL("./base.css", import.meta.url), "utf8");
const POLICY = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'";
const ASKS_ITS_SERVER = "; connect-src 'self'";

/** @param {{ title: string, css: string, body: string, script: string, asksItsServer?: boolean }} page body and script come ready: whoever builds them escapes the data */
export const pageShell = ({ title, css, body, script, asksItsServer = false }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${POLICY}${asksItsServer ? ASKS_ITS_SERVER : ""}">
<title>${escapeHtml(title)}</title>
<style>
${BASE_CSS}${css}</style>
</head>
<body>
${body}
<script type="module">
${script}</script>
</body>
</html>
`;
