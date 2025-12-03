import { PresentationStateSchema, type PresentationState } from "./types";

const STORAGE_PREFIX = "petter-presenterar";
const makePresentationStateId = (presentationId: string) =>
    `${STORAGE_PREFIX}:${presentationId}:state`;

export function readPresentationState(
    presentationId: string,
): PresentationState | null {
    const id = makePresentationStateId(presentationId);
    try {
        const itemStr = window.localStorage.getItem(id) ?? "null";
        const data = JSON.parse(itemStr);
        const presentationState = PresentationStateSchema.parse(data);
        return presentationState;
    } catch (err_: unknown) {
        console.error("readPresentationState(): Item not found for id", id);
        return null;
    }
}

export function writePresentationState(state: PresentationState) {
    const id = makePresentationStateId(state.presentationId);
    localStorage.setItem(id, JSON.stringify(state));
}
