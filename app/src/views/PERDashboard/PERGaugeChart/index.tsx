import {
    useEffect,
    useRef,
} from 'react';
import { useSizeTracking } from '@ifrc-go/ui/hooks';
import {
    ListView,
    Text,
} from '@ifrc-go/ui/next';
import * as d3 from 'd3';

import ToggleButton from '#components/next/ToggleButton';

import { PER_CONSIDERATION_GAUGE_COLOR } from '../assessmentPalette';

import styles from './styles.module.css';

const GAUGE_INNER_RADIUS_RATIO = 0.74;
const ICON_SIZE = 30;

interface Props<NAME> {
    /** Passed to onClick */
    name: NAME;
    /** Percentage value to display in the gauge (0-100) */
    percentage: number;
    /** Number of National Societies represented by the percentage */
    count?: number;
    /** URL of the icon to display in the center */
    icon?: string;
    /** Label text to display below the gauge */
    label: string;
    /** Color of the gauge fill */
    gaugeColor?: string;
    /** Background color of the gauge */
    backgroundColor?: string;
    /** Duration of the transition animation in milliseconds */
    transitionSpeed?: number;
    onClick: (name: NAME) => void;
    /** Whether the gauge is the selected filter */
    active: boolean;
    /** Title text to display above the gauge */
    title: string;
    /** Supporting text to display below the title */
    subtitle?: string;
}

function PERGaugeChart<const NAME>({
    name,
    percentage,
    count,
    icon,
    label,
    gaugeColor = PER_CONSIDERATION_GAUGE_COLOR,
    backgroundColor = '#F2F2F2',
    transitionSpeed = 1000,
    onClick,
    active,
    title,
    subtitle,
}: Props<NAME>) {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const prevPercentage = useRef(percentage);
    const { width: containerWidth } = useSizeTracking(containerRef);

    const radius = containerWidth / 2;
    const height = containerWidth / 2;

    useEffect(() => {
        if (!svgRef.current || radius <= 0) {
            return;
        }

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const g = svg
            .append('g')
            .attr('transform', `translate(${radius}, ${radius})`);

        const backgroundArc = d3
            .arc<unknown>()
            .innerRadius(radius * GAUGE_INNER_RADIUS_RATIO)
            .outerRadius(radius)
            .startAngle(-Math.PI / 2)
            .endAngle(Math.PI / 2);

        g.append('path')
            .attr('d', backgroundArc(null)!)
            .attr('fill', backgroundColor)
            .attr('class', 'gauge-background');

        const gaugeArc = d3
            .arc<number>()
            .innerRadius(radius * GAUGE_INNER_RADIUS_RATIO)
            .outerRadius(radius)
            .startAngle(-Math.PI / 2)
            .endAngle((d) => -Math.PI / 2 + d * Math.PI);

        g.append('path')
            .datum(prevPercentage.current / 100)
            .attr('d', (d) => gaugeArc(d)!)
            .attr('fill', gaugeColor)
            .attr('class', 'gauge-arc');

        if (icon) {
            g.append('image')
                .attr('href', icon)
                .attr('x', -ICON_SIZE / 2)
                .attr('y', -radius / 2)
                .attr('width', ICON_SIZE)
                .attr('height', ICON_SIZE)
                .attr('preserveAspectRatio', 'xMidYMid meet')
                .attr('class', 'icon-image');
        }
    }, [radius, backgroundColor, gaugeColor, icon]);

    useEffect(() => {
        if (!svgRef.current || radius <= 0) {
            return;
        }

        const svg = d3.select(svgRef.current);
        const gaugeArc = d3
            .arc<number>()
            .innerRadius(radius * GAUGE_INNER_RADIUS_RATIO)
            .outerRadius(radius)
            .startAngle(-Math.PI / 2)
            .endAngle((d) => -Math.PI / 2 + d * Math.PI);

        const arcPath = svg.select('.gauge-arc');
        const oldValue = prevPercentage.current / 100;
        const newValue = percentage / 100;

        arcPath
            .transition()
            .duration(transitionSpeed)
            .tween('progress', () => {
                const interpolate = d3.interpolate(oldValue, newValue);
                return (t: number) => {
                    const value = interpolate(t);
                    arcPath
                        .datum(value)
                        .attr('d', gaugeArc);
                };
            });

        prevPercentage.current = percentage;
    }, [percentage, radius, transitionSpeed]);

    return (
        <ToggleButton
            name={name}
            onClick={onClick}
            pressed={active}
        >
            <ListView
                layout="block"
                spacing="2xs"
            >
                <ListView
                    layout="block"
                    spacing="none"
                    layoutOptions={{ align: 'center' }}
                >
                    <Text variant="strong">
                        {title}
                    </Text>
                    {subtitle && (
                        <Text variant="light">
                            {subtitle}
                        </Text>
                    )}
                </ListView>
                <div
                    ref={containerRef}
                    className={styles.gauge}
                >
                    <svg
                        ref={svgRef}
                        width={containerWidth}
                        height={height}
                        viewBox={`0 0 ${containerWidth} ${height}`}
                        preserveAspectRatio="xMidYMid meet"
                        // NOTE: the percentage is also shown as text over the gauge
                        aria-hidden
                    />
                    <span className={styles.percentage}>
                        <Text
                            variant="strong"
                            textSize="lg"
                        >
                            {percentage}
                            %
                        </Text>
                    </span>
                </div>
                <ListView
                    layout="block"
                    spacing="none"
                    layoutOptions={{ align: 'center' }}
                >
                    <Text>{label}</Text>
                    {count !== undefined && (
                        <Text variant="light">
                            {count}
                            {' '}
                            NS
                        </Text>
                    )}
                </ListView>
            </ListView>
        </ToggleButton>
    );
}

export default PERGaugeChart;
