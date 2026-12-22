import { useMemo } from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createDateColumn,
    createStringColumn,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    formatDate,
    getDuration,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    SURGE_ALERT_STATUS_OPEN,
    SURGE_ALERT_STATUS_STOOD_DOWN,
} from '#utils/constants';
import {
    createCountryColumn,
    createEventColumn,
} from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type GetSurgeAlertResponse = GoApiResponse<'/api/v2/surge_alert/'>;
type SurgeAlertListItem = NonNullable<GetSurgeAlertResponse['results']>[number];

const surgeAlertKeySelector = (item: SurgeAlertListItem) => item.id;

const today = new Date();
const todayTimestamp = today.getTime();

// If alert comes from Molnix, only show first part of message as position.
function getPositionString(alert: SurgeAlertListItem) {
    if (isNotDefined(alert.molnix_id)) {
        return alert.message;
    }
    return alert.message?.split(',')[0];
}

function getMolnixKeywords(molnixTags: SurgeAlertListItem['molnix_tags']) {
    const filtered = molnixTags.filter((tag) => {
        if (tag.name.startsWith('OP-')) {
            return false;
        }
        return true;
    });
    return filtered.map((tag) => tag.name).join(', ');
}

function ActiveRapidResponseAlertsTable() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();
    const filterState = useFilterState<object>({
        filter: {},
        pageSize: 5,
    });
    const {
        limit,
        offset,
    } = filterState;

    const {
        pending: surgeAlertsPending,
        response: surgeAlertsResponse,
    } = useRequest({
        url: '/api/v2/surge_alert/',
        preserveResponse: true,
        query: {
            limit,
            offset,

            // FIXME: this should come from the useFilterState
            ordering: 'molnix_status,-opens',
            molnix_status: [`${SURGE_ALERT_STATUS_OPEN}`, `${SURGE_ALERT_STATUS_STOOD_DOWN}`],
        },
    });

    const columns = useMemo(() => ([
        createDateColumn<SurgeAlertListItem, number>(
            'opens',
            strings.surgeAlertsTableAlertDate,
            (surgeAlert) => surgeAlert.opens,
        ),
        createStringColumn<SurgeAlertListItem, number>(
            'duration',
            strings.surgeAlertsTableDuration,
            (surgeAlert) => {
                if (isNotDefined(surgeAlert.start) || isNotDefined(surgeAlert.end)) {
                    return undefined;
                }

                const startDate = new Date(surgeAlert.start);
                const endDate = new Date(surgeAlert.end);
                const duration = getDuration(startDate, endDate);

                return duration;
            },
            { width: 'xs' },
        ),
        createStringColumn<SurgeAlertListItem, number>(
            'start',
            strings.surgeAlertsTableStartDate,
            (surgeAlert) => {
                const startDate = isDefined(surgeAlert.start)
                    ? new Date(surgeAlert.start) : undefined;

                if (isDefined(startDate)) {
                    const dateStarted = startDate.getTime() < todayTimestamp
                        ? strings.surgeAlertImmediately
                        : formatDate(startDate);

                    return dateStarted;
                }
                return undefined;
            },
            { width: 'xs' },
        ),
        createStringColumn<SurgeAlertListItem, number>(
            'message',
            strings.surgeAlertsTablePosition,
            (surgeAlert) => getPositionString(surgeAlert),
            { stretch: true },
        ),
        createStringColumn<SurgeAlertListItem, number>(
            'molnix_tags',
            strings.surgeAlertsTableKeywords,
            (surgeAlert) => getMolnixKeywords(surgeAlert.molnix_tags),
            { width: 'md' },
        ),
        createEventColumn<SurgeAlertListItem, number>(
            'event',
            strings.surgeAlertsTableEmergency,
            (surgeAlert) => surgeAlert.event?.name,
            (surgeAlert) => surgeAlert.event?.id,
            getRouteHref,
        ),
        createCountryColumn<SurgeAlertListItem, number>(
            'country',
            strings.surgeAlertsTableCountry,
            (surgeAlert) => surgeAlert.country,
            getRouteHref,
        ),
        createStringColumn<SurgeAlertListItem, number>(
            'molnix_status',
            strings.surgeAlertsTableStatus,
            (surgeAlert) => surgeAlert.molnix_status_display,
            { width: 'xs' },
        ),
    ]), [
        getRouteHref,
        strings.surgeAlertImmediately,
        strings.surgeAlertsTableAlertDate,
        strings.surgeAlertsTableDuration,
        strings.surgeAlertsTableStartDate,
        strings.surgeAlertsTablePosition,
        strings.surgeAlertsTableKeywords,
        strings.surgeAlertsTableEmergency,
        strings.surgeAlertsTableCountry,
        strings.surgeAlertsTableStatus,
    ]);

    return (
        <Section
            heading={strings.surgeAlertsTableHeading}
            description={strings.surgeAlertsTableHeaderDescription}
            actions={(
                <Link
                    to="allSurgeAlerts"
                    variant="underline"
                    withLinkIcon
                >
                    {strings.surgeAlertsViewAll}
                </Link>
            )}
            list={{
                state: filterState,
                response: surgeAlertsResponse,
                pending: surgeAlertsPending,
            }}
        >
            <Table
                caption={strings.surgeAlertsTableHeading}
                columns={columns}
                keySelector={surgeAlertKeySelector}
                data={surgeAlertsResponse?.results}
            />
        </Section>
    );
}

export default ActiveRapidResponseAlertsTable;
