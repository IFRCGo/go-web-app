import {
    useContext,
    useId,
} from 'react';
import { isDefined } from '@togglecorp/fujs';

import HeadingLevelContext from '#contexts/heading-level';
import ContainerLayout from '#next/base/ContainerLayout';
import {
    type AsyncStateProps,
    type ContentLayoutProps,
    getAsyncStateLayoutProps,
} from '#next/utils/container';
import { useNestedHeadingLevel } from '#next/utils/heading';

import FlavourHeading from '../FlavourHeading';

interface BaseProps extends AsyncStateProps {
    className?: string;
    heading?: React.ReactNode;
    description?: React.ReactNode;
    info?: React.ReactNode;
    /** Shown before the heading */
    icon?: React.ReactNode;
    actions?: React.ReactNode;
    footer?: React.ReactNode;
    footerActions?: React.ReactNode;
    /** Sets the footer apart from the content, for details about the item (not a summary of it) */
    withSeparatedFooter?: boolean;
    /**
     * Keeps the heading on one line, cut with an ellipsis, so cards in a row
     * match; a text heading shows in full on hover
     */
    withEllipsizedHeading?: boolean;
    /** A smaller heading, for cards that list records (a record's name as the heading) */
    withCompactHeading?: boolean;
    /** Drops the line under the heading, for a short text the heading leads straight into */
    withoutHeaderBorder?: boolean;
    /**
     * Stops the card at a set height and scrolls the rest of its content, so
     * a long list does not stretch the cards beside it
     */
    withScrollableContent?: boolean;
    /**
     * Keeps the card to the content width and centres it, for a card that
     * stands alone between full-width sections
     */
    withCenteredContent?: boolean;
    children?: React.ReactNode;
}

export type Props = BaseProps & ContentLayoutProps;

/**
 * A white, raised surface for one item: a resource, a record, a key figure.
 * It stays white wherever it sits (elevation sets it apart, not
 * alternation) and shows compact state messages.
 */
function Card(props: Props) {
    const {
        className,
        heading,
        description,
        info,
        icon,
        actions,
        footer,
        footerActions,
        withSeparatedFooter,
        withEllipsizedHeading,
        withCompactHeading,
        withoutHeaderBorder,
        withScrollableContent,
        withCenteredContent,
        children,
        layout = 'block',
        layoutOptions,
        ...asyncStateProps
    } = props;

    const { pending, errored, empty } = asyncStateProps;
    // NOTE: the line under the heading sets it apart from what follows, so a
    // card with nothing under its heading draws none
    const hasChildren = isDefined(children) && children !== false && children !== '';
    const hasContent = hasChildren || !!pending || !!errored || !!empty;

    const headingId = useId();
    const headingVariant = withCompactHeading ? 'group' : 'category';
    const { level, contextValue } = useNestedHeadingLevel(headingVariant);
    const parentHeadingLevel = useContext(HeadingLevelContext);

    return (
        <ContainerLayout
            className={className}
            heading={heading && (
                <FlavourHeading
                    id={headingId}
                    level={level}
                    variant={headingVariant}
                    info={info}
                    withEllipsis={withEllipsizedHeading}
                >
                    {heading}
                </FlavourHeading>
            )}
            description={description}
            icon={icon}
            actions={actions}
            withCompactActions
            // NOTE: card heading actions are small (decision 67), so they stay on
            // the heading row in narrow grid cells instead of wrapping below it
            headerWrapBreakpoint="none"
            withHeaderBorder={!!heading && hasContent && !withoutHeaderBorder}
            footer={footer}
            footerActions={footerActions}
            withFooterBorder={withSeparatedFooter}
            backgroundColor="foreground"
            boxShadow="md"
            withPadding
            withCompactMessage
            withFixedHeight={withScrollableContent}
            withContentOverflow={withScrollableContent}
            withCenteredContent={withCenteredContent}
            layout={layout}
            layoutOptions={layoutOptions}
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...getAsyncStateLayoutProps(asyncStateProps)}
        >
            {/* NOTE: only real children, so a card with an empty body leaves no gap for it */}
            {hasChildren ? (
                <HeadingLevelContext.Provider value={heading ? contextValue : parentHeadingLevel}>
                    {children}
                </HeadingLevelContext.Provider>
            ) : undefined}
        </ContainerLayout>
    );
}

export default Card;
