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

import Page from '#components/next/Page';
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
type TableKey = number;

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const filterState = useFilterState<object>({
        filter: {},
        pageSize: 15,
    });
    const {
        sortState,
        ordering,
        limit,
        offset,
    } = filterState;
    const getRouteHref = useRouteHref();

    const columns = useMemo(
        () => ([
            createDateColumn<FlashUpdateListItem, TableKey>(
                'created_at',
                strings.allFlashUpdatesLastUpdate,
                (item) => item.created_at,
                { sortable: true },
            ),
            createTitleLinkColumn<FlashUpdateListItem, TableKey>(
                'title',
                strings.allFlashUpdatesReport,
                (item) => item.title,
                (item) => getRouteHref({
                    to: 'flashUpdateFormDetails',
                    urlParams: { flashUpdateId: item.id },
                }),
                { sortable: true },
            ),
            createDisasterTypeColumn<FlashUpdateListItem, TableKey>(
                'hazard_type',
                strings.allFlashUpdatesDisasterType,
                (item) => item.hazard_type_details.name,
                { sortable: true },
            ),
            createCountryListColumn<FlashUpdateListItem, TableKey>(
                'country_district',
                strings.allFlashUpdatesCountry,
                (item) => item.country_district?.map(
                    (countryDistrict) => countryDistrict.country_details,
                ),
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
            strings.allFlashUpdatesLastUpdate,
            strings.allFlashUpdatesReport,
            strings.allFlashUpdatesDisasterType,
            strings.allFlashUpdatesCountry,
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
        },
    });

    const heading = resolveToComponent(
        strings.allFlashUpdatesHeading,
        { numFlashUpdates: <NumberDisplay value={flashUpdateResponse?.count} /> },
    );

    return (
        <Page
            title={strings.allFlashUpdatesTitle}
            heading={heading}
        >
            <Section
                list={{
                    state: filterState,
                    response: flashUpdateResponse,
                    pending: flashUpdatePending,
                }}
            >
                <Table
                    caption={strings.allFlashUpdatesTitle}
                    columns={columns}
                    keySelector={numericIdSelector}
                    data={flashUpdateResponse?.results}
                    sorting={sortState.sorting}
                    onSortingChange={sortState.setSorting}
                />
            </Section>
        </Page>
    );
}

Component.displayName = 'AllFlashUpdates';
