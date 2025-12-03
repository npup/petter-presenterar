import { Presentation } from "@/engine/presentation";

export const presentation = Presentation.create("Vässardag 2025-11-27", {
    lang: "sv",
    pages: [
        ["index", "Titel"],
        ["plan", "Plank"],
        ["intro", "Intro"],
        ["more", "More"],
        ["summary", "Summary"],
        ["end", "End"],
    ].map(([name, title]) => ({ name, title })),
});

// .addPage("index", "Titel")
// .addPage("plan", "Plan")
// .addPage("intro", "Intro")
// .addPage("more", "More")
// .addPage("summary", "Summary")
// .addPage("end", "End");
