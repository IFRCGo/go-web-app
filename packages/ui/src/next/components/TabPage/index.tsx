import {
    useContext,
    useId,
    useMemo,
} from 'react';
import { ArrowLeftLineIcon } from '@ifrc-go/icons';

import FormStateContext, { type FormStateContextProps } from '#contexts/form-state';
import HeadingLevelContext from '#contexts/heading-level';
import BlockLayout from '#next/base/BlockLayout';
import ContainerLayout from '#next/base/ContainerLayout';
import InlineLayout from '#next/base/InlineLayout';
import ListLayout from '#next/base/ListLayout';
import Portal from '#next/base/Portal';
import TextLayout from '#next/base/TextLayout';
import {
    type AsyncStateProps,
    getAsyncStateLayoutProps,
} from '#next/utils/container';
import { useNestedHeadingLevel } from '#next/utils/heading';

import Heading from '../Heading';
import Link from '../Link';
import type { Props as PageProps } from '../Page';
import TabActionsContext from '../Page/tabActions';

interface BaseProps extends AsyncStateProps {
    className?: string;
    /** Ref to the tab's root element, for scrolling it into view */
    elementRef?: React.RefObject<HTMLDivElement | null>;
    /**
     * Controls on the heading row. Without a heading they go to the end of the
     * Page's tab row, or to a row above the content when there is no tab row
     */
    actions?: React.ReactNode;
    /** Disables every input in the tab */
    disabled?: boolean;
    /** Makes every input in the tab read-only */
    readOnly?: boolean;
    children?: React.ReactNode;
}

/** A back link and a description belong to the tab's own title */
type HeadingProps =
    | {
        /** The tab's own title, in the display look; its level follows nesting (h2 in a Page) */
        heading: React.ReactNode;
        /** A link back to the parent page, above the title; it always has the back look */
        backLink?: PageProps['backLink'];
        description?: React.ReactNode;
    }
    | {
        heading?: never;
        backLink?: never;
        description?: never;
    };

export type Props = BaseProps & HeadingProps;

/**
 * The content of a routed tab (a Page's navigation outlet): its children are
 * stacked with the tab spacing. With a heading, for a page shown inside a tab
 * with its own title and back link, it is a <section> named by its heading,
 * and Sections inside get the next heading level. Without a heading, its
 * actions go to the end of the Page's tab row.
 */
function TabPage(props: Props) {
    const {
        className,
        elementRef,
        heading,
        backLink,
        description,
        actions,
        disabled,
        readOnly,
        children,
        ...asyncStateProps
    } = props;

    const headingId = useId();
    const { level, contextValue } = useNestedHeadingLevel();
    const parentHeadingLevel = useContext(HeadingLevelContext);

    const tabActionsElement = useContext(TabActionsContext);

    const parentFormState = useContext(FormStateContext);
    const formState = useMemo<FormStateContextProps>(() => ({
        disabled: disabled ?? parentFormState.disabled,
        readOnly: readOnly ?? parentFormState.readOnly,
        inputVariant: parentFormState.inputVariant,
    }), [disabled, readOnly, parentFormState]);

    const actionList = actions && (
        <ListLayout wrap align="end" spacing="sm">
            {actions}
        </ListLayout>
    );
    const showActionsInTabRow = !heading && !!actionList && !!tabActionsElement;

    let header: React.ReactNode;
    if (heading) {
        header = (
            <ListLayout layout="block">
                {backLink && (
                    // NOTE: the wrapper keeps the link from stretching to the full width
                    <div>
                        <Link href={backLink.href} before={<ArrowLeftLineIcon />}>
                            {backLink.label}
                        </Link>
                    </div>
                )}
                <InlineLayout
                    wrapBreakpoint="md"
                    after={actions && (
                        <ListLayout wrap spacing="sm">
                            {actions}
                        </ListLayout>
                    )}
                >
                    <Heading id={headingId} level={level} variant="display">
                        {heading}
                    </Heading>
                </InlineLayout>
                {description && (
                    <TextLayout as="div">
                        {description}
                    </TextLayout>
                )}
            </ListLayout>
        );
    } else if (!showActionsInTabRow) {
        header = actionList;
    }

    return (
        <>
            {showActionsInTabRow && (
                <Portal container={tabActionsElement}>
                    {actionList}
                </Portal>
            )}
            <BlockLayout
                as={heading ? 'section' : 'div'}
                aria-labelledby={heading ? headingId : undefined}
                elementRef={elementRef}
                className={className}
                spacing="3xl"
                before={header}
            >
                <FormStateContext.Provider value={formState}>
                    <ContainerLayout
                        layout="block"
                        spacing="3xl"
                        // eslint-disable-next-line react/jsx-props-no-spreading
                        {...getAsyncStateLayoutProps(asyncStateProps)}
                    >
                        <HeadingLevelContext.Provider
                            value={heading ? contextValue : parentHeadingLevel}
                        >
                            {children}
                        </HeadingLevelContext.Provider>
                    </ContainerLayout>
                </FormStateContext.Provider>
            </BlockLayout>
        </>
    );
}

export default TabPage;
