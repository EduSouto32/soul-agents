// The fixed notice that opens every Codex prompt.

export const PINNED_NOTICE =
  "Rules for this run: do the work first, with the shell, opening the files yourself; you have access to this folder. Answer only at the end, and only with what you saw or did. Your commands run in a sandbox, without network and with .git read-only. In read mode, do not try to create or change any file. When implementing, you may run the tests of what you changed; whoever called you runs the whole check. Do not install packages, commit, start other agents or open anything outside this folder. Do not read .env, keys or certificates. If a command you need is refused, stop and answer BLOCKED with the reason.";
