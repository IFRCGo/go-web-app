import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import ContainerStateContext from '#contexts/container-state';
import tableLayoutStyles from '#next/base/TableLayout/styles.module.css';

import MenuItem from '../MenuItem';
import {
    createActionColumn,
    createDateColumn,
    createLinkColumn,
    createNumberColumn,
    createStringColumn,
    createTagColumn,
    createTimelineColumn,
} from './columns';
import Table from '.';

import styles from './styles.module.css';

interface Report {
    id: number;
    title: string;
    people: number | null;
    date: string;
    status: string;
    children?: Report[];
}

const reports: Report[] = [
    {
        id: 1,
        title: 'Floods',
        people: 1200,
        date: '2026-01-05',
        status: 'Active',
        children: [{
            id: 11,
            title: 'Update 1',
            people: 1300,
            date: '2026-01-09',
            status: 'Active',
        }],
    },
    {
        id: 2,
        title: 'Cyclone',
        people: null,
        date: '2026-02-01',
        status: 'Closed',
    },
];

function keySelector(report: Report) {
    return report.id;
}

function getSubRows(report: Report) {
    return report.children;
}

function noop() {}

const columns = [
    createLinkColumn<Report, number>(
        'title',
        'Title',
        (report) => report.title,
        (report) => `/reports/${report.id}/`,
        { sortable: true },
    ),
    createNumberColumn<Report, number>('people', 'People', (report) => report.people, { info: 'Estimated' }),
    createDateColumn<Report, number>('date', 'Date', (report) => report.date),
    createTagColumn<Report, number>(
        'status',
        'Status',
        (report) => report.status,
        (report) => (report.status === 'Active' ? 'positive' : undefined),
    ),
    createActionColumn<Report, number>('actions', {
        itemsSelector: () => (
            <MenuItem
                name="x"
                onClick={noop}
            >
                Export
            </MenuItem>
        ),
    }),
];

function forbiddenCombinations() {
    return (
        <>
            <Table
                data={reports}
                keySelector={keySelector}
                columns={columns}
                sorting={undefined}
                onSortingChange={noop}
            />
            <Table
                data={reports}
                keySelector={keySelector}
                columns={columns}
                // @ts-expect-error sorting needs its change handler
                sorting={{ name: 'title', direction: 'asc' }}
            />
            {/* @ts-expect-error sub-rows need the expanded keys and their handler */}
            <Table
                data={reports}
                keySelector={keySelector}
                columns={columns}
                getSubRows={getSubRows}
            />
            <Table
                data={reports}
                keySelector={keySelector}
                columns={columns}
                getSubRows={getSubRows}
                hasSubRows={() => true}
                expandedKeys={[]}
                onExpandedKeysChange={noop}
            />
            {/* @ts-expect-error which rows expand only matters with sub-rows */}
            <Table
                data={reports}
                keySelector={keySelector}
                columns={columns}
                hasSubRows={() => true}
            />
            {/* @ts-expect-error the empty value of a column is text, not a function */}
            {createStringColumn<Report, number>('t', 'T', (report) => report.title, { invalidText: () => '' })}
            <Table
                data={reports}
                keySelector={keySelector}
                columns={columns}
                // @ts-expect-error row modifiers stay in the building block
                rowModifier={noop}
            />
            {/* @ts-expect-error an action column takes MenuItems or a cell component, not both */}
            {createActionColumn<Report, number>('a', { itemsSelector: () => null, renderer: () => null, rendererParams: () => ({}) })}
            {/* @ts-expect-error column widths are tokens from the column scale */}
            {createStringColumn<Report, number>('t', 'T', (report) => report.title, { width: '12rem' })}
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('columns render their kinds; numbers align right and dates and counts get their widths', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={columns}
            caption="Reports"
        />,
    );
    expect(html).toContain('href="/reports/1/"');
    expect(html).toContain(styles.numberCell);
    expect(html).toContain(styles.numberHeader);
    expect(html).toContain('var(--go-ui-width-column-date)');
    expect(html).toContain('var(--go-ui-width-column-count)');
    expect(html).toContain('aria-label="More actions"');
    expect(html).toContain('aria-label="More information"');
    expect(html).toMatch(/<caption[^>]*>Reports<\/caption>/);
    expect(html).toContain('--');
});

test('stretch columns keep a minimum width', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[createStringColumn<Report, number>('title', 'Title', (report) => report.title, { stretch: true })]}
        />,
    );
    expect(html).toContain(styles.stretchCell);
});

test('a stretching column can take the free width while the cells beside it keep theirs', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[
                createStringColumn<Report, number>('title', 'Title', (report) => report.title, { stretch: true }),
                createStringColumn<Report, number>('status', 'Status', (report) => report.status),
            ]}
        />,
    );
    expect(html).toContain(tableLayoutStyles.stretchColumn);
    expect(html).toContain(tableLayoutStyles.comfortableContent);
    expect(html).toContain('--num-stretch-columns:1');
});

test('a table without a stretching column shares its width as usual', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[createStringColumn<Report, number>('status', 'Status', (report) => report.status)]}
        />,
    );
    expect(html).not.toContain(tableLayoutStyles.stretchColumn);
    expect(html).not.toContain(tableLayoutStyles.comfortableContent);
});

test('a scale width is the least width of a column of text, which stays automatic', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[createStringColumn<Report, number>('title', 'Title', (report) => report.title, { width: 'xs' })]}
        />,
    );
    expect(html).not.toContain('var(--go-ui-width-column-xs)');
    expect(html).toContain(styles.minWidthXs);
});

