import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createLinkColumn,
    createStringColumn,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import { numericIdSelector } from '@ifrc-go/ui/utils';
import {
    isDefined,
    listToMap,
} from '@togglecorp/fujs';

import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import { EAP_TYPE_FULL } from '#utils/constants';
import {
    createBudgetColumn,
    createCountryColumn,
    createDisasterTypeColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    type GoApiUrlQuery,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type EapResponse = GoApiResponse<'/api/v2/active-eap/'>;
type EapQueryParams = GoApiUrlQuery<'/api/v2/active-eap/'>;
type EapListItem = NonNullable<EapResponse['results']>[number];
type Key = EapListItem['id'];

const PAGE_SIZE = 10;

function EapTable() {
    const strings = useTranslation(i18n);
    const { eap_eap_status: eapStatusOptions } = useGlobalEnums();

    const filterState = useFilterState<{ status?: number }>({
        filter: {},
        pageSize: PAGE_SIZE,
    });
    const {
        limit,
        offset,
    } = filterState;

    const query = useMemo<EapQueryParams>(
        () => ({
            limit,
            offset,
        }),
        [limit, offset],
    );

    const {
        pending,
        response,
    } = useRequest({
        url: '/api/v2/active-eap/',
        preserveResponse: true,
        query,
    });

    const getRouteHref = useRouteHref();

    const eapStatusMap = useMemo(
        () => listToMap(
            eapStatusOptions ?? [],
            (status) => status.key,
            (status) => status.value,
        ),
        [eapStatusOptions],
    );

    const columns = useMemo(
        () => ([
            createDateColumn<EapListItem, Key>(
                'approved_at',
                strings.eapTableDate,
                (item) => item.approved_at,
            ),
            // NOTE: only a Full EAP has a summary to link to
            // TODO: open the summary in a new tab, which the link column cannot do yet
            createLinkColumn<EapListItem, Key>(
                'name',
                strings.eapTableName,
                (item) => [item.country_details?.name, item.disaster_type_details?.name]
                    .filter(isDefined)
                    .join(' – '),
                (item) => (item.eap_type === EAP_TYPE_FULL
                    ? getRouteHref({
                        to: 'eapSummaryExport',
                        urlParams: { eapId: item.id },
                    })
                    : undefined),
                { stretch: true },
            ),
            createStringColumn<EapListItem, Key>(
                'status',
                strings.eapTableStatus,
                (item) => (isDefined(item.status) ? eapStatusMap?.[item.status] : undefined),
            ),
            createCountryColumn<EapListItem, Key>(
                'country',
                strings.eapTableCountry,
                (item) => item.country_details,
                getRouteHref,
            ),
            createDisasterTypeColumn<EapListItem, Key>(
                'disaster_type',
                strings.eapTableDisasterType,
                (item) => item.disaster_type_details?.name,
            ),
            createBudgetColumn<EapListItem, Key>(
                'requirement_cost',
                strings.eapTableRequirements,
                (item) => item.requirement_cost,
            ),
        ]),
        [
            eapStatusMap,
            getRouteHref,
            strings.eapTableDate,
            strings.eapTableName,
            strings.eapTableStatus,
            strings.eapTableCountry,
            strings.eapTableDisasterType,
            strings.eapTableRequirements,
        ],
    );

    return (
        <Section
            heading={strings.eapTableHeading}
            list={{
                state: filterState,
                response,
                pending,
            }}
        >
            <Table
                caption={strings.eapTableHeading}
                columns={columns}
                keySelector={numericIdSelector}
                data={response?.results}
            />
        </Section>
    );
}

export default EapTable;
