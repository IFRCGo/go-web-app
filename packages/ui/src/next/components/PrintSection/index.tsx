import {
    useContext,
    useMemo,
} from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext, {
    getNextHeadingLevel,
    type HeadingLevel,
} from '#contexts/heading-level';

import PrintHeading from '../PrintHeading';

import styles from './styles.module.css';

type HeadingProps = {
    heading: React.ReactNode;
    /**
     * Forces the heading level, and with it the look. Normally it follows
     * from nesting: a section in a page is h2, a section inside it h3
     */
    headingLevel?: HeadingLevel;
    /** Shown before the heading, such as the icon of a sector */
    icon?: React.ReactNode;
} | {
    heading?: never;
    headingLevel?: never;
    icon?: never;
};

export type Props = HeadingProps & {
    className?: string;
    /** Starts the section on a new page */
    breakBefore?: boolean;
    /** Starts what follows the section on a new page */
    breakAfter?: boolean;
    children?: React.ReactNode;
};

/**
 * A block of an export with an optional heading, followed by the export's
 * block spacing. A section whose content is empty is not shown at all, so
 * its heading never stands alone. On screen, page breaks show as a dashed
 * line.
 */
function PrintSection(props: Props) {
    const {
        className,
        heading,
        headingLevel,
        icon,
        breakBefore,
        breakAfter,
        children,
    } = props;

    const { level: parentLevel } = useContext(HeadingLevelContext);
    const level = headingLevel ?? getNextHeadingLevel(parentLevel);
    const contextValue = useMemo(() => ({ level }), [level]);

    const withHeading = !!heading;
    const SectionElement = withHeading ? 'section' : 'div';

    const content = (
        <div className={styles.content}>
            {children}
        </div>
    );

    return (
        <SectionElement
            className={_cs(
                styles.printSection,
                breakBefore && styles.breakBefore,
                breakAfter && styles.breakAfter,
                className,
            )}
        >
            {withHeading && (
                <PrintHeading
                    level={level}
                    icon={icon}
                >
                    {heading}
                </PrintHeading>
            )}
            {withHeading ? (
                <HeadingLevelContext.Provider value={contextValue}>
                    {content}
                </HeadingLevelContext.Provider>
            ) : content}
        </SectionElement>
    );
}

export default PrintSection;
