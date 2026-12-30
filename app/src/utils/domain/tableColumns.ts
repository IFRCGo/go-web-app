import {
    type ColumnOptions,
    createElementColumn,
    createLinkColumn,
    createNumberColumn,
    createStringColumn,
    ReducedListDisplay,
    type ReducedListDisplayProps,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import CountryListDisplay, { type Props as CountryListDisplayProps } from '#components/next/domain/CountryListDisplay';
import { type RouteHrefResolver } from '#hooks/domain/useRouteHref';
import { type WrappedRoutes } from '#routes';
import { type UrlParams } from '#utils/domain/link';

// NOTE: these columns hold GO records whose width is known, so they set it
// themselves; views can change sorting and the header explanation, never the width
type DomainColumnOptions = Pick<ColumnOptions, 'sortable' | 'defaultSortDirection' | 'info'>;

interface CountryLike {
    id: number;
    name?: string | null;
}

interface NamedLike {
    id: number;
    name?: string | null;
}

function namedIdSelector(item: NamedLike) {
    return item.id;
}
function namedNameSelector(item: NamedLike) {
    return item.name;
}

/** The pages of a country other than its main page */
type CountryPageRoute = Extract<keyof WrappedRoutes, `country${string}`>;

interface CountryColumnOptions<DATUM> extends DomainColumnOptions {
    /** Links to another page of the country in place of its main page */
    countryPage?: {
        to: CountryPageRoute;
        /** The route params besides the country id */
        urlParamsSelector?: (datum: DATUM) => UrlParams;
    };
}

/** A record's title or name; takes up the free width */
export function createTitleColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    options?: DomainColumnOptions,
) {
    return createStringColumn<DATUM, KEY>(id, title, accessor, { ...options, stretch: true });
}

/** A record's title or name, linked to its page; takes up the free width */
export function createTitleLinkColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    hrefSelector: (datum: DATUM) => string | null | undefined,
    options?: DomainColumnOptions,
) {
    return createLinkColumn<DATUM, KEY>(
        id,
        title,
        accessor,
        hrefSelector,
        { ...options, stretch: true },
    );
}

/** An emergency's name, linked to its page; takes up the free width */
export function createEventColumn<DATUM, KEY>(
    id: string,
    title: string,
    nameSelector: (datum: DATUM) => string | null | undefined,
    eventIdSelector: (datum: DATUM) => number | null | undefined,
    getRouteHref: RouteHrefResolver,
    options?: DomainColumnOptions,
) {
    return createLinkColumn<DATUM, KEY>(
        id,
        title,
        nameSelector,
        (datum) => {
            const eventId = eventIdSelector(datum);
            return isDefined(eventId)
                ? getRouteHref({ to: 'emergenciesLayout', urlParams: { emergencyId: eventId } })
                : undefined;
        },
        { ...options, stretch: true },
    );
}

/** A country, linked to its page (or with `countryPage`, to another of its pages) */
export function createCountryColumn<DATUM, KEY>(
    id: string,
    title: string,
    countrySelector: (datum: DATUM) => CountryLike | null | undefined,
    getRouteHref: RouteHrefResolver,
    options?: CountryColumnOptions<DATUM>,
) {
    const { countryPage, ...columnOptions } = options ?? {};

    return createLinkColumn<DATUM, KEY>(
        id,
        title,
        (datum) => countrySelector(datum)?.name,
        (datum) => {
            const country = countrySelector(datum);
            if (isNotDefined(country)) {
                return undefined;
            }
            if (isNotDefined(countryPage)) {
                return getRouteHref({ to: 'countriesLayout', urlParams: { countryId: country.id } });
            }
            return getRouteHref({
                to: countryPage.to,
                urlParams: {
                    ...countryPage.urlParamsSelector?.(datum),
                    countryId: country.id,
                },
            });
        },
        { ...columnOptions, width: 'sm' },
    );
}

/** Several countries as links, with the rest behind "and N more" */
export function createCountryListColumn<DATUM, KEY>(
    id: string,
    title: string,
    countriesSelector: (datum: DATUM) => CountryLike[] | null | undefined,
    options?: DomainColumnOptions,
) {
    return createElementColumn<DATUM, KEY, CountryListDisplayProps>(
        id,
        title,
        CountryListDisplay,
        (_, datum) => ({
            countries: countriesSelector(datum),
            heading: title,
        }),
        { ...options, width: 'sm' },
    );
}

/** Several named records, such as provinces, with the rest behind "and N more" */
export function createNameListColumn<DATUM, KEY>(
    id: string,
    title: string,
    itemsSelector: (datum: DATUM) => NamedLike[] | null | undefined,
    options?: DomainColumnOptions,
) {
    return createElementColumn<DATUM, KEY, ReducedListDisplayProps<NamedLike>>(
        id,
        title,
        ReducedListDisplay,
        (_, datum) => ({
            data: itemsSelector(datum),
            keySelector: namedIdSelector,
            labelSelector: namedNameSelector,
            heading: title,
        }),
        { ...options, width: 'sm' },
    );
}

/** An appeal code; with `emergencyLink` it links to the appeal's emergency */
export function createAppealCodeColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    emergencyLink?: {
        eventIdSelector: (datum: DATUM) => number | null | undefined;
        getRouteHref: RouteHrefResolver;
    },
    options?: DomainColumnOptions,
) {
    if (!emergencyLink) {
        return createStringColumn<DATUM, KEY>(id, title, accessor, { ...options, width: 'code' });
    }

    const { eventIdSelector, getRouteHref } = emergencyLink;
    return createLinkColumn<DATUM, KEY>(
        id,
        title,
        accessor,
        (datum) => {
            const eventId = eventIdSelector(datum);
            return isDefined(eventId)
                ? getRouteHref({ to: 'emergenciesLayout', urlParams: { emergencyId: eventId } })
                : undefined;
        },
        { ...options, width: 'code' },
    );
}

export function createDisasterTypeColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => string | null | undefined,
    options?: DomainColumnOptions,
) {
    return createStringColumn<DATUM, KEY>(id, title, accessor, { ...options, width: 'sm' });
}

/** An amount in Swiss francs, such as a budget or the funding requested */
export function createBudgetColumn<DATUM, KEY>(
    id: string,
    title: string,
    accessor: (datum: DATUM) => number | null | undefined,
    options?: DomainColumnOptions,
) {
    return createNumberColumn<DATUM, KEY>(
        id,
        title,
        accessor,
        { ...options, width: 'amount', formatOptions: { suffix: ' CHF' } },
    );
}
