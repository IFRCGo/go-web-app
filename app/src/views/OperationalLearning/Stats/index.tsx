import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    BarChart,
    Card,
    ColorPreview,
    DataDisplay,
    KeyFigureCard,
    Legend,
    ListView,
    Section,
    TimeSeriesChart,
} from '@ifrc-go/ui/next';
import {
    getDatesSeparatedByYear,
    getFormattedDateKey,
} from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { type components } from '#generated/types';
import useAlert from '#hooks/useAlert';
import {
    type GoApiResponse,
    type GoApiUrlQuery,
    useRequest,
} from '#utils/restRequest';

import OperationalLearningMap from './OperationalLearningMap';

import i18n from './i18n.json';

type OpsLearningQuery = GoApiUrlQuery<'/api/v2/ops-learning/'>;
type OpsLearningSummaryResponse = GoApiResponse<'/api/v2/ops-learning/stats/'>;
type SectorStatItem = NonNullable<OpsLearningSummaryResponse['learning_by_sector']>[number];
type RegionStatItem = NonNullable<OpsLearningSummaryResponse['learning_by_region']>[number];
type SourcesOverTimeItem = NonNullable<OpsLearningSummaryResponse['sources_overtime']>[number];

const sectorKeySelector = (datum: SectorStatItem) => datum.sector_id;
const sectorValueSelector = (datum: SectorStatItem) => datum.count;
const sectorLabelSelector = (datum: SectorStatItem) => datum.title;

const regionKeySelector = (datum: RegionStatItem) => datum.region_id;
const regionValueSelector = (datum: RegionStatItem) => datum.count;
const regionLabelSelector = (datum: RegionStatItem) => datum.region_name;

type SourceType = 'dref' | 'emergencyAppeal' | 'others';
interface SourceTypeOption {
    key: SourceType;
    label: string;
    color: string;
}

const dataKeys: SourceType[] = [
    'dref',
    'emergencyAppeal',
    'others',
];
const sourceTypeToColorMap: Record<SourceType, string> = {
    dref: 'var(--go-ui-color-primary-blue)',
    emergencyAppeal: 'var(--go-ui-color-primary-red)',
    others: 'var(--go-ui-color-blue-20)',
};
const sourceColorSelector = (dataKey: SourceType) => sourceTypeToColorMap[dataKey];
const sourceTypeKeySelector = (option: SourceTypeOption) => option.key;
const sourceTypeLabelSelector = (option: SourceTypeOption) => option.label;
const sourceTypeColorSelector = (option: SourceTypeOption) => option.color;
const xAxisFormatter = (date: Date) => date.toLocaleString(
    navigator.language,
    { year: 'numeric' },
);

type SourceTypeEnum = components<'read'>['schemas']['ApiAppealTypeEnumKey'];
const SOURCE_TYPE_EMERGENCY = 1 satisfies SourceTypeEnum;
const SOURCE_TYPE_DREF = 0 satisfies SourceTypeEnum;

const transformSourcesOverTimeData = (data: SourcesOverTimeItem[]) => (
    data.reduce<Record<string, Record<SourceType, number>>>((acc, entry) => {
        const year = getFormattedDateKey(entry.date);
        if (isNotDefined(acc[year])) {
            acc[year] = { dref: 0, emergencyAppeal: 0, others: 0 };
        }

        if (entry.atype === SOURCE_TYPE_DREF) {
            acc[year].dref += entry.count;
        } else if (entry.atype === SOURCE_TYPE_EMERGENCY) {
            acc[year].emergencyAppeal += entry.count;
        } else {
            acc[year].others += entry.count;
        }

        return acc;
    }, {})
);

interface Props {
    query: OpsLearningQuery | undefined
}

