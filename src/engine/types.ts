import z from "zod";

export const PageSchema = z.object({
    name: z.string().nonempty(),
    title: z.string().nonempty(),
});
export type Page = z.infer<typeof PageSchema>;

type Message = {
    method: string;
    params?: unknown;
};

export type ControlsMessage = Message &
    (
        | { method: "nav"; params: NavParams }
        | { method: "reveal"; params: RevealParams }
        | { method: "test"; params: any }
        | { method: "presentation-loaded"; params: PresentationLoadedParams }
        | { method: "controls-loaded"; params?: ControlsLoadedParams }
    );
export type NavParams = { direction: "next" | "prev" };
export type RevealParams = { direction: "forward" | "back" };
export type PresentationLoadedParams = {
    pageNumber: number;
    presentationName: string;
    pages: Page[];
    speakerNotesHTML: string;
};
export type ControlsLoadedParams = {};

export const PresentationStateSchema = z.object({
    presentationId: z.string().nonempty("Must not be blank"),
    currentPage: z.number().default(0),
    currentRevealedItemIndices: z.array(z.number()),
    isShowSpeakerNotes: z.boolean().default(false),
    speakerNotesHTML: z.string().default(""),
    pageRevealItemsCount: z.number().default(0),
});

export type PresentationState = z.infer<typeof PresentationStateSchema>;
