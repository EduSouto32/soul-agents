// The command was used the wrong way, or it refuses to act: nothing was changed (exit code 2).
export class CommandError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "CommandError";
  }
}
