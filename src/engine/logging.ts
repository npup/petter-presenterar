const PREFIX = "[presentation]:";

export class CustomConsole {
  static create(prefix: string) {
    return new CustomConsole(prefix);
  }
  #prefix: string;
  constructor(prefix = PREFIX) {
    this.#prefix = prefix;
  }

  log(...args: any[]) {
    console.log.apply(console, [this.#prefix, ...args]);
  }
  info(...args: any[]) {
    console.info.apply(console, [this.#prefix, ...args]);
  }
  warn(...args: any[]) {
    console.warn.apply(console, [this.#prefix, ...args]);
  }
  error(...args: any[]) {
    console.error.apply(console, [this.#prefix, ...args]);
  }
}

window.Console = new CustomConsole();
