import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    DateInput,
    FilterBar,
    NumberDisplay,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
} from '@ifrc-go/ui/utils';
import {
    encodeDate,
    isDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    createCountryListColumn,
    createDisasterTypeColumn,
    createEventColumn,
    createTitleLinkColumn,
} from '#utils/domain/tableColumns';
import type { GoApiResponse } from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

type FieldReportResponse = GoApiResponse<'/api/v2/field-report/'>;
type FieldReportListItem = NonNullable<FieldReportResponse['results']>[number];

// FIXME: use a separate utility
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
thirtyDaysAgo.setHours(0, 0, 0, 0);
const defaultCreatedDateAfter = encodeDate(thirtyDaysAgo);

function FieldReportsTable() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<{
        createdDateAfter?: string,
        createdDateBefore?: string,
    }>({
        filter: {
            createdDateAfter: defaultCreatedDateAfter,
        },
        pageSize: 5,
    });
    const {
        sortState,
        ordering,
        limit,
        offset,
        rawFilter,
        filter,
        setFilterField,
    } = filterState;

    // NOTE: the list starts from the last 30 days, so only a change from that
    // counts as filtered (and offers to clear the filters)
    const filterChanged = filter.createdDateAfter !== defaultCreatedDateAfter
        || isDefined(filter.createdDateBefore);

    const columns = useMemo(
        () => ([
            createDateColumn<FieldReportListItem, number>(
                'created_at',
                strings.fieldReportsTableCreatedAt,
                (item) => item.start_date,
                { sortable: true },
            ),
            createTitleLinkColumn<FieldReportListItem, number>(
                'summary',
                strings.fieldReportsTableName,
                (item) => item.summary,
                (item) => getRouteHref({
                    to: 'fieldReportDetails',
                    urlParams: { fieldReportId: item.id },
                }),
                { sortable: true },
            ),
            createEventColumn<FieldReportListItem, number>(
                'event_name',
                strings.fieldReportsTableEmergency,
                (item) => item.event_details?.name,
                (item) => item.event,
                getRouteHref,
            ),
            createDisasterTypeColumn<FieldReportListItem, number>(
                'dtype',
                strings.fieldReportsTableDisasterType,
                (item) => item.dtype_details?.name,
                { sortable: true },
            ),
            createCountryListColumn<FieldReportListItem, number>(
                'countries',
                strings.fieldReportsTableCountry,
                (item) => item.countries_details,
            ),
        ]),
        [
            getRouteHref,
            strings.fieldReportsTableCreatedAt,
            strings.fieldReportsTableName,
            strings.fieldReportsTableEmergency,
            strings.fieldReportsTableDisasterType,
            strings.fieldReportsTableCountry,
        ],
    );

    const {
        pending: fieldReportPending,
        response: fieldReportResponse,
    } = useRequest({
        url: '/api/v2/field-report/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            ordering,
            created_at__gte: filter.createdDateAfter,
            created_at__lte: filter.createdDateBefore,
        },
    });

    const heading = resolveToComponent(
        strings.fieldReportsTableTitle,
        {
            numFieldReports: (
                <NumberDisplay
                    value={fieldReportResponse?.count}
                />
            ),
        },
    );

    return (
        <Section
            heading={heading}
            filterBar={(
                <FilterBar>
                    <DateInput
                        name="createdDateAfter"
                        label={strings.fieldReportsFilterCreatedDateAfter}
                        onChange={setFilterField}
                        value={rawFilter.createdDateAfter}
                    />
                    <DateInput
                        name="createdDateBefore"
                        label={strings.fieldReportsFilterCreatedDateBefore}
                        onChange={setFilterField}
                        value={rawFilter.createdDateBefore}
                    />
                </FilterBar>
            )}
            actions={(
                <Link
                    to="allFieldReports"
                    withLinkIcon
                    variant="underline"
                >
                    {strings.fieldReportsTableViewAllReports}
                </Link>
            )}
            list={{
                state: {
                    ...filterState,
                    filtered: filterChanged,
                },
                response: fieldReportResponse,
                pending: fieldReportPending,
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

export default FieldReportsTable;
