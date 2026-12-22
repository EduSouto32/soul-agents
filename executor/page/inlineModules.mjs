// Puts small modules together in the script of a page that is a single file: the exports become plain declarations and the imports go away.
// Everything a module imports has to come before it in the list; anything else is refused here instead of breaking in the browser.
import { readFileSync } from "node:fs";

const IMPORT = /^import \{[^}]*\} from "([^"]+)";\n/gm;

/** @param {URL[]} files @returns {string} */
export function inlineModules(files) {
  const included = new Set();
  return files.map((file) => {
    const source = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    const withoutImports = source.replaceAll(IMPORT, (_, target) => {
      if (!included.has(new URL(target, file).href)) throw new Error(`${file.pathname} imports ${target}, which does not come before it in the page`);
      return "";
    });
    if (/^import /m.test(withoutImports)) throw new Error(`${file.pathname} has an import the page cannot take`);
    included.add(file.href);
    return withoutImports.replaceAll(/^export /gm, "");
  }).join("\n");
}
