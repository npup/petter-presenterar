export class PresentationStorage {
    constructor(namespace: string) {
        this.#namespace = namespace;
    }
    static #namespacePrefix = "presentation";
    #namespace: string;
    #key(prop: string) {
        return `${PresentationStorage.#namespacePrefix}:${this.#namespace}:${prop}`;
    }
    #get(prop: string) {
        return localStorage.getItem(this.#key(prop));
    }
    #set(prop: string, value: any) {
        localStorage.setItem(this.#key(prop), String(value));
    }
    #remove(prop: string) {
        localStorage.removeItem(this.#key(prop));
    }
    getPageNr(): number {
        const value = this.#get("pageNr") ?? "";
        const result = parseInt(value);
        if (isNaN(result)) {
            return 0;
        }
        return result;
    }
    savePageNr(pageNr: number) {
        this.#set("pageNr", pageNr);
    }

    saveSettings(settings: Settings): Settings {
        this.#set("settings", JSON.stringify(settings));
        return settings;
    }

    getSettings(): Settings {
        const str = this.#get("settings") ?? "{}";
        const result = settingsSchema.parse(JSON.parse(str));
        return result;
    }
}

import { z } from "zod";

const settingsSchema = z.object({
    showSpeakerNotes: z.boolean().default(false),
});
export type Settings = z.infer<typeof settingsSchema>;
