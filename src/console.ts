export function logPresentation(...args: any[]) {
    debug(...args);
}

export function logControl(...args: any[]) {
    debug(...args);
}

function debug(...args: any[]) {
    console.log.apply(console, ["[debug]:", ...args]);
}
