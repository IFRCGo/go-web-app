import {
    useContext,
    useId,
} from 'react';
import { ArrowDownSmallFillIcon } from '@ifrc-go/icons';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import ListLayout, { type Props as ListLayoutProps } from '#next/base/ListLayout';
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
     * Controls on the summary row, such as a rating or a switch; they stay
     * visible while collapsed and do not toggle the section
     */
    actions?: React.ReactNode;
    children?: React.ReactNode;
    /** Sections with the same name form a group where only one is open (a FAQ) */
    name?: string;
    initiallyExpanded?: boolean;
    onExpansionChange?: (expanded: boolean) => void;
}

export type Props = BaseProps & ContentLayoutProps;

/**
 * A disclosure on the native <details> element: the heading toggles the
 * content, find-in-page opens it, and sections sharing a `name` close each
 * other. Actions sit on the summary row, outside the toggle.
 */
function ExpandableSection(props: Props) {
    const {
        className,
        id,
        heading,
        description,
        icon,
        actions,
        children,
        name,
        initiallyExpanded,
        onExpansionChange,
        layout = 'block',
        layoutOptions,
    } = props;

    const { level, contextValue } = useNestedHeadingLevel();
    const parentHeadingLevel = useContext(HeadingLevelContext);
    const headingId = useId();
    const descriptionId = useId();

    // NOTE: the layout union pairs each layout with its options
    const contentLayoutProps = { layout, ...layoutOptions } as ListLayoutProps;
    const withDescription = !!description;
    const withActions = !!actions;

    return (
        <div
            id={id}
            className={_cs(
                styles.expandableSection,
                withActions && styles.withActions,
                className,
            )}
        >
            <details
                className={styles.details}
                name={name}
                open={initiallyExpanded}
                onToggle={(event) => onExpansionChange?.(event.currentTarget.open)}
            >
                <summary
                    className={_cs(styles.summary, isDefined(icon) && styles.withIcon)}
                    // NOTE: named by the heading alone; the description is read after it
                    aria-labelledby={withDescription ? headingId : undefined}
                    aria-describedby={withDescription ? descriptionId : undefined}
                >
                    {icon && <span className={styles.icon} aria-hidden>{icon}</span>}
                    <Heading
                        className={styles.heading}
                        id={headingId}
                        level={level}
                        variant="card"
                    >
                        {heading}
                    </Heading>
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
    );
}

export default ExpandableSection;
