import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import MonthRangeChart from '.';

import styles from './styles.module.css';

interface Season {
    id: number;
    label: string;
    group: string;
    months: number[];
}

function idSelector(season: Season) {
    return season.id;
}
function labelSelector(season: Season) {
    return season.label;
}
function monthsSelector(season: Season) {
    return season.months;
}
function groupSelector(season: Season) {
    return season.group;
}

function render(data: Season[]) {
    return renderToStaticMarkup(
        <MonthRangeChart
            ariaLabel="Seasons"
            data={data}
            keySelector={idSelector}
            labelSelector={labelSelector}
            monthsSelector={monthsSelector}
            groupSelector={groupSelector}
        />,
    );
}

function countBarsInRow(html: string, row: number) {
    return html.match(new RegExp(`grid-row:${row}[;"]`, 'g'))?.length ?? 0;
}

test('bars that do not overlap share a row; overlapping ones get the next', () => {
    const html = render([
        {
            id: 1,
            label: 'Dry',
            group: 'Climate',
            months: [1, 2, 3],
        },
        {
            id: 2,
            label: 'Rainy',
            group: 'Climate',
            months: [4, 5],
        },
        {
            id: 3,
            label: 'Floods',
            group: 'Climate',
            months: [5, 6],
        },
    ]);
    // NOTE: row 1 is the band's top padding
    expect(countBarsInRow(html, 2)).toBe(2);
    expect(countBarsInRow(html, 3)).toBe(1);
    expect(html).toContain('--num-rows:2');
});

test('each run of consecutive months is a bar, placed after the band name column', () => {
    const html = render([
        {
            id: 1,
            label: 'Cold',
            group: 'Climate',
            months: [12, 1, 2],
        },
    ]);
    expect(html.match(new RegExp(`class="${styles.bar}"`, 'g'))).toHaveLength(2);
    expect(html).toContain('grid-column:2 / 4');
    expect(html).toContain('grid-column:13 / 14');
});

test('items are grouped into named bands, in the order of the data', () => {
    const html = render([
        {
            id: 1,
            label: 'Barley',
            group: 'Harvest',
            months: [7],
        },
        {
            id: 2,
            label: 'Floods',
            group: 'Hazard',
            months: [5],
        },
        {
            id: 3,
            label: 'Wheat',
            group: 'Harvest',
            months: [8],
        },
    ]);
    expect(html.match(/role="group" aria-labelledby/g)).toHaveLength(2);
    expect(html.indexOf('>Harvest<')).toBeLessThan(html.indexOf('>Hazard<'));
});

test('a bar carries its months as text', () => {
    const html = render([
        {
            id: 1,
            label: 'Rainy',
            group: 'Climate',
            months: [4, 5],
        },
    ]);
    expect(html).toMatch(new RegExp(`class="${styles.visuallyHidden}">April\\s*.\\s*May<`));
});
