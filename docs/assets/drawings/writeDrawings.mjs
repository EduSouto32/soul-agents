// node docs/assets/drawings/writeDrawings.mjs: writes the README's drawings again, after changing one.
import { writeFile } from "node:fs/promises";
import { renderDrawings } from "./renderDrawings.mjs";

await Promise.all(renderDrawings().map(({ file, svg }) => writeFile(new URL(file, import.meta.url), svg)));
