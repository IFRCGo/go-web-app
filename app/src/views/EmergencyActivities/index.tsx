import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useOutletContext } from 'react-router-dom';
import { InformationLineIcon } from '@ifrc-go/icons';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    createActionColumn,
    createDateColumn,
    createNumberColumn,
    createStringColumn,
    Description,
    DrillDownList,
    FilterBar,
    KeyFigure,
    ListView,
    MoreInfo,
    Pagination,
    PieChart,
    Section,
    Table,
    TabPage,
} from '@ifrc-go/ui/next';
import {
    numericCountSelector,
    numericIdSelector,
    stringTitleSelector,
    sumSafe,
} from '@ifrc-go/ui/utils';
import {
    compareNumber,
    isDefined,
    isNotDefined,
    mapToList,
} from '@togglecorp/fujs';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

import ExportButton from '#components/next/domain/ExportButton';
import Link from '#components/next/Link';
import useRouteHref from '#hooks/domain/useRouteHref';
import useAlert from '#hooks/useAlert';
import useFilterState from '#hooks/useFilterState';
import useRecursiveCsvExport from '#hooks/useRecursiveCsvRequest';
import {
    createCountryColumn,
    createNameListColumn,
    createTitleColumn,
} from '#utils/domain/tableColumns';
import type { EmergencyOutletContext } from '#utils/outletContext';
import { type GoApiResponse } from '#utils/restRequest';
import { useRequest } from '#utils/restRequest';

import ActivitiesMap from './ActivitiesMap';
import ActivityActions, { type Props as ActivityActionsProps } from './ActivityActions';
import ActivityDetail from './ActivityDetail';
import Filters, { type FilterValue } from './Filters';
import useEmergencyProjectStats, { getPeopleReached } from './useEmergencyProjectStats';

import i18n from './i18n.json';

type EmergencyProjectResponse = GoApiResponse<'/api/v2/emergency-project/'>;
type EmergencyProject = NonNullable<EmergencyProjectResponse['results']>[number];

type ProjectKey = 'reporting_ns' | 'deployed_eru' | 'status' | 'country' | 'districts';
type FilterKey = ProjectKey | 'sector';
const ITEM_PER_PAGE = 10;
const MAX_ITEMS = 4;

// NOTE: shades from across the red scale, so neighbouring parts of a small pie stand apart
const summaryChartColors = [
    'var(--go-ui-color-red-90)',
    'var(--go-ui-color-red-60)',
    'var(--go-ui-color-red-30)',
    'var(--go-ui-color-red-10)',
];

function nonEmptyOrUndefined<T>(values: T[] | undefined) {
    return isDefined(values) && values.length > 0 ? values : undefined;
}

function filterEmergencyProjects(
    emergencyProjectList: EmergencyProject[],
    filters: Partial<Record<FilterKey, (number | string)[]>>,
) {
    return emergencyProjectList.filter((emergencyProject) => (
        Object.entries(filters).every(([filterKey, filterValue]) => {
            if (isNotDefined(filterValue) || filterValue.length === 0) {
                return true;
            }
            if (filterKey === 'sector') {
                const projectValue = emergencyProject.activities
                    ?.map((activity) => activity.sector) ?? undefined;
                return projectValue?.some((v) => filterValue.includes(v));
            }
            const projectValue = emergencyProject[filterKey as ProjectKey];

            if (isNotDefined(projectValue)) {
                return false;
            }

            if (Array.isArray(projectValue)) {
                return projectValue.some((v) => filterValue.includes(v));
            }

            return filterValue.includes(projectValue);
        })
    ));
}

