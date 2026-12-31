import {
    useContext,
    useMemo,
    useState,
} from 'react';
import { ArrowLeftLineIcon } from '@ifrc-go/icons';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import FormStateContext, { type FormStateContextProps } from '#contexts/form-state';
import SurfaceContext from '#contexts/surface';
import ContainerLayout from '#next/base/ContainerLayout';
import PageContainer from '#next/base/PageContainer';
import PageHeader from '#next/base/PageHeader';
import {
    type AsyncStateProps,
    getAsyncStateLayoutProps,
} from '#next/utils/container';
import type { DateLike } from '#utils/common';

import LastUpdated from '../LastUpdated';
import Link from '../Link';
import TabActionsContext from './tabActions';
import PageVariantContext, {
    getPageSpacing,
    type PageVariant,
} from './variant';

import styles from './styles.module.css';

export interface Props extends AsyncStateProps {
    className?: string;
    /** Ref to the page's root element, for scrolling it into view */
    elementRef?: React.RefObject<HTMLDivElement | null>;
    breadcrumbs?: React.ReactNode;
    /** A link back to the parent page, in place of breadcrumbs; it always has the back look */
    backLink?: { href: string | null | undefined; label: React.ReactNode };
    /** Short category above the title */
    overline?: React.ReactNode;
    /** The page title (h1) */
    heading?: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    /** A summary row under the description (key facts) */
    info?: React.ReactNode;
    /** Above the header: read-only and warning banners */
    banner?: React.ReactNode;
    /**
     * Page-wide content at the top of the main area, above the navigation
     * tabs, so it stays in place whichever tab is open (an introduction)
     */
    intro?: React.ReactNode;
    /**
     * The page's own navigation (a NavigationTabList), at the top of the main
     * area, over the last updated date and the current tab's actions
     */
    navigation?: React.ReactNode;
    /** When the page's data was last updated, under the navigation (or atop the main area) */
    lastUpdated?: DateLike | null;
    /**
     * A tab list that belongs to the header, such as a form's steps; its row
     * ends with the current tab's actions when there is no navigation
     */
    headerTabs?: React.ReactNode;
    /** A photo behind the header; its text switches to the on-dark colours */
    background?: React.ReactNode;
    /** default: white main area; form: gray main area for forms, its sections closer together */
    variant?: PageVariant;
    /** Disables every input on the page */
    disabled?: boolean;
    /** Makes every input on the page read-only */
    readOnly?: boolean;
    children?: React.ReactNode;
}

const surfaces = {
    default: { background: 'foreground', dark: false },
    form: { background: 'background', dark: false },
} as const;

const headerSurface = { background: 'background', dark: false } as const;

/**
 * A page: banner, header (breadcrumbs or back link, title, description,
 * actions, info, header tabs) and the main area, which starts with the
 * intro and the navigation and stacks its children with the page spacing. Sections inside
 * get h2 headings. Under the navigation comes the last updated date, then a
 * row ending with the actions of the TabPage shown in the main area.
 */
function Page(props: Props) {
    const {
        className,
        elementRef,
        breadcrumbs,
        backLink,
        overline,
        heading,
        description,
        actions,
        info,
        banner,
        intro,
        navigation,
        lastUpdated,
        headerTabs,
        background,
        variant = 'default',
        disabled,
        readOnly,
        children,
        ...asyncStateProps
    } = props;

    const parentFormState = useContext(FormStateContext);
    const formState = useMemo<FormStateContextProps>(() => ({
        disabled: disabled ?? parentFormState.disabled,
        readOnly: readOnly ?? parentFormState.readOnly,
        inputVariant: parentFormState.inputVariant,
    }), [disabled, readOnly, parentFormState]);

    const [tabActionsElement, setTabActionsElement] = useState<HTMLDivElement | null>(null);
    const tabActions = (
        <div
            ref={setTabActionsElement}
            className={styles.tabActions}
        />
    );
    const lastUpdatedElement = isDefined(lastUpdated) && (
        <LastUpdated
            className={styles.lastUpdated}
            date={lastUpdated}
        />
    );

    return (
        <div
            ref={elementRef}
            className={_cs(styles.page, className)}
        >
            {banner}
            <SurfaceContext.Provider value={headerSurface}>
                <PageHeader
                    className={_cs(styles.header, !info && !headerTabs && styles.withoutInfo)}
                    breadcrumbs={breadcrumbs}
                    backLink={backLink && (
                        <Link
                            href={backLink.href}
                            before={<ArrowLeftLineIcon />}
                        >
                            {backLink.label}
                        </Link>
                    )}
                    overline={overline}
                    heading={heading}
                    description={description}
                    actions={actions}
                    info={info}
                    background={background}
                />
                {headerTabs && (
                    <PageContainer
                        className={styles.headerTabs}
                        contentClassName={styles.tabRow}
                    >
                        <div className={styles.tabList}>
                            {headerTabs}
                        </div>
                        {!navigation && tabActions}
                    </PageContainer>
                )}
            </SurfaceContext.Provider>
            <PageContainer
                contentAs="main"
                className={_cs(styles.main, variant === 'form' && styles.formVariant)}
                contentClassName={styles.mainContent}
            >
                {intro}
                {navigation ? (
                    <div className={styles.navigationBlock}>
                        <div className={styles.navigation}>
                            <div className={styles.separator} />
                            <div className={styles.tabList}>
                                {navigation}
                            </div>
                            <div className={styles.separator} />
                        </div>
                        <div className={styles.tabInfo}>
                            {lastUpdatedElement}
                            {tabActions}
                        </div>
                    </div>
                ) : lastUpdatedElement}
                <SurfaceContext.Provider value={surfaces[variant]}>
                    <FormStateContext.Provider value={formState}>
                        <TabActionsContext.Provider
                            value={(navigation || headerTabs) ? tabActionsElement : null}
                        >
                            <PageVariantContext.Provider value={variant}>
                                <ContainerLayout
                                    layout="block"
                                    spacing={getPageSpacing(variant)}
                                    // eslint-disable-next-line react/jsx-props-no-spreading
                                    {...getAsyncStateLayoutProps(asyncStateProps)}
                                >
                                    {children}
                                </ContainerLayout>
                            </PageVariantContext.Provider>
                        </TabActionsContext.Provider>
                    </FormStateContext.Provider>
                </SurfaceContext.Provider>
            </PageContainer>
        </div>
    );
}

export default Page;
