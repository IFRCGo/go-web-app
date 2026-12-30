import {
    useCallback,
    useMemo,
} from 'react';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    Card,
    KeyFigure,
    Legend,
    LegendItem,
    ListView,
    MoreInfo,
    RadioInput,
    Text,
} from '@ifrc-go/ui/next';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import {
    Bar,
    CartesianGrid,
    Cell,
    ComposedChart,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface PERCycleData {
  cycle: string;
  cycleNumber: number;
  completed: number;
  inProgress: number;
  rating: number | null;
  totalNS: number;
  ratingChange: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: PERCycleData;
  }>;
}

// NOTE: recharts sets these as SVG attributes, where `var(--go-ui-*)` does not resolve
const COLORS = {
    primary: '#F5333F',
    primaryLight: '#FFD7D9',
    accent: '#2264D1',
    accentLight: '#EBF1FB',
    textLight: '#666666',
    // NOTE: the gray-60 of the library chart axes and grid lines
    axis: '#8D8D8D',
} as const;

// NOTE: the other cycles fade while one is chosen, as the years do on the PER summary
const UNCHOSEN_CYCLE_OPACITY = 0.3;

interface Props {
  data: {
    total_cycles: number;
    cycles: PERCycleData[];
  };
  summary: {
    averageRating: number;
    totalAssessments: number;
  };
  /** Called with the chosen cycle, and with undefined when the active cycle is chosen again */
  onCycleClick?: (cycle: number | undefined) => void;
  activeCycle?: number;
}

interface LegendData {
    key: string;
    label: string;
    color: string;
}

const legendKeySelector = (item: LegendData) => item.key;
const legendLabelSelector = (item: LegendData) => item.label;
const legendColorSelector = (item: LegendData) => item.color;

const cycleKeySelector = (cycle: PERCycleData) => cycle.cycleNumber;

function formatRating(rating: number | null) {
    return rating?.toFixed(2) ?? '-';
}

interface RatingChangeTextProps {
    value: number;
    /** Shown after the value, such as the unit */
    suffix?: string;
}

function RatingChangeText({ value, suffix }: RatingChangeTextProps) {
    const isPositive = value > 0;

    return (
        <Text status={isPositive ? 'positive' : 'negative'}>
            {isPositive ? '↗ +' : '↘ '}
            {value.toFixed(2)}
            {isDefined(suffix) && ` ${suffix}`}
        </Text>
    );
}

function CycleTooltip({ active, payload }: TooltipProps) {
    const strings = useTranslation(i18n);
    const cycleData = payload?.[0]?.payload;
    if (!active || isNotDefined(cycleData)) {
        return null;
    }

    const ratingChange = cycleData.ratingChange ?? 0;

    return (
        <Card>
            <Text variant="strong">{cycleData.cycle}</Text>
            <Text>
                {resolveToString(
                    strings.analysisNsCountTooltipLabel,
                    { count: cycleData.totalNS },
                )}
            </Text>
            <LegendItem
                color={COLORS.primary}
                label={resolveToString(
                    strings.analysisTooltipCompletedLabel,
                    { count: cycleData.completed ?? 0 },
                )}
            />
            {(cycleData.inProgress ?? 0) > 0 && (
                <LegendItem
                    color={COLORS.primaryLight}
                    label={resolveToString(
                        strings.analysisTooltipProgressLabel,
                        { count: cycleData.inProgress },
                    )}
                />
            )}
            <LegendItem
                color={COLORS.accent}
                label={(
                    <>
                        {strings.analysisPerRatingLabel}
                        {': '}
                        {formatRating(cycleData.rating)}
                    </>
                )}
            />
            {ratingChange !== 0 && (
                <RatingChangeText
                    value={ratingChange}
                    suffix={strings.analysisPointsLabel}
                />
            )}
        </Card>
    );
}

