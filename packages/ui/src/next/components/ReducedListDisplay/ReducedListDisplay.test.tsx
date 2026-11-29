import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import ReducedListDisplay from '.';

const countries = ['Nepal', 'India', 'Bangladesh', 'Bhutan', 'Sri Lanka'];

function keySelector(country: string) {
    return country;
}

function labelSelector(country: string) {
    return country;
}

/* eslint-disable max-len */
function forbiddenCombinations() {
    return (
        <>
            <ReducedListDisplay data={countries} keySelector={keySelector} labelSelector={labelSelector} />
            {/* @ts-expect-error v2's renderer and rendererParams became labelSelector */}
            <ReducedListDisplay data={countries} keySelector={keySelector} renderer={labelSelector} />
            {/* @ts-expect-error v2's maxItems and minItems became numVisibleItems */}
            <ReducedListDisplay data={countries} keySelector={keySelector} labelSelector={labelSelector} maxItems={3} />
        </>
    );
}
/* eslint-enable max-len */

test('the forbidden combinations are compile errors', () => {
    expect(forbiddenCombinations).toBeTypeOf('function');
});

test('a long list shows its first items and a button for the rest', () => {
    const html = renderToStaticMarkup(
        <ReducedListDisplay
            data={countries}
            keySelector={keySelector}
            labelSelector={labelSelector}
        />,
    );
    expect(html).toContain('Nepal, India');
    expect(html).not.toContain('Bangladesh');
    expect(html).toContain('and 3 more');
    expect(html).toContain('aria-haspopup="dialog"');
});

test('a list one item longer than the visible items is shown in full', () => {
    const html = renderToStaticMarkup(
        <ReducedListDisplay
            data={countries.slice(0, 3)}
            keySelector={keySelector}
            labelSelector={labelSelector}
        />,
    );
    expect(html).toContain('Nepal, India, Bangladesh');
    expect(html).not.toContain('more');
});

test('an empty list renders nothing', () => {
    expect(renderToStaticMarkup(
        <ReducedListDisplay data={[]} keySelector={keySelector} labelSelector={labelSelector} />,
    )).toBe('');
});
