import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createElementColumn,
    createLinkColumn,
    NumberDisplay,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import { isNotDefined } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useUserMe from '#hooks/domain/useUserMe';
import useFilterState from '#hooks/useFilterState';
import {
    createDisasterTypeColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import CountryListCell, { type Props as CountryListCellProps } from './CountryListCell';

import i18n from './i18n.json';

type FieldReportResponse = GoApiResponse<'/api/v2/field-report/'>;
type FieldReportListItem = NonNullable<FieldReportResponse['results']>[number];

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const userMe = useUserMe();
    const strings = useTranslation(i18n);
    const filterState = useFilterState<object>({
        filter: {},
        pageSize: 10,
    });
    const {
        sortState,
        ordering,
        limit,
        offset,
    } = filterState;

    const {
        response: fieldReportResponse,
        pending: fieldReportResponsePending,
    } = useRequest({
        skip: isNotDefined(userMe?.id),
        url: '/api/v2/field-report/',
        query: {
            user: userMe?.id,
            limit,
            ordering,
            offset,
        },
        preserveResponse: true,
    });

    const getRouteHref = useRouteHref();

    const columns = useMemo(
        () => ([
            createDateColumn<FieldReportListItem, number>(
                'created_at',
                strings.createdAtHeading,
                (item) => item.start_date,
                { sortable: true },
            ),
            createLinkColumn<FieldReportListItem, number>(
                'summary',
                strings.nameHeading,
                (item) => item.summary,
                (item) => getRouteHref({
                    to: 'fieldReportDetails',
                    urlParams: { fieldReportId: item.id },
                }),
                { sortable: true, stretch: true },
            ),
            createEventColumn<FieldReportListItem, number>(
                'event_name',
                strings.emergencyHeading,
                (item) => item.event_details?.name,
                (item) => item.event,
                getRouteHref,
            ),
            createDisasterTypeColumn<FieldReportListItem, number>(
                'dtype',
                strings.disasterTypeHeading,
                (item) => item.dtype_details?.name,
                { sortable: true },
            ),
            createElementColumn<FieldReportListItem, number, CountryListCellProps>(
                'countries',
                strings.countryHeading,
                CountryListCell,
                (_, item) => ({ countries: item.countries_details }),
                { width: 'md' },
            ),
        ]),
        [
            getRouteHref,
            strings.createdAtHeading,
            strings.nameHeading,
            strings.emergencyHeading,
            strings.disasterTypeHeading,
            strings.countryHeading,
        ],
    );

    const heading = resolveToComponent(
        strings.pageHeading,
        {
            numFieldReports: (
                <NumberDisplay value={fieldReportResponse?.count} />
            ),
        },
    );

    return (
        <Section
            heading={heading}
            actions={(
                <Link
                    to="allFieldReports"
                    variant="underline"
                    withLinkIcon
                >
                    {strings.viewAllReportsButtonLabel}
                </Link>
            )}
            list={{
                state: filterState,
                response: fieldReportResponse,
                pending: fieldReportResponsePending,
            }}
        >
            <Table
                caption={heading}
                columns={columns}
                keySelector={numericIdSelector}
                data={fieldReportResponse?.results}
                sorting={sortState.sorting}
                onSortingChange={sortState.setSorting}
            />
        </Section>
    );
}

Component.displayName = 'AccountMyFormsFieldReport';
