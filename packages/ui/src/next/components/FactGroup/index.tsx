import { useId } from 'react';
import { _cs } from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import ListLayout from '#next/base/ListLayout';
import TextLayout from '#next/base/TextLayout';
import { useNestedHeadingLevel } from '#next/utils/heading';

import styles from './styles.module.css';

export interface Props {
    className?: string;
    heading: React.ReactNode;
    /** The facts, such as figures (DataDisplay withValueFirst) and a description */
    children?: React.ReactNode;
}

/**
 * The facts about one part of a record, such as one activity of a project,
 * under its name.
 */
function FactGroup(props: Props) {
    const {
        className,
        heading,
        children,
    } = props;

    const headingId = useId();
    const { level, contextValue } = useNestedHeadingLevel('group');

    return (
        <section
            className={_cs(styles.factGroup, className)}
            aria-labelledby={headingId}
        >
            {/* NOTE: the name of a part reads as text, a step below the record's heading */}
            <TextLayout
                as={`h${level}`}
                id={headingId}
                textSize="md"
                fontWeight="normal"
                className={styles.heading}
            >
                {heading}
            </TextLayout>
            {/* NOTE: the facts sit close together, so the groups of a list stand apart;
            uncorrected, so the gaps match the one under the heading */}
            <ListLayout
                layout="block"
                spacing="3xs"
                withoutSpacingOpticalCorrection
            >
                <HeadingLevelContext.Provider value={contextValue}>
                    {children}
                </HeadingLevelContext.Provider>
            </ListLayout>
        </section>
    );
}

export default FactGroup;
