// The playbook an execution follows now: the one of the last switch, or the one its plan started with. Pure function.

/** @param {{ playbook?: string | null }} record @param {import("./journalFile.mjs").JournalEntry[]} journal @returns {string | null} null: freeform */
export function currentPlaybook(record, journal) {
  const lastSwitch = journal.findLast((entry) => entry.playbook !== undefined);
  return (lastSwitch ? lastSwitch.playbook : record.playbook) ?? null;
}
