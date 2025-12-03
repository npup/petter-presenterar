import { logPresentation } from "@/console";
import type {
    ControlsMessage,
    NavParams,
    RevealParams,
    PresentationLoadedParams,
} from "./types";

export function getChannel(presentationName: string) {
    const channelName = `communication:presentation:${presentationName}`;
    return new Channel(channelName);
}

export class Channel extends BroadcastChannel {
    constructor(name: string) {
        super(name);
    }
    #post(message: ControlsMessage) {
        logPresentation(
            "posting message of type",
            message.method,
            message.params,
        );
        this.postMessage(message);
    }
    postNav(data: NavParams) {
        this.#post({
            method: "nav",
            params: data,
        });
    }
    postReveal(data: RevealParams) {
        this.#post({
            method: "reveal",
            params: data,
        });
    }
    postPresentationLoaded(data: PresentationLoadedParams) {
        this.#post({
            method: "presentation-loaded",
            params: data,
        });
    }
    postControlsLoaded() {
        this.#post({
            method: "controls-loaded",
        });
    }
}
