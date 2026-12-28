import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    ListView,
    Section,
    TabPage,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import { isDefined } from '@togglecorp/fujs';

import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import { useRequest } from '#utils/restRequest';

import {
    EMPTY_FILTERS,
    getLatestUpdate,
    getRegionLabel,
    normalizePerformanceData,
    REGION_ORDER,
    type RegionName,
} from '../data';
import PERAnalysis from '../PERAnalysis';
import PERRatingAnalysis from '../PERRatingAnalysis';
import PERRegionFilter from '../PERRegionFilter';
import retryTemporaryFailure from '../retryTemporaryFailure';
import {
    getPerformanceCycles,
    getPerformanceRatings,
    getTotalAssessments,
    type PerformanceFilterState,
} from './dataHandler';

import i18n from './i18n.json';

function PERPerformanceDashboard() {
    const strings = useTranslation(i18n);
    const { api_region_name: regionOptions } = useGlobalEnums();
    const currentLanguage = useCurrentLanguage();
    const [activeFilters, setActiveFilters] = useState<PerformanceFilterState>(() => ({
        ...EMPTY_FILTERS,
        cycle: null,
    }));
    const {
        pending: dashboardDataPending,
        response: rawDashboardData,
        error: dashboardDataError,
    } = useRequest({
        url: '/api/v2/per-dashboard-data',
        shouldRetry: retryTemporaryFailure,
    });
    const dashboardData = useMemo(
        () => normalizePerformanceData(rawDashboardData),
        [rawDashboardData],
    );
    const lastUpdate = useMemo(
        () => getLatestUpdate(
            Object.values(dashboardData.countryAssessments)
                .flat()
                .map((entry) => entry.updatedAt),
        ),
        [dashboardData],
    );
    const cycleData = useMemo(
        () => getPerformanceCycles(dashboardData, activeFilters),
        [activeFilters, dashboardData],
    );
    const ratings = useMemo(
        () => getPerformanceRatings(dashboardData, activeFilters),
        [activeFilters, dashboardData],
    );
    const totalAssessments = useMemo(
        () => getTotalAssessments(dashboardData, activeFilters),
        [activeFilters, dashboardData],
    );

    const cycleChartData = useMemo(
        () => ({
            ...cycleData,
            cycles: cycleData.cycles.map((cycle) => ({
                ...cycle,
                cycle: resolveToString(
                    strings.performanceCycleLabel,
                    { cycleNumber: cycle.cycleNumber },
                ),
            })),
        }),
        [cycleData, strings],
    );
    const regionToggleData = useMemo(
        () => REGION_ORDER.map((name) => ({
            name,
            displayName: getRegionLabel(name, regionOptions, currentLanguage),
        })),
        [regionOptions, currentLanguage],
    );

    const updateFilter = useCallback(
        <KEY extends keyof PerformanceFilterState>(
            filterType: KEY,
            value: PerformanceFilterState[KEY],
        ): void => {
            setActiveFilters((prev) => ({
                ...prev,
                [filterType]: prev[filterType] === value ? null : value,
            }));
        },
        [setActiveFilters],
    );

    const handleCycleClick = useCallback(
        (cycle: number | undefined): void => {
            updateFilter('cycle', cycle ?? null);
        },
        [updateFilter],
    );

    const handleRegionChange = useCallback(
        (region: RegionName | null) => setActiveFilters((prev) => ({ ...prev, region })),
        [setActiveFilters],
    );

    const handleCycleFilterClear = useCallback(
        () => updateFilter('cycle', null),
        [updateFilter],
    );

    return (
        <TabPage
            pending={dashboardDataPending}
            errored={isDefined(dashboardDataError)}
            messages={{ errored: strings.performanceFetchFailedError }}
        >
            <Section
                description={strings.performanceHeaderDescription}
                lastUpdated={lastUpdate}
                withCenteredHeader
            />
            <ListView
                layout="inline"
                layoutOptions={{ align: 'center' }}
            >
                <PERRegionFilter
                    regions={regionToggleData}
                    value={activeFilters.region}
                    onChange={handleRegionChange}
                />
            </ListView>
            <ListView
                layout="block"
                spacing="xl"
                layoutOptions={{ withoutSpacingOpticalCorrection: true }}
            >
                <Card
                    heading={strings.overviewHeading}
                    description={strings.overviewDescription}
                    actions={isDefined(activeFilters.cycle) ? (
                        <Button
                            name={undefined}
                            onClick={handleCycleFilterClear}
                            variant="tertiary"
                        >
                            {strings.performanceClearFilter}
                        </Button>
                    ) : undefined}
                >
                    <PERAnalysis
                        data={cycleChartData}
                        summary={{
                            averageRating: ratings.overallRating.rating,
                            totalAssessments,
                        }}
                        onCycleClick={handleCycleClick}
                        activeCycle={activeFilters.cycle ?? undefined}
                    />
                </Card>
                <Card heading={strings.globalRatingsHeading}>
                    <PERRatingAnalysis
                        overallRating={ratings.overallRating}
                        areaData={ratings.areaData}
                        componentData={ratings.componentData}
                    />
                </Card>
            </ListView>
        </TabPage>
    );
}

export default PERPerformanceDashboard;