function getAggregatedValues(values: { title: string, count: number }[]) {
    const sortedValues = [...values].sort((a, b) => compareNumber(b.count, a.count));

    if (sortedValues.length <= MAX_ITEMS) {
        return sortedValues;
    }

    const remains = sortedValues.splice(
        MAX_ITEMS - 1,
        sortedValues.length - (MAX_ITEMS - 1),
    );
    const otherCount = sumSafe(remains.map((d) => d.count));
    if (isDefined(otherCount) && otherCount > 0) {
        sortedValues.push({
            title: 'Others',
            count: otherCount,
        });
    }

    return sortedValues;
}
// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);
    const getRouteHref = useRouteHref();

    const { emergencyResponse } = useOutletContext<EmergencyOutletContext>();

    const {
        rawFilter,
        filter: filters,
        setFilter: setFilters,
        resetFilter,
        page: activePage,
        setPage: setActivePage,
        filtered: isFiltered,
        limit,
        offset,
    } = useFilterState<FilterValue>({
        filter: {
            reporting_ns: [],
            deployed_eru: [],
            sector: [],
            status: [],
            country: [],
            districts: [],
        },
        pageSize: ITEM_PER_PAGE,
    });

    const {
        response: emergencyProjectListResponse,
        pending: emergencyProjectListResponsePending,
    } = useRequest({
        url: '/api/v2/emergency-project/',
        preserveResponse: true,
        skip: (isNotDefined(emergencyResponse?.id)),
        query: isDefined(emergencyResponse) ? {
            event: [emergencyResponse.id],
            limit: 9999,
        } : undefined,
    });

    const filteredProjectList = filterEmergencyProjects(
        emergencyProjectListResponse?.results ?? [],
        filters,
    );

    const {
        emergencyProjectCountByDistrict,
        emergencyProjectCountListBySector,
        emergencyProjectCountListByStatus,
        peopleReached,
        sectorGroupedEmergencyProjects,
        uniqueEruCount,
        uniqueNsCount,
        uniqueSectorCount,
    } = useEmergencyProjectStats(
        emergencyProjectListResponse?.results,
        filteredProjectList,
    );

    const columns = useMemo(
        () => ([
            createStringColumn<EmergencyProject, number>(
                'national_society_eru',
                strings.emergencyProjectNationalSociety,
                (item) => (
                    item.activity_lead === 'deployed_eru'
                        ? item.deployed_eru_details
                            ?.eru_owner_details
                            ?.national_society_country_details
                            ?.society_name
                        : item.reporting_ns_details?.society_name
                ),
                { width: 'sm' },
            ),
            createTitleColumn<EmergencyProject, number>(
                'title',
                strings.emergencyProjectTitle,
                (item) => item.title,
            ),
            createDateColumn<EmergencyProject, number>(
                'start_date',
                strings.emergencyProjectStartDate,
                (item) => item.start_date,
            ),
            createCountryColumn<EmergencyProject, number>(
                'country',
                strings.emergencyProjectCountry,
                (item) => item.country_details,
                getRouteHref,
            ),
            createNameListColumn<EmergencyProject, number>(
                'districts',
                strings.emergencyProjectDistrict,
                (item) => item.districts_details,
            ),
            createStringColumn<EmergencyProject, number>(
                'status',
                strings.emergencyProjectStatus,
                (item) => item.status_display,
                { width: 'xs' },
            ),
            createNumberColumn<EmergencyProject, number>(
                'people_reached',
                strings.emergencyProjectBeneficiaries,
                (item) => getPeopleReached(item),
                {
                    info: strings.emergencyProjectPeopleReached,
                },
            ),
            createActionColumn<EmergencyProject, number, ActivityActionsProps>(
                'actions',
                {
                    renderer: ActivityActions,
                    rendererParams: (activityId) => ({ activityId }),
                },
            ),
        ]),
        [
            strings.emergencyProjectNationalSociety,
            strings.emergencyProjectTitle,
            strings.emergencyProjectStartDate,
            strings.emergencyProjectCountry,
            strings.emergencyProjectDistrict,
            strings.emergencyProjectStatus,
            strings.emergencyProjectBeneficiaries,
            strings.emergencyProjectPeopleReached,
            getRouteHref,
        ],
    );

    const aggregatedProjectCountListBySector = useMemo(() => (
        getAggregatedValues(emergencyProjectCountListBySector)
    ), [emergencyProjectCountListBySector]);

    const aggregatedProjectCountListByStatus = useMemo(() => (
        getAggregatedValues(emergencyProjectCountListByStatus)
    ), [emergencyProjectCountListByStatus]);

    const paginatedEmergencyProjectList = useMemo(() => (
        filteredProjectList.slice(offset, offset + limit)
    ), [filteredProjectList, offset, limit]);

    const sectorGroupedEmergencyProjectList = useMemo(() => (
        mapToList(
            sectorGroupedEmergencyProjects,
            (value, key) => ({
                sector: key,
                projects: value.projects,
                sectorDetails: value.sectorDetails,
            }),
        )
    ), [sectorGroupedEmergencyProjects]);

    const noActivitiesBySector = (isNotDefined(sectorGroupedEmergencyProjectList)
        || (isDefined(sectorGroupedEmergencyProjectList)
            && (sectorGroupedEmergencyProjectList.length < 1)));

    const [activeSector, setActiveSector] = useState<string>();
    // NOTE: a sector the filters leave out closes, so the list comes back
    const openSector = sectorGroupedEmergencyProjectList.find(
        (sectorGroupedProject) => sectorGroupedProject.sector === activeSector,
    );
    const shownSectorList = isDefined(openSector)
        ? [openSector]
        : sectorGroupedEmergencyProjectList;
    const handleSectorBack = useCallback(
        () => setActiveSector(undefined),
        [setActiveSector],
    );
    const maxSectorProjectCount = Math.max(
        0,
        ...sectorGroupedEmergencyProjectList.map(
            (sectorGroupedProject) => sectorGroupedProject.projects.length,
        ),
    );

    const alert = useAlert();
    const [
        pendingExport,
        progress,
        triggerExportStart,
    ] = useRecursiveCsvExport({
        // NOTE: the activity filters take several values as repeated parameters
        listParamFormat: 'repeated',
        onFailure: () => {
            alert.show(
                strings.failedToCreateExport,
                { variant: 'danger' },
            );
        },
        onSuccess: (data) => {
            const unparseData = Papa.unparse(data);
            const blob = new Blob(
                [unparseData],
                { type: 'text/csv' },
            );
            saveAs(blob, 'emergency-activities.csv');
        },
    });

    // NOTE: the export takes the filters the server knows, so it holds what the table shows
    // FIXME(frozenhelium): filter the export by province once the API takes `districts`
    const exportFilters = useMemo(
        () => ({
            reporting_ns: nonEmptyOrUndefined(filters.reporting_ns),
            deployed_eru: nonEmptyOrUndefined(filters.deployed_eru),
            sector: nonEmptyOrUndefined(filters.sector),
            status: nonEmptyOrUndefined(filters.status),
            country: nonEmptyOrUndefined(filters.country),
        }),
        [filters],
    );
    const exportCount = filterEmergencyProjects(
        emergencyProjectListResponse?.results ?? [],
        exportFilters,
    ).length;

    const handleExportClick = useCallback(
        () => {
            if (exportCount === 0 || !emergencyResponse) {
                return;
            }
            triggerExportStart(
                '/api/v2/emergency-project/',
                exportCount,
                {
                    event: [emergencyResponse.id],
                    ...exportFilters,
                },
            );
        },
        [exportCount, emergencyResponse, triggerExportStart, exportFilters],
    );

    return (
        <TabPage
            actions={(
                <Link
                    variant="secondary"
                    to="newThreeWActivity"
                    withLinkIcon
                >
                    {strings.addThreeWActivity}
                </Link>
            )}
        >
            <Section
                footer={(
                    <Description
                        variant="light"
                        textSize="sm"
                        icon={<InformationLineIcon />}
                    >
                        {strings.chartDescription}
                    </Description>
                )}
                pending={emergencyProjectListResponsePending}
            >
                <ListView
                    layout="grid"
                    spacing="sm"
                    layoutOptions={{
                        columnProportions: [1, 1, 1],
                        minColumnSize: 'md',
                        withoutSpacingOpticalCorrection: true,
                    }}
                >
                    <Card
                        layout="grid"
                        layoutOptions={{
                            columnProportions: [1, 1],
                            minColumnSize: 'xs',
                        }}
                    >
                        <KeyFigure
                            value={(uniqueNsCount + uniqueEruCount)}
                            label={strings.uniqueEruAndNationalSocietyCount}
                            textSize="xl"
                        />
                        <KeyFigure
                            value={peopleReached}
                            format="compact"
                            label={strings.peopleInNeedReached}
                            info={(
                                <MoreInfo heading={strings.peopleInNeedReached}>
                                    {strings.peopleReachedTooltip}
                                </MoreInfo>
                            )}
                            textSize="xl"
                        />
                    </Card>
                    <Card
                        layout="grid"
                        layoutOptions={{
                            columnProportions: [2, 3],
                            minColumnSize: 'xs',
                        }}
                    >
                        <KeyFigure
                            value={uniqueSectorCount}
                            label={strings.uniqueSectorCount}
                            textSize="xl"
                        />
                        <PieChart
                            ariaLabel={strings.activitiesBySector}
                            data={aggregatedProjectCountListBySector}
                            valueSelector={numericCountSelector}
                            labelSelector={stringTitleSelector}
                            keySelector={stringTitleSelector}
                            colors={summaryChartColors}
                            size="sm"
                        />
                    </Card>
                    <Card
                        layout="grid"
                        layoutOptions={{
                            columnProportions: [2, 3],
                            minColumnSize: 'xs',
                        }}
                    >
                        <KeyFigure
                            value={emergencyProjectListResponse?.count}
                            label={strings.totalActivities}
                            textSize="xl"
                        />
                        <PieChart
                            ariaLabel={strings.activitiesByStatus}
                            data={aggregatedProjectCountListByStatus}
                            valueSelector={numericCountSelector}
                            labelSelector={stringTitleSelector}
                            keySelector={stringTitleSelector}
                            colors={summaryChartColors}
                            size="sm"
                        />
                    </Card>
                </ListView>
            </Section>
            <Section
                heading={strings.responseActivities}
                filterBar={(
                    <FilterBar
                        actions={(
                            <ExportButton
                                onClick={handleExportClick}
                                progress={progress}
                                pendingExport={pendingExport}
                                totalCount={exportCount}
                            />
                        )}
                    >
                        <Filters
                            value={rawFilter}
                            onChange={setFilters}
                        />
                    </FilterBar>
                )}
                filtered={isFiltered}
                onFiltersClear={resetFilter}
                footerActions={(
                    <Pagination
                        activePage={activePage}
                        onActivePageChange={setActivePage}
                        numItems={filteredProjectList.length}
                        numItemsPerPage={ITEM_PER_PAGE}
                    />
                )}
            >
                <ActivitiesMap
                    emergencyProjectCountByDistrict={emergencyProjectCountByDistrict}
                    sidebarContent={(
                        <Card
                            // NOTE: an open sector names the panel itself, with its way back
                            heading={isDefined(openSector) ? undefined : strings.activitiesBySector}
                            empty={noActivitiesBySector}
                            messages={{ empty: strings.dataNotAvailable }}
                            withScrollableContent
                        >
                            {/* FIXME: use List, add pending, filtered state */}
                            <DrillDownList>
                                {shownSectorList.map((sectorGroupedProject) => (
                                    <ActivityDetail
                                        key={sectorGroupedProject.sector}
                                        name={sectorGroupedProject.sector}
                                        sectorDetails={sectorGroupedProject.sectorDetails}
                                        projects={sectorGroupedProject.projects}
                                        maxProjectCount={maxSectorProjectCount}
                                        open={sectorGroupedProject === openSector}
                                        onOpen={setActiveSector}
                                        onBack={handleSectorBack}
                                    />
                                ))}
                            </DrillDownList>
                        </Card>
                    )}
                />
                <Table
                    caption={strings.responseActivities}
                    filtered={isFiltered}
                    pending={emergencyProjectListResponsePending}
                    data={paginatedEmergencyProjectList}
                    columns={columns}
                    keySelector={numericIdSelector}
                />
            </Section>
        </TabPage>
    );
}

Component.displayName = 'EmergencyActivities';
