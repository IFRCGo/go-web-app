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
    numericIdSelector,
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
import { createCountryColumn } from '#utils/domain/tableColumns';
import {
    type GoApiResponse,
    useRequest,
} from '#utils/restRequest';

import i18n from './i18n.json';

type SurgeResponse = GoApiResponse<'/api/v2/surge_alert/'>;
type SurgeListItem = NonNullable<SurgeResponse['results']>[number];
const now = new Date();
const nowTimestamp = now.getTime();

function getPositionString(alert: SurgeListItem) {
    if (isNotDefined(alert.molnix_id)) {
        return alert.message;
    }
    return alert.message?.split(',')[0];
}

function getMolnixKeywords(molnixTags: SurgeListItem['molnix_tags']) {
    return molnixTags
        .map((tag) => tag.name)
        .filter((tag) => !tag.startsWith('OP-'))
        .filter((tag) => !['Nosuitable', 'NotSurge', 'OpsChange'].includes(tag))
        .join(', ');
}

interface Props {
    emergencyId?: string;
}

export default function SurgeTable(props: Props) {
    const { emergencyId } = props;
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
        response: surgeResponse,
        pending: surgeResponsePending,
    } = useRequest({
        url: '/api/v2/surge_alert/',
        preserveResponse: true,
        query: {
            event: Number(emergencyId),
            limit,
            offset,

            // FIXME: this should come from the useFilterState
            ordering: 'molnix_status,-opens',
            molnix_status: [`${SURGE_ALERT_STATUS_OPEN}`, `${SURGE_ALERT_STATUS_STOOD_DOWN}`],
        },
    });

    const columns = useMemo(
        () => ([
            createDateColumn<SurgeListItem, number>(
                'opens',
                strings.surgeAlertDate,
                (item) => item.opens,
            ),
            createDateColumn<SurgeListItem, number>(
                'closes',
                strings.surgeAlertDeadline,
                (item) => item.closes,
            ),
            createStringColumn<SurgeListItem, number>(
                'duration',
                strings.surgeAlertDuration,
                (item) => {
                    if (isNotDefined(item.start) || isNotDefined(item.end)) {
                        return undefined;
                    }

                    const startDate = new Date(item.start);
                    const endDate = new Date(item.end);

                    if (startDate > endDate) {
                        return undefined;
                    }

                    const duration = getDuration(startDate, endDate);

                    return duration;
                },
                { width: 'sm' },
            ),
            createStringColumn<SurgeListItem, number>(
                'start',
                strings.surgeAlertStartDate,
                (item) => {
                    const startDate = isDefined(item.start) ? new Date(item.start) : undefined;

                    if (isDefined(startDate)) {
                        const dateStarted = startDate.getTime() < nowTimestamp
                            ? strings.emergencySurgeImmediately
                            : formatDate(startDate);

                        return dateStarted;
                    }
                    return undefined;
                },
                // NOTE: "Immediately" or a date
                { width: 'date' },
            ),
            createStringColumn<SurgeListItem, number>(
                'message',
                strings.surgeAlertPosition,
                (item) => getPositionString(item),
                { stretch: true },
            ),
            createStringColumn<SurgeListItem, number>(
                'molnix_tags',
                strings.surgeAlertKeywords,
                (item) => getMolnixKeywords(item.molnix_tags),
                { width: 'sm' },
            ),
            createStringColumn<SurgeListItem, number>(
                'atype',
                strings.surgeAlertSurgeType,
                (item) => item.atype_display,
                { width: 'xs' },
            ),
            createCountryColumn<SurgeListItem, number>(
                'country',
                strings.surgeAlertCountry,
                (item) => item.country,
                getRouteHref,
            ),
            createStringColumn<SurgeListItem, number>(
                'molnix_status',
                strings.surgeAlertStatus,
                (item) => item.molnix_status_display,
                { width: 'xs' },
            ),
        ]),
        [
            getRouteHref,
            strings.surgeAlertDate,
            strings.surgeAlertDeadline,
            strings.surgeAlertDuration,
            strings.surgeAlertStartDate,
            strings.surgeAlertPosition,
            strings.surgeAlertKeywords,
            strings.surgeAlertSurgeType,
            strings.surgeAlertCountry,
            strings.surgeAlertStatus,
            strings.emergencySurgeImmediately,
        ],
    );

    return (
        <Section
            heading={strings.surgeAlertHeading}
            description={strings.surgeAlertDescription}
            actions={(
                <Link
                    to="allSurgeAlerts"
                    withLinkIcon
                    variant="underline"
                    urlSearch={isDefined(emergencyId) ? `event=${emergencyId}` : undefined}
                >
                    {strings.surgeAlertsViewAllForCurrentEmergency}
                </Link>
            )}
            list={{
                state: filterState,
                response: surgeResponse,
                pending: surgeResponsePending,
            }}
        >
            <Table
                caption={strings.surgeAlertHeading}
                data={surgeResponse?.results}
                columns={columns}
                keySelector={numericIdSelector}
            />
        </Section>
    );
}
