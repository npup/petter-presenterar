import { getPageNrFromURL } from "@/engine/nav";
import { presentation } from "@/presentation";
import { logPresentation } from "@/console";

function init() {
    logPresentation("DOMContentLoaded");
    updatePageFromStorage();
    window.addEventListener("storage", handleStorageEvent);
    startListeningForKeyboardEvents();
}

window.addEventListener("DOMContentLoaded", init);

function updatePageFromStorage() {
    // presentation is created in memory, so first we update its state from LS
    presentation.loadState();

    /*
        - we are on a page. get the number from the url and update storage if needed
        - if there is any revealIdx stored, update the page with it
        - the control window gets a storage event from the update (writeState).
    */
    const pageNrFromURL = getPageNrFromURL(new URL(window.location.pathname, window.location.origin));

    // page nr
    if (presentation.currentPageNr != pageNrFromURL) {
        presentation.currentPageNr = pageNrFromURL;
    }

    // speaker notes
    const speakerNotesHTML = (document.querySelector("[data-speaker-notes]")?.innerHTML ?? "").trim();
    if (presentation.speakerNotesHTML != speakerNotesHTML) {
        presentation.speakerNotesHTML = speakerNotesHTML;
    }

    // reveal-items
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal-item]"));
    presentation.pageRevealItemsCount = revealItems.length;
    if (revealItems.length > 0) {
        // visa alla som redan är att visa
        let lastRevealedIdx = presentation.currentRevealedItemIdx;

        for (let idx = 0; idx < revealItems.length; idx++) {
            if (idx > lastRevealedIdx) {
                break;
            }
            const item = revealItems[idx];
            item.setAttribute("data-reveal-item", "shown");
        }
    }

    // updates the control window via a storage event
    presentation.writeState();
}

function handleStorageEvent(e: StorageEvent) {
    const currentPageNr = presentation.currentPageNr;
    const lastRevealedIdx = presentation.currentRevealedItemIdx;

    presentation.loadState();

    const { currentPageNr: idx } = presentation;
    if (currentPageNr != idx) {
        const page = presentation.pages[idx];
        location.href = `${idx}_${page.name}`;
    } else if (lastRevealedIdx != presentation.currentRevealedItemIdx) {
        const x = presentation.currentRevealedItemIdx;
        const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal-item]"));
        for (let idx = 0; idx < revealItems.length; idx++) {
            const item = revealItems[idx];
            item.setAttribute("data-reveal-item", idx <= x ? "shown" : "");
        }
    }
}

function startListeningForKeyboardEvents() {
    const revealItems = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal-item]"));
    // sätt upp lyssnare efter keyboard
    document.addEventListener("keydown", function (e: KeyboardEvent) {
        switch (e.key) {
            case "ArrowDown":
            case "ArrowUp":
                handleReveal(e.key);
                break;
            case "ArrowLeft":
            case "ArrowRight":
                handleNav(e.key);
                break;
            default:
                return;
        }
        e.preventDefault();
    });

    function handleReveal(key: "ArrowUp" | "ArrowDown") {
        let nextIdx = presentation.currentRevealedItemIdx;
        if (key == "ArrowDown") {
            if (nextIdx < revealItems.length - 1) {
                nextIdx += 1;
                revealItems[nextIdx].setAttribute("data-reveal-item", "shown");
            } else {
                return;
            }
        } else if (key == "ArrowUp") {
            if (nextIdx > -1) {
                revealItems[nextIdx].setAttribute("data-reveal-item", "");
                nextIdx -= 1;
            } else {
                return;
            }
        }
        presentation.currentRevealedItemIdx = nextIdx;
        presentation.writeState();
    }

    function handleNav(key: "ArrowLeft" | "ArrowRight") {
        console.info("No nav yet", key);
    }
}

document.addEventListener("keyup", (e) => {
    if (e.key == "s") {
        openControlWindow();
    }
});

const controlWindowName = "_controlWindow";
const controlPage = `${window.location.protocol}//${window.location.host}/control`;
const controlPopup = "popup=true, width=550, height=400";

function openControlWindow() {
    const controlWindow = window.open(controlPage, controlWindowName, controlPopup);
    if (controlWindow == null) {
        return;
    }
}
