import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import {
    PER_ASSESSMENT_TYPE_COLORS,
    PER_ASSESSMENT_TYPE_KEYS,
    PER_CONSIDERATION_GAUGE_COLOR,
    PER_INACTIVE_COLOR,
    type PERAssessmentTypeKey,
} from '../assessmentPalette';
import PERChartLegend from '../PERChartLegend';
import PERGaugeChart from '../PERGaugeChart';
import PERStackedHorizontalBarChart from '../PERStackedHorizontalBarChart';
import environmentIcon from './assets/environment.png';
import epidemicIcon from './assets/epidemic.png';
import migrationIcon from './assets/migration.png';
import urbanIcon from './assets/urban.png';
import usePERAssessmentTypeLabels from './usePERAssessmentTypeLabels';

import i18n from './i18n.json';

interface PercentageData {
    epiPercentage: number;
    climatePercentage: number;
    urbanPercentage: number;
    migrationPercentage: number;
}

interface TotalsData {
    totalAssessments: number;
    totalEpiConsiderations: number;
    totalClimateConsiderations: number;
    totalUrbanConsiderations: number;
    totalMigrationConsiderations: number;
}

interface ChartDataItem {
    name: string;
    SelfAssessment: number;
    Simulation: number;
    PostOperational: number;
    Operational: number;
    [key: string]: string | number;
}

type ChartData = ChartDataItem[];

interface Props {
    data: {
        percentages: PercentageData;
        totals: TotalsData;
        data: ChartData[];
    };
    /** Key of the active assessment type */
    activeIndex: PERAssessmentTypeKey | null;
    onClickAssessmentType: (assessmentType: PERAssessmentTypeKey) => void;
    onClickPER: (key: string) => void;
    activePERFilter?: string;
}

const CONSIDERATION_KEYS = [
    'epi_considerations',
    'climate_environmental_considerations',
    'urban_considerations',
    'migration_considerations',
];

const CONSIDERATION_ICONS = [
    epidemicIcon,
    environmentIcon,
    urbanIcon,
    migrationIcon,
];

const CONSIDERATION_SINCE_YEARS = [2018, 2021, 2021, 2023];

function getGlobalMaxValue(allData: ChartData[]): number {
    return Math.max(
        ...allData
            .flat()
            .map((item) => (
                item.SelfAssessment
                + item.Simulation
                + item.PostOperational
                + item.Operational
            )),
    );
}

function PERConsiderations({
    data,
    activeIndex,
    onClickAssessmentType,
    onClickPER,
    activePERFilter,
}: Props) {
    const strings = useTranslation(i18n);

    const assessmentTypeLabels = usePERAssessmentTypeLabels();
    // NOTE: `label` is the stable key that is used for filtering, `displayLabel` is translated
    const assessmentTypeOptions = useMemo(
        () => PER_ASSESSMENT_TYPE_KEYS.map((assessmentType) => ({
            label: assessmentType,
            displayLabel: assessmentTypeLabels[assessmentType],
            color: PER_ASSESSMENT_TYPE_COLORS[assessmentType],
        })),
        [assessmentTypeLabels],
    );

    const percentages = [
        data.percentages.epiPercentage,
        data.percentages.climatePercentage,
        data.percentages.urbanPercentage,
        data.percentages.migrationPercentage,
    ];

    const counts = [
        data.totals.totalEpiConsiderations,
        data.totals.totalClimateConsiderations,
        data.totals.totalUrbanConsiderations,
        data.totals.totalMigrationConsiderations,
    ];

    const labels = [
        strings.considerationEpiReady,
        strings.considerationClimateReady,
        strings.considerationUrbanReady,
        strings.considerationMigrationReady,
    ];

    const globalMaxValue = getGlobalMaxValue(data.data);

    const handleLegendClick = useCallback(
        (item: { label: PERAssessmentTypeKey }) => onClickAssessmentType(item.label),
        [onClickAssessmentType],
    );

    return (
        <ListView layout="block">
            <ListView
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 4,
                    minColumnSize: 'sm',
                }}
            >
                {data.data.map((chartData, index) => {
                    const considerationKey = CONSIDERATION_KEYS[index];
                    const label = labels[index];
                    if (isNotDefined(considerationKey) || isNotDefined(label)) {
                        return null;
                    }
                    // NOTE: only dimmed while another consideration is the active filter
                    const isInactive = isDefined(activePERFilter)
                        && considerationKey !== activePERFilter;

                    return (
                        <ListView
                            key={considerationKey}
                            layout="block"
                        >
                            <PERGaugeChart
                                name={considerationKey}
                                title={resolveToString(
                                    strings.considerationTitleTemplate,
                                    { type: label },
                                )}
                                subtitle={resolveToString(
                                    strings.considerationSinceYear,
                                    { year: CONSIDERATION_SINCE_YEARS[index] },
                                )}
                                percentage={percentages[index] ?? 0}
                                count={counts[index]}
                                icon={CONSIDERATION_ICONS[index]}
                                label={label}
                                gaugeColor={isInactive
                                    ? PER_INACTIVE_COLOR
                                    : PER_CONSIDERATION_GAUGE_COLOR}
                                transitionSpeed={750}
                                onClick={onClickPER}
                                active={considerationKey === activePERFilter}
                            />
                            <ListView
                                layout="block"
                                spacing="none"
                            >
                                <Text
                                    variant="light"
                                    textSize="sm"
                                >
                                    {strings.considerationByRegionTypeLabel}
                                </Text>
                                <PERStackedHorizontalBarChart
                                    data={chartData}
                                    maxValue={globalMaxValue}
                                    transitionSpeed={1000}
                                    inactive={isInactive}
                                />
                            </ListView>
                        </ListView>
                    );
                })}
            </ListView>
            <PERChartLegend
                data={assessmentTypeOptions}
                activeIndex={activeIndex}
                onClick={handleLegendClick}
            />
        </ListView>
    );
}

export default PERConsiderations;
