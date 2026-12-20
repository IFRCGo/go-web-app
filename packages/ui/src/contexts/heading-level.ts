import { createContext } from 'react';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * display: large heading for prominent content blocks;
 * section: uppercase heading of a page or tab section, or of a form section;
 * category: heading of a card that holds a kind of thing (an assessment,
 * documents of a type, a chart), in small capitals; a card named after a
 * record takes the group look;
 * card: heading of a nested form section, a dialog or an expandable section;
 * group: small heading of a group of fields or facts, or a record's name.
 */
export type HeadingVariant = 'display' | 'section' | 'category' | 'card' | 'group';

export interface HeadingLevelContextProps {
    /** Level of the nearest heading above; a heading inside renders one level deeper */
    level: HeadingLevel;
    /** Look of the nearest heading above, so a nested section can step down from it */
    variant?: HeadingVariant;
}

// NOTE: the page title is h1, so a top-level section heading resolves to h2
const HeadingLevelContext = createContext<HeadingLevelContextProps>({ level: 1 });

export function getNextHeadingLevel(level: HeadingLevel): HeadingLevel {
    return Math.min(level + 1, 6) as HeadingLevel;
}

export default HeadingLevelContext;
