// A playbook that does not exist, or a file of playbooks that is not valid.
export class PlaybookError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "PlaybookError";
  }
}
