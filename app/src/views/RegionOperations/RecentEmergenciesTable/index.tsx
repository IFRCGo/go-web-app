import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createNumberColumn,
    createStringColumn,
    NumberDisplay,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
    sumSafe,
} from '@ifrc-go/ui/utils';
import { max } from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    createBudgetColumn,
    createCountryListColumn,
    createDisasterTypeColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EventResponse = GoApiResponse<'/api/v2/event/'>;
type EventListItem = NonNullable<EventResponse['results']>[number];

// FIXME: use a separate utility
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
thirtyDaysAgo.setHours(0, 0, 0, 0);

function getMostRecentAffectedValue(fieldReport: EventListItem['field_reports']) {
    const latestReport = max(fieldReport, (item) => new Date(item.updated_at).getTime());
    return latestReport?.num_affected;
}

interface Props {
    regionId: number;
}

function EventItemsTable(props: Props) {
    const { regionId } = props;
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<object>({
        filter: {},
        ordering: { name: 'created_at', direction: 'dsc' },
        pageSize: 5,
    });
    const {
        sortState,
        ordering,
        limit,
        offset,
    } = filterState;

    const columns = useMemo(
        () => ([
            createDateColumn<EventListItem, number>(
                'created_at',
                strings.regionEmergenciesTableDate,
                (item) => item.created_at,
                { sortable: true },
            ),
            createEventColumn<EventListItem, number>(
                'name',
                strings.regionEmergenciesTableName,
                (item) => item.name,
                (item) => item.id,
                getRouteHref,
                { sortable: true },
            ),
            createDisasterTypeColumn<EventListItem, number>(
                'dtype',
                strings.regionEmergenciesTableDisasterType,
                (item) => item.dtype?.name,
            ),
            createStringColumn<EventListItem, number>(
                'glide',
                strings.regionEmergenciesTableGlide,
                (item) => item.glide,
                {
                    sortable: true,
                    width: 'code',
                },
            ),
            createBudgetColumn<EventListItem, number>(
                'amount_requested',
                strings.regionEmergenciesTableRequestedAmt,
                (item) => sumSafe(
                    item.appeals.map((appeal) => appeal.amount_requested),
                ),
            ),
            createNumberColumn<EventListItem, number>(
                'num_affected',
                strings.regionEmergenciesTableNumberAffected,
                (item) => item.num_affected ?? getMostRecentAffectedValue(item.field_reports),
                {
                    sortable: true,
                },
            ),
            createCountryListColumn<EventListItem, number>(
                'countries',
                strings.regionEmergenciesTableCountry,
                (item) => item.countries,
            ),
        ]),
        [
            getRouteHref,
            strings.regionEmergenciesTableDate,
            strings.regionEmergenciesTableName,
            strings.regionEmergenciesTableDisasterType,
            strings.regionEmergenciesTableGlide,
            strings.regionEmergenciesTableRequestedAmt,
            strings.regionEmergenciesTableNumberAffected,
            strings.regionEmergenciesTableCountry,
        ],
    );

    const {
        pending: eventPending,
        response: eventResponse,
    } = useRequest({
        url: '/api/v2/event/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            ordering,
            disaster_start_date__gt: thirtyDaysAgo.toISOString(),
            regions__in: regionId,
        },
    });

    const heading = resolveToComponent(
        strings.regionEmergenciesTableTitle,
        { numEmergencies: <NumberDisplay value={eventResponse?.count} /> },
    );

    return (
        <Section
            heading={heading}
            actions={(
                <Link
                    to="allEmergencies"
                    urlSearch={`region=${regionId}`}
                    variant="underline"
                    withLinkIcon
                >
                    {strings.regionEmergenciesTableViewAll}
                </Link>
            )}
            list={{
                state: filterState,
                response: eventResponse,
                pending: eventPending,
            }}
        >
            <Table
                caption={heading}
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
