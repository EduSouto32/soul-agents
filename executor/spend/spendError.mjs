// The spend of a session cannot be read: wrong use or no transcript.
export class SpendError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "SpendError";
  }
}
