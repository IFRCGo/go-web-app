import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createActionColumn,
    createDateColumn,
    NumberDisplay,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    numericIdSelector,
    resolveToComponent,
} from '@ifrc-go/ui/utils';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    createCountryListColumn,
    createDisasterTypeColumn,
    createTitleLinkColumn,
} from '#utils/domain/tableColumns';
import type { GoApiResponse } from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import FlashUpdatesTableActions, { type Props as FlashUpdatesTableActionsProps } from './FlashUpdatesTableActions';

import i18n from './i18n.json';

type FlashUpdateResponse = GoApiResponse<'/api/v2/flash-update/'>;
type FlashUpdateListItem = NonNullable<FlashUpdateResponse['results']>[number];

// FIXME: use a separate utility
const thirtyDaysAgo = new Date();
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
thirtyDaysAgo.setHours(0, 0, 0, 0);

type TableKey = number;

function FlashUpdateTable() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<object>({
        filter: {},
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
            createDateColumn<FlashUpdateListItem, TableKey>(
                'created_at',
                strings.flashUpdateTableLastUpdate,
                (item) => item.created_at,
                { sortable: true },
            ),
            createTitleLinkColumn<FlashUpdateListItem, TableKey>(
                'title',
                strings.flashUpdateTableReport,
                (item) => item.title,
                (item) => getRouteHref({
                    to: 'flashUpdateFormDetails',
                    urlParams: { flashUpdateId: item.id },
                }),
                { sortable: true },
            ),
            createDisasterTypeColumn<FlashUpdateListItem, TableKey>(
                'hazard_type',
                strings.flashUpdateTableDisasterType,
                (item) => item.hazard_type_details.name,
            ),
            createCountryListColumn<FlashUpdateListItem, TableKey>(
                'country_district',
                strings.flashUpdateTableCountry,
                (item) => item.country_district?.map(
                    (country_district) => country_district.country_details,
                ) ?? [],
            ),
            createActionColumn<FlashUpdateListItem, TableKey, FlashUpdatesTableActionsProps>(
                'actions',
                {
                    renderer: FlashUpdatesTableActions,
                    rendererParams: (flashUpdateId) => ({ flashUpdateId }),
                },
            ),
        ]),
        [
            getRouteHref,
            strings.flashUpdateTableLastUpdate,
            strings.flashUpdateTableReport,
            strings.flashUpdateTableDisasterType,
            strings.flashUpdateTableCountry,
        ],
    );

    const {
        pending: flashUpdatePending,
        response: flashUpdateResponse,
    } = useRequest({
        url: '/api/v2/flash-update/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            ordering,
            created_at__gte: thirtyDaysAgo.toISOString(),
        },
    });

    const heading = resolveToComponent(
        strings.flashUpdateTableTitle,
        {
            numFlashUpdates: (
                <NumberDisplay
                    value={flashUpdateResponse?.count}
                />
            ),
        },
    );

    return (
        <Section
            heading={heading}
            actions={(
                <Link
                    to="allFlashUpdates"
                    variant="underline"
                    withLinkIcon
                >
                    {strings.flashUpdateTableViewAllReports}
                </Link>
            )}
            list={{
                state: filterState,
                response: flashUpdateResponse,
                pending: flashUpdatePending,
            }}
        >
            <Table
                caption={heading}
                columns={columns}
                keySelector={numericIdSelector}
                data={flashUpdateResponse?.results}
                sorting={sortState.sorting}
                onSortingChange={sortState.setSorting}
            />
        </Section>
    );
}

export default FlashUpdateTable;
