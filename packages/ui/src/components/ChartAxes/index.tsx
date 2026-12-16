import React, {
    Fragment,
    useCallback,
    useRef,
} from 'react';
import { isDefined } from '@togglecorp/fujs';

import {
    type Rect,
    Size,
} from '#utils/chart';

import styles from './styles.module.css';

type Key = string | number;

interface TickX {
    key: Key;
    x: number;
    label: React.ReactNode;
}

interface TickY {
    y: number;
    label: React.ReactNode;
}

interface ChartPoint {
    key: Key;
    x: number;
}

interface HoverZone {
    key: Key;
    // NOTE: index in the given points, not the sorted ones, as callers index their data by it
    index: number;
    x1: number;
    x2: number;
}

// NOTE: each point owns half the gap to each neighbour, so uneven spacing still tiles the area
function getPointHoverZones(chartPoints: ChartPoint[], fallbackWidth: number): HoverZone[] {
    // NOTE: chart data keeps the input order, which need not follow x
    const sortedPoints = chartPoints
        .map((point, index) => ({ ...point, index }))
        .sort((a, b) => a.x - b.x);
    return sortedPoints.map((point, i) => {
        const previous = sortedPoints[i - 1];
        const next = sortedPoints[i + 1];
        const halfGapBefore = isDefined(previous) ? (point.x - previous.x) / 2 : undefined;
        const halfGapAfter = isDefined(next) ? (next.x - point.x) / 2 : undefined;
        const halfWidthBefore = halfGapBefore ?? halfGapAfter ?? fallbackWidth / 2;
        const halfWidthAfter = halfGapAfter ?? halfGapBefore ?? fallbackWidth / 2;
        return {
            key: point.key,
            index: point.index,
            x1: point.x - halfWidthBefore,
            x2: point.x + halfWidthAfter,
        };
    });
}

interface Props {
    chartData: {
        xAxisTicks: TickX[];
        yAxisTicks: TickY[];
        dataAreaSize: Size;
        chartMargin: Rect;
        chartSize: Size;
        xAxisHeight: number;
        yAxisWidth: number;
        chartPoints?: ChartPoint[];
    }
    // NOTE: 'points' suits ticks that skip data points; without chartData.chartPoints it uses ticks
    hoverTarget?: 'ticks' | 'points';
    tooltipSelector?: (key: Key, i: number) => React.ReactNode;
    onHover?: (key: Key | undefined, i: number | undefined) => void;
    onClick?: (key: Key, i: number) => void;
    yAxisLabel?: React.ReactNode;
    yAxisLabelWidth?: number;
}

