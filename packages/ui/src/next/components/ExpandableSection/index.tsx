import {
    type ToggleEvent,
    useCallback,
    useContext,
    useId,
} from 'react';
import { ArrowDownSmallFillIcon } from '@ifrc-go/icons';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import SurfaceContext from '#contexts/surface';
import ListLayout from '#next/base/ListLayout';
import getLayoutProps from '#next/base/ListLayout/layoutProps';
import TextLayout from '#next/base/TextLayout';
import type { ContentLayoutProps } from '#next/utils/container';
import { useNestedHeadingLevel } from '#next/utils/heading';

import Heading from '../Heading';

import styles from './styles.module.css';

interface BaseProps {
    className?: string;
    /** Anchor id, so a link can point at the section */
    id?: string;
    /** The always-visible summary */
    heading: React.ReactNode;
    /** Shown under the heading, also while collapsed (a status such as "12 / 40 assessed") */
    description?: React.ReactNode;
    /** Shown before the heading */
    icon?: React.ReactNode;
    /**
     * Facts about the content on the summary row, such as its budget; they
     * toggle the section with the heading and take three fifths of the row
     * before the arrow, so the facts of a list line up, and move under the
     * heading on narrow sections
     */
    summary?: React.ReactNode;
    /** A smaller heading, for a list of sections under a heading of their own */
    withCompactHeading?: boolean;
    /**
     * Controls on the summary row, such as a rating or a switch; they stay
     * visible while collapsed and do not toggle the section
     */
    actions?: React.ReactNode;
    children?: React.ReactNode;
    /** Sections with the same name form a group where only one is open (a FAQ) */
    name?: string;
    initiallyExpanded?: boolean;
    onExpansionChange?: (expanded: boolean) => void;
    /**
     * card (the default): a bordered box headed by its heading, its actions
     * at the end; text: a text toggle with no box at the end of its row (its
     * actions at the start), at the size of the text around it, for extra
     * content such as a list of sources
     */
    variant?: 'card' | 'text';
}

export type Props = BaseProps & ContentLayoutProps;

/**
 * A disclosure on the native <details> element: the heading toggles the
 * content, find-in-page opens it, and sections sharing a `name` close each
 * other. Actions sit on the summary row, outside the toggle.
 */
const cardSurface = { background: 'foreground', dark: false } as const;

function ExpandableSection(props: Props) {
    const {
        className,
        id,
        heading,
        description,
        icon,
        summary,
        withCompactHeading,
        actions,
        children,
        name,
        initiallyExpanded,
        onExpansionChange,
        variant = 'card',
        layout = 'block',
        layoutOptions,
    } = props;

    const headingVariant = withCompactHeading ? 'group' : 'card';
    const { level, contextValue } = useNestedHeadingLevel(headingVariant);
    const parentHeadingLevel = useContext(HeadingLevelContext);
    const headingId = useId();
    const descriptionId = useId();
    const summaryId = useId();

    // NOTE: the layout union pairs each layout with its options
    const contentLayoutProps = getLayoutProps(layout, layoutOptions);
    const withDescription = !!description;
    const withSummary = !!summary;
    const withActions = !!actions;
    const describedBy = [
        withDescription ? descriptionId : undefined,
        withSummary ? summaryId : undefined,
    ].filter(isDefined).join(' ');

    const handleDetailsToggle = useCallback(
        (event: ToggleEvent<HTMLDetailsElement>) => onExpansionChange?.(event.currentTarget.open),
        [onExpansionChange],
    );

    // NOTE: a card is white, so what sits in it contrasts with white; the text
    // variant sits on its parent's surface
    const parentSurface = useContext(SurfaceContext);
    const surfaceValue = variant === 'card' ? cardSurface : parentSurface;

    return (
        <SurfaceContext.Provider value={surfaceValue}>
            <div
                id={id}
                className={_cs(
                    styles.expandableSection,
                    variant === 'text' && styles.textVariant,
                    withActions && styles.withActions,
                    className,
                )}
            >
                <details
                    className={_cs(
                        styles.details,
                        withSummary && styles.withFacts,
                    )}
                    name={name}
                    open={initiallyExpanded}
                    onToggle={handleDetailsToggle}
                >
                    <summary
                        className={_cs(
                            styles.summary,
                            isDefined(icon) && styles.withIcon,
                            withSummary && styles.withFacts,
                        )}
                        // NOTE: named by the heading alone; the description and facts
                        // are read after it
                        aria-labelledby={describedBy ? headingId : undefined}
                        aria-describedby={describedBy || undefined}
                    >
                        {icon && (
                            <span
                                className={styles.icon}
                                aria-hidden
                            >
                                {icon}
                            </span>
                        )}
                        {variant === 'text' ? (
                            <TextLayout
                                className={styles.heading}
                                id={headingId}
                                as="span"
                                fontWeight="medium"
                            >
                                {heading}
                            </TextLayout>
                        ) : (
                            <Heading
                                className={styles.heading}
                                id={headingId}
                                level={level}
                                variant={headingVariant}
                            >
                                {heading}
                            </Heading>
                        )}
                        {withDescription && (
                            <TextLayout
                                className={styles.description}
                                id={descriptionId}
                                as="span"
                                textColor="light"
                            >
                                {description}
                            </TextLayout>
                        )}
                        {withSummary && (
                            <span
                                id={summaryId}
                                className={styles.facts}
                            >
                                {summary}
                            </span>
                        )}
                        <ArrowDownSmallFillIcon className={styles.indicator} />
                    </summary>
                    <ListLayout
                        // eslint-disable-next-line react/jsx-props-no-spreading
                        {...contentLayoutProps}
                        className={styles.content}
                    >
                        <HeadingLevelContext.Provider
                            value={heading ? contextValue : parentHeadingLevel}
                        >
                            {children}
                        </HeadingLevelContext.Provider>
                    </ListLayout>
                </details>
                {withActions && (
                    <div className={styles.actions}>
                        {actions}
                    </div>
                )}
            </div>
        </SurfaceContext.Provider>
    );
}

export default ExpandableSection;