test('a value width is the exact width of its column', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[createStringColumn<Report, number>('code', 'Code', (report) => report.title, { width: 'code' })]}
        />,
    );
    expect(html).toContain('var(--go-ui-width-column-code)');
    expect(html).toContain(styles.minWidthCode);
});

test('a sorted column says so', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={columns}
            sorting={{ name: 'title', direction: 'asc' }}
            onSortingChange={noop}
        />,
    );
    expect(html).toContain('aria-sort="ascending"');
});

test('expanded rows show their sub-rows; rows without them cannot expand', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={columns}
            getSubRows={getSubRows}
            expandedKeys={[1]}
            onExpandedKeysChange={noop}
        />,
    );
    expect(html).toContain('Update 1');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-label="Hide details"');
    expect(html).toMatch(/aria-expanded="false"[^>]*disabled=""|disabled=""[^>]*aria-expanded="false"/);

    const collapsed = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={columns}
            getSubRows={getSubRows}
            expandedKeys={[]}
            onExpandedKeysChange={noop}
        />,
    );
    expect(collapsed).not.toContain('Update 1');
});

test('sub-rows loaded on expand show a loading row until they arrive', () => {
    const loading = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={columns}
            getSubRows={() => undefined}
            hasSubRows={(report) => report.id === 2}
            expandedKeys={[2]}
            onExpandedKeysChange={noop}
        />,
    );
    expect(loading).toContain('aria-busy="true"');
    expect(loading).toContain('colSpan="6"');
    expect(loading).not.toMatch(/aria-expanded="true"[^>]*disabled=""|disabled=""[^>]*aria-expanded="true"/);
    expect(loading).toMatch(/aria-expanded="false"[^>]*disabled=""|disabled=""[^>]*aria-expanded="false"/);

    const loaded = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={columns}
            getSubRows={(report) => (report.id === 2 ? [{ ...report, id: 21, title: 'Update 2' }] : undefined)}
            hasSubRows={(report) => report.id === 2}
            expandedKeys={[2]}
            onExpandedKeysChange={noop}
        />,
    );
    expect(loaded).toContain('Update 2');
    expect(loaded).not.toContain('aria-busy="true"');
});

test('a link cell without a page to open is plain text', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[
                createLinkColumn<Report, number>(
                    'title',
                    'Title',
                    (report) => report.title,
                    (report) => (report.id === 1 ? `/reports/${report.id}/` : undefined),
                ),
            ]}
        />,
    );
    expect(html).toMatch(/<a [^>]*href="\/reports\/1\/"/);
    expect(html).toMatch(/<td[^>]*><span>Cyclone<\/span><\/td>/);
    expect(html.match(/<a /g)).toHaveLength(1);
});

test('a column can leave its empty cells blank', () => {
    const html = renderToStaticMarkup(
        <Table
            data={reports}
            keySelector={keySelector}
            columns={[
                createNumberColumn<Report, number>('people', 'People', (report) => report.people, { invalidText: '' }),
            ]}
        />,
    );
    expect(html).not.toMatch(/>--</);
    expect(html).toContain('<data class="');
});

test('an empty table inside a filtered section says nothing matches', () => {
    const html = renderToStaticMarkup(
        <ContainerStateContext.Provider
            value={{
                pending: false,
                errored: false,
                empty: false,
                filtered: true,
            }}
        >
            <Table
                data={[]}
                keySelector={keySelector}
                columns={columns}
            />
        </ContainerStateContext.Provider>,
    );
    const unfiltered = renderToStaticMarkup(
        <Table
            data={[]}
            keySelector={keySelector}
            columns={columns}
        />,
    );
    expect(html).not.toBe(unfiltered);
});

interface Deployment {
    id: number;
    start: string;
    end: string;
}

const deployments: Deployment[] = [
    { id: 1, start: '2026-01-03', end: '2026-01-07' },
];

const timelineDateRange = {
    start: new Date('2026-01-01'),
    end: new Date('2026-01-09'),
};

function deploymentKeySelector(deployment: Deployment) {
    return deployment.id;
}

test('a timeline column is headed by its first and last dates and places each period on them', () => {
    const html = renderToStaticMarkup(
        <Table
            data={deployments}
            keySelector={deploymentKeySelector}
            columns={[
                createTimelineColumn<Deployment, number>(
                    'timeline',
                    'Deployment',
                    timelineDateRange,
                    (deployment) => ({
                        startDate: deployment.start,
                        endDate: deployment.end,
                        contextStartDate: '2026-01-01',
                        contextEndDate: '2026-01-09',
                    }),
                    { contextLabel: 'Emergency' },
                ),
            ]}
        />,
    );
    expect(html).toContain(styles.timelineHeaderTitle);
    expect(html).toContain('2026-01-01');
    expect(html).toContain('2026-01-09');
    expect(html).toMatch(new RegExp(`<span class="${styles.visuallyHidden}">Deployment</span>`));
    expect(html).toContain('inset-inline-start:25%;inset-inline-end:25%');
    expect(html).toContain('inset-inline-start:0%;inset-inline-end:0%');
    expect(html).toContain(styles.timelineContextBar);
    expect(html).toContain('Emergency');
});

test('a timeline column without dates shows its title and leaves its cells blank', () => {
    const html = renderToStaticMarkup(
        <Table
            data={deployments}
            keySelector={deploymentKeySelector}
            columns={[
                createTimelineColumn<Deployment, number>(
                    'timeline',
                    'Deployment',
                    undefined,
                    (deployment) => ({
                        startDate: deployment.start,
                        endDate: deployment.end,
                    }),
                ),
            ]}
        />,
    );
    expect(html).not.toContain(styles.timelineHeaderTitle);
    expect(html).toContain('>Deployment<');
    expect(html).not.toContain(styles.timelineBar);
});
