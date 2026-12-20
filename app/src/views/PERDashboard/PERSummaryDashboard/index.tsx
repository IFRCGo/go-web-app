import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Button,
    Card,
    FilterBar,
    ListView,
    Section,
    TabPage,
} from '@ifrc-go/ui/next';
import { isDefined } from '@togglecorp/fujs';

import ExportButton from '#components/next/domain/ExportButton';
import { mbtoken } from '#config';
import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import useGlobalEnums from '#hooks/domain/useGlobalEnums';
import useAlert from '#hooks/useAlert';
import {
    PER_PHASE_ACTION,
    PER_PHASE_ASSESSMENT,
    PER_PHASE_OVERVIEW,
} from '#utils/domain/per';
import { defaultMapStyle } from '#utils/map';
import { useRequest } from '#utils/restRequest';

import {
    PER_ASSESSMENT_TYPE_KEYS,
    type PERAssessmentTypeKey,
} from '../assessmentPalette';
import {
    ASSESSMENT_TYPE_COLORS,
    type DashboardFilterState,
    EMPTY_FILTERS,
    getLatestUpdate,
    getPhaseLabel,
    getRegionLabel,
    isAssessmentTypeKey,
    normalizeMapData,
    PHASE_COLORS,
    REGION_COLORS,
    REGION_ORDER,
    type RegionName,
    selectFilteredDashboard,
} from '../data';
import PERChartLegend from '../PERChartLegend';
import PERConsiderations from '../PERConsiderations';
import usePERAssessmentTypeLabels from '../PERConsiderations/usePERAssessmentTypeLabels';
import PERDonutChart from '../PERDonutChart';
import PERKPITabs from '../PERKPITabs';
import PERMap from '../PERMap';
import PERRegionFilter from '../PERRegionFilter';
import PERStackedBarChart from '../PERStackedBarChart';
import PERSummaryFilters from '../PERSummaryFilters';
import PERTreemapChart from '../PERTreemapChart';
import retryTemporaryFailure from '../retryTemporaryFailure';
import {
    getActiveKpiKey,
    getActivePhaseLabel,
    getComponentSummaryForTreemap,
    getFilteredMapData,
    getKPIData,
    getPERConsiderations,
    getPhaseCohort,
    getRecordsByAssessmentType,
    getRegionToggleCounts,
    getYearOptions,
    getYearRegionChartData,
    type SummaryKpiKey,
} from './dataHandler';
import {
    downloadDashboardWorkbook,
    getDashboardWorkbookData,
} from './export';

import i18n from './i18n.json';

type ActiveFilters = DashboardFilterState;

// NOTE: a phase cohort is named after the phase it starts at
const COHORT_START_PHASES: number[] = [PER_PHASE_OVERVIEW, PER_PHASE_ASSESSMENT, PER_PHASE_ACTION];

function considerationKeyFromChartKey(key: string): ActiveFilters['consideration'] {
    if (key === 'epi_considerations') return 'epi';
    if (key === 'climate_environmental_considerations') return 'climate';
    if (key === 'urban_considerations') return 'urban';
    return 'migration';
}

function considerationChartKey(
    consideration: ActiveFilters['consideration'],
): string | undefined {
    if (consideration === 'epi') return 'epi_considerations';
    if (consideration === 'climate') return 'climate_environmental_considerations';
    if (consideration === 'urban') return 'urban_considerations';
    if (consideration === 'migration') return 'migration_considerations';
    return undefined;
}

function isRegionName(value: string | null): value is RegionName {
    return value !== null && REGION_ORDER.includes(value as RegionName);
}

