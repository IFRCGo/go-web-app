import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import Iframe from '../Iframe';
import Image from '../Image';
import PieChart from '../PieChart';
import TimeSeriesChart from '../TimeSeriesChart';
import BarChart from '.';

import imageStyles from '../Image/styles.module.css';

interface Row {
    id: string;
    value: number;
}

const rows: Row[] = [
    { id: 'a', value: 10 },
    { id: 'b', value: 30 },
    { id: 'c', value: 20 },
];

function idSelector(row: Row) {
    return row.id;
}

function valueSelector(row: Row) {
    return row.value;
}

function forbiddenCombinations() {
    return (
        <>
            {/* @ts-expect-error a chart needs a name */}
            <BarChart
                data={rows}
                keySelector={idSelector}
                valueSelector={valueSelector}
                labelSelector={idSelector}
            />
            {/* @ts-expect-error a palette and a colour selector exclude each other */}
            <PieChart
                ariaLabel="Share"
                data={rows}
                keySelector={idSelector}
                valueSelector={valueSelector}
                labelSelector={idSelector}
                colors={['red']}
                colorSelector={() => 'red'}
            />
            <TimeSeriesChart
                ariaLabel="Trend"
                dataKeys={['a']}
                timePoints={[]}
                valueSelector={() => 1}
                // @ts-expect-error series colours come from a colour selector, not class names
                classNameSelector={() => 'x'}
                xAxisFormatter={String}
            />
            {/* @ts-expect-error an image needs alternative text */}
            <Image src="/a.png" />
            {/* @ts-expect-error an embedded page needs a title */}
            <Iframe src="https://example.org" />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('bars are sorted, capped and named', () => {
    const html = renderToStaticMarkup(
        <BarChart
            ariaLabel="Top values"
            data={rows}
            keySelector={idSelector}
            valueSelector={valueSelector}
            labelSelector={idSelector}
            maxRows={2}
        />,
    );
    expect(html).toContain('role="group" aria-label="Top values"');
    expect(html.indexOf('>b<')).toBeLessThan(html.indexOf('>c<'));
    expect(html).not.toContain('>a<');
});

test('bars can keep the data order and take a colour each', () => {
    const html = renderToStaticMarkup(
        <BarChart
            ariaLabel="By area"
            data={rows}
            keySelector={idSelector}
            valueSelector={valueSelector}
            labelSelector={idSelector}
            colorSelector={(row) => (row.id === 'a' ? 'red' : 'blue')}
            withoutSorting
        />,
    );
    expect(html.indexOf('>a<')).toBeLessThan(html.indexOf('>b<'));
    expect(html.indexOf('>b<')).toBeLessThan(html.indexOf('>c<'));
    expect(html).toContain('background-color:red');
    expect(html.match(/background-color:blue/g)).toHaveLength(2);
});

test('the pie is a named image with a text legend', () => {
    const html = renderToStaticMarkup(
        <PieChart
            ariaLabel="Share"
            data={rows}
            keySelector={idSelector}
            valueSelector={valueSelector}
            labelSelector={idSelector}
            colors={['red', 'blue']}
            withPercentage
        />,
    );
    expect(html).toContain('role="img" aria-label="Share"');
    expect(html).toContain('(50%)');
});

test('a small pie fits beside a key figure', () => {
    const html = renderToStaticMarkup(
        <PieChart
            ariaLabel="Share"
            data={rows}
            keySelector={idSelector}
            valueSelector={valueSelector}
            labelSelector={idSelector}
            colors={['red', 'blue']}
            size="sm"
        />,
    );
    expect(html).toContain('width="80"');
});

test('images load lazily; embeds are lazy and titled', () => {
    expect(renderToStaticMarkup(
        <Image
            src="/a.png"
            alt="A map"
        />,
    )).toContain('loading="lazy"');
    expect(renderToStaticMarkup(
        <Image
            src="/a.png"
            alt=""
            size="xs"
        />,
    ))
        .toContain(imageStyles.thumbnailSize);
    expect(renderToStaticMarkup(
        <Iframe
            src="https://example.org"
            title="Dashboard"
        />,
    ))
        .toContain('title="Dashboard"');
});
