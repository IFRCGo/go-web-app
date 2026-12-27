import {
    expect,
    test,
} from 'vitest';

import {
    type PhaseKey,
    type TimelineBar,
} from './types';
import {
    getConnectors,
    packLanes,
} from './utils';

function createBar(id: string, startPhase: PhaseKey, endPhase: PhaseKey): TimelineBar {
    return {
        id, label: id, startPhase, endPhase,
    };
}

test('packLanes shares a lane only between bars that do not overlap', () => {
    const { positionedBars, numLanes } = packLanes([
        createBar('late', 'w3', 'month_2'),
        createBar('early', 'w1', 'w2'),
        createBar('overlapping', 'w2', 'w3'),
    ]);

    expect(numLanes).toBe(2);
    expect(positionedBars.map(({ id, lane }) => [id, lane])).toEqual([
        ['early', 0],
        ['overlapping', 1],
        ['late', 0],
    ]);
});

test('packLanes keeps one lane for a sector without bars', () => {
    expect(packLanes([])).toEqual({ positionedBars: [], numLanes: 1 });
});

test('getConnectors links the pre-disaster bar to lanes that start after the first week', () => {
    const { positionedBars, numLanes } = packLanes([
        createBar('pre', 'pre_disaster', 'pre_disaster'),
        createBar('first-week', 'w1', 'month_4'),
        createBar('second-week', 'w2', 'month_4'),
        createBar('third-week', 'w3', 'month_4'),
    ]);

    expect(getConnectors(positionedBars, numLanes)).toEqual([
        { lane: 1, endIndex: 2 },
        { lane: 2, endIndex: 3 },
    ]);
});

test('getConnectors needs a pre-disaster bar', () => {
    const { positionedBars, numLanes } = packLanes([createBar('second-week', 'w2', 'w3')]);

    expect(getConnectors(positionedBars, numLanes)).toEqual([]);
});
