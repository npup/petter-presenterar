import { presentation } from "@/presentation";
import { logControl } from "@/console";

function init() {
    logControl("DOMContentLoaded");

    // ladda aktuellt state från storage
    presentation.loadState();
    // uppdatera vyn
    updatePage();

    window.addEventListener("storage", (e) => {
        // om statet har uppdaterats i local storage..
        if (e.oldValue != e.newValue) {
            // uppdatera den lokala presentationens state
            // (data direkt från eventet, snabbare än att läsa själv från storage)
            presentation.setState(JSON.parse(e.newValue ?? "{}"));
            // uppdatera vyn
            updatePage();
        }
    });

    registerKeyboardListener();
}
/** On page load */
document.addEventListener("DOMContentLoaded", init);

function registerKeyboardListener() {
    document.addEventListener("keydown", keyboardEventHandler);
    function keyboardEventHandler(e: KeyboardEvent) {
        switch (e.key) {
            case "ArrowRight":
            case "ArrowLeft":
            case "ArrowDown":
            case "ArrowUp":
                e.preventDefault();
                break;
            default:
                return;
        }

        const currentPageNr = presentation.currentPageNr;
        const currentRevealedItemIdx = presentation.currentRevealedItemIdx;

        switch (e.key) {
            case "ArrowLeft":
                if (currentPageNr == 0) {
                    // already on first page
                    return;
                }
                presentation.currentPageNr = currentPageNr - 1;
                presentation.writeState();
                break;
            case "ArrowRight":
                if (currentPageNr == presentation.pages.length - 1) {
                    // already on last page
                    return;
                }
                presentation.currentPageNr = currentPageNr + 1;
                presentation.writeState();
                break;
            case "ArrowDown":
                if (currentRevealedItemIdx == presentation.pageRevealItemsCount - 1) {
                    return;
                }

                presentation.currentRevealedItemIdx = currentRevealedItemIdx + 1;
                presentation.writeState();
                updatePage();
                break;
            case "ArrowUp":
                if (currentRevealedItemIdx == -1) {
                    return;
                }
                presentation.currentRevealedItemIdx = currentRevealedItemIdx - 1;
                presentation.writeState();
                updatePage();
                break;
        }
    }
}

function updatePage() {
    const { pages, currentPageNr, speakerNotesHTML } = presentation;

    const speakerNotesElem = document.querySelector("[data-speaker-notes]");
    if (speakerNotesElem) {
        speakerNotesElem.innerHTML = speakerNotesHTML;
    }

    const page = pages[currentPageNr];
    const [prev, curr, next] = Array.from(
        document.querySelectorAll<HTMLSpanElement>(".prev .label, .curr .label, .next .label"),
    );

    const prevNr = currentPageNr - 1;
    const nextNr = currentPageNr + 1;
    const prevPage = pages[prevNr];
    const nextPage = pages[nextNr];

    prev.innerText = prevPage ? `${prevPage.title}` : "[END]";
    curr.innerText = `${page.title}`;
    next.innerText = nextPage ? `${nextPage.title}` : "[END]";

    // any revealitems to track?
    const revealInfoAttr = "data-reveal-info";
    const revealElem = document.querySelector(`[${revealInfoAttr}]`);
    if (presentation.pageRevealItemsCount == 0) {
        revealElem?.setAttribute(revealInfoAttr, "");
    } else {
        revealElem?.setAttribute(
            revealInfoAttr,
            `${presentation.currentRevealedItemIdx + 1}/${presentation.pageRevealItemsCount}`,
        );
    }
}
