import type { PrintOutlineSection } from '#contexts/print-outline';

/**
 * The sections (h2) of a page with their subsections (h3), in order, as a
 * table of contents lists them; a subsection before the first section has
 * no place in it
 */
// eslint-disable-next-line import/prefer-default-export
export function readOutline(page: ParentNode) {
    const sections: PrintOutlineSection[] = [];

    page.querySelectorAll('h2, h3').forEach((heading, index) => {
        const id = String(index);
        const text = heading.textContent ?? '';

        if (heading.tagName === 'H2') {
            sections.push({ id, text, subsections: [] });
            return;
        }

        sections.at(-1)?.subsections.push({ id, text });
    });

    return sections;
}
