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
        return new Presentation(Presentation.#CONSTRUCTOR_TOKEN, name, parsedOptions);
    }

    constructor(token: Symbol, name: string, options: PresentationOptions) {
        if (token !== Presentation.#CONSTRUCTOR_TOKEN) {
            throw Error("Do not use the Presentation constructor. Use Presentation.create(...)");
        }
        name = name.trim();
        const presentationId = name.toLowerCase().replace(/\s+/g, "-");
        const { lang, author, pages } = options;

        this.#LS_KEY = `${Presentation.#LS_PREFIX}:presentation:${presentationId}`;
        this.#name = name;
        this.#id = presentationId;
        this.#lang = lang;
        this.#author = author;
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
        if (this.#state.currentRevealedItemIndices.length < this.#pages.length) {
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

    // props from state
    get currentPageNr() {
        return this.#state.currentPage;
    }
    set currentPageNr(nr: number) {
        this.#state.currentPage = nr;
    }

    get isShowSpeakerrNotes() {
        return this.#state.isShowSpeakerNotes;
    }
    set isShowSpeakerNotes(show: boolean) {
        this.#state.isShowSpeakerNotes = show;
    }
    get speakerNotesHTML() {
        return this.#state.speakerNotesHTML;
    }
    set speakerNotesHTML(html: string) {
        this.#state.speakerNotesHTML = html;
    }

    get currentRevealedItemIdx() {
        return this.#state.currentRevealedItemIndices[this.currentPageNr];
    }
    set currentRevealedItemIdx(idx: number) {
        this.#state.currentRevealedItemIndices[this.currentPageNr] = idx;
    }
    get pageRevealItemsCount() {
        return this.#state.pageRevealItemsCount;
    }
    set pageRevealItemsCount(count: number) {
        this.#state.pageRevealItemsCount = count;
    }

    setState(newState: PresentationState) {
        this.#state = newState;
    }
    writeState() {
        localStorage.setItem(`${this.#LS_KEY}:state`, JSON.stringify(this.#state));
    }
    loadState() {
        const key = `${this.#LS_KEY}:state`;
        try {
            const str = localStorage.getItem(key);
            if (str == null) {
                throw Error();
            }
            this.setState(JSON.parse(str));
        } catch (err: unknown) {
            console.error(`Could not read state for "${key}", using default`, err);
            this.writeState();
        }
        this.#updateShowSpeakerNotes();
    }
}
