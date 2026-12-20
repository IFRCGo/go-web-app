import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import BlockLoading from '../BlockLoading';
import KeyFigureCard from '../KeyFigureCard';
import Legend from '../Legend';
import LegendItem from '../LegendItem';
import ProgressBar from '../ProgressBar';
import StackedProgressBar from '../StackedProgressBar';
import TopBanner from '../TopBanner';
import Alert from '.';

import legendStyles from '../Legend/styles.module.css';
import legendItemStyles from '../LegendItem/styles.module.css';
import progressBarStyles from '../ProgressBar/styles.module.css';

function noop() {}

function forbiddenCombinations() {
    return (
        <>
            <Alert
                name="a"
                status="positive"
                heading="Saved"
                onClose={noop}
            />
            <Alert
                name="a"
                heading="Read only"
                withoutCloseButton
            />
            {/* @ts-expect-error a closable alert needs its close handler */}
            <Alert
                name="a"
                heading="Saved"
            />
            <Alert
                name="a"
                // @ts-expect-error the v2 names are gone
                status="success"
                heading="Saved"
                onClose={noop}
            />
            {/* @ts-expect-error a status colour and a data colour exclude each other */}
            <ProgressBar
                value={1}
                totalValue={2}
                status="positive"
                color="red"
            />
            <ProgressBar
                value={1}
                totalValue={2}
                variant="primary"
                // @ts-expect-error a variant and a status colour exclude each other
                status="positive"
            />
            <TopBanner
                variant="brand"
                // @ts-expect-error the brand strip has no status
                status="warning"
            >
                Notice
            </TopBanner>
            <KeyFigureCard
                label="Funding"
                value={1}
                // @ts-expect-error progress fields come together
                progressTitle="Coverage"
            />
        </>
    );
}

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('an alert is an alert region with a named close button', () => {
    const html = renderToStaticMarkup(
        <Alert
            name="a"
            status="negative"
            heading="Failed"
            debugMessage="trace"
            onClose={noop}
        />,
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-label="Close"');
    expect(html).toContain('Copy error details');
});

test('the progress bar gives screen readers a named meter', () => {
    const html = renderToStaticMarkup(
        <ProgressBar
            heading="Funding coverage"
            value={30}
            totalValue={60}
            withPercentage
        />,
    );
    const id = html.match(/<span id="([^"]+)">Funding coverage/)?.[1];
    expect(html).toMatch(new RegExp(`<meter[^>]*aria-labelledby="${id}"`));
    expect(html).toContain('50%');
});

test('a legend item can keep its label to one line, with the full label on hover', () => {
    const html = renderToStaticMarkup(
        <LegendItem
            color="red"
            label="Food Security and Livelihoods"
            withEllipsis
        />,
    );
    expect(html).toContain(legendItemStyles.withEllipsis);
    expect(html).toContain('title="Food Security and Livelihoods"');
});

test('a key figure card can lead with its label, which then heads its progress bar', () => {
    const html = renderToStaticMarkup(
        <KeyFigureCard
            label="Funding requirements"
            value={80}
            withLabelFirst
            progress={{ value: 27.8 }}
        />,
    );
    expect(html.indexOf('Funding requirements')).toBeLessThan(html.indexOf('>80<'));
    expect(html.match(/Funding requirements/g)).toHaveLength(1);
    expect(html.indexOf(progressBarStyles.track)).toBeLessThan(html.indexOf('27.8%'));
});

test('the progress bar can be thicker and divided into steps', () => {
    const html = renderToStaticMarkup(
        <ProgressBar
            value={3}
            totalValue={5}
            size="lg"
            steps={5}
        />,
    );
    expect(html).toContain(progressBarStyles.large);
    expect(html.match(new RegExp(progressBarStyles.stepDivider, 'g'))).toHaveLength(4);
    expect(renderToStaticMarkup(
        <ProgressBar
            value={3}
            totalValue={5}
        />,
    ))
        .not.toContain(progressBarStyles.stepDivider);
});

test('the progress bar keeps one decimal, and puts it after the bar when it has no heading', () => {
    const html = renderToStaticMarkup(
        <ProgressBar
            value={362}
            totalValue={1000}
            withPercentage
        />,
    );
    expect(html).toContain('36.2%');
    expect(html).not.toContain('<span id=');
    expect(html).toContain(progressBarStyles.barRow);
    expect(html.indexOf(progressBarStyles.track)).toBeLessThan(html.indexOf('36.2%'));
});

test('the progress bar shows an unknown value as missing, not as zero', () => {
    const html = renderToStaticMarkup(
        <ProgressBar
            heading="Funding coverage"
            value={undefined}
            totalValue={100}
            withPercentage
        />,
    );
    expect(html).toContain('value="">--</data>');
    expect(html).not.toContain('<meter');
});

test('a stacked bar with nothing to show does not stack its labels', () => {
    const html = renderToStaticMarkup(
        <StackedProgressBar
            data={[1, 2]}
            valueSelector={() => 0}
            labelSelector={(_, index) => `Part ${index}`}
            colorSelector={() => 'red'}
        />,
    );
    expect(html).not.toContain('width:0%');
    expect(html).toContain('Part 1');
});

test('a legend sits on a band only when asked', () => {
    const items = [{ key: 'flood', label: 'Flood', color: 'blue' }];
    const props = {
        items,
        keySelector: (item: typeof items[number]) => item.key,
        labelSelector: (item: typeof items[number]) => item.label,
        colorSelector: (item: typeof items[number]) => item.color,
    };
    const band = renderToStaticMarkup(
        <Legend
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
            surface="contrast"
        />,
    );
    expect(band).toContain(legendStyles.withSurface);
    // eslint-disable-next-line react/jsx-props-no-spreading
    const plain = renderToStaticMarkup(<Legend {...props} />);
    expect(plain).not.toContain(legendStyles.withSurface);
    expect(plain).not.toContain(legendStyles.inlineLayout);
    const inline = renderToStaticMarkup(
        <Legend
            // eslint-disable-next-line react/jsx-props-no-spreading
            {...props}
            label="Projects"
            layout="inline"
        />,
    );
    expect(inline).toContain(legendStyles.inlineLayout);
});

test('a legend item can show an icon in its colour, and stand without a label', () => {
    const html = renderToStaticMarkup(
        <LegendItem
            color="red"
            icon={<svg />}
        />,
    );
    expect(html).toContain(legendItemStyles.withIcon);
    expect(html).toContain('<svg');
    expect(html).not.toContain(legendItemStyles.label);
});

test('block loading has one status region', () => {
    const html = renderToStaticMarkup(<BlockLoading message="Loading reports" />);
    expect(html.match(/role="status"/g)).toHaveLength(1);
});
