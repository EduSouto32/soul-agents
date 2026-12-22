// Whether the files the owner may edit by hand can be read.
import { readModes } from "../mode/modeFile.mjs";
import { readPolicy } from "../owner/policyFile.mjs";
import { readPlaybooks } from "../playbooks/playbookFiles.mjs";

const FILES = Object.freeze([["Preferences", readPolicy], ["Modes", readModes], ["Playbooks", readPlaybooks]]);

/** @param {string} folder the owner's folder @returns {Promise<import("./checkTools.mjs").Check[]>} */
export const checkOwnerFiles = (folder) => Promise.all(FILES.map(async ([name, read]) => {
  try {
    await read(folder);
    return { name, status: "ok", detail: "readable" };
  } catch (error) {
    return { name, status: "missing", detail: error.message };
  }
}));
