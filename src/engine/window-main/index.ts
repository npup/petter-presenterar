import { getPageNrFromURL } from "@/engine/nav";
import { presentation } from "@/presentation";
import { logPresentation } from "@/console";

function init() {
    logPresentation("DOMContentLoaded");
    updatePageFromStorage();
    startListeningForStorageEvents();
}

window.addEventListener("DOMContentLoaded", init);

function updatePageFromStorage() {
    // presentation is created in memory, update its state from LS
    presentation.loadState();

    /*
        - we are on a page. get the number from the url and update storage if needed
        - if there is any revealIdx stored, update the page with it
        - the control window gets a storage event from the update (writeState).
    */
    const pageNrFromURL = getPageNrFromURL(
        new URL(window.location.pathname, window.location.origin),
    );

    // page nr
    if (presentation.state.currentPage != pageNrFromURL) {
        presentation.state.currentPage = pageNrFromURL;
    }

    // speaker notes
    const speakerNotesHTML = (
        document.querySelector("[data-speaker-notes]")?.innerHTML ?? ""
    ).trim();
    if (presentation.state.speakerNotesHTML != speakerNotesHTML) {
        presentation.state.speakerNotesHTML = speakerNotesHTML;
    }

    // reveal-items
    const revealItems = Array.from(
        document.querySelectorAll<HTMLElement>("[data-reveal-item]"),
    );
    presentation.state.pageRevealItemsCount = revealItems.length;
    if (revealItems.length > 0) {
        // visa alla som redan är att visa
        let lastRevealedIdx =
            presentation.state.currentRevealedItemIndices[
                presentation.state.currentPage
            ];

        for (let idx = 0; idx < revealItems.length; idx++) {
            if (idx > lastRevealedIdx) {
                break;
            }
            const item = revealItems[idx];
            item.setAttribute("data-reveal-item", "shown");
        }

        // lyssna efter keyboard
        document.addEventListener("keydown", revealHandler);
        function revealHandler(e: KeyboardEvent) {
            switch (e.key) {
                case "ArrowDown":
                case "ArrowUp":
                    break;
                default:
                    return;
            }
            e.preventDefault();
            let nextIdx =
                presentation.state.currentRevealedItemIndices[
                    presentation.state.currentPage
                ];
            if (e.key == "ArrowDown") {
                if (nextIdx < revealItems.length - 1) {
                    nextIdx += 1;
                    revealItems[nextIdx].setAttribute(
                        "data-reveal-item",
                        "shown",
                    );
                } else {
                    return;
                }
            } else if (e.key == "ArrowUp") {
                if (nextIdx > -1) {
                    revealItems[nextIdx].setAttribute("data-reveal-item", "");
                    nextIdx -= 1;
                } else {
                    return;
                }
            }
            presentation.setState({
                name: "currentRevealedItemIdx",
                value: nextIdx,
            });
            presentation.writeState();
        }
    }

    // updates the control window via a storage event
    presentation.writeState();
}

function startListeningForStorageEvents() {
    window.addEventListener("storage", (e) => {
        logPresentation("storage event", e);
        const { currentPage } = presentation.state;
        const lastRevealedIdx = presentation.getState(
            "currentRevealedItemIdx",
        ) as number;

        presentation.loadState();

        const { currentPage: idx } = presentation.state;
        if (currentPage != idx) {
            const page = presentation.pages[idx];
            location.href = `${idx}_${page.name}`;
        } else if (
            lastRevealedIdx !=
            (presentation.getState("currentRevealedItemIdx") as number)
        ) {
            const x = presentation.getState("currentRevealedItemIdx") as number;
            const revealItems = Array.from(
                document.querySelectorAll<HTMLElement>("[data-reveal-item]"),
            );
            for (let idx = 0; idx < revealItems.length; idx++) {
                const item = revealItems[idx];
                item.setAttribute("data-reveal-item", idx <= x ? "shown" : "");
            }
        }
    });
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
    const controlWindow = window.open(
        controlPage,
        controlWindowName,
        controlPopup,
    );
    if (controlWindow == null) {
        return;
    }
}
