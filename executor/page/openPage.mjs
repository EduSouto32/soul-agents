// Opens a file in the owner's browser. The file name never goes through a shell.
import { spawn } from "node:child_process";

const OPENERS = Object.freeze({ win32: ["explorer.exe"], darwin: ["open"] });

/** @param {string} file @returns {Promise<boolean>} false when there is no browser to open; the file is there all the same */
export const openPage = (file, platform = process.platform) => new Promise((resolve) => {
  const [command, ...args] = OPENERS[platform] ?? ["xdg-open"];
  const child = spawn(command, [...args, file], { detached: true, stdio: "ignore" });
  child.once("error", () => resolve(false));
  child.once("spawn", () => {
    child.unref();
    resolve(true);
  });
});
