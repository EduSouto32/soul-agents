// Saves a page and opens it, unless asked not to.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { openPage } from "./openPage.mjs";

/** @param {{ file: string, html: string, open: boolean }} page @returns {Promise<string>} what to tell the owner */
export async function writePage({ file, html, open }) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  return open && (await openPage(file)) ? `Opened ${file}` : `Written to ${file}`;
}