function PERSummaryDashboard() {
    const strings = useTranslation(i18n);
    const alert = useAlert();
    const {
        api_region_name: regionOptions,
        per_perphases: phaseOptions,
    } = useGlobalEnums();
    const assessmentTypeLabels = usePERAssessmentTypeLabels();
    const currentLanguage = useCurrentLanguage();
    const [activeFilters, setActiveFilters] = useState<ActiveFilters>(() => ({ ...EMPTY_FILTERS }));
    const [exporting, setExporting] = useState(false);
    const {
        pending: mapDataPending,
        response: rawMapData,
        error: mapDataError,
    } = useRequest({
        url: '/api/v2/per-map-data',
        shouldRetry: retryTemporaryFailure,
    });

    const mapData = useMemo(() => normalizeMapData(rawMapData), [rawMapData]);
    const filteredState = useMemo(
        () => selectFilteredDashboard(mapData.processes, activeFilters),
        [activeFilters, mapData.processes],
    );
    const lastUpdate = useMemo(
        () => getLatestUpdate(mapData.processes.map((process) => process.updatedAt)),
        [mapData.processes],
    );
    const kpiData = useMemo(() => getKPIData(filteredState), [filteredState]);
    const filteredMapData = useMemo(
        () => getFilteredMapData(filteredState, phaseOptions),
        [filteredState, phaseOptions],
    );
    const workbookData = useMemo(
        () => getDashboardWorkbookData(filteredState, activeFilters),
        [activeFilters, filteredState],
    );
    const regionData = useMemo(
        () => getRegionToggleCounts(mapData.processes, activeFilters),
        [activeFilters, mapData.processes],
    );
    const assessmentTypeData = useMemo(
        () => getRecordsByAssessmentType(filteredState),
        [filteredState],
    );
    const yearRegionData = useMemo(
        () => getYearRegionChartData(mapData.processes, activeFilters),
        [activeFilters, mapData.processes],
    );
    const yearOptions = getYearOptions(mapData.processes);
    const componentSummary = useMemo(
        () => getComponentSummaryForTreemap(filteredState),
        [filteredState],
    );
    const considerationData = useMemo(
        () => getPERConsiderations(filteredState),
        [filteredState],
    );

    const hasActiveFilters = Object.values(activeFilters).some((value) => value !== null);
    const activeKpiKey = getActiveKpiKey(activeFilters);

    // NOTE: `label` / `name` identify an item and are used for filtering. Only
    // `displayLabel` / `displayName` are shown, and they are translated.
    const regionToggleData = useMemo(
        () => regionData.map((item) => ({
            ...item,
            displayName: getRegionLabel(item.name, regionOptions, currentLanguage),
        })),
        [currentLanguage, regionData, regionOptions],
    );
    const regionCategories = useMemo(
        () => Object.entries(REGION_COLORS).map(([label, fillColor]) => ({
            label,
            displayLabel: getRegionLabel(label as RegionName, regionOptions, currentLanguage),
            fillColor,
        })),
        [currentLanguage, regionOptions],
    );
    const regionLegendData = useMemo(
        () => Object.entries(REGION_COLORS).map(([label, color]) => ({
            label,
            displayLabel: getRegionLabel(label as RegionName, regionOptions, currentLanguage),
            color,
        })),
        [currentLanguage, regionOptions],
    );
    const phaseLegendData = useMemo(
        () => PHASE_COLORS.map((phase) => ({
            ...phase,
            displayLabel: getPhaseLabel(phase, phaseOptions),
        })),
        [phaseOptions],
    );
    const assessmentTypeChartData = useMemo(
        () => assessmentTypeData.map((item) => ({
            ...item,
            displayLabel: assessmentTypeLabels[item.label],
        })),
        [assessmentTypeData, assessmentTypeLabels],
    );
    const assessmentTypeLegendData = useMemo(
        () => assessmentTypeData.map((item) => ({
            label: item.label,
            displayLabel: assessmentTypeLabels[item.label],
            color: ASSESSMENT_TYPE_COLORS[item.label],
        })),
        [assessmentTypeData, assessmentTypeLabels],
    );
    const phaseCohortOptions = useMemo(
        () => PHASE_COLORS
            .filter((phase) => COHORT_START_PHASES.includes(phase.phaseNumber))
            .map((phase) => ({
                key: getPhaseCohort(phase.phaseNumber),
                label: getPhaseLabel(phase, phaseOptions),
            })),
        [phaseOptions],
    );
    const assessmentTypeOptions = useMemo(
        () => PER_ASSESSMENT_TYPE_KEYS.map((key) => ({
            key,
            label: assessmentTypeLabels[key],
        })),
        [assessmentTypeLabels],
    );
    const considerationChartData = useMemo(
        () => ({
            ...considerationData,
            data: considerationData.data.map((chart) => chart.map((row) => ({
                ...row,
                displayName: getRegionLabel(row.name, regionOptions, currentLanguage),
            }))),
        }),
        [considerationData, currentLanguage, regionOptions],
    );

    const updateFilter = useCallback(
        <KEY extends keyof ActiveFilters>(
            key: KEY,
            value: ActiveFilters[KEY],
        ) => {
            setActiveFilters((prev) => ({
                ...prev,
                [key]: prev[key] === value ? null : value,
            }));
        },
        [setActiveFilters],
    );

    const handleRegionStackedClick = useCallback(
        (item: { label: string; year?: string | number | null }) => {
            if (item.year !== undefined && item.year !== null) {
                updateFilter('year', Number(item.year));
            } else if (isRegionName(item.label)) {
                updateFilter('region', item.label);
            }
        },
        [updateFilter],
    );

    const handleKpiClick = useCallback(
        (key: SummaryKpiKey): void => {
            setActiveFilters((prev) => {
                if (key === 'orientation') {
                    return {
                        ...prev,
                        phaseCohort: prev.phaseCohort === 'orientation' ? null : 'orientation',
                        minimumCycles: null,
                    };
                }
                if (key === 'assessment') {
                    return {
                        ...prev,
                        phaseCohort: prev.phaseCohort === 'assessment' ? null : 'assessment',
                        minimumCycles: null,
                    };
                }
                if (key === 'action') {
                    return {
                        ...prev,
                        phaseCohort: prev.phaseCohort === 'action' ? null : 'action',
                        minimumCycles: null,
                    };
                }
                if (key === 'completed') {
                    return {
                        ...prev,
                        phaseCohort: null,
                        minimumCycles: prev.minimumCycles === 2 ? null : 2,
                    };
                }
                return {
                    ...prev,
                    phaseCohort: null,
                    minimumCycles: null,
                };
            });
        },
        [setActiveFilters],
    );

    const handleAssessmentTypeClick = useCallback(
        (item: { label: string }) => {
            if (isAssessmentTypeKey(item.label)) {
                updateFilter('assessmentType', item.label);
            }
        },
        [updateFilter],
    );

    const handleHighPriorityComponentClick = useCallback(
        (component: {
            area: string;
            component: string | null;
        }) => {
            if (component) {
                updateFilter('highPriorityComponent', component.component);
            }
        },
        [updateFilter],
    );

    const handlePhaseClick = useCallback(
        (item: { label: string; color: string; phaseNumber: number }) => {
            const phaseCohort = getPhaseCohort(item.phaseNumber);
            setActiveFilters((prev) => ({
                ...prev,
                phaseCohort: prev.phaseCohort === phaseCohort ? null : phaseCohort,
                minimumCycles: null,
            }));
        },
        [setActiveFilters],
    );

    const handleExport = useCallback(
        async () => {
            setExporting(true);
            try {
                await downloadDashboardWorkbook(workbookData);
            } catch {
                alert.show(strings.summaryExportFailure, { variant: 'danger' });
            } finally {
                setExporting(false);
            }
        },
        [setExporting, workbookData, alert, strings],
    );
    // NOTE: each chart clears the filters it sets, shown while any of them is active
    const renderClearFilterButton = (keys: Array<keyof ActiveFilters>) => {
        if (!keys.some((key) => isDefined(activeFilters[key]))) {
            return undefined;
        }
        const handleClick = () => setActiveFilters((prev) => {
            const next = { ...prev };
            keys.forEach((key) => {
                next[key] = null;
            });
            return next;
        });
        return (
            <Button
                name={undefined}
                onClick={handleClick}
                variant="tertiary"
            >
                {strings.summaryResetFilter}
            </Button>
        );
    };

    const handleRegionChange = useCallback(
        (region: RegionName | null) => setActiveFilters((prev) => ({ ...prev, region })),
        [setActiveFilters],
    );

    const handleFiltersClear = useCallback(
        () => setActiveFilters({ ...EMPTY_FILTERS }),
        [setActiveFilters],
    );

    const handleMapCountryClick = useCallback(
        (record: { countryId: number | null }) => {
            if (isDefined(record.countryId)) {
                updateFilter('countryId', record.countryId);
            }
        },
        [updateFilter],
    );

    const handleConsiderationAssessmentTypeClick = useCallback(
        (assessmentType: PERAssessmentTypeKey) => updateFilter(
            'assessmentType',
            assessmentType,
        ),
        [updateFilter],
    );

    const handleConsiderationClick = useCallback(
        (key: string) => updateFilter(
            'consideration',
            considerationKeyFromChartKey(key),
        ),
        [updateFilter],
    );

    return (
        <TabPage
            pending={mapDataPending}
            errored={isDefined(mapDataError)}
            messages={{ errored: strings.summaryFetchFailedError }}
        >
            <Section
                description={strings.summaryHeaderDescription}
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
            <Section
                filterBar={(
                    <FilterBar
                        actions={(
                            <ExportButton
                                onClick={handleExport}
                                pendingExport={exporting}
                                totalCount={workbookData.nationalSocietyCount}
                            />
                        )}
                    >
                        <PERSummaryFilters
                            filters={activeFilters}
                            onFiltersChange={setActiveFilters}
                            phaseOptions={phaseCohortOptions}
                            assessmentTypeOptions={assessmentTypeOptions}
                            yearOptions={yearOptions}
                        />
                    </FilterBar>
                )}
                filtered={hasActiveFilters}
                onFiltersClear={handleFiltersClear}
                contentSpacing="xl"
                // NOTE: the blocks are cards, whose edges need no correction for text spacing
                layoutOptions={{ withoutSpacingOpticalCorrection: true }}
            >
                <PERKPITabs
                    kpis={kpiData}
                    activeKey={activeKpiKey}
                    onKpiClick={handleKpiClick}
                    scopeLabel={isDefined(activeFilters.region)
                        ? getRegionLabel(activeFilters.region, regionOptions, currentLanguage)
                        : undefined}
                />
                <Card
                    heading={strings.mapHeading}
                    description={strings.mapDescription}
                    actions={renderClearFilterButton(['phaseCohort', 'countryId'])}
                    footer={(
                        <PERChartLegend
                            data={phaseLegendData}
                            onClick={handlePhaseClick}
                            activeIndex={getActivePhaseLabel(activeFilters)}
                        />
                    )}
                >
                    <PERMap
                        data={filteredMapData}
                        onClick={handleMapCountryClick}
                        valueField="assessmentNumber"
                        enableClickToFilter
                        accessToken={mbtoken}
                        mapboxStyle={defaultMapStyle}
                        minRadius={4}
                        maxRadius={7}
                    />
                </Card>
                <ListView
                    layout="grid"
                    spacing="xl"
                    layoutOptions={{
                        numPreferredColumns: 2,
                        minColumnSize: 'md',
                        withoutSpacingOpticalCorrection: true,
                    }}
                >
                    <Card
                        heading={strings.assessmentTypeHeading}
                        description={strings.assessmentTypeDescription}
                        actions={renderClearFilterButton(['assessmentType'])}
                        footer={(
                            <PERChartLegend
                                data={assessmentTypeLegendData}
                                onClick={handleAssessmentTypeClick}
                                activeIndex={activeFilters.assessmentType}
                            />
                        )}
                    >
                        <PERDonutChart
                            data={assessmentTypeChartData}
                            cutout="70%"
                            tooltipEnabled
                            onClick={handleAssessmentTypeClick}
                            colors={Object.values(ASSESSMENT_TYPE_COLORS)}
                        />
                    </Card>
                    <Card
                        heading={strings.yearAndRegionHeading}
                        description={strings.yearAndRegionDescription}
                        actions={renderClearFilterButton(['region', 'year'])}
                        footer={(
                            <PERChartLegend
                                data={regionLegendData}
                                onClick={handleRegionStackedClick}
                                activeIndex={activeFilters.region}
                            />
                        )}
                    >
                        <PERStackedBarChart
                            data={yearRegionData}
                            onClick={handleRegionStackedClick}
                            categories={regionCategories}
                            tooltipEnabled
                            showDataLabels={false}
                            activeYear={activeFilters.year?.toString()}
                        />
                    </Card>
                </ListView>
                <Card
                    heading={strings.highPriorityComponentsHeading}
                    description={strings.highPriorityComponentsDescription}
                    actions={renderClearFilterButton(['highPriorityComponent'])}
                >
                    <PERTreemapChart
                        d={componentSummary}
                        activeIndex={activeFilters.highPriorityComponent}
                        onClick={handleHighPriorityComponentClick}
                    />
                </Card>
                <Card
                    heading={strings.perConsiderationsHeading}
                    description={strings.perConsiderationsDescription}
                    actions={renderClearFilterButton(['consideration', 'assessmentType'])}
                >
                    <PERConsiderations
                        data={considerationChartData}
                        onClickAssessmentType={handleConsiderationAssessmentTypeClick}
                        onClickPER={handleConsiderationClick}
                        activeIndex={activeFilters.assessmentType}
                        activePERFilter={considerationChartKey(activeFilters.consideration)}
                    />
                </Card>
            </Section>
        </TabPage>
    );
}

export default PERSummaryDashboard;
