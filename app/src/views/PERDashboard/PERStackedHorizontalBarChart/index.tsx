import {
    useMemo,
    useRef,
} from 'react';
import { Bar } from 'react-chartjs-2';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    getColorOnBgColor,
    isDefined,
} from '@togglecorp/fujs';
import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    type ChartOptions,
    Legend,
    LinearScale,
    Title,
    Tooltip,
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

import {
    PER_ASSESSMENT_TYPE_COLORS,
    PER_ASSESSMENT_TYPE_KEYS,
} from '../assessmentPalette';
import usePERAssessmentTypeLabels from '../PERConsiderations/usePERAssessmentTypeLabels';
import type {
    DataItem,
    Props,
} from './types';

import i18n from './i18n.json';
import styles from './styles.module.css';

// NOTE: Hex alpha (60%) for the bars while another consideration is the active filter; the
// colours are `#RRGGBB` because Chart.js draws on a canvas and cannot read CSS variables
const INACTIVE_ALPHA = '99';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ChartDataLabels,
);

function PERStackedHorizontalBarChart({
    data,
    transitionSpeed = 800,
    maxValue = null,
    tooltipEnabled = true,
    inactive = false,
}: Props) {
    const strings = useTranslation(i18n);
    const chartRef = useRef(null);

    const assessmentTypeLabels = usePERAssessmentTypeLabels();

    const labels = useMemo(
        () => data.map((item: DataItem) => item.displayName ?? item.name),
        [data],
    );

    const datasets = useMemo(
        () => PER_ASSESSMENT_TYPE_KEYS.map((assessmentType) => ({
            label: assessmentTypeLabels[assessmentType],
            data: data.map((item: DataItem) => item[assessmentType] || 0),
            backgroundColor: inactive
                ? `${PER_ASSESSMENT_TYPE_COLORS[assessmentType]}${INACTIVE_ALPHA}`
                : PER_ASSESSMENT_TYPE_COLORS[assessmentType],
            barPercentage: 0.65,
            categoryPercentage: 0.65,
        })),
        [assessmentTypeLabels, data, inactive],
    );

    const chartData = useMemo(
        () => ({
            labels,
            datasets,
        }),
        [labels, datasets],
    );

    const options = useMemo<ChartOptions<'bar'>>(
        () => ({
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: {
                    left: 0,
                    right: 8,
                    top: 8,
                    bottom: 8,
                },
            },
            plugins: {
                legend: {
                    display: false,
                },
                tooltip: {
                    enabled: tooltipEnabled,
                    itemSort: (a, b) => b.datasetIndex - a.datasetIndex,
                    callbacks: {
                        label: (context) => {
                            const label = context.dataset.label ?? '';
                            const value = context.parsed.x;
                            return resolveToString(
                                strings.horizontalBarTooltipFormat,
                                { category: label, value },
                            );
                        },
                        labelTextColor: () => '#111827',
                        labelColor: (context) => ({
                            borderColor: 'transparent',
                            backgroundColor: context.dataset.backgroundColor as string,
                        }),
                    },
                    titleColor: '#111827',
                    bodyColor: '#111827',
                    backgroundColor: '#FFFFFF',
                    bodyFont: {
                        family: 'Poppins',
                        weight: 'normal',
                        size: 12,
                    },
                    padding: 11,
                    caretPadding: 20,
                    cornerRadius: 4,
                    displayColors: true,
                    boxWidth: 12,
                    boxHeight: 12,
                    usePointStyle: false,
                    borderColor: '#F2F2F2',
                    borderWidth: 1,
                    titleFont: {
                        family: 'Poppins',
                        weight: 600,
                        size: 12,
                    },
                    boxPadding: 7,
                    external: (context) => {
                        const tooltipEl = context.chart.canvas.parentNode?.querySelector<HTMLDivElement>('div');
                        if (tooltipEl) {
                            tooltipEl.style.boxShadow = '0 1px 2px 0 rgb(0 0 0 / 0.25), 0 1px 3px 0 rgb(0 0 0 / 0.51)';
                        }
                    },
                },
                datalabels: {
                    anchor: 'center',
                    color: (context) => {
                        const assessmentType = PER_ASSESSMENT_TYPE_KEYS[context.datasetIndex];
                        return isDefined(assessmentType)
                            ? getColorOnBgColor(
                                PER_ASSESSMENT_TYPE_COLORS[assessmentType],
                                '#000000',
                                '#FFFFFF',
                            )
                            : '#000000';
                    },
                    font: {
                        size: 10,
                        family: 'Poppins',
                        lineHeight: 2.5,
                    },
                    formatter: (value, context) => {
                        const { chart } = context;
                        const totalWidth = chart.width;

                        const { dataIndex } = context;

                        if (dataIndex < 0 || dataIndex >= data.length) {
                            return '';
                        }

                        const record = data[dataIndex];

                        if (
                            !record
                            || typeof record.SelfAssessment !== 'number'
                            || typeof record.Simulation !== 'number'
                            || typeof record.PostOperational !== 'number'
                            || typeof record.Operational !== 'number'
                        ) {
                            return '';
                        }

                        const totalValue = record.SelfAssessment
                            + record.Simulation
                            + record.PostOperational
                            + record.Operational;

                        const segmentPercentage = value / (maxValue || totalValue);
                        const segmentWidth = segmentPercentage * totalWidth;

                        return segmentWidth >= 30 ? value : '';
                    },
                },
            },
            scales: {
                x: {
                    stacked: true,
                    display: false,
                    grid: {
                        display: false,
                    },
                    max: maxValue || undefined,
                },
                y: {
                    stacked: true,
                    grid: {
                        display: false,
                    },
                    ticks: {
                        color: '#000',
                        padding: 20,
                        font: {
                            size: 11,
                            family: 'Poppins',
                            weight: 500,
                        },
                    },
                },
            },
            animation: {
                duration: transitionSpeed,
            },
        }),
        [tooltipEnabled, strings, data, maxValue, transitionSpeed],
    );

    return (
        <div
            className={styles.container}
            aria-label={strings.horizontalBarContainerLabel}
        >
            <Bar
                ref={chartRef}
                data={chartData}
                options={options}
                aria-label={strings.horizontalBarChartLabel}
            />
        </div>
    );
}

export default PERStackedHorizontalBarChart;
