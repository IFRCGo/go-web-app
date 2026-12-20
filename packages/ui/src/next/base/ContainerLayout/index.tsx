import {
    type RefObject,
    useContext,
    useLayoutEffect,
    useMemo,
    useRef,
} from 'react';
import {
    _cs,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import ContainerStateContext from '#contexts/container-state';
import type { DefaultMessages } from '#contexts/defaults';
import LayoutDefaultsContext from '#contexts/layout-defaults';
import SurfaceContext, {
    getContrastBackground,
    type SurfaceContextProps,
} from '#contexts/surface';
import {
    type BackgroundColorType,
    type BorderRadiusType,
    type BoxShadowType,
    getBackgroundColorClassName,
    getBorderRadiusClassName,
    getBoxShadowClassName,
    getDarkSurfaceClassName,
    getLightSurfaceClassName,
    getSpacingClassName,
    getSpacingValue,
    paddingSpacings,
    type SpacingType,
} from '#utils/style';

import BlockLayout from '../BlockLayout';
import InlineLayout, { type Props as InlineLayoutProps } from '../InlineLayout';
import ListLayout, {
    type LayoutOptions,
    type LayoutType,
} from '../ListLayout';
import getLayoutProps from '../ListLayout/layoutProps';
import StateMessage from '../StateMessage';
import TextLayout from '../TextLayout';

import styles from './styles.module.css';

type WrapBreakpoint = InlineLayoutProps['wrapBreakpoint'];

export interface Props extends Omit<React.HTMLProps<HTMLDivElement>, 'ref' | 'wrap' | 'title' | 'as'> {
    /** Element to render as the root: section for sections, article for one record */
    as?: 'div' | 'section' | 'article';
    className?: string;
    elementRef?: RefObject<HTMLDivElement | null>;

    /** A rendered heading (the flavour picks its level and look) */
    heading?: React.ReactNode;
    description?: React.ReactNode;
    /** Above the description, at the start: a note such as when the content was last updated */
    beforeDescription?: React.ReactNode;
    icon?: React.ReactNode;
    /** Controls on the heading row; several are spaced automatically */
    actions?: React.ReactNode;
    /** center: centres the heading and the description, which keeps to the content width */
    headerAlign?: 'start' | 'center';
    headerWrapBreakpoint?: WrapBreakpoint;
    withHeaderBorder?: boolean;
    /** Puts the header on a white well with a separator below (form sections) */
    withHeaderWell?: boolean;
    /**
     * Lays the header out as the designs' section headers: the description sits
     * close below the heading in smaller text and keeps to the content width
     */
    withSectionHeader?: boolean;
    /**
     * Heading-row actions (a tag, a small button) do not make the row taller,
     * so the separators of cards side by side line up
     */
    withCompactActions?: boolean;

    /** A FilterBar for the content; a loading overlay leaves it free */
    filterBar?: React.ReactNode;

    footer?: React.ReactNode;
    /** Controls at the footer end; several are spaced automatically */
    footerActions?: React.ReactNode;
    footerWrapBreakpoint?: WrapBreakpoint;
    withFooterBorder?: boolean;

    children?: React.ReactNode;
    /** Lays out the children; without it they are rendered as they are */
    layout?: LayoutType;
    layoutOptions?: LayoutOptions<LayoutType>;
    withContentOverflow?: boolean;
    withContentWell?: boolean;

    pending?: boolean;
    /**
     * Keep showing the children under a spinner while pending. Keep it set
     * while the content can reload, so the content is not remounted when
     * `pending` changes.
     */
    overlayPending?: boolean;
    errored?: boolean;
    empty?: boolean;
    filtered?: boolean;
    messages?: DefaultMessages;
    withCompactMessage?: boolean;
    withoutMessageIcon?: boolean;

    /** contrast: the neutral opposite of the parent surface; dark: navy */
    surface?: 'contrast' | 'dark';
    backgroundColor?: BackgroundColorType;
    borderRadius?: BorderRadiusType;
    boxShadow?: BoxShadowType;
    withPadding?: boolean;
    withBorder?: boolean;

    spacing?: SpacingType;
    /**
     * Gap from the filters to the content and between the content's items;
     * defaults to the spacing
     */
    contentSpacing?: SpacingType;
    spacingOffset?: number;
    withoutSpacingOpticalCorrection?: boolean;

    withFixedHeight?: boolean;
    withCenteredContent?: boolean;
    withOverflow?: boolean;
}

/**
 * The frame every container flavour is built on (building block): header
 * with heading, description and actions, filters, content, footer, async
 * states and surface. It shares its async state with the content (a Table
 * inside reads it) and tells its children which surface they sit on.
 */
function ContainerLayout(props: Props) {
    const {
        className,
        elementRef,

        heading,
        description,
        beforeDescription,
        icon,
        actions,
        headerAlign = 'start',
        headerWrapBreakpoint = 'md',
        withHeaderBorder,
        withHeaderWell,
        withSectionHeader,
        withCompactActions,

        filterBar,

        footer,
        footerActions,
        footerWrapBreakpoint = 'lg',
        withFooterBorder,

        children,
        layout,
        layoutOptions,
        withContentOverflow,
        withContentWell,

        pending = false,
        overlayPending = false,
        errored = false,
        empty = false,
        filtered = false,
        messages,
        withCompactMessage,
        withoutMessageIcon,

        surface,
        backgroundColor: backgroundColorFromProps,
        borderRadius: borderRadiusFromProps,
        boxShadow,
        withPadding,
        withBorder,

        spacing: spacingFromProps,
        contentSpacing: contentSpacingFromProps,
        spacingOffset: spacingOffsetFromProps = 0,
        withoutSpacingOpticalCorrection,

        withFixedHeight,
        withCenteredContent,
        withOverflow,

        ...divProps
    } = props;

    const overlayContentRef = useRef<HTMLDivElement>(null);
    const focusBeforeOverlayRef = useRef<HTMLElement>(undefined);
    const defaults = useContext(LayoutDefaultsContext);
    const spacing = spacingFromProps ?? defaults.spacing;
    const contentSpacing = contentSpacingFromProps ?? spacing;
    const spacingOffset = spacingOffsetFromProps + defaults.spacingOffset;

    const parentSurface = useContext(SurfaceContext);
    const surfaceValue = useMemo<SurfaceContextProps>(() => {
        if (surface === 'dark') {
            return { background: parentSurface.background, dark: true };
        }
        if (surface === 'contrast') {
            return { background: getContrastBackground(parentSurface.background), dark: false };
        }
        if (backgroundColorFromProps === 'foreground' || backgroundColorFromProps === 'background') {
            return { background: backgroundColorFromProps, dark: false };
        }
        return parentSurface;
    }, [surface, backgroundColorFromProps, parentSurface]);

    const backgroundColor = surface === 'contrast'
        ? surfaceValue.background
        : backgroundColorFromProps;

    // NOTE: a background or border implies a rounded container (md, as in the design)
    const borderRadius = borderRadiusFromProps
        ?? ((isDefined(backgroundColor) || isDefined(surface) || withBorder) ? 'md' : undefined);

    const containerState = useMemo(
        () => ({
            pending,
            errored,
            empty,
            filtered,
        }),
        [pending, errored, empty, filtered],
    );

    const contentSpacingClassName = getSpacingClassName({
        spacing,
        offset: spacingOffset,
        modes: paddingSpacings,
        withoutOpticalCorrection: withoutSpacingOpticalCorrection,
    });
    const spacingValue = getSpacingValue(spacing, spacingOffset);

    const arrangedChildren = isDefined(layout) ? (
        <ListLayout
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...getLayoutProps(layout, layoutOptions)}
            spacing={contentSpacing}
            spacingOffset={spacingOffset}
        >
            {children}
        </ListLayout>
    ) : children;

    const overflowChildren = (withContentOverflow && withPadding) ? (
        <div
            className={styles.overflowContainer}
            style={{
                padding: `0 ${spacingValue}`,
                margin: `0 calc(-1 * ${spacingValue})`,
            }}
        >
            {arrangedChildren}
        </div>
    ) : arrangedChildren;

    const showChildren = !empty && !errored && (!pending || overlayPending);
    const childrenUnderOverlay = pending && overlayPending;

    useLayoutEffect(() => {
        const element = overlayContentRef.current;
        if (isNotDefined(element)) {
            return;
        }
        // NOTE: content under the spinner cannot be reached while it reloads;
        // inert blurs what is focused in it (such as the button that started
        // the reload), so that gets the focus back when the reload ends
        if (childrenUnderOverlay) {
            const { activeElement } = document;
            if (activeElement instanceof HTMLElement && element.contains(activeElement)) {
                focusBeforeOverlayRef.current = activeElement;
            }
            element.inert = true;
            return;
        }

        element.inert = false;
        const focusedElement = focusBeforeOverlayRef.current;
        focusBeforeOverlayRef.current = undefined;
        const focusLost = isNotDefined(document.activeElement)
            || document.activeElement === document.body;
        if (focusLost && isDefined(focusedElement) && element.contains(focusedElement)) {
            focusedElement.focus({ preventScroll: true });
        }
    }, [childrenUnderOverlay, showChildren]);

    const mainContent = (isDefined(children) || empty || pending || errored || filtered) && (
        <ContainerStateContext.Provider value={containerState}>
            <StateMessage
                className={styles.message}
                pending={pending}
                errored={errored}
                empty={empty}
                filtered={filtered}
                messages={messages}
                compact={withCompactMessage}
                withoutIcon={withoutMessageIcon}
            />
            {showChildren && overlayPending && (
                // NOTE: the content keeps one tree while pending toggles, so
                // nothing in it remounts when it reloads
                <div
                    ref={overlayContentRef}
                    className={styles.overlayContent}
                >
                    {overflowChildren}
                </div>
            )}
            {showChildren && !overlayPending && overflowChildren}
        </ContainerStateContext.Provider>
    );

    const showHeadingRow = isDefined(heading) || isDefined(icon) || isDefined(actions);
    const actionsClassName = withCompactActions ? styles.compactActions : undefined;
    const showHeader = showHeadingRow || isDefined(description) || isDefined(beforeDescription);
    const headerCentered = headerAlign === 'center';
    const headingClassName = headerCentered ? styles.centeredHeading : undefined;
    const showFooter = isDefined(footer) || isDefined(footerActions);

    return (
        <SurfaceContext.Provider value={surfaceValue}>
            <BlockLayout
                // eslint-disable-next-line react/jsx-props-no-spreading
                {...divProps}
                elementRef={elementRef}
                className={_cs(
                    styles.containerLayout,
                    surface === 'dark' && getDarkSurfaceClassName(),
                    parentSurface.dark && !surfaceValue.dark && getLightSurfaceClassName(),
                    getBackgroundColorClassName(backgroundColor),
                    getBorderRadiusClassName(borderRadius),
                    getBoxShadowClassName(boxShadow),
                    withContentWell && styles.withContentWell,
                    withFixedHeight && styles.withFixedHeight,
                    withCenteredContent && styles.withCenteredContent,
                    withBorder && styles.withBorder,
                    withHeaderWell && styles.withHeaderWell,
                    className,
                )}
                spacing={spacing}
                spacingOffset={spacingOffset}
                withoutSpacingOpticalCorrection={withoutSpacingOpticalCorrection}
                withPadding={withPadding}
                beforeContainerClassName={styles.beforeContainer}
                before={showHeader && (
                    <ListLayout
                        layout="block"
                        spacing={spacing}
                        spacingOffset={withSectionHeader && !!heading
                            ? spacingOffset - 2
                            : spacingOffset}
                        backgroundColor={withHeaderWell ? 'foreground' : undefined}
                        withPadding={withHeaderWell}
                    >
                        {showHeadingRow && (
                            <InlineLayout
                                spacing={spacing}
                                spacingOffset={spacingOffset - 1}
                                withoutSpacingOpticalCorrection={withoutSpacingOpticalCorrection}
                                wrapBreakpoint={headerWrapBreakpoint}
                                childrenContainerClassName={headingClassName}
                                before={icon}
                                after={actions && (
                                    <ListLayout
                                        className={actionsClassName}
                                        spacing={spacing}
                                        spacingOffset={spacingOffset - 1}
                                    >
                                        {actions}
                                    </ListLayout>
                                )}
                            >
                                {heading}
                            </InlineLayout>
                        )}
                        {beforeDescription && (
                            <div className={showHeadingRow ? undefined : styles.leadingNote}>
                                {beforeDescription}
                            </div>
                        )}
                        {description && (
                            <TextLayout
                                as="div"
                                className={headerCentered
                                    ? styles.centeredDescription
                                    : withSectionHeader && styles.sectionDescription}
                                textAlign={headerCentered ? 'center' : undefined}
                                // NOTE: under a heading it is a subtitle; a section's intro
                                // (no heading) keeps the body size, at medium weight when centred
                                textSize={withSectionHeader && !!heading ? 'sm' : undefined}
                                fontWeight={withSectionHeader && !heading && headerCentered
                                    ? 'medium'
                                    : undefined}
                            >
                                {description}
                            </TextLayout>
                        )}
                    </ListLayout>
                )}
                after={showFooter && (
                    <InlineLayout
                        spacing={spacing}
                        spacingOffset={spacingOffset}
                        withoutSpacingOpticalCorrection={withoutSpacingOpticalCorrection}
                        // NOTE: actions alone stay at the end, which wrapping would undo
                        wrapBreakpoint={isDefined(footer) ? footerWrapBreakpoint : 'none'}
                        after={footerActions && (
                            <ListLayout
                                spacing={spacing}
                                spacingOffset={spacingOffset - 1}
                            >
                                {footerActions}
                            </ListLayout>
                        )}
                    >
                        {footer}
                    </InlineLayout>
                )}
                withBeforeSeparator={withHeaderBorder}
                withAfterSeparator={withFooterBorder}
                aria-busy={childrenUnderOverlay || undefined}
                childrenContainerClassName={_cs(
                    styles.content,
                    pending && overlayPending && styles.pendingOverlaid,
                    withContentOverflow && styles.withOverflow,
                    withPadding && withContentOverflow && styles.withPaddingOverflow,
                    !withPadding && withContentOverflow && styles.withoutPaddingOverflow,
                    withContentWell && contentSpacingClassName,
                )}
                withOverflow={withOverflow}
            >
                {isDefined(filterBar) && (
                    <ListLayout
                        className={styles.filtersStack}
                        layout="block"
                        spacing={contentSpacing}
                        // NOTE: the filter row stands well apart from what it filters, as
                        // in the designs, unless the container sets its own content spacing
                        spacingOffset={isDefined(contentSpacingFromProps)
                            ? spacingOffset
                            : spacingOffset + 1}
                        withoutSpacingOpticalCorrection={
                            layoutOptions?.withoutSpacingOpticalCorrection
                        }
                    >
                        {filterBar}
                        {/* NOTE: the box a loading overlay covers, leaving the filters free */}
                        <div className={styles.filteredContent}>
                            {mainContent}
                        </div>
                    </ListLayout>
                )}
                {isNotDefined(filterBar) && mainContent}
            </BlockLayout>
        </SurfaceContext.Provider>
    );
}

export default ContainerLayout;
