import {
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createLinkColumn,
    createStringColumn,
    createTimelineColumn,
    Legend,
    Section,
    Table,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    COLOR_LIGHT_GREY,
    COLOR_PRIMARY_RED,
} from '#utils/constants';
import { getRapidResponseEventDates } from '#utils/domain/eru';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

/** An emergency, or one of the personnel deployed to it as its sub-row */
interface DeploymentRow {
    key: string;
    name: string | null | undefined;
    /** Only an emergency links to its page */
    emergencyId?: number;
    role?: string | null;
    organisation?: string | null;
    country?: {
        id: number;
        name?: string | null;
    } | null;
    startDate: Date | string | null | undefined;
    endDate: Date | string | null | undefined;
    /** The appeals of an emergency, around the deployments to it */
    contextStartDate?: Date;
    contextEndDate?: Date;
    subRows?: DeploymentRow[];
}

function deploymentRowKeySelector(row: DeploymentRow) {
    return row.key;
}

function getSubRows(row: DeploymentRow) {
    return row.subRows ?? [];
}

interface LegendOption {
    key: string;
    label: string;
    color: string;
}

const legendKeySelector = (option: LegendOption) => option.key;
const legendLabelSelector = (option: LegendOption) => option.label;
const legendColorSelector = (option: LegendOption) => option.color;

const PAGE_SIZE = 5;

function OngoingRapidResponseDeployments() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();

    const filterState = useFilterState<object>({
        filter: {},
        pageSize: PAGE_SIZE,
    });
    const {
        limit,
        offset,
    } = filterState;

    const [expandedKeys, setExpandedKeys] = useState<string[]>([]);

    const {
        pending: rapidResponsePending,
        response: rapidResponse,
    } = useRequest({
        url: '/api/v2/personnel_by_event/',
        preserveResponse: true,
        query: {
            limit,
            offset,
        },
    });

    const timelineDateRange = useMemo(() => {
        const eventDates = getRapidResponseEventDates(rapidResponse?.results);
        if (isNotDefined(eventDates?.timelineStartDate)
            || isNotDefined(eventDates?.timelineEndDate)) {
            return undefined;
        }
        return {
            start: eventDates.timelineStartDate,
            end: eventDates.timelineEndDate,
        };
    }, [rapidResponse]);

    const rows = useMemo(
        () => rapidResponse?.results?.map((event): DeploymentRow => {
            const eventDates = getRapidResponseEventDates([event]);
            return {
                key: `emergency-${event.id}`,
                name: event.name,
                emergencyId: event.id,
                startDate: eventDates?.personnelStartDate,
                endDate: eventDates?.personnelEndDate,
                contextStartDate: eventDates?.appealStartDate,
                contextEndDate: eventDates?.appealEndDate,
                subRows: event.deployments?.flatMap((deployment) => (
                    deployment.personnel.map((personnel) => ({
                        key: `personnel-${personnel.id}`,
                        name: personnel.name,
                        role: personnel.role,
                        organisation: personnel.country_from?.society_name,
                        country: deployment.country_deployed_to,
                        startDate: personnel.start_date,
                        endDate: personnel.end_date,
                    }))
                )),
            };
        }),
        [rapidResponse],
    );

    const columns = useMemo(
        () => ([
            createLinkColumn<DeploymentRow, string>(
                'name',
                strings.rapidResponseEmergency,
                (row) => row.name,
                (row) => (isDefined(row.emergencyId)
                    ? getRouteHref({
                        to: 'emergenciesLayout',
                        urlParams: { emergencyId: row.emergencyId },
                    })
                    : undefined),
                { stretch: true },
            ),
            createStringColumn<DeploymentRow, string>(
                'role',
                strings.rapidResponsePosition,
                (row) => row.role,
                {
                    width: 'sm',
                    invalidText: '',
                },
            ),
            createStringColumn<DeploymentRow, string>(
                'organisation',
                strings.rapidResponseDeployingOrganisation,
                (row) => row.organisation,
                {
                    width: 'sm',
                    invalidText: '',
                },
            ),
            createLinkColumn<DeploymentRow, string>(
                'country',
                strings.rapidResponseDeploymentCountry,
                (row) => row.country?.name,
                (row) => (isDefined(row.country)
                    ? getRouteHref({
                        to: 'countriesLayout',
                        urlParams: { countryId: row.country.id },
                    })
                    : undefined),
                {
                    width: 'sm',
                    invalidText: '',
                },
            ),
            createTimelineColumn<DeploymentRow, string>(
                'timeline',
                strings.deploymentDate,
                timelineDateRange,
                (row) => ({
                    startDate: row.startDate,
                    endDate: row.endDate,
                    contextStartDate: row.contextStartDate,
                    contextEndDate: row.contextEndDate,
                }),
                { contextLabel: strings.emergencyTimeline },
            ),
        ]),
        [
            getRouteHref,
            timelineDateRange,
            strings.rapidResponseEmergency,
            strings.rapidResponsePosition,
            strings.rapidResponseDeployingOrganisation,
            strings.rapidResponseDeploymentCountry,
            strings.deploymentDate,
            strings.emergencyTimeline,
        ],
    );

    const legendOptions = useMemo<LegendOption[]>(
        () => ([
            {
                key: 'emergency',
                label: strings.emergencyTimeline,
                color: COLOR_LIGHT_GREY,
            },
            {
                key: 'deployment',
                label: strings.deploymentDate,
                color: COLOR_PRIMARY_RED,
            },
        ]),
        [strings.emergencyTimeline, strings.deploymentDate],
    );

    return (
        <Section
            heading={strings.rapidResponseDeploymentHeading}
            actions={(
                <Link
                    to="allDeployedPersonnel"
                    withLinkIcon
                    variant="underline"
                >
                    {strings.rapidResponseViewAll}
                </Link>
            )}
            footer={(
                <Legend
                    items={legendOptions}
                    keySelector={legendKeySelector}
                    labelSelector={legendLabelSelector}
                    colorSelector={legendColorSelector}
                />
            )}
            list={{
                state: filterState,
                response: rapidResponse,
                pending: rapidResponsePending,
            }}
        >
            <Table
                caption={strings.rapidResponseDeploymentHeading}
                data={rows}
                keySelector={deploymentRowKeySelector}
                columns={columns}
                getSubRows={getSubRows}
                expandedKeys={expandedKeys}
                onExpandedKeysChange={setExpandedKeys}
            />
        </Section>
    );
}

export default OngoingRapidResponseDeployments;
