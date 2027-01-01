import {
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    createLinkColumn,
    createStringColumn,
    createTimelineColumn,
    FilterBar,
    Legend,
    Pagination,
    Section,
    SelectInput,
    Table,
} from '@ifrc-go/ui/next';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import Link from '#components/next/Link';
import { type components } from '#generated/types';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useRouteHref from '#hooks/domain/useRouteHref';
import useFilterState from '#hooks/useFilterState';
import {
    COLOR_LIGHT_GREY,
    COLOR_PRIMARY_RED,
} from '#utils/constants';
import { getEruEventDates } from '#utils/domain/eru';
import { useRequest } from '#utils/restRequest';

import i18n from './i18n.json';

type DeploymentsEruTypeEnum = components<'read'>['schemas']['DeploymentsEruTypeEnum'];

/** An emergency, or one of the ERUs deployed to it as its sub-row */
interface DeploymentRow {
    key: string;
    name: string | null | undefined;
    /** Only an emergency links to its page */
    emergencyId?: number;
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

const emergencyResponseUnitTypeKeySelector = (item: DeploymentsEruTypeEnum) => item.key;
const emergencyResponseUnitTypeLabelSelector = (item: DeploymentsEruTypeEnum) => item.value ?? '?';

const PAGE_SIZE = 5;

interface LegendOption {
    key: string;
    label: string;
    color: string;
}

const legendKeySelector = (option: LegendOption) => option.key;
const legendLabelSelector = (option: LegendOption) => option.label;
const legendColorSelector = (option: LegendOption) => option.color;

function OngoingEruDeployments() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();

    const {
        page,
        setPage,
        limit,
        offset,
        filter,
        rawFilter,
        filtered,
        setFilterField,
        resetFilter,
    } = useFilterState<{type? : DeploymentsEruTypeEnum['key']}>({
        filter: {},
        pageSize: PAGE_SIZE,
    });

    const {
        deployments_eru_type: eruTypes,
    } = useGlobalEnums();

    const [expandedKeys, setExpandedKeys] = useState<string[]>([]);

    const {
        pending: deployedEruResponsePending,
        response: deployedEruResponse,
    } = useRequest({
        url: '/api/v2/deployed_eru_by_event/',
        preserveResponse: true,
        query: {
            limit,
            offset,
            eru_type: isDefined(filter.type) ? filter.type : undefined,
        },
    });

    const timelineDateRange = useMemo(() => {
        const eventDates = getEruEventDates(deployedEruResponse?.results);
        if (isNotDefined(eventDates?.timelineStartDate)
            || isNotDefined(eventDates?.timelineEndDate)) {
            return undefined;
        }
        return {
            start: eventDates.timelineStartDate,
            end: eventDates.timelineEndDate,
        };
    }, [deployedEruResponse]);

    const rows = useMemo(
        () => deployedEruResponse?.results?.map((event): DeploymentRow => {
            const eventDates = getEruEventDates([event]);
            return {
                key: `emergency-${event.id}`,
                name: event.name,
                emergencyId: event.id,
                startDate: eventDates?.eruStartDate,
                endDate: eventDates?.eruEndDate,
                contextStartDate: eventDates?.appealStartDate,
                contextEndDate: eventDates?.appealEndDate,
                subRows: event.active_erus?.map((eru) => ({
                    key: `eru-${eru.id}`,
                    name: eru.type_display,
                    organisation: eru.eru_owner_details
                        ?.national_society_country_details?.society_name,
                    country: eru.deployed_to,
                    startDate: eru.start_date,
                    endDate: eru.end_date,
                })),
            };
        }),
        [deployedEruResponse],
    );

    const columns = useMemo(
        () => ([
            createLinkColumn<DeploymentRow, string>(
                'name',
                strings.eruEmergency,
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
                'organisation',
                strings.eruOrganisation,
                (row) => row.organisation,
                {
                    width: 'sm',
                    invalidText: '',
                },
            ),
            createLinkColumn<DeploymentRow, string>(
                'country',
                strings.eruDeploymentCountry,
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
                strings.eruDeploymentTimeline,
                timelineDateRange,
                (row) => ({
                    startDate: row.startDate,
                    endDate: row.endDate,
                    contextStartDate: row.contextStartDate,
                    contextEndDate: row.contextEndDate,
                }),
                { contextLabel: strings.eruEmergencyTimeline },
            ),
        ]),
        [
            getRouteHref,
            timelineDateRange,
            strings.eruEmergency,
            strings.eruOrganisation,
            strings.eruDeploymentCountry,
            strings.eruDeploymentTimeline,
            strings.eruEmergencyTimeline,
        ],
    );

    const legendOptions = useMemo<LegendOption[]>(
        () => ([
            {
                key: 'emergency',
                label: strings.eruEmergencyTimeline,
                color: COLOR_LIGHT_GREY,
            },
            {
                key: 'deployment',
                label: strings.eruDeploymentTimeline,
                color: COLOR_PRIMARY_RED,
            },
        ]),
        [strings],
    );

    return (
        <Section
            heading={strings.eruHeading}
            actions={(
                <Link
                    to="allDeployedEmergencyResponseUnits"
                    withLinkIcon
                    variant="underline"
                >
                    {strings.eruViewAll}
                </Link>
            )}
            // NOTE: the table shows its own loading and empty messages, so the
            // filtered state goes to the filter bar only
            filterBar={(
                <FilterBar
                    filtered={filtered}
                    onClear={resetFilter}
                >
                    <SelectInput
                        label={strings.eruTypes}
                        name="type"
                        value={rawFilter.type}
                        onChange={setFilterField}
                        keySelector={emergencyResponseUnitTypeKeySelector}
                        labelSelector={emergencyResponseUnitTypeLabelSelector}
                        options={eruTypes}
                    />
                </FilterBar>
            )}
            footer={(
                <Legend
                    items={legendOptions}
                    keySelector={legendKeySelector}
                    labelSelector={legendLabelSelector}
                    colorSelector={legendColorSelector}
                />
            )}
            footerActions={(
                <Pagination
                    activePage={page}
                    numItems={deployedEruResponse?.count ?? 0}
                    numItemsPerPage={limit}
                    onActivePageChange={setPage}
                />
            )}
        >
            <Table
                caption={strings.eruHeading}
                pending={deployedEruResponsePending}
                filtered={filtered}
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

export default OngoingEruDeployments;
