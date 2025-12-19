const PREFIX = "[presentation]:";

class CustomLogger {
    log: typeof console.log;
    info: typeof console.info;
    warn: typeof console.warn;
    error: typeof console.error;

    static create(prefix: string) {
        return new CustomLogger(prefix);
    }

    constructor(prefix: string = PREFIX) {
        this.log = console.log.bind(console, prefix);
        this.info = console.info.bind(console, prefix);
        this.warn = console.warn.bind(console, prefix);
        this.error = console.error.bind(console, prefix);
    }
}

window.Logger = new CustomLogger();

console.log("Added Logger to window!");
