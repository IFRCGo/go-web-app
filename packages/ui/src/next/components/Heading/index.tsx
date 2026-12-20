import { useContext } from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext, {
    getNextHeadingLevel,
    type HeadingLevel,
    type HeadingVariant,
} from '#contexts/heading-level';
import TextLayout from '#next/base/TextLayout';
import { getDefaultHeadingVariant } from '#next/utils/heading';

import styles from './styles.module.css';

export type { HeadingVariant };

export interface Props {
    className?: string;
    /** Id of the heading element, for aria-labelledby */
    id?: string;
    children?: React.ReactNode;
    /** Defaults to the look that matches the resolved level */
    variant?: HeadingVariant;
    /**
     * Forces the level. Normally it is derived from nesting: one below the
     * nearest heading above (the page title is h1)
     */
    level?: HeadingLevel;
    /** The full text, shown on hover when the heading is cut short */
    title?: string;
    /**
     * Keeps the heading on one line, cut with an ellipsis, so the items of a
     * list keep one height; a text heading shows in full on hover
     */
    withEllipsis?: boolean;
}

const variantToClassName: Record<HeadingVariant, string> = {
    display: styles.display,
    section: styles.section,
    category: styles.category,
    card: styles.card,
    group: styles.group,
};

/**
 * A section heading. Its level follows from where it sits (one below the
 * nearest heading above), and its look from `variant`, so the document
 * outline stays correct whatever the look. Renders nothing without children.
 */
function Heading(props: Props) {
    const {
        className,
        id,
        children,
        variant: variantFromProps,
        level: levelFromProps,
        title,
        withEllipsis,
    } = props;

    const { level: parentLevel } = useContext(HeadingLevelContext);
    const level = levelFromProps ?? getNextHeadingLevel(parentLevel);
    const variant = variantFromProps ?? getDefaultHeadingVariant(level);

    if (!children) {
        return null;
    }

    return (
        <TextLayout
            as={`h${level}`}
            id={id}
            title={title ?? (withEllipsis && typeof children === 'string' ? children : undefined)}
            className={_cs(styles.heading, variantToClassName[variant], className)}
            textWrap="balance"
            withEllipsis={withEllipsis}
        >
            {children}
        </TextLayout>
    );
}

export default Heading;
