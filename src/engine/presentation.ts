import z from "zod";
import { PageSchema, type Page, type PresentationState } from "./types";

const PresentationOptionsSchema = z.object({
    lang: z.string().default("en"),
    author: z.string().default("Mejsla AB"),
    pages: z.array(PageSchema).default([]),
});

type PresentationOptions = z.infer<typeof PresentationOptionsSchema>;

export class Presentation {
    static #CONSTRUCTOR_TOKEN: Symbol = Symbol("Presentation.ConstructorToken");
    static #LS_PREFIX = "petter-presenterar";

    static create(name: string, options: Partial<PresentationOptions> = {}) {
        const parsedOptions = PresentationOptionsSchema.parse(options ?? {});
        const presentation = new Presentation(
            Presentation.#CONSTRUCTOR_TOKEN,
            name,
            parsedOptions,
        );
        return presentation;
    }
    constructor(token: Symbol, name: string, options: PresentationOptions) {
        if (token !== Presentation.#CONSTRUCTOR_TOKEN) {
            throw Error(
                "Do not use the Presentation constructor. Use Presentation.create(...)",
            );
        }
        const { lang, author, pages } = options;
        name = name.trim();
        const presentationId = name.toLowerCase().replace(/\s+/g, "-");
        this.#LS_KEY = `${Presentation.#LS_PREFIX}:presentation:${presentationId}`;
        this.#name = name;
        this.#lang = lang;
        this.#author = author;
        this.#id = presentationId;
        this.#pages = pages;

        // default values
        this.#state = {
            presentationId,
            currentPage: -1,
            currentRevealedItemIndices: Array.from<number>({
                length: pages.length,
            }).fill(-1),
            isShowSpeakerNotes: false,
            speakerNotesHTML: "",
            pageRevealItemsCount: 0,
        };
        console.log("SET INITIAL STATE", this.#state, pages.length);
    }

    toggleShowSpeakerNotes() {
        this.#state.isShowSpeakerNotes = !this.#state.isShowSpeakerNotes;
        this.writeState();
        this.#updateShowSpeakerNotes();
    }
    #updateShowSpeakerNotes() {
        const root = document.documentElement;
        const attr = "speaker-notes--show";
        if (this.#state.isShowSpeakerNotes) {
            root.setAttribute(attr, "");
        } else {
            root.removeAttribute(attr);
        }
    }
    #handleStorageEvent(event: StorageEvent) {
        console.info("storage event", event);
    }
    #LS_KEY: string;
    #name: string;
    #id: string;
    #lang: string;
    #author: string;
    #pages: Page[];

    #state: PresentationState;

    addPage(name: string, title: string): Presentation {
        this.#pages.push({
            name,
            title,
        });
        if (
            this.#state.currentRevealedItemIndices.length < this.#pages.length
        ) {
            this.#state.currentRevealedItemIndices.push(-1);
        }
        return this;
    }

    get id() {
        return this.#id;
    }
    get name() {
        return this.#name;
    }
    get lang() {
        return this.#lang;
    }
    get author() {
        return this.#author;
    }
    get pages(): Page[] {
        return this.#pages;
    }

    getState(
        prop: "currentPage" | "isShowSpeakerNotes" | "currentRevealedItemIdx",
    ) {
        const currentPage = this.#state.currentPage;
        switch (prop) {
            case "currentPage":
                return currentPage;
            case "isShowSpeakerNotes":
                return this.#state.isShowSpeakerNotes;
            case "currentRevealedItemIdx":
                return (
                    this.#state.currentRevealedItemIndices[currentPage] ?? -1
                );
        }
    }
    setState(prop: UpdateProp) {
        let currentPage =
            prop.name == "currentPage" ? prop.value : this.#state.currentPage;
        switch (prop.name) {
            case "currentPage":
                this.#state.currentPage = currentPage;
                break;
            case "isShowSpeakerNotes":
                this.#state.isShowSpeakerNotes = prop.value;
                break;
            case "currentRevealedItemIdx":
                this.#state.currentRevealedItemIndices[currentPage] =
                    prop.value;
                break;
        }
    }
    syncState(stateFromDb: PresentationState) {
        console.log("syncing state to", stateFromDb);
        this.#state = stateFromDb;
    }
    writeState() {
        console.info("write state", this.#state);
        localStorage.setItem(
            `${this.#LS_KEY}:state`,
            JSON.stringify(this.#state),
        );
    }
    loadState() {
        const key = `${this.#LS_KEY}:state`;
        console.info(`LOading state for "${key}"`, this.#state);
        try {
            const str = localStorage.getItem(key);
            if (str == null) {
                throw Error();
            }
            this.#state = JSON.parse(str);
            console.log("and we got", this.#state, str);
        } catch (err: unknown) {
            console.error(
                `Could not read state for "${key}", using default`,
                err,
            );
            this.writeState();
        }
        this.#updateShowSpeakerNotes();
    }
    get state(): PresentationState {
        return this.#state;
    }
}

type UpdateProp =
    | { name: "currentPage"; value: number }
    | {
          name: "currentRevealedItemIdx";
          value: number;
      }
    | { name: "isShowSpeakerNotes"; value: boolean };
