import {
    compareNumber,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import {
    type PhaseKey,
    PHASES,
    type TimelineBar,
} from './types';

function getPhaseIndex(phase: PhaseKey) {
    return PHASES.indexOf(phase);
}

export function isEdgePhase(phase: PhaseKey) {
    return phase === 'pre_disaster' || phase === 'closure';
}

export interface PositionedBar extends TimelineBar {
    startIndex: number;
    endIndex: number;
    lane: number;
}

/** Stacks the bars into as few lanes as possible without any overlap */
export function packLanes(bars: TimelineBar[]): {
    positionedBars: PositionedBar[];
    numLanes: number;
} {
    const sortedBars = bars
        .map((bar) => ({
            ...bar,
            startIndex: getPhaseIndex(bar.startPhase),
            endIndex: getPhaseIndex(bar.endPhase),
        }))
        .sort((a, b) => (
            compareNumber(a.startIndex, b.startIndex)
                || compareNumber(a.endIndex, b.endIndex)
        ));

    const laneEndIndices: number[] = [];

    const positionedBars = sortedBars.map((bar) => {
        const freeLane = laneEndIndices.findIndex((endIndex) => endIndex < bar.startIndex);
        const lane = freeLane === -1 ? laneEndIndices.length : freeLane;
        laneEndIndices[lane] = bar.endIndex;

        return { ...bar, lane };
    });

    return {
        positionedBars,
        numLanes: Math.max(1, laneEndIndices.length),
    };
}

interface Connector {
    lane: number;
    endIndex: number;
}

/**
 * Connects the pre-disaster bar to the first bar of each lane below it. Bars
 * that start in the first week touch the pre-disaster column already.
 */
export function getConnectors(positionedBars: PositionedBar[], numLanes: number): Connector[] {
    const hasPreDisasterBar = positionedBars.some((bar) => bar.startPhase === 'pre_disaster');

    if (!hasPreDisasterBar) {
        return [];
    }

    return Array.from({ length: numLanes }, (_, lane) => {
        // NOTE: the bars are sorted by their start
        const firstBar = positionedBars.find((bar) => bar.lane === lane);

        if (isNotDefined(firstBar) || firstBar.startIndex <= getPhaseIndex('w1')) {
            return undefined;
        }

        return { lane, endIndex: firstBar.startIndex };
    }).filter(isDefined);
}