function Stats(props: Props) {
    const { query } = props;

    const strings = useTranslation(i18n);
    const alert = useAlert();
    const [activePointKey, setActivePointKey] = useState<string>();

    const {
        response: learningStatsResponse,
        pending: learningStatsPending,
    } = useRequest({
        url: '/api/v2/ops-learning/stats/',
        query,
        onFailure: () => {
            alert.show(
                strings.failedToFetchStats,
                { variant: 'danger' },
            );
        },
    });

    const sourcesOverTimeData = useMemo(
        () => {
            if (isNotDefined(learningStatsResponse)) {
                return undefined;
            }
            return transformSourcesOverTimeData(learningStatsResponse.sources_overtime);
        },
        [learningStatsResponse],
    );

    const dateList = useMemo(() => {
        if (isNotDefined(sourcesOverTimeData)) {
            return [];
        }

        const dates = Object.keys(sourcesOverTimeData).map((year) => new Date(year));

        if (dates.length < 1) {
            return [];
        }

        const oldestDate = new Date(Math.min(...dates.map((date) => date.getTime())));
        const latestDate = new Date(Math.max(...dates.map((date) => date.getTime())));

        return getDatesSeparatedByYear(oldestDate, latestDate);
    }, [sourcesOverTimeData]);

    const sourcesOverTimeValueSelector = useCallback(
        (key: SourceType, date: Date) => {
            const value = sourcesOverTimeData?.[getFormattedDateKey(date)]?.[key];
            return isDefined(value) && value > 0 ? value : undefined;
        },
        [sourcesOverTimeData],
    );

    const sourceTypeOptions = useMemo<SourceTypeOption[]>(
        () => ([
            {
                key: 'dref',
                label: strings.sourceDREF,
                color: sourceTypeToColorMap.dref,
            },
            {
                key: 'emergencyAppeal',
                label: strings.sourceEmergencyAppeal,
                color: sourceTypeToColorMap.emergencyAppeal,
            },
            {
                key: 'others',
                label: strings.sourceOthers,
                color: sourceTypeToColorMap.others,
            },
        ]),
        [strings],
    );

    // NOTE: the latest year shows until another one is picked
    const latestDate = dateList[dateList.length - 1];
    const selectedPointKey = activePointKey
        ?? (isDefined(latestDate) ? getFormattedDateKey(latestDate) : undefined);
    const selectedDate = dateList.find((date) => getFormattedDateKey(date) === selectedPointKey);
    const selectedPointData = isDefined(selectedPointKey)
        ? sourcesOverTimeData?.[selectedPointKey] : undefined;

    return (
        <Section pending={learningStatsPending}>
            <ListView
                layout="grid"
                layoutOptions={{ numPreferredColumns: 4 }}
            >
                <KeyFigureCard
                    value={learningStatsResponse?.operations_included}
                    label={strings.operationsIncluded}
                />
                <KeyFigureCard
                    value={learningStatsResponse?.sources_used}
                    label={strings.sourcesUsed}
                />
                <KeyFigureCard
                    value={learningStatsResponse?.learning_extracts}
                    label={strings.learningExtract}
                />
                <KeyFigureCard
                    value={learningStatsResponse?.sectors_covered}
                    label={strings.sectorsCovered}
                />
            </ListView>
            <ListView
                layout="grid"
                layoutOptions={{ sidebar: { position: 'end', size: 'lg' } }}
            >
                <OperationalLearningMap
                    learningByCountry={learningStatsResponse?.learning_by_country}
                />
                <ListView layout="block">
                    <Card
                        heading={strings.learningBySector}
                        pending={learningStatsPending}
                        empty={isNotDefined(learningStatsResponse?.learning_by_sector)
                            || learningStatsResponse.learning_by_sector.length === 0}
                    >
                        <BarChart
                            ariaLabel={strings.learningBySector}
                            data={learningStatsResponse?.learning_by_sector}
                            keySelector={sectorKeySelector}
                            valueSelector={sectorValueSelector}
                            labelSelector={sectorLabelSelector}
                        />
                    </Card>
                    <Card
                        heading={strings.learningByRegions}
                        pending={learningStatsPending}
                        empty={isNotDefined(learningStatsResponse?.learning_by_region)
                            || learningStatsResponse?.learning_by_region.length === 0}
                    >
                        <BarChart
                            ariaLabel={strings.learningByRegions}
                            data={learningStatsResponse?.learning_by_region}
                            keySelector={regionKeySelector}
                            valueSelector={regionValueSelector}
                            labelSelector={regionLabelSelector}
                        />
                    </Card>
                </ListView>
            </ListView>
            <Card
                heading={strings.sourcesOverTime}
                pending={learningStatsPending}
                empty={dateList.length === 0}
                footer={(
                    <Legend
                        layout="inline"
                        label={strings.sourcesTypeLegendLabel}
                        items={sourceTypeOptions}
                        keySelector={sourceTypeKeySelector}
                        labelSelector={sourceTypeLabelSelector}
                        colorSelector={sourceTypeColorSelector}
                    />
                )}
            >
                <ListView
                    layout="grid"
                    layoutOptions={{ sidebar: { position: 'end', size: 'md' } }}
                >
                    <TimeSeriesChart
                        ariaLabel={strings.sourcesOverTime}
                        timePoints={dateList}
                        dataKeys={dataKeys}
                        valueSelector={sourcesOverTimeValueSelector}
                        colorSelector={sourceColorSelector}
                        activePointKey={selectedPointKey}
                        onTimePointClick={setActivePointKey}
                        xAxisFormatter={xAxisFormatter}
                    />
                    {/* NOTE: the selected year's sources, as in the home appeals chart */}
                    {isDefined(selectedDate) && (
                        <Section
                            surface="contrast"
                            heading={selectedDate.getFullYear()}
                        >
                            {sourceTypeOptions.map((source) => (
                                <DataDisplay
                                    key={source.key}
                                    icon={<ColorPreview value={source.color} />}
                                    label={source.label}
                                    value={selectedPointData?.[source.key] ?? 0}
                                    valueType="number"
                                    variant="strong-value"
                                />
                            ))}
                        </Section>
                    )}
                </ListView>
            </Card>
        </Section>
    );
}

export default Stats;
