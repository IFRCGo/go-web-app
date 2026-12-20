import {
    useContext,
    useId,
    useMemo,
} from 'react';
import { isDefined } from '@togglecorp/fujs';

import type { DefaultMessages } from '#contexts/defaults';
import FilterBarContext from '#contexts/filter-bar';
import HeadingLevelContext, { type HeadingVariant } from '#contexts/heading-level';
import ContainerLayout from '#next/base/ContainerLayout';
import {
    type AsyncStateProps,
    type ContentLayoutProps,
    getAsyncStateLayoutProps,
} from '#next/utils/container';
import { useNestedHeadingLevel } from '#next/utils/heading';
import type { DateLike } from '#utils/common';
import type { SpacingType } from '#utils/style';

import FlavourHeading from '../FlavourHeading';
import LastUpdated from '../LastUpdated';
import Pagination from '../Pagination';

/** The parts of a list's state a paged Section uses, as useListState returns them */
export interface PagedListState {
    page: number;
    setPage: (page: number) => void;
    /** Items per page */
    limit: number;
    filtered: boolean;
    resetFilter: () => void;
}

/** A paged list: its state, the current page from the server and the request state */
export interface PagedList {
    state: PagedListState;
    response: { count?: number | null; results?: unknown[] | null } | null | undefined;
    pending: boolean;
    errored?: boolean;
}

type StateProps =
    | (AsyncStateProps & {
        /** Clears the filters, from the FilterBar's Clear Filters */
        onFiltersClear?: () => void;
        footerActions?: React.ReactNode;
        list?: never;
    })
    | {
        /**
         * Shows the list's pagination and its loading, empty and filtered
         * states, and lets the FilterBar clear the list's filters
         */
        list: PagedList;
        /** Wording for this instance; defaults come from the defaults context */
        messages?: DefaultMessages;
        pending?: never;
        errored?: never;
        empty?: never;
        filtered?: never;
        onFiltersClear?: never;
        footerActions?: never;
    };

interface BaseProps {
    className?: string;
    heading?: React.ReactNode;
    description?: React.ReactNode;
    /** When the content was last updated, shown above the description as "Last updated: date" */
    lastUpdated?: DateLike | null;
    /** An explanation, behind an info icon next to the heading */
    info?: React.ReactNode;
    /** Centres the heading and the description (an intro to a page or tab) */
    withCenteredHeader?: boolean;
    /** Controls on the heading row */
    actions?: React.ReactNode;
    /**
     * A FilterBar for the content; its Clear Filters uses the Section's
     * `filtered` and `onFiltersClear`, or its list's
     */
    filterBar?: React.ReactNode;
    /**
     * Gap from the filters to the content and between the content's items,
     * for a stack of blocks that the filters all apply to
     */
    contentSpacing?: SpacingType;
    footer?: React.ReactNode;
    children?: React.ReactNode;
    /** contrast: the neutral opposite of the surrounding surface; dark: navy */
    surface?: 'contrast' | 'dark';
    /** Smaller loading, empty and error messages, for a section in a tight spot */
    withCompactMessage?: boolean;
}

export type Props = BaseProps & StateProps & ContentLayoutProps;

function getListStateProps(list: PagedList, messages: DefaultMessages | undefined) {
    const {
        state,
        response,
        pending,
        errored,
    } = list;
    return {
        asyncState: {
            pending,
            errored,
            empty: (response?.results?.length ?? 0) === 0,
            filtered: state.filtered,
            messages,
        },
        onFiltersClear: state.resetFilter,
        footerActions: (
            <Pagination
                activePage={state.page}
                numItems={response?.count ?? 0}
                numItemsPerPage={state.limit}
                onActivePageChange={state.setPage}
            />
        ),
    };
}

// NOTE: a section within another section is a sub-section and takes the
// category look (the designs' IFRC and National Societies under Contacts);
// within a card, a dialog or a group it steps down to the group look, which
// has no hairline below it
function getSectionHeadingVariant(parentVariant: HeadingVariant | undefined): HeadingVariant {
    if (parentVariant === 'section') {
        return 'category';
    }
    if (parentVariant === 'category' || parentVariant === 'card' || parentVariant === 'group') {
        return 'group';
    }
    return 'section';
}

/**
 * A section of a page or tab: a <section> named by its heading, which has a
 * hairline below it. Its heading level follows from nesting; nested in another
 * section it takes the category look, and in a card, a dialog or a group the
 * smaller group look, both without the hairline. Its content is stacked by
 * default, and Tables and charts inside take its async state.
 */
function Section(props: Props) {
    const {
        className,
        heading,
        description,
        lastUpdated,
        info,
        withCenteredHeader,
        actions,
        filterBar,
        contentSpacing,
        footer,
        children,
        surface,
        withCompactMessage,
        layout = 'block',
        layoutOptions,
        list,
        onFiltersClear: onFiltersClearFromProps,
        footerActions: footerActionsFromProps,
        ...asyncStateFromProps
    } = props;

    const listStateProps = list && getListStateProps(list, asyncStateFromProps.messages);
    const asyncStateProps: AsyncStateProps = listStateProps?.asyncState ?? asyncStateFromProps;
    const onFiltersClear = listStateProps?.onFiltersClear ?? onFiltersClearFromProps;
    const footerActions = listStateProps?.footerActions ?? footerActionsFromProps;

    const headingId = useId();
    const parentHeadingLevel = useContext(HeadingLevelContext);
    const headingVariant = getSectionHeadingVariant(parentHeadingLevel.variant);
    const { level, contextValue } = useNestedHeadingLevel(headingVariant);

    const { filtered } = asyncStateProps;
    const filterBarContextValue = useMemo(
        () => ({ filtered, onClear: onFiltersClear }),
        [filtered, onFiltersClear],
    );

    return (
        <ContainerLayout
            // NOTE: a section even without a heading, which names it as a region;
            // switching the element would rebuild everything inside, such as a map
            as="section"
            aria-labelledby={heading ? headingId : undefined}
            className={className}
            heading={heading && (
                <FlavourHeading
                    id={headingId}
                    level={level}
                    variant={headingVariant}
                    info={info}
                >
                    {heading}
                </FlavourHeading>
            )}
            description={description}
            beforeDescription={isDefined(lastUpdated)
                ? <LastUpdated date={lastUpdated} />
                : undefined}
            actions={actions}
            headerAlign={withCenteredHeader ? 'center' : 'start'}
            withSectionHeader
            withHeaderBorder={!!heading && headingVariant === 'section'}
            filterBar={filterBar ? (
                <FilterBarContext.Provider value={filterBarContextValue}>
                    {filterBar}
                </FilterBarContext.Provider>
            ) : undefined}
            contentSpacing={contentSpacing}
            footer={footer}
            footerActions={footerActions}
            surface={surface}
            withPadding={!!surface}
            withCompactMessage={withCompactMessage}
            layout={layout}
            layoutOptions={layoutOptions}
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...getAsyncStateLayoutProps(asyncStateProps)}
        >
            <HeadingLevelContext.Provider value={heading ? contextValue : parentHeadingLevel}>
                {children}
            </HeadingLevelContext.Provider>
        </ContainerLayout>
    );
}

export default Section;
