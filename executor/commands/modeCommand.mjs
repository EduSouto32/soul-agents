// alma mode [<word>] [--everywhere] [--rule <text>]
import { mainRepositoryOf } from "../../standards/repositoryKey.mjs";
import { changeMode, effectiveMode } from "../mode/changeMode.mjs";
import { readModes, writeModes } from "../mode/modeFile.mjs";
import { modeReminder } from "../mode/modeReminder.mjs";
import { GOALS } from "../mode/modes.mjs";
import { CommandError } from "./commandError.mjs";

const WORDS = Object.freeze([...Object.keys(GOALS), "on", "careful", "off"]);

export const modeCommand = {
  usage: `mode [${WORDS.join("|")}] [--everywhere] [--rule <text>]`,
  summary: "Shows or changes how much may be delegated without asking (off by default)",
  options: { everywhere: { type: "boolean", default: false }, rule: { type: "string" } },
  positionals: [0, 1],
  anywhere: true,
  run: async ({ positionals: [word], values, folder, ownerFolder }) => {
    if (word !== undefined && !WORDS.includes(word)) throw new CommandError(`unknown mode ${JSON.stringify(word)}: use ${WORDS.join(", ")}`);
    if (word === "off" && values.rule) throw new CommandError("a rule needs a mode that is on");
    const project = mainRepositoryOf(folder)?.filePath ?? null;
    let modes = await readModes(ownerFolder);
    if (word !== undefined || values.rule) {
      if (project === null && !values.everywhere) throw new CommandError("not in a repository: use --everywhere");
      modes = changeMode(modes, { word: word ?? "on", project: values.everywhere ? null : project, rule: values.rule });
      await writeModes(ownerFolder, modes);
    }
    const mode = effectiveMode(modes, project);
    return mode ? modeReminder(mode) : "Mode: off. Agents start only when the owner asks.";
  },
};
