import { presentation } from "../presentation";

export function getPageNrFromURL(url: URL) {
    if (url.pathname == "/") {
        return 0;
    }
    const asStr = url.pathname.replace(/^\/(\d+)_.+/, "$1");
    return parseInt(asStr);
}

export function navPrev() {
    //navTo(presentation.storage.getPageNr() - 1);
}
export function navNext() {
    //navTo(presentation.storage.getPageNr() + 1);
}
export function showPage(idx: number) {
    if (idx < 0 || idx >= presentation.pages.length) {
        return;
    }
    const { name } = presentation.pages[idx];
    location.href = `${idx}_${name}`;
}

export function revealForward() {
    console.log("reveal forward");
}
export function revealBack() {
    console.log("reveal back");
}