function ChartAxes(props: Props) {
    const {
        chartData: {
            xAxisTicks,
            yAxisTicks,
            dataAreaSize,
            chartMargin,
            chartSize,
            xAxisHeight,
            yAxisWidth,
            chartPoints,
        },
        hoverTarget = 'ticks',
        tooltipSelector,
        onHover,
        onClick,
        yAxisLabel,
        yAxisLabelWidth = 20,
    } = props;

    const hoverOutTimeoutRef = useRef<number | undefined>(undefined);

    const yAxisTickHeight = dataAreaSize.height / yAxisTicks.length;

    const getMouseOverHandler = useCallback(
        (key: Key, i: number) => {
            if (!onHover) {
                return undefined;
            }

            return () => {
                window.clearTimeout(hoverOutTimeoutRef.current);
                onHover(key, i);
            };
        },
        [onHover],
    );

    const getClickHandler = useCallback(
        (key: Key, i: number) => {
            if (!onClick) {
                return undefined;
            }

            return () => {
                onClick(key, i);
            };
        },
        [onClick],
    );

    const handleMouseOut = useCallback(
        () => {
            if (onHover) {
                window.clearTimeout(hoverOutTimeoutRef.current);
                hoverOutTimeoutRef.current = window.setTimeout(
                    () => {
                        // FIXME: check if component still mounted
                        onHover(undefined, undefined);
                    },
                    200,
                );
            }
        },
        [onHover],
    );

    if (xAxisTicks.length === 0) {
        return null;
    }

    const xAxisDiff = dataAreaSize.width / xAxisTicks.length;

    const yAxisAreaX1 = chartMargin.left;
    const yAxisAreaX2 = chartMargin.left + yAxisWidth;

    const xAxisAreaY1 = Math.max(
        chartSize.height - chartMargin.bottom - xAxisHeight,
        0,
    );

    const chartAreaX2 = chartSize.width - chartMargin.right;
    const chartAreaY1 = chartMargin.top;

    const withHover = isDefined(tooltipSelector) || isDefined(onHover);
    const hoverOnPoints = withHover && hoverTarget === 'points' && isDefined(chartPoints);
    const hoverOnTicks = withHover && !hoverOnPoints;

    return (
        <g className={styles.chartAxes}>
            {isDefined(yAxisLabel) && (
                <foreignObject
                    x={0}
                    y={chartSize.height - yAxisLabelWidth}
                    width={chartSize.height}
                    height={yAxisLabelWidth}
                    className={styles.yAxisLabelContainer}
                    style={{ transformOrigin: `0 ${chartSize.height - yAxisLabelWidth}px` }}
                >
                    <div className={styles.yAxisLabel}>
                        {yAxisLabel}
                    </div>
                </foreignObject>
            )}
            <g>
                {yAxisTicks.map((pointData) => (
                    <Fragment key={pointData.y}>
                        <line
                            className={styles.xAxisGridLine}
                            x1={yAxisAreaX2}
                            y1={pointData.y}
                            x2={chartAreaX2}
                            y2={pointData.y}
                        />
                        <foreignObject
                            x={yAxisAreaX1}
                            y={pointData.y - yAxisTickHeight / 2}
                            width={yAxisWidth}
                            height={yAxisTickHeight}
                        >
                            <div
                                className={styles.yAxisTickText}
                                style={{
                                    width: yAxisWidth,
                                    height: yAxisTickHeight,
                                }}
                                title={typeof pointData.label === 'string' ? String(pointData.label) : undefined}
                            >
                                {pointData.label}
                            </div>
                        </foreignObject>
                    </Fragment>
                ))}
            </g>
            <g>
                {xAxisTicks.map((pointData, i) => {
                    const tick = pointData;

                    const startX = tick.x;

                    const x = startX;
                    const y = xAxisAreaY1;

                    const xTickLabelX1 = x - xAxisDiff / 2;
                    const xTickWidth = xAxisDiff;

                    return (
                        <Fragment key={tick.x}>
                            <line
                                className={styles.yAxisGridLine}
                                x1={x}
                                y1={chartAreaY1}
                                x2={x}
                                y2={xAxisAreaY1}
                            />
                            <foreignObject
                                className={styles.xAxisTick}
                                x={xTickLabelX1}
                                y={y}
                                width={xTickWidth}
                                height={xAxisHeight}
                                style={{
                                    transformOrigin: `${xTickLabelX1}px ${y}px`,
                                }}
                            >
                                <div
                                    className={styles.xAxisTickText}
                                    style={{
                                        width: xTickWidth,
                                        height: xAxisHeight,
                                        transform: xTickWidth < 30 ? 'rotate(-45deg) translateX(-10%) translateY(20%)' : undefined,
                                    }}
                                    title={typeof tick.label === 'string' ? String(tick.label) : undefined}
                                >
                                    {tick.label}
                                </div>
                            </foreignObject>
                            {hoverOnTicks && (
                                <rect
                                    x={startX - xTickWidth / 2}
                                    width={xTickWidth}
                                    y={chartAreaY1}
                                    height={xAxisAreaY1}
                                    className={styles.boundRect}
                                    onClick={getClickHandler(tick.key, i)}
                                    onMouseOver={getMouseOverHandler(tick.key, i)}
                                    onMouseOut={handleMouseOut}
                                >
                                    {tooltipSelector?.(tick.key, i)}
                                </rect>
                            )}
                        </Fragment>
                    );
                })}
            </g>
            {hoverOnPoints && (
                <g>
                    {getPointHoverZones(chartPoints, dataAreaSize.width).map((zone) => (
                        <rect
                            key={zone.key}
                            x={zone.x1}
                            width={zone.x2 - zone.x1}
                            y={chartAreaY1}
                            height={xAxisAreaY1}
                            className={styles.boundRect}
                            onClick={getClickHandler(zone.key, zone.index)}
                            onMouseOver={getMouseOverHandler(zone.key, zone.index)}
                            onMouseOut={handleMouseOut}
                        >
                            {tooltipSelector?.(zone.key, zone.index)}
                        </rect>
                    ))}
                </g>
            )}
        </g>
    );
}

export default ChartAxes;