function PERAnalysis({
    data: chartData,
    summary,
    onCycleClick,
    activeCycle,
}: Props) {
    const strings = useTranslation(i18n);

    const legendData = useMemo<LegendData[]>(
        () => ([
            {
                key: 'completed',
                label: strings.analysisLegendCompletedLabel,
                color: COLORS.primary,
            },
            {
                key: 'inProgress',
                label: strings.analysisLegendProgressLabel,
                color: COLORS.primaryLight,
            },
            {
                key: 'rating',
                label: strings.analysisLegendAverageLabel,
                color: COLORS.accent,
            },
        ]),
        [strings],
    );

    const cycleCells = chartData.cycles.map((cycleData) => (
        <Cell
            key={cycleData.cycleNumber}
            fillOpacity={isDefined(activeCycle) && cycleData.cycleNumber !== activeCycle
                ? UNCHOSEN_CYCLE_OPACITY
                : 1}
        />
    ));

    const cycleLabelSelector = useCallback(
        (cycleData: PERCycleData) => {
            const nsCount = (cycleData.completed ?? 0) + (cycleData.inProgress ?? 0);

            return (
                <ListView
                    layout="block"
                    spacing="2xs"
                >
                    <Text textSize="sm">{cycleData.cycle}</Text>
                    <span>
                        <Text
                            variant="strong"
                            textSize="xl"
                        >
                            {nsCount}
                        </Text>
                        {' '}
                        <Text
                            variant="light"
                            textSize="sm"
                        >
                            {strings.analysisNsUnitLabel}
                        </Text>
                    </span>
                </ListView>
            );
        },
        [strings],
    );
    const cycleDescriptionSelector = useCallback(
        (cycleData: PERCycleData) => {
            const isFirstCycle = chartData.cycles.indexOf(cycleData) === 0;
            const showRatingChange = !isFirstCycle && (cycleData.ratingChange ?? 0) !== 0;

            return (
                <Text textSize="sm">
                    {strings.analysisPerRatingLabel}
                    {' '}
                    <Text variant="strong">{formatRating(cycleData.rating)}</Text>
                    {showRatingChange && (
                        <>
                            {' '}
                            <RatingChangeText value={cycleData.ratingChange} />
                        </>
                    )}
                </Text>
            );
        },
        [chartData, strings],
    );

    // NOTE: recharts passes the bar data first, not the event
    const handleBarClick = useCallback(
        (entry: { payload: PERCycleData }) => (
            onCycleClick?.(entry.payload.cycleNumber)
        ),
        [onCycleClick],
    );

    const handleCycleChange = useCallback(
        (cycle: number | undefined) => onCycleClick?.(cycle),
        [onCycleClick],
    );

    return (
        <ListView
            layout="block"
            spacing="lg"
        >
            <ListView
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 2,
                    minColumnSize: 'sm',
                }}
            >
                <ListView
                    layout="block"
                    spacing="3xs"
                >
                    <KeyFigure
                        value={summary.totalAssessments}
                        label={strings.analysisAssessmentCountLabel}
                        textSize="2xl"
                    />
                    <Text variant="light">
                        {strings.analysisProcessCycleIterationsLabel}
                        {' '}
                        {chartData.total_cycles}
                    </Text>
                </ListView>
                <ListView
                    layout="block"
                    spacing="3xs"
                >
                    <KeyFigure
                        value={summary.averageRating}
                        label={strings.analysisLegendAverageLabel}
                        formatOptions={{ maximumFractionDigits: 2 }}
                        textSize="2xl"
                    />
                    <Text variant="light">
                        {strings.analysisAverageRatingLabel}
                    </Text>
                </ListView>
            </ListView>
            <ListView
                layout="block"
                spacing="sm"
            >
                <div
                    className={styles.chart}
                    role="figure"
                    aria-label={strings.analysisChartLabel}
                >
                    <ResponsiveContainer>
                        <ComposedChart
                            data={chartData.cycles}
                            margin={{
                                top: 10,
                                right: 10,
                                left: 10,
                                bottom: 0,
                            }}
                            barSize={100}
                        >
                            <CartesianGrid
                                vertical={false}
                                stroke={COLORS.axis}
                                strokeDasharray="4 4"
                                strokeOpacity={0.5}
                            />
                            <XAxis
                                dataKey="cycle"
                                axisLine={{ stroke: COLORS.axis }}
                                tickLine={false}
                                dy={10}
                                height={50}
                                fontSize={12}
                            />
                            <YAxis
                                yAxisId="left"
                                axisLine={{ stroke: COLORS.axis }}
                                tickLine={false}
                                dx={-10}
                                fontSize={12}
                                label={{
                                    value: strings.analysisAxisNsCountLabel,
                                    angle: -90,
                                    position: 'insideLeft',
                                    offset: 0,
                                    dy: -52,
                                    style: { fontSize: '12px', fill: COLORS.textLight },
                                }}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                domain={[0, 5]}
                                tickCount={6}
                                axisLine={{ stroke: COLORS.axis }}
                                tickLine={false}
                                dx={10}
                                fontSize={12}
                                label={{
                                    value: strings.analysisAxisRatingLabel,
                                    angle: 90,
                                    dy: 22,
                                    position: 'insideRight',
                                    offset: 0,
                                    style: { fontSize: '12px', fill: COLORS.textLight },
                                }}
                            />
                            <Tooltip
                                content={<CycleTooltip />}
                                cursor={false}
                                wrapperStyle={{ outline: 'none' }}
                            />
                            <Bar
                                yAxisId="left"
                                dataKey="inProgress"
                                stackId="a"
                                fill={COLORS.primaryLight}
                                radius={[0, 0, 0, 0]}
                                onClick={handleBarClick}
                                cursor="pointer"
                            >
                                {cycleCells}
                            </Bar>
                            <Bar
                                yAxisId="left"
                                dataKey="completed"
                                stackId="a"
                                fill={COLORS.primary}
                                radius={[4, 4, 0, 0]}
                                onClick={handleBarClick}
                                cursor="pointer"
                            >
                                {cycleCells}
                            </Bar>
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="rating"
                                stroke={COLORS.accent}
                                strokeWidth={2}
                                dot={{
                                    r: 4,
                                    fill: COLORS.accentLight,
                                    stroke: COLORS.accent,
                                    strokeWidth: 2,
                                }}
                                activeDot={{ r: 6 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
                <ListView
                    layout="inline"
                    spacing="sm"
                >
                    <Legend
                        items={legendData}
                        keySelector={legendKeySelector}
                        labelSelector={legendLabelSelector}
                        colorSelector={legendColorSelector}
                    />
                    <MoreInfo>
                        {strings.analysisCycleExplanation}
                    </MoreInfo>
                </ListView>
            </ListView>
            <RadioInput
                name={undefined}
                ariaLabel={strings.analysisCycleFilterLabel}
                options={chartData.cycles}
                keySelector={cycleKeySelector}
                labelSelector={cycleLabelSelector}
                descriptionSelector={cycleDescriptionSelector}
                value={activeCycle}
                onChange={handleCycleChange}
                withDeselect
                variant="card"
                layout="grid"
                layoutOptions={{
                    numPreferredColumns: 4,
                    minColumnSize: 'sm',
                }}
            />
        </ListView>
    );
}

export default PERAnalysis;
