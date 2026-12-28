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

export interface Props {
    chartData: {
        xAxisTicks: TickX[];
        yAxisTicks: TickY[];
        dataAreaSize: Size;
        chartMargin: Rect;
        chartSize: Size;
        xAxisHeight: number;
        yAxisWidth: number;
    }
    tooltipSelector?: (key: Key, i: number) => React.ReactNode;
    onHover?: (key: Key | undefined, i: number | undefined) => void;
    onClick?: (key: Key, i: number) => void;
    yAxisLabel?: React.ReactNode;
    yAxisLabelWidth?: number;
}

interface BoundRectProps {
    tickKey: Key;
    index: number;
    x: number;
    width: number;
    y: number;
    height: number;
    onClick?: (key: Key, i: number) => void;
    onMouseOver?: (key: Key, i: number) => void;
    onMouseOut: () => void;
    children?: React.ReactNode;
}

// NOTE: one per tick, so the handlers get the tick key and index without
// new functions on every render
function BoundRect(props: BoundRectProps) {
    const {
        tickKey,
        index,
        x,
        width,
        y,
        height,
        onClick,
        onMouseOver,
        onMouseOut,
        children,
    } = props;

    const handleClick = useCallback(
        () => {
            onClick?.(tickKey, index);
        },
        [onClick, tickKey, index],
    );

    const handleMouseOver = useCallback(
        () => {
            onMouseOver?.(tickKey, index);
        },
        [onMouseOver, tickKey, index],
    );

    return (
        <rect
            x={x}
            width={width}
            y={y}
            height={height}
            className={styles.boundRect}
            onClick={onClick ? handleClick : undefined}
            onMouseOver={onMouseOver ? handleMouseOver : undefined}
            onMouseOut={onMouseOut}
        >
            {children}
        </rect>
    );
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
        },
        tooltipSelector,
        onHover,
        onClick,
        yAxisLabel,
        yAxisLabelWidth = 20,
    } = props;

    const hoverOutTimeoutRef = useRef<number | undefined>(undefined);

    const yAxisTickHeight = dataAreaSize.height / yAxisTicks.length;

    const handleMouseOver = useCallback(
        (key: Key, i: number) => {
            window.clearTimeout(hoverOutTimeoutRef.current);
            onHover?.(key, i);
        },
        [onHover],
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
                            {(isDefined(tooltipSelector) || isDefined(onHover)) && (
                                <BoundRect
                                    tickKey={tick.key}
                                    index={i}
                                    x={startX - xTickWidth / 2}
                                    width={xTickWidth}
                                    y={chartAreaY1}
                                    height={xAxisAreaY1}
                                    onClick={onClick}
                                    onMouseOver={onHover ? handleMouseOver : undefined}
                                    onMouseOut={handleMouseOut}
                                >
                                    {tooltipSelector?.(tick.key, i)}
                                </BoundRect>
                            )}
                        </Fragment>
                    );
                })}
            </g>
        </g>
    );
}

export default ChartAxes;
