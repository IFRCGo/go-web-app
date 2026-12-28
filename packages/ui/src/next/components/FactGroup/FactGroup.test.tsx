import { renderToStaticMarkup } from 'react-dom/server';
import {
    expect,
    test,
} from 'vitest';

import DataDisplay from '../DataDisplay';
import FactGroup from '.';

import dataDisplayStyles from '../DataDisplay/styles.module.css';

test('a fact group is a section named by its heading, with its facts under it', () => {
    const html = renderToStaticMarkup(
        <FactGroup heading="Home-based care">
            <DataDisplay
                label="people reached"
                value={1402}
                valueType="number"
                withValueFirst
            />
        </FactGroup>,
    );
    const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(html).toMatch(/^<section /);
    expect(html).toContain(`id="${id}"`);
    expect(html.indexOf('Home-based care')).toBeLessThan(html.indexOf('people reached'));
});

test('a small figure on a surface keeps its padding in proportion', () => {
    const small = renderToStaticMarkup(
        <DataDisplay
            label="people reached"
            value={770}
            valueType="number"
            surface="contrast"
            textSize="sm"
            withValueFirst
        />,
    );
    expect(small).toContain(dataDisplayStyles.withCompactSurface);
    const regular = renderToStaticMarkup(
        <DataDisplay
            label="people reached"
            value={770}
            valueType="number"
            surface="contrast"
            withValueFirst
        />,
    );
    expect(regular).not.toContain(dataDisplayStyles.withCompactSurface);
});
