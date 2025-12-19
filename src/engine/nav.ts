export function getPageNrFromURL(url: URL) {
    if (url.pathname == "/") {
        return 0;
    }
    const asStr = url.pathname.replace(/^\/(\d+)_.+/, "$1");
    return parseInt(asStr);
}
