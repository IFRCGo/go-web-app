import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createNumberColumn,
    createStringColumn,
    DateInput,
    FilterBar,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    encodeDate,
    isDefined,
    max,
} from '@togglecorp/fujs';

import DisasterTypeSelectInput from '#components/next/domain/DisasterTypeSelectInput';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    createBudgetColumn,
    createCountryListColumn,
    createDisasterTypeColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import type {
    GoApiResponse,
    GoApiUrlQuery,
} from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

type EventResponse = GoApiResponse<'/api/v2/event/'>;
type EventQueryParams = GoApiUrlQuery<'/api/v2/event/'>;
type EventListItem = NonNullable<EventResponse['results']>[number];

// FIXME: use a separate utility
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
thirtyDaysAgo.setHours(0, 0, 0, 0);
const defaultStartDateAfter = encodeDate(thirtyDaysAgo);

function getMostRecentAffectedValue(fieldReport: EventListItem['field_reports']) {
    const latestReport = max(fieldReport, (item) => new Date(item.updated_at).getTime());
    return latestReport?.num_affected;
}

function EventItemsTable() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<{
        startDateAfter?: string,
        startDateBefore?: string,
        dType?: number,
    }>({
        filter: {
            startDateAfter: defaultStartDateAfter,
        },
        ordering: { name: 'disaster_start_date', direction: 'dsc' },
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
    const filterChanged = filter.startDateAfter !== defaultStartDateAfter
        || isDefined(filter.startDateBefore)
        || isDefined(filter.dType);

    const columns = useMemo(
        () => ([
            createDateColumn<EventListItem, number>(
                'disaster_start_date',
                strings.emergenciesTableDate,
                (item) => item.disaster_start_date,
                { sortable: true },
            ),
            createEventColumn<EventListItem, number>(
                'name',
                strings.emergenciesTableName,
                (item) => item.name,
                (item) => item.id,
                getRouteHref,
                { sortable: true },
            ),
            createDisasterTypeColumn<EventListItem, number>(
                'dtype',
                strings.emergenciesTableDisasterType,
                (item) => item.dtype?.name,
            ),
            createStringColumn<EventListItem, number>(
                'glide',
                strings.emergenciesTableGlide,
                (item) => item.glide,
                {
                    sortable: true,
                    width: 'code',
                },
            ),
            createBudgetColumn<EventListItem, number>(
                'amount_requested',
                strings.emergenciesTableRequestedAmt,
                (item) => sumSafe(
                    item.appeals.map((appeal) => appeal.amount_requested),
                ),
            ),
            createNumberColumn<EventListItem, number>(
                'num_affected',
                strings.emergenciesTableAffected,
                // FIXME(frozenhelium): go-api, ordering by num_affected uses
                // the raw event field which is empty for most ongoing
                // emergencies; expose a sortable value that falls back to the
                // latest field report figure like the one displayed here
                (item) => item.num_affected ?? getMostRecentAffectedValue(item.field_reports),
                {
                    sortable: true,
                },
            ),
            createCountryListColumn<EventListItem, number>(
                'countries',
                strings.emergenciesTableCountry,
                (item) => item.countries,
            ),
        ]),
        [
            getRouteHref,
            strings.emergenciesTableDate,
            strings.emergenciesTableName,
            strings.emergenciesTableDisasterType,
            strings.emergenciesTableGlide,
            strings.emergenciesTableRequestedAmt,
            strings.emergenciesTableAffected,
            strings.emergenciesTableCountry,
        ],
    );

    const query = useMemo<EventQueryParams>(
        () => ({
            limit,
            offset,
            ordering,
            disaster_start_date__gte: filter.startDateAfter,
            disaster_start_date__lte: filter.startDateBefore,
            dtype: filter.dType,
        }),
        [limit, offset, ordering, filter],
    );
    const {
        pending: eventPending,
        response: eventResponse,
    } = useRequest({
        url: '/api/v2/event/',
        preserveResponse: true,
        query,
    });

    return (
        <Section
            filterBar={(
                <FilterBar>
                    <DateInput
                        name="startDateAfter"
                        label={strings.emergenciesTableFilterStartAfter}
                        onChange={setFilterField}
                        value={rawFilter.startDateAfter}
                    />
                    <DateInput
                        name="startDateBefore"
                        label={strings.emergenciesTableFilterStartBefore}
                        onChange={setFilterField}
                        value={rawFilter.startDateBefore}
                    />
                    <DisasterTypeSelectInput
                        placeholder={strings.emergenciesTableFilterDisastersPlaceholder}
                        label={strings.emergenciesTableDisasterType}
                        name="dType"
                        value={rawFilter.dType}
                        onChange={setFilterField}
                    />
                </FilterBar>
            )}
            list={{
                state: {
                    ...filterState,
                    filtered: filterChanged,
                },
                response: eventResponse,
                pending: eventPending,
            }}
        >
            <Table
                columns={columns}
                keySelector={numericIdSelector}
                data={eventResponse?.results}
                sorting={sortState.sorting}
                onSortingChange={sortState.setSorting}
            />
        </Section>
    );
}

export default EventItemsTable;
